<?php

namespace App\Services;

use App\Models\Book;
use App\Models\BookCopy;
use App\Models\Booking;
use App\Models\Fine;
use App\Models\Loan;
use App\Models\User;
use App\Models\Waitlist;
use Carbon\Carbon;

/**
 * Aturan bisnis bersama (kuota, denda, blokir, antrean).
 */
class Library
{
    public const MAX_QUOTA = 2;          // pinjam + booking aktif
    public const MAX_CANCEL_PER_DAY = 3; // batal/hangus per hari
    public const LOAN_DAYS = 7;
    public const BOOKING_HOURS = 24;
    public const FINE_PER_DAY = 1000;

    public static function activeLoansCount(User $u): int
    {
        return Loan::where('user_id', $u->id)->whereNull('tanggal_kembali')->count();
    }

    public static function activeBookingsCount(User $u): int
    {
        return Booking::where('user_id', $u->id)->where('status', 'aktif')->count();
    }

    public static function quotaUsed(User $u): int
    {
        return self::activeLoansCount($u) + self::activeBookingsCount($u);
    }

    /** Jumlah batal/hangus hari ini (counter di-reset otomatis saat hari berganti). */
    public static function cancelsToday(User $u): int
    {
        if (! $u->last_cancel_date || ! $u->last_cancel_date->isToday()) {
            return 0;
        }

        return (int) $u->daily_cancel_count;
    }

    public static function addCancel(User $u): void
    {
        $u->daily_cancel_count = self::cancelsToday($u) + 1;
        $u->last_cancel_date = now()->toDateString();
        $u->save();
    }

    /** Hari terlambat berdasarkan selisih tanggal kalender (WIB). */
    public static function daysLate(Carbon $due, ?Carbon $until = null): int
    {
        $until ??= now();
        if ($until->copy()->startOfDay()->lte($due->copy()->startOfDay())) {
            return 0;
        }

        return (int) $due->copy()->startOfDay()->diffInDays($until->copy()->startOfDay());
    }

    /** Kembalikan eksemplar ke tersedia dan beri notifikasi antrean pertama (simulasi). */
    public static function releaseCopy(BookCopy $copy): void
    {
        $copy->status = 'tersedia';
        $copy->save();
        self::notifyWaitlist($copy->book_id);
    }

    public static function notifyWaitlist(int $bookId): void
    {
        $w = Waitlist::where('book_id', $bookId)->where('status', 'menunggu')->orderBy('id')->first();
        if ($w) {
            $w->update(['status' => 'dinotifikasi']);
            \Log::info("[NOTIF] User #{$w->user_id}: buku #{$bookId} kini tersedia.");
        }
    }

    public static function hasActiveWaitlist(int $bookId): bool
    {
        return Waitlist::where('book_id', $bookId)->whereIn('status', ['menunggu', 'dinotifikasi'])->exists();
    }

    public static function block(User $u, string $reason): void
    {
        $u->is_blocked = true;
        $u->blocked_reason = $reason;
        $u->save();
    }

    /** Buka blokir jika tidak ada denda belum lunas dan tidak ada pinjaman melewati jatuh tempo. */
    public static function refreshBlock(User $u): void
    {
        $hasUnpaid = Fine::where('user_id', $u->id)->where('status_bayar', 'belum_lunas')->exists();
        $hasOverdue = Loan::where('user_id', $u->id)->whereNull('tanggal_kembali')
            ->where('tanggal_jatuh_tempo', '<', now())->exists();
        if (! $hasUnpaid && ! $hasOverdue && $u->is_blocked) {
            $u->is_blocked = false;
            $u->blocked_reason = null;
            $u->save();
        }
    }

    /** Apakah mahasiswa boleh mengulas buku ini (sudah dikembalikan & tanpa denda tertunggak pada pinjaman itu). */
    public static function reviewableLoan(User $u, Book $book): ?Loan
    {
        return Loan::where('user_id', $u->id)
            ->whereHas('bookCopy', fn ($q) => $q->where('book_id', $book->id))
            ->whereNotNull('tanggal_kembali')
            ->whereDoesntHave('fines', fn ($q) => $q->where('status_bayar', 'belum_lunas'))
            ->orderByDesc('id')->first();
    }

    public static function containsBlacklisted(string $text): ?string
    {
        foreach (config('blacklist.words', []) as $w) {
            if (preg_match('/(?<![\p{L}\p{N}])'.preg_quote($w, '/').'(?![\p{L}\p{N}])/iu', $text)) {
                return $w;
            }
        }

        return null;
    }

    public static function memberByCode(string $code): ?User
    {
        $code = trim($code);

        return User::where('role', 'mahasiswa')
            ->where(fn ($q) => $q->where('qr_member_code', $code)->orWhere('nim', $code))->first();
    }

    public static function copyByCode(string $code): ?BookCopy
    {
        $code = trim($code);

        return BookCopy::where('qr_code_hash', $code)->orWhere('kode_eksemplar', $code)->first();
    }
}
