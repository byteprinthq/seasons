<?php

use Illuminate\Support\Facades\Route;
use Seasons\AdminController;

// /api/admin/extensions/seasons. The panel lets only administrators through.
Route::get('/plans', [AdminController::class, 'show']);
Route::put('/plans', [AdminController::class, 'save']);
