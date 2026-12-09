/**
 * Sonu Sugandh - Modern E-Commerce Store Engine
 * Handles Slider, Product Filtering, Cart Drawer, Countdown Timers, Quickview, and Checkout
 */

// Application State
const state = {
  cart: JSON.parse(localStorage.getItem('sonu_sugandh_cart')) || [],
  wishlist: JSON.parse(localStorage.getItem('sonu_sugandh_wishlist')) || [],
  currentSlide: 0,
  activeFilter: 'all',
  appliedCoupon: null,
  sliderInterval: null,
  freeShippingThreshold: 499
};

// DOM Content Loaded Handler
document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
  renderCategories();
  renderProducts();
  renderOffers();
  renderCombos();
  renderTestimonials();
  initCountdowns();
  initCart();
  initSearch();
  initModals();
  initHeaderScroll();
  initContactFloaters();
  updateCartUI();
  updateWishlistUI();
});

/* ==========================================================================
   1. HERO SLIDESHOW LOGIC
   ========================================================================== */
function initHeroSlider() {
  const container = document.getElementById('heroSliderContainer');
  const dotsContainer = document.getElementById('sliderDots');
  if (!container || !HERO_SLIDES.length) return;

  container.innerHTML = HERO_SLIDES.map((slide, idx) => `
    <div class="hero-slide ${idx === 0 ? 'active' : ''}" data-index="${idx}">
      <div class="slide-bg-wrapper">
        <img src="${slide.bgImage}" alt="${slide.tag}" class="slide-bg-img" />
        <div class="slide-overlay"></div>
        <div class="incense-smoke-layer"></div>
      </div>
      <div class="container slide-content-wrapper">
        <div class="slide-content">
          <div class="slide-badge">
            <i class="fa-solid fa-om"></i>
            <span>${slide.badgeText}</span>
          </div>
          <h1 class="slide-title">${slide.title}</h1>
          <p class="slide-desc">${slide.description}</p>
          <div class="slide-flavors">
            ${slide.flavorNotes.map(flavor => `
              <span class="flavor-pill">
                <i class="fa-solid fa-sparkles"></i> ${flavor}
              </span>
            `).join('')}
          </div>
          <div class="slide-actions">
            <a href="${slide.ctaLink}" class="btn-primary-gold">
              ${slide.ctaText} <i class="fa-solid fa-arrow-right"></i>
            </a>
            <a href="#offers-section" class="btn-outline-light">
              <i class="fa-solid fa-percent"></i> View Offers
            </a>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  dotsContainer.innerHTML = HERO_SLIDES.map((_, idx) => `
    <button class="slider-dot ${idx === 0 ? 'active' : ''}" data-index="${idx}" aria-label="Slide ${idx + 1}"></button>
  `).join('');

  // Event Listeners for Arrows & Dots
  document.getElementById('sliderPrevBtn').addEventListener('click', () => {
    prevSlide();
    resetSlideTimer();
  });
  document.getElementById('sliderNextBtn').addEventListener('click', () => {
    nextSlide();
    resetSlideTimer();
  });

  dotsContainer.querySelectorAll('.slider-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      const idx = parseInt(e.target.getAttribute('data-index'));
      goToSlide(idx);
      resetSlideTimer();
    });
  });

  startSlideTimer();
}

function goToSlide(idx) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slider-dot');
  if (!slides.length) return;

  slides.forEach(s => s.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));

  state.currentSlide = (idx + slides.length) % slides.length;
  slides[state.currentSlide].classList.add('active');
  if (dots[state.currentSlide]) dots[state.currentSlide].classList.add('active');
}

function nextSlide() {
  goToSlide(state.currentSlide + 1);
}

function prevSlide() {
  goToSlide(state.currentSlide - 1);
}

function startSlideTimer() {
  state.sliderInterval = setInterval(nextSlide, 5000);
}

function resetSlideTimer() {
  clearInterval(state.sliderInterval);
  startSlideTimer();
}

/* ==========================================================================
   2. CATEGORIES RENDERING & INTERACTION
   ========================================================================== */
const CATEGORIES_DATA = [
  {
    id: "all",
    name: "All Collections",
    count: "12 Items",
    image: "assets/images/products/panchamrit-combo.svg"
  },
  {
    id: "dhoop-sticks",
    name: "Dhoop Sticks",
    count: "Bambooless & Pure",
    image: "assets/images/products/chandan-dhoop.svg"
  },
  {
    id: "incense-sticks",
    name: "Incense Sticks",
    count: "Royal Agarbatti",
    image: "assets/images/products/vedic-rose.svg"
  },
  {
    id: "bestsellers",
    name: "Bestsellers",
    count: "Most Popular",
    image: "assets/images/products/guggal-loban.svg"
  },
  {
    id: "combos",
    name: "Combos & Gift Packs",
    count: "Mega Value Kits",
    image: "assets/images/products/daily-puja-combo.svg"
  }
];

function renderCategories() {
  const container = document.getElementById('categoriesGrid');
  if (!container) return;

  container.innerHTML = CATEGORIES_DATA.map(cat => `
    <div class="category-card ${cat.id === state.activeFilter ? 'active' : ''}" data-cat="${cat.id}">
      <div class="cat-img-wrapper">
        <img src="${cat.image}" alt="${cat.name}" />
      </div>
      <h3 class="cat-title">${cat.name}</h3>
      <span class="cat-count">${cat.count}</span>
    </div>
  `).join('');

  container.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const catId = card.getAttribute('data-cat');
      filterProducts(catId);
      // scroll smoothly to products section
      document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ==========================================================================
   3. PRODUCTS RENDERING & FILTERING
   ========================================================================== */
function filterProducts(category) {
  state.activeFilter = category;
  // Update categories grid active state
  document.querySelectorAll('.category-card').forEach(c => {
    c.classList.toggle('active', c.getAttribute('data-cat') === category);
  });
  // Update filter pills
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-filter') === category);
  });
  renderProducts();
}

function renderProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  let filtered = PRODUCTS_DATA;
  if (state.activeFilter === 'bestsellers') {
    filtered = PRODUCTS_DATA.filter(p => p.bestseller);
  } else if (state.activeFilter === 'combos') {
    filtered = PRODUCTS_DATA.filter(p => p.combo);
  } else if (state.activeFilter !== 'all') {
    filtered = PRODUCTS_DATA.filter(p => p.category === state.activeFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
        <i class="fa-solid fa-seedling" style="font-size: 2.5rem; color: #b8860b; margin-bottom: 10px;"></i>
        <p style="font-size: 1.1rem; color: #555;">No products found in this category.</p>
        <button class="btn-primary-gold" onclick="filterProducts('all')" style="margin-top: 15px;">View All Items</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(product => `
    <div class="product-card" data-id="${product.id}">
      <div class="product-img-container">
        <span class="badge-flag badge-${product.badgeType}">${product.badge}</span>
        <span class="discount-tag">${product.discount}</span>
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <div class="product-overlay-actions">
          <button class="btn-card-action" title="Quick View" onclick="openQuickView('${product.id}')">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn-card-action" title="Add to Wishlist" onclick="toggleWishlist('${product.id}')">
            <i class="fa-solid fa-heart ${state.wishlist.includes(product.id) ? 'text-gold' : ''}"></i>
          </button>
        </div>
      </div>
      <div class="product-card-body">
        <span class="prod-category-label">${product.categoryName}</span>
        <h4 class="prod-name">${product.name}</h4>
        <div class="prod-fragrance">
          <i class="fa-solid fa-leaf text-gold"></i>
          <span>${product.fragrance.split(',')[0]}</span>
        </div>
        <div class="prod-rating">
          <span class="star-rating">
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
          </span>
          <span class="review-count">(${product.reviewsCount})</span>
        </div>
        <div class="prod-price-row">
          <span class="current-price">₹${product.price}</span>
          <span class="original-price">₹${product.originalPrice}</span>
        </div>
        <button class="btn-add-cart" onclick="addToCart('${product.id}')">
          <i class="fa-solid fa-bag-shopping"></i> Add to Cart
        </button>
      </div>
    </div>
  `).join('');
}

// Bind Category Pills in section header
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const filter = e.target.getAttribute('data-filter');
    filterProducts(filter);
  });
});

/* ==========================================================================
   4. SPECIAL OFFERS SECTION & COUNTDOWN TIMERS
   ========================================================================== */
function renderOffers() {
  const container = document.getElementById('offersGrid');
  if (!container) return;

  container.innerHTML = OFFERS_DATA.map(offer => `
    <div class="offer-card" id="card-${offer.id}">
      <span class="offer-badge ${offer.badgeClass}">${offer.badge}</span>
      <h3 class="offer-title">${offer.title}</h3>
      <p class="offer-tagline">${offer.tagline}</p>
      
      <div class="countdown-container">
        <div class="countdown-label">
          <i class="fa-regular fa-clock"></i> Ends In: ${offer.timerEnd}
        </div>
        <div class="countdown-timer" data-hours="${offer.timerHours}">
          <div class="time-box">
            <span class="time-num timer-h">14</span>
            <span class="time-unit">Hrs</span>
          </div>
          <span class="time-colon">:</span>
          <div class="time-box">
            <span class="time-num timer-m">42</span>
            <span class="time-unit">Min</span>
          </div>
          <span class="time-colon">:</span>
          <div class="time-box">
            <span class="time-num timer-s">18</span>
            <span class="time-unit">Sec</span>
          </div>
        </div>
      </div>

      <div class="coupon-box">
        <div>
          <div style="font-size: 0.7rem; color: #d6c5b0; text-transform: uppercase;">Coupon Code</div>
          <div class="coupon-code">${offer.discountCode}</div>
        </div>
        <button class="btn-copy-code" onclick="copyCouponCode('${offer.discountCode}')">
          <i class="fa-regular fa-copy"></i> Copy
        </button>
      </div>

      <div class="offer-highlight">
        <i class="fa-solid fa-gift text-gold"></i>
        <span>${offer.highlight}</span>
      </div>

      <button class="btn-claim-offer" onclick="applyAndShopOffer('${offer.discountCode}')">
        Claim Offer Now <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  `).join('');
}

function initCountdowns() {
  setInterval(() => {
    const timers = document.querySelectorAll('.countdown-timer');
    const now = new Date();
    // Simulate real ticking countdowns
    timers.forEach((t, i) => {
      const remainingSeconds = 3600 * ((i + 1) * 8) - (now.getMinutes() * 60 + now.getSeconds());
      const hours = Math.floor(Math.abs(remainingSeconds) / 3600) % 24;
      const minutes = Math.floor((Math.abs(remainingSeconds) % 3600) / 60);
      const seconds = Math.abs(remainingSeconds) % 60;

      const hEl = t.querySelector('.timer-h');
      const mEl = t.querySelector('.timer-m');
      const sEl = t.querySelector('.timer-s');

      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
      if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    });
  }, 1000);
}

function copyCouponCode(code) {
  navigator.clipboard.writeText(code).then(() => {
    showToast(`Coupon "${code}" copied to clipboard! Apply it in your cart.`);
  }).catch(() => {
    showToast(`Coupon: ${code}`);
  });
}

function applyAndShopOffer(code) {
  state.appliedCoupon = code;
  showToast(`Special offer code ${code} activated!`);
  openCartDrawer();
}

/* ==========================================================================
   5. COMBOS & VALUE PACKS
   ========================================================================== */
function renderCombos() {
  const container = document.getElementById('combosGrid');
  if (!container) return;

  const combos = PRODUCTS_DATA.filter(p => p.combo);
  container.innerHTML = combos.map(product => `
    <div class="product-card" data-id="${product.id}">
      <div class="product-img-container">
        <span class="badge-flag badge-${product.badgeType}">${product.badge}</span>
        <span class="discount-tag">${product.discount}</span>
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <div class="product-overlay-actions">
          <button class="btn-card-action" title="Quick View" onclick="openQuickView('${product.id}')">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn-card-action" title="Add to Wishlist" onclick="toggleWishlist('${product.id}')">
            <i class="fa-solid fa-heart ${state.wishlist.includes(product.id) ? 'text-gold' : ''}"></i>
          </button>
        </div>
      </div>
      <div class="product-card-body">
        <span class="prod-category-label">Royal Combo Gift Pack</span>
        <h4 class="prod-name">${product.name}</h4>
        <div class="prod-fragrance">
          <i class="fa-solid fa-star text-gold"></i>
          <span>${product.tagline}</span>
        </div>
        <div class="prod-rating">
          <span class="star-rating">
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
          </span>
          <span class="review-count">(${product.reviewsCount} Reviews)</span>
        </div>
        <div class="prod-price-row">
          <span class="current-price">₹${product.price}</span>
          <span class="original-price">₹${product.originalPrice}</span>
        </div>
        <button class="btn-add-cart" onclick="addToCart('${product.id}')">
          <i class="fa-solid fa-cart-plus"></i> Add Combo to Cart
        </button>
      </div>
    </div>
  `).join('');
}

/* ==========================================================================
   6. TESTIMONIALS
   ========================================================================== */
function renderTestimonials() {
  const container = document.getElementById('testimonialsGrid');
  if (!container) return;

  container.innerHTML = TESTIMONIALS.map(t => `
    <div class="testimonial-card">
      <div class="quote-icon"><i class="fa-solid fa-quote-left"></i></div>
      <div class="star-rating" style="margin-bottom: 8px;">
        ${'<i class="fa-solid fa-star"></i>'.repeat(t.rating)}
      </div>
      <p class="testimonial-text">"${t.comment}"</p>
      <div class="testimonial-author">
        <h5>${t.name}</h5>
        <span>${t.city} • <strong style="color: #27ae60;">${t.date}</strong></span>
      </div>
    </div>
  `).join('');
}

/* ==========================================================================
   7. SHOPPING CART ENGINE (DRAWER, DISCOUNTS, SHIPPING)
   ========================================================================== */
function initCart() {
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const overlay = document.getElementById('cartDrawerOverlay');
  const applyCouponBtn = document.getElementById('applyCouponBtn');

  if (openCartBtn) openCartBtn.addEventListener('click', openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (overlay) overlay.addEventListener('click', closeCartDrawer);

  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
      const input = document.getElementById('cartCouponInput');
      const code = input.value.trim().toUpperCase();
      if (!code) return;

      if (code === 'SONU20' || code === 'SUNDAYFREE' || code === 'SONU40' || code === 'MONTHEND250') {
        state.appliedCoupon = code;
        showToast(`Coupon ${code} applied successfully!`);
        updateCartUI();
      } else {
        showToast('Invalid coupon code. Try SONU20 or SONU40');
      }
    });
  }
}

function openCartDrawer() {
  document.getElementById('cartDrawer').classList.add('active');
  document.getElementById('cartDrawerOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartDrawer').classList.remove('active');
  document.getElementById('cartDrawerOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

function addToCart(productId, quantity = 1) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const existing = state.cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += quantity;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      weight: product.weight,
      image: product.image,
      qty: quantity
    });
  }

  saveCart();
  updateCartUI();
  showToast(`Added "${product.name}" to cart!`);
  openCartDrawer();
}

function updateCartQty(productId, delta) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.id !== productId);
  }

  saveCart();
  updateCartUI();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter(i => i.id !== productId);
  saveCart();
  updateCartUI();
  showToast('Item removed from cart.');
}

function saveCart() {
  localStorage.setItem('sonu_sugandh_cart', JSON.stringify(state.cart));
}

function updateCartUI() {
  const cartItemsList = document.getElementById('cartItemsList');
  const cartCountBadges = document.querySelectorAll('.cart-count-badge');
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountRow = document.getElementById('cartDiscountRow');
  const discountValEl = document.getElementById('cartDiscountValue');
  const shippingValEl = document.getElementById('cartShippingValue');
  const grandTotalEl = document.getElementById('cartGrandTotal');
  const shippingMeterText = document.getElementById('shippingMeterText');
  const shippingMeterFill = document.getElementById('shippingMeterFill');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // Total count
  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountBadges.forEach(b => b.textContent = totalItems);

  // If Empty
  if (state.cart.length === 0) {
    cartItemsList.innerHTML = `
      <div class="empty-cart-state">
        <i class="fa-solid fa-basket-shopping"></i>
        <h4>Your Shopping Cart is Empty</h4>
        <p>Explore our handcrafted dhoop sticks and pure sacred agarbatti.</p>
        <button class="btn-primary-gold" onclick="closeCartDrawer(); document.getElementById('products-section').scrollIntoView();" style="margin-top: 15px;">
          Shop Now
        </button>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = '₹0';
    if (grandTotalEl) grandTotalEl.textContent = '₹0';
    if (shippingValEl) shippingValEl.textContent = '₹0';
    if (discountRow) discountRow.style.display = 'none';
    if (shippingMeterFill) shippingMeterFill.style.width = '0%';
    if (shippingMeterText) shippingMeterText.innerHTML = `Add ₹${state.freeShippingThreshold} more for <strong>FREE Delivery</strong> across India!`;
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;

  // Render items (always resolve latest image from PRODUCTS_DATA)
  cartItemsList.innerHTML = state.cart.map(item => {
    const liveProduct = PRODUCTS_DATA.find(p => p.id === item.id);
    const imgSrc = liveProduct ? liveProduct.image : item.image;
    return `
    <div class="cart-item-row">
      <img src="${imgSrc}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-details">
        <h5 class="cart-item-title">${item.name}</h5>
        <div class="cart-item-price">₹${item.price} <span style="font-size: 0.75rem; color: #888;">(${item.weight})</span></div>
        <div class="cart-qty-ctrl">
          <button onclick="updateCartQty('${item.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="updateCartQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <button class="btn-remove-item" onclick="removeCartItem('${item.id}')" title="Remove item">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    </div>
  `;
  }).join('');

  // Calculations
  const rawSubtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;

  if (state.appliedCoupon === 'SONU20') {
    discount = Math.round(rawSubtotal * 0.20);
  } else if (state.appliedCoupon === 'SONU40') {
    discount = Math.round(rawSubtotal * 0.40);
  } else if (state.appliedCoupon === 'MONTHEND250' && rawSubtotal >= 999) {
    discount = 250;
  } else if (state.appliedCoupon === 'SUNDAYFREE') {
    // 1 item free if qty >= 4
    if (totalItems >= 4) {
      discount = 199;
    }
  }

  const shipping = rawSubtotal >= state.freeShippingThreshold ? 0 : 50;
  const grandTotal = Math.max(0, rawSubtotal - discount + shipping);

  if (subtotalEl) subtotalEl.textContent = `₹${rawSubtotal}`;
  if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal}`;
  if (shippingValEl) shippingValEl.textContent = shipping === 0 ? 'FREE' : `₹${shipping}`;

  if (discount > 0) {
    if (discountRow) discountRow.style.display = 'flex';
    if (discountValEl) discountValEl.textContent = `-₹${discount} (${state.appliedCoupon})`;
  } else {
    if (discountRow) discountRow.style.display = 'none';
  }

  // Free shipping meter calculation
  const remainingForFree = Math.max(0, state.freeShippingThreshold - rawSubtotal);
  const percent = Math.min(100, Math.round((rawSubtotal / state.freeShippingThreshold) * 100));
  if (shippingMeterFill) shippingMeterFill.style.width = `${percent}%`;

  if (shippingMeterText) {
    if (remainingForFree === 0) {
      shippingMeterText.innerHTML = `🎉 <strong>Congratulations!</strong> You have unlocked FREE Express Shipping!`;
    } else {
      shippingMeterText.innerHTML = `Add <strong>₹${remainingForFree}</strong> more to get <strong>FREE Shipping</strong>!`;
    }
  }
}

/* ==========================================================================
   8. WISHLIST HANDLING
   ========================================================================== */
function toggleWishlist(productId) {
  const index = state.wishlist.indexOf(productId);
  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast('Removed from your wishlist.');
  } else {
    state.wishlist.push(productId);
    showToast('Saved to your wishlist!');
  }
  localStorage.setItem('sonu_sugandh_wishlist', JSON.stringify(state.wishlist));
  updateWishlistUI();
  renderProducts();
}

function updateWishlistUI() {
  const wishlistCountBadges = document.querySelectorAll('.wishlist-count-badge');
  wishlistCountBadges.forEach(b => b.textContent = state.wishlist.length);
}

/* ==========================================================================
   9. QUICK VIEW MODAL
   ========================================================================== */
function openQuickView(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const modalBody = document.getElementById('quickViewModalBody');
  modalBody.innerHTML = `
    <div class="quickview-grid">
      <div class="quickview-img-box">
        <img src="${product.image}" alt="${product.name}" />
      </div>
      <div class="quickview-details">
        <span class="badge-flag badge-${product.badgeType}" style="position: static; display: inline-block; margin-bottom: 10px;">${product.badge}</span>
        <h2 style="font-family: var(--font-serif); font-size: 1.5rem; color: var(--primary-maroon); margin-bottom: 6px;">${product.name}</h2>
        <div style="font-size: 0.85rem; color: var(--gold-dark); font-weight: 600; margin-bottom: 12px;">${product.tagline}</div>
        
        <div class="prod-price-row" style="margin-bottom: 15px;">
          <span class="current-price" style="font-size: 1.6rem;">₹${product.price}</span>
          <span class="original-price" style="font-size: 1.1rem;">₹${product.originalPrice}</span>
          <span class="discount-tag" style="position: static; display: inline-block;">${product.discount}</span>
        </div>

        <p style="font-size: 0.9rem; color: #555; line-height: 1.6; margin-bottom: 18px;">${product.description}</p>
        
        <div style="background: #fdfaf3; padding: 12px; border-radius: 8px; border: 1px solid var(--border-gold); margin-bottom: 20px; font-size: 0.85rem;">
          <div><strong>Burning Time:</strong> ${product.burnTime}</div>
          <div style="margin-top: 4px;"><strong>Fragrance Profile:</strong> ${product.fragrance}</div>
          <div style="margin-top: 4px;"><strong>Weight / Pack:</strong> ${product.weight}</div>
          <div style="margin-top: 4px;"><strong>Natural Ingredients:</strong> ${product.ingredients}</div>
        </div>

        <div style="display: flex; gap: 15px; align-items: center;">
          <div class="cart-qty-ctrl" style="padding: 4px;">
            <button onclick="decrementModalQty()" style="width: 32px; height: 32px; font-size: 1.1rem;">-</button>
            <span id="modalItemQty" style="width: 38px; font-size: 1rem;">1</span>
            <button onclick="incrementModalQty()" style="width: 32px; height: 32px; font-size: 1.1rem;">+</button>
          </div>
          <button class="btn-primary-gold" style="flex: 1;" onclick="addModalProductToCart('${product.id}')">
            <i class="fa-solid fa-cart-shopping"></i> Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('quickViewModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function incrementModalQty() {
  const el = document.getElementById('modalItemQty');
  if (el) el.textContent = parseInt(el.textContent) + 1;
}

function decrementModalQty() {
  const el = document.getElementById('modalItemQty');
  if (el && parseInt(el.textContent) > 1) {
    el.textContent = parseInt(el.textContent) - 1;
  }
}

function addModalProductToCart(productId) {
  const qty = parseInt(document.getElementById('modalItemQty').textContent) || 1;
  addToCart(productId, qty);
  closeAllModals();
}

/* ==========================================================================
   10. CHECKOUT FLOW
   ========================================================================== */
function openCheckoutModal() {
  if (state.cart.length === 0) {
    showToast('Your cart is empty! Add products first.');
    return;
  }
  closeCartDrawer();
  const rawSubtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  if (state.appliedCoupon === 'SONU20') discount = Math.round(rawSubtotal * 0.20);
  else if (state.appliedCoupon === 'SONU40') discount = Math.round(rawSubtotal * 0.40);
  else if (state.appliedCoupon === 'MONTHEND250' && rawSubtotal >= 999) discount = 250;
  else if (state.appliedCoupon === 'SUNDAYFREE') discount = 199;

  const shipping = rawSubtotal >= state.freeShippingThreshold ? 0 : 50;
  const grandTotal = Math.max(0, rawSubtotal - discount + shipping);

  document.getElementById('checkoutSummaryTotal').textContent = `₹${grandTotal}`;
  document.getElementById('checkoutModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('checkoutName').value.trim();
  const phone = document.getElementById('checkoutPhone').value.trim();
  const address = document.getElementById('checkoutAddress').value.trim();
  const city = document.getElementById('checkoutCity').value.trim();
  const pincode = document.getElementById('checkoutPincode').value.trim();
  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

  if (!name || !phone || !address || !pincode) {
    showToast('Please fill all required address details.');
    return;
  }

  const orderId = 'SS-' + Math.floor(100000 + Math.random() * 900000);

  // Show order success confirmation inside the modal
  const checkoutCard = document.querySelector('#checkoutModal .modal-card');
  checkoutCard.innerHTML = `
    <div style="text-align: center; padding: 40px 20px;">
      <div style="width: 80px; height: 80px; margin: 0 auto 20px; border-radius: 50%; background: #e8f8f0; color: #27ae60; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; border: 2px solid #27ae60;">
        <i class="fa-solid fa-check"></i>
      </div>
      <h2 style="font-family: var(--font-serif); color: var(--primary-maroon); margin-bottom: 10px;">Order Placed Successfully!</h2>
      <p style="color: #666; margin-bottom: 20px;">Thank you, <strong>${name}</strong>. Your order has been placed with <strong>Sonu Sugandh</strong>.</p>
      
      <div style="background: #fdfaf4; border: 1px dashed var(--gold-primary); padding: 16px; border-radius: 8px; max-width: 480px; margin: 0 auto 25px; text-align: left; font-size: 0.9rem;">
        <div><strong>Order ID:</strong> <span style="font-family: monospace; color: var(--primary-maroon);">${orderId}</span></div>
        <div style="margin-top: 6px;"><strong>Delivery Address:</strong> ${address}, ${city} - ${pincode}</div>
        <div style="margin-top: 6px;"><strong>Phone:</strong> ${phone}</div>
        <div style="margin-top: 6px;"><strong>Payment Mode:</strong> ${paymentMethod === 'cod' ? 'Cash On Delivery' : 'Online UPI / QR Payment'}</div>
        <div style="margin-top: 6px;"><strong>Status:</strong> Dispatched from Mohar, Raipur (CG)</div>
      </div>

      <p style="font-size: 0.85rem; color: #777; margin-bottom: 25px;">
        For any order updates or tracking queries, you can reach us at <strong>+91 6352 142 432</strong> or <strong>sonusugandh.com@gmail.com</strong>.
      </p>

      <button class="btn-primary-gold" onclick="finishOrderAndReload()">
        Continue Shopping <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  `;

  // Clear cart
  state.cart = [];
  state.appliedCoupon = null;
  saveCart();
  updateCartUI();
}

function finishOrderAndReload() {
  closeAllModals();
  window.location.reload();
}

/* ==========================================================================
   11. SEARCH BAR & INSTANT DROPDOWN
   ========================================================================== */
function initSearch() {
  const toggleBtn = document.getElementById('searchToggleBtn');
  const searchBar = document.getElementById('searchOverlayBar');
  const searchInput = document.getElementById('siteSearchInput');
  const searchResults = document.getElementById('searchResultsDropdown');

  if (toggleBtn && searchBar) {
    toggleBtn.addEventListener('click', () => {
      searchBar.classList.toggle('active');
      if (searchBar.classList.contains('active')) {
        searchInput.focus();
      }
    });
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase().trim();
      if (term.length < 2) {
        searchResults.classList.remove('active');
        return;
      }

      const matches = PRODUCTS_DATA.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.fragrance.toLowerCase().includes(term) ||
        p.categoryName.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );

      if (matches.length === 0) {
        searchResults.innerHTML = `
          <div style="padding: 16px; text-align: center; color: #888;">
            No dhoop or incense found matching "${term}"
          </div>
        `;
      } else {
        searchResults.innerHTML = matches.map(m => `
          <div style="display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #eee; align-items: center; cursor: pointer;" onclick="openQuickView('${m.id}')">
            <img src="${m.image}" alt="${m.name}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover;" />
            <div style="flex: 1;">
              <div style="font-weight: 600; font-size: 0.9rem; color: var(--primary-maroon);">${m.name}</div>
              <div style="font-size: 0.75rem; color: #777;">${m.categoryName} • ${m.fragrance.split(',')[0]}</div>
            </div>
            <div style="font-weight: 700; color: var(--text-dark);">₹${m.price}</div>
          </div>
        `).join('');
      }
      searchResults.classList.add('active');
    });

    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.remove('active');
      }
    });
  }
}

/* ==========================================================================
   12. POLICY PAGES MODALS
   ========================================================================== */
const POLICIES_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    body: `
      <h4>1. Information Collection</h4>
      <p>Sonu Sugandh ("we", "our", or "us") respects your privacy. When you purchase incense or dhoop sticks from our website, we collect personal information such as your name, billing and delivery address, phone number, and email address solely to process your orders.</p>
      
      <h4>2. Safe Data Usage</h4>
      <p>We do not sell, rent, or trade your personal information to third parties. We use payment gateway tokenization for secure transactions.</p>
      
      <h4>3. Contact for Privacy Matters</h4>
      <p>For any inquiries regarding data protection, please contact us at <strong>sonusugandh.com@gmail.com</strong> or call <strong>+91 6352 142 432</strong>. Registered Office: Mohar, Raipur, Chhattisgarh.</p>
    `
  },
  shipping: {
    title: "Shipping & Delivery Policy",
    body: `
      <h4>1. Order Processing</h4>
      <p>All orders are freshly packed and dispatched directly from our manufacturing and packaging facility in Mohar, Raipur, Chhattisgarh within 24 to 48 working hours.</p>
      
      <h4>2. Delivery Timelines</h4>
      <ul>
        <li>Raipur & Chhattisgarh Metro: 1-2 business days.</li>
        <li>Rest of India: 3-5 business days via reputed courier partners (Bluedart, Delhivery, India Post).</li>
      </ul>

      <h4>3. Shipping Charges</h4>
      <p>Free Express Shipping on all orders above <strong>₹499</strong>. A nominal shipping charge of ₹50 applies on orders below ₹499.</p>
    `
  },
  refund: {
    title: "Refund & Cancellation Policy",
    body: `
      <h4>1. Damaged or Defective Items</h4>
      <p>If you receive a package that was damaged in transit or defective, please contact our support team at <strong>+91 6352 142 432</strong> within 48 hours of delivery along with a photo/video unboxing evidence. We will arrange a free replacement or 100% refund.</p>

      <h4>2. 7-Day Replacement Guarantee</h4>
      <p>We take pride in our sacred aroma and temple-grade quality. In case of genuine dissatisfaction with unopened packs, you may request a replacement within 7 days of delivery.</p>

      <h4>3. Refund Timeline</h4>
      <p>Refunds are initiated within 48 hours of approval and credited back to the original source within 5-7 working days.</p>
    `
  },
  terms: {
    title: "Terms of Service",
    body: `
      <h4>1. General Acceptance</h4>
      <p>By accessing or purchasing from Sonu Sugandh (Mohar, Raipur, Chhattisgarh), you agree to be bound by these Terms and Conditions.</p>

      <h4>2. Natural Products Disclaimer</h4>
      <p>Our dhoop and incense sticks are handcrafted from natural herbal powders, resins, and essential oils. Minor variations in burning time or color are natural characteristics of authentic organic preparation.</p>

      <h4>3. Safe Usage Guidelines</h4>
      <p>Always light incense sticks in a well-ventilated area away from flammable materials and out of reach of unattended children and pets.</p>
    `
  }
};

function openPolicyModal(policyKey) {
  const policy = POLICIES_CONTENT[policyKey];
  if (!policy) return;

  const modal = document.getElementById('policyModal');
  const titleEl = document.getElementById('policyModalTitle');
  const bodyEl = document.getElementById('policyModalBody');

  titleEl.textContent = policy.title;
  bodyEl.innerHTML = policy.body;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function initModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeAllModals();
      }
    });
  });

  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mainNav = document.getElementById('mainNav');
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mainNav.classList.toggle('mobile-active');
    });
  }

  // Newsletter form
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value;
      if (email) {
        showToast('Thank you for subscribing! Your 15% discount code is SONU20');
        newsletterForm.reset();
      }
    });
  }
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  document.body.style.overflow = '';
}

/* ==========================================================================
   13. HEADER SCROLL & FLOATERS
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initContactFloaters() {
  // Direct WhatsApp and Call actions
  const waBtn = document.getElementById('floatWhatsapp');
  const callBtn = document.getElementById('floatCall');

  if (waBtn) {
    waBtn.href = "https://wa.me/916352142432?text=Namaste%20Sonu%20Sugandh,%20I%20want%20to%20inquire%20about%20your%20Dhoop%20and%20Incense%20Sticks.";
  }
  if (callBtn) {
    callBtn.href = "tel:+916352142432";
  }
}

/* ==========================================================================
   14. TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.innerHTML = `
    <i class="fa-solid fa-sparkles text-gold"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}
