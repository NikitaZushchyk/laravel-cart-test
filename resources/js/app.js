import './bootstrap';

// Simple shop frontend without frameworks

const apiBase = '/api';

async function jsonRequest(url, options = {}) {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': token,
        ...(options.headers || {}),
    };

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include'
    });

    if (!response.ok) {
        let message = `Request failed with status ${response.status}`;
        try {
            const data = await response.json();
            if (data?.message) {
                message = data.message;
            }
        } catch {
            // ignore
        }
        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function formatPrice(value) {
    const number = Number(value) || 0;
    return `$${number.toFixed(2)}`;
}

function initShop() {
    const productsContainer = document.getElementById('products-list');
    if (!productsContainer) {
        return; // not on shop page
    }

    const productsLoading = document.getElementById('products-loading');
    const productsError = document.getElementById('products-error');

    const cartEmpty = document.getElementById('cart-empty');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const cartError = document.getElementById('cart-error');
    const cartItemsCount = document.getElementById('cart-items-count');
    const cartTotalPrice = document.getElementById('cart-total-price');

    let productsIndex = new Map();
    let currentCart = null;

    function showProductsError(message) {
        if (!productsError) return;
        productsError.textContent = message;
        productsError.classList.remove('hidden');
    }

    function clearProductsError() {
        if (!productsError) return;
        productsError.textContent = '';
        productsError.classList.add('hidden');
    }

    function showCartError(message) {
        if (!cartError) return;
        cartError.textContent = message;
        cartError.classList.remove('hidden');
    }

    function clearCartError() {
        if (!cartError) return;
        cartError.textContent = '';
        cartError.classList.add('hidden');
    }

    function renderProducts(products) {
        productsIndex = new Map(products.map(p => [p.id, p]));
        productsContainer.innerHTML = '';

        if (!products.length) {
            productsContainer.innerHTML = '<p class="text-sm text-gray-500">No products available.</p>';
            return;
        }

        for (const product of products) {
            const card = document.createElement('div');
            card.className = 'border rounded-lg p-3 flex flex-col justify-between';
            card.innerHTML = `
                <div>
                    <h3 class="font-semibold mb-1">${product.name}</h3>
                    <p class="text-sm text-gray-600 mb-2 line-clamp-3">${product.description || ''}</p>
                </div>
                <div class="flex items-center justify-between mt-2">
                    <span class="font-semibold text-gray-900">${formatPrice(product.price)}</span>
                    <button
                        type="button"
                        data-product-id="${product.id}"
                        class="px-3 py-1.5 rounded bg-gray-900 text-white text-xs hover:bg-black"
                    >
                        Add to cart
                    </button>
                </div>
            `;
            productsContainer.appendChild(card);
        }
    }

    function renderCart() {
        if (!currentCart || !currentCart.products || !currentCart.products.length) {
            cartEmpty.classList.remove('hidden');
            cartItemsContainer.classList.add('hidden');
            cartSummary.classList.add('hidden');
            cartItemsContainer.innerHTML = '';
            cartItemsCount.textContent = '0';
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        cartEmpty.classList.add('hidden');
        cartItemsContainer.classList.remove('hidden');
        cartSummary.classList.remove('hidden');
        cartItemsContainer.innerHTML = '';

        let totalItems = 0;
        let totalPrice = 0;

        for (const item of currentCart.products) {
            const quantity = item.pivot?.quantity ?? 1;
            totalItems += quantity;
            totalPrice += Number(item.price || 0) * quantity;

            const row = document.createElement('div');
            row.className = 'flex items-center justify-between border rounded p-2 text-sm';
            row.innerHTML = `
                <div class="flex-1 mr-2">
                    <div class="font-medium">${item.name}</div>
                    <div class="text-xs text-gray-500">${formatPrice(item.price)}</div>
                </div>
                <div class="flex items-center gap-2">
                    <button
                        type="button"
                        data-action="decrease"
                        data-product-id="${item.id}"
                        class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center text-xs"
                    >
                        -
                    </button>
                    <input
                        type="number"
                        min="1"
                        value="${quantity}"
                        data-role="quantity-input"
                        data-product-id="${item.id}"
                        class="w-14 px-1 py-0.5 text-center border border-gray-300 rounded text-xs"
                    />
                    <button
                        type="button"
                        data-action="increase"
                        data-product-id="${item.id}"
                        class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center text-xs"
                    >
                        +
                    </button>
                </div>
                <div class="w-20 text-right text-sm font-semibold">
                    ${formatPrice(Number(item.price || 0) * quantity)}
                </div>
                <button
                    type="button"
                    data-action="remove"
                    data-product-id="${item.id}"
                    class="ml-2 text-xs text-red-600 hover:text-red-700"
                >
                    ×
                </button>
            `;
            cartItemsContainer.appendChild(row);
        }

        cartItemsCount.textContent = String(totalItems);
        cartTotalPrice.textContent = formatPrice(totalPrice);
    }

    productsContainer.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-product-id]');
        if (!button) return;
        const productId = button.getAttribute('data-product-id');
        if (!productId) return;

        button.disabled = true;
        button.textContent = 'Adding...';
        clearCartError();

        try {
            const data = await jsonRequest(
                `${apiBase}/cart/add/${productId}`,
                { method: 'POST' },
            );
            currentCart = data.cart;
            renderCart();
        } catch (error) {
            showCartError(error.message);
        } finally {
            button.disabled = false;
            button.textContent = 'Add to cart';
        }
    });

    async function loadProductsAndCart() {
        try {
            clearProductsError();
            clearCartError();
            if (productsLoading) {
                productsLoading.classList.remove('hidden');
            }

            const [products, cart] = await Promise.all([
                jsonRequest(`${apiBase}/products`),
                jsonRequest(`${apiBase}/cart`),
            ]);

            if (productsLoading) {
                productsLoading.classList.add('hidden');
            }

            renderProducts(products || []);
            currentCart = cart;
            renderCart();
        } catch (error) {
            if (productsLoading) {
                productsLoading.classList.add('hidden');
            }
            showProductsError(error.message);
        }
    }

    cartItemsContainer.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button || !currentCart) return;

        const action = button.getAttribute('data-action');
        const productId = button.getAttribute('data-product-id');
        if (!action || !productId) return;

        clearCartError();

        const product = currentCart.products.find(p => String(p.id) === String(productId));
        if (!product) {
            showCartError('Product not found in cart.');
            return;
        }

        const currentQty = product.pivot?.quantity ?? 1;
        let newQty = currentQty;

        if (action === 'increase') {
            newQty = currentQty + 1;
        } else if (action === 'decrease') {
            newQty = currentQty - 1;
        } else if (action === 'remove') {
            newQty = 0;
        }

        try {
            if (newQty <= 0) {
                const data = await jsonRequest(
                    `${apiBase}/cart/${currentCart.id}/remove/${productId}`,
                    { method: 'DELETE' },
                );
                currentCart = data.cart ?? data;
            } else {
                const data = await jsonRequest(
                    `${apiBase}/cart/${currentCart.id}/update/${productId}`,
                    {
                        method: 'PUT',
                        body: JSON.stringify({ quantity: newQty }),
                    },
                );
                currentCart = data.cart ?? data;
            }
            renderCart();
        } catch (error) {
            showCartError(error.message);
        }
    });

    cartItemsContainer.addEventListener('change', async (event) => {
        const input = event.target.closest('input[data-role="quantity-input"]');
        if (!input || !currentCart) return;

        const productId = input.getAttribute('data-product-id');
        let newQty = Number(input.value);

        if (!Number.isInteger(newQty) || newQty < 1) {
            newQty = 1;
            input.value = '1';
        }

        clearCartError();

        try {
            const data = await jsonRequest(
                `${apiBase}/cart/${currentCart.id}/update/${productId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ quantity: newQty }),
                },
            );
            currentCart = data.cart ?? data;
            renderCart();
        } catch (error) {
            showCartError(error.message);
        }
    });

    loadProductsAndCart();
}

document.addEventListener('DOMContentLoaded', initShop);

