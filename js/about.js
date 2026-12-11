
/* =========================================================
   AURELLE FASHION
   ABOUT PAGE ENGINE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* -------------------------------------------------------
     1. PAGE CONFIGURATION
  ------------------------------------------------------- */

  const aboutPage = document.querySelector(
    ".about-page, #aboutPage"
  );

  if (!aboutPage) return;


  /* -------------------------------------------------------
     2. ANIMATED STATISTICS
  ------------------------------------------------------- */

  function animateCounter(element) {
    if (element.dataset.animated === "true") return;

    element.dataset.animated = "true";

    const target = Number(element.dataset.count || 0);
    const duration = Number(
      element.dataset.duration || 1800
    );

    const suffix = element.dataset.suffix || "";
    const prefix = element.dataset.prefix || "";

    if (!Number.isFinite(target)) return;

    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth ease-out animation
      const easedProgress = 1 - Math.pow(1 - progress, 4);

      const currentValue = Math.floor(
        target * easedProgress
      );

      element.textContent =
        prefix +
        currentValue.toLocaleString() +
        suffix;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent =
          prefix + target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(updateCounter);
  }


  /* -------------------------------------------------------
     3. OBSERVE STATISTICS
  ------------------------------------------------------- */

  function setupStatistics() {
    const counters = aboutPage.querySelectorAll(
      "[data-count]"
    );

    if (!counters.length) return;

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.5
      }
    );

    counters.forEach(counter => {
      observer.observe(counter);
    });
  }


  /* -------------------------------------------------------
     4. ABOUT SECTION NAVIGATION
  ------------------------------------------------------- */

  function setupSectionNavigation() {
    const links = aboutPage.querySelectorAll(
      'a[href^="#"]'
    );

    links.forEach(link => {
      link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        if (history.replaceState) {
          history.replaceState(null, "", targetId);
        }
      });
    });
  }


  /* -------------------------------------------------------
     5. ACTIVE SECTION TRACKING
  ------------------------------------------------------- */

  function setupActiveSectionTracking() {
    const sections = aboutPage.querySelectorAll(
      "[data-about-section]"
    );

    const links = aboutPage.querySelectorAll(
      "[data-about-nav]"
    );

    if (!sections.length || !links.length) return;

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const sectionId = entry.target.id;

          links.forEach(link => {
            const isActive =
              link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        threshold: 0.35,
        rootMargin: "-15% 0px -45% 0px"
      }
    );

    sections.forEach(section => {
      observer.observe(section);
    });
  }


  /* -------------------------------------------------------
     6. STORY ACCORDION
  ------------------------------------------------------- */

  function setupStoryAccordion() {
    const triggers = aboutPage.querySelectorAll(
      "[data-story-toggle]"
    );

    triggers.forEach(trigger => {
      trigger.addEventListener("click", () => {
        const targetId = trigger.dataset.storyToggle;

        if (!targetId) return;

        const content = document.getElementById(targetId);

        if (!content) return;

        const isExpanded =
          trigger.getAttribute("aria-expanded") === "true";

        trigger.setAttribute(
          "aria-expanded",
          String(!isExpanded)
        );

        content.hidden = isExpanded;

        trigger.classList.toggle("active", !isExpanded);
      });
    });
  }


  /* -------------------------------------------------------
     7. TESTIMONIAL SLIDER
  ------------------------------------------------------- */

  function setupTestimonialSlider() {
    const slider = aboutPage.querySelector(
      "[data-testimonial-slider]"
    );

    if (!slider) return;

    const slides = Array.from(
      slider.querySelectorAll("[data-testimonial-slide]")
    );

    const previousButton = slider.querySelector(
      "[data-testimonial-prev]"
    );

    const nextButton = slider.querySelector(
      "[data-testimonial-next]"
    );

    const indicators = slider.querySelector(
      "[data-testimonial-indicators]"
    );

    if (!slides.length) return;

    let currentIndex = 0;

    function renderSlide(index) {
      currentIndex =
        (index + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === currentIndex;

        slide.hidden = !active;
        slide.setAttribute(
          "aria-hidden",
          String(!active)
        );
      });

      if (previousButton) {
        previousButton.disabled = slides.length <= 1;
      }

      if (nextButton) {
        nextButton.disabled = slides.length <= 1;
      }

      if (indicators) {
        indicators.querySelectorAll("button").forEach(
          (button, buttonIndex) => {
            const active = buttonIndex === currentIndex;

            button.classList.toggle("active", active);

            button.setAttribute(
              "aria-current",
              active ? "true" : "false"
            );
          }
        );
      }
    }

    if (indicators) {
      indicators.innerHTML = slides.map((_, index) => `
        <button
          type="button"
          aria-label="Show testimonial ${index + 1}"
          aria-current="${index === 0 ? "true" : "false"}"
          class="${index === 0 ? "active" : ""}"
          data-testimonial-indicator="${index}"
        ></button>
      `).join("");

      indicators.addEventListener("click", event => {
        const button = event.target.closest(
          "[data-testimonial-indicator]"
        );

        if (!button) return;

        renderSlide(Number(
          button.dataset.testimonialIndicator
        ));
      });
    }

    previousButton?.addEventListener("click", () => {
      renderSlide(currentIndex - 1);
    });

    nextButton?.addEventListener("click", () => {
      renderSlide(currentIndex + 1);
    });

    renderSlide(0);
  }


  /* -------------------------------------------------------
     8. INITIALIZE ABOUT PAGE
  ------------------------------------------------------- */

  function initializeAboutPage() {
    setupStatistics();
    setupSectionNavigation();
    setupActiveSectionTracking();
    setupStoryAccordion();
    setupTestimonialSlider();

    console.info("Aurelle About page initialized.");
  }

  initializeAboutPage();

});
