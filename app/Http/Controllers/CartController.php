<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\Request;

class CartController extends Controller
{
    protected CartService $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    public function show(){
        $cart = $this->cartService->show();
        return response()->json($cart);
    }
    public function add(Product $product){
        $cart = $this->cartService->add($product);

        return response()->json([
            'message' => 'Product added to cart',
            'cart' => $cart,
        ]);
    }
    public function update(Cart $cart, Product $product, Request $request){
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);
        $quantity = $request->get('quantity');
        $cart = $this->cartService->update($cart, $product, $quantity);
        return response()->json([
            'message' => 'Quantity updated successfully',
            'cart' => $cart,
        ]);
    }
    public function delete(Cart $cart, Product $product){
        $cart = $this->cartService->delete($cart, $product);
        return response()->json([
            'message' => 'Product deleted successfully',
            'cart' => $cart,
        ]);
    }
}
