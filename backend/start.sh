#!/bin/sh
set -e

mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache/data storage/logs storage/app/public/covers bootstrap/cache database
chmod -R 775 storage bootstrap/cache database

# Gunakan SQLite secara default jika DB_HOST tidak diisi
if [ -z "${DB_HOST:-}" ]; then
    export DB_CONNECTION=sqlite
    if [ -z "${DB_DATABASE:-}" ] || [ "${DB_DATABASE}" = "utb_book" ]; then
        export DB_DATABASE=/var/www/html/database/database.sqlite
    fi
fi

# Buat file database SQLite otomatis jika belum ada
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    DB_PATH="${DB_DATABASE:-/var/www/html/database/database.sqlite}"
    mkdir -p "$(dirname "$DB_PATH")"
    if [ ! -f "$DB_PATH" ]; then
        touch "$DB_PATH"
    fi
    chmod 664 "$DB_PATH"
fi

# Pastikan symlink storage aktif
php artisan storage:link || true

# Bersihkan cache konfigurasi lama agar env terbaru terbaca
php artisan config:clear || true

# Jalankan migrasi dan seeder (seeder idempotent / aman dijalankan ulang)
php artisan migrate --force
php artisan db:seed --force

# Jalankan server Laravel pada port yang disediakan Render / Railway
exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
