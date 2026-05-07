<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('about-busmania', function () {
    $this->info('BusMania Laravel localhost app siap digunakan.');
});
