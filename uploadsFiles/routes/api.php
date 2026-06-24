<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UploadFileController;

Route::post('/uploadfile', [UploadFileController::class, 'index']);


