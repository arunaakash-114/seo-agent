/* =============================================================
   SEO Agent — main.js
   -------------------------------------------------------------
   COMPILED OUTPUT — do not edit by hand.
   Source: js/main.ts   Build: `npx tsc -p tsconfig.json`
   ============================================================= */
"use strict";

/* ============================ 1. UTILITIES ==================== */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function formatNumber(value, separator) {
  return separator ? Math.round(value).toLocaleString("en-US") : String(Math.round(value));
}

/* ============================ 2. NAVBAR ======================= */

function initNavbar() {
  const nav = qs("#siteNav");
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const collapseEl = qs("#navMenu");
  const toggler = qs(".navbar-toggler", nav);

  qsa(".nav-link, .nav-actions a", nav).forEach((link) => {
    link.addEventListener("click", () => {
      if (!collapseEl || !collapseEl.classList.contains("show")) return;
      if (window.bootstrap && window.bootstrap.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
      if (toggler) toggler.setAttribute("aria-expanded", "false");
    });
  });

  const navLinks = qsa(".nav-links .nav-link");
  const linkedIds = new Set(
    navLinks.map((link) => (link.getAttribute("href") || "").replace("#", ""))
  );
  const sections = qsa("main section[id]").filter((section) => linkedIds.has(section.id));

  if (sections.length === 0 || navLinks.length === 0) return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const spy = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
  );

  sections.forEach((section) => spy.observe(section));
}

/* ======================= 3. SMOOTH SCROLLING ================== */

function initSmoothScroll() {
  qsa('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = qs(href);
      if (!target) return;

      event.preventDefault();

      const navEl = qs("#siteNav");
      const navHeight = navEl ? navEl.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      if (history.replaceState) {
        history.replaceState(null, "", href);
      }

      target.setAttribute("tabindex", "-1");
      window.setTimeout(() => target.focus({ preventScroll: true }), 600);
    });
  });
}

/* ======================== 4. SCROLL REVEAL ==================== */

function initReveal() {
  const items = qsa("[data-reveal]");
  if (items.length === 0) return;

  items.forEach((item) => {
    const delay = item.dataset.delay;
    if (delay) {
      item.style.setProperty("--reveal-delay", delay + "ms");
    }
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((item) => observer.observe(item));
}

/* ========================= 5. COUNTERS ======================== */

function animateCounter(el, config) {
  const target = config.target;
  const suffix = config.suffix;
  const separator = config.separator;
  const duration = config.duration;

  if (prefersReducedMotion) {
    el.textContent = formatNumber(target, separator) + suffix;
    return;
  }

  const start = performance.now();

  const step = (now) => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = easeOutCubic(progress);
    el.textContent = formatNumber(target * eased, separator) + suffix;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = formatNumber(target, separator) + suffix;
    }
  };

  requestAnimationFrame(step);
}

function initCounters() {
  const counters = qsa("[data-count]");
  if (counters.length === 0) return;

  const run = (el) => {
    const raw = el.dataset.count;
    const target = Number(raw === undefined ? "0" : raw);
    if (!Number.isFinite(target)) return;

    const suffix = el.dataset.suffix;
    animateCounter(el, {
      target: target,
      suffix: suffix === undefined ? "" : suffix,
      separator: el.dataset.sep === "true",
      duration: 1800,
    });
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(run);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* =================== 6. CHART / PROGRESS ANIMATIONS =========== */

function initChartAnimations() {
  const targets = qsa(".dash-hero, .browser, .steps");
  if (targets.length === 0) return;

  const activate = (el) => {
    el.classList.add("is-animated");

    qsa(".ring__value", el).forEach((ring) => {
      ring.classList.add("is-animated");
    });

    qsa(".bar", el).forEach((bar, index) => {
      bar.style.setProperty("--bar-delay", index * 55 + "ms");
    });
  };

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    targets.forEach(activate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        activate(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  targets.forEach((target) => observer.observe(target));
}

/* ========================= 7. PARALLAX ======================== */

function initParallax() {
  const layers = qsa("[data-parallax]");
  if (layers.length === 0 || prefersReducedMotion) return;

  let ticking = false;

  const update = () => {
    const offset = window.scrollY;
    layers.forEach((layer) => {
      const raw = layer.dataset.parallax;
      const speed = Number(raw === undefined ? "0" : raw);
      layer.style.transform = "translate3d(0, " + offset * speed + "px, 0)";
    });
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();
}

/* ======================== 8. CURSOR GLOW ====================== */

function initCursorGlow() {
  const glow = qs("#cursorGlow");
  if (!glow || !isFinePointer || prefersReducedMotion) return;

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = 0;

  const render = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    glow.style.transform = "translate3d(" + currentX + "px, " + currentY + "px, 0)";

    if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.classList.add("is-active");

      if (rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    glow.classList.remove("is-active");
  });
}

/* =========================== 9. TILT ========================== */

function initTilt() {
  const cards = qsa("[data-tilt]");
  if (cards.length === 0 || !isFinePointer || prefersReducedMotion) return;

  cards.forEach((card) => {
    const maxTilt = 6;

    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.transform =
        "perspective(1200px) rotateX(" +
        (-py * maxTilt).toFixed(2) +
        "deg) rotateY(" +
        (px * maxTilt).toFixed(2) +
        "deg) translateZ(0)";
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

/* ======================== 10. BACK TO TOP ===================== */

function initBackToTop() {
  const button = qs("#backToTop");
  if (!button) return;

  const toggle = () => {
    button.classList.toggle("is-visible", window.scrollY > 600);
  };

  toggle();
  window.addEventListener("scroll", toggle, { passive: true });

  button.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

/* ==================== 11. BUTTON LOADING STATE ================ */

function initButtonLoading() {
  qsa("[data-loading]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.classList.contains("is-loading")) return;

      button.classList.add("is-loading");
      button.setAttribute("aria-busy", "true");

      window.setTimeout(() => {
        button.classList.remove("is-loading");
        button.removeAttribute("aria-busy");
      }, 1400);
    });
  });
}

/* ========================= 12. FOOTER YEAR ==================== */

function initFooterYear() {
  const yearEl = qs("#year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ========================== 13. BOOTSTRAP ===================== */

function boot() {
  initNavbar();
  initSmoothScroll();
  initReveal();
  initCounters();
  initChartAnimations();
  initParallax();
  initCursorGlow();
  initTilt();
  initBackToTop();
  initButtonLoading();
  initFooterYear();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
