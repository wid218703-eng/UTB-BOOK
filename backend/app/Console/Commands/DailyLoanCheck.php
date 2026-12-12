<?php

namespace App\Console\Commands;

use App\Models\Fine;
use App\Models\Loan;
use App\Services\Library;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DailyLoanCheck extends Command
{
    protected $signature = 'loans:daily';
    protected $description = 'Cron 00.01 WIB: pengingat H-2/H-1, hitung denda keterlambatan, blokir akun.';

    public function handle(): int
    {
        $today = now()->startOfDay();

        // Pengingat (simulasi notifikasi lewat log)
        foreach ([2, 1] as $h) {
            $day = $today->copy()->addDays($h);
            Loan::with('user:id,nama,no_wa', 'bookCopy.book:id,judul')->whereNull('tanggal_kembali')
                ->whereBetween('tanggal_jatuh_tempo', [$day, $day->copy()->endOfDay()])->get()
                ->each(fn ($l) => Log::info("[REMINDER H-{$h}] {$l->user->nama} ({$l->user->no_wa}): \"{$l->bookCopy->book->judul}\" jatuh tempo {$l->tanggal_jatuh_tempo}"));
        }

        // Denda & blokir
        $overdue = Loan::whereNull('tanggal_kembali')->where('tanggal_jatuh_tempo', '<', now())->get();
        $count = 0;
        foreach ($overdue as $loan) {
            $days = Library::daysLate($loan->tanggal_jatuh_tempo);
            if ($days < 1) {
                continue;
            }
            DB::transaction(function () use ($loan, $days) {
                $fine = Fine::firstOrNew(['loan_id' => $loan->id, 'jenis_denda' => 'keterlambatan']);
                if ($fine->exists && $fine->status_bayar === 'lunas') {
                    return;
                }
                // Idempotent: nominal = hari telat x Rp1.000 (setara +Rp1.000 per hari).
                $fine->user_id = $loan->user_id;
                $fine->jumlah_hari_telat = $days;
                $fine->nominal = $days * Library::FINE_PER_DAY;
                $fine->status_bayar = 'belum_lunas';
                $fine->save();

                $loan->update(['status' => 'terlambat']);
                $user = $loan->user()->lockForUpdate()->first();
                Library::block($user, 'Keterlambatan pengembalian buku (denda Rp'.number_format($fine->nominal, 0, ',', '.').' belum lunas).');
            });
            $count++;
        }
        $this->info("Pinjaman terlambat diproses: {$count}");

        return self::SUCCESS;
    }
}
