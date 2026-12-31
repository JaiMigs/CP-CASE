/* ==========================================================================
   MyCase Interactive Storefront Application
   Handles: URL-synced product filtering & sorting, swatch selection,
   Quick View modal, persistent Shopping Bag drawer, promo codes,
   checkout flow, contact/newsletter validation, and scroll reveals.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MYCASE_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'mycase_bag_v1';

  const state = {
    activeCase: 'all',
    model: 'all',
    sort: 'featured',
    defaultModel: 'iphone-16-pro',
    selectedFinishes: {}, // productId -> finishIndex
    cart: loadCart(),
    promo: null,
    quickViewProductId: null,
    lastFocused: null
  };

  // Initialize default finish index for each product
  DATA.PRODUCTS.forEach(function (p) {
    state.selectedFinishes[p.id] = 0;
  });

  // Read initial filters from URL query string
  function readFiltersFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const caseParam = params.get('case');
      const mod = params.get('model');
      const sort = params.get('sort');

      if (caseParam && (caseParam === 'all' || DATA.PRODUCTS.some(function (p) { return p.id === caseParam; }))) {
        state.activeCase = caseParam;
      }
      if (mod && (mod === 'all' || DATA.MODELS.some(function (m) { return m.id === mod; }))) {
        state.model = mod;
        if (mod !== 'all') state.defaultModel = mod;
      }
      if (sort && ['featured', 'thinnest', 'drop', 'price-asc', 'price-desc'].indexOf(sort) !== -1) {
        state.sort = sort;
      }
    } catch (_) {
      // Ignore malformed query strings
    }
  }

  function syncFiltersToUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('collection');
      if (state.activeCase === 'all') url.searchParams.delete('case');
      else url.searchParams.set('case', state.activeCase);

      if (state.model === 'all') url.searchParams.delete('model');
      else url.searchParams.set('model', state.model);

      if (state.sort === 'featured') url.searchParams.delete('sort');
      else url.searchParams.set('sort', state.sort);

      window.history.replaceState({}, '', url.toString());
    } catch (_) {
      // Ignore file:// history restrictions if any
    }
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Keep only items matching our active 4 iPhone flagships and iPhone models
      return parsed.filter(function (item) {
        const validProd = DATA.PRODUCTS.some(function (p) { return p.id === item.productId; });
        const validMod = DATA.MODELS.some(function (m) { return m.id === item.modelId; });
        return validProd && validMod;
      });
    } catch (_) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_) {
      // Storage unavailable
    }
  }

  function formatCurrency(amount) {
    return '$' + Number(amount).toFixed(2);
  }

  function getModelLabel(modelId) {
    const found = DATA.MODELS.find(function (m) { return m.id === modelId; });
    return found ? found.label : 'iPhone 16 Pro';
  }

  const CUSTOM_IMAGE_MODELS = ['iphone-16'];

  function getFinishSlug(finish) {
    if (!finish || !finish.image) return 'aramid-obsidian';
    const match = finish.image.match(/case-([a-z0-9-]+)\.(jpg|png|webp)$/i);
    return match ? match[1] : 'aramid-obsidian';
  }

  function getProductActiveModel(product) {
    if (state.model !== 'all') {
      return product.models.indexOf(state.model) !== -1 ? state.model : product.models[0];
    }
    if (product.defaultDisplayModel && product.models.indexOf(product.defaultDisplayModel) !== -1) {
      return product.defaultDisplayModel;
    }
    return product.models.indexOf(state.defaultModel) !== -1 ? state.defaultModel : product.models[0];
  }

  function getModelImage(finish, modelId) {
    if (modelId && CUSTOM_IMAGE_MODELS.indexOf(modelId) !== -1) {
      return 'assets/images/models/' + modelId + '/case-' + getFinishSlug(finish) + '.jpg';
    }
    return finish.image;
  }

  function getModelAngles(finish, modelId) {
    if (modelId && CUSTOM_IMAGE_MODELS.indexOf(modelId) !== -1) {
      const slug = getFinishSlug(finish);
      const base = 'assets/images/models/' + modelId + '/case-' + slug;
      return [
        { id: 'back', label: 'Back 3/4 View', image: base + '.jpg', origin: '50% 50%', scale: 1 },
        { id: 'side', label: 'Side Profile & Buttons', image: base + '-side.jpg', origin: '50% 50%', scale: 1 },
        { id: 'front', label: 'Front & MagSafe', image: base + '-front.jpg', origin: '50% 50%', scale: 1 },
        { id: 'bezel', label: 'Camera Bezel Macro', image: base + '.jpg', origin: '35% 24%', scale: 2.05 }
      ];
    }
    return getFinishAngles(finish);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // DOM References
  const dom = {
    collectionsGrid: document.getElementById('collections-grid'),
    specMatrixTable: document.getElementById('spec-matrix-table'),
    bestsellersGrid: document.getElementById('bestsellers-grid'),
    productsGrid: document.getElementById('products-grid'),
    reviewsGrid: document.getElementById('reviews-grid'),
    filterTabs: document.getElementById('filter-tabs'),
    devicePills: document.getElementById('device-pills'),
    deviceBarStatus: document.getElementById('device-bar-status'),
    catalogClearBtn: document.getElementById('catalog-clear-btn'),
    modelFilter: document.getElementById('model-filter'),
    headerModelSelect: document.getElementById('header-model-select'),
    mobileModelSelect: document.getElementById('mobile-model-select'),
    sortSelect: document.getElementById('sort-select'),
    catalogCount: document.getElementById('catalog-count'),

    // Cart Drawer
    cartTrigger: document.getElementById('cart-trigger'),
    cartCount: document.getElementById('cart-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartClose: document.getElementById('cart-close'),
    cartItemsWrap: document.getElementById('cart-items-wrap'),
    cartFooter: document.getElementById('cart-footer'),
    shippingText: document.getElementById('shipping-text'),
    shippingFill: document.getElementById('shipping-fill'),
    subtotalVal: document.getElementById('subtotal-val'),
    discountRow: document.getElementById('discount-row'),
    discountVal: document.getElementById('discount-val'),
    shippingVal: document.getElementById('shipping-val'),
    totalVal: document.getElementById('total-val'),
    promoForm: document.getElementById('promo-form'),
    promoInput: document.getElementById('promo-input'),
    promoFeedback: document.getElementById('promo-feedback'),
    checkoutBtn: document.getElementById('checkout-btn'),

    // Quick View Modal
    quickViewModal: document.getElementById('quickview-modal'),
    quickViewBackdrop: document.getElementById('quickview-backdrop'),
    quickViewClose: document.getElementById('quickview-close'),
    quickViewBody: document.getElementById('quickview-content'),

    // Checkout Confirmation Modal
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutBackdrop: document.getElementById('checkout-backdrop'),
    checkoutClose: document.getElementById('checkout-close'),
    checkoutOrderNumber: document.getElementById('checkout-order-number'),
    checkoutSummaryText: document.getElementById('checkout-summary-text'),
    checkoutDoneBtn: document.getElementById('checkout-done-btn'),

    // Mobile Nav
    menuTrigger: document.getElementById('menu-trigger'),
    mobileNav: document.getElementById('mobile-nav'),
    mobileNavBackdrop: document.getElementById('mobile-nav-backdrop'),
    mobileNavClose: document.getElementById('mobile-nav-close'),

    // Toast
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toast-text'),
    toastAction: document.getElementById('toast-action'),

    // Forms
    contactForm: document.getElementById('contact-form'),
    contactStatus: document.getElementById('contact-status'),
    newsletterForm: document.getElementById('newsletter-form'),
    newsletterInput: document.getElementById('newsletter-email'),
    newsletterNote: document.getElementById('newsletter-note')
  };

  let toastTimer = null;

  function showToast(message, showBagAction) {
    if (!dom.toast) return;
    dom.toastText.textContent = message;
    dom.toastAction.hidden = !showBagAction;
    dom.toast.setAttribute('data-visible', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      dom.toast.setAttribute('data-visible', 'false');
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Render Exclusive 4-Flagship Material Showcase
     ------------------------------------------------------------------------ */
  function renderCollections() {
    if (!dom.collectionsGrid) return;
    dom.collectionsGrid.innerHTML = DATA.PRODUCTS.map(function (product, idx) {
      const primaryFinish = product.finishes[0];
      const swatchesHtml = product.finishes.map(function (f) {
        return '<span class="collection-card__swatch" title="' + escapeHtml(f.name) + '" style="background-color:' + f.hex + '"></span>';
      }).join('');

      const highlightsHtml = (product.highlights || []).map(function (item) {
        return '<li>' + escapeHtml(item) + '</li>';
      }).join('');

      const finishNote = product.finishes.length === 1
        ? primaryFinish.name
        : product.finishes.length + ' finishes';

      return (
        '<article class="collection-card collection-card--' + product.material + ' reveal" style="--stagger:' + idx + '">' +
          '<button type="button" class="collection-card__media" data-quickview="' + product.id + '" aria-label="Inspect ' + escapeHtml(product.name) + ' in 360 degree 3D">' +
            '<img class="collection-card__img" src="' + primaryFinish.image + '" alt="' + escapeHtml(product.name + ' iPhone case in ' + primaryFinish.name) + '" width="600" height="800" loading="lazy">' +
          '</button>' +
          '<div class="collection-card__body">' +
            '<div class="collection-card__content">' +
              '<div class="collection-card__top">' +
                '<span class="collection-card__spec">' + escapeHtml(product.editionTag) + '</span>' +
                '<span class="collection-card__price">' + formatCurrency(product.price).replace('.00', '') + '</span>' +
              '</div>' +
              '<h3 class="collection-card__name">' + escapeHtml(product.name) + '</h3>' +
              '<p class="collection-card__desc">' + escapeHtml(product.shortDesc) + '</p>' +
              '<ul class="collection-card__highlights">' + highlightsHtml + '</ul>' +
            '</div>' +
            '<div class="collection-card__footer">' +
              '<div class="collection-card__meta-row">' +
                '<span class="collection-card__meta">' + escapeHtml(product.specs.thickness) + ' &middot; ' + escapeHtml(product.specs.dropRating) + ' drop &middot; ' + escapeHtml(finishNote) + '</span>' +
                '<span class="collection-card__swatches" aria-hidden="true">' + swatchesHtml + '</span>' +
              '</div>' +
              '<div class="collection-card__actions">' +
                '<button type="button" class="collection-card__action-3d" data-quickview="' + product.id + '">360&deg; 3D View</button>' +
                '<button type="button" class="collection-card__cta" data-case-jump="' + product.id + '"><span>Configure</span><span class="collection-card__arrow" aria-hidden="true">&#8594;</span></button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Render iPhone Model Selector Pills
     ------------------------------------------------------------------------ */
  function renderDevicePills() {
    if (!dom.devicePills) return;
    const pills = [
      { id: 'all', label: 'All iPhone 16' }
    ].concat(DATA.MODELS.map(function (m) {
      return { id: m.id, label: m.label };
    }));

    dom.devicePills.innerHTML = pills.map(function (pill) {
      const pressed = state.model === pill.id ? 'true' : 'false';
      return (
        '<button type="button" class="device-pill" data-device-pill="' + pill.id + '" aria-pressed="' + pressed + '">' +
          '<span>' + escapeHtml(pill.label) + '</span>' +
        '</button>'
      );
    }).join('');

    if (dom.deviceBarStatus) {
      if (state.model === 'all') {
        dom.deviceBarStatus.textContent = 'All 4 flagship cases fit iPhone 16 Pro Max, 16 Pro & iPhone 16';
      } else {
        dom.deviceBarStatus.textContent = 'Previewing ' + getModelLabel(state.model) + ' fit & camera cutout';
      }
    }
  }

  /* ------------------------------------------------------------------------
     Render Product Card Markup (4-Column Grid & Expanded Focus Spotlight)
     ------------------------------------------------------------------------ */
  function buildProductCardHtml(product, idx, isSpotlight) {
    const finishIdx = state.selectedFinishes[product.id] || 0;
    const activeFinish = product.finishes[finishIdx] || product.finishes[0];

    const hasSelectedDevice = state.model !== 'all';
    const targetModelId = getProductActiveModel(product);
    const targetModelLabel = getModelLabel(targetModelId);

    const swatchesHtml = product.finishes.map(function (fin, fIdx) {
      const checked = fIdx === finishIdx ? 'true' : 'false';
      return (
        '<button type="button" class="swatch-btn" role="radio" aria-checked="' + checked + '"' +
        ' aria-label="Select finish ' + escapeHtml(fin.name) + ' for ' + escapeHtml(product.name) + '"' +
        ' data-swatch-product="' + product.id + '" data-swatch-index="' + fIdx + '">' +
          '<span class="swatch-btn__dot" style="background-color:' + fin.hex + '"></span>' +
        '</button>'
      );
    }).join('');

    const badgeHtml = product.badge
      ? '<span class="product-card__badge">' + escapeHtml(product.badge) + '</span>'
      : '';

    const fitmentText = (hasSelectedDevice ? 'Fits ' : '') + targetModelLabel;
    const cardImageSrc = getModelImage(activeFinish, targetModelId);

    if (isSpotlight) {
      const highlightsHtml = (product.highlights || []).map(function (item) {
        return '<li>' + escapeHtml(item) + '</li>';
      }).join('');

      return (
        '<article class="product-card product-card--spotlight reveal" data-product-card="' + product.id + '" data-context="spotlight">' +
          '<div class="product-card__media">' +
            badgeHtml +
            '<button type="button" class="product-card__img-btn" data-quickview="' + product.id + '" aria-label="Inspect ' + escapeHtml(product.name) + ' in 3D and studio angles">' +
              '<img class="product-card__img" src="' + cardImageSrc + '" alt="' + escapeHtml(product.name + ' for ' + targetModelLabel + ' in ' + activeFinish.name) + '" width="600" height="800">' +
            '</button>' +
            '<button type="button" class="product-card__quick-view" data-quickview="' + product.id + '" aria-label="Open 360 degree 3D viewer for ' + escapeHtml(product.name) + '">360&deg; 3D</button>' +
          '</div>' +
          '<div class="product-card__spotlight-body">' +
            '<span class="product-card__material-tag">' + escapeHtml(product.materialLabel) + '</span>' +
            '<div class="product-card__header">' +
              '<h3 class="product-card__name">' +
                '<button type="button" class="product-card__name-btn" data-quickview="' + product.id + '">' + escapeHtml(product.name) + '</button>' +
              '</h3>' +
              '<span class="product-card__price">' + formatCurrency(product.price) + '</span>' +
            '</div>' +
            '<p class="product-card__sub">' + escapeHtml(product.longDesc) + '</p>' +
            '<ul class="product-card__spotlight-list">' + highlightsHtml + '</ul>' +
            '<div class="product-card__swatches-row">' +
              '<div class="swatch-group" role="radiogroup" aria-label="Finish options for ' + escapeHtml(product.name) + '">' +
                swatchesHtml +
              '</div>' +
              '<span class="product-card__finish-label" data-finish-label="' + product.id + '">' + escapeHtml(activeFinish.name) + '</span>' +
            '</div>' +
            '<div class="product-card__specs">' +
              '<span>' + escapeHtml(product.specs.thickness) + '</span>' +
              '<span>' + escapeHtml(product.specs.dropRating) + ' drop</span>' +
              '<span>' + escapeHtml(product.specs.weight) + '</span>' +
              '<span>' + escapeHtml(product.specs.magsafe) + '</span>' +
            '</div>' +
            '<div class="product-card__fitment"><span>' + escapeHtml(fitmentText) + '</span></div>' +
            '<div class="product-card__spotlight-actions">' +
              '<button type="button" class="btn btn--primary" data-add-to-cart="' + product.id + '">Add to Bag &middot; ' + formatCurrency(product.price) + '</button>' +
              '<button type="button" class="btn btn--secondary" data-quickview="' + product.id + '">Inspect 360&deg; 3D</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }

    return (
      '<article class="product-card reveal" style="--stagger:' + (idx % 4) + '" data-product-card="' + product.id + '" data-context="catalog">' +
        '<div class="product-card__media">' +
          badgeHtml +
          '<button type="button" class="product-card__img-btn" data-quickview="' + product.id + '" aria-label="Inspect ' + escapeHtml(product.name) + ' in 3D and studio angles">' +
            '<img class="product-card__img" src="' + cardImageSrc + '" alt="' + escapeHtml(product.name + ' for ' + targetModelLabel + ' in ' + activeFinish.name) + '" width="600" height="800" loading="lazy">' +
          '</button>' +
          '<button type="button" class="product-card__quick-view" data-quickview="' + product.id + '" aria-label="Open 360 degree 3D viewer for ' + escapeHtml(product.name) + '">360&deg; 3D</button>' +
        '</div>' +
        '<div class="product-card__header">' +
          '<h3 class="product-card__name">' +
            '<button type="button" class="product-card__name-btn" data-quickview="' + product.id + '">' + escapeHtml(product.name) + '</button>' +
          '</h3>' +
          '<span class="product-card__price">' + formatCurrency(product.price) + '</span>' +
        '</div>' +
        '<p class="product-card__sub">' + escapeHtml(product.shortDesc) + '</p>' +
        '<div class="product-card__swatches-row">' +
          '<div class="swatch-group" role="radiogroup" aria-label="Finish options for ' + escapeHtml(product.name) + '">' +
            swatchesHtml +
          '</div>' +
          '<span class="product-card__finish-label" data-finish-label="' + product.id + '">' + escapeHtml(activeFinish.name) + '</span>' +
        '</div>' +
        '<div class="product-card__specs">' +
          '<span>' + escapeHtml(product.specs.thickness) + '</span>' +
          '<span>' + escapeHtml(product.specs.dropRating) + ' drop</span>' +
          '<span>' + product.rating.toFixed(1) + ' (' + product.reviewCount + ')</span>' +
        '</div>' +
        '<div class="product-card__fitment"><span>' + escapeHtml(fitmentText) + '</span></div>' +
        '<button type="button" class="btn btn--primary btn--full btn--sm" data-add-to-cart="' + product.id + '">' +
          'Add to Bag &middot; ' + formatCurrency(product.price) +
        '</button>' +
      '</article>'
    );
  }

  function getFilteredProducts() {
    let list = DATA.PRODUCTS.slice();

    if (state.activeCase !== 'all') {
      list = list.filter(function (p) { return p.id === state.activeCase; });
    }

    if (state.sort === 'thinnest') {
      list.sort(function (a, b) { return a.specs.thicknessMm - b.specs.thicknessMm; });
    } else if (state.sort === 'drop') {
      list.sort(function (a, b) { return b.specs.dropM - a.specs.dropM; });
    } else if (state.sort === 'price-asc') {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === 'price-desc') {
      list.sort(function (a, b) { return b.price - a.price; });
    }

    return list;
  }

  function renderFilterControls() {
    renderDevicePills();
    if (dom.filterTabs) {
      const buttons = dom.filterTabs.querySelectorAll('[data-filter-case]');
      buttons.forEach(function (btn) {
        const isCurrent = btn.getAttribute('data-filter-case') === state.activeCase;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
    }
    if (dom.modelFilter) {
      dom.modelFilter.value = state.model;
    }
    if (dom.headerModelSelect) {
      dom.headerModelSelect.value = state.model;
    }
    if (dom.mobileModelSelect) {
      dom.mobileModelSelect.value = state.model;
    }
    if (dom.sortSelect) {
      dom.sortSelect.value = state.sort;
    }
    if (dom.catalogClearBtn) {
      dom.catalogClearBtn.hidden = (state.activeCase === 'all' && state.model === 'all' && state.sort === 'featured');
    }
  }

  function renderProducts() {
    if (!dom.productsGrid) return;
    const filtered = getFilteredProducts();
    const isSpotlight = filtered.length === 1 && state.activeCase !== 'all';

    dom.productsGrid.setAttribute('data-focused', isSpotlight ? 'true' : 'false');

    if (dom.catalogCount) {
      dom.catalogCount.textContent = isSpotlight
        ? 'Focused: ' + filtered[0].name
        : filtered.length + ' flagship cases';
    }

    dom.productsGrid.innerHTML = filtered.map(function (p, idx) {
      return buildProductCardHtml(p, idx, isSpotlight);
    }).join('');

    observeReveals();
  }

  /* ------------------------------------------------------------------------
     Render Verified 4-Flagship Specification Comparison Table
     ------------------------------------------------------------------------ */
  function renderSpecMatrix() {
    if (!dom.specMatrixTable) return;
    const rows = DATA.PRODUCTS.map(function (product) {
      return (
        '<tr>' +
          '<td><button type="button" class="spec-matrix__col-btn" data-quickview="' + product.id + '">' + escapeHtml(product.name) + '</button></td>' +
          '<td>' + escapeHtml(product.specs.thickness) + '</td>' +
          '<td>' + escapeHtml(product.specs.dropRating) + '</td>' +
          '<td>' + escapeHtml(product.specs.weight) + '</td>' +
          '<td>' + escapeHtml(product.specs.magsafe) + '</td>' +
          '<td>2-Year</td>' +
          '<td class="spec-matrix__price">' + formatCurrency(product.price).replace('.00', '') + '</td>' +
        '</tr>'
      );
    }).join('');

    dom.specMatrixTable.innerHTML =
      '<thead>' +
        '<tr>' +
          '<th scope="col">Flagship Case</th>' +
          '<th scope="col">Thickness</th>' +
          '<th scope="col">Drop Rating</th>' +
          '<th scope="col">Weight</th>' +
          '<th scope="col">MagSafe Pull</th>' +
          '<th scope="col">Warranty</th>' +
          '<th scope="col">Price</th>' +
        '</tr>' +
      '</thead>' +
      '<tbody>' + rows + '</tbody>';
  }

  /* ------------------------------------------------------------------------
     Render Customer Reviews
     ------------------------------------------------------------------------ */
  function renderReviews() {
    if (!dom.reviewsGrid) return;
    const starSvg = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.2l2.06 4.18 4.61.67-3.34 3.25.79 4.6L8 11.72 3.88 13.9l.79-4.6L1.33 6.05l4.61-.67L8 1.2z"/></svg>';

    dom.reviewsGrid.innerHTML = DATA.REVIEWS.map(function (rev, idx) {
      const stars = new Array(rev.rating + 1).join(starSvg);
      return (
        '<article class="review-card reveal" style="--stagger:' + idx + '">' +
          '<div>' +
            '<div class="review-card__stars" aria-label="' + rev.rating + ' out of 5 stars">' + stars + '</div>' +
            '<h3 class="review-card__title">' + escapeHtml(rev.title) + '</h3>' +
            '<p class="review-card__body">' + escapeHtml(rev.body) + '</p>' +
          '</div>' +
          '<footer class="review-card__footer">' +
            '<div>' +
              '<span class="review-card__author">' + escapeHtml(rev.author) + '</span>' +
              '<span class="review-card__meta"> &middot; ' + escapeHtml(rev.location) + '</span>' +
            '</div>' +
            '<span class="review-card__meta">' + escapeHtml(rev.product) + ' &middot; ' + escapeHtml(rev.device) + '</span>' +
          '</footer>' +
        '</article>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Swatch Selection Update (updates both catalog & bestsellers seamlessly)
     ------------------------------------------------------------------------ */
  function selectFinish(productId, finishIdx) {
    const product = DATA.PRODUCTS.find(function (p) { return p.id === productId; });
    if (!product || !product.finishes[finishIdx]) return;

    state.selectedFinishes[productId] = finishIdx;
    const finish = product.finishes[finishIdx];

    const activeModelId = getProductActiveModel(product);
    const activeImgSrc = getModelImage(finish, activeModelId);

    const cards = document.querySelectorAll('[data-product-card="' + productId + '"]');
    cards.forEach(function (card) {
      const img = card.querySelector('.product-card__img');
      if (img) {
        img.src = activeImgSrc;
        img.alt = product.name + ' for ' + getModelLabel(activeModelId) + ' in ' + finish.name;
      }
      const label = card.querySelector('[data-finish-label="' + productId + '"]');
      if (label) label.textContent = finish.name;

      const swatches = card.querySelectorAll('[data-swatch-product="' + productId + '"]');
      swatches.forEach(function (btn) {
        const idx = Number(btn.getAttribute('data-swatch-index'));
        btn.setAttribute('aria-checked', idx === finishIdx ? 'true' : 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Cart Logic & Drawer Rendering
     ------------------------------------------------------------------------ */
  function addToCart(productId, customFinishIdx, customModelId, triggerBtn, silentToast) {
    const product = DATA.PRODUCTS.find(function (p) { return p.id === productId; });
    if (!product) return;

    const finishIdx = typeof customFinishIdx === 'number'
      ? customFinishIdx
      : (state.selectedFinishes[productId] || 0);
    const finish = product.finishes[finishIdx] || product.finishes[0];

    let modelId = customModelId || getProductActiveModel(product);
    if (product.models.indexOf(modelId) === -1) {
      modelId = product.models[0];
    }

    const key = product.id + '__' + finish.name + '__' + modelId;
    const existing = state.cart.find(function (item) { return item.key === key; });

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key: key,
        productId: product.id,
        name: product.name,
        price: product.price,
        finishName: finish.name,
        image: getModelImage(finish, modelId),
        modelId: modelId,
        modelLabel: getModelLabel(modelId),
        qty: 1
      });
    }

    saveCart();
    renderCart();

    if (dom.cartTrigger) {
      dom.cartTrigger.classList.add('is-updated');
      setTimeout(function () {
        dom.cartTrigger.classList.remove('is-updated');
      }, 750);
    }

    if (triggerBtn) {
      const original = triggerBtn.textContent;
      triggerBtn.classList.add('btn--added');
      triggerBtn.textContent = 'Added to Bag';
      setTimeout(function () {
        triggerBtn.classList.remove('btn--added');
        triggerBtn.textContent = original;
      }, 1100);
    }

    if (!silentToast) {
      const totals = getCartTotals();
      const remaining = Math.max(0, DATA.FREE_SHIPPING_THRESHOLD - totals.subtotal);
      const shippingHint = remaining > 0
        ? formatCurrency(remaining) + ' from complimentary shipping.'
        : 'Complimentary shipping unlocked.';
      showToast(
        'Added ' + product.name + ' (' + finish.name + ', ' + getModelLabel(modelId) + '). ' + shippingHint,
        true
      );
    }
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex(function (item) { return item.key === key; });
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter(function (item) { return item.key !== key; });
    saveCart();
    renderCart();
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
    const discount = state.promo ? subtotal * (state.promo.percent / 100) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = afterDiscount === 0 || afterDiscount >= DATA.FREE_SHIPPING_THRESHOLD ? 0 : 7;
    const total = afterDiscount + shipping;
    const count = state.cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
    return { subtotal: subtotal, discount: discount, shipping: shipping, total: total, count: count };
  }

  function renderCart() {
    const totals = getCartTotals();

    if (dom.cartCount) {
      dom.cartCount.textContent = String(totals.count);
      dom.cartCount.setAttribute('data-empty', totals.count === 0 ? 'true' : 'false');
    }

    if (dom.shippingText && dom.shippingFill) {
      const remaining = Math.max(0, DATA.FREE_SHIPPING_THRESHOLD - totals.subtotal);
      const pct = Math.min(100, (totals.subtotal / DATA.FREE_SHIPPING_THRESHOLD) * 100);
      dom.shippingFill.style.width = pct + '%';
      dom.shippingFill.setAttribute('data-complete', remaining === 0 && totals.subtotal > 0 ? 'true' : 'false');

      if (totals.subtotal === 0) {
        dom.shippingText.textContent = 'Complimentary express shipping on orders over ' + formatCurrency(DATA.FREE_SHIPPING_THRESHOLD) + '.';
      } else if (remaining > 0) {
        dom.shippingText.textContent = 'Add ' + formatCurrency(remaining) + ' more for complimentary express shipping.';
      } else {
        dom.shippingText.textContent = 'Complimentary express shipping unlocked.';
      }
    }

    if (!dom.cartItemsWrap) return;

    if (state.cart.length === 0) {
      dom.cartItemsWrap.innerHTML =
        '<div class="cart-empty">' +
          '<p class="cart-empty__title">Your bag is empty</p>' +
          '<p style="margin:0 0 var(--space-5);">Explore Minimal &Oslash; Aramid, Atelier Leather, Optic Clear, and Terra Rugged for iPhone.</p>' +
          '<button type="button" class="btn btn--primary" id="cart-empty-shop-btn">Explore the 4 Flagships</button>' +
        '</div>';
      const emptyBtn = document.getElementById('cart-empty-shop-btn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', function () {
          closeOverlay(dom.cartDrawer);
          const targetSection = document.getElementById('shop');
          if (targetSection) targetSection.scrollIntoView({ behavior: 'smooth' });
        });
      }
      if (dom.cartFooter) dom.cartFooter.hidden = true;
      return;
    }

    if (dom.cartFooter) dom.cartFooter.hidden = false;

    dom.cartItemsWrap.innerHTML =
      '<ul class="cart-list">' +
        state.cart.map(function (item) {
          return (
            '<li class="cart-item">' +
              '<img class="cart-item__img" src="' + item.image + '" alt="' + escapeHtml(item.name) + '" width="76" height="100">' +
              '<div>' +
                '<div class="cart-item__top">' +
                  '<h4 class="cart-item__name">' + escapeHtml(item.name) + '</h4>' +
                  '<span class="price">' + formatCurrency(item.price * item.qty) + '</span>' +
                '</div>' +
                '<p class="cart-item__meta">' + escapeHtml(item.finishName) + ' &middot; ' + escapeHtml(item.modelLabel) + '</p>' +
                '<div class="cart-item__bottom">' +
                  '<div class="qty-control">' +
                    '<button type="button" class="qty-btn" data-qty-dec="' + escapeHtml(item.key) + '" aria-label="Decrease quantity of ' + escapeHtml(item.name) + '">&#8722;</button>' +
                    '<span class="qty-val" aria-live="polite">' + item.qty + '</span>' +
                    '<button type="button" class="qty-btn" data-qty-inc="' + escapeHtml(item.key) + '" aria-label="Increase quantity of ' + escapeHtml(item.name) + '">+</button>' +
                  '</div>' +
                  '<button type="button" class="remove-btn" data-remove-item="' + escapeHtml(item.key) + '">Remove</button>' +
                '</div>' +
              '</div>' +
            '</li>'
          );
        }).join('') +
      '</ul>';

    if (dom.subtotalVal) dom.subtotalVal.textContent = formatCurrency(totals.subtotal);
    if (dom.discountRow && dom.discountVal) {
      dom.discountRow.hidden = totals.discount <= 0;
      dom.discountVal.textContent = '−' + formatCurrency(totals.discount);
    }
    if (dom.shippingVal) {
      dom.shippingVal.textContent = totals.shipping === 0 ? 'Complimentary' : formatCurrency(totals.shipping);
    }
    if (dom.totalVal) dom.totalVal.textContent = formatCurrency(totals.total);
    if (dom.checkoutBtn) {
      dom.checkoutBtn.textContent = 'Proceed to Checkout \u00b7 ' + formatCurrency(totals.total);
    }
  }

  /* ------------------------------------------------------------------------
     Overlays (Cart Drawer, Quick View, Checkout, Mobile Nav)
     ------------------------------------------------------------------------ */
  function lockBody(locked) {
    document.body.style.overflow = locked ? 'hidden' : '';
  }

  function openDrawer(drawerEl, focusTarget) {
    if (!drawerEl) return;
    if (drawerEl === dom.cartDrawer && dom.toast) {
      dom.toast.setAttribute('data-visible', 'false');
    }
    state.lastFocused = document.activeElement;
    drawerEl.setAttribute('data-open', 'true');
    drawerEl.setAttribute('aria-hidden', 'false');
    lockBody(true);
    if (focusTarget) {
      setTimeout(function () { focusTarget.focus(); }, 60);
    }
  }

  function closeOverlay(overlayEl) {
    if (!overlayEl || overlayEl.getAttribute('data-open') !== 'true') return;
    if (overlayEl === dom.quickViewModal) {
      disposeActive3DViewer();
    }
    overlayEl.setAttribute('data-open', 'false');
    overlayEl.setAttribute('aria-hidden', 'true');
    lockBody(false);
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
      state.lastFocused = null;
    }
  }

  /* ------------------------------------------------------------------------
     Quick View Modal — 3D Interactive Viewer + Multi-Angle Studio Gallery
     ------------------------------------------------------------------------ */
  let activeGalleryNext = null;
  let activeGalleryPrev = null;
  let active3DViewer = null;
  let pending3DListener = null;

  function disposeActive3DViewer() {
    if (pending3DListener) {
      window.removeEventListener('mycase:3d-ready', pending3DListener);
      pending3DListener = null;
    }
    if (active3DViewer) {
      try {
        active3DViewer.dispose();
      } catch (_) {
        // Ignore WebGL cleanup errors
      }
      active3DViewer = null;
      window.__mycase3d = null;
    }
  }

  function getFinishAngles(finish) {
    if (Array.isArray(finish.angles) && finish.angles.length > 0) {
      return finish.angles;
    }
    return [
      { id: 'back', label: 'Back 3/4', image: finish.image, origin: '50% 50%', scale: 1 },
      { id: 'bezel', label: 'Camera Bezel', image: finish.image, origin: '38% 24%', scale: 2.05 },
      { id: 'buttons', label: 'Side & Buttons', image: finish.image, origin: '72% 40%', scale: 2.15 },
      { id: 'texture', label: 'Finish Macro', image: finish.image, origin: '52% 66%', scale: 2.2 }
    ];
  }

  function openQuickView(productId, initial3DPreset) {
    const product = DATA.PRODUCTS.find(function (p) { return p.id === productId; });
    if (!product || !dom.quickViewModal || !dom.quickViewBody) return;

    disposeActive3DViewer();

    state.quickViewProductId = productId;
    let selectedFinish = state.selectedFinishes[productId] || 0;
    let selectedAngle = 0;
    let galleryMode = '3d'; // '3d' (interactive 360° Three.js) | 'all' (flex angles) | 'single' (2D zoom)
    let activePreset = initial3DPreset || 'default';
    let isZoomed = false;
    let selectedModel = getProductActiveModel(product);

    function mount3DStage(fin) {
      const host = document.getElementById('viewer3d-host');
      if (!host) return;

      const config = {
        modelId: selectedModel,
        finishName: fin.name,
        finishHex: fin.hex,
        model3dUrl: fin.model3dUrl || product.model3dUrl || null
      };

      function tryCreate() {
        const api = window.MyCase3DViewer;
        if (!api) return false;
        if (!api.isWebGLSupported()) {
          host.innerHTML =
            '<div class="viewer3d__fallback">' +
              '<p style="margin:0;font-weight:600;color:var(--color-ink);">WebGL is unavailable in this browser.</p>' +
              '<p style="margin:0;">Switch to All Angles or Single to inspect our studio photos.</p>' +
            '</div>';
          return true;
        }
        disposeActive3DViewer();
        active3DViewer = api.create(host, config);
        window.__mycase3d = active3DViewer;
        if (activePreset && activePreset !== 'default') {
          active3DViewer.setPreset(activePreset);
        }
        return true;
      }

      if (!tryCreate()) {
        host.innerHTML = '<div class="viewer3d__fallback"><p style="margin:0;">Loading 3D studio…</p></div>';
        pending3DListener = function () {
          pending3DListener = null;
          if (galleryMode === '3d') tryCreate();
        };
        window.addEventListener('mycase:3d-ready', pending3DListener, { once: true });
      }
    }

    function update3DLiveDetails() {
      const fin = product.finishes[selectedFinish] || product.finishes[0];
      if (active3DViewer) {
        active3DViewer.update({
          modelId: selectedModel,
          finishName: fin.name,
          finishHex: fin.hex,
          model3dUrl: fin.model3dUrl || product.model3dUrl || null
        });
      }
      const finishLabelEl = document.getElementById('qv-finish-label');
      if (finishLabelEl) finishLabelEl.textContent = 'Finish: ' + fin.name;
      const barMetaEl = document.getElementById('gallery-bar-meta');
      if (barMetaEl) barMetaEl.textContent = '360° Interactive 3D · ' + fin.name;
      dom.quickViewBody.querySelectorAll('[data-qv-swatch]').forEach(function (btn) {
        const idx = Number(btn.getAttribute('data-qv-swatch'));
        btn.setAttribute('aria-checked', idx === selectedFinish ? 'true' : 'false');
      });
    }

    function renderQuickViewContent() {
      disposeActive3DViewer();

      const fin = product.finishes[selectedFinish] || product.finishes[0];
      const angles = getModelAngles(fin, selectedModel);
      if (selectedAngle >= angles.length) selectedAngle = 0;
      const currentAngle = angles[selectedAngle];

      activeGalleryNext = galleryMode === 'single' ? function () {
        selectedAngle = (selectedAngle + 1) % angles.length;
        isZoomed = false;
        renderQuickViewContent();
      } : null;
      activeGalleryPrev = galleryMode === 'single' ? function () {
        selectedAngle = (selectedAngle - 1 + angles.length) % angles.length;
        isZoomed = false;
        renderQuickViewContent();
      } : null;

      const swatches = product.finishes.map(function (f, idx) {
        return (
          '<button type="button" class="swatch-btn" role="radio" aria-checked="' + (idx === selectedFinish ? 'true' : 'false') + '"' +
          ' aria-label="Select finish ' + escapeHtml(f.name) + '" data-qv-swatch="' + idx + '">' +
            '<span class="swatch-btn__dot" style="background-color:' + f.hex + '"></span>' +
          '</button>'
        );
      }).join('');

      const modelOptions = product.models.map(function (mId) {
        return '<option value="' + mId + '"' + (mId === selectedModel ? ' selected' : '') + '>' + escapeHtml(getModelLabel(mId)) + '</option>';
      }).join('');

      const padIdx = function (n) { return (n + 1 < 10 ? '0' : '') + (n + 1); };

      let galleryStageHtml = '';
      if (galleryMode === '3d') {
        const presets = [
          { id: 'back', label: 'Back' },
          { id: 'front', label: 'Front' },
          { id: 'side', label: 'Side' },
          { id: 'top', label: 'Top' },
          { id: 'bottom', label: 'Bottom' }
        ];
        galleryStageHtml =
          '<div class="viewer3d">' +
            '<div class="viewer3d__stage">' +
              '<div class="viewer3d__host" id="viewer3d-host"></div>' +
              '<span class="viewer3d__hint"><span class="viewer3d__hint-desktop">Drag to rotate · Scroll / pinch to zoom</span><span class="viewer3d__hint-mobile">Drag · Pinch</span></span>' +
              '<button type="button" class="viewer3d__reset-top" id="viewer3d-reset" aria-label="Reset 3D viewing angle">' +
                '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>' +
                '<span>Reset View</span>' +
              '</button>' +
            '</div>' +
            '<div class="viewer3d__presets" role="group" aria-label="Quick 3D viewing angles">' +
              presets.map(function (p) {
                return '<button type="button" class="viewer3d__preset-btn" data-3d-preset="' + p.id + '" aria-pressed="' + (activePreset === p.id ? 'true' : 'false') + '">' + p.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      } else if (galleryMode === 'all') {
        galleryStageHtml =
          '<div class="angle-flex-all" role="region" aria-label="All angles of ' + escapeHtml(product.name) + '">' +
            angles.map(function (ang, idx) {
              const styleAttr = '--angle-origin:' + (ang.origin || '50% 50%') + ';--angle-scale:' + (ang.scale || 1);
              return (
                '<button type="button" class="angle-flex-card" data-flex-pick-angle="' + idx + '" aria-label="Focus ' + escapeHtml(ang.label) + ' angle">' +
                  '<div class="angle-flex-card__frame">' +
                    '<img class="angle-flex-card__img" src="' + ang.image + '" alt="' + escapeHtml(product.name + ' ' + fin.name + ' — ' + ang.label) + '" style="' + styleAttr + '" width="600" height="720">' +
                  '</div>' +
                  '<div class="angle-flex-card__footer">' +
                    '<span class="angle-flex-card__title">' + escapeHtml(ang.label) + '</span>' +
                    '<span class="angle-flex-card__index">' + padIdx(idx) + ' / ' + padIdx(angles.length - 1) + '</span>' +
                  '</div>' +
                '</button>'
              );
            }).join('') +
          '</div>';
      } else {
        const stageOrigin = currentAngle.origin || '50% 50%';
        const stageScale = currentAngle.scale || 1;
        const zoomScale = Math.max(2.1, stageScale * 1.45);
        const stageStyle = '--angle-origin:' + stageOrigin + ';--angle-scale:' + stageScale + ';--zoom-scale:' + zoomScale;

        const thumbsHtml = angles.map(function (ang, idx) {
          const thumbStyle = '--angle-origin:' + (ang.origin || '50% 50%') + ';--angle-scale:' + (ang.scale || 1);
          return (
            '<button type="button" class="angle-thumb" data-qv-angle="' + idx + '"' +
            ' aria-current="' + (idx === selectedAngle ? 'true' : 'false') + '"' +
            ' aria-label="View ' + escapeHtml(ang.label) + ' angle">' +
              '<span class="angle-thumb__frame">' +
                '<img class="angle-thumb__img" src="' + ang.image + '" alt="" style="' + thumbStyle + '" width="160" height="213">' +
              '</span>' +
              '<span class="angle-thumb__label">' + escapeHtml(ang.label) + '</span>' +
            '</button>'
          );
        }).join('');

        galleryStageHtml =
          '<div class="gallery-stage" id="gallery-stage" data-zoomed="' + (isZoomed ? 'true' : 'false') + '">' +
            '<div class="gallery-stage__viewport" id="gallery-viewport" title="Click to toggle close-up zoom">' +
              '<img class="gallery-stage__img" id="gallery-stage-img" src="' + currentAngle.image + '"' +
              ' alt="' + escapeHtml(product.name + ' in ' + fin.name + ' — ' + currentAngle.label) + '"' +
              ' style="' + stageStyle + '" width="600" height="800">' +
            '</div>' +
            '<button type="button" class="gallery-nav gallery-nav--prev" id="gallery-prev" aria-label="Previous angle">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
            '</button>' +
            '<button type="button" class="gallery-nav gallery-nav--next" id="gallery-next" aria-label="Next angle">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>' +
            '</button>' +
            '<span class="gallery-zoom-hint">' + (isZoomed ? 'Click to reset' : 'Click to inspect') + '</span>' +
          '</div>' +
          '<div class="angle-flex-strip" role="group" aria-label="All case angles">' +
            thumbsHtml +
          '</div>';
      }

      const barMeta = galleryMode === '3d'
        ? '360° Interactive 3D · ' + escapeHtml(fin.name)
        : (galleryMode === 'all'
            ? angles.length + ' studio angles · ' + escapeHtml(fin.name)
            : padIdx(selectedAngle) + ' / ' + padIdx(angles.length - 1) + ' · ' + escapeHtml(currentAngle.label));

      dom.quickViewBody.innerHTML =
        '<div class="quickview">' +
          '<div class="quickview__gallery">' +
            '<div class="gallery-bar">' +
              '<span class="gallery-bar__meta" id="gallery-bar-meta">' + barMeta + '</span>' +
              '<div class="gallery-bar__controls" role="group" aria-label="Preview view mode">' +
                '<button type="button" class="gallery-mode-btn" data-gallery-mode="3d" aria-pressed="' + (galleryMode === '3d' ? 'true' : 'false') + '">3D View</button>' +
                '<button type="button" class="gallery-mode-btn" data-gallery-mode="all" aria-pressed="' + (galleryMode === 'all' ? 'true' : 'false') + '">All Angles</button>' +
                '<button type="button" class="gallery-mode-btn" data-gallery-mode="single" aria-pressed="' + (galleryMode === 'single' ? 'true' : 'false') + '">Single</button>' +
              '</div>' +
            '</div>' +
            galleryStageHtml +
          '</div>' +
          '<div class="quickview__body">' +
            '<span class="quickview__sku">' + escapeHtml(product.materialLabel) + '</span>' +
            '<h2 class="quickview__title" id="quickview-title">' + escapeHtml(product.name) + '</h2>' +
            '<div class="quickview__price-row">' +
              '<span class="quickview__price">' + formatCurrency(product.price) + '</span>' +
              '<span class="quickview__rating">' + product.rating.toFixed(1) + ' / 5 (' + product.reviewCount + ' reviews)</span>' +
            '</div>' +
            '<p class="quickview__desc">' + escapeHtml(product.longDesc) + '</p>' +
            '<div class="field">' +
              '<span class="field__label" id="qv-finish-label">Finish: ' + escapeHtml(fin.name) + '</span>' +
              '<div class="swatch-group" role="radiogroup" aria-label="Finish selection">' + swatches + '</div>' +
            '</div>' +
            '<div class="field">' +
              '<label class="field__label" for="qv-model-select">iPhone model</label>' +
              '<select id="qv-model-select" class="select-control">' + modelOptions + '</select>' +
            '</div>' +
            '<div class="quickview__specs-grid">' +
              '<div><span class="spec-cell__label">Thickness</span><span class="spec-cell__value">' + escapeHtml(product.specs.thickness) + '</span></div>' +
              '<div><span class="spec-cell__label">Drop rating</span><span class="spec-cell__value">' + escapeHtml(product.specs.dropRating) + '</span></div>' +
              '<div><span class="spec-cell__label">Weight</span><span class="spec-cell__value">' + escapeHtml(product.specs.weight) + '</span></div>' +
              '<div><span class="spec-cell__label">MagSafe hold</span><span class="spec-cell__value">' + escapeHtml(product.specs.magsafe) + '</span></div>' +
            '</div>' +
            '<div class="quickview__guarantees" aria-label="Included coverage">' +
              '<span class="quickview__guarantee-item">Flush N52 MagSafe</span>' +
              '<span aria-hidden="true">&middot;</span>' +
              '<span class="quickview__guarantee-item">2-Year Warranty</span>' +
              '<span aria-hidden="true">&middot;</span>' +
              '<span class="quickview__guarantee-item">Free Shipping $65+</span>' +
            '</div>' +
            '<button type="button" class="btn btn--primary btn--full" id="qv-add-btn">Add to Bag &middot; ' + formatCurrency(product.price) + '</button>' +
          '</div>' +
        '</div>';

      // Bind gallery mode buttons
      dom.quickViewBody.querySelectorAll('[data-gallery-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextMode = btn.getAttribute('data-gallery-mode');
          if (nextMode === galleryMode) return;
          galleryMode = nextMode;
          isZoomed = false;
          renderQuickViewContent();
        });
      });

      if (galleryMode === '3d') {
        mount3DStage(fin);

        const resetBtn = document.getElementById('viewer3d-reset');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            activePreset = 'default';
            dom.quickViewBody.querySelectorAll('[data-3d-preset]').forEach(function (b) {
              b.setAttribute('aria-pressed', 'false');
            });
            if (active3DViewer) active3DViewer.resetView();
          });
        }

        dom.quickViewBody.querySelectorAll('[data-3d-preset]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const preset = btn.getAttribute('data-3d-preset');
            activePreset = preset;
            dom.quickViewBody.querySelectorAll('[data-3d-preset]').forEach(function (b) {
              b.setAttribute('aria-pressed', b.getAttribute('data-3d-preset') === preset ? 'true' : 'false');
            });
            if (active3DViewer) active3DViewer.setPreset(preset);
          });
        });
      } else {
        // Bind thumbnail clicks
        dom.quickViewBody.querySelectorAll('[data-qv-angle]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            selectedAngle = Number(btn.getAttribute('data-qv-angle'));
            isZoomed = false;
            renderQuickViewContent();
          });
        });

        // Bind All-Angles flex card click -> focus in Single View
        dom.quickViewBody.querySelectorAll('[data-flex-pick-angle]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            selectedAngle = Number(btn.getAttribute('data-flex-pick-angle'));
            galleryMode = 'single';
            isZoomed = false;
            renderQuickViewContent();
          });
        });

        // Bind Prev / Next buttons & interactive zoom pan
        const prevBtn = document.getElementById('gallery-prev');
        const nextBtn = document.getElementById('gallery-next');
        if (prevBtn && activeGalleryPrev) prevBtn.addEventListener('click', activeGalleryPrev);
        if (nextBtn && activeGalleryNext) nextBtn.addEventListener('click', activeGalleryNext);

        const stage = document.getElementById('gallery-stage');
        const viewport = document.getElementById('gallery-viewport');
        const stageImg = document.getElementById('gallery-stage-img');
        if (stage && viewport && stageImg) {
          let touchStartX = null;

          viewport.addEventListener('click', function (ev) {
            isZoomed = !isZoomed;
            stage.setAttribute('data-zoomed', isZoomed ? 'true' : 'false');
            const hint = stage.querySelector('.gallery-zoom-hint');
            if (hint) hint.textContent = isZoomed ? 'Click to reset' : 'Click to inspect';
            if (isZoomed) {
              const rect = viewport.getBoundingClientRect();
              const px = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100));
              const py = Math.max(0, Math.min(100, ((ev.clientY - rect.top) / rect.height) * 100));
              stageImg.style.setProperty('--angle-origin', px.toFixed(1) + '% ' + py.toFixed(1) + '%');
            } else {
              stageImg.style.setProperty('--angle-origin', currentAngle.origin || '50% 50%');
            }
          });

          viewport.addEventListener('mousemove', function (ev) {
            if (!isZoomed) return;
            const rect = viewport.getBoundingClientRect();
            const px = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100));
            const py = Math.max(0, Math.min(100, ((ev.clientY - rect.top) / rect.height) * 100));
            stageImg.style.setProperty('--angle-origin', px.toFixed(1) + '% ' + py.toFixed(1) + '%');
          });

          viewport.addEventListener('mouseleave', function () {
            if (!isZoomed) return;
            isZoomed = false;
            stage.setAttribute('data-zoomed', 'false');
            stageImg.style.setProperty('--angle-origin', currentAngle.origin || '50% 50%');
            const hint = stage.querySelector('.gallery-zoom-hint');
            if (hint) hint.textContent = 'Click to inspect';
          });

          viewport.addEventListener('touchstart', function (ev) {
            if (ev.touches && ev.touches.length === 1) {
              touchStartX = ev.touches[0].clientX;
            }
          }, { passive: true });

          viewport.addEventListener('touchend', function (ev) {
            if (touchStartX === null || !ev.changedTouches || !ev.changedTouches.length) return;
            const dx = ev.changedTouches[0].clientX - touchStartX;
            touchStartX = null;
            if (Math.abs(dx) > 40) {
              if (dx < 0 && activeGalleryNext) activeGalleryNext();
              else if (dx > 0 && activeGalleryPrev) activeGalleryPrev();
            }
          }, { passive: true });
        }
      }

      dom.quickViewBody.querySelectorAll('[data-qv-swatch]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedFinish = Number(btn.getAttribute('data-qv-swatch'));
          isZoomed = false;
          selectFinish(productId, selectedFinish);
          if (galleryMode === '3d') {
            update3DLiveDetails();
          } else {
            renderQuickViewContent();
          }
        });
      });

      const modelSelect = document.getElementById('qv-model-select');
      if (modelSelect) {
        modelSelect.addEventListener('change', function () {
          selectedModel = modelSelect.value;
          state.defaultModel = selectedModel;
          if (galleryMode === '3d') {
            update3DLiveDetails();
          } else {
            renderQuickViewContent();
          }
        });
      }

      const addBtn = document.getElementById('qv-add-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          addToCart(productId, selectedFinish, selectedModel, null, true);
          closeOverlay(dom.quickViewModal);
          openDrawer(dom.cartDrawer, dom.cartClose);
        });
      }
    }

    renderQuickViewContent();
    openDrawer(dom.quickViewModal, dom.quickViewClose);
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State & Active Nav Section Tracking
     ------------------------------------------------------------------------ */
  function initHeaderAndNavTracking() {
    const header = document.querySelector('.site-header');
    if (header) {
      const syncScrolled = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      };
      syncScrolled();
      window.addEventListener('scroll', syncScrolled, { passive: true });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link[href^="#"]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sections = navLinks
      .map(function (link) {
        const id = link.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        return el ? { id: id, el: el, link: link } : null;
      })
      .filter(Boolean);

    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.id;
        sections.forEach(function (item) {
          item.link.setAttribute('aria-current', item.id === activeId ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });

    sections.forEach(function (item) { navObserver.observe(item.el); });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function observeReveals() {
    const els = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!els.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    }

    els.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Event Delegation & Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Global click delegation for dynamic product/collection/cart buttons
    document.addEventListener('click', function (e) {
      const target = e.target;

      // Flagship card or footer link jump to focused Shop spotlight
      const caseJump = target.closest('[data-case-jump]');
      if (caseJump) {
        if (caseJump.tagName === 'A') e.preventDefault();
        const caseId = caseJump.getAttribute('data-case-jump');
        state.activeCase = caseId;
        syncFiltersToUrl();
        renderFilterControls();
        renderProducts();
        const shopEl = document.getElementById('shop');
        if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      // Swatch click
      const swatchBtn = target.closest('[data-swatch-product]');
      if (swatchBtn) {
        const pid = swatchBtn.getAttribute('data-swatch-product');
        const idx = Number(swatchBtn.getAttribute('data-swatch-index'));
        selectFinish(pid, idx);
        return;
      }

      // Quick view (with optional initial 3D angle preset)
      const qvTrigger = target.closest('[data-quickview]');
      if (qvTrigger) {
        openQuickView(
          qvTrigger.getAttribute('data-quickview'),
          qvTrigger.getAttribute('data-quickview-preset') || 'default'
        );
        return;
      }

      // Add to Cart
      const addTrigger = target.closest('[data-add-to-cart]');
      if (addTrigger) {
        addToCart(addTrigger.getAttribute('data-add-to-cart'), null, null, addTrigger);
        return;
      }

      // Cart qty & remove
      const incBtn = target.closest('[data-qty-inc]');
      if (incBtn) {
        updateCartQty(incBtn.getAttribute('data-qty-inc'), 1);
        return;
      }
      const decBtn = target.closest('[data-qty-dec]');
      if (decBtn) {
        updateCartQty(decBtn.getAttribute('data-qty-dec'), -1);
        return;
      }
      const remBtn = target.closest('[data-remove-item]');
      if (remBtn) {
        removeCartItem(remBtn.getAttribute('data-remove-item'));
        return;
      }
    });

    // Flagship focus tabs
    if (dom.filterTabs) {
      dom.filterTabs.addEventListener('click', function (e) {
        const tab = e.target.closest('[data-filter-case]');
        if (!tab) return;
        state.activeCase = tab.getAttribute('data-filter-case');
        syncFiltersToUrl();
        renderFilterControls();
        renderProducts();
      });
    }

    // iPhone model selector (device pills + toolbar + header + mobile nav synced)
    function handleModelChange(val) {
      state.model = val;
      if (val !== 'all') state.defaultModel = val;
      syncFiltersToUrl();
      renderFilterControls();
      renderProducts();
    }

    if (dom.devicePills) {
      dom.devicePills.addEventListener('click', function (e) {
        const pill = e.target.closest('[data-device-pill]');
        if (!pill) return;
        handleModelChange(pill.getAttribute('data-device-pill'));
      });
    }

    if (dom.catalogClearBtn) {
      dom.catalogClearBtn.addEventListener('click', function () {
        state.activeCase = 'all';
        state.model = 'all';
        state.sort = 'featured';
        syncFiltersToUrl();
        renderFilterControls();
        renderProducts();
      });
    }

    if (dom.modelFilter) {
      dom.modelFilter.addEventListener('change', function () {
        handleModelChange(dom.modelFilter.value);
      });
    }

    if (dom.headerModelSelect) {
      dom.headerModelSelect.addEventListener('change', function () {
        handleModelChange(dom.headerModelSelect.value);
        const shopEl = document.getElementById('shop');
        if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    if (dom.mobileModelSelect) {
      dom.mobileModelSelect.addEventListener('change', function () {
        handleModelChange(dom.mobileModelSelect.value);
        closeOverlay(dom.mobileNav);
        const shopEl = document.getElementById('shop');
        if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Sort select
    if (dom.sortSelect) {
      dom.sortSelect.addEventListener('change', function () {
        state.sort = dom.sortSelect.value;
        syncFiltersToUrl();
        renderProducts();
      });
    }

    // Cart Drawer open/close
    if (dom.cartTrigger) {
      dom.cartTrigger.addEventListener('click', function () {
        openDrawer(dom.cartDrawer, dom.cartClose);
      });
    }
    if (dom.cartClose) {
      dom.cartClose.addEventListener('click', function () { closeOverlay(dom.cartDrawer); });
    }
    if (dom.cartBackdrop) {
      dom.cartBackdrop.addEventListener('click', function () { closeOverlay(dom.cartDrawer); });
    }

    // Toast "View Bag" button
    if (dom.toastAction) {
      dom.toastAction.addEventListener('click', function () {
        dom.toast.setAttribute('data-visible', 'false');
        openDrawer(dom.cartDrawer, dom.cartClose);
      });
    }

    // Promo code
    if (dom.promoForm) {
      dom.promoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const code = (dom.promoInput.value || '').trim().toUpperCase();
        if (!code) {
          dom.promoFeedback.textContent = 'Enter a promo code such as MYCASE10.';
          dom.promoFeedback.setAttribute('data-type', 'error');
          return;
        }
        const match = DATA.PROMO_CODES[code];
        if (match) {
          state.promo = { code: code, percent: match.percent, label: match.label };
          dom.promoFeedback.textContent = 'Applied ' + code + ' (' + match.label + ').';
          dom.promoFeedback.setAttribute('data-type', 'success');
          renderCart();
        } else {
          dom.promoFeedback.textContent = 'Code "' + code + '" was not recognized. Try MYCASE10 for 10% off.';
          dom.promoFeedback.setAttribute('data-type', 'error');
        }
      });
    }

    // Simulated Checkout
    if (dom.checkoutBtn) {
      dom.checkoutBtn.addEventListener('click', function () {
        if (state.cart.length === 0) return;
        const totals = getCartTotals();
        const orderNum = 'MC-' + Math.floor(100000 + Math.random() * 900000);
        if (dom.checkoutOrderNumber) dom.checkoutOrderNumber.textContent = orderNum;
        if (dom.checkoutSummaryText) {
          dom.checkoutSummaryText.textContent =
            totals.count + (totals.count === 1 ? ' case' : ' cases') +
            ' confirmed for ' + formatCurrency(totals.total) +
            '. Dispatching from our Portland studio within 24 hours.';
        }
        state.cart = [];
        state.promo = null;
        if (dom.promoInput) dom.promoInput.value = '';
        if (dom.promoFeedback) dom.promoFeedback.textContent = '';
        saveCart();
        renderCart();
        closeOverlay(dom.cartDrawer);
        openDrawer(dom.checkoutModal, dom.checkoutDoneBtn);
      });
    }

    // Quick View & Checkout close
    if (dom.quickViewClose) {
      dom.quickViewClose.addEventListener('click', function () { closeOverlay(dom.quickViewModal); });
    }
    if (dom.quickViewBackdrop) {
      dom.quickViewBackdrop.addEventListener('click', function () { closeOverlay(dom.quickViewModal); });
    }
    if (dom.checkoutClose) {
      dom.checkoutClose.addEventListener('click', function () { closeOverlay(dom.checkoutModal); });
    }
    if (dom.checkoutBackdrop) {
      dom.checkoutBackdrop.addEventListener('click', function () { closeOverlay(dom.checkoutModal); });
    }
    if (dom.checkoutDoneBtn) {
      dom.checkoutDoneBtn.addEventListener('click', function () { closeOverlay(dom.checkoutModal); });
    }

    // Mobile Navigation
    if (dom.menuTrigger) {
      dom.menuTrigger.addEventListener('click', function () {
        openDrawer(dom.mobileNav, dom.mobileNavClose);
      });
    }
    if (dom.mobileNavClose) {
      dom.mobileNavClose.addEventListener('click', function () { closeOverlay(dom.mobileNav); });
    }
    if (dom.mobileNavBackdrop) {
      dom.mobileNavBackdrop.addEventListener('click', function () { closeOverlay(dom.mobileNav); });
    }
    if (dom.mobileNav) {
      dom.mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () { closeOverlay(dom.mobileNav); });
      });
    }

    // Global keyboard controls (Escape closes overlays, Left/Right steps gallery angles)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeOverlay(dom.quickViewModal);
        closeOverlay(dom.checkoutModal);
        closeOverlay(dom.cartDrawer);
        closeOverlay(dom.mobileNav);
        return;
      }
      if (dom.quickViewModal && dom.quickViewModal.getAttribute('data-open') === 'true') {
        if (e.key === 'ArrowRight' && activeGalleryNext) {
          e.preventDefault();
          activeGalleryNext();
        } else if (e.key === 'ArrowLeft' && activeGalleryPrev) {
          e.preventDefault();
          activeGalleryPrev();
        }
      }
    });

    // Contact Form Validation
    if (dom.contactForm) {
      dom.contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const nameField = document.getElementById('contact-name');
        const emailField = document.getElementById('contact-email');
        const msgField = document.getElementById('contact-message');

        const checks = [
          { el: nameField, valid: nameField.value.trim().length >= 2 },
          { el: emailField, valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim()) },
          { el: msgField, valid: msgField.value.trim().length >= 8 }
        ];

        let firstInvalid = null;
        checks.forEach(function (item) {
          const wrap = item.el.closest('.field');
          if (wrap) wrap.setAttribute('data-invalid', item.valid ? 'false' : 'true');
          if (!item.valid && !firstInvalid) firstInvalid = item.el;
        });

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        dom.contactStatus.textContent = 'Message received. Our Portland support desk replies within one business day.';
        dom.contactStatus.setAttribute('data-state', 'success');
        dom.contactForm.reset();
      });
    }

    // Newsletter Validation
    if (dom.newsletterForm) {
      dom.newsletterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const val = (dom.newsletterInput.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          dom.newsletterNote.textContent = 'Please enter a valid email address (for example, alex@domain.com).';
          dom.newsletterInput.focus();
          return;
        }
        dom.newsletterNote.textContent = 'Subscribed. Use code MYCASE10 at checkout for 10% off your first case.';
        dom.newsletterForm.reset();
      });
    }
  }

  // Boot
  readFiltersFromUrl();
  renderCollections();
  renderSpecMatrix();
  renderFilterControls();
  renderProducts();
  renderReviews();
  renderCart();
  bindEvents();
  initHeaderAndNavTracking();
  observeReveals();
})();
