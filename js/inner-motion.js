/**
 * Socialbound Marketing — Shared Motion Engine for Inner Pages
 * (about.html, services.html, work.html, careers.html, contact.html)
 * Reuses the exact GSAP 3.15.1 + ScrollTrigger + SplitText + Lenis 1.3.32
 * language from the approved home page without modifying home behavior.
 */
(function () {
  "use strict";

  const page = document.body.getAttribute("data-page");
  if (!page || page === "home") return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const SplitText = window.SplitText || null;

  // Expose safe refresh helper for accordions / expanding service rows
  window.__sbRefreshScroll = function () {
    if (ScrollTrigger && typeof ScrollTrigger.refresh === "function") {
      ScrollTrigger.refresh();
    }
  };

  if (!gsap || !ScrollTrigger || prefersReduced) {
    return;
  }

  if (SplitText) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
  } else {
    gsap.registerPlugin(ScrollTrigger);
  }

  document.documentElement.classList.add("inner-gsap-ready");

  /* ------------------------------------------------------------------------
     Shared Helper: Custom Desktop Cursor
     ------------------------------------------------------------------------ */
  function initCursor() {
    const cursor = document.getElementById("sb-cursor");
    const labelEl = document.getElementById("sb-cursor-label");
    if (!cursor) return () => {};

    const moveX = gsap.quickTo(cursor, "x", { duration: 0.24, ease: "power3.out" });
    const moveY = gsap.quickTo(cursor, "y", { duration: 0.24, ease: "power3.out" });

    function onMove(e) {
      cursor.classList.add("is-active");
      moveX(e.clientX);
      moveY(e.clientY);
    }

    function onOver(e) {
      const interactive = e.target.closest("a, button, summary, input, select, textarea");
      if (interactive) {
        cursor.classList.add("is-link");
        if (labelEl) labelEl.textContent = "";
      }
    }

    function onOut(e) {
      if (e.target.closest("a, button, summary, input, select, textarea")) {
        cursor.classList.remove("is-link");
      }
    }

    function onLeaveDoc() {
      cursor.classList.remove("is-active", "is-link", "is-drag");
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("mouseleave", onLeaveDoc);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("mouseleave", onLeaveDoc);
      cursor.classList.remove("is-active", "is-link", "is-drag");
    };
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Magnetic Pill Buttons
     ------------------------------------------------------------------------ */
  function initMagnetic() {
    const cleanups = [];
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
      const onMove = (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.14);
        yTo((e.clientY - r.top - r.height / 2) * 0.18);
      };
      const onLeave = () => { xTo(0); yTo(0); };
      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerleave", onLeave);
        gsap.set(btn, { clearProps: "x,y" });
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Subtle 3D Tilt on Cards
     ------------------------------------------------------------------------ */
  function initTilt() {
    const cleanups = [];
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const maxDeg = parseFloat(card.getAttribute("data-tilt") || "3.5");
      const onMove = (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${(-y * maxDeg).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * maxDeg).toFixed(2)}deg`);
      };
      const onLeave = () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Page-Specific Hero Entrance (subtle, distinct per page)
     ------------------------------------------------------------------------ */
  function playInnerHero() {
    const title = document.querySelector("[data-inner-hero-title]");
    const fades = document.querySelectorAll("[data-inner-hero-fade]");
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

    if (title && SplitText) {
      const mode = title.getAttribute("data-split-mode") || "words";
      const split = new SplitText(title, { type: mode, mask: mode });
      const targets = mode === "lines" ? split.lines : split.words;
      tl.from(targets, {
        yPercent: 108,
        opacity: 0,
        duration: 0.8,
        stagger: mode === "lines" ? 0.1 : 0.055
      }, 0.05);
    } else if (title) {
      tl.from(title, { y: 30, opacity: 0, duration: 0.72 }, 0.05);
    }

    if (fades.length) {
      tl.from(fades, {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07
      }, 0.2);
    }
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Scroll-Scrubbed Word Fill
     ------------------------------------------------------------------------ */
  function initWordFill() {
    const cleanups = [];
    document.querySelectorAll("[data-word-fill]").forEach((heading) => {
      if (!SplitText) return;
      const split = new SplitText(heading, { type: "words", wordsClass: "sb-word" });
      gsap.set(split.words, { opacity: 0.22 });
      const tween = gsap.to(split.words, {
        opacity: 1,
        stagger: 0.07,
        ease: "none",
        scrollTrigger: {
          trigger: heading,
          start: "top 84%",
          end: "bottom 42%",
          scrub: 0.5
        }
      });
      cleanups.push(() => {
        tween.kill();
        split.revert();
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Expanding Panel (clip-path + scale scrub)
     ------------------------------------------------------------------------ */
  function initExpandPanels(isDesktop) {
    const cleanups = [];
    document.querySelectorAll("[data-expand-panel]").forEach((panel) => {
      if (isDesktop) {
        const tween = gsap.fromTo(
          panel,
          { clipPath: "inset(0% 5% 0% 5% round 28px)", scale: 0.96 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              start: "top 88%",
              end: "center 52%",
              scrub: 0.5
            }
          }
        );
        cleanups.push(() => {
          tween.kill();
          gsap.set(panel, { clearProps: "clipPath,scale" });
        });
      } else {
        const tween = gsap.from(panel, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: { trigger: panel, start: "top 88%", once: true }
        });
        cleanups.push(() => tween.kill());
      }
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Stacked Sticky Cards (scale + dim overlay)
     ------------------------------------------------------------------------ */
  function initStackCards(isDesktop) {
    if (!isDesktop) return () => {};
    const cards = Array.from(document.querySelectorAll("[data-stack-card]"));
    const cleanups = [];
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const scrim = card.querySelector(".m-stack__scrim");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: next,
          start: "top 82%",
          end: "top 20%",
          scrub: 0.4
        }
      });
      tl.to(card, { scale: 0.94, ease: "none" }, 0);
      if (scrim) tl.to(scrim, { opacity: 0.22, ease: "none" }, 0);
      cleanups.push(() => tl.kill());
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Footer Curtain Reveal
     ------------------------------------------------------------------------ */
  function initFooterCurtain(isDesktop) {
    if (!isDesktop) return () => {};
    const footerCard = document.querySelector("[data-footer-card]");
    const footerShell = document.querySelector("[data-footer-shell]");
    if (!footerCard || !footerShell) return () => {};

    const tween = gsap.fromTo(
      footerCard,
      { clipPath: "inset(12% 0% 0% 0% round 28px)", y: 24 },
      {
        clipPath: "inset(0% 0% 0% 0% round 28px)",
        y: 0,
        ease: "none",
        scrollTrigger: {
          trigger: footerShell,
          start: "top 96%",
          end: "top 52%",
          scrub: 0.5
        }
      }
    );
    return () => {
      tween.kill();
      gsap.set(footerCard, { clearProps: "clipPath,y" });
    };
  }

  /* ------------------------------------------------------------------------
     Shared Helper: Clean One-Shot Section Reveals (bento, story, notices)
     ------------------------------------------------------------------------ */
  function initStaggerGroups() {
    const cleanups = [];
    document.querySelectorAll("[data-stagger-group]").forEach((group) => {
      const items = group.querySelectorAll("[data-stagger-item]");
      if (!items.length) return;
      const tween = gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: group,
          start: "top 86%",
          once: true
        }
      });
      cleanups.push(() => tween.kill());
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Page-Specific: Work Story Progress Rail (scroll-linked)
     ------------------------------------------------------------------------ */
  function initStoryProgress() {
    const rail = document.querySelector("[data-story-fill]");
    const story = document.querySelector("[data-story-wrap]");
    if (!rail || !story) return () => {};

    const tween = gsap.fromTo(
      rail,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: story,
          start: "top 70%",
          end: "bottom 55%",
          scrub: 0.35
        }
      }
    );
    return () => tween.kill();
  }

  /* ------------------------------------------------------------------------
     Page-Specific: Interactive Services Rows (smooth open + preview swap)
     ------------------------------------------------------------------------ */
  function initModernServiceRows() {
    const rows = document.querySelectorAll(".ms-row");
    if (!rows.length) return () => {};

    const isTouch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups = [];

    rows.forEach((row) => {
      const trigger = row.querySelector(".ms-row__trigger");
      if (!trigger) return;

      const onToggle = () => {
        const willOpen = !row.classList.contains("is-open");
        row.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
        window.setTimeout(window.__sbRefreshScroll, 380);
      };

      trigger.addEventListener("click", onToggle);
      cleanups.push(() => trigger.removeEventListener("click", onToggle));

      if (!isTouch) {
        const onEnter = () => {
          row.classList.add("is-hovered");
          window.setTimeout(window.__sbRefreshScroll, 360);
        };
        const onLeave = () => {
          row.classList.remove("is-hovered");
          window.setTimeout(window.__sbRefreshScroll, 360);
        };
        row.addEventListener("pointerenter", onEnter);
        row.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          row.removeEventListener("pointerenter", onEnter);
          row.removeEventListener("pointerleave", onLeave);
        });
      }
    });

    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     Page-Specific: Refresh ScrollTrigger after FAQ toggles
     ------------------------------------------------------------------------ */
  function initFaqScrollRefresh() {
    const faqTriggers = document.querySelectorAll(".m-faq-trigger");
    if (!faqTriggers.length) return () => {};

    const onClick = () => {
      window.setTimeout(window.__sbRefreshScroll, 360);
    };

    faqTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".m-faq-item");
        if (!item) return;
        const willOpen = !item.classList.contains("is-open");
        document.querySelectorAll(".m-faq-item").forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-open");
            const ob = other.querySelector(".m-faq-trigger");
            if (ob) ob.setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
        onClick();
      });
    });

    return () => {};
  }

  /* ------------------------------------------------------------------------
     MatchMedia Orchestration
     ------------------------------------------------------------------------ */
  const mm = gsap.matchMedia();

  // Desktop (>= 1024px)
  mm.add("(min-width: 1024px)", () => {
    const cleanups = [];

    if (window.Lenis) {
      const lenis = new window.Lenis({
        duration: 1.0,
        smoothWheel: true
      });
      window.__sbLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        window.__sbLenis = null;
      });
    }

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cleanups.push(initCursor());
      cleanups.push(initMagnetic());
      cleanups.push(initTilt());
    }

    cleanups.push(initWordFill());
    cleanups.push(initExpandPanels(true));
    cleanups.push(initStackCards(true));
    cleanups.push(initStoryProgress());
    cleanups.push(initStaggerGroups());
    cleanups.push(initFooterCurtain(true));

    return () => cleanups.forEach((fn) => fn());
  });

  // Mobile / Tablet (< 1024px)
  mm.add("(max-width: 1023px)", () => {
    const cleanups = [];
    cleanups.push(initWordFill());
    cleanups.push(initExpandPanels(false));
    cleanups.push(initStoryProgress());
    cleanups.push(initStaggerGroups());
    return () => cleanups.forEach((fn) => fn());
  });

  // Interactive controls work on all viewports
  initModernServiceRows();
  initFaqScrollRefresh();

  // Run distinct hero entrance
  playInnerHero();

  // Refresh after fonts settle & resize / pageshow
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => window.__sbRefreshScroll());
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(window.__sbRefreshScroll, 180);
  }, { passive: true });

  window.addEventListener("pageshow", () => {
    window.__sbRefreshScroll();
  });
})();
