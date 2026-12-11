/* =========================================================
   AURELLE FASHION — HEADER SCRIPT
   Mobile menu, search overlay and cart badge.
   Works with the markup in index.html / cart.html:
     [data-menu-open]       menu button
     [data-mobile-menu]     mobile menu panel
     [data-search-open]     search button
     [data-search-overlay]  search overlay
     [data-search-close]    search close button
     [data-cart-count]      cart badge
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const CART_KEY =
    (window.AURELLE_CONFIG &&
      window.AURELLE_CONFIG.cart &&
      window.AURELLE_CONFIG.cart.storageKey) ||
    "aurelle_cart";

  const menuButton = document.querySelector("[data-menu-open]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");

  const searchOverlay = document.querySelector("[data-search-overlay]");
  const searchOpenButtons = document.querySelectorAll("[data-search-open]");
  const searchCloseButton = document.querySelector("[data-search-close]");
  const searchForm = searchOverlay
    ? searchOverlay.querySelector("form")
    : null;
  const searchInput = searchForm
    ? searchForm.querySelector("input")
    : null;

  /* -------------------------------------------------------
     1. HIGHLIGHT THE CURRENT PAGE IN THE NAVIGATION
  ------------------------------------------------------- */

  const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

  document
    .querySelectorAll(".desktop-navigation a, .mobile-navigation a")
    .forEach(link => {
      const href = (link.getAttribute("href") || "").split("?")[0];
      link.classList.toggle("active", href === currentPage);
    });

  /* -------------------------------------------------------
     2. MOBILE MENU
  ------------------------------------------------------- */

  function isMenuOpen() {
    return Boolean(mobileMenu && mobileMenu.classList.contains("active"));
  }

  function setMenu(open) {
    if (!mobileMenu || !menuButton) return;

    mobileMenu.classList.toggle("active", open);
    menuButton.classList.toggle("active", open);

    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      setMenu(!isMenuOpen());
    });

    mobileMenu.addEventListener("click", event => {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("click", event => {
      if (
        isMenuOpen() &&
        !mobileMenu.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        setMenu(false);
      }
    });
  }

  /* -------------------------------------------------------
     3. SEARCH OVERLAY
  ------------------------------------------------------- */

  function openSearch() {
    if (!searchOverlay) return;

    setMenu(false);

    searchOverlay.classList.add("active");
    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 150);
  }

  function closeSearch() {
    if (!searchOverlay) return;

    searchOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  searchOpenButtons.forEach(button => {
    button.addEventListener("click", openSearch);
  });

  if (searchCloseButton) {
    searchCloseButton.addEventListener("click", closeSearch);
  }

  if (searchOverlay) {
    // Click on the dark backdrop closes the overlay
    searchOverlay.addEventListener("click", event => {
      if (event.target === searchOverlay) {
        closeSearch();
      }
    });
  }

  /* -------------------------------------------------------
     4. LIVE SEARCH SUGGESTIONS (uses products.js)
  ------------------------------------------------------- */

  function formatPrice(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  let resultsContainer = null;

  function getResultsContainer() {
    if (resultsContainer) return resultsContainer;

    const content = searchOverlay
      ? searchOverlay.querySelector(".search-overlay-content")
      : null;

    if (!content) return null;

    resultsContainer = document.createElement("div");
    resultsContainer.className = "search-results";
    resultsContainer.setAttribute("aria-live", "polite");

    const form = content.querySelector("form");

    if (form && form.nextSibling) {
      content.insertBefore(resultsContainer, form.nextSibling);
    } else {
      content.appendChild(resultsContainer);
    }

    return resultsContainer;
  }

  function renderSearchResults(query) {
    const container = getResultsContainer();

    if (!container) return;

    const text = query.trim().toLowerCase();
    const products = window.AURELLE_PRODUCTS || [];

    container.innerHTML = "";

    if (!text) return;

    const matches = products
      .filter(product =>
        [product.name, product.category, product.description]
          .join(" ")
          .toLowerCase()
          .includes(text)
      )
      .slice(0, 5);

    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = `No pieces found for "${query.trim()}".`;
      container.appendChild(empty);
      return;
    }

    matches.forEach(product => {
      const link = document.createElement("a");
      link.className = "search-result-item";
      link.href = `product.html?id=${encodeURIComponent(product.id)}`;

      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name;
      image.loading = "lazy";

      const name = document.createElement("span");
      name.className = "search-result-name";
      name.textContent = product.name;

      const price = document.createElement("span");
      price.className = "search-result-price";
      price.textContent = formatPrice(product.price);

      link.append(image, name, price);
      container.appendChild(link);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      renderSearchResults(searchInput.value);
    });
  }

  /* -------------------------------------------------------
     5. CART BADGE
  ------------------------------------------------------- */

  function updateCartCount() {
    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
      cart = [];
    }

    const total = Array.isArray(cart)
      ? cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
      : 0;

    document
      .querySelectorAll("[data-cart-count], .cart-count")
      .forEach(badge => {
        badge.textContent = total;
        badge.classList.toggle("is-empty", total === 0);
        badge.setAttribute("aria-label", `${total} items in bag`);
      });
  }

  updateCartCount();

  window.addEventListener("storage", updateCartCount);
  document.addEventListener("aurelle:cartUpdated", updateCartCount);
  document.addEventListener("aurelle:cart-updated", updateCartCount);

  /* -------------------------------------------------------
     6. ESCAPE KEY
  ------------------------------------------------------- */

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      setMenu(false);
      closeSearch();
    }
  });
});
