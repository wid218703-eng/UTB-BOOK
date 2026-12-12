<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BookCopy extends Model
{
    protected $fillable = ['book_id', 'kode_eksemplar', 'qr_code_hash', 'status'];

    public function book() { return $this->belongsTo(Book::class); }
    public function bookings() { return $this->hasMany(Booking::class); }
    public function loans() { return $this->hasMany(Loan::class); }
}
