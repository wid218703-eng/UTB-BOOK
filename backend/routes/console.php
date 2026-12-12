<?php

use Illuminate\Support\Facades\Schedule;

// Booking > 24 jam otomatis hangus & stok kembali tersedia.
Schedule::command('bookings:expire')->everyMinute();

// Cron harian 00.01 WIB: pengingat H-2/H-1, denda keterlambatan, blokir akun.
Schedule::command('loans:daily')->dailyAt('00:01')->timezone('Asia/Jakarta');
