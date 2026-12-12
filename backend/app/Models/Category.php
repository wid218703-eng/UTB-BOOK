<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['nama_kategori', 'slug', 'warna_badge'];

    public function books() { return $this->hasMany(Book::class); }
}
