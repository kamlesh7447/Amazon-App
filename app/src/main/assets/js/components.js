const UIComponents = {
    // Generate Rating Stars HTML
    generateStars: function(rating) {
        let starsHTML = '';
        let fullStars = Math.floor(rating);
        let halfStar = rating % 1 >= 0.5 ? 1 : 0;
        let emptyStars = 5 - fullStars - halfStar;

        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<i class="fas fa-star text-star"></i>';
        }
        if (halfStar) {
            starsHTML += '<i class="fas fa-star-half-alt text-star"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<i class="far fa-star text-star"></i>';
        }
        return `<span class="rating-stars">${starsHTML}</span> <span class="rating-value">${rating.toFixed(1)}</span>`;
    },

    // Render single product card (for Home Grid & Search Results)
    renderProductCard: function(product) {
        let savings = product.originalPrice - product.price;
        let isPrime = product.price > 35; // Mock prime eligibility

        return `
            <div class="product-card ripple" data-id="${product.id}">
                <div class="product-card-image" style="background: ${product.imageGradient}">
                    <span class="product-category-tag">${product.category.toUpperCase()}</span>
                    ${product.discountPercentage > 0 ? `<span class="product-discount-badge">-${product.discountPercentage}%</span>` : ''}
                    <div class="product-quick-view-overlay">
                        <span><i class="fas fa-search-plus"></i> View Details</span>
                    </div>
                </div>
                <div class="product-card-content">
                    <h3 class="product-card-title">${product.title}</h3>
                    <div class="product-card-rating">
                        ${this.generateStars(product.rating)}
                        <span class="rating-count">(${product.reviews.length * 12 + 4})</span>
                    </div>
                    <div class="product-card-price-row">
                        <div class="price-container">
                            <span class="price-symbol">$</span>
                            <span class="price-whole">${Math.floor(product.price)}</span>
                            <span class="price-fraction">${(product.price % 1).toFixed(2).substring(2)}</span>
                            ${product.originalPrice > product.price ? `
                                <span class="original-price">$${product.originalPrice.toFixed(2)}</span>
                            ` : ''}
                        </div>
                    </div>
                    ${isPrime ? `
                        <div class="prime-delivery-badge">
                            <span class="prime-bold">prime</span> <span class="delivery-time">Get it Tomorrow</span>
                        </div>
                    ` : `
                        <div class="standard-delivery-badge">
                            <span class="delivery-time">FREE delivery over $35</span>
                        </div>
                    `}
                    <div class="product-card-actions">
                        <button class="btn btn-primary btn-add-to-cart-card" data-id="${product.id}" onclick="event.stopPropagation(); handleAddToCart('${product.id}')">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // Render complete details page
    renderProductDetail: function(product, onBack) {
        let isPrime = product.price > 35;
        
        let specsRows = '';
        for (let key in product.specs) {
            specsRows += `
                <tr>
                    <td class="spec-label">${key}</td>
                    <td class="spec-value">${product.specs[key]}</td>
                </tr>
            `;
        }

        let reviewsHTML = '';
        product.reviews.forEach(review => {
            let userStars = '';
            for (let i = 0; i < 5; i++) {
                userStars += i < review.rating ? '<i class="fas fa-star text-star"></i>' : '<i class="far fa-star text-star"></i>';
            }

            reviewsHTML += `
                <div class="review-card">
                    <div class="review-header">
                        <div class="review-avatar">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="review-user-info">
                            <h4 class="review-user-name">${review.user}</h4>
                            <div class="review-stars-row">
                                ${userStars}
                                <span class="review-date">${review.date}</span>
                            </div>
                        </div>
                    </div>
                    <p class="review-comment">${review.comment}</p>
                    <div class="review-helpful">
                        <span>Was this review helpful?</span>
                        <button class="btn btn-outline btn-xs btn-helpful-vote"><i class="far fa-thumbs-up"></i> Helpful</button>
                        <span class="text-muted text-xs">| Report abuse</span>
                    </div>
                </div>
            `;
        });

        return `
            <div class="detail-page-container fade-in">
                <div class="back-navigation">
                    <button class="btn btn-outline" onclick="navigateTo('home')">
                        <i class="fas fa-arrow-left"></i> Back to shopping
                    </button>
                    <span class="breadcrumb-trail">
                        Home &gt; ${product.category} &gt; <span class="breadcrumb-active">${product.title}</span>
                    </span>
                </div>
                
                <div class="detail-grid">
                    <!-- Left: Gallery Display -->
                    <div class="detail-gallery-column">
                        <div class="detail-main-image-viewport" style="background: ${product.imageGradient}">
                            <div class="image-lens-container">
                                <div class="image-label-zoom">Hover to zoom image</div>
                            </div>
                        </div>
                        <div class="detail-gallery-thumbnails">
                            <div class="thumb-item active" style="background: ${product.imageGradient}"></div>
                            <div class="thumb-item" style="background: linear-gradient(45deg, #111, #444)"></div>
                            <div class="thumb-item" style="background: linear-gradient(180deg, #555, #888)"></div>
                        </div>
                    </div>

                    <!-- Center: Item description & details -->
                    <div class="detail-info-column">
                        <h1 class="detail-title">${product.title}</h1>
                        <div class="detail-rating-row">
                            ${this.generateStars(product.rating)}
                            <span class="detail-rating-link">${product.reviews.length * 12 + 4} ratings</span>
                            <span class="divider">|</span>
                            <span class="detail-answered-questions">28 answered questions</span>
                        </div>
                        
                        <hr class="section-divider">

                        <div class="detail-pricing">
                            ${product.discountPercentage > 0 ? `
                                <div class="discount-row">
                                    <span class="discount-pct">-${product.discountPercentage}%</span>
                                    <span class="price-container large">
                                        <span class="price-symbol">$</span>
                                        <span class="price-whole">${Math.floor(product.price)}</span>
                                        <span class="price-fraction">${(product.price % 1).toFixed(2).substring(2)}</span>
                                    </span>
                                </div>
                                <div class="list-price-row">
                                    List Price: <span class="old-price-strike">$${product.originalPrice.toFixed(2)}</span>
                                </div>
                            ` : `
                                <span class="price-container large">
                                    <span class="price-symbol">$</span>
                                    <span class="price-whole">${Math.floor(product.price)}</span>
                                    <span class="price-fraction">${(product.price % 1).toFixed(2).substring(2)}</span>
                                </span>
                            `}
                            <div class="inclusive-taxes-tag">Inclusive of all taxes</div>
                            
                            <div class="coupon-tag-row">
                                <span class="coupon-badge">Coupon</span>
                                <span class="coupon-text">Apply 10% coupon. Terms apply.</span>
                            </div>
                        </div>

                        <hr class="section-divider">

                        <div class="features-icons-grid">
                            <div class="feature-icon-item">
                                <i class="fas fa-truck"></i>
                                <span>Free Delivery</span>
                            </div>
                            <div class="feature-icon-item">
                                <i class="fas fa-undo"></i>
                                <span>30 Days Return</span>
                            </div>
                            <div class="feature-icon-item">
                                <i class="fas fa-shield-alt"></i>
                                <span>Secure Transaction</span>
                            </div>
                            <div class="feature-icon-item">
                                <i class="fas fa-check-circle"></i>
                                <span>1 Year Warranty</span>
                            </div>
                        </div>

                        <hr class="section-divider">

                        <div class="detail-description">
                            <h3>About this item</h3>
                            <p>${product.description}</p>
                        </div>

                        <div class="detail-specs-table-container">
                            <h3>Technical Specifications</h3>
                            <table class="detail-specs-table">
                                <tbody>
                                    ${specsRows}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Right: Add to Cart Widget -->
                    <div class="detail-buy-widget">
                        <div class="widget-price">
                            <span class="price-container medium">
                                <span class="price-symbol">$</span>
                                <span class="price-whole">${Math.floor(product.price)}</span>
                                <span class="price-fraction">${(product.price % 1).toFixed(2).substring(2)}</span>
                            </span>
                        </div>

                        ${isPrime ? `
                            <div class="prime-delivery-badge widget">
                                <span class="prime-bold">prime</span> <span class="delivery-time">FREE delivery <strong>Tomorrow</strong>. Order within 4 hrs 12 mins.</span>
                            </div>
                        ` : `
                            <div class="standard-delivery-badge widget">
                                <span class="delivery-time">FREE delivery over $35. Arrives in 3-5 business days.</span>
                            </div>
                        `}

                        <div class="stock-status ${product.stock > 5 ? 'in-stock' : 'low-stock'}">
                            ${product.stock > 5 ? 'In Stock.' : `Only ${product.stock} left in stock - order soon.`}
                        </div>

                        <div class="widget-selectors">
                            <label for="widget-qty-select">Quantity:</label>
                            <select id="widget-qty-select" class="qty-select-dropdown">
                                <option value="1">1 </option>
                                <option value="2">2 </option>
                                <option value="3">3 </option>
                                <option value="4">4 </option>
                                <option value="5">5 </option>
                            </select>
                        </div>

                        <div class="widget-action-buttons">
                            <button class="btn btn-primary btn-full-width btn-widget-add" onclick="handleWidgetAddToCart('${product.id}')">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                            <button class="btn btn-secondary btn-full-width btn-widget-buy" onclick="handleWidgetBuyNow('${product.id}')">
                                <i class="fas fa-bolt"></i> Buy Now
                            </button>
                        </div>

                        <div class="widget-extra-security">
                            <span class="lock-icon"><i class="fas fa-lock"></i> Secure transaction</span>
                            <span class="seller-details">Ships from <strong>Amazon</strong>, Sold by <strong>${product.specs.Brand || 'Global Retailers'}</strong></span>
                        </div>
                        
                        <button class="btn btn-outline btn-full-width btn-add-wishlist" onclick="handleToggleWishlist('${product.id}')">
                            <i class="far fa-heart"></i> Add to Wish List
                        </button>
                    </div>
                </div>

                <hr class="section-divider">

                <!-- Reviews Section -->
                <div class="detail-reviews-section">
                    <div class="reviews-summary-column">
                        <h3>Customer reviews</h3>
                        <div class="overall-stars-summary">
                            ${this.generateStars(product.rating)}
                            <span>${product.rating} out of 5 stars</span>
                        </div>
                        
                        <div class="rating-breakdown-chart">
                            <div class="breakdown-row">
                                <span class="star-label">5 star</span>
                                <div class="breakdown-bar-bg"><div class="breakdown-bar-fill" style="width: 80%"></div></div>
                                <span class="breakdown-pct">80%</span>
                            </div>
                            <div class="breakdown-row">
                                <span class="star-label">4 star</span>
                                <div class="breakdown-bar-bg"><div class="breakdown-bar-fill" style="width: 15%"></div></div>
                                <span class="breakdown-pct">15%</span>
                            </div>
                            <div class="breakdown-row">
                                <span class="star-label">3 star</span>
                                <div class="breakdown-bar-bg"><div class="breakdown-bar-fill" style="width: 3%"></div></div>
                                <span class="breakdown-pct">3%</span>
                            </div>
                            <div class="breakdown-row">
                                <span class="star-label">2 star</span>
                                <div class="breakdown-bar-bg"><div class="breakdown-bar-fill" style="width: 1%"></div></div>
                                <span class="breakdown-pct">1%</span>
                            </div>
                            <div class="breakdown-row">
                                <span class="star-label">1 star</span>
                                <div class="breakdown-bar-bg"><div class="breakdown-bar-fill" style="width: 1%"></div></div>
                                <span class="breakdown-pct">1%</span>
                            </div>
                        </div>

                        <hr class="section-divider">
                        
                        <div class="add-customer-review-widget">
                            <h4>Review this product</h4>
                            <p>Share your thoughts with other customers</p>
                            <button class="btn btn-outline btn-full-width" onclick="showAddReviewModal('${product.id}')">Write a customer review</button>
                        </div>
                    </div>

                    <div class="reviews-list-column">
                        <h3>Top reviews from the United States</h3>
                        <div id="reviews-list-container">
                            ${reviewsHTML}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Render single item row in Cart list
    renderCartItem: function(item) {
        let product = item.product;
        return `
            <div class="cart-item-row" data-id="${product.id}">
                <div class="cart-item-image-wrapper" style="background: ${product.imageGradient}"></div>
                <div class="cart-item-details">
                    <h3 class="cart-item-title" onclick="navigateToProduct('${product.id}')">${product.title}</h3>
                    <div class="cart-item-stock-status">In Stock</div>
                    <div class="cart-item-gift-opt">
                        <input type="checkbox" id="gift-${product.id}">
                        <label for="gift-${product.id}">This is a gift <span class="text-link">Learn more</span></label>
                    </div>
                    <div class="cart-item-controls-row">
                        <div class="qty-select-wrapper">
                            <span class="qty-label">Qty:</span>
                            <select class="qty-change-dropdown" data-id="${product.id}" onchange="handleCartQtyChange('${product.id}', this.value)">
                                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option value="${n}" ${n === item.quantity ? 'selected' : ''}>${n}</option>`).join('')}
                            </select>
                        </div>
                        <span class="control-divider">|</span>
                        <button class="btn-text-action text-link" onclick="handleRemoveCartItem('${product.id}')">Delete</button>
                        <span class="control-divider">|</span>
                        <button class="btn-text-action text-link" onclick="handleSaveForLater('${product.id}')">Save for later</button>
                    </div>
                </div>
                <div class="cart-item-price-column">
                    <span class="cart-item-price">$${(product.price * item.quantity).toFixed(2)}</span>
                    ${item.quantity > 1 ? `<span class="cart-item-unit-price">($${product.price.toFixed(2)} each)</span>` : ''}
                </div>
            </div>
        `;
    },

    // Render order row in Order History page
    renderOrderRow: function(order) {
        let isDelivered = order.status === 'delivered';
        let statusClass = order.status;
        
        let productsListHTML = order.items.map(item => `
            <div class="order-product-row">
                <div class="order-product-img" style="background: ${item.product.imageGradient}"></div>
                <div class="order-product-info">
                    <h4 class="order-product-title" onclick="navigateToProduct('${item.product.id}')">${item.product.title}</h4>
                    <div class="order-product-qty">Quantity: ${item.quantity}</div>
                    <div class="order-product-price">$${item.product.price.toFixed(2)}</div>
                    <button class="btn btn-secondary btn-xs mt-2" onclick="navigateToProduct('${item.product.id}')">Buy it again</button>
                </div>
            </div>
        `).join('');

        return `
            <div class="order-history-card">
                <div class="order-card-header">
                    <div class="order-header-meta">
                        <div>
                            <span class="meta-label">ORDER PLACED</span>
                            <span class="meta-val">${order.date}</span>
                        </div>
                        <div>
                            <span class="meta-label">TOTAL</span>
                            <span class="meta-val">$${order.total.toFixed(2)}</span>
                        </div>
                        <div>
                            <span class="meta-label">SHIP TO</span>
                            <span class="meta-val text-link tooltip-trigger">${order.shippingAddress.name}
                                <span class="tooltip-text">${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.zip}</span>
                            </span>
                        </div>
                    </div>
                    <div class="order-header-right">
                        <span class="order-id-label">ORDER # ${order.id}</span>
                        <div class="order-header-links">
                            <span class="text-link cursor-pointer" onclick="viewInvoice('${order.id}')">View Invoice</span>
                        </div>
                    </div>
                </div>
                
                <div class="order-card-body">
                    <div class="order-body-left">
                        <h3 class="order-status-title status-${statusClass}">
                            ${order.status === 'delivered' ? 'Delivered ' + order.deliveryDate : 
                              order.status === 'shipped' ? 'Shipped - In Transit' : 'Preparing for Shipment'}
                        </h3>
                        <p class="order-status-subtitle">Your package was handed off to the carrier.</p>
                        
                        <!-- Order tracker UI -->
                        <div class="order-tracker-container">
                            <div class="tracker-step completed">
                                <div class="tracker-bullet"></div>
                                <span class="tracker-label">Ordered</span>
                            </div>
                            <div class="tracker-step ${order.status !== 'ordered' ? 'completed' : ''}">
                                <div class="tracker-bullet"></div>
                                <span class="tracker-label">Shipped</span>
                            </div>
                            <div class="tracker-step ${order.status === 'delivered' ? 'completed' : ''}">
                                <div class="tracker-bullet"></div>
                                <span class="tracker-label">Delivered</span>
                            </div>
                        </div>

                        <div class="order-products-container">
                            ${productsListHTML}
                        </div>
                    </div>
                    
                    <div class="order-body-actions">
                        <button class="btn btn-primary btn-full-width" onclick="trackPackage('${order.id}')">Track package</button>
                        <button class="btn btn-outline btn-full-width" onclick="viewInvoice('${order.id}')">Print Receipt</button>
                        <button class="btn btn-outline btn-full-width" onclick="showAddReviewModal('${order.items[0].product.id}')">Write a product review</button>
                    </div>
                </div>
            </div>
        `;
    },

    // Render Order Invoice
    renderInvoice: function(order) {
        let itemsRows = order.items.map(item => `
            <tr>
                <td>${item.product.title}</td>
                <td class="text-right">$${item.product.price.toFixed(2)}</td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">$${(item.product.price * item.quantity).toFixed(2)}</td>
            </tr>
        `).join('');

        let subtotal = order.total - 10 - (order.total * 0.08); // Back calculate
        let shipping = 10;
        let tax = order.total * 0.08;

        return `
            <div class="invoice-container fade-in">
                <div class="invoice-print-header">
                    <button class="btn btn-primary btn-print" onclick="window.print()"><i class="fas fa-print"></i> Print Invoice</button>
                    <button class="btn btn-outline btn-close" onclick="closeInvoiceModal()"><i class="fas fa-times"></i> Close</button>
                </div>
                <div class="invoice-paper" id="printable-invoice-paper">
                    <div class="invoice-title-row">
                        <div class="invoice-brand">amazon.com</div>
                        <div class="invoice-title">Final Details for Order #${order.id}</div>
                    </div>
                    <div class="invoice-status-row">
                        Printable Invoice Receipt
                    </div>
                    <div class="invoice-meta-grid">
                        <div>
                            <strong>Order Placed:</strong> ${order.date}<br>
                            <strong>Order Number:</strong> ${order.id}<br>
                            <strong>Order Status:</strong> ${order.status.toUpperCase()}
                        </div>
                        <div>
                            <strong>Payment Method:</strong><br>
                            Visa ending in **** ${order.paymentMethod.cardLast4}<br>
                            Billing Address matches Shipping
                        </div>
                    </div>
                    <hr>
                    <div class="invoice-address-grid">
                        <div>
                            <strong>Shipping Address:</strong><br>
                            ${order.shippingAddress.name}<br>
                            ${order.shippingAddress.address}<br>
                            ${order.shippingAddress.city}, ${order.shippingAddress.zip}<br>
                            United States
                        </div>
                    </div>
                    <br>
                    <table class="invoice-items-table">
                        <thead>
                            <tr>
                                <th>Item Title</th>
                                <th class="text-right">Unit Price</th>
                                <th class="text-center">Qty</th>
                                <th class="text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>
                    
                    <div class="invoice-totals-block">
                        <div class="totals-row">
                            <span>Item Subtotal:</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div class="totals-row">
                            <span>Shipping & Handling:</span>
                            <span>$${shipping.toFixed(2)}</span>
                        </div>
                        <div class="totals-row">
                            <span>Estimated Tax:</span>
                            <span>$${tax.toFixed(2)}</span>
                        </div>
                        <hr>
                        <div class="totals-row grand-total">
                            <span>Grand Total:</span>
                            <span>$${order.total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Render Seller Portal Page
    renderSellerPortal: function() {
        return `
            <div class="seller-portal-container fade-in">
                <div class="seller-header">
                    <div>
                        <h1>Amazon Seller Central</h1>
                        <p class="text-muted">Manage your inventory, monitor sales performance, and list new products.</p>
                    </div>
                    <button class="btn btn-primary" onclick="showAddProductForm()"><i class="fas fa-plus"></i> List New Product</button>
                </div>
                
                <div class="seller-stats-dashboard">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-dollar-sign"></i></div>
                        <div class="stat-data">
                            <span class="stat-value">$14,248.50</span>
                            <span class="stat-label">Total Sales (30 Days)</span>
                        </div>
                        <span class="stat-trend trend-up"><i class="fas fa-arrow-up"></i> +12.4%</span>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-shopping-basket"></i></div>
                        <div class="stat-data">
                            <span class="stat-value">124</span>
                            <span class="stat-label">Orders Shipped</span>
                        </div>
                        <span class="stat-trend trend-up"><i class="fas fa-arrow-up"></i> +8.1%</span>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-boxes"></i></div>
                        <div class="stat-data">
                            <span class="stat-value">11</span>
                            <span class="stat-label">Active Listings</span>
                        </div>
                        <span class="stat-trend trend-flat">0.0%</span>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-star-half-alt"></i></div>
                        <div class="stat-data">
                            <span class="stat-value">4.7 / 5</span>
                            <span class="stat-label">Seller Feedback Rating</span>
                        </div>
                        <span class="stat-trend trend-up"><i class="fas fa-arrow-up"></i> +0.2%</span>
                    </div>
                </div>

                <div class="seller-workspace-grid">
                    <!-- List of products currently listed -->
                    <div class="workspace-card listing-manager">
                        <div class="card-header-bar">
                            <h3>Active Product Catalog</h3>
                            <span class="text-link text-xs cursor-pointer">Manage Inventory</span>
                        </div>
                        <table class="inventory-table">
                            <thead>
                                <tr>
                                    <th>Product Details</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Rating</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="seller-inventory-body">
                                <!-- Populated dynamically by app.js -->
                            </tbody>
                        </table>
                    </div>

                    <!-- Graph Chart / Activity logs -->
                    <div class="workspace-card sales-activity">
                        <h3>Live Sales Chart</h3>
                        <div class="sales-chart-simulation">
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 40%"></div><span class="bar-day">Mon</span></div>
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 60%"></div><span class="bar-day">Tue</span></div>
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 50%"></div><span class="bar-day">Wed</span></div>
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 85%"></div><span class="bar-day">Thu</span></div>
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 70%"></div><span class="bar-day">Fri</span></div>
                            <div class="chart-bar-col"><div class="chart-bar highlight" style="height: 95%"></div><span class="bar-day">Sat</span></div>
                            <div class="chart-bar-col"><div class="chart-bar" style="height: 80%"></div><span class="bar-day">Sun</span></div>
                        </div>
                        
                        <div class="recent-orders-list">
                            <h4>Recent Seller Activity</h4>
                            <div class="activity-log-item">
                                <span class="activity-time">10 mins ago</span>
                                <span class="activity-desc">Order #AMZ-99042 sold AuraSound Wireless Headset. (+$199.99)</span>
                            </div>
                            <div class="activity-log-item">
                                <span class="activity-time">2 hours ago</span>
                                <span class="activity-desc">Stock restock alert: Barista Espresso Machine is running low (6 left).</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};
