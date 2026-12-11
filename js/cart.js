
/* =========================================================
   AURELLE FASHION — CART MANAGEMENT ENGINE
   File: js/cart.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* -------------------------------------------------------
     1. CONFIGURATION
  ------------------------------------------------------- */

  const APP_CONFIG = window.AURELLE_CONFIG || {};

  const CART_KEY =
    APP_CONFIG.cart?.storageKey || "aurelle_cart";

  const DISCOUNT_KEY =
    APP_CONFIG.cart?.discountStorageKey || "aurelle_discount";

  const MAX_QUANTITY = Math.max(
    1,
    Number(APP_CONFIG.cart?.maximumQuantity) || 20
  );

  const CURRENCY =
    APP_CONFIG.currency?.code || "NGN";

  const LOCALE =
    APP_CONFIG.currency?.locale || "en-NG";

  const SHIPPING_FEE =
    Number(APP_CONFIG.shipping?.standardFee) || 5000;

  const FREE_SHIPPING_THRESHOLD =
    Number(APP_CONFIG.shipping?.freeShippingThreshold) || 150000;

  const DISCOUNT_CODES = {
    AURELLE10: {
      type: "percentage",
      value: 10
    },

    WELCOME15: {
      type: "percentage",
      value: 15
    },

    AURELLE5000: {
      type: "fixed",
      value: 5000
    }
  };

  const SELECTORS = {
    itemsList: "#cartItemsList",
    itemsCount: "#cartItemsCount",

    subtotal: "#cartSubtotal",
    shipping: "#cartShipping",
    discountAmount: "#cartDiscountAmount",
    total: "#cartTotal",

    discountForm: "#cartDiscountForm",
    discountInput: "#cartDiscountInput",
    discountMessage: "#cartDiscountMessage",

    checkoutButton: "#cartCheckoutButton",

    cartMain: "#cartMain",
    cartSummary: "#cartSummary",
    emptyState: "#cartEmptyState"
  };

  const getElement = selector =>
    document.querySelector(selector);

  /* -------------------------------------------------------
     2. STATE
  ------------------------------------------------------- */

  let cart = getCart();
  let appliedDiscount = getSavedDiscount();

  /* -------------------------------------------------------
     3. UTILITIES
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
    return new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency: CURRENCY,
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  function getProductById(productId) {
    if (typeof window.AURELLE_GET_PRODUCT === "function") {
      return window.AURELLE_GET_PRODUCT(productId) || null;
    }

    const products = window.AURELLE_PRODUCTS || [];

    return products.find(product =>
      String(product.id) === String(productId)
    ) || null;
  }

  function getAvailableStock(item) {
    const product = getProductById(item.id);

    if (!product || product.stock === undefined) {
      return MAX_QUANTITY;
    }

    return Math.max(0, Number(product.stock) || 0);
  }

  function getMaximumAllowedQuantity(item) {
    return Math.min(
      MAX_QUANTITY,
      getAvailableStock(item)
    );
  }

  function getItemKey(item) {
    return [
      String(item.id),
      String(item.selectedSize || ""),
      String(item.selectedColor || "")
    ].join("::");
  }

  function getCart() {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem(CART_KEY)
      );

      if (!Array.isArray(savedCart)) {
        return [];
      }

      return savedCart
        .filter(item =>
          item &&
          item.id !== undefined &&
          item.id !== null
        )
        .map(item => {
          const normalizedItem = {
            ...item,
            quantity: Math.max(
              1,
              Math.floor(Number(item.quantity) || 1)
            ),
            price: Math.max(
              0,
              Number(item.price) || 0
            )
          };

          const maximum = getMaximumAllowedQuantity(
            normalizedItem
          );

          normalizedItem.quantity = Math.min(
            normalizedItem.quantity,
            maximum
          );

          return normalizedItem;
        })
        .filter(item =>
          getMaximumAllowedQuantity(item) > 0
        );

    } catch (error) {
      console.error("Unable to load cart:", error);
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
      );

      document.dispatchEvent(
        new CustomEvent("aurelle:cartUpdated", {
          detail: { cart }
        })
      );

    } catch (error) {
      console.error("Unable to save cart:", error);
      showToast("Unable to save your shopping bag.");
    }
  }

  function getSavedDiscount() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(DISCOUNT_KEY)
      );

      if (!saved || !saved.code) {
        return null;
      }

      const code = String(saved.code).toUpperCase();
      const discount = DISCOUNT_CODES[code];

      if (!discount) {
        return null;
      }

      return {
        code,
        type: discount.type,
        value: discount.value
      };

    } catch {
      return null;
    }
  }

  function saveDiscount() {
    try {
      if (appliedDiscount) {
        localStorage.setItem(
          DISCOUNT_KEY,
          JSON.stringify(appliedDiscount)
        );
      } else {
        localStorage.removeItem(DISCOUNT_KEY);
      }
    } catch (error) {
      console.error("Unable to save discount:", error);
    }
  }

  function getCartItemCount() {
    return cart.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
  }

  function getSubtotal() {
    return cart.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  }

  /* -------------------------------------------------------
     4. DISCOUNT CALCULATION
  ------------------------------------------------------- */

  function getDiscountAmount(subtotal) {
    if (!appliedDiscount) {
      return 0;
    }

    const discount =
      DISCOUNT_CODES[appliedDiscount.code];

    if (!discount) {
      return 0;
    }

    let amount = 0;

    if (discount.type === "percentage") {
      amount = subtotal * (discount.value / 100);
    }

    if (discount.type === "fixed") {
      amount = discount.value;
    }

    return Math.min(
      subtotal,
      Math.max(0, amount)
    );
  }

  /* -------------------------------------------------------
     5. SHIPPING CALCULATION
  ------------------------------------------------------- */

  function getShippingFee(subtotal) {
    if (subtotal <= 0) {
      return 0;
    }

    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      return 0;
    }

    return SHIPPING_FEE;
  }

  /* -------------------------------------------------------
     6. TOTAL CALCULATION
  ------------------------------------------------------- */

  function getCartTotals() {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount(subtotal);
    const shipping = getShippingFee(subtotal);

    const total = Math.max(
      0,
      subtotal - discount + shipping
    );

    return {
      subtotal,
      discount,
      shipping,
      total
    };
  }

  /* -------------------------------------------------------
     7. CART ITEM TEMPLATE
  ------------------------------------------------------- */

  function renderCartItem(item) {
    const itemKey = getItemKey(item);

    const image =
      item.image ||
      "assets/images/product-placeholder.jpg";

    const productLink =
      `product.html?id=${encodeURIComponent(item.id)}`;

    const maximum = getMaximumAllowedQuantity(item);

    const variantParts = [];

    if (item.selectedSize) {
      variantParts.push(
        `<span>Size: ${escapeHTML(item.selectedSize)}</span>`
      );
    }

    if (item.selectedColor) {
      variantParts.push(
        `<span>Color: ${escapeHTML(item.selectedColor)}</span>`
      );
    }

    return `
      <article
        class="cart-item"
        data-cart-item-key="${escapeHTML(itemKey)}"
      >
        <a
          href="${productLink}"
          class="cart-item-image"
          aria-label="View ${escapeHTML(item.name)}"
        >
          <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(item.name)}"
            loading="lazy"
          >
        </a>

        <div class="cart-item-details">

          <div class="cart-item-top">

            <div class="cart-item-information">

              <span class="cart-item-category">
                ${escapeHTML(item.category || "Fashion")}
              </span>

              <h3 class="cart-item-name">
                <a href="${productLink}">
                  ${escapeHTML(item.name || "Fashion Product")}
                </a>
              </h3>

              ${
                variantParts.length
                  ? `
                    <div class="cart-item-variant">
                      ${variantParts.join("")}
                    </div>
                  `
                  : ""
              }

            </div>

            <div class="cart-item-price">
              ${formatPrice(item.price * item.quantity)}
            </div>

          </div>

          <div class="cart-item-bottom">

            <div
              class="cart-quantity"
              aria-label="Product quantity"
            >

              <button
                type="button"
                data-cart-action="decrease"
                data-cart-item-key="${escapeHTML(itemKey)}"
                aria-label="Decrease quantity"
                ${item.quantity <= 1 ? "disabled" : ""}
              >
                −
              </button>

              <input
                type="number"
                min="1"
                max="${maximum}"
                step="1"
                value="${item.quantity}"
                data-cart-quantity-input="${escapeHTML(itemKey)}"
                aria-label="Quantity"
              >

              <button
                type="button"
                data-cart-action="increase"
                data-cart-item-key="${escapeHTML(itemKey)}"
                aria-label="Increase quantity"
                ${item.quantity >= maximum ? "disabled" : ""}
              >
                +
              </button>

            </div>

            <button
              type="button"
              class="cart-item-remove"
              data-cart-action="remove"
              data-cart-item-key="${escapeHTML(itemKey)}"
              aria-label="Remove ${escapeHTML(item.name)}"
            >
              Remove
            </button>

          </div>

        </div>
      </article>
    `;
  }

  /* -------------------------------------------------------
     8. RENDER CART ITEMS
  ------------------------------------------------------- */

  function renderCartItems() {
    const container = getElement(
      SELECTORS.itemsList
    );

    if (!container) {
      return;
    }

    if (cart.length === 0) {
      container.innerHTML = "";
      return;
    }

    container.innerHTML = cart
      .map(renderCartItem)
      .join("");
  }

  /* -------------------------------------------------------
     9. UPDATE CART COUNT
  ------------------------------------------------------- */

  function updateCartCount() {
    const count = getCartItemCount();

    const countElements = document.querySelectorAll(
      "[data-cart-count], .cart-count, #headerCartCount"
    );

    countElements.forEach(element => {
      element.textContent = count;

      element.setAttribute(
        "aria-label",
        `${count} items in cart`
      );

      element.classList.toggle(
        "is-empty",
        count === 0
      );
    });

    const itemsCount = getElement(
      SELECTORS.itemsCount
    );

    if (itemsCount) {
      itemsCount.textContent =
        `${count} ${count === 1 ? "item" : "items"}`;
    }
  }

  /* -------------------------------------------------------
     10. UPDATE ORDER SUMMARY
  ------------------------------------------------------- */

  function updateOrderSummary() {
    const totals = getCartTotals();

    const subtotalElement =
      getElement(SELECTORS.subtotal);

    const shippingElement =
      getElement(SELECTORS.shipping);

    const discountElement =
      getElement(SELECTORS.discountAmount);

    const totalElement =
      getElement(SELECTORS.total);

    if (subtotalElement) {
      subtotalElement.textContent =
        formatPrice(totals.subtotal);
    }

    if (shippingElement) {
      shippingElement.textContent =
        totals.shipping === 0 && totals.subtotal > 0
          ? "Free"
          : formatPrice(totals.shipping);
    }

    if (discountElement) {
      discountElement.textContent =
        totals.discount > 0
          ? `−${formatPrice(totals.discount)}`
          : formatPrice(0);
    }

    if (totalElement) {
      totalElement.textContent =
        formatPrice(totals.total);
    }

    const input = getElement(
      SELECTORS.discountInput
    );

    if (input && appliedDiscount) {
      input.value = appliedDiscount.code;
    }
  }

  /* -------------------------------------------------------
     11. EMPTY CART STATE
  ------------------------------------------------------- */

  function updateEmptyCartState() {
    const cartMain =
      getElement(SELECTORS.cartMain);

    const cartSummary =
      getElement(SELECTORS.cartSummary);

    const emptyState =
      getElement(SELECTORS.emptyState);

    const isEmpty = cart.length === 0;

    if (cartMain) {
      cartMain.style.display =
        isEmpty ? "none" : "";
    }

    if (cartSummary) {
      cartSummary.style.display =
        isEmpty ? "none" : "";
    }

    if (emptyState) {
      emptyState.style.display =
        isEmpty ? "flex" : "none";
    }
  }

  /* -------------------------------------------------------
     12. CART TOAST
  ------------------------------------------------------- */

  function showToast(message) {
    let toast = document.querySelector(".cart-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "cart-toast";
      toast.setAttribute("role", "status");

      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast.timeout);

    toast.timeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  /* -------------------------------------------------------
     13. FIND CART ITEM
  ------------------------------------------------------- */

  function findCartItem(itemKey) {
    return cart.find(item =>
      getItemKey(item) === itemKey
    );
  }

  /* -------------------------------------------------------
     14. CHANGE QUANTITY
  ------------------------------------------------------- */

  function changeQuantity(itemKey, amount) {
    const item = findCartItem(itemKey);

    if (!item) {
      return;
    }

    const newQuantity = item.quantity + amount;
    const maximum = getMaximumAllowedQuantity(item);

    if (newQuantity < 1) {
      return;
    }

    if (newQuantity > maximum) {
      showToast(
        maximum === MAX_QUANTITY
          ? `Maximum quantity is ${MAX_QUANTITY}.`
          : `Only ${maximum} available in stock.`
      );

      return;
    }

    item.quantity = newQuantity;

    saveCart();
    renderCart();
  }

  /* -------------------------------------------------------
     15. SET QUANTITY
  ------------------------------------------------------- */

  function setQuantity(itemKey, requestedQuantity) {
    const item = findCartItem(itemKey);

    if (!item) {
      return;
    }

    const maximum = getMaximumAllowedQuantity(item);

    let quantity = Math.floor(
      Number(requestedQuantity)
    );

    if (!Number.isFinite(quantity) || quantity < 1) {
      quantity = 1;
    }

    if (quantity > maximum) {
      quantity = maximum;

      showToast(
        maximum === MAX_QUANTITY
          ? `Maximum quantity is ${MAX_QUANTITY}.`
          : `Only ${maximum} available in stock.`
      );
    }

    if (maximum < 1) {
      removeItem(itemKey);
      return;
    }

    item.quantity = quantity;

    saveCart();
    renderCart();
  }

  /* -------------------------------------------------------
     16. REMOVE ITEM
  ------------------------------------------------------- */

  function removeItem(itemKey) {
    const item = findCartItem(itemKey);

    if (!item) {
      return;
    }

    cart = cart.filter(cartItem =>
      getItemKey(cartItem) !== itemKey
    );

    saveCart();
    renderCart();

    showToast(
      `${item.name} removed from your bag.`
    );
  }

  /* -------------------------------------------------------
     17. CART EVENT HANDLERS
  ------------------------------------------------------- */

  function setupCartEvents() {
    const container = getElement(
      SELECTORS.itemsList
    );

    if (!container) {
      return;
    }

    container.addEventListener("click", event => {
      const button = event.target.closest(
        "[data-cart-action]"
      );

      if (!button) {
        return;
      }

      const action = button.dataset.cartAction;
      const itemKey = button.dataset.cartItemKey;

      if (action === "increase") {
        changeQuantity(itemKey, 1);
      }

      if (action === "decrease") {
        changeQuantity(itemKey, -1);
      }

      if (action === "remove") {
        removeItem(itemKey);
      }
    });

    container.addEventListener("change", event => {
      const input = event.target.closest(
        "[data-cart-quantity-input]"
      );

      if (!input) {
        return;
      }

      setQuantity(
        input.dataset.cartQuantityInput,
        input.value
      );
    });
  }

  /* -------------------------------------------------------
     18. APPLY DISCOUNT CODE
  ------------------------------------------------------- */

  function applyDiscountCode(code) {
    const normalizedCode = String(code || "")
      .trim()
      .toUpperCase();

    if (!normalizedCode) {
      showDiscountMessage(
        "Enter a discount code.",
        "error"
      );

      return;
    }

    const discount =
      DISCOUNT_CODES[normalizedCode];

    if (!discount) {
      showDiscountMessage(
        "This discount code is not valid.",
        "error"
      );

      return;
    }

    if (getSubtotal() <= 0) {
      showDiscountMessage(
        "Add products to your bag before applying a discount.",
        "error"
      );

      return;
    }

    appliedDiscount = {
      code: normalizedCode,
      type: discount.type,
      value: discount.value
    };

    saveDiscount();
    updateOrderSummary();

    showDiscountMessage(
      `${normalizedCode} applied successfully.`,
      "success"
    );
  }

  function showDiscountMessage(message, type) {
    const element = getElement(
      SELECTORS.discountMessage
    );

    if (!element) {
      showToast(message);
      return;
    }

    element.textContent = message;

    element.className =
      `cart-discount-message ${type}`;
  }

  function setupDiscountForm() {
    const form = getElement(
      SELECTORS.discountForm
    );

    const input = getElement(
      SELECTORS.discountInput
    );

    if (!form || !input) {
      return;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();

      applyDiscountCode(input.value);
    });
  }


  /* -------------------------------------------------------
     19. VALIDATE SAVED DISCOUNT
  ------------------------------------------------------- */

  function validateDiscount() {
    if (cart.length === 0) {
      appliedDiscount = null;
      saveDiscount();
      return;
    }

    if (
      appliedDiscount &&
      !DISCOUNT_CODES[appliedDiscount.code]
    ) {
      appliedDiscount = null;
      saveDiscount();
    }
  }

  /* -------------------------------------------------------
     20. CHECKOUT BUTTON
  ------------------------------------------------------- */

  function setupCheckoutButton() {
    const button = getElement(
      SELECTORS.checkoutButton
    );

    if (!button) {
      return;
    }

    button.addEventListener("click", event => {
      if (cart.length === 0) {
        event.preventDefault();

        showToast(
          "Your shopping bag is empty."
        );

        return;
      }

      window.location.href = "checkout.html";
    });
  }

  /* -------------------------------------------------------
     21. RENDER CART
  ------------------------------------------------------- */

  function renderCart() {
    validateDiscount();

    renderCartItems();
    updateCartCount();
    updateOrderSummary();
    updateEmptyCartState();
  }

  /* -------------------------------------------------------
     22. LISTEN FOR CART UPDATES
  ------------------------------------------------------- */

  window.addEventListener("storage", event => {
    if (
      event.key === CART_KEY ||
      event.key === null
    ) {
      cart = getCart();
      renderCart();
    }

    if (
      event.key === DISCOUNT_KEY ||
      event.key === null
    ) {
      appliedDiscount = getSavedDiscount();
      renderCart();
    }
  });

  document.addEventListener(
    "aurelle:cartUpdated",
    event => {
      if (event.detail?.cart) {
        cart = getCart();
        renderCart();
      }
    }
  );

  /* -------------------------------------------------------
     23. INITIALIZE
  ------------------------------------------------------- */

  function initializeCart() {
    setupCartEvents();
    setupDiscountForm();
    setupCheckoutButton();

    // Save normalized cart data.
    saveCart();

    renderCart();

    // Support Buy Now from product.html?id=...&checkout=1
    const params = new URLSearchParams(
      window.location.search
    );

    if (
      params.get("checkout") === "1" &&
      cart.length > 0
    ) {
      window.location.href = "checkout.html";
    }
  }

  initializeCart();

});
