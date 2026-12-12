<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Loan extends Model
{
    protected $fillable = [
        'user_id', 'book_copy_id', 'booking_id', 'petugas_pinjam_id', 'petugas_kembali_id',
        'tanggal_pinjam', 'tanggal_jatuh_tempo', 'tanggal_kembali', 'sudah_diperpanjang',
        'status', 'kondisi_kembali',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_pinjam' => 'datetime',
            'tanggal_jatuh_tempo' => 'datetime',
            'tanggal_kembali' => 'datetime',
            'sudah_diperpanjang' => 'boolean',
        ];
    }

    public function user() { return $this->belongsTo(User::class); }
    public function bookCopy() { return $this->belongsTo(BookCopy::class); }
    public function booking() { return $this->belongsTo(Booking::class); }
    public function petugasPinjam() { return $this->belongsTo(User::class, 'petugas_pinjam_id'); }
    public function petugasKembali() { return $this->belongsTo(User::class, 'petugas_kembali_id'); }
    public function fines() { return $this->hasMany(Fine::class); }
}
