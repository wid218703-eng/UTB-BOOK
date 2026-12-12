@echo off
rem UTB-Book - jalankan backend, scheduler, dan frontend (Laragon Portable)
rem Pastikan MySQL Laragon sudah Start (database utb_book aktif).
set LB=C:\Users\ACER\Downloads\laragon-portable\bin
set PHP_DIR=%LB%\php\php-8.3.37-Win32-vs16-x64
set NODE_DIR=%LB%\nodejs\node-v22
set ROOT=%~dp0

start "UTB-Book API (Laravel :8000)" cmd /k "set PATH=%PHP_DIR%;%PATH% && cd /d %ROOT%backend && php artisan serve --host=127.0.0.1 --port=8000"
start "UTB-Book Scheduler" cmd /k "set PATH=%PHP_DIR%;%PATH% && cd /d %ROOT%backend && php artisan schedule:work"
start "UTB-Book Frontend (Vite :5173)" cmd /k "set PATH=%NODE_DIR%;%PATH% && cd /d %ROOT%frontend && npm.cmd run dev"

echo.
echo Buka http://localhost:5173 di browser.
echo Akun uji (password: password123): petugas@utb.ac.id, 25552011153, 25552011154, 25552011155 (terblokir)
