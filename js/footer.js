
/* =========================================================
   AURELLE FASHION — FOOTER INTERACTIONS
   Newsletter Demo + Mobile Footer Accordion
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =======================================================
     1. FOOTER ACCORDIONS
  ======================================================= */

  const footerAccordions = document.querySelectorAll(".footer-accordion");
  const mobileBreakpoint = window.matchMedia("(max-width: 768px)");

  function setupFooterAccordions() {
    footerAccordions.forEach((accordion) => {
      const toggle = accordion.querySelector(".footer-accordion-toggle");
      const content = accordion.querySelector(".footer-accordion-content");

      if (!toggle || !content) return;

      if (!toggle.dataset.initialized) {
        toggle.dataset.initialized = "true";

        toggle.addEventListener("click", () => {
          if (!mobileBreakpoint.matches) return;

          const isExpanded =
            toggle.getAttribute("aria-expanded") === "true";

          toggle.setAttribute("aria-expanded", String(!isExpanded));
          content.hidden = isExpanded;

          accordion.classList.toggle("is-open", !isExpanded);
        });
      }

      if (mobileBreakpoint.matches) {
        toggle.setAttribute("aria-expanded", "false");
        content.hidden = true;
        accordion.classList.remove("is-open");
      } else {
        toggle.setAttribute("aria-expanded", "true");
        content.hidden = false;
        accordion.classList.remove("is-open");
      }
    });
  }

  setupFooterAccordions();

  mobileBreakpoint.addEventListener("change", setupFooterAccordions);


  /* =======================================================
     2. NEWSLETTER FORM
  ======================================================= */

  const newsletterForm = document.querySelector(
    "[data-newsletter-form], .newsletter-form"
  );

  if (newsletterForm) {
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const submitButton = newsletterForm.querySelector('button[type="submit"]');
    const messageElement = newsletterForm.querySelector(
      "[data-newsletter-message], .newsletter-message"
    );

    const buttonOriginalHTML = submitButton ? submitButton.innerHTML : "";

    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!emailInput || !messageElement) return;

      const email = emailInput.value.trim();

      messageElement.textContent = "";
      messageElement.className = "newsletter-message";

      if (!email) {
        messageElement.textContent = "Please enter your email address.";
        messageElement.classList.add("error");
        emailInput.focus();
        return;
      }

      if (!emailInput.checkValidity()) {
        messageElement.textContent = "Please enter a valid email address.";
        messageElement.classList.add("error");
        emailInput.focus();
        return;
      }

      /*
        DEMO MODE:
        This form validates the email and displays a success message.
        It does not send or store the email address.

        Connect a backend or email marketing service when
        real newsletter subscriptions are required.
      */

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Subscribed";
      }

      messageElement.textContent =
        "Thank you for subscribing to Aurelle Fashion updates.";

      messageElement.classList.add("success");

      newsletterForm.reset();

      setTimeout(() => {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = buttonOriginalHTML;
        }
      }, 2500);
    });
  }


  /* =======================================================
     3. FOOTER COPYRIGHT YEAR
  ======================================================= */

  document
    .querySelectorAll(".footer-year, [data-current-year]")
    .forEach((element) => {
      element.textContent = new Date().getFullYear();
    });


  /* =======================================================
     4. SOCIAL LINKS (from js/config.js)
  ======================================================= */

  const storeSettings =
    (window.AURELLE_CONFIG && window.AURELLE_CONFIG.store) || {};

  document.querySelectorAll("[data-social-link]").forEach((link) => {
    const network = link.dataset.socialLink;
    const url = storeSettings[network];

    if (url) {
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      // No address set in config.js: hide the link instead of leaving a dead "#"
      link.hidden = true;
    }
  });
});
