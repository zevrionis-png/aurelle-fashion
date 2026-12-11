
/* =========================================================
   AURELLE FASHION — HOMEPAGE ENGINE
   Featured Products + Quick Add to Cart
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const featuredContainer = document.querySelector("#homeFeaturedProducts, #featuredProductsGrid");

  if (!featuredContainer) return;

  /* =======================================================
     1. PRODUCT DATA
     Uses the shared catalogue from products.js
  ======================================================= */

  function getProducts() {
    if (typeof AURELLE_PRODUCTS !== "undefined") {
      return AURELLE_PRODUCTS;
    }

    return [];
  }

  const products = getProducts();

  const featuredProducts = products
    .filter((product) => product.featured === true)
    .slice(0, 4);


  /* =======================================================
     2. FORMAT PRICE
  ======================================================= */

  function formatPrice(price) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(price);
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
     4. RENDER PRODUCT CARDS
  ======================================================= */

  function renderProducts() {
    if (featuredProducts.length === 0) {
      featuredContainer.innerHTML = `
        <p class="empty-state">
          Featured products will appear here soon.
        </p>
      `;
      return;
    }

    featuredContainer.innerHTML = featuredProducts
      .map((product) => {
        const productId = escapeHTML(product.id);
        const productName = escapeHTML(product.name);
        const category = escapeHTML(product.category);
        const image = escapeHTML(product.image);
        const price = Number(product.price) || 0;

        const oldPrice =
          product.oldPrice && Number(product.oldPrice) > price
            ? Number(product.oldPrice)
            : null;

        const badge = product.badge
          ? `<span class="product-card-badge">${escapeHTML(product.badge)}</span>`
          : "";

        return `
          <article class="product-card">

            <div class="product-card-image-wrapper">

              <a href="product.html?id=${encodeURIComponent(product.id)}"
                 aria-label="View ${productName}">

                <img
                  src="${image}"
                  alt="${productName}"
                  class="product-card-image"
                  loading="lazy"
                >

              </a>

              ${badge}

              <div class="product-card-actions">

                <button
                  type="button"
                  data-quick-add
                  data-product-id="${productId}"
                >
                  Add to Bag
                </button>

                <a href="product.html?id=${encodeURIComponent(product.id)}">
                  View
                </a>

              </div>

            </div>

            <div class="product-card-info">

              <p class="product-card-category">
                ${category}
              </p>

              <h3 class="product-card-name">
                <a href="product.html?id=${encodeURIComponent(product.id)}">
                  ${productName}
                </a>
              </h3>

              <div class="product-card-price">

                <span>${formatPrice(price)}</span>

                ${
                  oldPrice
                    ? `<span class="product-card-old-price">${formatPrice(oldPrice)}</span>`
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
     5. ADD PRODUCT TO CART
  ======================================================= */

  function addToCart(productId) {
    const product = products.find(
      (item) => String(item.id) === String(productId)
    );

    if (!product) {
      showToast("Product could not be found.");
      return;
    }

    const CART_KEY = "aurelle_cart";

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
        category: product.category,
        quantity: 1
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    updateCartCount();

    document.dispatchEvent(
      new CustomEvent("aurelle:cartUpdated", { detail: { cart } })
    );

    showToast(`${product.name} added to your bag.`);
  }


  /* =======================================================
     6. CART COUNT UPDATE
  ======================================================= */

  function updateCartCount() {
    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem("aurelle_cart")) || [];
    } catch (error) {
      cart = [];
    }

    const totalQuantity = cart.reduce((total, item) => {
      return total + (Number(item.quantity) || 0);
    }, 0);

    document.querySelectorAll(".cart-count").forEach((element) => {
      element.textContent = totalQuantity;
      element.setAttribute("aria-label", `${totalQuantity} items in bag`);
    });
  }


  /* =======================================================
     7. TOAST MESSAGE
  ======================================================= */

  function showToast(message) {
    if (typeof window.AURELLE_SHOW_TOAST === "function") {
      window.AURELLE_SHOW_TOAST(message, "success");
      return;
    }

    let toast = document.querySelector(".aurelle-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "aurelle-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");

      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast.hideTimeout);

    toast.hideTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }


  /* =======================================================
     8. QUICK ADD EVENT
  ======================================================= */

  featuredContainer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quick-add]");

    if (!button) return;

    const productId = button.dataset.productId;

    addToCart(productId);
  });


  /* =======================================================
     9. INITIALIZE
  ======================================================= */

  renderProducts();
  updateCartCount();
});
