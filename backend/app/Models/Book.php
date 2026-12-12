<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = [
        'category_id', 'isbn', 'judul', 'penulis', 'penerbit', 'tahun_terbit',
        'kode_rak', 'hashtags', 'sinopsis', 'cover_url', 'warna_punggung',
    ];

    protected $appends = ['is_koleksi_baru'];

    // Label otomatis "Koleksi Baru": didaftarkan dalam 30 hari terakhir.
    public function getIsKoleksiBaruAttribute(): bool
    {
        return $this->created_at !== null && $this->created_at->gte(now()->subDays(30));
    }

    public function category() { return $this->belongsTo(Category::class); }
    public function copies() { return $this->hasMany(BookCopy::class); }
    public function waitlists() { return $this->hasMany(Waitlist::class); }
    public function reviews() { return $this->hasMany(Review::class); }
}
