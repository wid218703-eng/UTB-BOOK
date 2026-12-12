<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, \Laravel\Sanctum\HasApiTokens;

    protected $fillable = [
        'nim', 'nama', 'email', 'no_wa', 'password', 'role', 'qr_member_code',
        'is_blocked', 'blocked_reason', 'daily_cancel_count', 'last_cancel_date',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'is_blocked' => 'boolean',
            'last_cancel_date' => 'date',
        ];
    }

    public function bookings() { return $this->hasMany(Booking::class); }
    public function loans() { return $this->hasMany(Loan::class); }
    public function fines() { return $this->hasMany(Fine::class); }
    public function waitlists() { return $this->hasMany(Waitlist::class); }
    public function reviews() { return $this->hasMany(Review::class); }
}
