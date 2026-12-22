<?php

use Illuminate\Support\Facades\Route;
use SmitcloudMinecraft\Http\Controllers\StatusController;

// Final URL: GET /api/client/extensions/smitcloud-minecraft/status
Route::get('/status', StatusController::class)->name('status');
