/* =============================================================
   SEO Agent — main.ts
   -------------------------------------------------------------
   All interactive behaviour for the landing page.

   Modules
   1.  Utilities
   2.  Navbar (scroll state, mobile menu, scrollspy)
   3.  Smooth scrolling
   4.  Scroll reveal (IntersectionObserver)
   5.  Number counters
   6.  Chart / progress animations
   7.  Parallax orbs
   8.  Cursor glow
   9.  Tilt effect
   10. Back to top
   11. Button loading state
   12. Footer year
   13. Bootstrap
   ============================================================= */

/* ============================ 1. UTILITIES ==================== */

/** Minimal typing for the Bootstrap bundle loaded from the CDN. */
interface Window {
  bootstrap?: {
    Collapse: {
      getOrCreateInstance(element: Element): { hide(): void };
    };
  };
}

const prefersReducedMotion: boolean = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isFinePointer: boolean = window.matchMedia(
  "(hover: hover) and (pointer: fine)"
).matches;

function qs<T extends Element>(selector: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(selector);
}

function qsa<T extends Element>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Ease-out cubic — used for all rAF driven animations. */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Format a number with thousands separators. */
function formatNumber(value: number, separator: boolean): string {
  return separator ? Math.round(value).toLocaleString("en-US") : String(Math.round(value));
}

/* ============================ 2. NAVBAR ======================= */

function initNavbar(): void {
  const nav = qs<HTMLElement>("#siteNav");
  if (!nav) return;

  const onScroll = (): void => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Close the mobile menu after a link is chosen. */
  const collapseEl = qs<HTMLElement>("#navMenu");
  const toggler = qs<HTMLButtonElement>(".navbar-toggler", nav);

  qsa<HTMLAnchorElement>(".nav-link, .nav-actions a", nav).forEach((link) => {
    link.addEventListener("click", () => {
      if (!collapseEl || !collapseEl.classList.contains("show")) return;
      if (window.bootstrap?.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
      toggler?.setAttribute("aria-expanded", "false");
    });
  });

  /* Scrollspy — highlight the section currently in view. */
  const navLinks = qsa<HTMLAnchorElement>(".nav-links .nav-link");
  const linkedIds = new Set(
    navLinks.map((link) => (link.getAttribute("href") ?? "").replace("#", ""))
  );
  const sections = qsa<HTMLElement>("main section[id]").filter((section) =>
    linkedIds.has(section.id)
  );

  if (sections.length === 0 || navLinks.length === 0) return;

  const setActive = (id: string): void => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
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

function initSmoothScroll(): void {
  qsa<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event: MouseEvent) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = qs<HTMLElement>(href);
      if (!target) return;

      event.preventDefault();

      const navHeight = qs<HTMLElement>("#siteNav")?.offsetHeight ?? 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - navHeight - 12;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      /* Keep the URL shareable without a jarring jump. */
      if (history.replaceState) {
        history.replaceState(null, "", href);
      }

      /* Move focus for keyboard and screen-reader users. */
      target.setAttribute("tabindex", "-1");
      window.setTimeout(() => target.focus({ preventScroll: true }), 600);
    });
  });
}

/* ======================== 4. SCROLL REVEAL ==================== */

function initReveal(): void {
  const items = qsa<HTMLElement>("[data-reveal]");
  if (items.length === 0) return;

  /* Staggered delays come from data-delay (ms). */
  items.forEach((item) => {
    const delay = item.dataset.delay;
    if (delay) {
      item.style.setProperty("--reveal-delay", `${delay}ms`);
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

interface CounterConfig {
  target: number;
  suffix: string;
  separator: boolean;
  duration: number;
}

function animateCounter(el: HTMLElement, config: CounterConfig): void {
  const { target, suffix, separator, duration } = config;

  if (prefersReducedMotion) {
    el.textContent = `${formatNumber(target, separator)}${suffix}`;
    return;
  }

  const start = performance.now();

  const step = (now: number): void => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = easeOutCubic(progress);
    el.textContent = `${formatNumber(target * eased, separator)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = `${formatNumber(target, separator)}${suffix}`;
    }
  };

  requestAnimationFrame(step);
}

function initCounters(): void {
  const counters = qsa<HTMLElement>("[data-count]");
  if (counters.length === 0) return;

  const run = (el: HTMLElement): void => {
    const target = Number(el.dataset.count ?? "0");
    if (!Number.isFinite(target)) return;

    animateCounter(el, {
      target,
      suffix: el.dataset.suffix ?? "",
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
        run(entry.target as HTMLElement);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* =================== 6. CHART / PROGRESS ANIMATIONS =========== */

function initChartAnimations(): void {
  const targets = qsa<HTMLElement>(".dash-hero, .browser, .steps");
  if (targets.length === 0) return;

  const activate = (el: HTMLElement): void => {
    el.classList.add("is-animated");

    /* Animate the SVG score ring. */
    qsa<SVGCircleElement>(".ring__value", el).forEach((ring) => {
      ring.classList.add("is-animated");
    });

    /* Stagger the dashboard bars. */
    qsa<HTMLElement>(".bar", el).forEach((bar, index) => {
      bar.style.setProperty("--bar-delay", `${index * 55}ms`);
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
        activate(entry.target as HTMLElement);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  targets.forEach((target) => observer.observe(target));
}

/* ========================= 7. PARALLAX ======================== */

function initParallax(): void {
  const layers = qsa<HTMLElement>("[data-parallax]");
  if (layers.length === 0 || prefersReducedMotion) return;

  let ticking = false;

  const update = (): void => {
    const offset = window.scrollY;
    layers.forEach((layer) => {
      const speed = Number(layer.dataset.parallax ?? "0");
      layer.style.transform = `translate3d(0, ${offset * speed}px, 0)`;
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

function initCursorGlow(): void {
  const glow = qs<HTMLElement>("#cursorGlow");
  if (!glow || !isFinePointer || prefersReducedMotion) return;

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = 0;

  const render = (): void => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

    if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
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

function initTilt(): void {
  const cards = qsa<HTMLElement>("[data-tilt]");
  if (cards.length === 0 || !isFinePointer || prefersReducedMotion) return;

  cards.forEach((card) => {
    const maxTilt = 6;

    card.addEventListener("pointermove", (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.transform =
        `perspective(1200px) rotateX(${(-py * maxTilt).toFixed(2)}deg) ` +
        `rotateY(${(px * maxTilt).toFixed(2)}deg) translateZ(0)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

/* ======================== 10. BACK TO TOP ===================== */

function initBackToTop(): void {
  const button = qs<HTMLButtonElement>("#backToTop");
  if (!button) return;

  const toggle = (): void => {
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

function initButtonLoading(): void {
  qsa<HTMLAnchorElement>("[data-loading]").forEach((button) => {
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

function initFooterYear(): void {
  const yearEl = qs<HTMLElement>("#year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ========================== 13. BOOTSTRAP ===================== */

function boot(): void {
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
