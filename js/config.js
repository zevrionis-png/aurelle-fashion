
/* =========================================================
   AURELLE FASHION — GLOBAL CONFIGURATION
   Central store settings and reusable utilities
========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. STORE INFORMATION
--------------------------------------------------------- */

window.AURELLE_CONFIG = {

  store: {
    name: "Aurelle Fashion",
    tagline: "Style That Speaks Without Words",
    description:
      "Discover thoughtfully selected fashion pieces designed for modern everyday elegance.",

    country: "Nigeria",
    currency: "NGN",
    locale: "en-NG",

    email: "",

    whatsapp: "+2349035958437",

    instagram: "",
    facebook: "",
    tiktok: ""
  },

  /* -------------------------------------------------------
     2. CURRENCY SETTINGS
  ------------------------------------------------------- */

  currency: {
    code: "NGN",
    locale: "en-NG",
    symbol: "₦",
    decimals: 2
  },

  /* -------------------------------------------------------
     3. SHIPPING SETTINGS
  ------------------------------------------------------- */

  shipping: {
    standardFee: 5000,
    freeShippingThreshold: 150000,

    estimatedDelivery: {
      local: "2–4 business days",
      nationwide: "3–7 business days"
    }
  },

  /* -------------------------------------------------------
     4. CART SETTINGS
  ------------------------------------------------------- */

  cart: {
    storageKey: "aurelle_cart",
    discountStorageKey: "aurelle_discount",
    maximumQuantity: 20
  },

  /* -------------------------------------------------------
     5. STORE DISPLAY SETTINGS
  ------------------------------------------------------- */

  display: {
    productsPerPage: 12,
    relatedProductsLimit: 4,
    featuredProductsLimit: 8,

    announcementMessages: [
      "Discover the latest collection",
      "Free shipping on qualifying orders",
      "Find your next favourite look"
    ]
  },

  /* -------------------------------------------------------
     6. BUSINESS INFORMATION
  ------------------------------------------------------- */

  business: {
    country: "Nigeria",
    currency: "NGN",
    supportHours: "Monday – Saturday, 9 AM – 5 PM"
  }

};


/* ---------------------------------------------------------
   7. CURRENCY FORMATTER
--------------------------------------------------------- */

window.AURELLE_FORMAT_CURRENCY = function (amount) {

  const value = Number(amount) || 0;

  return new Intl.NumberFormat(
    window.AURELLE_CONFIG.currency.locale,
    {
      style: "currency",
      currency: window.AURELLE_CONFIG.currency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }
  ).format(value);

};


/* ---------------------------------------------------------
   8. WHATSAPP LINK GENERATOR
--------------------------------------------------------- */

window.AURELLE_GET_WHATSAPP_LINK = function (message = "") {

  const number = window.AURELLE_CONFIG.store.whatsapp;

  if (!number) {
    return "";
  }

  const cleanNumber = number.replace(/\D/g, "");

  return (
    "https://wa.me/" +
    cleanNumber +
    "?text=" +
    encodeURIComponent(message)
  );

};


/* ---------------------------------------------------------
   9. EMAIL LINK GENERATOR
--------------------------------------------------------- */

window.AURELLE_GET_EMAIL_LINK = function (subject = "") {

  const email = window.AURELLE_CONFIG.store.email;

  if (!email) {
    return "";
  }

  return (
    "mailto:" +
    email +
    "?subject=" +
    encodeURIComponent(subject)
  );

};


/* ---------------------------------------------------------
   10. SHARED STORAGE HELPERS
--------------------------------------------------------- */

window.AURELLE_STORAGE = {

  get(key, fallback = null) {

    try {
      const saved = localStorage.getItem(key);

      return saved === null
        ? fallback
        : JSON.parse(saved);

    } catch (error) {
      console.error("Aurelle storage read error:", error);
      return fallback;
    }

  },

  set(key, value) {

    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;

    } catch (error) {
      console.error("Aurelle storage write error:", error);
      return false;
    }

  },

  remove(key) {

    try {
      localStorage.removeItem(key);
      return true;

    } catch (error) {
      console.error("Aurelle storage removal error:", error);
      return false;
    }

  }

};


/* ---------------------------------------------------------
   11. INITIALIZATION
--------------------------------------------------------- */

console.info("Aurelle Fashion configuration loaded.");
