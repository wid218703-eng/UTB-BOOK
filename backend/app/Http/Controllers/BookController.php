<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\BookCopy;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookController extends Controller
{
    private function withStock($q)
    {
        return $q->with('category')->withCount([
            'copies as total_eksemplar',
            'copies as stok_tersedia' => fn ($c) => $c->where('status', 'tersedia'),
        ])->withAvg('reviews as rating_rata', 'rating')->withCount('reviews as jumlah_ulasan');
    }

    public function categories()
    {
        return Category::orderBy('nama_kategori')->get();
    }

    /** Pencarian: ?q=judul/penulis/isbn, ?q=#hashtag, ?category=slug, ?baru=1 */
    public function index(Request $r)
    {
        $q = $this->withStock(Book::query());

        if ($s = trim((string) $r->query('q'))) {
            if (str_starts_with($s, '#')) {
                $q->where('hashtags', 'like', '%'.$s.'%');
            } else {
                $q->where(fn ($w) => $w->where('judul', 'like', "%$s%")
                    ->orWhere('penulis', 'like', "%$s%")
                    ->orWhere('isbn', 'like', "%$s%")
                    ->orWhere('hashtags', 'like', "%$s%")
                    ->orWhereHas('category', fn ($c) => $c->where('nama_kategori', 'like', "%$s%")));
            }
        }
        if ($slug = $r->query('category')) {
            $q->whereHas('category', fn ($c) => $c->where('slug', $slug));
        }
        if ($r->boolean('baru')) {
            $q->where('created_at', '>=', now()->subDays(30));
        }

        return $q->orderByDesc('created_at')->orderBy('judul')->paginate((int) $r->query('per_page', 12));
    }

    public function show(Book $book)
    {
        return $this->withStock(Book::query())->findOrFail($book->id);
    }

    public function reviews(Book $book)
    {
        return $book->reviews()->with('user:id,nama')->latest()->get();
    }

    // ---- Petugas ----

    public function store(Request $r)
    {
        $d = $r->validate([
            'category_id' => 'required|exists:categories,id',
            'isbn' => 'required|string|max:25|unique:books,isbn',
            'judul' => 'required|string|max:200',
            'penulis' => 'required|string|max:150',
            'penerbit' => 'required|string|max:150',
            'tahun_terbit' => 'required|integer|between:1900,2100',
            'kode_rak' => 'required|string|max:50',
            'hashtags' => 'nullable|string|max:255',
            'sinopsis' => 'required|string',
            'cover_url' => 'nullable|string|max:255',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'warna_punggung' => 'nullable|string|max:20',
            'jumlah_eksemplar' => 'nullable|integer|min:1|max:20',
        ]);

        return DB::transaction(function () use ($d, $r) {
            $n = $d['jumlah_eksemplar'] ?? 1;
            unset($d['jumlah_eksemplar'], $d['cover_image']);
            if ($r->hasFile('cover_image')) {
                $d['cover_url'] = $this->storeCover($r->file('cover_image'));
            }
            $book = Book::create(array_filter($d, fn ($v) => $v !== null));
            $this->makeCopies($book, $n);

            return response()->json($book->load('copies'), 201);
        });
    }

    public function update(Request $r, Book $book)
    {
        $d = $r->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'isbn' => 'sometimes|string|max:25|unique:books,isbn,'.$book->id,
            'judul' => 'sometimes|string|max:200',
            'penulis' => 'sometimes|string|max:150',
            'penerbit' => 'sometimes|string|max:150',
            'tahun_terbit' => 'sometimes|integer|between:1900,2100',
            'kode_rak' => 'sometimes|string|max:50',
            'hashtags' => 'nullable|string|max:255',
            'sinopsis' => 'sometimes|string',
            'cover_url' => 'nullable|string|max:255',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'warna_punggung' => 'nullable|string|max:20',
        ]);
        unset($d['cover_image']);
        if ($r->hasFile('cover_image')) {
            $this->deleteCover($book->cover_url);
            $d['cover_url'] = $this->storeCover($r->file('cover_image'));
        }
        $book->update($d);

        return $book;
    }

    private function storeCover($file): string
    {
        // Disimpan di storage/app/public/covers (diakses lewat /storage/covers/... via storage:link)
        return '/storage/'.$file->store('covers', 'public');
    }

    private function deleteCover(?string $url): void
    {
        if ($url && str_starts_with($url, '/storage/covers/')) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete(substr($url, strlen('/storage/')));
        }
    }

    public function addCopies(Request $r, Book $book)
    {
        $n = $r->validate(['jumlah' => 'required|integer|min:1|max:20'])['jumlah'];
        DB::transaction(fn () => $this->makeCopies($book, $n));

        return response()->json($book->copies()->get(), 201);
    }

    /** Data eksemplar + payload QR (untuk Cetak Label QR di frontend). */
    public function labels(Request $r)
    {
        $q = BookCopy::with('book:id,judul,kode_rak,isbn')->orderBy('kode_eksemplar');
        if ($id = $r->query('book_id')) {
            $q->where('book_id', $id);
        }

        return $q->get(['id', 'book_id', 'kode_eksemplar', 'qr_code_hash', 'status']);
    }

    private function makeCopies(Book $book, int $n): void
    {
        $start = $book->copies()->count();
        for ($i = 1; $i <= $n; $i++) {
            $kode = sprintf('UTB-BK%03d-C%d', $book->id, $start + $i);
            BookCopy::create([
                'book_id' => $book->id,
                'kode_eksemplar' => $kode,
                'qr_code_hash' => hash('sha256', $kode.'|'.config('app.key').'|'.Str::random(8)),
                'status' => 'tersedia',
            ]);
        }
    }
}
