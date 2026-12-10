/* ============================================
   AMAXIS — MAIN JS
   - Render catálogo + home
   - Quick view / Ficha de producto (modal)
   - Carrito, favoritos, búsqueda, checkout
   - Integración con fuente única PRODUCTS
============================================ */
(function () {
  "use strict";

  const K = window.AMAXIS = window.AMAXIS || {};
  const Cart = K.Cart;
  const Favorites = K.Favorites;
  const Filters = K.Filters;
  const PRODUCTS = window.PRODUCTS || [];
  const fmt = K.formatPrice;
  const esc = K.escapeHtml;
  const CONFIG = window.STORE_CONFIG || {};

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function toast(message, type) {
    const wrap = qs("#toast-wrap");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "toast " + (type || "");
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => { el.remove(); }, 3100);
  }
  K.toast = toast;

  function debounce(fn, ms) {
    let t; return function () { clearTimeout(t); const a = arguments, c = this; t = setTimeout(() => fn.apply(c,a), ms); };
  }

  function getProduct(id) { return PRODUCTS.find(p => p.id === id) || null; }

  function productInStock(p) { return Number(p && p.stock) > 0; }
  function needsSizeSelection(p) {
    return Array.isArray(p.sizes) && p.sizes.length > 0 && !(p.sizes.length === 1 && p.sizes[0] === "ÚNICA");
  }
  function normalizeColor(color) {
    if (!color) return "Único";
    if (typeof color === "string") return color;
    return color.name || "Único";
  }

  /* ---------- Header ---------- */
  function initHeader() {
    const header = qs("#site-header");
    if (!header) return;
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Logos ---------- */
  function initLogos() {
    qsa('.brand-logo').forEach(img => {
      const brand = img.closest('.brand');
      const show = () => { img.classList.add('is-loaded'); if (brand) brand.classList.add('has-logo'); };
      const hide = () => { img.classList.remove('is-loaded'); if (brand) brand.classList.remove('has-logo'); img.style.display = 'none'; };
      if (img.complete && img.naturalWidth > 0) { show(); return; }
      if (img.complete && img.naturalWidth === 0) { hide(); return; }
      img.addEventListener('load', show);
      img.addEventListener('error', hide);
    });
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    const btn = qs("#btn-menu");
    const nav = qs("#main-nav");
    const close = qs("#nav-close");
    if (!btn || !nav) return;
    function open() { nav.classList.add("open"); btn.classList.add("active"); btn.setAttribute("aria-expanded","true"); document.body.classList.add("no-scroll"); }
    function closeMenu() { nav.classList.remove("open"); btn.classList.remove("active"); btn.setAttribute("aria-expanded","false"); if (!anyPanelOpen()) document.body.classList.remove("no-scroll"); }
    btn.addEventListener("click", () => nav.classList.contains("open") ? closeMenu() : open());
    if (close) close.addEventListener("click", closeMenu);
    qsa(".nav-link", nav).forEach(a => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
    let lastW = window.innerWidth;
    window.addEventListener("resize", () => { const w = window.innerWidth; if (w > 980 && lastW <= 980) closeMenu(); lastW = w; });
    K.closeMenu = closeMenu;
  }

  /* ---------- Panels / overlay ---------- */
  function anyPanelOpen() { return !!document.querySelector(".cart-panel.open, .search-panel.open, .info-modal.open, #main-nav.open"); }
  function openOverlay() { const ov = qs("#overlay"); if (ov) ov.classList.add("open"); document.body.classList.add("no-scroll"); }
  function closeOverlay() { const ov = qs("#overlay"); if (ov) ov.classList.remove("open"); if (!anyPanelOpen()) document.body.classList.remove("no-scroll"); }
  function closeAllPanels() {
    qsa(".cart-panel.open").forEach(p => { p.classList.remove("open"); p.setAttribute("aria-hidden","true"); });
    const sp = qs("#search-panel"); if (sp) { sp.classList.remove("open"); sp.setAttribute("aria-hidden","true"); }
    closeInfoModal(); closeQuickView(); closeOverlay();
  }
  K.closeAllPanels = closeAllPanels;
  function openPanel(panel) { closeAllPanels(); if (!panel) return; panel.classList.add("open"); panel.setAttribute("aria-hidden","false"); openOverlay(); }
  function closePanel(panel) { if (!panel) return; panel.classList.remove("open"); panel.setAttribute("aria-hidden","true"); if (!anyPanelOpen()) closeOverlay(); }

  function initPanels() {
    const cartPanel = qs("#cart-panel");
    const favPanel = qs("#favorites-panel");
    const overlay = qs("#overlay");
    const btnCart = qs("#btn-cart");
    const btnCartClose = qs("#btn-cart-close");
    const btnFav = qs("#btn-favorites");
    const btnFavClose = qs("#btn-fav-close");
    const btnContinue = qs("#btn-continue-shopping");

    if (btnCart) btnCart.addEventListener("click", () => cartPanel.classList.contains("open") ? (closePanel(cartPanel), closeOverlay()) : openPanel(cartPanel));
    if (btnCartClose) btnCartClose.addEventListener("click", () => { closePanel(cartPanel); closeOverlay(); });
    if (btnFav) btnFav.addEventListener("click", () => favPanel.classList.contains("open") ? (closePanel(favPanel), closeOverlay()) : openPanel(favPanel));
    if (btnFavClose) btnFavClose.addEventListener("click", () => { closePanel(favPanel); closeOverlay(); });
    if (btnContinue) btnContinue.addEventListener("click", closeAllPanels);
    if (overlay) overlay.addEventListener("click", () => { closeAllPanels(); if (K.closeMenu) K.closeMenu(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeAllPanels(); if (K.closeMenu) K.closeMenu(); } });
  }
  /* ---------- Search panel ---------- */
  function initSearch() {
    const panel = qs("#search-panel");
    const btnOpen = qs("#btn-search");
    const btnClose = qs("#btn-search-close");
    const input = qs("#search-input");
    const clearBtn = qs("#search-clear-btn");
    const results = qs("#search-results");
    if (!panel) return;

    function open() {
      closeAllPanels();
      panel.classList.add("open");
      panel.setAttribute("aria-hidden","false");
      openOverlay();
      setTimeout(() => input && input.focus(), 120);
      renderSearchResults(input ? input.value : "");
    }
    function close() {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden","true");
      if (!anyPanelOpen()) closeOverlay();
    }

    if (btnOpen) btnOpen.addEventListener("click", () => panel.classList.contains("open") ? close() : open());
    if (btnClose) btnClose.addEventListener("click", close);
    if (clearBtn) clearBtn.addEventListener("click", () => { if (input) { input.value = ""; input.focus(); } renderSearchResults(""); });

    function renderSearchResults(query) {
      const q = (query || "").trim().toLowerCase();
      if (!q) {
        results.innerHTML = '<p class="search-empty">Escribe para buscar por nombre, categoría o descripción.</p>';
        return;
      }
      const matches = PRODUCTS.filter(p => {
        const hay = (p.name + " " + p.category + " " + (p.description || "") + " " + (p.gender || "") + " " + (p.drop || "") + " " + ((p.colors||[]).map(c=>c.name).join(" "))).toLowerCase();
        return hay.includes(q);
      }).slice(0, 8);

      if (matches.length === 0) {
        results.innerHTML = '<p class="search-empty">No se han encontrado resultados para "<strong>' + esc(query) + '</strong>".</p>';
        return;
      }
      results.innerHTML = matches.map(p => `
        <a class="search-result-item" href="#catalogo" data-search-product="${esc(p.id)}">
          <img class="search-result-thumb" src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.visibility='hidden'">
          <div>
            <p class="search-result-name">${esc(p.name)}</p>
            <p class="search-result-meta">${esc(p.category)} · ${esc(p.gender || '')}</p>
          </div>
          <span class="search-result-price">${fmt(p.price)}</span>
        </a>
      `).join("") + `<button class="search-see-all" id="search-see-all">Ver todos los resultados en el catálogo</button>`;

      const seeAll = results.querySelector("#search-see-all");
      if (seeAll) seeAll.addEventListener("click", () => {
        close();
        Filters.setQuery(query);
        Filters.scrollToCatalog();
      });
    }

    const onInput = debounce((e) => renderSearchResults(e.target.value), 160);
    if (input) {
      input.addEventListener("input", onInput);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
        if (e.key === "Enter") {
          e.preventDefault();
          const q = input.value.trim();
          if (q) { close(); Filters.setQuery(q); Filters.scrollToCatalog(); }
        }
      });
    }

    results.addEventListener("click", (e) => {
      const item = e.target.closest("[data-search-product]");
      if (!item) return;
      e.preventDefault();
      const id = item.getAttribute("data-search-product");
      close();
      openProductModal(id);
    });
  }

  /* ---------- Catalog + Product cards ---------- */
  function buildCard(p, opts) {
    const compact = opts && opts.compact;
    const hasSecondary = !!p.hoverImage;
    const badge = p.badge ? `<span class="p-badge p-badge--${p.badge.toLowerCase()}">${esc(p.badge)}</span>` : "";
    const oos = !productInStock(p) ? `<span class="p-badge p-badge--oos">AGOTADO</span>` : (p.stock > 0 && p.stock <= 5 ? `<span class="p-badge p-badge--low">ÚLTIMAS</span>` : "");
    const oldPrice = p.oldPrice ? `<span class="product-price-old">${fmt(p.oldPrice)}</span>` : "";
    const sizes = (p.sizes || []).slice(0, 5).map(s => `<button class="size-btn" data-size-btn="${esc(s)}" aria-label="Talla ${esc(s)}">${esc(s)}</button>`).join("");
    const colorDots = (p.colors || []).slice(0,3).map(c => `<span class="product-color-dot" style="background:${esc(c.hex || '#888')}" title="${esc(c.name)}"></span>`).join("");

    return `
      <article class="product-card reveal ${!productInStock(p) ? 'is-oos' : ''}" data-product-id="${esc(p.id)}" data-category="${esc(p.category)}">
        <div class="product-media ${hasSecondary ? 'has-secondary' : ''}" data-open-product="${esc(p.id)}" role="button" tabindex="0" aria-label="Ver ${esc(p.name)}">
          <img class="product-img product-img--primary" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
          ${hasSecondary ? `<img class="product-img product-img--secondary" src="${esc(p.hoverImage)}" alt="${esc(p.name)} vista alternativa" loading="lazy">` : ''}
          <div class="product-badges">${badge}${oos}</div>
          <div class="product-actions">
            <button class="product-action-btn" data-fav-id="${esc(p.id)}" aria-label="Añadir a favoritos" aria-pressed="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.08 7.2 3.12 5.28 4.56 3.9 6.48 3.3 8.4 3.6c1.44.24 2.76.96 3.6 2.04.84-1.08 2.16-1.8 3.6-2.04 1.92-.3 3.84.3 5.28 1.68 2.04 1.92 2.79 4.68 1.32 7.02C19.5 16.65 12 21 12 21z"/></svg>
            </button>
            <button class="product-action-btn" data-quickview="${esc(p.id)}" aria-label="Vista rápida">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
          </div>
          <button class="product-quick-add" data-quick-add="${esc(p.id)}">${productInStock(p) ? 'AÑADIR RÁPIDO' : 'VER PRODUCTO'}</button>
        </div>
        <div class="product-info">
          <div class="product-meta">
            <span class="product-category">${esc(p.drop || p.category)}</span>
            <span class="product-colors">${colorDots}</span>
          </div>
          <h3 class="product-name"><button class="product-name-btn" data-open-product="${esc(p.id)}">${esc(p.name)}</button></h3>
          <div class="product-price-row">
            <span class="product-price">${fmt(p.price)}</span>
            ${oldPrice}
          </div>
          ${!compact ? `<div class="product-sizes" aria-label="Seleccionar talla">${sizes}</div>` : ''}
        </div>
      </article>`;
  }

  function wireProductImages(scope) {
    const root = scope || document;
    qsa('.product-media', root).forEach(media => {
      const primary = qs('.product-img--primary', media);
      const secondary = qs('.product-img--secondary', media);
      if (!primary) return;
      const hideUnavailableImage = () => {
        media.style.display = 'none';
        media.classList.remove('has-secondary');
      };
      if (primary) {
        if (primary.complete && primary.naturalWidth === 0) hideUnavailableImage();
        else primary.addEventListener('error', hideUnavailableImage);
      }
      if (secondary) {
        const hide2 = () => { secondary.style.display = 'none'; media.classList.remove('has-secondary'); };
        secondary.addEventListener('error', hide2);
        if (secondary.complete && secondary.naturalWidth === 0) hide2();
      }
    });
  }

  function renderCatalog() {
    const grid = qs('#catalog-grid');
    if (!grid) return;
    const list = Filters.getCatalogFiltered();
    const count = qs('#catalog-results-count');
    if (count) count.textContent = list.length + (list.length === 1 ? ' producto' : ' productos');

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="no-results">
          <p class="no-results-title">SIN RESULTADOS</p>
          <p>No hay productos que coincidan con tu búsqueda o filtros. Prueba a limpiar filtros o buscar otra cosa.</p>
          <div style="margin-top:18px"><button class="btn-outline" id="reset-catalog-filters"><span>LIMPIAR FILTROS</span></button></div>
        </div>`;
      const r = qs('#reset-catalog-filters');
      if (r) r.addEventListener('click', () => { Filters.state.gender = null; Filters.state.saleOnly = false; Filters.clearAll(); });
      return;
    }
    grid.innerHTML = list.map(p => buildCard(p)).join('');
    wireProductImages(grid);
    Favorites.syncButtons();
    observeReveals(grid);
  }
  K.renderCatalog = renderCatalog;

  function renderProducts() {
    const grid = qs('#product-grid');
    if (!grid) return;
    const list = Filters.getHomeFiltered();
    if (list.length === 0) {
      grid.innerHTML = `<div class="no-results"><p class="no-results-title">SIN RESULTADOS</p><p>No hay productos en esta selección.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(p => buildCard(p, { compact: true })).join('');
    wireProductImages(grid);
    Favorites.syncButtons();
    observeReveals(grid);
  }
  K.renderProducts = renderProducts;

  function renderBestSellers() {
    const grid = qs('#bestseller-grid');
    if (!grid) return;
    const list = PRODUCTS.filter(p => p.bestSeller).slice(0, 4);
    grid.innerHTML = list.map(p => buildCard(p, { compact: true })).join('');
    wireProductImages(grid);
    Favorites.syncButtons();
    observeReveals(grid);
  }

  function renderDropSections() {
    const map = [
      { id: '#grid-drop-anima', drop: 'Drop Anima' },
      { id: '#grid-drop-ascend', drop: 'Drop 02 · Ascend' },
      { id: '#grid-drop-monarch', drop: 'Drop 03 · Monarch' }
    ];
    map.forEach(cfg => {
      const grid = qs(cfg.id);
      if (!grid) return;
      const list = PRODUCTS.filter(p => p.drop === cfg.drop);
      grid.innerHTML = list.map(p => buildCard(p)).join('');
      wireProductImages(grid);
      observeReveals(grid);
    });
    Favorites.syncButtons();
  }
  /* ---------- Product Detail / Quick View Modal ---------- */
  function getSelectedSize(container) {
    const el = container ? qs('.size-btn.selected', container) : null;
    return el ? el.getAttribute('data-size-btn') : null;
  }
  function getSelectedColor(container) {
    const el = container ? qs('.color-swatch.selected', container) : null;
    return el ? el.getAttribute('data-color') : null;
  }

  function getGalleryForProduct(p, colorName) {
    if (colorName && p.galleryByColor && Array.isArray(p.galleryByColor[colorName]) && p.galleryByColor[colorName].length) {
      return p.galleryByColor[colorName].slice();
    }
    if (Array.isArray(p.gallery) && p.gallery.length) return p.gallery.slice();
    return [p.image, p.hoverImage].filter(Boolean);
  }

  function openProductModal(productId) {
    const p = getProduct(productId);
    if (!p) return;
    const modal = qs('#quickview-modal');
    const body = qs('#quickview-body');
    const title = qs('#quickview-title');
    if (!modal || !body) return;

    title.textContent = 'Ficha de producto';
    const inStock = productInStock(p);
    const stockLabel = !inStock ? '<span class="stock-pill out">Agotado</span>' : (p.stock <= 5 ? `<span class="stock-pill low">Últimas ${p.stock} unidades</span>` : `<span class="stock-pill ok">Disponible</span>`);
    const oldPrice = p.oldPrice ? `<span class="product-price-old">${fmt(p.oldPrice)}</span>` : '';
    const sizes = (p.sizes || []).map(s => `<button type="button" class="size-btn" data-size-btn="${esc(s)}">${esc(s)}</button>`).join('');
    const initialColor = (p.colors && p.colors[0] && p.colors[0].name) || null;
    const colors = (p.colors || []).map((c, i) => `
      <button type="button" class="color-swatch ${i===0?'selected':''}" data-color="${esc(c.name)}" aria-label="Color ${esc(c.name)}" aria-pressed="${i===0?'true':'false'}" title="${esc(c.name)}">
        <span class="color-swatch-dot" style="background:${esc(c.hex || '#888')}"></span>
        <span class="color-swatch-name">${esc(c.name)}</span>
      </button>`).join('');
    const gallery = getGalleryForProduct(p, initialColor);
    const mainImg = gallery[0] || p.image;

    body.innerHTML = `
      <div class="product-modal-grid" data-modal-product="${esc(p.id)}">
        <div class="product-modal-media">
          <div class="product-modal-main">
            <button type="button" class="gallery-nav prev" id="pm-prev" aria-label="Imagen anterior">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <img src="${esc(mainImg)}" alt="${esc(p.name)}" id="pm-main-img" onerror="this.style.display='none'">
            <button type="button" class="gallery-nav next" id="pm-next" aria-label="Imagen siguiente">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 6 15 12 9 18"/></svg>
            </button>
            <div class="gallery-counter" id="pm-counter">1 / ${gallery.length}</div>
          </div>
          <div class="product-modal-thumbs" id="pm-thumbs">
            ${gallery.map((img, i) => `
              <button type="button" class="pm-thumb ${i===0?'active':''}" data-thumb-index="${i}" data-thumb-src="${esc(img)}" aria-label="Ver imagen ${i+1}">
                <img src="${esc(img)}" alt="${esc(p.name)} ${i+1}" onerror="this.parentElement.style.display='none'">
              </button>`).join('')}
          </div>
        </div>
        <div class="product-modal-info">
          <p class="quickview-cat">${esc(p.drop ? p.drop + ' · ' : '')}${esc(p.category)}${p.gender ? ' · ' + esc(p.gender) : ''}</p>
          <h3 class="quickview-name">${esc(p.name)}</h3>
          <div class="product-modal-price-row">
            <p class="quickview-price">${fmt(p.price)} ${oldPrice}</p>
            ${stockLabel}
          </div>
          <p class="quickview-desc">${esc(p.description || '')}</p>

          ${colors ? `
          <div class="pm-block">
            <p class="quickview-label">Color <span class="pm-selected-value" id="pm-color-value">${esc(initialColor || '')}</span></p>
            <div class="color-swatches" id="pm-colors">${colors}</div>
          </div>` : ''}

          <div class="pm-block">
            <p class="quickview-label">Talla ${needsSizeSelection(p) ? '<span class="pm-required">*</span>' : ''} <span class="pm-selected-value" id="pm-size-value"></span></p>
            <div class="quickview-sizes" id="pm-sizes">${sizes}</div>
            ${needsSizeSelection(p) ? '<p class="pm-help" id="pm-size-help">Selecciona una talla para continuar.</p>' : ''}
          </div>

          <div class="pm-block">
            <p class="quickview-label">Cantidad</p>
            <div class="qty-control qty-control--lg">
              <button type="button" class="qty-btn" id="pm-qty-dec" aria-label="Reducir cantidad">−</button>
              <input type="number" class="qty-input" id="pm-qty-input" value="1" min="1" max="${Math.max(1, Number(p.stock)||1)}" inputmode="numeric" aria-label="Cantidad">
              <button type="button" class="qty-btn" id="pm-qty-inc" aria-label="Aumentar cantidad">+</button>
            </div>
            <p class="pm-help">${inStock ? `Stock disponible: ${p.stock} unidades.` : 'Este producto está agotado actualmente.'}</p>
          </div>

          <div class="quickview-actions product-modal-actions">
            <button class="btn-primary" id="pm-add-cart" ${!inStock ? 'disabled' : ''}><span>${inStock ? 'AÑADIR A LA CESTA' : 'AGOTADO'}</span></button>
            <button class="btn-outline" id="pm-buy-now" ${!inStock ? 'disabled' : ''}><span>COMPRAR AHORA</span></button>
            <button class="btn-outline pm-fav-btn" id="pm-fav-btn" data-fav-id="${esc(p.id)}" aria-label="Añadir a favoritos">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.08 7.2 3.12 5.28 4.56 3.9 6.48 3.3 8.4 3.6c1.44.24 2.76.96 3.6 2.04.84-1.08 2.16-1.8 3.6-2.04 1.92-.3 3.84.3 5.28 1.68 2.04 1.92 2.79 4.68 1.32 7.02C19.5 16.65 12 21 12 21z"/></svg>
              <span>FAVORITO</span>
            </button>
          </div>
          <p class="quickview-note">Envío gratuito a partir de ${fmt(CONFIG.freeShippingFrom || 120)}. Devoluciones en 30 días. Selección de talla obligatoria cuando aplique.</p>
        </div>
      </div>`;

    // Preselect single size
    if (Array.isArray(p.sizes) && p.sizes.length === 1) {
      const only = body.querySelector('.size-btn');
      if (only) { only.classList.add('selected'); const v = qs('#pm-size-value'); if (v) v.textContent = only.getAttribute('data-size-btn'); }
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('no-scroll');
    Favorites.syncButtons();
    wireModal(p, gallery);
  }

  function wireModal(product, initialGallery) {
    const body = qs('#quickview-body');
    if (!body) return;
    let gallery = Array.isArray(initialGallery) && initialGallery.length ? initialGallery.slice() : getGalleryForProduct(product, null);
    let currentIndex = 0;

    function renderGallery() {
      const thumbs = qs('#pm-thumbs', body);
      if (thumbs) {
        thumbs.innerHTML = gallery.map((img, i) => `
          <button type="button" class="pm-thumb ${i===currentIndex?'active':''}" data-thumb-index="${i}" data-thumb-src="${esc(img)}" aria-label="Ver imagen ${i+1}">
            <img src="${esc(img)}" alt="${esc(product.name)} ${i+1}" onerror="this.parentElement.style.display='none'">
          </button>`).join('');
        qsa('.pm-thumb', thumbs).forEach(btn => btn.addEventListener('click', () => {
          currentIndex = parseInt(btn.getAttribute('data-thumb-index'), 10) || 0;
          updateMain();
        }));
      }
      updateMain();
    }

    function updateMain() {
      if (!gallery.length) return;
      if (currentIndex < 0) currentIndex = gallery.length - 1;
      if (currentIndex >= gallery.length) currentIndex = 0;
      const src = gallery[currentIndex];
      const main = qs('#pm-main-img', body);
      if (main && src) {
        main.src = src;
        main.style.display = '';
      }
      qsa('.pm-thumb', body).forEach((b, idx) => b.classList.toggle('active', idx === currentIndex));
      const counter = qs('#pm-counter', body);
      if (counter) counter.textContent = (currentIndex + 1) + ' / ' + gallery.length;
    }

    function go(delta) { currentIndex += delta; updateMain(); }

    // arrows
    const prev = qs('#pm-prev', body);
    const next = qs('#pm-next', body);
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));

    // initial
    renderGallery();

    // sizes
    qsa('#pm-sizes .size-btn', body).forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('#pm-sizes .size-btn', body).forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const v = qs('#pm-size-value', body); if (v) v.textContent = btn.getAttribute('data-size-btn');
        const help = qs('#pm-size-help', body); if (help) help.textContent = '';
      });
    });
    // colors
    qsa('.color-swatch', body).forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('.color-swatch', body).forEach(b => { b.classList.remove('selected'); b.setAttribute('aria-pressed','false'); });
        btn.classList.add('selected'); btn.setAttribute('aria-pressed','true');
        const colorName = btn.getAttribute('data-color') || '';
        const v = qs('#pm-color-value', body); if (v) v.textContent = colorName;
        // switch gallery for this color
        gallery = getGalleryForProduct(product, colorName);
        currentIndex = 0;
        renderGallery();
      });
    });
    // qty
    const qtyInput = qs('#pm-qty-input', body);
    const dec = qs('#pm-qty-dec', body);
    const inc = qs('#pm-qty-inc', body);
    const clampQty = () => { if (!qtyInput) return 1; const max = Math.max(1, Number(product.stock)||1); let v = parseInt(qtyInput.value,10); if (Number.isNaN(v) || v < 1) v = 1; if (v > max) v = max; qtyInput.value = String(v); return v; };
    if (dec) dec.addEventListener('click', () => { if(qtyInput){ qtyInput.value = String(Math.max(1,(parseInt(qtyInput.value,10)||1)-1)); clampQty(); } });
    if (inc) inc.addEventListener('click', () => { if(qtyInput){ qtyInput.value = String((parseInt(qtyInput.value,10)||1)+1); clampQty(); } });
    if (qtyInput) qtyInput.addEventListener('input', clampQty);

    function tryAddFromModal(goCheckout) {
      const size = getSelectedSize(body);
      const color = getSelectedColor(body);
      const qty = clampQty();
      if (needsSizeSelection(product) && !size) {
        const help = qs('#pm-size-help', body);
        if (help) { help.textContent = 'Por favor, selecciona una talla antes de añadir a la cesta.'; help.classList.add('error'); }
        toast('Selecciona una talla para continuar.', 'warn');
        return false;
      }
      const res = Cart.add({ productId: product.id, size, color, qty });
      if (res.ok) {
        toast((CONFIG.addedToCartMessage || 'Añadido a la cesta') + ': ' + product.name, 'success');
        closeQuickView();
        if (goCheckout) openCheckoutModal();
        else openPanel(qs('#cart-panel'));
        return true;
      } else if (res.reason === 'out_of_stock') {
        toast('Este producto está agotado.', 'warn');
      } else if (res.reason === 'stock_limit') {
        toast('No hay más stock disponible para este producto.', 'warn');
      }
      return false;
    }

    // add to cart
    const add = qs('#pm-add-cart', body);
    if (add) add.addEventListener('click', () => tryAddFromModal(false));
    const buyNow = qs('#pm-buy-now', body);
    if (buyNow) buyNow.addEventListener('click', () => tryAddFromModal(true));
  }

  function closeQuickView() {
    const modal = qs('#quickview-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    if (!anyPanelOpen()) document.body.classList.remove('no-scroll');
  }
  K.openQuickView = openProductModal;
  K.openProductModal = openProductModal;
  /* ---------- Interactions ---------- */
  function initProductInteractions() {
    document.addEventListener('click', (e) => {
      // size selection (cards)
      const sizeBtn = e.target.closest('[data-size-btn]');
      if (sizeBtn && !e.target.closest('#pm-sizes')) {
        const card = sizeBtn.closest('.product-card');
        if (card) { qsa('.size-btn', card).forEach(b => b.classList.remove('selected')); sizeBtn.classList.add('selected'); }
        return;
      }

      // quick add from card
      const quickAdd = e.target.closest('[data-quick-add]');
      if (quickAdd) {
        e.preventDefault(); e.stopPropagation();
        const id = quickAdd.getAttribute('data-quick-add');
        const product = getProduct(id);
        if (!product) return;
        if (!productInStock(product)) { openProductModal(id); return; }
        const card = quickAdd.closest('.product-card');
        const selected = card ? qs('.size-btn.selected', card) : null;
        if (needsSizeSelection(product) && !selected) {
          toast('Selecciona una talla en la tarjeta o abre la ficha del producto.', 'warn');
          openProductModal(id);
          return;
        }
        const size = selected ? selected.getAttribute('data-size-btn') : (product.sizes ? product.sizes[0] : 'ÚNICA');
        const res = Cart.add({ productId: id, size, color: (product.colors && product.colors[0] && product.colors[0].name) || 'Único', qty: 1 });
        if (res.ok) { toast((CONFIG.addedToCartMessage || 'Añadido a la cesta') + ': ' + product.name, 'success'); openPanel(qs('#cart-panel')); }
        else if (res.reason === 'stock_limit') toast('No hay más stock disponible.', 'warn');
        return;
      }

      // open product modal
      const openBtn = e.target.closest('[data-open-product]');
      if (openBtn && !e.target.closest('[data-fav-id]') && !e.target.closest('[data-quickview]') && !e.target.closest('[data-quick-add]') && !e.target.closest('[data-size-btn]')) {
        const id = openBtn.getAttribute('data-open-product');
        if (id) { e.preventDefault(); openProductModal(id); }
        return;
      }

      // quick view icon
      const qv = e.target.closest('[data-quickview]');
      if (qv) { e.preventDefault(); e.stopPropagation(); openProductModal(qv.getAttribute('data-quickview')); return; }

      // favorite toggle
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        e.preventDefault(); e.stopPropagation();
        const id = favBtn.getAttribute('data-fav-id');
        const res = Favorites.toggle(id);
        if (!res.ok) return;
        toast(res.active ? (CONFIG.addedToFavMessage || 'Guardado en favoritos') : (CONFIG.removedFromFavMessage || 'Eliminado de favoritos'), res.active ? 'success' : '');
        return;
      }

      // cart qty/remove
      const removeLine = e.target.closest('[data-remove-line]');
      if (removeLine) { Cart.remove(removeLine.getAttribute('data-remove-line')); return; }
      const qtyBtn = e.target.closest('[data-qty-delta]');
      if (qtyBtn) { Cart.updateQty(qtyBtn.getAttribute('data-line-id'), parseInt(qtyBtn.getAttribute('data-qty-delta'),10) || 0); return; }

      // fav panel actions
      const favRemove = e.target.closest('[data-fav-remove]');
      if (favRemove) { Favorites.remove(favRemove.getAttribute('data-fav-remove')); toast('Eliminado de favoritos'); return; }
      const favAddCart = e.target.closest('[data-fav-add-cart]');
      if (favAddCart) {
        const id = favAddCart.getAttribute('data-fav-add-cart');
        const product = getProduct(id);
        if (!product) return;
        if (needsSizeSelection(product)) { openProductModal(id); toast('Selecciona talla y color en la ficha del producto.', 'warn'); return; }
        const res = Cart.add({ productId: id, size: (product.sizes && product.sizes[0]) || 'ÚNICA', color: (product.colors && product.colors[0] && product.colors[0].name) || 'Único', qty: 1 });
        if (res.ok) { toast((CONFIG.addedToCartMessage || 'Añadido a la cesta') + ': ' + product.name, 'success'); openPanel(qs('#cart-panel')); }
        return;
      }
    });

    // keyboard open for product media
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const media = e.target.closest('.product-media[data-open-product]');
      if (media && e.target === media) { e.preventDefault(); openProductModal(media.getAttribute('data-open-product')); }
    });
  }
  /* ---------- Info modal ---------- */
  const INFO_CONTENT = {
    contacto: { title: "Contacto", body: `<p>Estamos aquí para ayudarte.</p><h4>Email</h4><p><a href="mailto:hola@amaxis.store" style="color:#fff;text-decoration:underline;text-underline-offset:4px">hola@amaxis.store</a></p><h4>Horario</h4><p>Lunes a viernes, 9:00 – 18:00 (CET).</p><h4>Nota</h4><p>Este es un sitio demo frontend. Conecta este apartado a tu sistema real de atención al cliente cuando lo desees.</p>` },
    envios: { title: "Envíos", body: `<h4>Envío estándar</h4><p>Entrega estimada en 48–72 horas laborables en península.</p><h4>Envío gratuito</h4><p>En pedidos superiores a 120 €.</p><h4>Seguimiento</h4><p>Recibirás un enlace de seguimiento cuando tu pedido sea enviado (funcionalidad pendiente de integrar con backend/logística).</p>` },
    devoluciones: { title: "Política de devoluciones", body: `<p>Dispones de <strong style="color:#fff">30 días</strong> desde la recepción para solicitar una devolución.</p><h4>Condiciones</h4><ul><li>La prenda debe estar sin usar y con etiquetas.</li><li>Debe devolverse en su embalaje original o similar.</li><li>Los artículos en oferta pueden estar sujetos a condiciones específicas.</li></ul><p>Este texto es orientativo para la demo. Adapta la política a tu negocio real.</p>` },
    "guia-tallas": { title: "Guía de tallas", body: `<p>Encuentra tu talla ideal. Si dudas entre dos tallas, te recomendamos elegir la mayor para un fit más relajado.</p><h4>Hombre / Unisex (cm)</h4><ul><li><strong style="color:#fff">S</strong> — Pecho 92-96 / Cintura 76-80</li><li><strong style="color:#fff">M</strong> — Pecho 96-100 / Cintura 80-84</li><li><strong style="color:#fff">L</strong> — Pecho 100-106 / Cintura 84-90</li><li><strong style="color:#fff">XL</strong> — Pecho 106-112 / Cintura 90-96</li></ul><h4>Mujer (cm)</h4><ul><li><strong style="color:#fff">XS</strong> — Pecho 80-84 / Cintura 60-64</li><li><strong style="color:#fff">S</strong> — Pecho 84-88 / Cintura 64-68</li><li><strong style="color:#fff">M</strong> — Pecho 88-94 / Cintura 68-74</li><li><strong style="color:#fff">L</strong> — Pecho 94-100 / Cintura 74-80</li></ul>` },
    faq: { title: "Preguntas frecuentes", body: `<h4>¿Cómo puedo hacer un pedido?</h4><p>Selecciona producto, talla, color y cantidad, añádelo a la cesta y finaliza desde el checkout. El pago real debe conectarse a Stripe u otra pasarela.</p><h4>¿Puedo modificar mi pedido?</h4><p>En una tienda real, podrás gestionar cambios contactando con soporte antes del envío.</p><h4>¿Qué métodos de pago aceptáis?</h4><p>La integración de pagos está preparada para conectarse con Stripe (no hay transacciones simuladas).</p>` },
    privacidad: { title: "Política de privacidad", body: `<p>En AMAXIS respetamos tu privacidad. Este texto es un marcador de posición para la demo.</p><h4>Datos que recopilamos</h4><p>Información de contacto (email) cuando te suscribes al newsletter, y datos de navegación necesarios para el funcionamiento del sitio.</p><h4>Uso de los datos</h4><p>Usamos tus datos para gestionar comunicaciones comerciales (solo si lo autorizas) y mejorar la experiencia de usuario.</p><h4>Tus derechos</h4><p>Puedes ejercer tus derechos de acceso, rectificación y supresión contactando en hola@amaxis.store.</p><p><em>Sustituye este texto por tu política de privacidad real adaptada al RGPD antes de publicar la tienda.</em></p>` },
    terminos: { title: "Términos y condiciones", body: `<p>Este sitio web es una demostración de tienda online (frontend). No se procesan pagos ni pedidos reales.</p><h4>Uso del sitio</h4><p>El contenido, diseño y marca son propiedad de AMAXIS (o del titular que personalice esta plantilla).</p><h4>Precios y productos</h4><p>Los precios y productos mostrados son ejemplos editables. Antes de publicar, revisa la información legal, fiscal y comercial aplicable.</p><p><em>Sustituye este texto por tus términos y condiciones reales antes de lanzar la tienda.</em></p>` },
    cookies: { title: "Política de cookies", body: `<p>Este sitio puede utilizar cookies técnicas necesarias para su funcionamiento (por ejemplo, recordar el carrito mediante localStorage).</p><h4>Cookies propias</h4><p>Usamos almacenamiento local del navegador para guardar tu cesta y favoritos. No se usan con fines publicitarios en esta demo.</p><h4>Cookies de terceros</h4><p>Si integras herramientas externas (analítica, pagos, redes sociales), deberás actualizar esta política y solicitar consentimiento.</p><p><em>Adapta este texto a tu configuración real de cookies antes de publicar.</em></p>` }
  };

  function openInfoModal(key) {
    const modal = qs('#info-modal');
    const title = qs('#info-modal-title');
    const body = qs('#info-modal-body');
    const content = INFO_CONTENT[key];
    if (!modal || !content) return;
    title.textContent = content.title;
    body.innerHTML = content.body;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('no-scroll');
  }
  K.openInfoModal = openInfoModal;
  function closeInfoModal() {
    const modal = qs('#info-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    if (!anyPanelOpen()) document.body.classList.remove('no-scroll');
  }
  function initInfoModal() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.footer-info-link');
      if (link) { e.preventDefault(); openInfoModal(link.getAttribute('data-info')); }
    });
    const closeBtn = qs('#info-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeInfoModal);
    const modal = qs('#info-modal');
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeInfoModal(); });
    const qvClose = qs('#quickview-close');
    if (qvClose) qvClose.addEventListener('click', closeQuickView);
    const qvModal = qs('#quickview-modal');
    if (qvModal) qvModal.addEventListener('click', (e) => { if (e.target === qvModal) closeQuickView(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qvModal && qvModal.classList.contains('open')) closeQuickView();
    });
  }
  /* ---------- Checkout (frontend, Stripe-ready) ---------- */
  function initCheckout() {
    const btn = qs('#btn-checkout');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (Cart.count() === 0) { toast('Tu cesta está vacía.', 'warn'); return; }
      openCheckoutModal();
    });
  }

  function openCheckoutModal() {
    const modal = qs('#info-modal');
    const title = qs('#info-modal-title');
    const body = qs('#info-modal-body');
    if (!modal || !title || !body) return;
    title.textContent = 'Checkout';
    const items = Cart.getItems();
    const subtotal = Cart.subtotal();
    const shipping = Cart.shipping();
    const total = Cart.total();
    const freeFrom = CONFIG.freeShippingFrom || 120;

    body.innerHTML = `
      <div class="checkout-layout">
        <div class="checkout-form-col">
          <p class="checkout-note-top">Completa tus datos de envío. <strong style="color:#fff">Pago real no activo</strong>: integración preparada para Stripe.</p>
          <form id="checkout-form" class="checkout-form" novalidate>
            <div class="form-grid">
              <label class="field"><span>Nombre</span><input type="text" name="name" required autocomplete="given-name" placeholder="Nombre"></label>
              <label class="field"><span>Apellidos</span><input type="text" name="surname" required autocomplete="family-name" placeholder="Apellidos"></label>
            </div>
            <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="email" placeholder="tu@email.com"></label>
            <label class="field"><span>Teléfono</span><input type="tel" name="phone" required autocomplete="tel" placeholder="+34 600 000 000"></label>
            <label class="field"><span>Dirección</span><input type="text" name="address" required autocomplete="street-address" placeholder="Calle, número, piso"></label>
            <div class="form-grid">
              <label class="field"><span>Ciudad</span><input type="text" name="city" required autocomplete="address-level2" placeholder="Ciudad"></label>
              <label class="field"><span>Código postal</span><input type="text" name="zip" required autocomplete="postal-code" placeholder="28001"></label>
            </div>
            <label class="field"><span>País</span><input type="text" name="country" required autocomplete="country-name" placeholder="España"></label>
            <label class="field"><span>Notas (opcional)</span><textarea name="notes" rows="3" placeholder="Instrucciones de entrega"></textarea></label>

            <div class="checkout-payment-box">
              <p class="checkout-payment-title">PAGO</p>
              <p class="checkout-payment-text">Integración de pagos reales preparada para <strong style="color:#fff">Stripe</strong>. Este demo no procesa transacciones ni simula cobros.</p>
              <div class="checkout-payment-placeholder">
                <span>Stripe Payment Element (pendiente de integrar)</span>
              </div>
            </div>

            <p class="checkout-form-feedback" id="checkout-feedback" aria-live="polite"></p>
            <button type="submit" class="btn-primary btn-full"><span>CONFIRMAR DATOS DE PEDIDO</span></button>
          </form>
        </div>
        <div class="checkout-summary-col">
          <h4 class="checkout-summary-title">RESUMEN DEL PEDIDO</h4>
          <div class="checkout-items">
            ${items.map(i => `
              <div class="checkout-item">
                <img class="checkout-item-img" src="${esc(i.image)}" alt="${esc(i.name)}" onerror="this.style.display='none'">
                <div class="checkout-item-info">
                  <p class="checkout-item-name">${esc(i.name)}</p>
                  <p class="checkout-item-meta">Talla: ${esc(i.size)}${i.color && i.color !== 'Único' ? ' · ' + esc(i.color) : ''} · x${i.qty}</p>
                </div>
                <p class="checkout-item-price">${fmt(i.price * i.qty)}</p>
              </div>`).join('')}
          </div>
          <div class="checkout-totals">
            <div class="checkout-total-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
            <div class="checkout-total-row"><span>Envío</span><span>${shipping === 0 ? '<span style="color:#9fd0b0">Gratis</span>' : fmt(shipping)}</span></div>
            <div class="checkout-total-row total"><span>Total</span><span>${fmt(total)}</span></div>
          </div>
          <p class="checkout-shipping-note">${shipping === 0 ? 'Tu pedido incluye envío gratuito.' : `Envío gratuito a partir de ${fmt(freeFrom)}.`}</p>
        </div>
      </div>`;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('no-scroll');

    const form = qs('#checkout-form', body);
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = qs('#checkout-feedback', form);
        const data = new FormData(form);
        const required = ['name','surname','email','phone','address','city','zip','country'];
        const missing = required.filter(k => !String(data.get(k) || '').trim());
        const email = String(data.get('email') || '').trim();
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (missing.length) {
          if (feedback) { feedback.textContent = 'Por favor, completa todos los campos obligatorios de envío.'; feedback.className = 'checkout-form-feedback error'; }
          return;
        }
        if (!emailOk) {
          if (feedback) { feedback.textContent = 'Introduce un email válido.'; feedback.className = 'checkout-form-feedback error'; }
          return;
        }
        // No simulated transaction. Show integration-ready confirmation.
        const orderRef = 'AMAXIS-' + Date.now().toString().slice(-8);
        body.innerHTML = `
          <div class="checkout-success">
            <p class="eyebrow"><span class="eyebrow-line"></span><span>PEDIDO PREPARADO</span></p>
            <h3 class="checkout-success-title">Datos de envío recibidos</h3>
            <p class="checkout-success-text">Referencia: <strong style="color:#fff">${esc(orderRef)}</strong></p>
            <p class="checkout-success-text">Hemos validado tus datos en el frontend. <strong style="color:#fff">No se ha realizado ningún cobro</strong> porque la pasarela de pago real aún no está conectada.</p>
            <div class="checkout-payment-box" style="margin:22px 0;">
              <p class="checkout-payment-title">SIGUIENTE PASO: STRIPE</p>
              <p class="checkout-payment-text">Conecta aquí Stripe Checkout o Payment Element desde tu backend para procesar pagos reales de forma segura.</p>
            </div>
            <div class="checkout-success-actions">
              <button class="btn-primary" id="checkout-close-success"><span>CERRAR</span></button>
              <button class="btn-outline" id="checkout-clear-cart"><span>VACIAR CESTA</span></button>
            </div>
          </div>`;
        const close = qs('#checkout-close-success', body);
        if (close) close.addEventListener('click', closeInfoModal);
        const clear = qs('#checkout-clear-cart', body);
        if (clear) clear.addEventListener('click', () => { Cart.clear(); closeInfoModal(); toast('Cesta vaciada.'); });
      });
    }
  }
  /* ---------- Scroll / anchors / misc ---------- */
  let revealObserver = null;
  function observeReveals(scope) {
    const root = scope || document;
    const els = qsa('.reveal', root).filter(el => !el.classList.contains('is-visible'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    els.forEach(el => {
      // Don't hide product cards/content blocks; keep them visible for reliability.
      if (el.closest('.product-grid') || el.classList.contains('product-card') || el.closest('.drop-block') || el.closest('.catalog-layout')) {
        el.classList.add('is-visible');
        return;
      }
      el.classList.add('will-animate');
      revealObserver.observe(el);
    });
  }

  function initHeroReveal() { requestAnimationFrame(() => { document.body.classList.add('loaded'); qsa('.hero .reveal').forEach(el => el.classList.add('is-visible')); }); }

  function initBackToTop() {
    const btn = qs('#back-to-top'); if (!btn) return;
    const onScroll = () => btn.classList.toggle('visible', window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    onScroll();
  }

  function initAnchorOffset() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); if (!id || id === '#') return;
      const target = qs(id); if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 78;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      history.pushState(null, '', id);
    });
  }

  function initNewsletter() {
    const form = qs('#newsletter-form'); const input = qs('#newsletter-email'); const feedback = qs('#newsletter-feedback');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (input.value || '').trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!val) { feedback.textContent = 'Por favor, introduce tu correo electrónico.'; feedback.className = 'newsletter-feedback error'; input.focus(); return; }
      if (!emailOk) { feedback.textContent = 'Introduce un correo electrónico válido.'; feedback.className = 'newsletter-feedback error'; input.focus(); return; }
      feedback.textContent = '¡Gracias! Te has suscrito correctamente (demo). La integración real de envío queda pendiente.';
      feedback.className = 'newsletter-feedback success';
      form.reset();
      toast('Suscripción registrada (demo)', 'success');
    });
  }

  function initAccount() {
    const btn = qs('#btn-account'); if (!btn) return;
    btn.addEventListener('click', () => {
      INFO_CONTENT['account-demo'] = { title: 'Cuenta', body: `<p>La zona de usuario no está conectada en esta demo frontend.</p><h4>Próximas integraciones posibles</h4><ul><li>Registro e inicio de sesión</li><li>Historial de pedidos</li><li>Direcciones guardadas</li><li>Wishlist sincronizada en cuenta</li></ul><p>Puedes conectar esta sección con tu plataforma de e-commerce o con un backend de autenticación.</p>` };
      openInfoModal('account-demo');
    });
  }

  function initActiveNav() {
    const sections = [
      { id: 'inicio', nav: 'inicio' },
      { id: 'drops', nav: 'drops' },
      { id: 'catalogo', nav: 'catalogo' }
    ];
    const links = qsa('.nav-link[data-nav]');
    function onScroll() {
      let current = 'inicio';
      sections.forEach(s => {
        const el = document.getElementById(s.id); if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160 && rect.bottom > 160) current = s.nav;
      });
      links.forEach(link => {
        const nav = link.getAttribute('data-nav');
        if (['inicio','drops','catalogo'].includes(nav)) link.classList.toggle('active', nav === current);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init() {
    initLogos();
    initHeader();
    initMenu();
    initPanels();
    initSearch();
    initInfoModal();
    initAnchorOffset();
    initBackToTop();
    initNewsletter();
    initAccount();
    initCheckout();

    // catalog UI
    Filters.renderCategoryPills();
    Filters.populateFilterOptions();
    Filters.syncCatalogControls();
    Filters.bind();

    // render
    renderDropSections();
    renderCatalog();
    renderBestSellers();
    Cart.render();
    Favorites.render();

    // Drop quick-filter buttons
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-view-drop]');
      if (!b) return;
      const drop = b.getAttribute('data-view-drop');
      Filters.state.drop = drop;
      Filters.state.category = 'todos';
      Filters.state.gender = null;
      Filters.state.saleOnly = false;
      Filters.syncCatalogControls();
      renderCatalog();
      Filters.scrollToCatalog();
    });

    initProductInteractions();
    initHeroReveal();
    observeReveals(document);
    initActiveNav();
    wireProductImages(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
