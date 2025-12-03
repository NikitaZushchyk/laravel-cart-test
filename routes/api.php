<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/products', [ProductController::class, 'index'])->name('products.index');
Route::get('/products/{id}', [ProductController::class, 'show'])->name('products.show');

Route::get('/cart', [CartController::class, 'show'])->name('cart.show');
Route::post('/cart/add/{product}', [CartController::class, 'add'])->name('cart.add');
Route::put('/cart/{cart}/update/{product}', [CartController::class, 'update'])->scopeBindings()->name('cart.update');
Route::delete('/cart/{cart}/remove/{product}', [CartController::class, 'delete'])->scopeBindings()->name('cart.delete');
