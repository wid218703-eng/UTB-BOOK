<?php

namespace App\Console\Commands;

use App\Models\BookCopy;
use App\Models\Booking;
use App\Models\User;
use App\Services\Library;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExpireBookings extends Command
{
    protected $signature = 'bookings:expire';
    protected $description = 'Hanguskan booking aktif yang melewati batas 24 jam dan kembalikan stok.';

    public function handle(): int
    {
        $ids = Booking::where('status', 'aktif')->where('batas_ambil', '<', now())->pluck('id');
        $n = 0;
        foreach ($ids as $id) {
            DB::transaction(function () use ($id, &$n) {
                $b = Booking::whereKey($id)->lockForUpdate()->first();
                if (! $b || $b->status !== 'aktif') {
                    return;
                }
                $copy = BookCopy::whereKey($b->book_copy_id)->lockForUpdate()->first();
                $b->update(['status' => 'hangus']);
                if ($copy->status === 'dibooking') {
                    Library::releaseCopy($copy);
                }
                Library::addCancel(User::whereKey($b->user_id)->lockForUpdate()->first());
                $n++;
            });
        }
        $this->info("Booking hangus: {$n}");

        return self::SUCCESS;
    }
}
