<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('book_copy_id')->constrained('book_copies')->cascadeOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->foreignId('petugas_pinjam_id')->constrained('users');
            $table->foreignId('petugas_kembali_id')->nullable()->constrained('users');
            $table->dateTime('tanggal_pinjam');
            $table->dateTime('tanggal_jatuh_tempo');
            $table->dateTime('tanggal_kembali')->nullable();
            $table->boolean('sudah_diperpanjang')->default(false);
            $table->enum('status', ['dipinjam', 'kembali', 'terlambat', 'bermasalah'])->default('dipinjam');
            $table->enum('kondisi_kembali', ['bagus', 'rusak_ringan', 'rusak_berat', 'hilang'])->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};
