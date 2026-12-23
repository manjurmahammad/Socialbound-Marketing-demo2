/**
 * Socialbound Marketing — Home Page Motion Choreography (V3)
 * Uses pinned local GSAP 3.15.1 (ScrollTrigger + SplitText) + Lenis 1.3.32.
 * Works directly over file://. Gracefully keeps everything visible if missing.
 */
(function () {
  "use strict";

  if (document.body.getAttribute("data-page") !== "home") return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("sb-loader");

  function hideLoaderImmediate() {
    if (loader) loader.style.display = "none";
  }

  if (!window.gsap || !window.ScrollTrigger || prefersReduced) {
    hideLoaderImmediate();
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const SplitText = window.SplitText || null;

  if (SplitText) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
  } else {
    gsap.registerPlugin(ScrollTrigger);
  }

  document.documentElement.classList.add("home-gsap-ready");

  /* ------------------------------------------------------------------------
     1. Short Logo Intro Loader (< 1.5s, once per session)
     ------------------------------------------------------------------------ */
  function runLoaderAndHero(onComplete) {
    let seen = false;
    try {
      seen = sessionStorage.getItem("sb_intro_seen") === "1";
    } catch (e) {
      seen = false;
    }

    if (!loader || seen || document.documentElement.classList.contains("skip-loader")) {
      hideLoaderImmediate();
      onComplete();
      return;
    }

    const bar = loader.querySelector(".sb-loader__bar i");
    const tl = gsap.timeline({
      defaults: { ease: "expo.out" },
      onComplete: () => {
        try { sessionStorage.setItem("sb_intro_seen", "1"); } catch (e) {}
        loader.style.display = "none";
        ScrollTrigger.refresh();
      }
    });

    if (bar) {
      tl.to(bar, { scaleX: 1, duration: 0.48, ease: "power2.inOut" }, 0);
    }

    tl.to(loader, {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.62,
      ease: "expo.inOut"
    }, 0.52);

    // Start hero word reveal smoothly as curtain clears
    tl.add(onComplete, 0.72);
  }

  /* ------------------------------------------------------------------------
     2. Hero Word-by-Word Reveal
     ------------------------------------------------------------------------ */
  function playHeroReveal() {
    const title = document.querySelector("[data-hero-title]");
    const fades = document.querySelectorAll("[data-hero-fade]");
    const tiles = document.querySelectorAll("[data-float-tile]");

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

    if (title && SplitText) {
      const split = new SplitText(title, {
        type: "words",
        mask: "words"
      });
      tl.from(split.words, {
        yPercent: 108,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09
      }, 0);
    } else if (title) {
      tl.from(title, { y: 36, opacity: 0, duration: 0.8 }, 0);
    }

    if (fades.length) {
      tl.from(fades, {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.07
      }, 0.16);
    }

    if (tiles.length) {
      tl.from(tiles, {
        scale: 0.9,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out"
      }, 0.22);
    }
  }

  /* ------------------------------------------------------------------------
     3. Velocity-Reactive Marquee (speed & direction respond to scroll)
     ------------------------------------------------------------------------ */
  let marqueeTween = null;
  function initVelocityMarquee() {
    const track = document.querySelector("[data-marquee-track]");
    if (!track) return;

    track.classList.add("is-gsap-marquee");
    marqueeTween = gsap.to(track, {
      xPercent: -50,
      repeat: -1,
      duration: 28,
      ease: "none"
    });

    track.addEventListener("pointerenter", () => {
      if (marqueeTween) gsap.to(marqueeTween, { timeScale: 0.25, duration: 0.35 });
    });
    track.addEventListener("pointerleave", () => {
      if (marqueeTween) gsap.to(marqueeTween, { timeScale: 1, duration: 0.45 });
    });

    let resetTimer = null;
    function nudgeMarquee(velocity) {
      if (!marqueeTween) return;
      const clamped = gsap.utils.clamp(-4.5, 4.5, velocity * 0.12);
      const dir = velocity < -0.5 ? -1 : 1;
      const target = dir * Math.max(1, Math.abs(clamped));
      gsap.to(marqueeTween, {
        timeScale: target,
        duration: 0.22,
        overwrite: "auto"
      });
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        gsap.to(marqueeTween, {
          timeScale: dir,
          duration: 0.9,
          ease: "power2.out",
          overwrite: "auto"
        });
      }, 140);
    }

    return nudgeMarquee;
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Scrubbed Intro Text Word Fill (faded -> solid)
     ------------------------------------------------------------------------ */
  function initWordFill() {
    const heading = document.querySelector("[data-word-fill]");
    if (!heading || !SplitText) return null;

    const split = new SplitText(heading, {
      type: "words",
      wordsClass: "sb-word"
    });

    gsap.set(split.words, { opacity: 0.2 });

    const tween = gsap.to(split.words, {
      opacity: 1,
      stagger: 0.08,
      ease: "none",
      scrollTrigger: {
        trigger: heading,
        start: "top 82%",
        end: "bottom 42%",
        scrub: 0.55
      }
    });

    return () => {
      tween.kill();
      split.revert();
    };
  }

  /* ------------------------------------------------------------------------
     5. Desktop-Only: Custom Cursor, Magnetic Buttons & Drag/Throw Tiles
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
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
      const dragEl = e.target.closest("[data-cursor-label]");
      if (dragEl) {
        cursor.classList.add("is-drag");
        cursor.classList.remove("is-link");
        if (labelEl) labelEl.textContent = dragEl.getAttribute("data-cursor-label") || "Drag";
        return;
      }
      const interactive = e.target.closest("a, button");
      if (interactive) {
        cursor.classList.add("is-link");
        cursor.classList.remove("is-drag");
        if (labelEl) labelEl.textContent = "";
      }
    }

    function onOut(e) {
      if (e.target.closest("[data-cursor-label]")) {
        cursor.classList.remove("is-drag");
        if (labelEl) labelEl.textContent = "";
      }
      if (e.target.closest("a, button")) {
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

  function initMagneticButtons() {
    const cleanups = [];
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

      function onMove(e) {
        const rect = btn.getBoundingClientRect();
        xTo((e.clientX - rect.left - rect.width / 2) * 0.16);
        yTo((e.clientY - rect.top - rect.height / 2) * 0.22);
      }
      function onLeave() {
        xTo(0);
        yTo(0);
      }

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

  function initHeroTileInteractions() {
    const hero = document.getElementById("home-hero");
    const tiles = Array.from(document.querySelectorAll("[data-float-tile]"));
    if (!hero || !tiles.length) return () => {};

    const cleanups = [];

    // 1) Cursor parallax on separate drift wrapper? No: apply to tile inner offset
    // via CSS custom property --px/--py? Better: use quickTo on .m-stage or tile x/y
    // Wait: Scroll breakout animates [data-float-tile] x/y! So parallax goes on .m-drift parent?
    // Cleanest zero-conflict stack:
    //   [data-float-tile]  -> ScrollTrigger fly-out (x, y, rotation, opacity)
    //   [data-drag-body]   -> Drag/throw + cursor parallax offset (x, y, rotation)
    //   .m-drift           -> Weightless ambient CSS float animation
    const dragBodies = tiles.map((t) => ({
      tile: t,
      body: t.querySelector("[data-drag-body]"),
      depth: parseFloat(t.getAttribute("data-depth") || "1"),
      dragging: false
    }));

    const parallaxX = dragBodies.map((item) =>
      gsap.quickTo(item.body, "x", { duration: 0.65, ease: "power3.out" })
    );
    const parallaxY = dragBodies.map((item) =>
      gsap.quickTo(item.body, "y", { duration: 0.65, ease: "power3.out" })
    );

    function onHeroMove(e) {
      const rect = hero.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      dragBodies.forEach((item, i) => {
        if (item.dragging) return;
        parallaxX[i](nx * item.depth * 20);
        parallaxY[i](ny * item.depth * 16);
      });
    }

    function onHeroLeave() {
      dragBodies.forEach((item, i) => {
        if (item.dragging) return;
        parallaxX[i](0);
        parallaxY[i](0);
      });
    }

    hero.addEventListener("pointermove", onHeroMove, { passive: true });
    hero.addEventListener("pointerleave", onHeroLeave);
    cleanups.push(() => {
      hero.removeEventListener("pointermove", onHeroMove);
      hero.removeEventListener("pointerleave", onHeroLeave);
    });

    // 2) Drag & Throw with soft spring back
    dragBodies.forEach((item) => {
      const body = item.body;
      if (!body) return;

      let startX = 0, startY = 0;
      let lastX = 0, lastY = 0;
      let lastT = 0;
      let vx = 0, vy = 0;
      let baseX = 0, baseY = 0;

      function onDown(e) {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        item.dragging = true;
        body.classList.add("is-dragging");
        gsap.killTweensOf(body);
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = performance.now();
        baseX = parseFloat(gsap.getProperty(body, "x")) || 0;
        baseY = parseFloat(gsap.getProperty(body, "y")) || 0;
        vx = 0;
        vy = 0;
        body.setPointerCapture(e.pointerId);
        e.stopPropagation();
      }

      function onMove(e) {
        if (!item.dragging) return;
        const now = performance.now();
        const dt = Math.max(now - lastT, 8);
        vx = (e.clientX - lastX) / dt;
        vy = (e.clientY - lastY) / dt;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;

        const dx = baseX + (e.clientX - startX);
        const dy = baseY + (e.clientY - startY);
        gsap.set(body, {
          x: dx,
          y: dy,
          rotation: gsap.utils.clamp(-14, 14, vx * 12)
        });
      }

      function onUp(e) {
        if (!item.dragging) return;
        item.dragging = false;
        body.classList.remove("is-dragging");
        try { body.releasePointerCapture(e.pointerId); } catch (err) {}

        const currX = parseFloat(gsap.getProperty(body, "x")) || 0;
        const currY = parseFloat(gsap.getProperty(body, "y")) || 0;
        const throwX = currX + gsap.utils.clamp(-180, 180, vx * 150);
        const throwY = currY + gsap.utils.clamp(-140, 140, vy * 150);

        const tl = gsap.timeline();
        tl.to(body, {
          x: throwX,
          y: throwY,
          rotation: gsap.utils.clamp(-12, 12, vx * 10),
          duration: 0.28,
          ease: "power2.out"
        }).to(body, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: 1.05,
          ease: "elastic.out(1, 0.55)"
        });
      }

      body.addEventListener("pointerdown", onDown);
      body.addEventListener("pointermove", onMove);
      body.addEventListener("pointerup", onUp);
      body.addEventListener("pointercancel", onUp);

      cleanups.push(() => {
        body.removeEventListener("pointerdown", onDown);
        body.removeEventListener("pointermove", onMove);
        body.removeEventListener("pointerup", onUp);
        body.removeEventListener("pointercancel", onUp);
        gsap.set(body, { clearProps: "x,y,rotation" });
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------------------
     6. Main MatchMedia Orchestration (Desktop vs Mobile)
     ------------------------------------------------------------------------ */
  const nudgeMarquee = initVelocityMarquee();
  const mm = gsap.matchMedia();

  // DESKTOP (>= 1024px)
  mm.add("(min-width: 1024px)", () => {
    const cleanups = [];

    // Smooth scrolling via Lenis synced to GSAP ticker
    if (window.Lenis) {
      const lenis = new window.Lenis({
        duration: 1.05,
        smoothWheel: true,
        touchMultiplier: 1.2
      });
      window.__sbLenis = lenis;

      lenis.on("scroll", (e) => {
        ScrollTrigger.update();
        if (nudgeMarquee && typeof e.velocity === "number") {
          nudgeMarquee(e.velocity);
        }
      });

      const tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanups.push(() => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        window.__sbLenis = null;
      });
    }

    // Cursor, magnetic & drag/throw tiles (fine pointer only)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cleanups.push(initCustomCursor());
      cleanups.push(initMagneticButtons());
      cleanups.push(initHeroTileInteractions());
    }

    // Hero Scroll Breakout (brief pin: tiles fly out, headline scales up)
    const hero = document.getElementById("home-hero");
    const heroCopy = document.querySelector("[data-hero-copy]");
    const heroTitle = document.querySelector("[data-hero-title]");
    const heroTiles = document.querySelectorAll("[data-float-tile]");
    if (hero && heroTitle) {
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=72%",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      heroTl.to(heroTitle, {
        scale: 1.24,
        y: -26,
        opacity: 0.35,
        transformOrigin: "left center",
        ease: "none"
      }, 0);

      if (heroCopy) {
        heroTl.to(heroCopy.querySelectorAll("[data-hero-fade]"), {
          opacity: 0,
          y: -18,
          ease: "none"
        }, 0);
      }

      heroTiles.forEach((tile) => {
        const fx = parseFloat(tile.getAttribute("data-fly-x") || "0");
        const fy = parseFloat(tile.getAttribute("data-fly-y") || "0");
        const fr = parseFloat(tile.getAttribute("data-fly-r") || "0");
        heroTl.to(tile, {
          x: fx,
          y: fy,
          rotation: fr,
          opacity: 0,
          scale: 0.92,
          ease: "none"
        }, 0);
      });
    }

    // Intro text scrubbed word fill
    const revertWordFill = initWordFill();
    if (revertWordFill) cleanups.push(revertWordFill);

    // Pinned Horizontal Services Scroll
    const hSection = document.getElementById("home-services-pin");
    const hTrack = document.querySelector("[data-hservices-track]");
    const hViewport = document.querySelector("[data-hservices-viewport]");
    const hBar = document.querySelector("[data-hservices-bar]");

    if (hSection && hTrack && hViewport) {
      const getScrollAmount = () => {
        const viewportW = hViewport.clientWidth;
        return Math.max(0, hTrack.scrollWidth - viewportW + 48);
      };

      const hTween = gsap.to(hTrack, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: hSection,
          start: "top top",
          end: () => `+=${Math.max(getScrollAmount(), 400)}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (hBar) gsap.set(hBar, { scaleX: Math.max(0.08, self.progress) });
          }
        }
      });

      cleanups.push(() => {
        hTween.kill();
        gsap.set(hTrack, { clearProps: "x" });
      });
    }

    // Subtle 3D tilt on service panels
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const maxDeg = parseFloat(card.getAttribute("data-tilt") || "3");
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

    // Stacked Sticky Process Cards (scale + dim scrim)
    const stackCards = Array.from(document.querySelectorAll("[data-stack-card]"));
    stackCards.forEach((card, i) => {
      const next = stackCards[i + 1];
      if (!next) return;
      const scrim = card.querySelector(".m-stack__scrim");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: next,
          start: "top 82%",
          end: "top 18%",
          scrub: 0.4
        }
      });
      tl.to(card, { scale: 0.94, ease: "none" }, 0);
      if (scrim) {
        tl.to(scrim, { opacity: 0.24, ease: "none" }, 0);
      }
    });

    // Case Study Expanding Panel (rounded card -> full width)
    const caseExpand = document.querySelector("[data-case-expand]");
    if (caseExpand) {
      gsap.fromTo(
        caseExpand,
        {
          clipPath: "inset(0% 5% 0% 5% round 28px)",
          scale: 0.96
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: caseExpand,
            start: "top 88%",
            end: "center 50%",
            scrub: 0.55
          }
        }
      );
    }

    // Closing CTA SplitText Masked Lines
    const ctaTitle = document.querySelector("[data-cta-title]");
    if (ctaTitle && SplitText) {
      const splitCta = new SplitText(ctaTitle, { type: "lines", mask: "lines" });
      gsap.from(splitCta.lines, {
        yPercent: 108,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ctaTitle,
          start: "top 85%",
          once: true
        }
      });
      cleanups.push(() => splitCta.revert());
    }

    // Footer Curtain Reveal
    const footerCard = document.querySelector("[data-footer-card]");
    const footerShell = document.querySelector("[data-footer-shell]");
    if (footerCard && footerShell) {
      gsap.fromTo(
        footerCard,
        { clipPath: "inset(14% 0% 0% 0% round 28px)", y: 28 },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: footerShell,
            start: "top 95%",
            end: "top 48%",
            scrub: 0.55
          }
        }
      );
    }

    return () => cleanups.forEach((fn) => fn());
  });

  // MOBILE & TABLET (< 1024px): NO pinning, NO horizontal scroll, NO drag, NO custom cursor
  mm.add("(max-width: 1023px)", () => {
    const cleanups = [];

    // Scroll delta velocity nudge for marquee (lightweight)
    if (nudgeMarquee) {
      let lastY = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        const delta = y - lastY;
        lastY = y;
        if (Math.abs(delta) > 1) nudgeMarquee(delta * 0.6);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    // Word fill intro text (lightweight scrub)
    const revertWordFill = initWordFill();
    if (revertWordFill) cleanups.push(revertWordFill);

    // Simple smooth reveals for service panels, stack cards & case study
    gsap.utils.toArray(".m-spanel, .m-stack__card, .m-case-panel--expand").forEach((el) => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true
        }
      });
    });

    return () => cleanups.forEach((fn) => fn());
  });

  // Kick off loader + hero reveal once fonts/layout settle
  runLoaderAndHero(playHeroReveal);

  // Refresh ScrollTrigger after fonts finish loading & on debounced resize
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
  }, { passive: true });

  window.addEventListener("pageshow", () => {
    ScrollTrigger.refresh();
  });
})();
