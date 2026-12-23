/**
 * Socialbound Marketing — Shared Chrome, Navigation, Rolling CTAs & Forms
 * Works directly over file:// (no fetch(), no ES module imports).
 * Heavy home-page GSAP/Lenis choreography lives in js/home-motion.js.
 */
(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const isHomePage = document.body.getAttribute("data-page") === "home";

  const config = window.SOCIALBOUND_CONFIG || {
    brandName: "Socialbound Marketing",
    remoteNote: "Fully remote & paperless digital marketing agency.",
    contact: {
      email: "hello@example.com",
      whatsappNumber: "[WhatsApp Number]",
      whatsappUrl: "",
      phone: "[Phone Number]",
      bookingUrl: "",
      bookingLabel: "Book a Consultation"
    },
    social: { instagram: "#", facebook: "#", whatsapp: "#" },
    isDemo: true
  };

  const NAV_ITEMS = [
    { label: "Home", href: "index.html", key: "home" },
    { label: "About Us", href: "about.html", key: "about" },
    { label: "Services", href: "services.html", key: "services" },
    { label: "Our Work", href: "work.html", key: "work" },
    { label: "Careers", href: "careers.html", key: "careers" },
    { label: "Contact Us", href: "contact.html", key: "contact" }
  ];

  const ICONS = {
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.2V10H7v4h3v6h4v-6h3l.6-4H14V8.4c0-.3.1-.4.4-.4Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3a8.5 8.5 0 1 1 15.7-4.4Z"/><path d="M9.1 8.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.8 4.2 3.8 2.1.8 2.5.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.7-.4l-1.5-.7c-.2-.1-.4-.1-.5.1l-.7.9c-.1.1-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.2-.4.1-.2 0-.3 0-.5l-.7-1.6Z"/></svg>',
    themeToggle: `<svg class="theme-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <mask id="sb-moon-mask">
        <rect x="0" y="0" width="24" height="24" fill="white"/>
        <circle class="theme-icon__cut" cx="24" cy="4" r="7.5" fill="black"/>
      </mask>
      <circle class="theme-icon__core" cx="12" cy="12" r="5" fill="currentColor" mask="url(#sb-moon-mask)"/>
      <g class="theme-icon__rays" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
        <line x1="12" y1="2.2" x2="12" y2="4.2"/>
        <line x1="12" y1="19.8" x2="12" y2="21.8"/>
        <line x1="2.2" y1="12" x2="4.2" y2="12"/>
        <line x1="19.8" y1="12" x2="21.8" y2="12"/>
        <line x1="5.1" y1="5.1" x2="6.5" y2="6.5"/>
        <line x1="17.5" y1="17.5" x2="18.9" y2="18.9"/>
        <line x1="5.1" y1="18.9" x2="6.5" y2="17.5"/>
        <line x1="17.5" y1="6.5" x2="18.9" y2="5.1"/>
      </g>
    </svg>`
  };

  function getActiveTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function syncThemeLogos(theme) {
    document.querySelectorAll("[data-theme-logo]").forEach((img) => {
      const lightSrc = img.getAttribute("data-logo-light") || "assets/logo-green.png";
      const darkSrc = img.getAttribute("data-logo-dark") || "assets/logo-cream.png";
      const target = theme === "dark" ? darkSrc : lightSrc;
      if (img.getAttribute("src") !== target) {
        img.setAttribute("src", target);
      }
    });
  }

  function syncThemeButtonLabel(theme) {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const nextLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    btn.setAttribute("aria-label", nextLabel);
    btn.setAttribute("title", nextLabel);
  }

  function applyTheme(theme, persist) {
    const resolved = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", resolved);
    if (persist) {
      try {
        localStorage.setItem("sb_theme", resolved);
      } catch (e) {}
    }
    syncThemeLogos(resolved);
    syncThemeButtonLabel(resolved);
  }

  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    // Ensure initial logos and aria-label match saved theme on load
    applyTheme(getActiveTheme(), false);
    if (!btn) return;

    btn.addEventListener("click", () => {
      const current = getActiveTheme();
      const next = current === "dark" ? "light" : "dark";
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const commit = () => applyTheme(next, true);

      if (prefersReduced || typeof document.startViewTransition !== "function") {
        commit();
        return;
      }

      const rect = btn.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.classList.add("is-theme-transitioning");
      let transition;
      try {
        transition = document.startViewTransition(commit);
      } catch (e) {
        root.classList.remove("is-theme-transitioning");
        commit();
        return;
      }

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${Math.ceil(endRadius)}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 700,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)"
            }
          );
        })
        .catch(() => {});

      transition.finished.finally(() => {
        root.classList.remove("is-theme-transitioning");
      });
    });

    // Keep synced across browser tabs if changed elsewhere
    window.addEventListener("storage", (e) => {
      if (e.key === "sb_theme" && (e.newValue === "light" || e.newValue === "dark")) {
        applyTheme(e.newValue, false);
      }
    });
  }

  function rollLabel(text) {
    return `<span class="btn-roll"><span class="btn-roll__text">${text}</span><span class="btn-roll__clone" aria-hidden="true">${text}</span></span>`;
  }

  function getCurrentPageKey() {
    const bodyPage = document.body.getAttribute("data-page");
    if (bodyPage) return bodyPage;
    const path = window.location.pathname.split("/").pop() || "index.html";
    const match = NAV_ITEMS.find((item) => item.href.toLowerCase() === path.toLowerCase());
    return match ? match.key : "home";
  }

  function isPlaceholderUrl(url) {
    if (!url || typeof url !== "string") return true;
    const trimmed = url.trim();
    return (
      trimmed === "" ||
      trimmed === "#" ||
      trimmed.includes("[") ||
      trimmed.toLowerCase().includes("example.com")
    );
  }

  function buildHeader() {
    const mount = document.getElementById("site-header-mount");
    if (!mount) return;

    const currentKey = getCurrentPageKey();

    const navHtml = NAV_ITEMS.map((item) => {
      const currentAttr = item.key === currentKey ? ' aria-current="page"' : "";
      return `<a href="${item.href}" class="pill-nav__link"${currentAttr}>${item.label}</a>`;
    }).join("");

    const mobileNavHtml = NAV_ITEMS.map((item) => {
      const currentAttr = item.key === currentKey ? ' aria-current="page"' : "";
      return `<a href="${item.href}" class="mobile-sheet__link"${currentAttr}><span>${item.label}</span>${ICONS.arrowUpRight}</a>`;
    }).join("");

    mount.innerHTML = `
      <a class="skip-link" href="#main-content">Skip to main content</a>
      <div class="pill-header-wrap" id="pill-header-wrap">
        <header class="pill-header" id="site-header">
          <a href="index.html" class="pill-brand" aria-label="${config.brandName} — Home">
            <img src="assets/logo-cream.png" alt="${config.brandName}" width="1192" height="284" data-theme-logo data-logo-light="assets/logo-cream.png" data-logo-dark="assets/logo-cream.png">
          </a>

          <nav class="pill-nav" aria-label="Primary navigation">
            ${navHtml}
          </nav>

          <div class="pill-actions">
            <button
              type="button"
              class="theme-toggle"
              id="theme-toggle"
              aria-label="${getActiveTheme() === "dark" ? "Switch to light theme" : "Switch to dark theme"}"
            >
              ${ICONS.themeToggle}
            </button>
            <a href="contact.html" class="pill-btn pill-btn--cream pill-btn--sm pill-cta" data-magnetic>
              ${rollLabel("Let's Talk")}
              ${ICONS.arrowRight}
            </a>
            <button
              type="button"
              class="pill-menu-btn"
              aria-label="Open menu"
              aria-expanded="false"
              aria-controls="mobile-drawer"
              id="menu-toggle"
            >
              <span></span>
              <span></span>
            </button>
          </div>
        </header>
      </div>

      <div class="mobile-sheet" id="mobile-drawer" aria-hidden="true">
        <div class="mobile-sheet__card">
          <div class="mobile-sheet__top">
            <a href="index.html" class="pill-brand" aria-label="${config.brandName} — Home">
              <img src="assets/logo-cream.png" alt="${config.brandName}" width="1192" height="284">
            </a>
            <button type="button" class="pill-menu-btn is-close" aria-label="Close menu" aria-expanded="true" id="menu-close">
              <span></span>
              <span></span>
            </button>
          </div>

          <nav class="mobile-sheet__nav" aria-label="Mobile navigation">
            ${mobileNavHtml}
          </nav>

          <div class="mobile-sheet__bottom">
            <a href="contact.html" class="pill-btn pill-btn--cream mobile-sheet__cta">
              <span>Let's Talk</span>
              ${ICONS.arrowRight}
            </a>
            <div class="footer-socials" style="margin-top:0">
              <a href="${config.social.instagram || "#"}" class="social-pill" data-demo-link="Instagram" aria-label="Instagram">${ICONS.instagram}</a>
              <a href="${config.social.facebook || "#"}" class="social-pill" data-demo-link="Facebook" aria-label="Facebook">${ICONS.facebook}</a>
              <a href="${config.contact.whatsappUrl || "#"}" class="social-pill" data-demo-link="WhatsApp" aria-label="WhatsApp">${ICONS.whatsapp}</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function buildFooter() {
    const mount = document.getElementById("site-footer-mount");
    if (!mount) return;

    const currentKey = getCurrentPageKey();
    const year = new Date().getFullYear();

    const pageLinks = NAV_ITEMS.map((item) => {
      const currentAttr = item.key === currentKey ? ' aria-current="page"' : "";
      return `<li><a href="${item.href}" class="footer-pill-link"${currentAttr}>${item.label}</a></li>`;
    }).join("");

    mount.innerHTML = `
      <footer class="modern-footer-shell" data-footer-shell>
        <div class="modern-footer" data-footer-card>
          <div class="modern-footer__top">
            <div class="modern-footer__brand">
              <a href="index.html" class="modern-footer__logo" aria-label="${config.brandName} — Home">
                <img src="assets/logo-cream.png" alt="${config.brandName}" width="1192" height="284" data-theme-logo data-logo-light="assets/logo-cream.png" data-logo-dark="assets/logo-cream.png">
              </a>
              <p class="modern-footer__tagline">${config.remoteNote}</p>
              <div class="footer-socials" aria-label="Social media">
                <a href="${config.social.instagram || "#"}" class="social-pill" data-demo-link="Instagram" aria-label="Instagram">${ICONS.instagram}</a>
                <a href="${config.social.facebook || "#"}" class="social-pill" data-demo-link="Facebook" aria-label="Facebook">${ICONS.facebook}</a>
                <a href="${config.contact.whatsappUrl || "#"}" class="social-pill" data-demo-link="WhatsApp" aria-label="WhatsApp">${ICONS.whatsapp}</a>
              </div>
            </div>

            <div class="modern-footer__cta-block">
              <span class="footer-kicker">Start Something Strategic</span>
              <p class="modern-footer__headline" data-footer-headline>Ready to move your brand forward?</p>
              <a href="contact.html" class="pill-btn pill-btn--cream" data-magnetic>
                ${rollLabel("Let's Talk About Your Business")}
                ${ICONS.arrowRight}
              </a>
            </div>
          </div>

          <div class="modern-footer__mid">
            <div class="modern-footer__col">
              <h2 class="footer-kicker">Navigation</h2>
              <ul class="footer-pill-list">
                ${pageLinks}
              </ul>
            </div>

            <div class="modern-footer__col">
              <h2 class="footer-kicker">Direct Contact (Demo)</h2>
              <ul class="footer-contact-list">
                <li><a href="mailto:${config.contact.email}" data-demo-link="Email (${config.contact.email})">${config.contact.email}</a></li>
                <li><a href="${config.contact.whatsappUrl || "#"}" data-demo-link="WhatsApp (${config.contact.whatsappNumber})">WhatsApp: ${config.contact.whatsappNumber}</a></li>
                <li><a href="tel:${config.contact.phone}" data-demo-link="Phone (${config.contact.phone})">${config.contact.phone}</a></li>
                <li><a href="${config.contact.bookingUrl || "#"}" data-demo-link="Consultation booking">${config.contact.bookingLabel}</a></li>
              </ul>
            </div>
          </div>

          <div class="modern-footer__bottom">
            <span>&copy; ${year} ${config.brandName}. Demo website preview.</span>
            <span class="footer-demo-chip">Placeholders active &middot; Fully remote</span>
          </div>
        </div>
      </footer>

      <a
        href="${config.contact.whatsappUrl || "#"}"
        class="wa-float-pill"
        data-demo-link="WhatsApp direct contact"
        aria-label="Contact Socialbound on WhatsApp"
      >
        ${ICONS.whatsapp}
      </a>

      <div class="toast" id="demo-toast" role="status" aria-live="polite" aria-atomic="true"></div>
    `;
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("demo-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  function hydrateConfigFields() {
    document.querySelectorAll("[data-config-text]").forEach((el) => {
      const path = el.getAttribute("data-config-text").split(".");
      let value = config;
      for (const part of path) {
        value = value && value[part];
      }
      if (typeof value === "string") el.textContent = value;
    });

    document.querySelectorAll("[data-config-href]").forEach((el) => {
      const key = el.getAttribute("data-config-href");
      if (key === "email") el.setAttribute("href", `mailto:${config.contact.email}`);
      if (key === "phone") el.setAttribute("href", `tel:${config.contact.phone}`);
      if (key === "whatsapp") el.setAttribute("href", config.contact.whatsappUrl || "#");
      if (key === "booking") el.setAttribute("href", config.contact.bookingUrl || "#");
    });
  }

  function initDemoLinks() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-demo-link]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const isPlaceholder =
        isPlaceholderUrl(href) ||
        (href.startsWith("mailto:") && href.toLowerCase().includes("example.com")) ||
        (href.startsWith("tel:") && href.includes("["));

      if (config.isDemo && isPlaceholder) {
        event.preventDefault();
        const label = link.getAttribute("data-demo-link") || "Link";
        showToast(`Demo link — ${label} will be connected with live details.`);
      }
    });
  }

  function initHeaderScroll() {
    const header = document.getElementById("site-header");
    if (!header) return;
    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initMobileMenu() {
    const openBtn = document.getElementById("menu-toggle");
    const closeBtn = document.getElementById("menu-close");
    const drawer = document.getElementById("mobile-drawer");
    if (!openBtn || !closeBtn || !drawer) return;

    let lastFocused = null;

    function openDrawer() {
      lastFocused = document.activeElement;
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (window.__sbLenis && typeof window.__sbLenis.stop === "function") {
        window.__sbLenis.stop();
      }
      closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (window.__sbLenis && typeof window.__sbLenis.start === "function") {
        window.__sbLenis.start();
      }
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", (event) => {
      if (event.target === drawer) closeDrawer();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    drawer.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", () => {
        if (!link.hasAttribute("data-demo-link")) {
          document.body.style.overflow = "";
        }
      });
    });
  }

  function ensureCurtain() {
    let curtain = document.getElementById("page-curtain");
    if (!curtain) {
      curtain = document.createElement("div");
      curtain.id = "page-curtain";
      curtain.className = "page-curtain";
      curtain.setAttribute("aria-hidden", "true");
      document.body.appendChild(curtain);
    }
    return curtain;
  }

  function initPageTransition() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const curtain = ensureCurtain();

    // Cleanly reset curtain on Back/Forward cache restore
    window.addEventListener("pageshow", () => {
      curtain.classList.remove("is-entering");
      document.body.classList.remove("is-leaving");
    });

    if (prefersReduced) return;

    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (!link || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.hasAttribute("data-demo-link") || link.target === "_blank") return;

      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (!href.endsWith(".html")) return;

      const currentPath = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
      if (href.toLowerCase() === currentPath) return;

      // Smooth visual curtain wipe, short duration, never strands navigation
      event.preventDefault();
      curtain.classList.add("is-entering");
      window.setTimeout(() => {
        window.location.href = href;
      }, 240);
    });
  }

  function initRevealObserver() {
    if (isHomePage) return; // home-motion.js handles home reveals
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    window.setTimeout(() => {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add("is-revealed");
        }
      });
    }, 1200);
  }

  /* Legacy inner-page helpers preserved untouched */
  function initProcessLine() {
    const section = document.querySelector("[data-process-section]");
    if (!section) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      section.style.setProperty("--process-progress", "1");
      return;
    }
    let ticking = false;
    function update() {
      ticking = false;
      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight;
      const start = viewH * 0.82;
      const end = viewH * 0.25;
      const total = Math.max(rect.height + (start - end), 1);
      const progress = Math.min(Math.max((start - rect.top) / total, 0.08), 1);
      section.style.setProperty("--process-progress", progress.toFixed(3));
    }
    update();
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  function initServiceRows() {
    document.querySelectorAll(".service-row").forEach((row) => {
      const trigger = row.querySelector(".service-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const isOpen = row.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function initFaqAccordions() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        items.forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-open");
            const otherBtn = other.querySelector(".faq-trigger");
            if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    });
  }

  function initForms() {
    const forms = document.querySelectorAll("form[data-demo-form]");
    if (!forms.length) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setError(field, message) {
      const wrapper = field.closest(".field, .m-field");
      const errorEl = wrapper ? wrapper.querySelector(".field-error") : null;
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (errorEl) errorEl.textContent = message || "";
    }

    function validateField(field) {
      const value = field.value.trim();
      const label = field.getAttribute("data-label") || "This field";
      if (field.required && field.type !== "file" && !value) {
        setError(field, `${label} is required.`);
        return false;
      }
      if (field.type === "email" && value && !emailRegex.test(value)) {
        setError(field, "Please enter a valid email address.");
        return false;
      }
      if (field.type === "url" && value && !/^https?:\/\//i.test(value) && !value.includes(".")) {
        setError(field, "Please enter a valid website or profile link.");
        return false;
      }
      setError(field, "");
      return true;
    }

    forms.forEach((form) => {
      const status = form.querySelector(".form-status");
      const fields = Array.from(form.querySelectorAll("input, select, textarea"));
      fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
          if (field.getAttribute("aria-invalid") === "true") validateField(field);
        });
      });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        let firstInvalid = null;
        fields.forEach((field) => {
          const valid = validateField(field);
          if (!valid && !firstInvalid) firstInvalid = field;
        });
        if (firstInvalid) {
          firstInvalid.focus();
          if (status) status.classList.remove("is-visible");
          return;
        }
        if (status) {
          status.textContent = "Demo only: your message was not sent.";
          status.classList.add("is-visible");
        }
        showToast("Demo only: your message was not sent.");
        form.reset();
        fields.forEach((field) => setError(field, ""));
      });
    });
  }

  /* Lightweight magnetic fallback for non-home pages */
  function initFallbackMagnetic() {
    if (isHomePage) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || prefersReduced) return;

    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.14;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function init() {
    buildHeader();
    buildFooter();
    initThemeToggle();
    hydrateConfigFields();
    initDemoLinks();
    initHeaderScroll();
    initMobileMenu();
    initPageTransition();
    initRevealObserver();
    initFallbackMagnetic();
    initProcessLine();
    initServiceRows();
    initFaqAccordions();
    initForms();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
