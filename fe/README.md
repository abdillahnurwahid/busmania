# BusMania Laravel Localhost

Proyek ini adalah versi Laravel dari file HTML/JS BusMania. Tampilan dan alur interaktif tetap memakai `app.js`, `data.js`, `style.css`, dan penyimpanan browser `localStorage`, tetapi sekarang disajikan melalui route Laravel + Blade.

## Cara menjalankan di localhost

Pastikan sudah ada PHP 8.2+ dan Composer.

```bash
cd busmania_laravel
composer install
cp .env.example .env
php artisan key:generate
php artisan serve
```

Buka:

```text
http://127.0.0.1:8000/login-user-admin.html
```

## Akun demo

User:

```text
email: user@busmania.test
password: 123456
role: User
```

Admin:

```text
email: admin@busmania.test
password: admin123
role: Admin
```

## Catatan

- Link `.html` tetap didukung agar JavaScript lama tidak perlu diubah besar-besaran.
- Data masih tersimpan di `localStorage` browser, belum memakai database MySQL.
- Kalau data lama nyangkut, buka DevTools -> Application -> Local Storage -> hapus data BusMania, atau gunakan incognito.
- File utama Laravel:
  - `routes/web.php`
  - `resources/views/app.blade.php`
  - `public/app.js`
  - `public/data.js`
  - `public/style.css`
  - `public/assets/`
