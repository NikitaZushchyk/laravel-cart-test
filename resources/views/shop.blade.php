<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>Shop - {{ config('app.name', 'Laravel') }}</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-gray-100 text-gray-900">
    <div class="max-w-6xl mx-auto px-4 py-6">
        <header class="flex items-center justify-between mb-6">
            <h1 class="text-2xl font-semibold">Test Shop</h1>

            @if (Route::has('login'))
                <nav class="flex items-center gap-4 text-sm">
                    @auth
                        <span class="text-gray-700">Hi, {{ auth()->user()->name }}</span>
                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <button
                                type="submit"
                                class="px-4 py-1.5 rounded border border-gray-300 hover:border-gray-500 text-sm"
                            >
                                Logout
                            </button>
                        </form>
                    @else
                        <a
                            href="{{ route('login') }}"
                            class="px-4 py-1.5 rounded border border-transparent hover:border-gray-300 text-sm"
                        >
                            Login
                        </a>

                        @if (Route::has('register'))
                            <a
                                href="{{ route('register') }}"
                                class="px-4 py-1.5 rounded border border-gray-300 hover:border-gray-500 text-sm"
                            >
                                Register
                            </a>
                        @endif
                    @endauth
                </nav>
            @endif
        </header>

        <main class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section class="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-lg font-semibold">Products</h2>
                    <span id="products-loading" class="text-xs text-gray-500">Loading products...</span>
                </div>
                <div id="products-error" class="hidden text-sm text-red-600 mb-3"></div>
                <div id="products-list" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Products will be rendered here by JS -->
                </div>
            </section>

            <section class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h2 class="text-lg font-semibold mb-4">Your Cart</h2>
                <div id="cart-empty" class="text-sm text-gray-500">
                    Cart is empty.
                </div>
                <div id="cart-error" class="hidden text-sm text-red-600 mb-3"></div>
                <div id="cart-items" class="space-y-3 hidden">
                    <!-- Cart items will be rendered here by JS -->
                </div>
                <div id="cart-summary" class="mt-4 border-t pt-3 hidden">
                    <div class="flex items-center justify-between text-sm mb-2">
                        <span class="font-medium">Items:</span>
                        <span id="cart-items-count">0</span>
                    </div>
                    <div class="flex items-center justify-between text-base font-semibold">
                        <span>Total:</span>
                        <span id="cart-total-price">$0.00</span>
                    </div>
                </div>
            </section>
        </main>
    </div>
</body>
</html>


