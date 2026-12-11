
/* =========================================================
   AURELLE FASHION — CHECKOUT ENGINE
   Integrated with config.js and cart.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* -------------------------------------------------------
     1. CONFIGURATION
  ------------------------------------------------------- */

  const CONFIG = window.AURELLE_CONFIG || {};

  const CART_KEY = CONFIG.cart?.storageKey || "aurelle_cart";
  const DISCOUNT_KEY =
    CONFIG.cart?.discountStorageKey || "aurelle_discount";

  const SHIPPING_FEE = Number(
    CONFIG.shipping?.standardFee ?? 5000
  );

  const FREE_SHIPPING_THRESHOLD = Number(
    CONFIG.shipping?.freeShippingThreshold ?? 150000
  );

  const WHATSAPP_NUMBER = String(
    CONFIG.store?.whatsapp || ""
  ).replace(/\D/g, "");

  const checkoutForm = document.querySelector("#checkoutForm");

  if (!checkoutForm) return;

  /* -------------------------------------------------------
     2. DOM ELEMENTS
  ------------------------------------------------------- */

  const orderItems = document.querySelector("#checkoutOrderItems");
  const subtotalElement = document.querySelector("#checkoutSubtotal");
  const shippingElement = document.querySelector("#checkoutShipping");
  const discountElement = document.querySelector("#checkoutDiscount");
  const totalElement = document.querySelector("#checkoutTotal");

  const placeOrderButton = document.querySelector(
    "#checkoutPlaceOrder"
  );

  const successMessage = document.querySelector(
    "#checkoutSuccessMessage"
  );

  /* -------------------------------------------------------
     3. DISCOUNT CODES
  ------------------------------------------------------- */

  const DISCOUNT_CODES = {
    AURELLE10: { type: "percentage", value: 10 },
    WELCOME15: { type: "percentage", value: 15 },
    AURELLE5000: { type: "fixed", value: 5000 }
  };

  /* -------------------------------------------------------
     4. HELPERS
  ------------------------------------------------------- */

  function formatCurrency(amount) {
    if (typeof window.AURELLE_FORMAT_CURRENCY === "function") {
      return window.AURELLE_FORMAT_CURRENCY(amount);
    }

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function showToast(message) {
    if (typeof window.AURELLE_SHOW_TOAST === "function") {
      window.AURELLE_SHOW_TOAST(message);
    } else {
      alert(message);
    }
  }

  /* -------------------------------------------------------
     5. LOAD CART
  ------------------------------------------------------- */

  function loadCart() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]"
      );

      if (!Array.isArray(saved)) return [];

      return saved.filter(item =>
        item &&
        item.id !== undefined &&
        Number(item.quantity) > 0
      );
    } catch {
      return [];
    }
  }

  /* -------------------------------------------------------
     6. LOAD DISCOUNT
  ------------------------------------------------------- */

  function loadDiscount() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(DISCOUNT_KEY) || "null"
      );

      if (!saved?.code) return null;

      const code = String(saved.code).toUpperCase();
      const definition = DISCOUNT_CODES[code];

      if (!definition) return null;

      return {
        code,
        type: definition.type,
        value: definition.value
      };
    } catch {
      return null;
    }
  }

  /* -------------------------------------------------------
     7. CALCULATE TOTALS
  ------------------------------------------------------- */

  function calculateTotals(cart) {
    const subtotal = cart.reduce((total, item) => {
      return total +
        Number(item.price || 0) *
        Number(item.quantity || 0);
    }, 0);

    const shipping = subtotal <= 0
      ? 0
      : subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_FEE;

    const discount = loadDiscount();

    let discountAmount = 0;

    if (discount && subtotal > 0) {
      if (discount.type === "percentage") {
        discountAmount =
          subtotal * (discount.value / 100);
      }

      if (discount.type === "fixed") {
        discountAmount = discount.value;
      }
    }

    discountAmount = Math.min(subtotal, discountAmount);

    return {
      subtotal,
      shipping,
      discountAmount,
      total: Math.max(
        0,
        subtotal - discountAmount + shipping
      )
    };
  }

  /* -------------------------------------------------------
     8. RENDER ORDER ITEMS
  ------------------------------------------------------- */

  function renderOrderItems(cart) {
    if (!orderItems) return;

    if (!cart.length) {
      orderItems.innerHTML = `
        <div class="checkout-empty">
          <p>Your shopping bag is empty.</p>
          <a href="shop.html">Continue shopping</a>
        </div>
      `;

      if (placeOrderButton) {
        placeOrderButton.disabled = true;
      }

      return;
    }

    orderItems.innerHTML = cart.map(item => {
      const name = escapeHTML(item.name || "Fashion item");
      const image = escapeHTML(item.image || "");
      const quantity = Number(item.quantity || 1);
      const price = Number(item.price || 0);

      return `
        <div class="checkout-order-item">
          <div class="checkout-order-item-image">
            <img src="${image}" alt="${name}" loading="lazy">
            <span class="checkout-order-item-quantity">
              ${quantity}
            </span>
          </div>

          <div class="checkout-order-item-info">
            <h4 class="checkout-order-item-name">${name}</h4>

            ${
              item.selectedSize
                ? `<p class="checkout-order-item-variant">Size: ${escapeHTML(item.selectedSize)}</p>`
                : ""
            }

            ${
              item.selectedColor
                ? `<p class="checkout-order-item-variant">Color: ${escapeHTML(item.selectedColor)}</p>`
                : ""
            }
          </div>

          <strong class="checkout-order-item-price">
            ${formatCurrency(price * quantity)}
          </strong>
        </div>
      `;
    }).join("");

    if (placeOrderButton) {
      placeOrderButton.disabled = false;
    }
  }

  /* -------------------------------------------------------
     9. RENDER TOTALS
  ------------------------------------------------------- */

  function renderTotals(cart) {
    const totals = calculateTotals(cart);

    if (subtotalElement) {
      subtotalElement.textContent =
        formatCurrency(totals.subtotal);
    }

    if (shippingElement) {
      shippingElement.textContent =
        totals.shipping === 0 && totals.subtotal > 0
          ? "Free"
          : formatCurrency(totals.shipping);
    }

    if (discountElement) {
      discountElement.textContent =
        `−${formatCurrency(totals.discountAmount)}`;
    }

    if (totalElement) {
      totalElement.textContent =
        formatCurrency(totals.total);
    }
  }

  /* -------------------------------------------------------
     10. PAYMENT METHOD
  ------------------------------------------------------- */

  function getSelectedPaymentMethod() {
    const selected = document.querySelector(
      'input[name="paymentMethod"]:checked'
    );

    return selected ? selected.value : "";
  }

  /* -------------------------------------------------------
     11. VALIDATE FORM
  ------------------------------------------------------- */

  function validateCheckoutForm() {
    if (!checkoutForm.reportValidity()) {
      return false;
    }

    if (!getSelectedPaymentMethod()) {
      showToast("Please select a payment method.");
      return false;
    }

    return true;
  }

  /* -------------------------------------------------------
     12. CUSTOMER INFORMATION
  ------------------------------------------------------- */

  function getCustomerInformation() {
    const formData = new FormData(checkoutForm);

    return {
      fullName: String(formData.get("fullName") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      state: String(formData.get("state") || "").trim(),
      postalCode: String(formData.get("postalCode") || "").trim(),
      deliveryNote: String(
        formData.get("deliveryNote") || ""
      ).trim(),
      paymentMethod: getSelectedPaymentMethod()
    };
  }

  /* -------------------------------------------------------
     13. ORDER REFERENCE
  ------------------------------------------------------- */

  function generateOrderReference() {
    const date = new Date();

    const datePart = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("");

    const randomPart = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();

    return `AUR-${datePart}-${randomPart}`;
  }

  /* -------------------------------------------------------
     14. BUILD WHATSAPP MESSAGE
  ------------------------------------------------------- */

  function buildOrderMessage(reference, customer, cart, totals) {
    const lines = [
      "NEW ORDER — AURELLE FASHION",
      "",
      `Order Reference: ${reference}`,
      "",
      "CUSTOMER DETAILS",
      `Name: ${customer.fullName}`,
      `Email: ${customer.email}`,
      `Phone: ${customer.phone}`,
      "",
      "DELIVERY ADDRESS",
      customer.address,
      `${customer.city}, ${customer.state}`,
      customer.postalCode
        ? `Postal Code: ${customer.postalCode}`
        : "",
      "",
      "ORDER ITEMS",
      ...cart.map((item, index) => {
        const variant = [
          item.selectedSize
            ? `Size: ${item.selectedSize}`
            : "",
          item.selectedColor
            ? `Color: ${item.selectedColor}`
            : ""
        ].filter(Boolean).join(", ");

        return [
          `${index + 1}. ${item.name}`,
          variant ? `   ${variant}` : "",
          `   Quantity: ${item.quantity}`,
          `   Price: ${formatCurrency(
            Number(item.price) * Number(item.quantity)
          )}`
        ].filter(Boolean).join("\n");
      }),
      "",
      `Subtotal: ${formatCurrency(totals.subtotal)}`,
      `Shipping: ${
        totals.shipping === 0
          ? "Free"
          : formatCurrency(totals.shipping)
      }`,
      `Discount: ${formatCurrency(totals.discountAmount)}`,
      `TOTAL: ${formatCurrency(totals.total)}`,
      "",
      `Payment Method: ${customer.paymentMethod}`,
      customer.deliveryNote
        ? `Delivery Note: ${customer.deliveryNote}`
        : "",
      "",
      "Please confirm this order and provide payment instructions."
    ];

    return lines.filter(Boolean).join("\n");
  }

  /* -------------------------------------------------------
     15. SAVE ORDER RECORD
  ------------------------------------------------------- */

  function saveOrderRecord(order) {
    try {
      const existing = JSON.parse(
        localStorage.getItem("aurelle_orders") || "[]"
      );

      const orders = Array.isArray(existing) ? existing : [];

      orders.unshift(order);

      localStorage.setItem(
        "aurelle_orders",
        JSON.stringify(orders.slice(0, 50))
      );

      return true;
    } catch (error) {
      console.error("Order record error:", error);
      return false;
    }
  }

  /* -------------------------------------------------------
     16. SUBMIT ORDER
  ------------------------------------------------------- */

  function submitOrder() {
    const cart = loadCart();

    if (!cart.length) {
      showToast("Your shopping bag is empty.");
      return;
    }

    if (!validateCheckoutForm()) return;

    if (!WHATSAPP_NUMBER) {
      showToast("Ordering is temporarily unavailable. Please contact the store.");
      console.warn("Set store.whatsapp in js/config.js (e.g. 2348012345678).");
      return;
    }

    const customer = getCustomerInformation();
    const totals = calculateTotals(cart);
    const reference = generateOrderReference();

    const order = {
      reference,
      customer,
      items: cart,
      totals,
      status: "Pending confirmation",
      createdAt: new Date().toISOString()
    };

    const message = buildOrderMessage(
      reference,
      customer,
      cart,
      totals
    );

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    // Open synchronously from the submit interaction.
    const whatsappWindow = window.open(
      whatsappURL,
      "_blank"
    );

    if (!whatsappWindow) {
      showToast(
        "The WhatsApp window could not be opened. Please allow pop-ups and try again."
      );
      return;
    }

    saveOrderRecord(order);

    if (successMessage) {
      successMessage.hidden = false;
      successMessage.classList.add("active");
      successMessage.textContent =
        `Order ${reference} prepared. Complete your order through WhatsApp.`;
    }

    showToast("Your order details are ready.");
  }

  /* -------------------------------------------------------
     17. FORM SUBMISSION
  ------------------------------------------------------- */

  checkoutForm.addEventListener("submit", event => {
    event.preventDefault();
    submitOrder();
  });

  /* -------------------------------------------------------
     18. INITIALIZATION
  ------------------------------------------------------- */

  function initializeCheckout() {
    const cart = loadCart();

    renderOrderItems(cart);
    renderTotals(cart);

    if (!cart.length) {
      showToast("Add products to your bag before checking out.");
    }
  }

  initializeCheckout();

  document.addEventListener("aurelle:cartUpdated", () => {
  const cart = loadCart();

  renderOrderItems(cart);
  renderTotals(cart);
});

  window.addEventListener("storage", event => {
    if (event.key === CART_KEY || event.key === DISCOUNT_KEY) {
      const cart = loadCart();

      renderOrderItems(cart);
      renderTotals(cart);
    }
  });

  console.info("Aurelle checkout engine initialized.");

});
