/* ============================================
   AMAXIS — FILTERS & CATALOG STATE
   - Fuente única: window.PRODUCTS
   - Filtros combinables: categoría, talla, color, precio, disponibilidad, búsqueda
   - Ordenación: novedades, precio asc/desc, destacados
   - Sin recarga de página
============================================ */
(function () {
  const state = {
    // Catálogo completo
    category: "todos",
    drop: "all",
    size: "all",
    color: "all",
    minPrice: "",
    maxPrice: "",
    inStockOnly: false,
    query: "",
    sort: "newest",
    // New Arrivals (sección original)
    homeCategory: "all", // all | hombre | mujer | accesorios | ofertas
    homeSort: "featured"
  };

  function getAllProducts() {
    return Array.isArray(window.PRODUCTS) ? window.PRODUCTS.slice() : [];
  }

  function normalize(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function matchesQuery(p, q) {
    if (!q) return true;
    const hay = [
      p.name,
      p.category,
      p.gender,
      p.drop,
      p.description,
      p.badge,
      ...(Array.isArray(p.colors) ? p.colors.map(c => c.name) : []),
      ...(Array.isArray(p.sizes) ? p.sizes : [])
    ].join(" ");
    return normalize(hay).includes(normalize(q));
  }

  function applySort(list, sort) {
    const arr = list.slice();
    switch (sort) {
      case "price-asc":
        arr.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        arr.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        arr.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case "featured":
        arr.sort((a, b) => (b.featured === a.featured ? 0 : b.featured ? 1 : -1));
        break;
      default:
        break;
    }
    return arr;
  }

  function getCatalogFiltered() {
    let list = getAllProducts();

    if (state.category && state.category !== "todos") {
      list = list.filter(p => p.category === state.category);
    }
    if (state.size && state.size !== "all") {
      list = list.filter(p => Array.isArray(p.sizes) && p.sizes.includes(state.size));
    }
    if (state.color && state.color !== "all") {
      list = list.filter(p => Array.isArray(p.colors) && p.colors.some(c => normalize(c.name) === normalize(state.color)));
    }
    if (state.minPrice !== "" && state.minPrice !== null && !Number.isNaN(Number(state.minPrice))) {
      list = list.filter(p => p.price >= Number(state.minPrice));
    }
    if (state.maxPrice !== "" && state.maxPrice !== null && !Number.isNaN(Number(state.maxPrice))) {
      list = list.filter(p => p.price <= Number(state.maxPrice));
    }
    if (state.inStockOnly) {
      list = list.filter(p => Number(p.stock) > 0);
    }
    if (state.query) {
      list = list.filter(p => matchesQuery(p, state.query));
    }

    return applySort(list, state.sort);
  }

  // --- setters (catalog) ---
  function setCategory(cat) {
    state.category = cat || "todos";
    syncCategoryPills();
    renderCatalog();
  }
  function setSize(v) { state.size = v || "all"; renderCatalog(); }
  function setColor(v) { state.color = v || "all"; renderCatalog(); }
  function setMinPrice(v) { state.minPrice = v; renderCatalog(); }
  function setMaxPrice(v) { state.maxPrice = v; renderCatalog(); }
  function setInStockOnly(v) { state.inStockOnly = !!v; renderCatalog(); }
  function setQuery(v) {
    state.query = v || "";
    const input = document.getElementById("catalog-search");
    if (input && input.value !== state.query) input.value = state.query;
    const clearBtn = document.getElementById("catalog-search-clear");
    if (clearBtn) clearBtn.classList.toggle("visible", state.query.length > 0);
    renderCatalog();
  }
  function setSort(v) {
    state.sort = v || "newest";
    const sel = document.getElementById("catalog-sort");
    if (sel && sel.value !== state.sort) sel.value = state.sort;
    renderCatalog();
  }

  function clearAll() {
    state.category = "todos";
    state.drop = "all";
    state.size = "all";
    state.color = "all";
    state.minPrice = "";
    state.maxPrice = "";
    state.inStockOnly = false;
    state.query = "";
    state.sort = "newest";
    state.gender = null;
    state.saleOnly = false;
    syncCatalogControls();
    renderCatalog();
  }

  function renderCatalog() {
    if (window.AMAXIS && typeof window.AMAXIS.renderCatalog === "function") {
      window.AMAXIS.renderCatalog();
    }
  }

  function syncCategoryPills() {
    document.querySelectorAll("[data-catalog-category]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-catalog-category") === state.category);
    });
  }

  function syncCatalogControls() {
    const q = document.getElementById("catalog-search");
    if (q) q.value = state.query;
    const clearBtn = document.getElementById("catalog-search-clear");
    if (clearBtn) clearBtn.classList.toggle("visible", state.query.length > 0);
    const size = document.getElementById("filter-size");
    if (size) size.value = state.size;
    const color = document.getElementById("filter-color");
    if (color) color.value = state.color;
    const min = document.getElementById("price-min");
    if (min) min.value = state.minPrice;
    const max = document.getElementById("price-max");
    if (max) max.value = state.maxPrice;
    const stock = document.getElementById("filter-stock");
    if (stock) stock.checked = state.inStockOnly;
    const sort = document.getElementById("catalog-sort");
    if (sort) sort.value = state.sort;
    const drop = document.getElementById("filter-drop");
    if (drop) drop.value = state.drop || "all";
    syncCategoryPills();
  }

  // --- New Arrivals (home) filter/sort (kept for original section) ---
  function getHomeFiltered() {
    let list = getAllProducts().filter(p => p.featured);
    const cat = state.homeCategory;
    if (cat === "ofertas") {
      list = list.filter(p => p.badge === "SALE" || (p.oldPrice && p.oldPrice > p.price));
    } else if (cat === "hombre" || cat === "mujer") {
      list = list.filter(p => p.gender === cat);
    } else if (cat === "accesorios") {
      list = list.filter(p => p.category === "accesorios" || p.category === "gorras" || p.category === "bolsos");
    } else if (cat && cat !== "all") {
      list = list.filter(p => p.category === cat);
    }
    return applySort(list, state.homeSort);
  }

  function setHomeCategory(cat) {
    state.homeCategory = cat || "all";
    syncHomeFilterButtons();
    if (window.AMAXIS && typeof window.AMAXIS.renderProducts === "function") window.AMAXIS.renderProducts();
  }
  function setHomeSort(sort) {
    state.homeSort = sort || "featured";
    const sel = document.getElementById("sort-select");
    if (sel && sel.value !== state.homeSort) sel.value = state.homeSort;
    if (window.AMAXIS && typeof window.AMAXIS.renderProducts === "function") window.AMAXIS.renderProducts();
  }
  function syncHomeFilterButtons() {
    document.querySelectorAll(".filter-btn[data-filter]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === state.homeCategory);
    });
  }

  function populateFilterOptions() {
    const products = getAllProducts();
    // Sizes
    const sizeSet = new Set();
    products.forEach(p => (p.sizes || []).forEach(s => sizeSet.add(s)));
    const sizes = Array.from(sizeSet);
    const sizeOrder = ["XS","S","M","L","XL","XXL","38","39","40","41","42","43","44","45","ÚNICA"];
    sizes.sort((a,b) => {
      const ia = sizeOrder.indexOf(a); const ib = sizeOrder.indexOf(b);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib) || a.localeCompare(b);
    });
    const sizeSel = document.getElementById("filter-size");
    if (sizeSel) {
      sizeSel.innerHTML = '<option value="all">Todas las tallas</option>' + sizes.map(s => `<option value="${escapeAttr(s)}">${escapeHtml(s)}</option>`).join("");
    }

    // Colors
    const colorMap = new Map();
    products.forEach(p => (p.colors || []).forEach(c => {
      if (c && c.name) colorMap.set(normalize(c.name), c.name);
    }));
    const colors = Array.from(colorMap.values()).sort((a,b) => a.localeCompare(b, 'es'));
    const colorSel = document.getElementById("filter-color");
    if (colorSel) {
      colorSel.innerHTML = '<option value="all">Todos los colores</option>' + colors.map(c => `<option value="${escapeAttr(c)}">${escapeHtml(c)}</option>`).join("");
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
  }
  function escapeAttr(str) { return escapeHtml(str); }

  function renderCategoryPills() {
    const wrap = document.getElementById("category-pills");
    if (!wrap) return;
    const cats = Array.isArray(window.CATALOG_CATEGORIES) ? window.CATALOG_CATEGORIES : [];
    wrap.innerHTML = cats.map(cat => `
      <button type="button" class="category-pill ${cat.id === state.category ? 'active' : ''}" data-catalog-category="${escapeAttr(cat.id)}">
        ${escapeHtml(cat.label)}
      </button>
    `).join("");
  }

  function bind() {
    // Home (New Arrivals) filters
    document.querySelectorAll(".filter-btn[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        setHomeCategory(btn.getAttribute("data-filter"));
        const grid = document.getElementById("nueva-coleccion");
        if (grid && window.innerWidth < 900) {
          const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 78;
          const top = grid.getBoundingClientRect().top + window.scrollY - headerH - 10;
          window.scrollTo({ top, behavior: "smooth" });
        }
      });
    });
    const homeSort = document.getElementById("sort-select");
    if (homeSort) homeSort.addEventListener("change", (e) => setHomeSort(e.target.value));

    // Catalog controls
    document.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-catalog-category]");
      if (pill) { setCategory(pill.getAttribute("data-catalog-category")); return; }

      const catLink = e.target.closest("[data-filter-category]");
      if (catLink) {
        const cat = catLink.getAttribute("data-filter-category");
        if (cat) {
          setTimeout(() => {
            setCategory(cat);
            scrollToCatalog();
          }, 40);
        }
      }
      const genderLink = e.target.closest("[data-filter-gender]");
      if (genderLink) {
        const g = genderLink.getAttribute("data-filter-gender");
        if (g) {
          setTimeout(() => {
            // Map gender to catalog browsing: show all but prefilter via query-less approach using category 'todos' and home gender? We'll use state.genderFilter.
            state.gender = g; // extra filter
            state.category = "todos";
            syncCatalogControls();
            renderCatalog();
            scrollToCatalog();
          }, 40);
        }
      }
      const saleLink = e.target.closest("[data-filter-sale]");
      if (saleLink) {
        setTimeout(() => {
          state.saleOnly = true;
          state.category = "todos";
          syncCatalogControls();
          renderCatalog();
          scrollToCatalog();
        }, 40);
      }
    });

    const catalogSearch = document.getElementById("catalog-search");
    if (catalogSearch) {
      let t;
      catalogSearch.addEventListener("input", (e) => {
        clearTimeout(t);
        t = setTimeout(() => setQuery(e.target.value), 180);
      });
    }
    const catalogSearchClear = document.getElementById("catalog-search-clear");
    if (catalogSearchClear) catalogSearchClear.addEventListener("click", () => { setQuery(""); const i = document.getElementById("catalog-search"); if(i) i.focus(); });

    const size = document.getElementById("filter-size");
    if (size) size.addEventListener("change", (e) => setSize(e.target.value));
    const color = document.getElementById("filter-color");
    if (color) color.addEventListener("change", (e) => setColor(e.target.value));
    const min = document.getElementById("price-min");
    if (min) min.addEventListener("input", (e) => { state.minPrice = e.target.value; debounceRender(); });
    const max = document.getElementById("price-max");
    if (max) max.addEventListener("input", (e) => { state.maxPrice = e.target.value; debounceRender(); });
    const stock = document.getElementById("filter-stock");
    if (stock) stock.addEventListener("change", (e) => setInStockOnly(e.target.checked));
    const sort = document.getElementById("catalog-sort");
    if (sort) sort.addEventListener("change", (e) => setSort(e.target.value));
    const drop = document.getElementById("filter-drop");
    if (drop) drop.addEventListener("change", (e) => { state.drop = e.target.value || 'all'; renderCatalog(); });

    const clear = document.getElementById("clear-filters-btn");
    if (clear) clear.addEventListener("click", () => { state.gender = null; state.saleOnly = false; clearAll(); });
  }

  let renderTimer;
  function debounceRender() { clearTimeout(renderTimer); renderTimer = setTimeout(renderCatalog, 220); }

  function scrollToCatalog() {
    const el = document.getElementById("catalogo");
    if (!el) return;
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 78;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 10;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  // Extend getCatalogFiltered to support gender/saleOnly extras
  const _getCatalogFiltered = getCatalogFiltered;
  function getCatalogFilteredExtended() {
    let list = getAllProducts();
    if (state.drop && state.drop !== "all") {
      list = list.filter(p => p.drop === state.drop);
    }
    if (state.category && state.category !== "todos") {
      list = list.filter(p => p.category === state.category);
    }
    if (state.gender) {
      list = list.filter(p => p.gender === state.gender || p.gender === "unisex");
    }
    if (state.saleOnly) {
      list = list.filter(p => p.badge === "SALE" || (p.oldPrice && p.oldPrice > p.price));
    }
    if (state.size && state.size !== "all") {
      list = list.filter(p => Array.isArray(p.sizes) && p.sizes.includes(state.size));
    }
    if (state.color && state.color !== "all") {
      list = list.filter(p => Array.isArray(p.colors) && p.colors.some(c => normalize(c.name) === normalize(state.color)));
    }
    if (state.minPrice !== "" && state.minPrice !== null && !Number.isNaN(Number(state.minPrice))) {
      list = list.filter(p => p.price >= Number(state.minPrice));
    }
    if (state.maxPrice !== "" && state.maxPrice !== null && !Number.isNaN(Number(state.maxPrice))) {
      list = list.filter(p => p.price <= Number(state.maxPrice));
    }
    if (state.inStockOnly) {
      list = list.filter(p => Number(p.stock) > 0);
    }
    if (state.query) {
      list = list.filter(p => matchesQuery(p, state.query));
    }
    return applySort(list, state.sort);
  }

  window.AMAXIS = window.AMAXIS || {};
  window.AMAXIS.Filters = {
    state,
    getCatalogFiltered: getCatalogFilteredExtended,
    getHomeFiltered,
    setCategory,
    setSize,
    setColor,
    setMinPrice,
    setMaxPrice,
    setInStockOnly,
    setQuery,
    setSort,
    clearAll,
    bind,
    syncCatalogControls,
    syncHomeFilterButtons,
    renderCategoryPills,
    populateFilterOptions,
    setHomeCategory,
    setHomeSort,
    scrollToCatalog
  };
})();
