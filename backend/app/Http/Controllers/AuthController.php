<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $r)
    {
        // Normalisasi nomor WA (hapus spasi, strip, titik, kurung)
        $r->merge(['no_wa' => preg_replace('/[\s\-\.\(\)]/', '', (string) $r->input('no_wa', ''))]);

        $data = $r->validate([
            'nim' => ['required', 'regex:/^[0-9]{5,20}$/', 'unique:users,nim'],
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:100', 'regex:/^[A-Za-z0-9._%+\-]+@utb\.ac\.id$/i', 'unique:users,email'],
            'no_wa' => ['required', 'regex:/^(\+62|62|0)8[0-9]{8,12}$/'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'email.regex' => 'Email harus menggunakan email kampus (@utb.ac.id).',
            'nim.unique' => 'NIM sudah terdaftar.',
            'email.unique' => 'Email sudah terdaftar.',
            'no_wa.required' => 'Nomor WhatsApp wajib diisi.',
            'no_wa.regex' => 'Nomor WhatsApp tidak valid (contoh: 081234567890).',
        ]);

        $user = User::create([
            'nim' => $data['nim'],
            'nama' => $data['nama'],
            'email' => strtolower($data['email']),
            'no_wa' => $data['no_wa'],
            'password' => $data['password'], // di-hash oleh cast 'hashed'
            'role' => 'mahasiswa',           // role tidak bisa dipilih dari input
            'qr_member_code' => 'UTB-MHS-'.$data['nim'],
        ]);

        return response()->json([
            'token' => $user->createToken('utb-book')->plainTextToken,
            'user' => $user,
        ], 201);
    }

    public function login(Request $r)
    {
        $data = $r->validate(['login' => 'required|string', 'password' => 'required|string']);

        $user = User::where('email', strtolower($data['login']))->orWhere('nim', $data['login'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Email/NIM atau password salah.'], 422);
        }

        return response()->json([
            'token' => $user->createToken('utb-book')->plainTextToken,
            'user' => $user,
        ]);
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }

    public function me(Request $r)
    {
        return $r->user();
    }
}
