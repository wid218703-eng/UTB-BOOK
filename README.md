# UTB-Book — Sistem Informasi Perpustakaan Universitas Teknologi Bandung

Aplikasi web manajemen perpustakaan kampus berbasis arsitektur terpisah **Laravel (Backend REST API)** dan **React + Vite + Tailwind CSS (Frontend SPA)** dengan database **MySQL**.

## Struktur Repositori

```text
.
├── backend/                  # Laravel API, migrasi, seeder, scheduler, CORS
│   ├── config/
│   │   ├── blacklist.php     # Daftar kata terlarang untuk moderasi ulasan
│   │   └── cors.php          # Konfigurasi CORS (membaca CORS_ALLOWED_ORIGINS / FRONTEND_URL)
│   └── database/
│       ├── migrations/       # Migrasi tabel sesuai urutan Foreign Key
│       ├── seeders/          # DatabaseSeeder (4 akun, 5 kategori, 10 buku, 20 eksemplar)
│       └── utb_book.sql      # Hasil ekspor database MySQL lokal beserta data percobaan
├── frontend/                 # React + Tailwind CSS v4 (Vite)
│   ├── .env.example          # Contoh variabel VITE_API_URL
│   └── vercel.json           # Rewrite SPA untuk deployment di Vercel
└── start-dev.bat             # Skrip cepat jalankan backend, scheduler, dan frontend (Laragon)
```

---

## Akun Uji Coba (Password: `password123`)

| Peran | Login (Email / NIM) | Keterangan |
|---|---|---|
| Petugas | `petugas@utb.ac.id` | Akses penuh Meja Sirkulasi, Buku, Cetak Label QR, Denda, Usulan Buku |
| Mahasiswa 1 | `25552011153` (`25552011153@utb.ac.id`) | Akun normal (Wiwi Widiastuti) |
| Mahasiswa 2 | `25552011154` (`25552011154@utb.ac.id`) | Akun normal (Rizky Pratama) |
| Mahasiswa 3 | `25552011155` (`25552011155@utb.ac.id`) | Akun simulasi terblokir / denda (Dimas Saputra) |

---

## 1. Panduan Push ke GitHub

Repositori Git lokal sudah diinisialisasi, di-commit, dan dihubungkan ke remote `origin`:
`https://github.com/wid218703-eng/UTB-BOOK.git`

Langkah push ke GitHub dari folder root proyek:

1. Buka terminal (PowerShell / Git Bash) di folder proyek:
   ```powershell
   cd "C:\Users\ACER\Downloads\UTB book"
   ```
2. Pastikan remote `origin` sudah sesuai dan cek status branch:
   ```bash
   git remote -v
   git status
   ```
3. Push branch `main` ke GitHub:
   ```bash
   git push -u origin main
   ```
   > **Catatan:** Jika GitHub meminta autentikasi, login melalui jendela browser Git Credential Manager atau gunakan Personal Access Token (PAT) GitHub sebagai password.
   > Jika repositori GitHub Anda sudah memiliki commit awal (misalnya `README` bawaan), tarik dulu dengan `git pull origin main --allow-unrelated-histories` atau gunakan `git push -u origin main --force` hanya jika ingin menimpa repositori kosong/awal.

---

## 2. Cara Import Database MySQL (`utb_book.sql`)

Tersedia dua cara menyiapkan database di komputer lokal maupun server produksi:

### Opsi A — Import File `backend/database/utb_book.sql` (Dengan Data Percobaan)
1. Buat database kosong bernama `utb_book` di MySQL (charset `utf8mb4_unicode_ci`).
2. **Via CLI / Terminal MySQL:**
   ```bash
   mysql -u root -p utb_book < backend/database/utb_book.sql
   ```
   *(Di Laragon Portable tanpa password, cukup `mysql -u root utb_book < backend/database/utb_book.sql`)*
3. **Via phpMyAdmin / HeidiSQL:**
   - Pilih database `utb_book`.
   - Buka menu **Import** (phpMyAdmin) atau **File → Load SQL file** (HeidiSQL).
   - Pilih file `backend/database/utb_book.sql` lalu jalankan.

### Opsi B — Migrasi & Seeder Bersih (Laravel Artisan)
```bash
cd backend
php artisan migrate
php artisan db:seed
```

---

## 3. Menjalankan Secara Lokal (Development)

1. Aktifkan MySQL di Laragon / XAMPP dan pastikan database `utb_book` sudah di-import.
2. **Backend:**
   ```bash
   cd backend
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan storage:link
   php artisan serve --host=127.0.0.1 --port=8000
   ```
   Jalankan scheduler di terminal terpisah:
   ```bash
   php artisan schedule:work
   ```
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Buka `http://localhost:5173` (proxy `/api` dan `/storage` di `vite.config.js` otomatis meneruskan ke `http://127.0.0.1:8000`).

---

## 4. Panduan Deployment Terpisah (Backend & Frontend)

### A. Deploy Backend Laravel (VPS / Shared Hosting / Railway / Render)
1. Arahkan root proyek backend ke folder `backend/` (dan document root web server ke `backend/public/`).
2. Install dependensi produksi:
   ```bash
   composer install --no-dev --optimize-autoloader
   ```
3. Salin `.env.example` menjadi `.env` lalu atur variabel lingkungan berikut:
   ```env
   APP_NAME=UTB-Book
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://api.domain-anda.com
   APP_TIMEZONE=Asia/Jakarta

   # Domain frontend React yang diizinkan oleh CORS (pisahkan dengan koma jika lebih dari satu)
   FRONTEND_URL=https://utb-book.vercel.app
   CORS_ALLOWED_ORIGINS=https://utb-book.vercel.app

   DB_CONNECTION=mysql
   DB_HOST=host-database-anda
   DB_PORT=3306
   DB_DATABASE=utb_book
   DB_USERNAME=user-database
   DB_PASSWORD=password-database
   ```
4. Jalankan perintah inisialisasi Laravel:
   ```bash
   php artisan key:generate
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   ```
5. Import `backend/database/utb_book.sql` ke MySQL produksi, atau jalankan `php artisan migrate --force && php artisan db:seed --force`.
6. **Aktifkan Cron Job** di server agar booking hangus > 24 jam (`bookings:expire`) dan denda harian pukul 00.01 WIB (`loans:daily`) berjalan otomatis:
   ```cron
   * * * * * cd /path/ke/backend && php artisan schedule:run >> /dev/null 2>&1
   ```

### B. Deploy Frontend React (Vercel / Netlify / Cloudflare Pages)
1. Hubungkan repositori GitHub `UTB-BOOK` ke platform hosting pilihan Anda (misalnya Vercel).
2. Atur konfigurasi build:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Tambahkan **Environment Variable**:
   - `VITE_API_URL` = `https://api.domain-anda.com/api` *(sesuaikan dengan URL backend Laravel yang sudah aktif; gambar sampul `/storage/...` otomatis diarahkan ke domain backend yang sama)*.
4. File `frontend/vercel.json` sudah disertakan untuk menangani SPA routing agar reload halaman tidak menghasilkan 404.
5. Setelah frontend mendapatkan domain (misalnya `https://utb-book.vercel.app`), pastikan domain tersebut sudah dimasukkan ke `CORS_ALLOWED_ORIGINS` pada `.env` backend Laravel lalu jalankan `php artisan config:cache`.
