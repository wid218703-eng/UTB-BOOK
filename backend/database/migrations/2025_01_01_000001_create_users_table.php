<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nim', 20)->nullable()->unique();
            $table->string('nama', 100);
            $table->string('email', 100)->unique();
            $table->string('no_wa', 20)->nullable();
            $table->string('password', 255);
            $table->enum('role', ['mahasiswa', 'petugas'])->default('mahasiswa');
            $table->string('qr_member_code', 100)->nullable()->unique();
            $table->boolean('is_blocked')->default(false);
            $table->text('blocked_reason')->nullable();
            $table->unsignedInteger('daily_cancel_count')->default(0);
            $table->date('last_cancel_date')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
