<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Product;

class CartService
{
    public function show()
    {
        if ($userId = auth()->id()) {
            return Cart::with('products')->where('user_id', $userId)->first();
        }

        $sessionId = session()->id();
        return Cart::with('products')->where('session_id', $sessionId)->whereNull('user_id')->first();
    }
    public function add(Product $product){
        $userId = auth()->id();
        $sessionId = session()->id();

        $cartQuery = Cart::with('products');

        if ($userId) {
            $cartQuery->where('user_id', $userId);
        } else {
            $cartQuery->where('session_id', $sessionId)->whereNull('user_id');
        }

        $cart = $cartQuery->first();

        if (!$cart) {
            $cart = Cart::create([
                'user_id' => $userId,
                'session_id' => $userId ? null : $sessionId,
            ]);
            $cart->load('products');
        }
        $existing = $cart->products()->where('product_id', $product->id)->first();
        if ($existing) {
            $cart->products()->updateExistingPivot($product->id,['quantity' => $existing->pivot->quantity+1]);
        }else{
            $cart->products()->attach($product->id,['quantity' => 1]);
        }
        return $cart->load('products');
    }
    public function update(Cart $cart, Product $product, $quantity){
        if($cart->user_id != auth()->id() && $cart->session_id  != session()->id()){
            abort(403);
        }
        if(!$cart->products()->find($product->id)){
            abort(404);
        }
        $cart->products()->updateExistingPivot($product->id , ['quantity' => $quantity]);
        return $cart->load('products');
    }
    public function delete(Cart $cart, Product $product){
        if($cart->user_id != auth()->id() && $cart->session_id  != session()->id()){
            abort(403);
        }
        if(!$cart->products()->find($product->id)){
            abort(404);
        }
        $cart->products()->detach($product->id);
        return $cart->load('products');
    }
}
