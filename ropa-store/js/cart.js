/* ============================================
   AMAXIS — CART (carrito)
   - Persistencia en localStorage
   - Añadir / eliminar / cambiar cantidad
   - Soporta talla y color
   - Cálculo de totales
============================================ */
(function () {
  const STORAGE_KEY = "amaxis_cart_v2";
  const SHIPPING_FREE_FROM = (window.STORE_CONFIG && STORE_CONFIG.freeShippingFrom) || 120;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function save(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function formatPrice(value) {
    const locale = (window.STORE_CONFIG && STORE_CONFIG.locale) || "es-ES";
    const currency = (window.STORE_CONFIG && STORE_CONFIG.currency) || "EUR";
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  }

  function getProduct(productId) {
    return (window.PRODUCTS || []).find(p => p.id === productId) || null;
  }

  function uid() {
    return "c_" + Math.random().toString(36).slice(2, 10);
  }

  function normalizeColor(color) {
    if (!color) return "Único";
    if (typeof color === "string") return color;
    return color.name || "Único";
  }

  const Cart = {
    items: load(),

    getItems() { return this.items; },

    count() { return this.items.reduce((sum, item) => sum + item.qty, 0); },

    subtotal() { return this.items.reduce((sum, item) => sum + item.price * item.qty, 0); },

    shipping() {
      const sub = this.subtotal();
      if (sub === 0 || sub >= SHIPPING_FREE_FROM) return 0;
      return (window.STORE_CONFIG && STORE_CONFIG.shippingCost) || 0;
    },

    total() { return this.subtotal() + this.shipping(); },

    add({ productId, size, color, qty = 1 }) {
      const product = getProduct(productId);
      if (!product) return { ok: false, reason: "not_found" };

      const needsSize = Array.isArray(product.sizes) && product.sizes.length > 0 && !(product.sizes.length === 1 && product.sizes[0] === "ÚNICA");
      const chosenSize = size || (product.sizes && product.sizes[0]) || "ÚNICA";
      if (needsSize && !size) {
        return { ok: false, reason: "size_required" };
      }

      const chosenColor = normalizeColor(color || (product.colors && product.colors[0]) || "Único");
      const quantity = Math.max(1, parseInt(qty, 10) || 1);

      if (product.stock <= 0) return { ok: false, reason: "out_of_stock" };

      const existing = this.items.find(i => i.productId === productId && i.size === chosenSize && i.color === chosenColor);
      const currentQty = existing ? existing.qty : 0;
      const nextQty = Math.min(product.stock, currentQty + quantity);
      if (nextQty === currentQty) return { ok: false, reason: "stock_limit" };

      if (existing) {
        existing.qty = nextQty;
      } else {
        this.items.push({
          lineId: uid(),
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size: chosenSize,
          color: chosenColor,
          qty: quantity,
          category: product.category
        });
      }
      save(this.items);
      this.render();
      return { ok: true, product, size: chosenSize, color: chosenColor };
    },

    remove(lineId) {
      this.items = this.items.filter(i => i.lineId !== lineId);
      save(this.items);
      this.render();
    },

    updateQty(lineId, delta) {
      const item = this.items.find(i => i.lineId === lineId);
      if (!item) return;
      const product = getProduct(item.productId);
      const max = product ? Math.max(1, product.stock) : 99;
      item.qty += delta;
      if (item.qty <= 0) {
        this.items = this.items.filter(i => i.lineId !== lineId);
      } else if (item.qty > max) {
        item.qty = max;
      }
      save(this.items);
      this.render();
    },

    setQty(lineId, qty) {
      const item = this.items.find(i => i.lineId === lineId);
      if (!item) return;
      const product = getProduct(item.productId);
      const max = product ? Math.max(1, product.stock) : 99;
      const next = Math.min(max, Math.max(1, parseInt(qty, 10) || 1));
      item.qty = next;
      save(this.items);
      this.render();
    },

    clear() {
      this.items = [];
      save(this.items);
      this.render();
    },

    render() {
      const container = document.getElementById("cart-items");
      const countEls = [document.getElementById("cart-count"), document.getElementById("cart-panel-count")];
      const totalEl = document.getElementById("cart-total");
      const shippingMsg = document.getElementById("cart-shipping-msg");
      const shippingFill = document.getElementById("cart-shipping-fill");
      if (!container) return;

      const count = this.count();
      const subtotal = this.subtotal();

      countEls.forEach(el => {
        if (!el) return;
        if (el.id === "cart-panel-count") {
          el.textContent = "(" + count + ")";
        } else {
          el.textContent = String(count);
          el.classList.toggle("show", count > 0);
        }
      });

      if (totalEl) totalEl.textContent = formatPrice(subtotal);

      if (shippingFill && shippingMsg) {
        const remaining = Math.max(0, SHIPPING_FREE_FROM - subtotal);
        const pct = SHIPPING_FREE_FROM > 0 ? Math.min(100, (subtotal / SHIPPING_FREE_FROM) * 100) : 100;
        shippingFill.style.width = pct + "%";
        if (subtotal === 0) {
          shippingMsg.textContent = "Envío gratuito a partir de " + formatPrice(SHIPPING_FREE_FROM);
          shippingFill.classList.remove("free");
        } else if (remaining <= 0) {
          shippingMsg.textContent = "¡Tu pedido tiene envío gratuito!";
          shippingFill.classList.add("free");
        } else {
          shippingMsg.textContent = "Te faltan " + formatPrice(remaining) + " para el envío gratuito";
          shippingFill.classList.remove("free");
        }
      }

      if (this.items.length === 0) {
        container.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon">
              <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8z"/></svg>
            </div>
            <p class="cart-empty-title">CESTA VACÍA</p>
            <p>${(window.STORE_CONFIG && STORE_CONFIG.emptyCartMessage) || "Tu cesta está vacía."}<br>Descubre las novedades y encuentra tu próxima prenda.</p>
            <a href="#catalogo" class="btn-primary" id="empty-cart-cta"><span>EXPLORAR CATÁLOGO</span></a>
          </div>`;
        const cta = container.querySelector("#empty-cart-cta");
        if (cta) cta.addEventListener("click", () => window.AMAXIS && window.AMAXIS.closeAllPanels());
        return;
      }

      const esc = window.AMAXIS && window.AMAXIS.escapeHtml ? window.AMAXIS.escapeHtml : (s) => String(s).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
      container.innerHTML = this.items.map(item => `
        <div class="cart-item" data-line-id="${esc(item.lineId)}">
          <div class="cart-item-media">
            <img class="cart-item-img" src="${esc(item.image)}" alt="${esc(item.name)}"
                 onerror="this.style.display='none'">
          </div>
          <div class="cart-item-info">
            <div class="cart-item-top">
              <div>
                <p class="cart-item-name">${esc(item.name)}</p>
              </div>
              <button class="cart-item-remove" aria-label="Eliminar ${esc(item.name)}" data-remove-line="${esc(item.lineId)}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
              </button>
            </div>
            <p class="cart-item-variant">Talla: ${esc(item.size)}${item.color && item.color !== 'Único' ? ` · Color: ${esc(item.color)}` : ''}</p>
            <div class="cart-item-bottom">
              <div class="qty-control" aria-label="Cantidad">
                <button class="qty-btn" data-qty-delta="-1" data-line-id="${esc(item.lineId)}" aria-label="Reducir cantidad">−</button>
                <span class="qty-num">${item.qty}</span>
                <button class="qty-btn" data-qty-delta="1" data-line-id="${esc(item.lineId)}" aria-label="Aumentar cantidad">+</button>
              </div>
              <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
            </div>
          </div>
        </div>
      `).join("");
    }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  window.AMAXIS = window.AMAXIS || {};
  window.AMAXIS.Cart = Cart;
  window.AMAXIS.formatPrice = formatPrice;
  window.AMAXIS.escapeHtml = escapeHtml;
})();
