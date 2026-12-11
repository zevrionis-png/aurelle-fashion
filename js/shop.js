
/* =========================================================
   AURELLE FASHION — SHOP CATALOGUE ENGINE
   Filtering + Sorting + Search + Pagination + Cart
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const productGrid = document.querySelector("#shopProductGrid");

  if (!productGrid) return;

  const resultsCount = document.querySelector("#shopResultsCount");
  const sortSelect = document.querySelector("#shopSortSelect");
  const pagination = document.querySelector("#shopPagination");
  const searchInput = document.querySelector("#shopSearchInput");

  const filterCheckboxes = document.querySelectorAll(
    ".shop-filter-option input[type='checkbox']"
  );

  const priceMinInput = document.querySelector("#shopPriceMin");
  const priceMaxInput = document.querySelector("#shopPriceMax");

  const resetFiltersButton = document.querySelector("#shopFilterReset");

  const mobileFilterButton = document.querySelector(
    "#shopMobileFilterButton"
  );

  const filterDrawer = document.querySelector("#shopFilterDrawer");
  const filterOverlay = document.querySelector("#shopFilterOverlay");
  const filterCloseButton = document.querySelector("#shopFilterClose");

  const PRODUCTS_PER_PAGE = 9;
  const CART_KEY = "aurelle_cart";

  let currentPage = 1;
  let filteredProducts = [];
  let searchTerm = new URLSearchParams(window.location.search).get("q") || "";

  /* =======================================================
     1. LOAD PRODUCTS
  ======================================================= */

  const products =
    typeof AURELLE_PRODUCTS !== "undefined"
      ? AURELLE_PRODUCTS
      : [];

  if (searchInput) {
    searchInput.value = searchTerm;
  }

  /* =======================================================
     2. FORMAT PRICE
  ======================================================= */

  function formatPrice(price) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(Number(price) || 0);
  }

  /* =======================================================
     3. ESCAPE HTML
  ======================================================= */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return characters[character];
    });
  }

  /* =======================================================
     4. GET SELECTED CATEGORIES
  ======================================================= */

  function getSelectedCategories() {
    return Array.from(filterCheckboxes)
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => checkbox.value.toLowerCase());
  }

  /* =======================================================
     5. FILTER PRODUCTS
  ======================================================= */

  function applyFilters() {
    const selectedCategories = getSelectedCategories();

    const minPrice = priceMinInput
      ? Number(priceMinInput.value) || 0
      : 0;

    const maxPrice = priceMaxInput
      ? Number(priceMaxInput.value) || Infinity
      : Infinity;

    filteredProducts = products.filter((product) => {
      const category = String(product.category || "").toLowerCase();

      const name = String(product.name || "").toLowerCase();

      const description = String(product.description || "").toLowerCase();

      const price = Number(product.price) || 0;

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(category);

      const matchesPrice =
        price >= minPrice && price <= maxPrice;

      const matchesSearch =
        !searchTerm ||
        name.includes(searchTerm.toLowerCase()) ||
        category.includes(searchTerm.toLowerCase()) ||
        description.includes(searchTerm.toLowerCase());

      return matchesCategory && matchesPrice && matchesSearch;
    });

    applySorting();
  }

  /* =======================================================
     6. SORT PRODUCTS
  ======================================================= */

  function applySorting() {
    const sortValue = sortSelect ? sortSelect.value : "featured";

    switch (sortValue) {
      case "price-low":
        filteredProducts.sort(
          (a, b) => Number(a.price) - Number(b.price)
        );
        break;

      case "price-high":
        filteredProducts.sort(
          (a, b) => Number(b.price) - Number(a.price)
        );
        break;

      case "name":
        filteredProducts.sort((a, b) =>
          String(a.name).localeCompare(String(b.name))
        );
        break;

      case "newest":
        filteredProducts.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );
        break;

      case "featured":
      default:
        filteredProducts.sort((a, b) => {
          return Number(Boolean(b.featured)) -
            Number(Boolean(a.featured));
        });
        break;
    }

    currentPage = 1;
    renderProducts();
    renderPagination();
    updateResultsCount();
  }

  /* =======================================================
     7. RENDER PRODUCT CARDS
  ======================================================= */

  function renderProducts() {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

    const pageProducts = filteredProducts.slice(
      startIndex,
      startIndex + PRODUCTS_PER_PAGE
    );

    if (pageProducts.length === 0) {
      productGrid.innerHTML = `
        <div class="shop-empty-state">

          <h2 class="shop-empty-title">
            No products found
          </h2>

          <p class="shop-empty-description">
            Try changing your search or filters.
          </p>

          <button
            type="button"
            class="btn btn-primary"
            id="shopEmptyReset"
          >
            Clear Filters
          </button>

        </div>
      `;

      return;
    }

    productGrid.innerHTML = pageProducts
      .map((product) => {
        const id = escapeHTML(product.id);
        const name = escapeHTML(product.name);
        const category = escapeHTML(product.category);
        const image = escapeHTML(product.image);

        const price = Number(product.price) || 0;

        const oldPrice =
          product.oldPrice && Number(product.oldPrice) > price
            ? Number(product.oldPrice)
            : null;

        const badge = product.badge
          ? `
            <span class="shop-product-badge">
              ${escapeHTML(product.badge)}
            </span>
          `
          : "";

        return `
          <article class="shop-product-card">

            <div class="shop-product-image-wrapper">

              <a
                href="product.html?id=${encodeURIComponent(product.id)}"
                class="shop-product-image-link"
              >

                <img
                  src="${image}"
                  alt="${name}"
                  class="shop-product-image"
                  loading="lazy"
                >

              </a>

              ${badge}

              <div class="shop-product-actions">

                <button
                  type="button"
                  class="btn btn-primary shop-quick-add"
                  data-product-id="${id}"
                >
                  Add to Bag
                </button>

                <a
                  href="product.html?id=${encodeURIComponent(product.id)}"
                  class="btn btn-outline"
                >
                  View
                </a>

              </div>

            </div>

            <div class="shop-product-info">

              <p class="shop-product-category">
                ${category}
              </p>

              <h3 class="shop-product-title">

                <a href="product.html?id=${encodeURIComponent(product.id)}">
                  ${name}
                </a>

              </h3>

              <div class="shop-product-price">

                <span>${formatPrice(price)}</span>

                ${
                  oldPrice
                    ? `
                      <span class="shop-product-price-old">
                        ${formatPrice(oldPrice)}
                      </span>
                    `
                    : ""
                }

              </div>

            </div>

          </article>
        `;
      })
      .join("");
  }

  /* =======================================================
     8. RESULTS COUNT
  ======================================================= */

  function updateResultsCount() {
    if (!resultsCount) return;

    resultsCount.innerHTML = `
      <strong>${filteredProducts.length}</strong>
      products found
    `;
  }

  /* =======================================================
     9. PAGINATION
  ======================================================= */

  function renderPagination() {
    if (!pagination) return;

    const totalPages = Math.ceil(
      filteredProducts.length / PRODUCTS_PER_PAGE
    );

    if (totalPages <= 1) {
      pagination.innerHTML = "";
      return;
    }

    let buttons = "";

    buttons += `
      <button
        type="button"
        data-page="${currentPage - 1}"
        aria-label="Previous page"
        ${currentPage === 1 ? "disabled" : ""}
      >
        &lsaquo;
      </button>
    `;

    for (let page = 1; page <= totalPages; page++) {
      buttons += `
        <button
          type="button"
          data-page="${page}"
          class="${page === currentPage ? "active" : ""}"
          aria-label="Page ${page}"
          ${page === currentPage ? 'aria-current="page"' : ""}
        >
          ${page}
        </button>
      `;
    }

    buttons += `
      <button
        type="button"
        data-page="${currentPage + 1}"
        aria-label="Next page"
        ${currentPage === totalPages ? "disabled" : ""}
      >
        &rsaquo;
      </button>
    `;

    pagination.innerHTML = buttons;
  }

  if (pagination) {
    pagination.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");

      if (!button || button.disabled) return;

      const page = Number(button.dataset.page);

      const totalPages = Math.ceil(
        filteredProducts.length / PRODUCTS_PER_PAGE
      );

      if (page < 1 || page > totalPages) return;

      currentPage = page;

      renderProducts();
      renderPagination();

      productGrid.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  }

  /* =======================================================
     10. QUICK ADD TO CART
  ======================================================= */

  function addToCart(productId) {
    const product = products.find(
      (item) => String(item.id) === String(productId)
    );

    if (!product) {
      showToast("Product could not be found.");
      return;
    }

    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
      cart = [];
    }

    const existingItem = cart.find(
      (item) => String(item.id) === String(productId)
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        image: product.image,
        quantity: 1
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    updateCartCount();

    showToast(`${product.name} added to your bag.`);
  }

  productGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".shop-quick-add");

    if (!button) return;

    addToCart(button.dataset.productId);
  });

  /* =======================================================
     11. CART COUNT
  ======================================================= */

  function updateCartCount() {
    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
      cart = [];
    }

    const totalQuantity = cart.reduce((total, item) => {
      return total + (Number(item.quantity) || 0);
    }, 0);

    document.querySelectorAll(".cart-count").forEach((element) => {
      element.textContent = totalQuantity;

      element.setAttribute(
        "aria-label",
        `${totalQuantity} items in bag`
      );
    });
  }

  /* =======================================================
     12. TOAST NOTIFICATION
  ======================================================= */

  function showToast(message) {
    let toast = document.querySelector(".aurelle-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "aurelle-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");

      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("is-visible");

    clearTimeout(toast.hideTimeout);

    toast.hideTimeout = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3000);
  }

  /* =======================================================
     13. FILTER EVENTS
  ======================================================= */

  filterCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", applyFilters);
  });

  if (priceMinInput) {
    priceMinInput.addEventListener("input", applyFilters);
  }

  if (priceMaxInput) {
    priceMaxInput.addEventListener("input", applyFilters);
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", applyFilters);
  }

  /* =======================================================
     14. SEARCH
  ======================================================= */

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchTerm = searchInput.value.trim();

      const url = new URL(window.location.href);

      if (searchTerm) {
        url.searchParams.set("q", searchTerm);
      } else {
        url.searchParams.delete("q");
      }

      window.history.replaceState({}, "", url);

      applyFilters();
    });
  }

  /* =======================================================
     15. RESET FILTERS
  ======================================================= */

  function resetFilters() {
    filterCheckboxes.forEach((checkbox) => {
      checkbox.checked = false;
    });

    if (priceMinInput) {
      priceMinInput.value = "";
    }

    if (priceMaxInput) {
      priceMaxInput.value = "";
    }

    if (sortSelect) {
      sortSelect.value = "featured";
    }

    if (searchInput) {
      searchInput.value = "";
    }

    searchTerm = "";

    const url = new URL(window.location.href);
    url.searchParams.delete("q");

    window.history.replaceState({}, "", url);

    applyFilters();
  }

  if (resetFiltersButton) {
    resetFiltersButton.addEventListener("click", resetFilters);
  }

  productGrid.addEventListener("click", (event) => {
    if (event.target.closest("#shopEmptyReset")) {
      resetFilters();
    }
  });

  /* =======================================================
     16. MOBILE FILTER DRAWER
  ======================================================= */

  function openFilterDrawer() {
    if (!filterDrawer || !filterOverlay) return;

    filterDrawer.classList.add("is-open");
    filterOverlay.classList.add("is-visible");

    filterDrawer.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    if (mobileFilterButton) {
      mobileFilterButton.setAttribute("aria-expanded", "true");
    }
  }

  function closeFilterDrawer() {
    if (!filterDrawer || !filterOverlay) return;

    filterDrawer.classList.remove("is-open");
    filterOverlay.classList.remove("is-visible");

    filterDrawer.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    if (mobileFilterButton) {
      mobileFilterButton.setAttribute("aria-expanded", "false");
    }
  }

  if (mobileFilterButton) {
    mobileFilterButton.addEventListener(
      "click",
      openFilterDrawer
    );
  }

  if (filterCloseButton) {
    filterCloseButton.addEventListener(
      "click",
      closeFilterDrawer
    );
  }

  if (filterOverlay) {
    filterOverlay.addEventListener(
      "click",
      closeFilterDrawer
    );
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeFilterDrawer();
    }
  });

  /* =======================================================
     17. INITIALIZE
  ======================================================= */

  applyFilters();
  updateCartCount();
});
