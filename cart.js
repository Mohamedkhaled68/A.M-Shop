document.addEventListener("DOMContentLoaded", function () {
    // DOM elements
    const cartItemsContainer = document.getElementById("cartItems");
    const subtotalElement = document.getElementById("subtotal");
    const shippingElement = document.getElementById("shipping");
    const discountElement = document.getElementById("discount");
    const totalElement = document.getElementById("total");
    const cartCounters = document.querySelectorAll(".cart-counter");
    const clearCartBtn = document.querySelector(".clear-cart");
    const continueShoppingBtn = document.querySelector(".continue-shopping");
    const checkoutBtn = document.querySelector(".checkout-button");
    const couponForm = document.querySelector(".coupon-form");
    const loadingOverlay = document.getElementById("loadingOverlay");

    // Variables
    let cartItems = [];
    let couponApplied = false;
    const shippingCost = 5.99;

    // Initialize cart
    initCart();

    // Event listeners
    clearCartBtn.addEventListener("click", clearCart);
    continueShoppingBtn.addEventListener("click", () => {
        window.location.href = "index.html#shop";
    });
    checkoutBtn.addEventListener("click", proceedToCheckout);

    if (couponForm) {
        couponForm.addEventListener("submit", function (e) {
            e.preventDefault();
            applyCoupon();
        });
    }

    // Functions
    function initCart() {
        // Load cart data from localStorage
        cartItems = JSON.parse(localStorage.getItem("cart")) || [];

        // Update cart UI
        updateCartUI();
    }

    function updateCartUI() {
        // Update cart count
        updateCartCount();

        // Show empty cart message if cart is empty
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Looks like you haven't added any products to your cart yet.</p>
                    <a href="../index.html" class="btn">Continue Shopping</a>
                </div>
            `;

            // Disable checkout and clear cart buttons
            if (checkoutBtn) checkoutBtn.disabled = true;
            if (clearCartBtn) clearCartBtn.disabled = true;

            // Reset summary values
            updateSummary(0, 0, 0);
            return;
        }

        // Enable buttons
        if (checkoutBtn) checkoutBtn.disabled = false;
        if (clearCartBtn) clearCartBtn.disabled = false;

        // Build cart items HTML
        let cartHTML = "";
        let subtotal = 0;

        cartItems.forEach((item) => {
            // Calculate item price (handle sale price if exists)
            const itemPrice = item.hasSale
                ? parseFloat(item.salePrice)
                : parseFloat(item.price);
            const itemTotal = itemPrice * item.quantity;
            subtotal += itemTotal;

            // Original price display for items on sale
            const originalPriceHTML = item.hasSale
                ? `<span class="cart-item-original-price">$${item.price}</span>`
                : "";

            cartHTML += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image" style="background-image: url('.${
                        item.image
                    }')"></div>
                    
                    <div class="cart-item-details">
                        <h3 class="cart-item-title">${item.title}</h3>
                        <p class="cart-item-category">${item.category}</p>
                        
                        <div class="price-qty-row">
                            <div>
                                <span class="cart-item-price">$${itemPrice.toFixed(
                                    2
                                )}</span>
                                ${originalPriceHTML}
                            </div>
                            
                            <div class="quantity-controls">
                                <button class="qty-btn decrease-qty" onclick="decreaseQuantity('${
                                    item.id
                                }')">-</button>
                                <input type="number" min="1" value="${
                                    item.quantity
                                }" class="qty-input" data-id="${
                item.id
            }" onchange="updateItemQuantity('${item.id}', this.value)">
                                <button class="qty-btn increase-qty" onclick="increaseQuantity('${
                                    item.id
                                }')">+</button>
                            </div>
                            
                            <div class="item-total">$${itemTotal.toFixed(
                                2
                            )}</div>
                        </div>
                    </div>
                    
                    <button class="remove-item" onclick="removeCartItem('${
                        item.id
                    }')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = cartHTML;

        // Calculate discount if coupon is applied
        const discount = couponApplied ? subtotal * 0.1 : 0; // 10% discount

        // Update summary
        updateSummary(subtotal, shippingCost, discount);

        // Add event listeners to quantity controls
        addQuantityControlListeners();
    }

    function updateSummary(subtotal, shipping, discount) {
        const total = subtotal + shipping - discount;

        // Update summary elements
        if (subtotalElement)
            subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        if (shippingElement)
            shippingElement.textContent =
                subtotal > 0 ? `$${shipping.toFixed(2)}` : "$0.00";
        if (discountElement)
            discountElement.textContent = `-$${discount.toFixed(2)}`;
        if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;
    }

    function updateCartCount() {
        const itemCount = cartItems.reduce(
            (total, item) => total + item.quantity,
            0
        );

        // Update all cart counter elements
        cartCounters.forEach((counter) => {
            counter.textContent = itemCount;

            // Show/hide counter based on items in cart
            if (itemCount > 0) {
                counter.style.display = "flex";
            } else {
                counter.style.display = "none";
            }
        });
    }

    function addQuantityControlListeners() {
        // Add event listeners for quantity input changes
        const qtyInputs = document.querySelectorAll(".qty-input");
        qtyInputs.forEach((input) => {
            input.addEventListener("change", function () {
                const id = this.getAttribute("data-id");
                const quantity = parseInt(this.value);

                if (quantity < 1) {
                    this.value = 1;
                    updateItemQuantity(id, 1);
                } else {
                    updateItemQuantity(id, quantity);
                }
            });
        });
    }

    function clearCart() {
        // Clear cart items array
        cartItems = [];

        // Update localStorage
        localStorage.setItem("cart", JSON.stringify(cartItems));

        // Reset coupon
        couponApplied = false;

        // Update UI
        updateCartUI();
    }

    function applyCoupon() {
        const couponInput = document.querySelector(".coupon-input");
        const couponCode = couponInput.value.trim().toUpperCase();

        // Simple validation
        if (!couponCode) {
            alert("Please enter a coupon code");
            return;
        }

        // Check if coupon is valid (example codes)
        const validCoupons = ["SUMMER10", "WELCOME10", "DISCOUNT10"];

        if (validCoupons.includes(couponCode)) {
            couponApplied = true;

            // Calculate new totals
            const subtotal = cartItems.reduce((total, item) => {
                const itemPrice = item.hasSale
                    ? parseFloat(item.salePrice)
                    : parseFloat(item.price);
                return total + itemPrice * item.quantity;
            }, 0);

            const discount = subtotal * 0.1; // 10% discount

            // Update summary
            updateSummary(subtotal, shippingCost, discount);

            // Show success message
            alert("Coupon applied successfully!");

            // Reset input
            couponInput.value = "";
        } else {
            // Show error message
            alert("Invalid coupon code");
        }
    }

    function proceedToCheckout() {
        // Show loading overlay
        loadingOverlay.style.display = "flex";

        // Simulate checkout process (replace with actual checkout logic)
        setTimeout(() => {
            // Hide loading overlay
            loadingOverlay.style.display = "none";

            // Show confirmation
            alert("Order placed successfully!");

            // Clear cart after successful checkout
            clearCart();

            // Redirect to home page
            window.location.href = "index.html";
        }, 2000);
    }

    // Make functions available globally
    // Remove item from cart
    window.removeCartItem = function (id) {
        cartItems = cartItems.filter((item) => item.id !== id);

        // Update localStorage
        localStorage.setItem("cart", JSON.stringify(cartItems));

        // Update UI
        updateCartUI();
    };

    // Increase item quantity
    window.increaseQuantity = function (id) {
        const item = cartItems.find((item) => item.id === id);
        if (item) {
            item.quantity += 1;

            // Update localStorage
            localStorage.setItem("cart", JSON.stringify(cartItems));

            // Update UI
            updateCartUI();
        }
    };

    // Decrease item quantity
    window.decreaseQuantity = function (id) {
        const item = cartItems.find((item) => item.id === id);
        if (item && item.quantity > 1) {
            item.quantity -= 1;

            // Update localStorage
            localStorage.setItem("cart", JSON.stringify(cartItems));

            // Update UI
            updateCartUI();
        }
    };

    // Update quantity from input field
    window.updateItemQuantity = function (id, quantity) {
        const item = cartItems.find((item) => item.id === id);
        const newQty = parseInt(quantity);

        if (item && newQty >= 1) {
            item.quantity = newQty;

            // Update localStorage
            localStorage.setItem("cart", JSON.stringify(cartItems));

            // Update UI
            updateCartUI();
        }
    };
});
