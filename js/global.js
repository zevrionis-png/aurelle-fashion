/* =========================================================
   AURELLE FASHION
   GLOBAL WEBSITE ENGINE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* -------------------------------------------------------
     1. GLOBAL CONFIGURATION
  ------------------------------------------------------- */

  const CONFIG = window.AURELLE_CONFIG || {};

  /* -------------------------------------------------------
     2. HTML ESCAPING
  ------------------------------------------------------- */

  window.AURELLE_ESCAPE_HTML = function (value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];
    });
  };


  /* -------------------------------------------------------
     3. CURRENCY FORMATTING
  ------------------------------------------------------- */

  window.AURELLE_FORMAT_PRICE = function (amount) {
    if (typeof window.AURELLE_FORMAT_CURRENCY === "function") {
      return window.AURELLE_FORMAT_CURRENCY(amount);
    }

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  };


  /* -------------------------------------------------------
     4. TOAST NOTIFICATIONS
  ------------------------------------------------------- */

  function createToastContainer() {
    let container = document.querySelector(".aurelle-toast-container");

    if (!container) {
      container = document.createElement("div");
      container.className = "aurelle-toast-container";

      document.body.appendChild(container);
    }

    return container;
  }

  window.AURELLE_SHOW_TOAST = function (
    message,
    type = "success",
    duration = 3000
  ) {
    const container = createToastContainer();

    const toast = document.createElement("div");
    toast.className = `aurelle-toast aurelle-toast-${type}`;

    const icons = {
      success: "✓",
      error: "!",
      warning: "⚠",
      info: "i"
    };

    const icon = document.createElement("span");
    icon.className = "aurelle-toast-icon";
    icon.textContent = icons[type] || icons.info;

    const text = document.createElement("span");
    text.className = "aurelle-toast-message";
    text.textContent = message;

    toast.append(icon, text);
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    window.setTimeout(() => {
      toast.classList.remove("show");

      window.setTimeout(() => {
        toast.remove();
      }, 300);
    }, duration);
  };


  /* -------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
  ------------------------------------------------------- */

  function setupScrollReveal() {
    const elements = document.querySelectorAll(
      "[data-reveal], .reveal"
    );

    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach(element => {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    elements.forEach(element => {
      observer.observe(element);
    });
  }


  /* -------------------------------------------------------
     6. BACK TO TOP BUTTON
  ------------------------------------------------------- */

  function setupBackToTop() {
    const button = document.querySelector(
      "#backToTop, .back-to-top"
    );

    if (!button) return;

    function updateButton() {
      button.classList.toggle(
        "visible",
        window.scrollY > 450
      );
    }

    window.addEventListener("scroll", updateButton, {
      passive: true
    });

    button.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });

    updateButton();
  }


  /* -------------------------------------------------------
     7. HEADER SCROLL STATE
  ------------------------------------------------------- */

  function setupHeaderScrollState() {
    const header = document.querySelector(
      ".site-header, #siteHeader"
    );

    if (!header) return;

    function updateHeader() {
      header.classList.toggle(
        "scrolled",
        window.scrollY > 40
      );
    }

    window.addEventListener("scroll", updateHeader, {
      passive: true
    });

    updateHeader();
  }


  /* -------------------------------------------------------
     8. CURRENT YEAR
  ------------------------------------------------------- */

  function updateCurrentYear() {
    document.querySelectorAll(
      "[data-current-year], #currentYear"
    ).forEach(element => {
      element.textContent = new Date().getFullYear();
    });
  }


  /* -------------------------------------------------------
     9. EXTERNAL LINKS
  ------------------------------------------------------- */

  function secureExternalLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
      const rel = new Set(
        (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean)
      );

      rel.add("noopener");
      rel.add("noreferrer");

      link.setAttribute("rel", [...rel].join(" "));
    });
  }


  /* -------------------------------------------------------
     10. IMAGE LOADING FALLBACK
  ------------------------------------------------------- */

  function setupImageFallbacks() {
    document.querySelectorAll("img").forEach(image => {
      image.addEventListener("error", () => {
        image.classList.add("image-load-error");

        if (image.dataset.fallbackApplied) return;

        image.dataset.fallbackApplied = "true";

        image.removeAttribute("srcset");
        image.removeAttribute("sizes");
      });
    });
  }


  /* -------------------------------------------------------
     11. PREVENT EMPTY LINK JUMPS
  ------------------------------------------------------- */

  function setupEmptyLinks() {
    document.querySelectorAll('a[href="#"]').forEach(link => {
      link.addEventListener("click", event => {
        event.preventDefault();
      });
    });
  }


  /* -------------------------------------------------------
     12. FORM INPUT INTERACTIONS
  ------------------------------------------------------- */

  function setupFormInteractions() {
    document.querySelectorAll(
      ".form-group input, .form-group textarea, .form-group select"
    ).forEach(field => {

      function updateState() {
        const group = field.closest(".form-group");

        if (!group) return;

        group.classList.toggle(
          "has-value",
          Boolean(field.value.trim())
        );
      }

      field.addEventListener("input", updateState);
      field.addEventListener("change", updateState);

      updateState();
    });
  }


  /* -------------------------------------------------------
     13. WHATSAPP LINKS
  ------------------------------------------------------- */

  function setupWhatsAppLinks() {
    const whatsappNumber = CONFIG.store?.whatsapp || CONFIG.whatsapp || "";

    if (!whatsappNumber) return;

    document.querySelectorAll("[data-whatsapp-link]").forEach(link => {
      const message =
        link.dataset.whatsappMessage ||
        "Hello, I would like to make an enquiry.";

      const cleanNumber = String(whatsappNumber).replace(/\D/g, "");

      if (!cleanNumber) return;

      link.href =
        `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;

      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }


  /* -------------------------------------------------------
     14. EMAIL LINKS
  ------------------------------------------------------- */

  function setupEmailLinks() {
    const email = CONFIG.store?.email || CONFIG.email || "";

    if (!email) return;

    document.querySelectorAll("[data-email-link]").forEach(link => {
      const subject =
        link.dataset.emailSubject || "Aurelle Fashion Enquiry";

      link.href =
        `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    });
  }


  /* -------------------------------------------------------
     15. NETWORK STATUS
  ------------------------------------------------------- */

  function setupNetworkStatus() {
    const indicator = document.querySelector(
      "[data-network-status]"
    );

    if (!indicator) return;

    function updateNetworkStatus() {
      const online = navigator.onLine;

      indicator.textContent = online
        ? "You are online"
        : "You are offline";

      indicator.classList.toggle("online", online);
      indicator.classList.toggle("offline", !online);
    }

    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);

    updateNetworkStatus();
  }


  /* -------------------------------------------------------
     16. ACCESSIBILITY: KEYBOARD SUPPORT
  ------------------------------------------------------- */

  function setupKeyboardAccessibility() {
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;

      document.querySelectorAll(
        ".active, .is-open, .open"
      ).forEach(element => {
        if (
          element.matches(
            ".search-overlay, .cart-drawer, .mobile-nav"
          )
        ) {
          element.classList.remove(
            "active",
            "is-open",
            "open"
          );
        }
      });
    });
  }


  /* -------------------------------------------------------
     17. INITIALIZE GLOBAL FEATURES
  ------------------------------------------------------- */

  function initializeGlobalFeatures() {
    setupScrollReveal();
    setupBackToTop();
    setupHeaderScrollState();
    updateCurrentYear();
    secureExternalLinks();
    setupImageFallbacks();
    setupEmptyLinks();
    setupFormInteractions();
    setupWhatsAppLinks();
    setupEmailLinks();
    setupNetworkStatus();
    setupKeyboardAccessibility();

    console.info("Aurelle global engine initialized.");
  }

  initializeGlobalFeatures();

});