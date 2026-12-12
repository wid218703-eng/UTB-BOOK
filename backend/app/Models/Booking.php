<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = ['user_id', 'book_copy_id', 'waktu_booking', 'batas_ambil', 'status'];

    protected function casts(): array
    {
        return ['waktu_booking' => 'datetime', 'batas_ambil' => 'datetime'];
    }

    public function user() { return $this->belongsTo(User::class); }
    public function bookCopy() { return $this->belongsTo(BookCopy::class); }
}
