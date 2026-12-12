<?php

namespace App\Http\Controllers;

use App\Models\BookRequest;
use Illuminate\Http\Request;

class BookRequestController extends Controller
{
    // Mahasiswa
    public function store(Request $r)
    {
        $d = $r->validate([
            'judul_buku' => 'required|string|max:200',
            'penulis' => 'nullable|string|max:150',
        ]);

        $dup = BookRequest::where('user_id', $r->user()->id)->where('status', 'menunggu')
            ->whereRaw('LOWER(judul_buku) = ?', [mb_strtolower($d['judul_buku'])])->exists();
        if ($dup) {
            abort(422, 'Anda sudah mengajukan buku ini dan masih menunggu peninjauan.');
        }

        return response()->json(BookRequest::create($d + ['user_id' => $r->user()->id, 'status' => 'menunggu']), 201);
    }

    public function my(Request $r)
    {
        return BookRequest::where('user_id', $r->user()->id)->latest()->get();
    }

    // Petugas
    public function index(Request $r)
    {
        $q = BookRequest::with('user:id,nama,nim,no_wa')->latest();
        if ($s = $r->query('status')) {
            $q->where('status', $s);
        }

        return $q->get();
    }

    public function update(Request $r, BookRequest $bookRequest)
    {
        $d = $r->validate(['status' => 'required|in:menunggu,disetujui,ditolak']);
        $bookRequest->update($d);

        return $bookRequest->load('user:id,nama,nim,no_wa');
    }
}
