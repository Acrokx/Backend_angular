<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', function () {
    return redirect('/api/products');
})->name('login');

Route::get('/register', function () {
    return redirect('/api/products');
})->name('register');
