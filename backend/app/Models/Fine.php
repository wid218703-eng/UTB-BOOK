<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fine extends Model
{
    protected $fillable = ['loan_id', 'user_id', 'jenis_denda', 'jumlah_hari_telat', 'nominal', 'status_bayar', 'tanggal_lunas'];

    protected function casts(): array
    {
        return ['nominal' => 'decimal:2', 'tanggal_lunas' => 'datetime'];
    }

    public function loan() { return $this->belongsTo(Loan::class); }
    public function user() { return $this->belongsTo(User::class); }
}
