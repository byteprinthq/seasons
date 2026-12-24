<?php

use Illuminate\Support\Facades\Route;
use Seasons\MineController;

// /api/client/extensions/seasons. For everybody who is signed in, each for themselves.
Route::put('/mine', [MineController::class, 'save']);
