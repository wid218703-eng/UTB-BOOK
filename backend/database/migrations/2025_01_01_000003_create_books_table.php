<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('books', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->string('isbn', 25)->unique();
            $table->string('judul', 200);
            $table->string('penulis', 150);
            $table->string('penerbit', 150);
            $table->year('tahun_terbit');
            $table->string('kode_rak', 50);
            $table->string('hashtags', 255)->nullable();
            $table->text('sinopsis');
            $table->string('cover_url', 255)->nullable();
            $table->string('warna_punggung', 20)->default('#14534B');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('books');
    }
};
