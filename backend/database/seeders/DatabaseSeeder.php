<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\BookCopy;
use App\Models\Category;
use App\Models\Fine;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedBooks();
        $this->seedBlockedDemo();
    }

    // Riwayat denda Dimas (5 hari telat x Rp1.000) agar akun terblokir punya data denda nyata.
    private function seedBlockedDemo(): void
    {
        $dimas = User::where('nim', '25552011155')->first();
        $petugas = User::where('role', 'petugas')->first();
        $copy = BookCopy::where('kode_eksemplar', 'UTB-BK001-C2')->first();
        if (! $dimas || ! $petugas || ! $copy || Fine::where('user_id', $dimas->id)->exists()) {
            return;
        }
        $loan = Loan::create([
            'user_id' => $dimas->id, 'book_copy_id' => $copy->id,
            'petugas_pinjam_id' => $petugas->id, 'petugas_kembali_id' => $petugas->id,
            'tanggal_pinjam' => now()->subDays(12), 'tanggal_jatuh_tempo' => now()->subDays(5),
            'tanggal_kembali' => now()->subDay(), 'status' => 'kembali', 'kondisi_kembali' => 'bagus',
        ]);
        Fine::create([
            'loan_id' => $loan->id, 'user_id' => $dimas->id, 'jenis_denda' => 'keterlambatan',
            'jumlah_hari_telat' => 5, 'nominal' => 5000, 'status_bayar' => 'belum_lunas',
        ]);
    }

    private function seedUsers(): void
    {
        $users = [
            ['nim' => null, 'nama' => 'Admin Perpustakaan UTB', 'email' => 'petugas@utb.ac.id', 'no_wa' => '081234567890', 'role' => 'petugas', 'qr_member_code' => null, 'is_blocked' => false, 'blocked_reason' => null],
            ['nim' => '25552011153', 'nama' => 'Wiwi Widiastuti', 'email' => '25552011153@utb.ac.id', 'no_wa' => '081222333444', 'role' => 'mahasiswa', 'qr_member_code' => 'UTB-MHS-25552011153', 'is_blocked' => false, 'blocked_reason' => null],
            ['nim' => '25552011154', 'nama' => 'Rizky Pratama', 'email' => '25552011154@utb.ac.id', 'no_wa' => '081298765432', 'role' => 'mahasiswa', 'qr_member_code' => 'UTB-MHS-25552011154', 'is_blocked' => false, 'blocked_reason' => null],
            ['nim' => '25552011155', 'nama' => 'Dimas Saputra', 'email' => '25552011155@utb.ac.id', 'no_wa' => '081355566677', 'role' => 'mahasiswa', 'qr_member_code' => 'UTB-MHS-25552011155', 'is_blocked' => true, 'blocked_reason' => 'Keterlambatan pengembalian buku melebihi batas jatuh tempo (Denda Rp5.000 belum lunas).'],
        ];

        foreach ($users as $u) {
            // Password di-hash otomatis oleh cast 'hashed' pada model User.
            User::updateOrCreate(['email' => $u['email']], $u + ['password' => 'password123']);
        }
    }

    private function seedBooks(): void
    {
        $kategori = [
            'rpl' => ['Rekayasa Perangkat Lunak', '#14534B'],
            'db' => ['Sistem Informasi & Basis Data', '#1D4ED8'],
            'ai' => ['Kecerdasan Buatan & Data', '#9D4EDD'],
            'bis' => ['Manajemen & Bisnis Digital', '#D94E28'],
            'ui' => ['Desain UI/UX & Pengembangan Web', '#F59E0B'],
        ];
        $cat = [];
        foreach ($kategori as $key => [$nama, $warna]) {
            $cat[$key] = Category::updateOrCreate(
                ['nama_kategori' => $nama],
                ['slug' => Str::slug($nama), 'warna_badge' => $warna]
            );
        }

        $books = [
            ['rpl', 'Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', 'Prentice Hall', 2008, '9780132350884', 'RAK-RPL-01', '#CleanCode #RPL #BestPractice', '#14534B', 'Panduan menulis kode yang bersih, mudah dibaca, dan mudah dirawat melalui prinsip, pola, dan studi kasus refactoring nyata.'],
            ['rpl', "Software Engineering: A Practitioner's Approach", 'Roger S. Pressman', 'McGraw-Hill', 2019, '9781259872976', 'RAK-RPL-02', '#SoftwareEngineering #SDLC #RPL', '#1E6B61', 'Referensi komprehensif rekayasa perangkat lunak: proses, pemodelan, manajemen proyek, dan jaminan kualitas.'],
            ['db', 'Database System Concepts', 'Abraham Silberschatz', 'McGraw-Hill', 2020, '9780078022159', 'RAK-DB-01', '#Database #SQL #BasisData', '#1D4ED8', 'Konsep inti sistem basis data: model relasional, SQL, desain database, transaksi, dan pemrosesan kueri.'],
            ['db', 'Designing Data-Intensive Applications', 'Martin Kleppmann', "O'Reilly Media", 2017, '9781449373320', 'RAK-DB-02', '#BigData #ArsitekturData #Backend', '#2563EB', 'Prinsip di balik sistem data modern: replikasi, partisi, konsistensi, dan pemrosesan batch maupun stream.'],
            ['ai', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell & Peter Norvig', 'Pearson', 2021, '9780134610993', 'RAK-AI-01', '#AI #KecerdasanBuatan #Algoritma', '#9D4EDD', 'Buku teks kecerdasan buatan: pencarian, logika, pembelajaran mesin, dan agen cerdas.'],
            ['ai', 'Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow', 'Aurélien Géron', "O'Reilly Media", 2022, '9781098125974', 'RAK-AI-02', '#MachineLearning #Python #DeepLearning', '#7B2CBF', 'Pengantar praktis machine learning dan deep learning dengan Python beserta contoh proyek end-to-end.'],
            ['bis', 'The Lean Startup', 'Eric Ries', 'Crown Business', 2011, '9780307887894', 'RAK-BIS-01', '#Startup #BisnisDigital #Inovasi', '#D94E28', 'Metode membangun startup melalui eksperimen cepat, validated learning, dan siklus build-measure-learn.'],
            ['bis', 'Manajemen Proyek Sistem Informasi', 'Budi Sutedjo Dharma Oetomo', 'Andi Offset', 2020, '9789792912340', 'RAK-BIS-02', '#ManajemenProyek #SistemInformasi #IT', '#E06D4B', 'Pembahasan perencanaan, pelaksanaan, dan pengendalian proyek sistem informasi dalam organisasi.'],
            ['ui', "Don't Make Me Think, Revisited", 'Steve Krug', 'New Riders', 2014, '9780321965516', 'RAK-UI-01', '#UIUX #Usability #WebDesign', '#F59E0B', 'Prinsip usability web yang ringkas: antarmuka yang jelas dan intuitif tanpa membuat pengguna berpikir keras.'],
            ['ui', 'Laravel: Up & Running', 'Matt Stauffer', "O'Reilly Media", 2023, '9781098153267', 'RAK-UI-02', '#Laravel #PHP #WebDevelopment', '#D97706', 'Panduan pengembangan aplikasi web dengan framework Laravel, dari routing hingga arsitektur aplikasi.'],
        ];

        foreach ($books as $i => [$k, $judul, $penulis, $penerbit, $tahun, $isbn, $rak, $tags, $warna, $sinopsis]) {
            $book = Book::updateOrCreate(['isbn' => $isbn], [
                'category_id' => $cat[$k]->id,
                'judul' => $judul,
                'penulis' => $penulis,
                'penerbit' => $penerbit,
                'tahun_terbit' => $tahun,
                'kode_rak' => $rak,
                'hashtags' => $tags,
                'sinopsis' => $sinopsis,
                'warna_punggung' => $warna,
            ]);

            // 5 buku pertama "lama" (45-60 hari lalu); 5 buku terakhir baru -> badge Koleksi Baru.
            $book->forceFill(['created_at' => $i < 5 ? now()->subDays(45 + $i * 3) : now()->subDays($i - 4)])->saveQuietly();

            for ($c = 1; $c <= 2; $c++) {
                $kode = sprintf('UTB-BK%03d-C%d', $i + 1, $c);
                BookCopy::firstOrCreate(['kode_eksemplar' => $kode], [
                    'book_id' => $book->id,
                    'qr_code_hash' => hash('sha256', $kode . '|' . config('app.key')),
                    'status' => 'tersedia',
                ]);
            }
        }
    }
}
