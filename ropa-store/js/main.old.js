/* ============================================
   KOVA — MAIN JS
   Orquesta la UI: renderizado, eventos, paneles,
   búsqueda, quick view, animaciones, accesibilidad.
============================================ */
(function () {
  "use strict";

  const K = window.KOVA = window.KOVA || {};
  const Cart = K.Cart;
  const Favorites = K.Favorites;
  const Filters = K.Filters;
  const PRODUCTS = window.PRODUCTS || [];
  const fmt = K.formatPrice;
  const esc = K.escapeHtml;

  /* ---------- Utilidades ---------- */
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

  function debounce(fn, ms) {
    let t;
    return function () {
      clearTimeout(t);
      const args = arguments;
      const ctx = this;
      t = setTimeout(() => fn.apply(ctx, args), ms);
    };
  }

  function getProduct(id) {
    return PRODUCTS.find(p => p.id === id) || null;
  }

  /* ---------- Header scroll ---------- */
  function initHeader() {
    const header = qs("#site-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    const btn = qs("#btn-menu");
    const nav = qs("#main-nav");
    const close = qs("#nav-close");
    if (!btn || !nav) return;

    function open() {
      nav.classList.add("open");
      btn.classList.add("active");
      btn.setAttribute("aria-expanded", "true");
      document.body.classList.add("no-scroll");
    }
    function closeMenu() {
      nav.classList.remove("open");
      btn.classList.remove("active");
      btn.setAttribute("aria-expanded", "false");
      if (!anyPanelOpen()) document.body.classList.remove("no-scroll");
    }

    btn.addEventListener("click", () => {
      nav.classList.contains("open") ? closeMenu() : open();
    });
    if (close) close.addEventListener("click", closeMenu);

    // close when clicking a nav link
    qsa(".nav-link", nav).forEach(a => {
      a.addEventListener("click", () => closeMenu());
    });

    // close on ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    // reset on resize to desktop
    let lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      const w = window.innerWidth;
      if (w > 980 && lastW <= 980) closeMenu();
      lastW = w;
    });

    K.closeMenu = closeMenu;
  }

  /* ---------- Overlay & panels ---------- */
  function anyPanelOpen() {
    return !!document.querySelector(".cart-panel.open, .search-panel.open, .info-modal.open, #main-nav.open");
  }

  function openOverlay() {
    const ov = qs("#overlay");
    if (ov) ov.classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeOverlay() {
    const ov = qs("#overlay");
    if (ov) ov.classList.remove("open");
    if (!anyPanelOpen()) document.body.classList.remove("no-scroll");
  }

  function closeAllPanels() {
    qsa(".cart-panel.open").forEach(p => { p.classList.remove("open"); p.setAttribute("aria-hidden", "true"); });
    const sp = qs("#search-panel");
    if (sp) { sp.classList.remove("open"); sp.setAttribute("aria-hidden", "true"); }
    closeInfoModal();
    closeQuickView();
    closeOverlay();
  }
  K.closeAllPanels = closeAllPanels;

  function openPanel(panel) {
    closeAllPanels();
    if (!panel) return;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    openOverlay();
  }
  function closePanel(panel) {
    if (!panel) return;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    if (!anyPanelOpen()) closeOverlay();
  }

  function initPanels() {
    const cartPanel = qs("#cart-panel");
    const favPanel = qs("#favorites-panel");
    const overlay = qs("#overlay");

    const btnCart = qs("#btn-cart");
    const btnCartClose = qs("#btn-cart-close");
    const btnFav = qs("#btn-favorites");
    const btnFavClose = qs("#btn-fav-close");
    const btnContinue = qs("#btn-continue-shopping");

    if (btnCart) btnCart.addEventListener("click", () => {
      cartPanel.classList.contains("open") ? (closePanel(cartPanel), closeOverlay()) : openPanel(cartPanel);
    });
    if (btnCartClose) btnCartClose.addEventListener("click", () => { closePanel(cartPanel); closeOverlay(); });
    if (btnFav) btnFav.addEventListener("click", () => {
      favPanel.classList.contains("open") ? (closePanel(favPanel), closeOverlay()) : openPanel(favPanel);
    });
    if (btnFavClose) btnFavClose.addEventListener("click", () => { closePanel(favPanel); closeOverlay(); });
    if (btnContinue) btnContinue.addEventListener("click", () => { closeAllPanels(); });

    if (overlay) overlay.addEventListener("click", () => {
      closeAllPanels();
      if (K.closeMenu) K.closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllPanels();
        if (K.closeMenu) K.closeMenu();
      }
    });
  }
  /* ---------- Search ---------- */
  function initSearch() {
    const panel = qs("#search-panel");
    const btnOpen = qs("#btn-search");
    const btnClose = qs("#btn-search-close");
    const input = qs("#search-input");
    const results = qs("#search-results");
    if (!panel) return;

    function open() {
      closeAllPanels();
      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      openOverlay();
      setTimeout(() => input && input.focus(), 120);
      renderSearchResults(input ? input.value : "");
    }
    function close() {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      if (!anyPanelOpen()) closeOverlay();
    }

    if (btnOpen) btnOpen.addEventListener("click", () => panel.classList.contains("open") ? close() : open());
    if (btnClose) btnClose.addEventListener("click", close);

    function renderSearchResults(query) {
      const q = (query || "").trim().toLowerCase();
      if (!q) {
        results.innerHTML = '<p class="search-empty">Escribe para buscar productos por nombre, categoría o color.</p>';
        return;
      }
      const matches = PRODUCTS.filter(p => {
        const hay = (p.name + " " + p.category + " " + (p.description || "") + " " + (p.color || "")).toLowerCase();
        return hay.includes(q);
      }).slice(0, 6);

      if (matches.length === 0) {
        results.innerHTML = '<p class="search-empty">No se han encontrado resultados para "<strong>' + esc(query) + '</strong>".</p>';
        return;
      }

      results.innerHTML = matches.map(p => `
        <a class="search-result-item" href="#nueva-coleccion" data-search-product="${esc(p.id)}">
          <img class="search-result-thumb" src="${esc(p.image)}" alt="${esc(p.name)}"
               onerror="this.style.visibility='hidden'">
          <div>
            <p class="search-result-name">${esc(p.name)}</p>
            <p class="search-result-meta">${esc(p.category)}</p>
          </div>
          <span class="search-result-price">${fmt(p.price)}</span>
        </a>
      `).join("");
    }

    const onInput = debounce((e) => renderSearchResults(e.target.value), 180);
    if (input) {
      input.addEventListener("input", onInput);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
      });
    }

    // click on search result
    results.addEventListener("click", (e) => {
      const item = e.target.closest("[data-search-product]");
      if (!item) return;
      e.preventDefault();
      const id = item.getAttribute("data-search-product");
      close();
      // filter to show the product and scroll
      Filters.setCategory("all");
      Filters.setQuery("");
      if (input) input.value = "";
      renderProducts();
      // highlight / scroll to the card
      setTimeout(() => {
        const card = document.querySelector('[data-product-id="' + CSS.escape(id) + '"]');
        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          card.classList.add("pulse-highlight");
          setTimeout(() => card.classList.remove("pulse-highlight"), 1400);
        } else {
          openQuickView(id);
        }
      }, 120);
    });
  }
  /* ---------- Product rendering ---------- */
  function buildProductCard(p) {
    const hasSecondary = !!p.hoverImage;
    const badgeHTML = p.badge ? `<span class="p-badge p-badge--${p.badge.toLowerCase()}">${esc(p.badge)}</span>` : "";
    const lowBadge = ""; // optional; could add stock logic
    const oldPrice = p.oldPrice ? `<span class="product-price-old">${fmt(p.oldPrice)}</span>` : "";
    const colorDot = p.colorHex ? `<span class="product-color-dot" style="background:${esc(p.colorHex)}" title="${esc(p.color || '')}"></span>` : "";

    const sizesHTML = (p.sizes || []).map((s, i) =>
      `<button class="size-btn" data-size-btn="${esc(s)}" aria-label="Talla ${esc(s)}">${esc(s)}</button>`
    ).join("");

    return `
      <article class="product-card reveal" data-product-id="${esc(p.id)}" data-category="${esc(p.category)}">
        <div class="product-media ${hasSecondary ? "has-secondary" : ""}">
          <img class="product-img product-img--primary" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
          ${hasSecondary ? `<img class="product-img product-img--secondary" src="${esc(p.hoverImage)}" alt="${esc(p.name)} vista alternativa" loading="lazy">` : ""}
          <div class="product-placeholder" aria-hidden="true">
            <span class="ph-label">FOTO PRODUCTO</span>
            <span class="ph-file">${esc((p.image || '').split('/').pop())}</span>
            <span class="ph-hint">${esc(p.image)}</span>
          </div>

          <div class="product-badges">
            ${badgeHTML}
          </div>

          <div class="product-actions">
            <button class="product-action-btn" data-fav-id="${esc(p.id)}" aria-label="Añadir a favoritos" aria-pressed="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.08 7.2 3.12 5.28 4.56 3.9 6.48 3.3 8.4 3.6c1.44.24 2.76.96 3.6 2.04.84-1.08 2.16-1.8 3.6-2.04 1.92-.3 3.84.3 5.28 1.68 2.04 1.92 2.79 4.68 1.32 7.02C19.5 16.65 12 21 12 21z"/></svg>
            </button>
            <button class="product-action-btn" data-quickview="${esc(p.id)}" aria-label="Vista rápida">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
          </div>

          <button class="product-quick-add" data-add-cart="${esc(p.id)}">Añadir a la cesta</button>
        </div>

        <div class="product-info">
          <div class="product-meta">
            <span class="product-category">${esc(p.category)}</span>
            ${colorDot}
          </div>
          <h3 class="product-name">${esc(p.name)}</h3>
          <div class="product-price-row">
            <span class="product-price">${fmt(p.price)}</span>
            ${oldPrice}
          </div>
          <div class="product-sizes" aria-label="Seleccionar talla">
            ${sizesHTML}
          </div>
        </div>
      </article>
    `;
  }

  function wireProductImages(scope) {
    const root = scope || document;
    // Primary/secondary images: on error show placeholder
    qsa(".product-media", root).forEach(media => {
      const imgs = qsa("img.product-img", media);
      const placeholder = qs(".product-placeholder", media);
      if (!imgs.length || !placeholder) return;

      let primaryFailed = false;
      const primary = imgs.find(img => img.classList.contains("product-img--primary"));
      const secondary = imgs.find(img => img.classList.contains("product-img--secondary"));

      function check() {
        if (primaryFailed) {
          placeholder.classList.add("show");
          imgs.forEach(img => { img.style.display = "none"; });
          media.classList.remove("has-secondary");
        }
      }

      if (primary) {
        if (primary.complete && primary.naturalWidth === 0) {
          // broken already (cached or missing)
          primaryFailed = true;
          check();
        } else {
          primary.addEventListener("error", () => { primaryFailed = true; check(); });
        }
      }
      if (secondary) {
        secondary.addEventListener("error", () => {
          // hide secondary only; keep primary
          secondary.style.display = "none";
          media.classList.remove("has-secondary");
        });
        // if secondary missing but primary ok, just remove hover effect
        if (secondary.complete && secondary.naturalWidth === 0) {
          secondary.style.display = "none";
          media.classList.remove("has-secondary");
        }
      }
    });

    // Category / about / editorial images
    qsa(".category-media", root).forEach(media => {
      const img = qs("img.category-img", media);
      const ph = qs(".category-placeholder", media);
      if (!img || !ph) return;
      const fail = () => { img.style.display = "none"; ph.classList.add("show"); };
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail);
    });

    const aboutImg = qs(".about-img", root);
    if (aboutImg) {
      const ph = aboutImg.parentElement.querySelector(".category-placeholder");
      const fail = () => { aboutImg.style.display = "none"; if (ph) ph.classList.add("show"); };
      if (aboutImg.complete && aboutImg.naturalWidth === 0) fail();
      aboutImg.addEventListener("error", fail);
    }

    const editorialImg = qs(".editorial-img", root);
    if (editorialImg) {
      const ph = qs(".editorial-placeholder");
      const fail = () => { editorialImg.style.display = "none"; if (ph) ph.classList.add("show"); };
      if (editorialImg.complete && editorialImg.naturalWidth === 0) fail();
      editorialImg.addEventListener("error", fail);
    }
  }

  function renderProducts() {
    const grid = qs("#product-grid");
    if (!grid) return;
    const list = Filters.getFiltered();

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="no-results">
          <p class="no-results-title">SIN RESULTADOS</p>
          <p>No hay productos que coincidan con este filtro. Prueba con otra categoría o restablece los filtros.</p>
          <div style="margin-top:18px">
            <button class="btn-outline" id="reset-filters-btn"><span>VER TODO</span></button>
          </div>
        </div>`;
      const reset = qs("#reset-filters-btn");
      if (reset) reset.addEventListener("click", () => { Filters.setCategory("all"); Filters.setSort("featured"); });
      return;
    }

    grid.innerHTML = list.map(buildProductCard).join("");
    wireProductImages(grid);
    Favorites.syncButtons();
    observeReveals(grid);
  }
  K.renderProducts = renderProducts;

  function renderBestSellers() {
    const grid = qs("#bestseller-grid");
    if (!grid) return;
    const list = PRODUCTS.filter(p => p.bestSeller).slice(0, 4);
    grid.innerHTML = list.map(buildProductCard).join("");
    wireProductImages(grid);
    Favorites.syncButtons();
    observeReveals(grid);
  }
  /* ---------- Card interactions (delegation) ---------- */
  function initProductInteractions() {
    document.addEventListener("click", (e) => {
      // size selection
      const sizeBtn = e.target.closest("[data-size-btn]");
      if (sizeBtn) {
        const card = sizeBtn.closest(".product-card") || sizeBtn.closest(".quickview-info");
        if (card) {
          qsa(".size-btn", card).forEach(b => b.classList.remove("selected"));
          sizeBtn.classList.add("selected");
        }
        return;
      }

      // add to cart
      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        const id = addBtn.getAttribute("data-add-cart");
        const card = addBtn.closest(".product-card") || addBtn.closest(".quickview-info");
        const selected = card ? qs(".size-btn.selected", card) : null;
        const size = selected ? selected.getAttribute("data-size-btn") : null;
        handleAddToCart(id, size);
        return;
      }

      // favorite toggle
      const favBtn = e.target.closest("[data-fav-id]");
      if (favBtn) {
        const id = favBtn.getAttribute("data-fav-id");
        handleToggleFav(id);
        return;
      }

      // quick view
      const qvBtn = e.target.closest("[data-quickview]");
      if (qvBtn) {
        const id = qvBtn.getAttribute("data-quickview");
        openQuickView(id);
        return;
      }

      // cart qty / remove
      const removeLine = e.target.closest("[data-remove-line]");
      if (removeLine) {
        Cart.remove(removeLine.getAttribute("data-remove-line"));
        return;
      }
      const qtyBtn = e.target.closest("[data-qty-delta]");
      if (qtyBtn) {
        const delta = parseInt(qtyBtn.getAttribute("data-qty-delta"), 10) || 0;
        const lineId = qtyBtn.getAttribute("data-line-id");
        Cart.updateQty(lineId, delta);
        return;
      }

      // favorites panel actions
      const favRemove = e.target.closest("[data-fav-remove]");
      if (favRemove) {
        const id = favRemove.getAttribute("data-fav-remove");
        Favorites.remove(id);
        toast("Eliminado de favoritos");
        return;
      }
      const favAddCart = e.target.closest("[data-fav-add-cart]");
      if (favAddCart) {
        const id = favAddCart.getAttribute("data-fav-add-cart");
        handleAddToCart(id, null);
        return;
      }
    });
  }

  function handleAddToCart(productId, size) {
    const product = getProduct(productId);
    if (!product) return;
    // If no size selected and product has multiple sizes, prompt selection gently
    if (!size && product.sizes && product.sizes.length > 1) {
      // try to find selected in DOM
      const card = document.querySelector('[data-product-id="' + CSS.escape(productId) + '"]');
      const selected = card ? card.querySelector(".size-btn.selected") : null;
      if (selected) {
        size = selected.getAttribute("data-size-btn");
      } else {
        // select first size by default for speed, but inform
        size = product.sizes[0];
      }
    }
    const res = Cart.add({ productId, size, qty: 1 });
    if (res.ok) {
      toast((STORE_CONFIG.addedToCartMessage || "Añadido a la cesta") + ": " + product.name, "success");
      openPanel(qs("#cart-panel"));
    }
  }

  function handleToggleFav(productId) {
    const res = Favorites.toggle(productId);
    if (!res.ok) return;
    if (res.active) {
      toast((STORE_CONFIG.addedToFavMessage || "Guardado en favoritos") + ": " + res.product.name, "success");
    } else {
      toast((STORE_CONFIG.removedFromFavMessage || "Eliminado de favoritos") + ": " + res.product.name);
    }
  }
  /* ---------- Quick View ---------- */
  function openQuickView(productId) {
    const p = getProduct(productId);
    if (!p) return;
    const modal = qs("#quickview-modal");
    const body = qs("#quickview-body");
    const title = qs("#quickview-title");
    if (!modal || !body) return;

    title.textContent = p.name;
    const oldPrice = p.oldPrice ? `<span class="product-price-old">${fmt(p.oldPrice)}</span>` : "";
    const sizes = (p.sizes || []).map(s => `<button class="size-btn" data-size-btn="${esc(s)}">${esc(s)}</button>`).join("");

    body.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-media">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <div class="product-placeholder" style="display:none;position:absolute;">
            <span class="ph-label">FOTO PRODUCTO</span>
            <span class="ph-file">${esc((p.image||'').split('/').pop())}</span>
            <span class="ph-hint">${esc(p.image)}</span>
          </div>
        </div>
        <div class="quickview-info">
          <p class="quickview-cat">${esc(p.category)}${p.color ? " / " + esc(p.color) : ""}</p>
          <h3 class="quickview-name">${esc(p.name)}</h3>
          <p class="quickview-price">${fmt(p.price)} ${oldPrice}</p>
          <p class="quickview-desc">${esc(p.description || "")}</p>
          <p class="quickview-label">Selecciona tu talla</p>
          <div class="quickview-sizes">${sizes}</div>
          <div class="quickview-actions">
            <button class="btn-primary" data-add-cart="${esc(p.id)}"><span>AÑADIR A LA CESTA</span></button>
            <button class="btn-outline" data-fav-id="${esc(p.id)}" aria-label="Añadir a favoritos" style="padding:14px 18px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.08 7.2 3.12 5.28 4.56 3.9 6.48 3.3 8.4 3.6c1.44.24 2.76.96 3.6 2.04.84-1.08 2.16-1.8 3.6-2.04 1.92-.3 3.84.3 5.28 1.68 2.04 1.92 2.79 4.68 1.32 7.02C19.5 16.65 12 21 12 21z"/></svg>
            </button>
          </div>
          <p class="quickview-note">Envío gratuito a partir de ${fmt(STORE_CONFIG.freeShippingFrom || 120)}. Devoluciones en 30 días.</p>
        </div>
      </div>
    `;

    // preselect first size
    const firstSize = body.querySelector(".size-btn");
    if (firstSize) firstSize.classList.add("selected");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    Favorites.syncButtons();

    // Close handlers
    const closeBtn = qs("#quickview-close");
    const onClose = () => closeQuickView();
    closeBtn.onclick = onClose;
    modal.onclick = (e) => { if (e.target === modal) closeQuickView(); };
  }

  function closeQuickView() {
    const modal = qs("#quickview-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!anyPanelOpen()) document.body.classList.remove("no-scroll");
  }
  K.openQuickView = openQuickView;

  /* ---------- Info modal (footer links) ---------- */
  const INFO_CONTENT = {
    contacto: {
      title: "Contacto",
      body: `
        <p>Estamos aquí para ayudarte.</p>
        <h4>Email</h4>
        <p><a href="mailto:hola@kova.store" style="color:#fff;text-decoration:underline;text-underline-offset:4px">hola@kova.store</a></p>
        <h4>Horario</h4>
        <p>Lunes a viernes, 9:00 – 18:00 (CET).</p>
        <h4>Nota</h4>
        <p>Este es un sitio demo frontend. Conecta este apartado a tu sistema real de atención al cliente cuando lo desees.</p>
      `
    },
    envios: {
      title: "Envíos",
      body: `
        <h4>Envío estándar</h4>
        <p>Entrega estimada en 48–72 horas laborables en península.</p>
        <h4>Envío gratuito</h4>
        <p>En pedidos superiores a 120 €.</p>
        <h4>Seguimiento</h4>
        <p>Recibirás un enlace de seguimiento cuando tu pedido sea enviado (funcionalidad pendiente de integrar con backend/logística).</p>
      `
    },
    devoluciones: {
      title: "Política de devoluciones",
      body: `
        <p>Dispones de <strong style="color:#fff">30 días</strong> desde la recepción para solicitar una devolución.</p>
        <h4>Condiciones</h4>
        <ul>
          <li>La prenda debe estar sin usar y con etiquetas.</li>
          <li>Debe devolverse en su embalaje original o similar.</li>
          <li>Los artículos en oferta pueden estar sujetos a condiciones específicas.</li>
        </ul>
        <p>Este texto es orientativo para la demo. Adapta la política a tu negocio real.</p>
      `
    },
    "guia-tallas": {
      title: "Guía de tallas",
      body: `
        <p>Encuentra tu talla ideal. Si dudas entre dos tallas, te recomendamos elegir la mayor para un fit más relajado.</p>
        <h4>Hombre / Unisex (cm)</h4>
        <ul>
          <li><strong style="color:#fff">S</strong> — Pecho 92-96 / Cintura 76-80</li>
          <li><strong style="color:#fff">M</strong> — Pecho 96-100 / Cintura 80-84</li>
          <li><strong style="color:#fff">L</strong> — Pecho 100-106 / Cintura 84-90</li>
          <li><strong style="color:#fff">XL</strong> — Pecho 106-112 / Cintura 90-96</li>
        </ul>
        <h4>Mujer (cm)</h4>
        <ul>
          <li><strong style="color:#fff">XS</strong> — Pecho 80-84 / Cintura 60-64</li>
          <li><strong style="color:#fff">S</strong> — Pecho 84-88 / Cintura 64-68</li>
          <li><strong style="color:#fff">M</strong> — Pecho 88-94 / Cintura 68-74</li>
          <li><strong style="color:#fff">L</strong> — Pecho 94-100 / Cintura 74-80</li>
        </ul>
      `
    },
    faq: {
      title: "Preguntas frecuentes",
      body: `
        <h4>¿Cómo puedo hacer un pedido?</h4>
        <p>Esta web es una demo frontend. El flujo de compra real debe conectarse a un backend o plataforma de e-commerce (Shopify, WooCommerce, Stripe, etc.).</p>
        <h4>¿Puedo modificar mi pedido?</h4>
        <p>En una tienda real, podrás gestionar cambios contactando con soporte antes del envío.</p>
        <h4>¿Qué métodos de pago aceptáis?</h4>
        <p>La integración de pagos está pendiente. Se recomienda conectar pasarelas como Stripe, PayPal o Redsys.</p>
      `
    },
    privacidad: {
      title: "Política de privacidad",
      body: `
        <p>En KOVA respetamos tu privacidad. Este texto es un marcador de posición para la demo.</p>
        <h4>Datos que recopilamos</h4>
        <p>Información de contacto (email) cuando te suscribes al newsletter, y datos de navegación necesarios para el funcionamiento del sitio.</p>
        <h4>Uso de los datos</h4>
        <p>Usamos tus datos para gestionar comunicaciones comerciales (solo si lo autorizas) y mejorar la experiencia de usuario.</p>
        <h4>Tus derechos</h4>
        <p>Puedes ejercer tus derechos de acceso, rectificación y supresión contactando en hola@kova.store.</p>
        <p><em>Sustituye este texto por tu política de privacidad real adaptada al RGPD antes de publicar la tienda.</em></p>
      `
    },
    terminos: {
      title: "Términos y condiciones",
      body: `
        <p>Este sitio web es una demostración de tienda online (frontend). No se procesan pagos ni pedidos reales.</p>
        <h4>Uso del sitio</h4>
        <p>El contenido, diseño y marca son propiedad de KOVA (o del titular que personalice esta plantilla).</p>
        <h4>Precios y productos</h4>
        <p>Los precios y productos mostrados son ejemplos editables. Antes de publicar, revisa la información legal, fiscal y comercial aplicable.</p>
        <p><em>Sustituye este texto por tus términos y condiciones reales antes de lanzar la tienda.</em></p>
      `
    },
    cookies: {
      title: "Política de cookies",
      body: `
        <p>Este sitio puede utilizar cookies técnicas necesarias para su funcionamiento (por ejemplo, recordar el carrito mediante localStorage).</p>
        <h4>Cookies propias</h4>
        <p>Usamos almacenamiento local del navegador para guardar tu cesta y favoritos. No se usan con fines publicitarios en esta demo.</p>
        <h4>Cookies de terceros</h4>
        <p>Si integras herramientas externas (analítica, pagos, redes sociales), deberás actualizar esta política y solicitar consentimiento.</p>
        <p><em>Adapta este texto a tu configuración real de cookies antes de publicar.</em></p>
      `
    }
  };

  function openInfoModal(key) {
    const modal = qs("#info-modal");
    const title = qs("#info-modal-title");
    const body = qs("#info-modal-body");
    const content = INFO_CONTENT[key];
    if (!modal || !content) return;
    title.textContent = content.title;
    body.innerHTML = content.body;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeInfoModal() {
    const modal = qs("#info-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!anyPanelOpen()) document.body.classList.remove("no-scroll");
  }

  function initInfoModal() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest(".footer-info-link");
      if (link) {
        e.preventDefault();
        const key = link.getAttribute("data-info");
        openInfoModal(key);
      }
    });
    const closeBtn = qs("#info-modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeInfoModal);
    const modal = qs("#info-modal");
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeInfoModal(); });

    // also close quickview via X
    const qvClose = qs("#quickview-close");
    if (qvClose) qvClose.addEventListener("click", closeQuickView);
  }
  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  let revealObserver = null;
  function observeReveals(scope) {
    const root = scope || document;
    const els = qsa(".reveal", root).filter(el => !el.classList.contains("is-visible"));
    if (!els.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(el => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    els.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Hero load animation ---------- */
  function initHeroReveal() {
    // On load, mark body as loaded so hero reveals animate in
    requestAnimationFrame(() => {
      document.body.classList.add("loaded");
      // also ensure hero reveals become visible
      qsa(".hero .reveal").forEach(el => el.classList.add("is-visible"));
    });
  }

  /* ---------- Back to top ---------- */
  function initBackToTop() {
    const btn = qs("#back-to-top");
    if (!btn) return;
    const onScroll = () => {
      btn.classList.toggle("visible", window.scrollY > 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    onScroll();
  }

  /* ---------- Smooth anchor offset for sticky header ---------- */
  function initAnchorOffset() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 78;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      // update hash without jump
      history.pushState(null, "", id);
    });
  }

  /* ---------- Newsletter (visual) ---------- */
  function initNewsletter() {
    const form = qs("#newsletter-form");
    const input = qs("#newsletter-email");
    const feedback = qs("#newsletter-feedback");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (input.value || "").trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!val) {
        feedback.textContent = "Por favor, introduce tu correo electrónico.";
        feedback.className = "newsletter-feedback error";
        input.focus();
        return;
      }
      if (!emailOk) {
        feedback.textContent = "Introduce un correo electrónico válido.";
        feedback.className = "newsletter-feedback error";
        input.focus();
        return;
      }
      // Demo only: no real submission
      feedback.textContent = "¡Gracias! Te has suscrito correctamente (demo). La integración real de envío queda pendiente.";
      feedback.className = "newsletter-feedback success";
      form.reset();
      toast("Suscripción registrada (demo)", "success");
    });
  }

  /* ---------- Checkout demo ---------- */
  function initCheckout() {
    const btn = qs("#btn-checkout");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (Cart.count() === 0) {
        toast("Tu cesta está vacía.", "warn");
        return;
      }
      openInfoModal("checkout-demo");
    });
  }

  /* Extra modal content for checkout */
  function extendInfoContent() {
    INFO_CONTENT["checkout-demo"] = {
      title: "Finalizar compra",
      body: `
        <p><strong style="color:#fff">Esta es una tienda demo (frontend).</strong></p>
        <p>El proceso de pago no está conectado. Para aceptar pedidos reales puedes integrar:</p>
        <ul>
          <li><strong style="color:#fff">Shopify / WooCommerce</strong> — solución completa de e-commerce.</li>
          <li><strong style="color:#fff">Stripe / PayPal</strong> — pasarela de pago.</li>
          <li><strong style="color:#fff">Backend propio</strong> — API para pedidos, stock y usuarios.</li>
        </ul>
        <h4>Resumen de tu cesta</h4>
        <p>Artículos: <strong style="color:#fff">${Cart.count()}</strong> · Subtotal: <strong style="color:#fff">${fmt(Cart.subtotal())}</strong></p>
        <p style="margin-top:18px;font-size:12px;color:#888;">Cuando conectes un backend, enlaza este botón al checkout real.</p>
      `
    };
  }

  /* ---------- Active nav on scroll ---------- */
  function initActiveNav() {
    const sections = ["inicio", "nueva-coleccion"];
    const links = qsa(".nav-link[data-nav]");
    function onScroll() {
      let current = "inicio";
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160 && rect.bottom > 160) current = id === "nueva-coleccion" ? "nueva" : "inicio";
      });
      links.forEach(link => {
        const nav = link.getAttribute("data-nav");
        // only toggle for inicio/nueva to avoid fighting category filters
        if (nav === "inicio" || nav === "nueva") {
          link.classList.toggle("active", nav === current);
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Account button demo ---------- */
  function initAccount() {
    const btn = qs("#btn-account");
    if (!btn) return;
    btn.addEventListener("click", () => {
      openInfoModal("account-demo");
    });
    INFO_CONTENT["account-demo"] = {
      title: "Cuenta",
      body: `
        <p>La zona de usuario no está conectada en esta demo frontend.</p>
        <h4>Próximas integraciones posibles</h4>
        <ul>
          <li>Registro e inicio de sesión</li>
          <li>Historial de pedidos</li>
          <li>Direcciones guardadas</li>
          <li>Wishlist sincronizada en cuenta</li>
        </ul>
        <p>Puedes conectar esta sección con tu plataforma de e-commerce o con un backend de autenticación.</p>
      `
    };
  }

  /* ---------- Logo loader (evita icono roto) ---------- */
  function initLogos() {
    qsa('.brand-logo').forEach(img => {
      const brand = img.closest('.brand');
      const show = () => { img.classList.add('is-loaded'); if (brand) brand.classList.add('has-logo'); };
      const hide = () => { img.classList.remove('is-loaded'); if (brand) brand.classList.remove('has-logo'); };
      if (img.complete && img.naturalWidth > 0) { show(); return; }
      if (img.complete && img.naturalWidth === 0) { hide(); return; }
      img.addEventListener('load', show);
      img.addEventListener('error', hide);
    });
  }

  /* ---------- Init ---------- */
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

    // Render data-driven UI
    renderProducts();
    renderBestSellers();
    Cart.render();
    Favorites.render();

    // Bind filters
    Filters.bind();

    // Interactions
    initProductInteractions();

    // Animations
    initHeroReveal();
    observeReveals(document);
    initActiveNav();
    extendInfoContent();

    // Handle image placeholders for static (non-product) images
    wireProductImages(document);

    // Expose for inline/debug use
    K.toast = toast;
    K.openInfoModal = openInfoModal;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();

