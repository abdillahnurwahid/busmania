<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Middleware bawaan Laravel cukup untuk aplikasi front-end lokal ini.
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Tambahkan handling exception khusus di sini jika diperlukan.
    })->create();
