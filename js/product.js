
/* =========================================================
   AURELLE FASHION — PRODUCT DETAILS ENGINE
   File: js/product.js
========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* -------------------------------------------------------
     1. CONFIGURATION
  ------------------------------------------------------- */

  const CART_KEY =
    window.AURELLE_CONFIG?.cart?.storageKey || "aurelle_cart";

  const MAX_QUANTITY =
    window.AURELLE_CONFIG?.cart?.maximumQuantity || 20;

  const SELECTORS = {
    mainImage: "#productGalleryMainImage",
    thumbnails: "#productGalleryThumbnails",

    category: "#productDetailCategory",
    title: "#productDetailTitle",
    price: "#productDetailPrice",
    oldPrice: "#productDetailOldPrice",
    badge: "#productDetailBadge",
    description: "#productDetailDescription",

    sizeOptions: "#productSizeOptions",
    colorOptions: "#productColorOptions",
    selectedSize: "#productSizeSelected",
    selectedColor: "#productColorSelected",

    quantity: "#productQuantityInput",
    decrease: "#productQuantityDecrease",
    increase: "#productQuantityIncrease",

    addToCart: "#productAddToCart",
    buyNow: "#productBuyNow",

    relatedProducts: "#relatedProductsGrid"
  };

  const getElement = selector =>
    document.querySelector(selector);

  /* -------------------------------------------------------
     2. PRODUCT DATA
  ------------------------------------------------------- */

  const products = Array.isArray(window.AURELLE_PRODUCTS)
    ? window.AURELLE_PRODUCTS
    : [];

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  const product = products.find(
    item => String(item.id) === String(productId)
  );

  let selectedSize = "";
  let selectedColor = "";
  let quantity = 1;

  /* -------------------------------------------------------
     3. SECURITY AND FORMATTING UTILITIES
  ------------------------------------------------------- */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return entities[character];
    });
  }

  function formatPrice(amount) {
    if (typeof window.AURELLE_FORMAT_CURRENCY === "function") {
      return window.AURELLE_FORMAT_CURRENCY(amount);
    }

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  function getProductImage(item) {
    return item.image || "assets/images/product-placeholder.jpg";
  }

  function getProductImages(item) {
    const images = Array.isArray(item.images)
      ? item.images.filter(Boolean)
      : [];

    const mainImage = getProductImage(item);

    if (!images.includes(mainImage)) {
      images.unshift(mainImage);
    }

    return [...new Set(images)];
  }

  /* -------------------------------------------------------
     4. CART UTILITIES
  ------------------------------------------------------- */

  function getCart() {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY));

      return Array.isArray(cart) ? cart : [];

    } catch (error) {
      console.error("Unable to read shopping cart:", error);
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));

      document.dispatchEvent(
        new CustomEvent("aurelle:cartUpdated", {
          detail: { cart }
        })
      );

      return true;

    } catch (error) {
      console.error("Unable to save shopping cart:", error);
      showToast("Unable to update your shopping bag.");
      return false;
    }
  }

  /* -------------------------------------------------------
     5. NOTIFICATION SYSTEM
  ------------------------------------------------------- */

  function showToast(message) {
    let toast = document.querySelector(".aurelle-product-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "aurelle-product-toast";

      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");

      Object.assign(toast.style, {
        position: "fixed",
        bottom: "25px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: "9999",
        background: "#2B1F1A",
        color: "#FAF6F0",
        padding: "14px 22px",
        borderRadius: "8px",
        fontSize: "14px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
        maxWidth: "90%",
        textAlign: "center"
      });

      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(toast.hideTimeout);

    toast.hideTimeout = setTimeout(() => {
      toast.style.display = "none";
    }, 2800);
  }

  /* -------------------------------------------------------
     6. PRODUCT NOT FOUND
  ------------------------------------------------------- */

  function renderProductNotFound() {
    const container = getElement("#productDetail");

    if (container) {
      container.innerHTML = `
        <div class="product-not-found">
          <h2>Product Not Found</h2>

          <p>
            This product may have been removed or the link
            may be incorrect.
          </p>

          <a href="shop.html" class="btn btn-primary">
            Return to Shop
          </a>
        </div>
      `;
    }

    document.title = "Product Not Found | Aurelle Fashion";
  }

  if (!product) {
    renderProductNotFound();
    return;
  }

  /* -------------------------------------------------------
     7. PRODUCT INFORMATION
  ------------------------------------------------------- */

  function renderProductInformation() {
    const category = getElement(SELECTORS.category);
    const title = getElement(SELECTORS.title);
    const price = getElement(SELECTORS.price);
    const oldPrice = getElement(SELECTORS.oldPrice);
    const badge = getElement(SELECTORS.badge);
    const description = getElement(SELECTORS.description);

    if (category) {
      category.textContent = product.category || "Fashion";
    }

    if (title) {
      title.textContent = product.name || "Fashion Product";
    }

    if (price) {
      price.textContent = formatPrice(product.price);
    }

    if (oldPrice) {
      const hasDiscount =
        Number(product.oldPrice) > Number(product.price);

      oldPrice.textContent = hasDiscount
        ? formatPrice(product.oldPrice)
        : "";

      oldPrice.style.display = hasDiscount ? "inline" : "none";
    }

    if (badge) {
      badge.textContent = product.badge || "";
      badge.style.display = product.badge ? "inline-flex" : "none";
    }

    if (description) {
      description.textContent =
        product.description ||
        "Discover this carefully selected piece from Aurelle Fashion.";
    }

    document.title =
      `${product.name || "Product"} | Aurelle Fashion`;
  }

  /* -------------------------------------------------------
     8. PRODUCT IMAGE GALLERY
  ------------------------------------------------------- */

  function renderGallery() {
    const mainImage = getElement(SELECTORS.mainImage);
    const thumbnails = getElement(SELECTORS.thumbnails);

    const images = getProductImages(product);

    if (mainImage) {
      mainImage.src = images[0];
      mainImage.alt = product.name || "Fashion product";
    }

    if (!thumbnails) return;

    thumbnails.innerHTML = images.map((image, index) => `
      <button
        type="button"
        class="product-gallery-thumbnail ${index === 0 ? "active" : ""}"
        data-gallery-index="${index}"
        aria-label="View product image ${index + 1}"
        aria-pressed="${index === 0}"
      >
        <img
          src="${escapeHTML(image)}"
          alt="${escapeHTML(product.name)} view ${index + 1}"
          loading="lazy"
        >
      </button>
    `).join("");

    thumbnails.querySelectorAll("[data-gallery-index]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.galleryIndex);

        if (!images[index] || !mainImage) return;

        mainImage.src = images[index];

        thumbnails.querySelectorAll(".product-gallery-thumbnail")
          .forEach(thumbnail => {
            thumbnail.classList.remove("active");
            thumbnail.setAttribute("aria-pressed", "false");
          });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
      });
    });
  }

  /* -------------------------------------------------------
     9. SIZE OPTIONS
  ------------------------------------------------------- */

  function renderSizeOptions() {
    const container = getElement(SELECTORS.sizeOptions);
    const selectedLabel = getElement(SELECTORS.selectedSize);

    const sizes = Array.isArray(product.sizes)
      ? product.sizes
      : [];

    if (!container) return;

    if (sizes.length === 0) {
      container.innerHTML = "";
      selectedSize = "";

      if (selectedLabel) {
        selectedLabel.textContent = "Not applicable";
      }

      return;
    }

    selectedSize = "";

    if (selectedLabel) {
      selectedLabel.textContent = "Select a size";
    }

    container.innerHTML = sizes.map(size => {
      const value = typeof size === "object" ? size.value : size;
      const label = typeof size === "object" ? size.label : size;

      return `
        <button
          type="button"
          class="product-size-option"
          data-size="${escapeHTML(value)}"
          aria-pressed="false"
        >
          ${escapeHTML(label)}
        </button>
      `;
    }).join("");

    container.querySelectorAll("[data-size]").forEach(button => {
      button.addEventListener("click", () => {
        selectedSize = button.dataset.size;

        container.querySelectorAll(".product-size-option")
          .forEach(option => {
            option.classList.remove("active");
            option.setAttribute("aria-pressed", "false");
          });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        if (selectedLabel) {
          selectedLabel.textContent = selectedSize;
        }
      });
    });
  }

  /* -------------------------------------------------------
     10. COLOR OPTIONS
  ------------------------------------------------------- */

  function renderColorOptions() {
    const container = getElement(SELECTORS.colorOptions);
    const selectedLabel = getElement(SELECTORS.selectedColor);

    const colors = Array.isArray(product.colors)
      ? product.colors
      : [];

    if (!container) return;

    if (colors.length === 0) {
      container.innerHTML = "";
      selectedColor = "";

      if (selectedLabel) {
        selectedLabel.textContent = "Not applicable";
      }

      return;
    }

    selectedColor = "";

    if (selectedLabel) {
      selectedLabel.textContent = "Select a colour";
    }

    container.innerHTML = colors.map(color => {
      const name = typeof color === "object" ? color.name : color;
      const hex = typeof color === "object" ? color.hex : "";

      return `
        <button
          type="button"
          class="product-color-option"
          data-color="${escapeHTML(name)}"
          aria-label="${escapeHTML(name)}"
          aria-pressed="false"
          title="${escapeHTML(name)}"
          ${hex ? `style="--swatch-color: ${escapeHTML(hex)}"` : ""}
        >
          ${
            hex
              ? '<span class="product-color-swatch"></span>'
              : `<span class="product-color-name">${escapeHTML(name)}</span>`
          }
        </button>
      `;
    }).join("");

    container.querySelectorAll("[data-color]").forEach(button => {
      button.addEventListener("click", () => {
        selectedColor = button.dataset.color;

        container.querySelectorAll(".product-color-option")
          .forEach(option => {
            option.classList.remove("active");
            option.setAttribute("aria-pressed", "false");
          });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        if (selectedLabel) {
          selectedLabel.textContent = selectedColor;
        }
      });
    });
  }

  /* -------------------------------------------------------
     11. STOCK MANAGEMENT
  ------------------------------------------------------- */

  function getAvailableStock() {
    const stock = Number(product.stock);

    return Number.isFinite(stock)
      ? Math.max(0, stock)
      : 99;
  }

  function updateStockDisplay() {
    const stock = getAvailableStock();

    const addButton = getElement(SELECTORS.addToCart);
    const buyButton = getElement(SELECTORS.buyNow);

    const outOfStock = stock <= 0;

    [addButton, buyButton].forEach(button => {
      if (!button) return;

      button.disabled = outOfStock;

      if (outOfStock) {
        button.textContent = "Out of Stock";
      }
    });

    const stockMessage = getElement("#productStockMessage");

    if (stockMessage) {
      stockMessage.textContent = outOfStock
        ? "Currently unavailable"
        : stock <= 5
          ? `Only ${stock} left in stock`
          : "In Stock";

      stockMessage.classList.toggle("out-of-stock", outOfStock);
    }
  }

  /* -------------------------------------------------------
     12. QUANTITY CONTROLS
  ------------------------------------------------------- */

  function updateQuantityDisplay() {
    const input = getElement(SELECTORS.quantity);

    if (input) {
      input.value = quantity;
    }
  }

  function setupQuantityControls() {
    const input = getElement(SELECTORS.quantity);
    const decrease = getElement(SELECTORS.decrease);
    const increase = getElement(SELECTORS.increase);

    const maximum = Math.min(
      getAvailableStock(),
      MAX_QUANTITY
    );

    quantity = maximum > 0 ? 1 : 0;

    if (input) {
      input.min = "1";
      input.max = String(maximum);
    }

    if (decrease) {
      decrease.addEventListener("click", () => {
        quantity = Math.max(1, quantity - 1);
        updateQuantityDisplay();
      });
    }

    if (increase) {
      increase.addEventListener("click", () => {
        quantity = Math.min(maximum, quantity + 1);
        updateQuantityDisplay();
      });
    }

    if (input) {
      input.addEventListener("change", () => {
        const requested = parseInt(input.value, 10);

        quantity = Number.isNaN(requested)
          ? 1
          : Math.max(1, Math.min(maximum, requested));

        updateQuantityDisplay();
      });
    }

    updateQuantityDisplay();
  }

  /* -------------------------------------------------------
     13. VALIDATE PRODUCT SELECTION
  ------------------------------------------------------- */

  function validateSelection() {
    const sizes = Array.isArray(product.sizes)
      ? product.sizes
      : [];

    const colors = Array.isArray(product.colors)
      ? product.colors
      : [];

    if (sizes.length > 0 && !selectedSize) {
      showToast("Please select a size first.");
      return false;
    }

    if (colors.length > 0 && !selectedColor) {
      showToast("Please select a colour first.");
      return false;
    }

    if (getAvailableStock() <= 0) {
      showToast("This product is currently out of stock.");
      return false;
    }

    if (quantity < 1) {
      showToast("Please select a valid quantity.");
      return false;
    }

    return true;
  }

  /* -------------------------------------------------------
     14. ADD PRODUCT TO CART
  ------------------------------------------------------- */

  function addProductToCart() {
    if (!validateSelection()) return false;

    const cart = getCart();

    const existingItem = cart.find(item =>
      String(item.id) === String(product.id) &&
      String(item.selectedSize || "") === String(selectedSize) &&
      String(item.selectedColor || "") === String(selectedColor)
    );

    const currentQuantity = existingItem
      ? Number(existingItem.quantity) || 0
      : 0;

    if (currentQuantity + quantity > getAvailableStock()) {
      showToast(
        `Only ${getAvailableStock()} units are available.`
      );

      return false;
    }

    if (existingItem) {
      existingItem.quantity = currentQuantity + quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        category: product.category || "",
        image: getProductImage(product),
        price: Number(product.price) || 0,
        quantity,
        selectedSize,
        selectedColor
      });
    }

    const saved = saveCart(cart);

    if (!saved) return false;

    showToast(`${product.name} added to your shopping bag.`);

    return true;
  }

  /* -------------------------------------------------------
     15. ADD TO CART BUTTON
  ------------------------------------------------------- */

  function setupAddToCart() {
    const button = getElement(SELECTORS.addToCart);

    if (!button) return;

    button.addEventListener("click", () => {
      addProductToCart();
    });
  }

  /* -------------------------------------------------------
     16. BUY NOW BUTTON
  ------------------------------------------------------- */

  function setupBuyNow() {
    const button = getElement(SELECTORS.buyNow);

    if (!button) return;

    button.addEventListener("click", () => {
      const success = addProductToCart();

      if (success) {
        window.location.href = "cart.html?checkout=1";
      }
    });
  }

  /* -------------------------------------------------------
     17. RELATED PRODUCTS
  ------------------------------------------------------- */

  function renderRelatedProducts() {
    const container = getElement(SELECTORS.relatedProducts);

    if (!container) return;

    const relatedProducts = products
      .filter(item =>
        String(item.id) !== String(product.id) &&
        item.category === product.category
      )
      .slice(0, 4);

    if (relatedProducts.length === 0) {
      container.innerHTML = `
        <p class="related-products-empty">
          More products coming soon.
        </p>
      `;

      return;
    }

    container.innerHTML = relatedProducts.map(item => `
      <article class="product-card">

        <a
          href="product.html?id=${encodeURIComponent(item.id)}"
          class="product-card-image"
        >
          <img
            src="${escapeHTML(getProductImage(item))}"
            alt="${escapeHTML(item.name)}"
            loading="lazy"
          >

          ${
            item.badge
              ? `<span class="product-card-badge">${escapeHTML(item.badge)}</span>`
              : ""
          }
        </a>

        <div class="product-card-content">

          <span class="product-card-category">
            ${escapeHTML(item.category || "Fashion")}
          </span>

          <h3 class="product-card-title">
            <a href="product.html?id=${encodeURIComponent(item.id)}">
              ${escapeHTML(item.name)}
            </a>
          </h3>

          <div class="product-card-price">
            <span>${formatPrice(item.price)}</span>

            ${
              Number(item.oldPrice) > Number(item.price)
                ? `<del>${formatPrice(item.oldPrice)}</del>`
                : ""
            }
          </div>

          <a
            href="product.html?id=${encodeURIComponent(item.id)}"
            class="btn btn-outline product-card-view-button"
          >
            View Product
          </a>

        </div>
      </article>
    `).join("");
  }

    /* -------------------------------------------------------
     18. PRODUCT ACCORDIONS
  ------------------------------------------------------- */

  function setupProductAccordions() {
    const toggles = document.querySelectorAll(
      ".product-details-toggle"
    );

    toggles.forEach(toggle => {
      toggle.addEventListener("click", () => {
        const content = toggle.nextElementSibling;

        if (
          !content ||
          !content.classList.contains("product-details-content")
        ) {
          return;
        }

        const isOpen =
          toggle.getAttribute("aria-expanded") === "true";

        toggle.setAttribute("aria-expanded", String(!isOpen));

        content.hidden = isOpen;

        toggle.classList.toggle("active", !isOpen);
      });
    });
  }

  /* -------------------------------------------------------
     19. INITIALIZE PRODUCT PAGE
  ------------------------------------------------------- */

  function initializeProductPage() {
    renderProductInformation();
    renderGallery();

    renderSizeOptions();
    renderColorOptions();

    setupQuantityControls();
    updateStockDisplay();

    setupAddToCart();
    setupBuyNow();

    renderRelatedProducts();
    setupProductAccordions();
  }

  initializeProductPage();

  console.info(
    `Aurelle product page loaded: ${product.name}`
  );

});