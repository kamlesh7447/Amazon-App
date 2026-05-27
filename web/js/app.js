// Application State
const STATE = {
    currentView: 'home', // 'home', 'detail', 'cart', 'checkout', 'orders', 'seller'
    selectedProductId: null,
    searchQuery: '',
    selectedCategory: 'all',
    priceFilter: 'all', // 'all', 'under-50', '50-200', 'over-200'
    sortBy: 'featured', // 'featured', 'price-low', 'price-high', 'rating'
    cart: [], // Array of { product: {...}, quantity: 1 }
    wishlist: [], // Array of productIds
    orders: [], // Array of mock completed order objects
    currentUser: {
        name: 'Payal',
        email: 'payal@example.com',
        primeMember: true,
        savedAddress: {
            name: 'Payal Sharma',
            address: '742 Evergreen Terrace',
            city: 'Springfield, OR',
            zip: '97477'
        }
    },
    // For payment flow
    paymentInProgress: false,
    simulatedOTP: '',
    checkoutForm: null,
    checkoutTotals: null,
    // Dynamic local products list (allows adding products in Seller portal)
    localProducts: [...PRODUCTS]
};

// On document load initialize app
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Populate Categories in main subheader and search category dropdown
    populateCategories();
    
    // Set up Global Listeners
    setupGlobalListeners();
    
    // Initial Render of Homepage
    renderView();
    
    // Check if there are saved items or local storage data if needed
    // In our case we start with a clean state and standard mock items
}

// Render the active view based on state
function renderView() {
    const mainContent = document.getElementById('main-content-area');
    if (!mainContent) return;

    // Scroll to top
    window.scrollTo(0, 0);

    // Hide search suggestions
    hideSearchSuggestions();

    // Close invoice if open
    closeInvoiceModal();

    switch(STATE.currentView) {
        case 'home':
            renderHomeView(mainContent);
            break;
        case 'detail':
            renderDetailView(mainContent);
            break;
        case 'cart':
            renderCartView(mainContent);
            break;
        case 'checkout':
            renderCheckoutView(mainContent);
            break;
        case 'orders':
            renderOrdersView(mainContent);
            break;
        case 'seller':
            renderSellerView(mainContent);
            break;
        default:
            renderHomeView(mainContent);
    }

    // Highlight current active tab in nav/subheader
    updateSubNavHighlight();
    updateCartCountBadges();
}

// Navigation wrapper
function navigateTo(view, productId = null) {
    STATE.currentView = view;
    STATE.selectedProductId = productId;
    renderView();
}

function navigateToProduct(productId) {
    navigateTo('detail', productId);
}

// Update sub navigation styling based on active page
function updateSubNavHighlight() {
    document.querySelectorAll('.sub-nav-item').forEach(item => {
        item.classList.remove('active');
        if (STATE.currentView === 'home' && STATE.selectedCategory === item.dataset.category) {
            item.classList.add('active');
        }
    });

    // Special navigation highlights
    const sellerLink = document.getElementById('nav-seller-link');
    const ordersLink = document.getElementById('nav-orders-link');
    if (sellerLink) sellerLink.classList.toggle('active', STATE.currentView === 'seller');
    if (ordersLink) ordersLink.classList.toggle('active', STATE.currentView === 'orders');
}

// Populates category lists in HTML
function populateCategories() {
    const headerCatSelect = document.getElementById('search-category-select');
    const subNavLinks = document.getElementById('sub-nav-links');

    if (headerCatSelect) {
        headerCatSelect.innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }

    if (subNavLinks) {
        subNavLinks.innerHTML = CATEGORIES.map(c => `
            <a href="#" class="sub-nav-item ${c.id === 'all' ? 'active' : ''}" data-category="${c.id}" onclick="handleCategoryClick('${c.id}')">
                ${c.name}
            </a>
        `).join('');
    }
}

// Event handlers for header operations
function handleCategoryClick(categoryId) {
    STATE.selectedCategory = categoryId;
    STATE.currentView = 'home';
    renderView();
}

function setupGlobalListeners() {
    // Search Bar Live Suggestions
    const searchInput = document.getElementById('nav-search-input');
    const searchSuggestions = document.getElementById('search-suggestions-box');
    const searchBtn = document.getElementById('nav-search-submit');
    const categorySelect = document.getElementById('search-category-select');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            let val = e.target.value;
            STATE.searchQuery = val;
            showSearchSuggestions(val);
        });

        searchInput.addEventListener('focus', (e) => {
            showSearchSuggestions(e.target.value);
        });

        // Hide suggestions on clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-search-bar-container')) {
                hideSearchSuggestions();
            }
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                triggerSearch();
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            triggerSearch();
        });
    }

    if (categorySelect) {
        categorySelect.addEventListener('change', (e) => {
            STATE.selectedCategory = e.target.value;
        });
    }

    // Modal Close Triggers
    document.querySelectorAll('.close-modal-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            closeModals();
        });
    });
}

function triggerSearch() {
    const searchInput = document.getElementById('nav-search-input');
    if (searchInput) {
        STATE.searchQuery = searchInput.value;
        STATE.currentView = 'home';
        renderView();
    }
}

function showSearchSuggestions(query) {
    const suggestionsBox = document.getElementById('search-suggestions-box');
    if (!suggestionsBox) return;

    if (!query || query.trim().length === 0) {
        suggestionsBox.style.display = 'none';
        return;
    }

    const q = query.toLowerCase();
    
    // Filter matching products
    const matches = STATE.localProducts.filter(p => {
        const catMatch = STATE.selectedCategory === 'all' || p.category === STATE.selectedCategory;
        const textMatch = p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
        return catMatch && textMatch;
    }).slice(0, 6);

    if (matches.length === 0) {
        suggestionsBox.innerHTML = '<div class="suggestion-item no-matches">No matches found</div>';
    } else {
        suggestionsBox.innerHTML = matches.map(p => `
            <div class="suggestion-item" onclick="selectSuggestion('${p.id}', '${p.title.replace(/'/g, "\\'")}')">
                <i class="fas fa-search text-muted"></i>
                <span class="suggestion-text">${p.title}</span>
                <span class="suggestion-cat">in ${p.category}</span>
            </div>
        `).join('');
    }
    suggestionsBox.style.display = 'block';
}

function hideSearchSuggestions() {
    const suggestionsBox = document.getElementById('search-suggestions-box');
    if (suggestionsBox) suggestionsBox.style.display = 'none';
}

function selectSuggestion(id, title) {
    const searchInput = document.getElementById('nav-search-input');
    if (searchInput) searchInput.value = title;
    STATE.searchQuery = title;
    navigateToProduct(id);
}

// Render functions
function renderHomeView(container) {
    // 1. Get filtered products
    let filtered = STATE.localProducts.filter(p => {
        const catMatch = STATE.selectedCategory === 'all' || p.category === STATE.selectedCategory;
        let queryMatch = true;
        if (STATE.searchQuery && STATE.searchQuery.trim().length > 0) {
            const q = STATE.searchQuery.toLowerCase();
            queryMatch = p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
        }

        let priceMatch = true;
        if (STATE.priceFilter === 'under-50') priceMatch = p.price < 50;
        else if (STATE.priceFilter === '50-200') priceMatch = p.price >= 50 && p.price <= 200;
        else if (STATE.priceFilter === 'over-200') priceMatch = p.price > 200;

        return catMatch && queryMatch && priceMatch;
    });

    // 2. Sort products
    if (STATE.sortBy === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (STATE.sortBy === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (STATE.sortBy === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    // Build side filters panel and main home content
    let productsGridHTML = filtered.map(p => UIComponents.renderProductCard(p)).join('');
    if (filtered.length === 0) {
        productsGridHTML = `
            <div class="no-products-found">
                <i class="fas fa-search-minus fa-3x mb-3 text-muted"></i>
                <h2>No products found matching your search.</h2>
                <p>Try checking your spelling or clearing filters to see more results.</p>
                <button class="btn btn-primary" onclick="clearFilters()">Clear All Filters</button>
            </div>
        `;
    }

    container.innerHTML = `
        <!-- Hero Carousel Banner -->
        ${STATE.searchQuery ? '' : `
        <div class="hero-banner-container">
            <div class="hero-slides">
                <div class="hero-slide active" style="background: linear-gradient(to bottom, rgba(19, 25, 33, 0.4), rgba(234, 237, 237, 1)), url('https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200') center/cover;">
                    <div class="hero-banner-content">
                        <h1>Mega E-Commerce Shopping Festival</h1>
                        <p>Enjoy exclusive Prime discounts up to 50% off across electronics and fashion apparel.</p>
                        <button class="btn btn-secondary mt-3" onclick="handleCategoryClick('electronics')">Explore Electronics</button>
                    </div>
                </div>
            </div>
        </div>
        `}

        <div class="home-layout-grid">
            <!-- Sidebar Filters -->
            <aside class="home-sidebar-filters">
                <h3>Filters & Settings</h3>
                <hr>
                
                <h4>Price Ranges</h4>
                <div class="filter-radio-group">
                    <label class="filter-radio">
                        <input type="radio" name="price-filter" value="all" ${STATE.priceFilter === 'all' ? 'checked' : ''} onchange="handlePriceFilterChange(this.value)">
                        Any Price
                    </label>
                    <label class="filter-radio">
                        <input type="radio" name="price-filter" value="under-50" ${STATE.priceFilter === 'under-50' ? 'checked' : ''} onchange="handlePriceFilterChange(this.value)">
                        Under $50
                    </label>
                    <label class="filter-radio">
                        <input type="radio" name="price-filter" value="50-200" ${STATE.priceFilter === '50-200' ? 'checked' : ''} onchange="handlePriceFilterChange(this.value)">
                        $50 to $200
                    </label>
                    <label class="filter-radio">
                        <input type="radio" name="price-filter" value="over-200" ${STATE.priceFilter === 'over-200' ? 'checked' : ''} onchange="handlePriceFilterChange(this.value)">
                        Over $200
                    </label>
                </div>
                
                <hr>
                <h4>Customer Review Rating</h4>
                <div class="rating-filter-links">
                    <div class="rating-link-item cursor-pointer" onclick="handleRatingSort()">
                        ${UIComponents.generateStars(4.0)} & Up
                    </div>
                </div>
                
                <hr>
                <h4>Quick Shipping</h4>
                <label class="checkbox-label">
                    <input type="checkbox" checked disabled>
                    <span class="prime-bold">prime</span> Eligible
                </label>
            </aside>

            <!-- Products Content Column -->
            <main class="home-products-column">
                <div class="results-header-bar">
                    <div class="results-count">
                        Showing ${filtered.length} products ${STATE.searchQuery ? `for "${STATE.searchQuery}"` : `in ${CATEGORIES.find(c=>c.id === STATE.selectedCategory).name}`}
                    </div>
                    <div class="sorting-controls">
                        <label for="sort-select">Sort by:</label>
                        <select id="sort-select" onchange="handleSortChange(this.value)">
                            <option value="featured" ${STATE.sortBy === 'featured' ? 'selected' : ''}>Featured</option>
                            <option value="price-low" ${STATE.sortBy === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
                            <option value="price-high" ${STATE.sortBy === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
                            <option value="rating" ${STATE.sortBy === 'rating' ? 'selected' : ''}>Avg. Customer Review</option>
                        </select>
                    </div>
                </div>
                
                <div class="products-grid-layout" id="products-grid-container">
                    ${productsGridHTML}
                </div>
            </main>
        </div>
    `;

    // Add click events on cards (except button clicks)
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.id;
            navigateToProduct(id);
        });
    });
}

function handlePriceFilterChange(val) {
    STATE.priceFilter = val;
    renderView();
}

function handleSortChange(val) {
    STATE.sortBy = val;
    renderView();
}

function handleRatingSort() {
    STATE.sortBy = 'rating';
    renderView();
}

function clearFilters() {
    STATE.searchQuery = '';
    STATE.selectedCategory = 'all';
    STATE.priceFilter = 'all';
    STATE.sortBy = 'featured';
    const searchInput = document.getElementById('nav-search-input');
    if (searchInput) searchInput.value = '';
    renderView();
}

// Detailed product view
function renderDetailView(container) {
    const product = STATE.localProducts.find(p => p.id === STATE.selectedProductId);
    if (!product) {
        container.innerHTML = `<div class="error-page text-center py-5"><h2>Product not found</h2><button class="btn btn-primary" onclick="navigateTo('home')">Back to Home</button></div>`;
        return;
    }

    container.innerHTML = UIComponents.renderProductDetail(product);

    // Setup visual thumbnails interaction
    const mainImgViewport = container.querySelector('.detail-main-image-viewport');
    const thumbItems = container.querySelectorAll('.thumb-item');
    thumbItems.forEach(thumb => {
        thumb.addEventListener('mouseenter', () => {
            thumbItems.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            mainImgViewport.style.background = thumb.style.background;
        });
    });

    // Image Zoom effect Simulation
    const zoomContainer = container.querySelector('.image-lens-container');
    if (zoomContainer) {
        zoomContainer.addEventListener('mousemove', (e) => {
            const rect = e.target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const xPct = Math.round((x / rect.width) * 100);
            const yPct = Math.round((y / rect.height) * 100);
            
            // Simulating moving lens background positioning
            zoomContainer.style.backgroundPosition = `${xPct}% ${yPct}%`;
        });
    }
}

// Cart view render
function renderCartView(container) {
    if (STATE.cart.length === 0) {
        container.innerHTML = `
            <div class="cart-page-container empty-cart fade-in">
                <div class="empty-cart-card">
                    <div class="empty-cart-icon"><i class="fas fa-shopping-cart"></i></div>
                    <h2>Your Amazon Cart is empty.</h2>
                    <p>Check out our gold-tier products on the homepage and add items to your cart to checkout securely.</p>
                    <button class="btn btn-primary mt-3" onclick="navigateTo('home')">Go Shopping Now</button>
                </div>
            </div>
        `;
        return;
    }

    let itemsTotal = 0;
    let itemsCount = 0;
    STATE.cart.forEach(item => {
        itemsTotal += item.product.price * item.quantity;
        itemsCount += item.quantity;
    });

    let itemsHTML = STATE.cart.map(item => UIComponents.renderCartItem(item)).join('');

    container.innerHTML = `
        <div class="cart-page-layout fade-in">
            <div class="cart-items-column">
                <div class="cart-items-card">
                    <h1>Shopping Cart</h1>
                    <span class="active-item-price-header">Price</span>
                    <hr class="section-divider">
                    
                    <div class="cart-rows-container">
                        ${itemsHTML}
                    </div>

                    <div class="cart-subtotal-bottom">
                        Subtotal (${itemsCount} item${itemsCount > 1 ? 's' : ''}): <strong>$${itemsTotal.toFixed(2)}</strong>
                    </div>
                </div>
            </div>
            
            <!-- Side Summary Box -->
            <div class="cart-summary-column">
                <div class="checkout-summary-card">
                    ${itemsTotal > 35 ? `
                        <div class="free-shipping-bar-green">
                            <i class="fas fa-check-circle"></i>
                            <span>Your order qualifies for <strong>FREE Shipping</strong>. Choose free option at checkout.</span>
                        </div>
                    ` : `
                        <div class="shipping-nudge">
                            Add <strong>$${(35 - itemsTotal).toFixed(2)}</strong> more of eligible items to get FREE Shipping.
                        </div>
                    `}
                    
                    <div class="subtotal-row">
                        Subtotal (${itemsCount} item${itemsCount > 1 ? 's' : ''}): <span class="summary-price">$${itemsTotal.toFixed(2)}</span>
                    </div>

                    <div class="gift-checkbox-row">
                        <input type="checkbox" id="summary-is-gift">
                        <label for="summary-is-gift">This order contains a gift</label>
                    </div>

                    <button class="btn btn-primary btn-full-width btn-proceed-checkout" onclick="navigateTo('checkout')">
                        Proceed to Checkout
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Checkout view render
function renderCheckoutView(container) {
    if (STATE.cart.length === 0) {
        navigateTo('cart');
        return;
    }

    let subtotal = 0;
    let count = 0;
    STATE.cart.forEach(item => {
        subtotal += item.product.price * item.quantity;
        count += item.quantity;
    });

    let shipping = subtotal > 35 ? 0 : 9.99;
    let tax = subtotal * 0.08; // 8% estimated tax
    let orderTotal = subtotal + shipping + tax;

    STATE.checkoutTotals = { subtotal, shipping, tax, total: orderTotal };

    container.innerHTML = `
        <div class="checkout-layout-grid fade-in">
            <div class="checkout-details-column">
                <!-- Shipping Address Form -->
                <div class="checkout-section-card active" id="sec-shipping">
                    <div class="sec-header">
                        <span class="sec-number">1</span>
                        <h2>Shipping Address</h2>
                    </div>
                    <div class="sec-body" id="sec-shipping-body">
                        <form id="shipping-address-form" onsubmit="handleShippingSubmit(event)">
                            <div class="form-row">
                                <div class="form-group col-md-12">
                                    <label for="ship-name">Full Name</label>
                                    <input type="text" id="ship-name" class="form-control" value="${STATE.currentUser.savedAddress.name}" required>
                                </div>
                            </div>
                            <div class="form-row mt-2">
                                <div class="form-group col-md-12">
                                    <label for="ship-address">Street Address</label>
                                    <input type="text" id="ship-address" class="form-control" value="${STATE.currentUser.savedAddress.address}" required>
                                </div>
                            </div>
                            <div class="form-row-multi mt-2">
                                <div class="form-group">
                                    <label for="ship-city">City / State</label>
                                    <input type="text" id="ship-city" class="form-control" value="${STATE.currentUser.savedAddress.city}" required>
                                </div>
                                <div class="form-group">
                                    <label for="ship-zip">Zip Code</label>
                                    <input type="text" id="ship-zip" class="form-control" value="${STATE.currentUser.savedAddress.zip}" required>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-primary mt-3">Use this address</button>
                        </form>
                    </div>
                </div>

                <!-- Payment Form Card -->
                <div class="checkout-section-card collapsed" id="sec-payment">
                    <div class="sec-header">
                        <span class="sec-number">2</span>
                        <h2>Payment Method</h2>
                    </div>
                    <div class="sec-body" id="sec-payment-body" style="display:none;">
                        <form id="payment-gateway-form" onsubmit="handlePaymentSubmit(event)">
                            <div class="card-inputs-wrapper">
                                <div class="form-group">
                                    <label for="card-number">Card Number</label>
                                    <div class="card-input-with-icon">
                                        <input type="text" id="card-number" class="form-control" placeholder="4111 1111 1111 1111" required maxlength="19" oninput="formatCardInput(this)">
                                        <span class="card-brand-indicator" id="cc-brand-icon"><i class="far fa-credit-card"></i></span>
                                    </div>
                                    <small class="text-muted">Enter a valid credit card (Luhn validation active)</small>
                                </div>
                                <div class="form-row-multi mt-2">
                                    <div class="form-group">
                                        <label for="card-expiry">Expiration Date</label>
                                        <input type="text" id="card-expiry" class="form-control" placeholder="MM/YY" required maxlength="5" oninput="formatExpiryInput(this)">
                                    </div>
                                    <div class="form-group">
                                        <label for="card-cvv">CVV (Security Code)</label>
                                        <input type="password" id="card-cvv" class="form-control" placeholder="123" required maxlength="4" oninput="formatCVVInput(this)">
                                    </div>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-primary mt-3">Save and Pay</button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Side Total Box -->
            <div class="checkout-totals-column">
                <div class="order-summary-box-card">
                    <h3>Order Summary</h3>
                    <hr>
                    <div class="summary-breakdown">
                        <div class="breakdown-line">
                            <span>Items (${count}):</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div class="breakdown-line">
                            <span>Shipping & handling:</span>
                            <span>$${shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                        </div>
                        <div class="breakdown-line">
                            <span>Total before tax:</span>
                            <span>$${(subtotal + shipping).toFixed(2)}</span>
                        </div>
                        <div class="breakdown-line">
                            <span>Estimated tax:</span>
                            <span>$${tax.toFixed(2)}</span>
                        </div>
                        <hr>
                        <div class="breakdown-line grand-total-line">
                            <span>Order Total:</span>
                            <span>$${orderTotal.toFixed(2)}</span>
                        </div>
                    </div>
                    <div class="checkout-footer-shield">
                        <i class="fas fa-shield-alt"></i>
                        <span>Secure transactions encrypted with bank-level SSL certificates.</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Checkout Step Handlers
function handleShippingSubmit(event) {
    event.preventDefault();
    
    // Save shipping address into currentUser state
    STATE.currentUser.savedAddress = {
        name: document.getElementById('ship-name').value,
        address: document.getElementById('ship-address').value,
        city: document.getElementById('ship-city').value,
        zip: document.getElementById('ship-zip').value
    };

    // Collapse section 1, Expand section 2
    document.getElementById('sec-shipping').classList.add('collapsed');
    document.getElementById('sec-shipping').classList.remove('active');
    document.getElementById('sec-shipping-body').style.display = 'none';

    document.getElementById('sec-payment').classList.remove('collapsed');
    document.getElementById('sec-payment').classList.add('active');
    document.getElementById('sec-payment-body').style.display = 'block';

    showToast('Shipping address confirmed!');
}

function formatCardInput(input) {
    input.value = PaymentGateway.formatCardNumber(input.value);
    
    // Card Brand Icon indicator update
    const brand = PaymentGateway.getCardType(input.value);
    const brandIconSpan = document.getElementById('cc-brand-icon');
    
    if (brandIconSpan) {
        if (brand === 'visa') {
            brandIconSpan.innerHTML = '<i class="fab fa-cc-visa text-visa" style="color:#1A1F71;"></i>';
        } else if (brand === 'mastercard') {
            brandIconSpan.innerHTML = '<i class="fab fa-cc-mastercard text-mastercard" style="color:#EB001B;"></i>';
        } else if (brand === 'amex') {
            brandIconSpan.innerHTML = '<i class="fab fa-cc-amex text-amex" style="color:#007bc1;"></i>';
        } else if (brand === 'discover') {
            brandIconSpan.innerHTML = '<i class="fab fa-cc-discover text-discover" style="color:#f68121;"></i>';
        } else {
            brandIconSpan.innerHTML = '<i class="far fa-credit-card"></i>';
        }
    }
}

function formatExpiryInput(input) {
    input.value = PaymentGateway.formatExpiry(input.value);
}

function formatCVVInput(input) {
    input.value = input.value.replace(/\D/g, '');
}

function handlePaymentSubmit(event) {
    event.preventDefault();
    
    const cardNum = document.getElementById('card-number').value;
    const cardExpiry = document.getElementById('card-expiry').value;
    const cardCVV = document.getElementById('card-cvv').value;

    const cardDetails = {
        number: cardNum,
        expiry: cardExpiry,
        cvv: cardCVV
    };

    // Start payment processing loader spinner
    showLoaderOverlay('Securely validating card details...');

    PaymentGateway.processPayment(cardDetails, STATE.checkoutTotals.total, (res) => {
        hideLoaderOverlay();
        
        if (!res.success) {
            showToast(res.error, 'error');
        } else if (res.step === 'otp_required') {
            STATE.simulatedOTP = res.simulatedOTP;
            showOTPModal(cardNum.slice(-4));
        }
    });
}

// Show OTP modal and display the simulated OTP on screen for the user
function showOTPModal(last4) {
    const modal = document.getElementById('otp-verification-modal');
    const otpPrompt = document.getElementById('otp-prompt-description');
    
    if (modal && otpPrompt) {
        otpPrompt.innerHTML = `
            An SMS with a 6-digit verification code was sent to your phone matching this credit card ending in **${last4}.<br><br>
            <strong class="simulated-otp-notice">SIMULATED SMS: Your checkout code is <span style="font-size: 20px; color:#FF9900; background:#fff2df; padding:3px 8px; border-radius:4px; font-weight:bold; letter-spacing:1px;">${STATE.simulatedOTP}</span></strong>
        `;
        modal.style.display = 'flex';
        document.getElementById('otp-code-input').value = '';
        document.getElementById('otp-code-input').focus();
    }
}

function closeModals() {
    const otpModal = document.getElementById('otp-verification-modal');
    const reviewModal = document.getElementById('add-review-modal');
    const invoiceModal = document.getElementById('invoice-view-modal');
    
    if (otpModal) otpModal.style.display = 'none';
    if (reviewModal) reviewModal.style.display = 'none';
    if (invoiceModal) invoiceModal.style.display = 'none';
}

function handleOTPSubmit() {
    const code = document.getElementById('otp-code-input').value.trim();
    
    showLoaderOverlay('Verifying verification code with issuing bank...');
    
    PaymentGateway.verifyOTP(code, STATE.simulatedOTP, (res) => {
        hideLoaderOverlay();
        if (res.success) {
            closeModals();
            completeOrder(res);
        } else {
            showToast(res.error, 'error');
        }
    });
}

function completeOrder(paymentResponse) {
    // 1. Create completed order object
    let deliveryDays = STATE.currentUser.primeMember ? 1 : 4;
    let delDate = new Date();
    delDate.setDate(delDate.getDate() + deliveryDays);
    let deliveryStr = delDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    const newOrder = {
        id: 'AMZ-' + Math.floor(10000000 + Math.random() * 90000000).toString(),
        items: [...STATE.cart],
        total: STATE.checkoutTotals.total,
        date: paymentResponse.date,
        deliveryDate: deliveryStr,
        status: 'ordered',
        shippingAddress: {...STATE.currentUser.savedAddress},
        paymentMethod: {
            cardLast4: document.getElementById('card-number').value.slice(-4),
        }
    };

    // Add to state
    STATE.orders.unshift(newOrder);

    // Clear cart
    STATE.cart = [];
    updateCartCountBadges();

    // Show Success screen with order info and button to print receipt
    const mainContent = document.getElementById('main-content-area');
    mainContent.innerHTML = `
        <div class="order-success-container fade-in">
            <div class="success-icon-box">
                <i class="fas fa-check-circle text-success"></i>
            </div>
            <h1>Order Confirmed!</h1>
            <p>Thank you for your purchase. Your payment was processed successfully using Visa ending in <strong>**** ${newOrder.paymentMethod.cardLast4}</strong>.</p>
            
            <div class="success-order-details">
                <div class="detail-row-item">
                    <span>Order Number:</span>
                    <strong>#${newOrder.id}</strong>
                </div>
                <div class="detail-row-item">
                    <span>Estimated Delivery:</span>
                    <strong style="color: #007185;">${newOrder.deliveryDate}</strong>
                </div>
                <div class="detail-row-item">
                    <span>Amount Charged:</span>
                    <strong>$${newOrder.total.toFixed(2)}</strong>
                </div>
            </div>

            <div class="success-actions mt-4">
                <button class="btn btn-primary" onclick="navigateTo('orders')">Go to Your Orders</button>
                <button class="btn btn-outline ml-2" onclick="viewInvoice('${newOrder.id}')">View & Print Receipt</button>
                <button class="btn btn-secondary ml-2" onclick="navigateTo('home')">Continue Shopping</button>
            </div>
        </div>
    `;

    showToast('Payment successful! Order processed.');
}

// Order History View render
function renderOrdersView(container) {
    if (STATE.orders.length === 0) {
        container.innerHTML = `
            <div class="orders-page-container empty-orders fade-in">
                <div class="empty-orders-card">
                    <div class="empty-orders-icon"><i class="fas fa-history"></i></div>
                    <h2>No orders placed yet.</h2>
                    <p>Track your past invoices, shipping status, and buy items again here once you checkout.</p>
                    <button class="btn btn-primary mt-3" onclick="navigateTo('home')">Explore Products</button>
                </div>
            </div>
        `;
        return;
    }

    let ordersCardsHTML = STATE.orders.map(o => UIComponents.renderOrderRow(o)).join('');

    container.innerHTML = `
        <div class="orders-history-container fade-in">
            <h1>Your Orders</h1>
            <div class="orders-tabs">
                <span class="tab active">Orders</span>
                <span class="tab">Buy Again</span>
                <span class="tab">Not Yet Shipped</span>
                <span class="tab">Cancelled Orders</span>
            </div>
            
            <div class="orders-listing-wrapper">
                ${ordersCardsHTML}
            </div>
        </div>
    `;
}

// Seller View render
function renderSellerView(container) {
    container.innerHTML = UIComponents.renderSellerPortal();
    populateSellerInventory();
}

function populateSellerInventory() {
    const tbody = document.getElementById('seller-inventory-body');
    if (!tbody) return;

    tbody.innerHTML = STATE.localProducts.map(p => `
        <tr>
            <td>
                <div class="inventory-product-cell">
                    <div class="inventory-product-img" style="background: ${p.imageGradient}"></div>
                    <div class="inventory-product-meta">
                        <span class="product-title" onclick="navigateToProduct('${p.id}')">${p.title}</span>
                        <span class="product-cat">${p.category}</span>
                    </div>
                </div>
            </td>
            <td><strong>$${p.price.toFixed(2)}</strong></td>
            <td>
                <span class="inventory-stock-badge ${p.stock > 10 ? 'in-stock' : 'low-stock'}">
                    ${p.stock} units
                </span>
            </td>
            <td>
                <span class="rating-val">${p.rating} / 5</span>
            </td>
            <td>
                <button class="btn btn-outline btn-xs" onclick="handleDeleteProduct('${p.id}')"><i class="fas fa-trash-alt"></i> Delete</button>
            </td>
        </tr>
    `).join('');
}

// Seller List new product
function showAddProductForm() {
    const modal = document.getElementById('add-review-modal'); // Reusing review modal layout for inputs or create dynamic modal
    // Let's create a custom modal for adding a product
    const existingModal = document.getElementById('seller-product-modal');
    if (existingModal) {
        existingModal.style.display = 'flex';
        return;
    }

    const prdModal = document.createElement('div');
    prdModal.id = 'seller-product-modal';
    prdModal.className = 'modal-backdrop-overlay';
    prdModal.innerHTML = `
        <div class="modal-body-container">
            <div class="modal-header-bar">
                <h3>List New Product on Amazon</h3>
                <span class="close-modal-btn" onclick="closeProductModal()">&times;</span>
            </div>
            <form id="add-product-form" onsubmit="handleProductListingSubmit(event)">
                <div class="form-group">
                    <label for="prod-title">Product Title</label>
                    <input type="text" id="prod-title" class="form-control" placeholder="e.g. Apex Wireless Pro Earbuds" required>
                </div>
                <div class="form-group mt-2">
                    <label for="prod-category">Category</label>
                    <select id="prod-category" class="form-control" required>
                        <option value="electronics">Electronics & Gadgets</option>
                        <option value="fashion">Fashion & Apparel</option>
                        <option value="home">Home & Kitchen</option>
                        <option value="beauty">Beauty & Personal Care</option>
                        <option value="books">Books & Literature</option>
                    </select>
                </div>
                <div class="form-row-multi mt-2">
                    <div class="form-group">
                        <label for="prod-price">Selling Price ($)</label>
                        <input type="number" step="0.01" id="prod-price" class="form-control" placeholder="99.99" required>
                    </div>
                    <div class="form-group">
                        <label for="prod-original">Original Price ($)</label>
                        <input type="number" step="0.01" id="prod-original" class="form-control" placeholder="129.99">
                    </div>
                </div>
                <div class="form-row-multi mt-2">
                    <div class="form-group">
                        <label for="prod-stock">Initial Stock Quantity</label>
                        <input type="number" id="prod-stock" class="form-control" placeholder="10" required>
                    </div>
                    <div class="form-group">
                        <label for="prod-gradient">Visual Color Theme</label>
                        <select id="prod-gradient" class="form-control">
                            <option value="linear-gradient(135deg, #1e3c72, #2a5298)">Deep Blue Premium</option>
                            <option value="linear-gradient(135deg, #FF5F6D, #FFC371)">Vibrant Orange Gold</option>
                            <option value="linear-gradient(135deg, #11998e, #38ef7d)">Emerald Forest</option>
                            <option value="linear-gradient(135deg, #DA22FF, #9733EE)">Purple Violet Luxe</option>
                        </select>
                    </div>
                </div>
                <div class="form-group mt-2">
                    <label for="prod-description">Product Description</label>
                    <textarea id="prod-description" class="form-control" rows="3" placeholder="Describe key highlights and features of the product..." required></textarea>
                </div>
                <button type="submit" class="btn btn-primary mt-3 btn-full-width">Publish to Catalog</button>
            </form>
        </div>
    `;
    document.body.appendChild(prdModal);
    prdModal.style.display = 'flex';
}

function closeProductModal() {
    const m = document.getElementById('seller-product-modal');
    if (m) m.style.display = 'none';
}

function handleProductListingSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('prod-title').value;
    const category = document.getElementById('prod-category').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const origPrice = parseFloat(document.getElementById('prod-original').value) || price;
    const stock = parseInt(document.getElementById('prod-stock').value);
    const gradient = document.getElementById('prod-gradient').value;
    const desc = document.getElementById('prod-description').value;

    let discount = 0;
    if (origPrice > price) {
        discount = Math.round(((origPrice - price) / origPrice) * 100);
    }

    const newProduct = {
        id: 'prod-' + Date.now(),
        title: title,
        description: desc,
        category: category,
        price: price,
        originalPrice: origPrice,
        discountPercentage: discount,
        rating: 5.0, // Default for new products
        stock: stock,
        imageGradient: gradient,
        specs: {
            'Brand': 'Seller Original',
            'Stock': stock + ' units',
            'Listing Date': new Date().toLocaleDateString()
        },
        reviews: []
    };

    STATE.localProducts.unshift(newProduct);
    closeProductModal();
    populateSellerInventory();
    showToast('Product listed successfully in Amazon catalog!');
}

function handleDeleteProduct(productId) {
    STATE.localProducts = STATE.localProducts.filter(p => p.id !== productId);
    populateSellerInventory();
    showToast('Product removed from active listings.');
}

// Shopping Cart Actions
function handleAddToCart(productId) {
    const product = STATE.localProducts.find(p => p.id === productId);
    if (!product) return;

    const cartItem = STATE.cart.find(item => item.product.id === productId);
    if (cartItem) {
        if (cartItem.quantity < 10) {
            cartItem.quantity++;
        } else {
            showToast('Max quantity of 10 reached per item.', 'error');
            return;
        }
    } else {
        STATE.cart.push({ product, quantity: 1 });
    }

    updateCartCountBadges();
    
    // Animate cart icon in header
    const cartCount = document.getElementById('nav-cart-count');
    if (cartCount) {
        cartCount.classList.add('pulse');
        setTimeout(() => cartCount.classList.remove('pulse'), 500);
    }

    showToast(`Added "${product.title}" to cart!`);
}

function handleWidgetAddToCart(productId) {
    const qtySelect = document.getElementById('widget-qty-select');
    const qty = parseInt(qtySelect ? qtySelect.value : 1);
    const product = STATE.localProducts.find(p => p.id === productId);
    if (!product) return;

    const cartItem = STATE.cart.find(item => item.product.id === productId);
    if (cartItem) {
        cartItem.quantity = Math.min(10, cartItem.quantity + qty);
    } else {
        STATE.cart.push({ product, quantity: qty });
    }

    updateCartCountBadges();
    showToast(`Added ${qty} unit(s) of "${product.title}" to cart!`);
}

function handleWidgetBuyNow(productId) {
    handleWidgetAddToCart(productId);
    navigateTo('checkout');
}

function handleCartQtyChange(productId, qty) {
    const item = STATE.cart.find(item => item.product.id === productId);
    if (item) {
        item.quantity = parseInt(qty);
        renderView(); // Re-render cart display
    }
}

function handleRemoveCartItem(productId) {
    STATE.cart = STATE.cart.filter(item => item.product.id !== productId);
    updateCartCountBadges();
    renderView();
    showToast('Item removed from cart');
}

function handleSaveForLater(productId) {
    handleRemoveCartItem(productId);
    showToast('Saved item for later purchase list');
}

function updateCartCountBadges() {
    let count = 0;
    STATE.cart.forEach(item => count += item.quantity);
    
    const countSpan = document.getElementById('nav-cart-count');
    if (countSpan) countSpan.textContent = count;
}

// Reviews Submissions
let activeReviewProductId = null;

function showAddReviewModal(productId) {
    activeReviewProductId = productId;
    const modal = document.getElementById('add-review-modal');
    if (modal) {
        modal.style.display = 'flex';
        // Reset inputs
        document.getElementById('review-username-input').value = STATE.currentUser.name;
        document.getElementById('review-rating-select').value = '5';
        document.getElementById('review-text-input').value = '';
    }
}

function handleReviewSubmit() {
    const user = document.getElementById('review-username-input').value.trim() || 'Anonymous';
    const rating = parseInt(document.getElementById('review-rating-select').value);
    const comment = document.getElementById('review-text-input').value.trim();

    if (!comment) {
        showToast('Please enter a review description.', 'error');
        return;
    }

    const targetProduct = STATE.localProducts.find(p => p.id === activeReviewProductId);
    if (targetProduct) {
        const newReview = {
            user: user,
            rating: rating,
            comment: comment,
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        };
        targetProduct.reviews.unshift(newReview);
        
        // Recalculate average rating
        let sum = targetProduct.reviews.reduce((acc, r) => acc + r.rating, 0);
        targetProduct.rating = sum / targetProduct.reviews.length;

        showToast('Thank you! Review published.');
        closeModals();
        
        if (STATE.currentView === 'detail' && STATE.selectedProductId === activeReviewProductId) {
            renderView(); // Re-render detail page
        }
    }
}

// Wishlist trigger
function handleToggleWishlist(productId) {
    const idx = STATE.wishlist.indexOf(productId);
    if (idx > -1) {
        STATE.wishlist.splice(idx, 1);
        showToast('Removed item from your Wish List.');
    } else {
        STATE.wishlist.push(productId);
        showToast('Added item to your Wish List!', 'success');
    }
}

// Invoice view utilities
function viewInvoice(orderId) {
    const order = STATE.orders.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById('invoice-view-modal');
    const body = document.getElementById('invoice-modal-content-area');
    if (modal && body) {
        body.innerHTML = UIComponents.renderInvoice(order);
        modal.style.display = 'flex';
    }
}

function closeInvoiceModal() {
    const modal = document.getElementById('invoice-view-modal');
    if (modal) modal.style.display = 'none';
}

function trackPackage(orderId) {
    const order = STATE.orders.find(o => o.id === orderId);
    if (!order) return;
    showToast(`Package status for Order #${order.id}: ${order.status.toUpperCase()}`);
}

// Loader Utilities
function showLoaderOverlay(msg) {
    const loader = document.getElementById('payment-processing-loader');
    const desc = document.getElementById('loader-description-text');
    if (loader && desc) {
        desc.textContent = msg;
        loader.style.display = 'flex';
    }
}

function hideLoaderOverlay() {
    const loader = document.getElementById('payment-processing-loader');
    if (loader) loader.style.display = 'none';
}

// Toast alerts utilities
function showToast(msg, type = 'success') {
    // Check if container exists
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-message toast-${type} fade-in`;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        </div>
        <div class="toast-content">${msg}</div>
    `;

    container.appendChild(toast);

    // Auto remove after 3.5 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}
