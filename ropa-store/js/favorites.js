/* ============================================
   AMAXIS — FAVORITES (favoritos)
   - Persistencia en localStorage
   - Toggle / remove / mover al carrito
   - Render del panel lateral
============================================ */
(function () {
  const STORAGE_KEY = "amaxis_favs_v1";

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

  function getProduct(productId) {
    return (window.PRODUCTS || []).find(p => p.id === productId) || null;
  }

  const Favorites = {
    items: load(), // array of productIds

    has(productId) {
      return this.items.includes(productId);
    },

    toggle(productId) {
      const product = getProduct(productId);
      if (!product) return { ok: false };
      if (this.has(productId)) {
        this.items = this.items.filter(id => id !== productId);
        save(this.items);
        this.render();
        this.syncButtons();
        return { ok: true, active: false, product };
      } else {
        this.items.push(productId);
        save(this.items);
        this.render();
        this.syncButtons();
        return { ok: true, active: true, product };
      }
    },

    remove(productId) {
      this.items = this.items.filter(id => id !== productId);
      save(this.items);
      this.render();
      this.syncButtons();
    },

    count() {
      return this.items.length;
    },

    syncButtons() {
      document.querySelectorAll("[data-fav-id]").forEach(btn => {
        const id = btn.getAttribute("data-fav-id");
        const active = this.has(id);
        btn.classList.toggle("fav-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        btn.setAttribute("aria-label", active ? "Quitar de favoritos" : "Añadir a favoritos");
        const title = btn.querySelector("title");
        // no-op; we use aria
      });
    },

    render() {
      const container = document.getElementById("fav-items");
      const countBadge = document.getElementById("fav-count");
      const panelCount = document.getElementById("fav-panel-count");
      if (!container) return;

      const count = this.count();
      if (countBadge) {
        countBadge.textContent = String(count);
        countBadge.classList.toggle("show", count > 0);
      }
      if (panelCount) panelCount.textContent = "(" + count + ")";

      const products = this.items.map(getProduct).filter(Boolean);
      if (products.length === 0) {
        container.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon">
              <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.08 7.2 3.12 5.28 4.56 3.9 6.48 3.3 8.4 3.6c1.44.24 2.76.96 3.6 2.04.84-1.08 2.16-1.8 3.6-2.04 1.92-.3 3.84.3 5.28 1.68 2.04 1.92 2.79 4.68 1.32 7.02C19.5 16.65 12 21 12 21z"/></svg>
            </div>
            <p class="cart-empty-title">SIN FAVORITOS</p>
            <p>Guarda aquí las piezas que más te gusten para no perderlas de vista.</p>
            <a href="#nueva-coleccion" class="btn-primary" id="empty-fav-cta"><span>DESCUBRIR</span></a>
          </div>`;
        const cta = container.querySelector("#empty-fav-cta");
        if (cta) cta.addEventListener("click", () => window.AMAXIS && window.AMAXIS.closeAllPanels());
        return;
      }

      const fmt = window.AMAXIS.formatPrice;
      const esc = window.AMAXIS.escapeHtml;
      container.innerHTML = products.map(p => `
        <div class="fav-item">
          <div class="fav-item-media">
            <img class="fav-item-img" src="${esc(p.image)}" alt="${esc(p.name)}"
                 onerror="this.style.display='none'">
          </div>
          <div class="fav-item-info">
            <p class="fav-item-name">${esc(p.name)}</p>
            <p class="fav-item-price">${fmt(p.price)}</p>
            <div class="fav-item-actions">
              <button class="fav-move-cart" data-fav-add-cart="${esc(p.id)}">Añadir a la cesta</button>
              <button class="fav-remove" data-fav-remove="${esc(p.id)}">Quitar</button>
            </div>
          </div>
        </div>
      `).join("");
    }
  };

  window.AMAXIS = window.AMAXIS || {};
  window.AMAXIS.Favorites = Favorites;
})();
