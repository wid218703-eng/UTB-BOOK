<?php

namespace App\Http\Controllers;

use App\Models\BookCopy;
use App\Models\Booking;
use App\Models\Fine;
use App\Models\Loan;
use App\Models\User;
use App\Services\Library;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CirculationController extends Controller
{
    public function stats()
    {
        return [
            'pinjaman_aktif' => Loan::whereNull('tanggal_kembali')->count(),
            'terlambat' => Loan::whereNull('tanggal_kembali')->where('tanggal_jatuh_tempo', '<', now())->count(),
            'booking_aktif' => Booking::where('status', 'aktif')->count(),
            'denda_belum_lunas' => Fine::where('status_bayar', 'belum_lunas')->count(),
            'total_denda' => (float) Fine::where('status_bayar', 'belum_lunas')->sum('nominal'),
            'mahasiswa_terblokir' => User::where('role', 'mahasiswa')->where('is_blocked', true)->count(),
        ];
    }

    /** Scan 1: QR Anggota (atau ketik NIM / kode manual). */
    public function scanMember(Request $r)
    {
        $code = $r->validate(['code' => 'required|string'])['code'];
        $m = Library::memberByCode($code);
        if (! $m) {
            abort(404, 'Anggota tidak ditemukan.');
        }

        return $this->memberInfo($m);
    }

    private function memberInfo(User $m): array
    {
        return [
            'member' => $m->only(['id', 'nim', 'nama', 'email', 'no_wa', 'qr_member_code', 'is_blocked', 'blocked_reason']),
            'kuota' => ['terpakai' => Library::quotaUsed($m), 'maksimal' => Library::MAX_QUOTA],
            'pinjaman_aktif' => Loan::with('bookCopy.book:id,judul')->where('user_id', $m->id)->whereNull('tanggal_kembali')->get(),
            'booking_aktif' => Booking::with('bookCopy.book:id,judul')->where('user_id', $m->id)->where('status', 'aktif')->get(),
            'denda_belum_lunas' => Fine::with('loan.bookCopy.book:id,judul')->where('user_id', $m->id)->where('status_bayar', 'belum_lunas')->get(),
        ];
    }

    /** Scan 2: QR fisik buku -> catat pinjaman (booking pickup atau walk-in). */
    public function checkout(Request $r)
    {
        $d = $r->validate(['member_code' => 'required|string', 'copy_code' => 'required|string']);
        $petugas = $r->user();

        return DB::transaction(function () use ($d, $petugas) {
            $member = Library::memberByCode($d['member_code']);
            if (! $member) {
                abort(404, 'Anggota tidak ditemukan.');
            }
            $copyRef = Library::copyByCode($d['copy_code']);
            if (! $copyRef) {
                abort(404, 'Eksemplar buku tidak ditemukan (QR/kode tidak valid).');
            }
            $member = User::whereKey($member->id)->lockForUpdate()->first();
            $copy = BookCopy::whereKey($copyRef->id)->lockForUpdate()->first();

            $bookingId = null;
            if ($copy->status === 'dibooking') {
                $booking = Booking::where('book_copy_id', $copy->id)->where('status', 'aktif')->lockForUpdate()->first();
                if (! $booking) {
                    abort(409, 'Status buku dibooking tetapi data booking tidak ditemukan.');
                }
                if ($booking->user_id !== $member->id) {
                    abort(403, 'Buku ini sedang dibooking oleh anggota lain.');
                }
                $booking->update(['status' => 'selesai']);
                $bookingId = $booking->id;
            } elseif ($copy->status === 'tersedia') {
                // Peminjaman langsung (walk-in)
                if ($member->is_blocked) {
                    abort(403, 'Akun anggota terblokir: '.($member->blocked_reason ?? '-'));
                }
                if (Library::quotaUsed($member) >= Library::MAX_QUOTA) {
                    abort(422, 'Kuota anggota penuh (maksimal '.Library::MAX_QUOTA.' buku pinjam + booking).');
                }
            } else {
                abort(409, 'Buku tidak dapat dipinjam, status: '.$copy->status.'.');
            }

            $loan = Loan::create([
                'user_id' => $member->id,
                'book_copy_id' => $copy->id,
                'booking_id' => $bookingId,
                'petugas_pinjam_id' => $petugas->id,
                'tanggal_pinjam' => now(),
                'tanggal_jatuh_tempo' => now()->addDays(Library::LOAN_DAYS),
                'status' => 'dipinjam',
            ]);
            $copy->update(['status' => 'dipinjam']);

            return response()->json([
                'message' => 'Peminjaman dicatat.',
                'tipe' => $bookingId ? 'booking' : 'walk-in',
                'loan' => $loan->load('user:id,nama,nim,no_wa', 'bookCopy.book:id,judul'),
            ], 201);
        });
    }

    /** Pengembalian: scan QR buku + kondisi. `lunas` = denda keterlambatan dibayar di tempat. */
    public function returnBook(Request $r)
    {
        $d = $r->validate([
            'copy_code' => 'required|string',
            'kondisi' => 'required|in:bagus,rusak_ringan,rusak_berat,hilang',
            'lunas' => 'sometimes|boolean',
        ]);
        $petugas = $r->user();

        return DB::transaction(function () use ($d, $petugas) {
            $ref = Library::copyByCode($d['copy_code']);
            if (! $ref) {
                abort(404, 'Eksemplar buku tidak ditemukan.');
            }
            $copy = BookCopy::whereKey($ref->id)->lockForUpdate()->first();
            $loan = Loan::where('book_copy_id', $copy->id)->whereNull('tanggal_kembali')->lockForUpdate()->first();
            if (! $loan) {
                abort(409, 'Tidak ada pinjaman aktif untuk eksemplar ini.');
            }
            $user = User::whereKey($loan->user_id)->lockForUpdate()->first();
            $kondisi = $d['kondisi'];
            $lunasDitempat = (bool) ($d['lunas'] ?? false);
            $notes = [];

            $telat = Library::daysLate($loan->tanggal_jatuh_tempo);
            $problem = in_array($kondisi, ['rusak_berat', 'hilang'], true);

            $loan->update([
                'tanggal_kembali' => now(),
                'petugas_kembali_id' => $petugas->id,
                'kondisi_kembali' => $kondisi,
                'status' => $problem ? 'bermasalah' : 'kembali',
            ]);

            // Denda keterlambatan (hitung ulang, tidak menggandakan denda yang sudah dibuat cron).
            if ($telat > 0) {
                $fine = Fine::firstOrNew(['loan_id' => $loan->id, 'jenis_denda' => 'keterlambatan']);
                if (! $fine->exists || $fine->status_bayar === 'belum_lunas') {
                    $fine->user_id = $user->id;
                    $fine->jumlah_hari_telat = $telat;
                    $fine->nominal = $telat * Library::FINE_PER_DAY;
                    if ($lunasDitempat) {
                        $fine->status_bayar = 'lunas';
                        $fine->tanggal_lunas = now();
                    } else {
                        $fine->status_bayar = 'belum_lunas';
                    }
                    $fine->save();
                }
                $notes[] = "Terlambat {$telat} hari, denda Rp".number_format($telat * Library::FINE_PER_DAY, 0, ',', '.');
                if ($fine->status_bayar === 'belum_lunas') {
                    Library::block($user, "Denda keterlambatan Rp".number_format($fine->nominal, 0, ',', '.')." belum lunas.");
                }
            }

            // Rusak berat / hilang: blokir sampai penggantian dikonfirmasi petugas.
            if ($problem) {
                Fine::create([
                    'loan_id' => $loan->id, 'user_id' => $user->id, 'jenis_denda' => $kondisi,
                    'jumlah_hari_telat' => 0, 'nominal' => 0, 'status_bayar' => 'belum_lunas',
                ]);
                Library::block($user, 'Buku '.str_replace('_', ' ', $kondisi).': wajib mengganti buku fisik, konfirmasi di meja petugas.');
                $notes[] = 'Akun diblokir sampai penggantian buku dikonfirmasi.';
            }

            // Status eksemplar
            if ($kondisi === 'rusak_berat' || $kondisi === 'hilang') {
                $copy->update(['status' => $kondisi]);
            } else {
                Library::releaseCopy($copy);
            }

            Library::refreshBlock($user->fresh());

            return [
                'message' => 'Pengembalian dicatat.',
                'catatan' => $notes,
                'loan' => $loan->fresh()->load('fines'),
                'member' => $user->fresh()->only(['id', 'nama', 'nim', 'no_wa', 'is_blocked', 'blocked_reason']),
            ];
        });
    }

    public function loans(Request $r)
    {
        $q = Loan::with('user:id,nama,nim,no_wa', 'bookCopy.book:id,judul')->latest();
        if ($r->query('status') === 'aktif') {
            $q->whereNull('tanggal_kembali');
        }

        return $q->limit(200)->get();
    }

    public function fines()
    {
        return Fine::with('user:id,nama,nim,no_wa,is_blocked', 'loan.bookCopy.book:id,judul')
            ->where('status_bayar', 'belum_lunas')->latest()->get();
    }

    /** Konfirmasi lunas (denda) / diganti (rusak berat/hilang) di meja petugas. */
    public function payFine(Fine $fine)
    {
        return DB::transaction(function () use ($fine) {
            $fine = Fine::whereKey($fine->id)->lockForUpdate()->first();
            if ($fine->status_bayar === 'lunas') {
                abort(422, 'Denda sudah lunas.');
            }
            $fine->update(['status_bayar' => 'lunas', 'tanggal_lunas' => now()]);
            $user = User::whereKey($fine->user_id)->lockForUpdate()->first();
            Library::refreshBlock($user);

            return ['message' => 'Pelunasan/penggantian dikonfirmasi.', 'member' => $user->fresh()->only(['id', 'nama', 'is_blocked', 'blocked_reason'])];
        });
    }

    public function members(Request $r)
    {
        $q = User::where('role', 'mahasiswa')->orderBy('nama');
        if ($s = trim((string) $r->query('q'))) {
            $q->where(fn ($w) => $w->where('nama', 'like', "%$s%")->orWhere('nim', 'like', "%$s%"));
        }

        return $q->get(['id', 'nim', 'nama', 'email', 'no_wa', 'qr_member_code', 'is_blocked', 'blocked_reason']);
    }
}
