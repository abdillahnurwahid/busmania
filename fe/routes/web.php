<?php

use Illuminate\Support\Facades\Route;

$pages = [
    'index' => ['dashboard', 'BusMania - Dashboard'],
    'dashboard' => ['dashboard', 'BusMania - Dashboard'],
    'login-user-admin' => ['login-user-admin', 'BusMania - Login User/Admin'],
    'daftar-user' => ['daftar-user', 'BusMania - Daftar User'],
    'cari-tiket' => ['cari-tiket', 'BusMania - Cari Tiket'],
    'pesan-tiket' => ['pesan-tiket', 'BusMania - Pesan Tiket'],
    'bayar' => ['bayar', 'BusMania - Bayar'],
    'berhasil-bayar' => ['berhasil-bayar', 'BusMania - Berhasil Bayar'],
    'tiket-saya' => ['tiket-saya', 'BusMania - Tiket Saya'],
    'detail-tiket-saya' => ['detail-tiket-saya', 'BusMania - Detail Tiket Saya'],
    'profil-user' => ['profil-user', 'BusMania - Profil User'],
    'keluar' => ['keluar', 'BusMania - Keluar'],
    'dashboard-admin' => ['dashboard-admin', 'BusMania - Dashboard Admin'],
    'operasional-admin' => ['operasional-admin', 'BusMania - Operasional Admin'],
    'tambah-jadwal' => ['tambah-jadwal', 'BusMania - Tambah Jadwal'],
    'detail-jadwal' => ['detail-jadwal', 'BusMania - Detail Jadwal'],
    'edit-jadwal' => ['edit-jadwal', 'BusMania - Edit Jadwal'],
    'transaksi-admin' => ['transaksi-admin', 'BusMania - Transaksi Admin'],
    'laporan-admin' => ['laporan-admin', 'BusMania - Laporan Admin'],
];

Route::get('/', function () use ($pages) {
    [$page, $title] = $pages['index'];
    return view('app', compact('page', 'title'));
});

foreach ($pages as $slug => [$page, $title]) {
    Route::get('/'.$slug, function () use ($page, $title) {
        return view('app', compact('page', 'title'));
    })->name($slug);

    // Kompatibel dengan link lama dari JavaScript: dashboard.html, cari-tiket.html, dll.
    Route::get('/'.$slug.'.html', function () use ($page, $title) {
        return view('app', compact('page', 'title'));
    });
}
