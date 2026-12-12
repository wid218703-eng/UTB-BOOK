<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\BookCopy;
use App\Models\Booking;
use App\Models\Fine;
use App\Models\Loan;
use App\Models\Review;
use App\Models\User;
use App\Models\Waitlist;
use App\Services\Library;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StudentController extends Controller
{
    public function dashboard(Request $r)
    {
        $u = $r->user();

        return [
            'user' => $u,
            'kuota' => ['terpakai' => Library::quotaUsed($u), 'maksimal' => Library::MAX_QUOTA],
            'batal_hari_ini' => Library::cancelsToday($u),
            'batas_batal' => Library::MAX_CANCEL_PER_DAY,
            'pinjaman_aktif' => Loan::with('bookCopy.book:id,judul,penulis,warna_punggung')
                ->where('user_id', $u->id)->whereNull('tanggal_kembali')->get(),
            'booking_aktif' => Booking::with('bookCopy.book:id,judul,penulis,warna_punggung')
                ->where('user_id', $u->id)->where('status', 'aktif')->get(),
            'denda_belum_lunas' => Fine::where('user_id', $u->id)->where('status_bayar', 'belum_lunas')->get(),
            'total_denda' => (float) Fine::where('user_id', $u->id)->where('status_bayar', 'belum_lunas')->sum('nominal'),
        ];
    }

    // ---------- Booking ----------

    public function bookings(Request $r)
    {
        return Booking::with('bookCopy.book:id,judul,kode_rak')->where('user_id', $r->user()->id)->latest()->get();
    }

    public function book(Request $r)
    {
        $bookId = $r->validate(['book_id' => 'required|exists:books,id'])['book_id'];

        return DB::transaction(function () use ($r, $bookId) {
            // Kunci baris user agar pemeriksaan kuota/batal tidak bisa ditembus request paralel.
            $user = User::whereKey($r->user()->id)->lockForUpdate()->first();

            if ($user->is_blocked) {
                abort(403, 'Akun Anda terblokir: '.($user->blocked_reason ?? 'selesaikan denda di meja petugas.'));
            }
            if (Library::quotaUsed($user) >= Library::MAX_QUOTA) {
                abort(422, 'Kuota habis: maksimal '.Library::MAX_QUOTA.' buku (pinjam + booking aktif).');
            }
            if (Library::cancelsToday($user) >= Library::MAX_CANCEL_PER_DAY) {
                abort(422, 'Batas batal/hangus booking hari ini ('.Library::MAX_CANCEL_PER_DAY.'x) tercapai. Coba lagi besok.');
            }
            if (Booking::where('user_id', $user->id)->where('status', 'aktif')
                ->whereHas('bookCopy', fn ($q) => $q->where('book_id', $bookId))->exists()) {
                abort(422, 'Anda sudah membooking buku ini.');
            }

            // Kunci eksemplar yang tersedia -> mencegah double booking pada eksemplar yang sama.
            $copy = BookCopy::where('book_id', $bookId)->where('status', 'tersedia')
                ->orderBy('id')->lockForUpdate()->first();

            if (! $copy) {
                return response()->json([
                    'message' => 'Stok kosong. Anda dapat masuk Waiting List ("Ingatkan Saya").',
                    'waitlist_available' => true,
                ], 409);
            }

            $copy->update(['status' => 'dibooking']);
            $booking = Booking::create([
                'user_id' => $user->id,
                'book_copy_id' => $copy->id,
                'waktu_booking' => now(),
                'batas_ambil' => now()->addHours(Library::BOOKING_HOURS),
                'status' => 'aktif',
            ]);

            // Jika user ada di waitlist buku ini, tandai selesai.
            Waitlist::where('user_id', $user->id)->where('book_id', $bookId)
                ->whereIn('status', ['menunggu', 'dinotifikasi'])->update(['status' => 'selesai']);

            return response()->json($booking->load('bookCopy.book:id,judul,kode_rak'), 201);
        });
    }

    public function cancelBooking(Request $r, Booking $booking)
    {
        abort_unless($booking->user_id === $r->user()->id, 403, 'Bukan booking Anda.');

        return DB::transaction(function () use ($booking, $r) {
            $booking = Booking::whereKey($booking->id)->lockForUpdate()->first();
            if ($booking->status !== 'aktif') {
                abort(422, 'Booking sudah tidak aktif.');
            }
            $copy = BookCopy::whereKey($booking->book_copy_id)->lockForUpdate()->first();
            $booking->update(['status' => 'batal']);
            Library::releaseCopy($copy);
            $user = User::whereKey($r->user()->id)->lockForUpdate()->first();
            Library::addCancel($user);

            return ['message' => 'Booking dibatalkan.', 'batal_hari_ini' => Library::cancelsToday($user)];
        });
    }

    // ---------- Pinjaman ----------

    public function loans(Request $r)
    {
        $reviewed = Review::where('user_id', $r->user()->id)->pluck('book_id')->all();

        return Loan::with('bookCopy.book:id,judul,penulis,warna_punggung', 'fines')
            ->where('user_id', $r->user()->id)->latest()->get()
            ->each(function ($l) use ($reviewed) {
                $sudah = in_array($l->bookCopy->book_id, $reviewed, true);
                $l->setAttribute('sudah_diulas', $sudah);
                $l->setAttribute('boleh_ulas', ! $sudah && $l->tanggal_kembali !== null
                    && $l->fines->where('status_bayar', 'belum_lunas')->isEmpty());
            });
    }

    public function extend(Request $r, Loan $loan)
    {
        abort_unless($loan->user_id === $r->user()->id, 403, 'Bukan pinjaman Anda.');

        return DB::transaction(function () use ($loan) {
            $loan = Loan::whereKey($loan->id)->lockForUpdate()->first();
            if ($loan->tanggal_kembali) {
                abort(422, 'Buku sudah dikembalikan.');
            }
            if ($loan->sudah_diperpanjang) {
                abort(422, 'Perpanjangan hanya bisa 1x.');
            }
            if (now()->gt($loan->tanggal_jatuh_tempo)) {
                abort(422, 'Tidak bisa diperpanjang: sudah melewati jatuh tempo.');
            }
            $bookId = $loan->bookCopy->book_id;
            if (Library::hasActiveWaitlist($bookId)) {
                abort(422, 'Tidak bisa diperpanjang: ada antrean (waiting list) untuk buku ini.');
            }
            $loan->update([
                'tanggal_jatuh_tempo' => $loan->tanggal_jatuh_tempo->copy()->addDays(Library::LOAN_DAYS),
                'sudah_diperpanjang' => true,
            ]);

            return $loan->fresh();
        });
    }

    public function fines(Request $r)
    {
        return Fine::with('loan.bookCopy.book:id,judul')->where('user_id', $r->user()->id)->latest()->get();
    }

    // ---------- Waiting list ----------

    public function waitlists(Request $r)
    {
        return Waitlist::with('book:id,judul,penulis')->where('user_id', $r->user()->id)->latest()->get();
    }

    public function joinWaitlist(Request $r)
    {
        $bookId = $r->validate(['book_id' => 'required|exists:books,id'])['book_id'];

        if (BookCopy::where('book_id', $bookId)->where('status', 'tersedia')->exists()) {
            abort(422, 'Buku masih tersedia, silakan langsung booking.');
        }
        $w = Waitlist::firstOrCreate(
            ['user_id' => $r->user()->id, 'book_id' => $bookId, 'status' => 'menunggu'],
        );

        return response()->json($w, 201);
    }

    public function leaveWaitlist(Request $r, Waitlist $waitlist)
    {
        abort_unless($waitlist->user_id === $r->user()->id, 403, 'Bukan antrean Anda.');
        $waitlist->update(['status' => 'batal']);

        return ['message' => 'Antrean dibatalkan.'];
    }

    // ---------- Ulasan ----------

    public function review(Request $r, Book $book)
    {
        $d = $r->validate([
            'rating' => 'required|integer|between:1,5',
            'komentar' => 'required|string|max:1000',
        ]);
        $user = $r->user();

        $loan = Library::reviewableLoan($user, $book);
        if (! $loan) {
            abort(403, 'Ulasan hanya bisa diisi setelah buku dikembalikan (dan denda dilunasi).');
        }
        if (Review::where('user_id', $user->id)->where('book_id', $book->id)->exists()) {
            abort(422, 'Anda sudah memberikan ulasan untuk buku ini (maksimal 1).');
        }
        if ($bad = Library::containsBlacklisted($d['komentar'])) {
            return response()->json([
                'message' => 'Komentar mengandung kata terlarang.',
                'errors' => ['komentar' => ['Komentar mengandung kata terlarang ("'.$bad.'"). Mohon gunakan bahasa yang sopan.']],
            ], 422);
        }

        $review = Review::create([
            'user_id' => $user->id, 'book_id' => $book->id, 'loan_id' => $loan->id,
            'rating' => $d['rating'], 'komentar' => $d['komentar'],
        ]);

        return response()->json($review->load('user:id,nama'), 201);
    }

    /** Status ulasan untuk buku (apakah bisa mengulas). */
    public function reviewStatus(Request $r, Book $book)
    {
        $u = $r->user();

        return [
            'sudah_mengulas' => Review::where('user_id', $u->id)->where('book_id', $book->id)->exists(),
            'boleh_mengulas' => (bool) Library::reviewableLoan($u, $book)
                && ! Review::where('user_id', $u->id)->where('book_id', $book->id)->exists(),
        ];
    }
}
