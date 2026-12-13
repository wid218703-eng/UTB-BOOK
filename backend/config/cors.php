<?php

/*
| Origin yang diizinkan dibaca dari CORS_ALLOWED_ORIGINS (pisahkan dengan koma).
| Jika tidak diisi, semua origin diizinkan ('*'). Aman karena autentikasi memakai
| Bearer token (bukan cookie), sehingga supports_credentials = false.
| Garis miring di akhir URL dibuang agar "https://utb-book.vercel.app/" tetap cocok.
*/
$origins = array_values(array_filter(array_map(
    fn ($o) => rtrim(trim($o), '/'),
    explode(',', (string) env('CORS_ALLOWED_ORIGINS', '*'))
)));

return [

    'paths' => ['api/*', 'storage/*', 'sanctum/csrf-cookie', 'up'],

    'allowed_methods' => ['*'],

    'allowed_origins' => $origins ?: ['*'],

    // Izinkan juga URL preview Vercel (utb-book-xxxx.vercel.app)
    'allowed_origins_patterns' => ['#^https://utb-book(-[a-z0-9-]+)?\.vercel\.app$#'],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => false,

];
