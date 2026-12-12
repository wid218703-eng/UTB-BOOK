#!/bin/sh
set -e

mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache/data storage/logs storage/app/public/covers bootstrap/cache
chmod -R 775 storage bootstrap/cache

# Pastikan symlink storage aktif
php artisan storage:link || true

# Jalankan migrasi database secara aman di produksi
php artisan migrate --force

# Opsional: jalankan seeder jika SEED_DATABASE=true di environment variable
if [ "${SEED_DATABASE:-false}" = "true" ]; then
    php artisan db:seed --force
fi

# Bersihkan cache konfigurasi lama agar env terbaru terbaca
php artisan config:clear || true

# Jalankan server Laravel pada port yang disediakan Render / Railway
exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
