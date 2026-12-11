
/* =========================================================
   AURELLE FASHION
   CONTACT PAGE ENGINE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* -------------------------------------------------------
     1. PAGE CONFIGURATION
  ------------------------------------------------------- */

  const contactPage = document.querySelector(
    ".contact-page, #contactPage"
  );

  if (!contactPage) return;

  const CONFIG = window.AURELLE_CONFIG || {};

  const WHATSAPP_NUMBER = String(
    CONFIG.whatsapp || ""
  ).replace(/\D/g, "");

  const EMAIL_ADDRESS = CONFIG.email || "";


  /* -------------------------------------------------------
     2. DOM ELEMENTS
  ------------------------------------------------------- */

  const contactForm = contactPage.querySelector(
    "#contactForm"
  );

  const formMessage = contactPage.querySelector(
    "#contactFormMessage"
  );

  const submitButton = contactPage.querySelector(
    "#contactSubmitButton"
  );


  /* -------------------------------------------------------
     3. HELPER FUNCTIONS
  ------------------------------------------------------- */

  function showToast(message, type = "info") {
    if (typeof window.AURELLE_SHOW_TOAST === "function") {
      window.AURELLE_SHOW_TOAST(message, type);
    } else {
      alert(message);
    }
  }

  function cleanText(value) {
    return String(value || "").trim();
  }

  function showFormMessage(message, type = "success") {
    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.className =
      `contact-form-message ${type}`;

    formMessage.hidden = false;
  }


  /* -------------------------------------------------------
     4. CONTACT FORM VALIDATION
  ------------------------------------------------------- */

  function validateContactForm() {
    if (!contactForm) return false;

    if (!contactForm.reportValidity()) {
      return false;
    }

    const emailField = contactForm.querySelector(
      '[name="email"]'
    );

    if (emailField) {
      const email = cleanText(emailField.value);

      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        showFormMessage(
          "Please enter a valid email address.",
          "error"
        );

        emailField.focus();
        return false;
      }
    }

    return true;
  }


  /* -------------------------------------------------------
     5. COLLECT CONTACT FORM DATA
  ------------------------------------------------------- */

  function getContactFormData() {
    const formData = new FormData(contactForm);

    return {
      name: cleanText(formData.get("name")),
      email: cleanText(formData.get("email")),
      phone: cleanText(formData.get("phone")),
      subject: cleanText(formData.get("subject")),
      category: cleanText(formData.get("category")),
      message: cleanText(formData.get("message"))
    };
  }


  /* -------------------------------------------------------
     6. BUILD WHATSAPP ENQUIRY
  ------------------------------------------------------- */

  function buildWhatsAppMessage(data) {
    return [
      "AURELLE FASHION — NEW ENQUIRY",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "Not provided"}`,
      `Enquiry Type: ${data.category || "General enquiry"}`,
      `Subject: ${data.subject || "General enquiry"}`,
      "",
      "MESSAGE",
      data.message
    ].join("\n");
  }


  /* -------------------------------------------------------
     7. SUBMIT CONTACT FORM
  ------------------------------------------------------- */

  function submitContactForm(event) {
    event.preventDefault();

    if (!validateContactForm()) return;

    if (!WHATSAPP_NUMBER) {
      showFormMessage(
        "WhatsApp contact is not configured. Please use the email contact option.",
        "error"
      );

      return;
    }

    const data = getContactFormData();

    const message = buildWhatsAppMessage(data);

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    const whatsappWindow = window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    if (!whatsappWindow) {
      showFormMessage(
        "Your browser blocked the WhatsApp window. Allow pop-ups and try again.",
        "error"
      );

      return;
    }

    showFormMessage(
      "Your enquiry has been prepared. Complete sending it through WhatsApp.",
      "success"
    );

    contactForm.reset();

    showToast(
      "Your enquiry is ready to send through WhatsApp.",
      "success"
    );
  }


  /* -------------------------------------------------------
     8. CONTACT FORM EVENTS
  ------------------------------------------------------- */

  function setupContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener(
      "submit",
      submitContactForm
    );

    contactForm.querySelectorAll(
      "input, textarea, select"
    ).forEach(field => {
      field.addEventListener("input", () => {
        if (formMessage) {
          formMessage.hidden = true;
        }
      });
    });
  }


  /* -------------------------------------------------------
     9. WHATSAPP CONTACT BUTTONS
  ------------------------------------------------------- */

  function setupWhatsAppButtons() {
    if (!WHATSAPP_NUMBER) return;

    contactPage.querySelectorAll(
      "[data-contact-whatsapp]"
    ).forEach(link => {
      const message =
        link.dataset.message ||
        "Hello Aurelle Fashion, I would like to make an enquiry.";

      link.href =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }


  /* -------------------------------------------------------
     10. EMAIL CONTACT BUTTONS
  ------------------------------------------------------- */

  function setupEmailButtons() {
    if (!EMAIL_ADDRESS) return;

    contactPage.querySelectorAll(
      "[data-contact-email]"
    ).forEach(link => {
      const subject =
        link.dataset.subject ||
        "Aurelle Fashion Enquiry";

      link.href =
        `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}`;
    });
  }


  /* -------------------------------------------------------
     11. FAQ ACCORDION
  ------------------------------------------------------- */

  function setupFAQ() {
    const faqItems = contactPage.querySelectorAll(
      ".contact-faq-item"
    );

    faqItems.forEach(item => {
      const trigger = item.querySelector(
        ".contact-faq-question"
      );

      const answer = item.querySelector(
        ".contact-faq-answer"
      );

      if (!trigger || !answer) return;

      trigger.addEventListener("click", () => {
        const isOpen =
          trigger.getAttribute("aria-expanded") === "true";

        // Close other FAQ items.
        faqItems.forEach(otherItem => {
          if (otherItem === item) return;

          const otherTrigger = otherItem.querySelector(
            ".contact-faq-question"
          );

          const otherAnswer = otherItem.querySelector(
            ".contact-faq-answer"
          );

          if (!otherTrigger || !otherAnswer) return;

          otherTrigger.setAttribute(
            "aria-expanded",
            "false"
          );

          otherAnswer.hidden = true;
          otherItem.classList.remove("active");
        });

        trigger.setAttribute(
          "aria-expanded",
          String(!isOpen)
        );

        answer.hidden = isOpen;
        item.classList.toggle("active", !isOpen);
      });
    });
  }


  /* -------------------------------------------------------
     12. ENQUIRY CATEGORY INTERACTION
  ------------------------------------------------------- */

  function setupEnquiryCategory() {
    const categorySelect = contactPage.querySelector(
      "#contactCategory"
    );

    const subjectField = contactPage.querySelector(
      "#contactSubject"
    );

    if (!categorySelect || !subjectField) return;

    categorySelect.addEventListener("change", () => {
      const selectedCategory =
        categorySelect.value;

      if (!selectedCategory) return;

      if (!subjectField.value.trim()) {
        subjectField.value = selectedCategory;
      }
    });
  }


  /* -------------------------------------------------------
     13. CHARACTER COUNTER
  ------------------------------------------------------- */

  function setupMessageCharacterCounter() {
    const messageField = contactPage.querySelector(
      "#contactMessage"
    );

    const counter = contactPage.querySelector(
      "#contactCharacterCount"
    );

    if (!messageField || !counter) return;

    const maximum = Number(
      messageField.getAttribute("maxlength") || 1000
    );

    function updateCounter() {
      const length = messageField.value.length;

      counter.textContent = `${length}/${maximum}`;

      counter.classList.toggle(
        "limit-reached",
        length >= maximum
      );
    }

    messageField.addEventListener(
      "input",
      updateCounter
    );

    updateCounter();
  }


  /* -------------------------------------------------------
     14. INITIALIZE CONTACT PAGE
  ------------------------------------------------------- */

  function initializeContactPage() {
    setupContactForm();
    setupWhatsAppButtons();
    setupEmailButtons();
    setupFAQ();
    setupEnquiryCategory();
    setupMessageCharacterCounter();

    console.info("Aurelle Contact page initialized.");
  }

  initializeContactPage();

});
