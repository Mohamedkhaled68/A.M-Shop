const productsContainer = document.getElementById("productsContainer");

const appendProducts = async () => {
    try {
        // Fetch the products.json file
        const response = await fetch("./products.json");

        // Parse the JSON response
        const products = await response.json();

        // Create HTML for each product based on the template
        products.forEach((product) => {
            // Create product container
            const productCard = document.createElement("div");
            productCard.className = "product";

            // Generate the rating stars
            const ratingStars = generateRatingStars(product.ratings);

            // Determine if product has sale and create appropriate price HTML
            const priceHTML = product.hasSale
                ? `<span class="price">${product.salePrice}</span>
                   <span class="original-price">${product.price}</span>`
                : `<span class="price">${product.price}</span>`;

            // Create the product HTML structure
            productCard.innerHTML = `
                <div class="product-image" style="background-image: url('${
                    product.image
                }')">
                    ${
                        product.hasSale
                            ? '<span class="product-badge">Sale</span>'
                            : ""
                    }
                </div>
                <div class="product-content">
                    <p class="product-category">${product.category}</p>
                    <h3>${product.title}</h3>
                    <div class="product-rating">
                        ${ratingStars}
                        <span>(${product.buyCount})</span>
                    </div>
                    <div class="product-price">
                        ${priceHTML}
                    </div>
                    <div class="product-actions">
                        <button class="add-to-cart" data-id="${
                            product.id
                        }">Add to Cart</button>
                        <button class="wishlist">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
            `;

            // Add event listener to the Add to Cart button
            const addToCartBtn = productCard.querySelector(".add-to-cart");
            addToCartBtn.addEventListener("click", () => {
                addToCart(product);
            });

            // Add event listener to the wishlist button
            const wishlistBtn = productCard.querySelector(".wishlist");
            wishlistBtn.addEventListener("click", () => {
                toggleWishlist(product.id);
            });

            // Append the product card to the container
            productsContainer.appendChild(productCard);
        });

        console.log(`Loaded ${products.length} products successfully`);
    } catch (err) {
        console.error("Error loading products:", err);
        productsContainer.innerHTML = `<p class="error-message">Failed to load products. Please try again later.</p>`;
    }
};

// Generate HTML for rating stars based on rating value
const generateRatingStars = (rating) => {
    let starsHTML = "";

    // Create full stars
    for (let i = 1; i <= Math.floor(rating); i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }

    // Add half star if needed
    if (rating % 1 >= 0.5) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }

    // Add empty stars to make total of 5
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }

    return starsHTML;
};

// Function to handle adding products to cart
const addToCart = (product) => {
    // Get existing cart or initialize empty array
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    // Check if product already exists in cart
    const existingProduct = cart.find((item) => item.id === product.id);

    if (existingProduct) {
        // Increment quantity if product already in cart
        existingProduct.quantity += 1;
    } else {
        // Add new product to cart with quantity 1
        cart.push({
            ...product,
            quantity: 1,
        });
    }

    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));

    // Update cart counter in UI if exists
    updateCartCounter();

    // Show feedback to user
    showNotification(`Added ${product.title} to cart!`);
};

// Function to toggle product in wishlist
const toggleWishlist = (productId) => {
    // Get existing wishlist or initialize empty array
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    // Check if product already exists in wishlist
    const index = wishlist.indexOf(productId);

    if (index !== -1) {
        // Remove from wishlist if already added
        wishlist.splice(index, 1);
        showNotification("Removed from wishlist");
    } else {
        // Add to wishlist
        wishlist.push(productId);
        showNotification("Added to wishlist");
    }

    // Save updated wishlist to localStorage
    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    // Update wishlist icons
    updateWishlistIcons();
};

// Function to update wishlist icons based on localStorage
const updateWishlistIcons = () => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const wishlistButtons = document.querySelectorAll(".wishlist");

    wishlistButtons.forEach((button) => {
        const productId = button
            .closest(".product")
            .querySelector(".add-to-cart").dataset.id;
        const icon = button.querySelector("i");

        if (wishlist.includes(productId)) {
            // Product is in wishlist - show filled heart
            icon.classList.remove("far");
            icon.classList.add("fas");
        } else {
            // Product is not in wishlist - show empty heart
            icon.classList.remove("fas");
            icon.classList.add("far");
        }
    });
};

// Update cart counter in the UI
const updateCartCounter = () => {
    const cartCounter = document.querySelector(".cart-counter");
    if (!cartCounter) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);

    cartCounter.textContent = itemCount;

    // Show/hide counter based on items in cart
    if (itemCount > 0) {
        cartCounter.style.display = "flex";
    } else {
        cartCounter.style.display = "none";
    }
};

// Show notification to user
const showNotification = (message) => {
    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.classList.add("fade-out");
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
};

// Initialize the page
document.addEventListener("DOMContentLoaded", () => {
    appendProducts().then(() => {
        // Update wishlist icons after products are loaded
        updateWishlistIcons();

        // Update cart counter
        updateCartCounter();
    });
});
