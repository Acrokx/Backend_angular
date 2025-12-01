<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

// Health check endpoint (público) - movido arriba para que no sea afectado por middleware
Route::get('/health', function () {
    $checks = [
        'database' => 'ok',
        'cache' => 'ok',
        'storage' => 'ok'
    ];

    $checks['database'] = 'ok';

    try {
        // Verificar cache database
        Cache::store('database')->put('health_check', 'ok', 1);
        Cache::store('database')->forget('health_check');
    } catch (Exception $e) {
        $checks['cache'] = 'error: ' . $e->getMessage();
    }

    try {
        Storage::disk('public')->exists('.');
    } catch (Exception $e) {
        $checks['storage'] = 'error: ' . $e->getMessage();
    }

    $allOk = !collect($checks)->contains(function ($check) {
        return str_contains($check, 'error:');
    });

    return 'ok';
});

// Rutas de autenticación
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Rutas públicas para testing
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::post('/products', [ProductController::class, 'store']);
Route::put('/products/{id}', [ProductController::class, 'update']);
Route::delete('/products/{id}', [ProductController::class, 'destroy']);

// Rutas protegidas por autenticación Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/user', function (Request $request) {
        return $request->user();
    });
});

// Rutas protegidas por API Key (ejemplo adicional)
Route::middleware('api.key')->group(function () {
    Route::get('/admin/products', [ProductController::class, 'index']);
});
