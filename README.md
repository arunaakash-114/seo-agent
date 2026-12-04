# SEO Agent — Premium AI SaaS Landing Page

A production-quality, fully responsive landing page for an **AI SEO Agent** platform.
Built with plain **HTML5, CSS3, TypeScript, Bootstrap 5, Bootstrap Icons and Google Fonts** —
no frameworks, no Tailwind, no jQuery.

---

## ✨ Highlights

- Dark navy / black theme with electric purple → blue → cyan gradients
- Glassmorphism cards, gradient borders, glow effects and soft shadows
- Animated hero dashboard with SEO score ring, traffic chart and floating cards
- Scroll-triggered reveals (fade-up, slide-in, zoom) with staggered delays
- Animated number counters, progress bars and chart draw-ins
- Parallax background orbs, cursor-following glow, 3D tilt on the hero mockup
- Sticky navbar that turns into glassmorphism on scroll, with scrollspy + mobile menu
- Interactive Bootstrap accordion FAQ, pricing cards, testimonials, footer
- Full `prefers-reduced-motion` support
- Accessible: skip link, ARIA labels, keyboard focus styles, semantic landmarks

---

## 📁 Project structure

```
seo-agent-landing/
│
├── index.html              # All 15 sections, semantic markup, SEO + OG meta
├── css/
│   └── style.css           # Design tokens + all component styles
├── js/
│   ├── main.ts             # TypeScript source (typed, modular)
│   └── main.js             # Compiled output — referenced by index.html
├── assets/
│   ├── images/             # (place og-image.png and other imagery here)
│   ├── icons/
│   │   └── favicon.svg     # Gradient favicon
│   └── fonts/              # (optional self-hosted fonts)
├── tsconfig.json
└── README.md
```

> `index.html` loads **`js/main.js`** (compiled). `js/main.ts` is the editable source.

---

## 🚀 Run locally

The page is fully static — no build step is required to view it, because the
compiled `js/main.js` is already included.

### Option 1 — Just open it

```bash
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

### Option 2 — Local dev server (recommended)

```bash
# Python 3
python3 -m http.server 5173

# or Node
npx serve .
```

Then visit <http://localhost:5173>.

---

## 🛠 Editing the TypeScript

`js/main.ts` is the source of truth. After editing it, recompile:

```bash
# one-off compile (no global install needed)
npx tsc -p tsconfig.json

# or watch mode while developing
npx tsc -p tsconfig.json --watch
```

`tsconfig.json` compiles `js/main.ts` → `js/main.js` (ES2020, `strict: true`).
No bundler and no npm dependencies are required — TypeScript is the only dev tool.

---

## 🎨 Customising

### Colours & spacing

Everything is driven by CSS custom properties at the top of `css/style.css`:

```css
:root {
  --bg: #05060f;
  --purple: #8b5cf6;
  --blue: #3b82f6;
  --cyan: #22d3ee;
  --grad: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 52%, #22d3ee 100%);
  --r-lg: 22px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}
```

Change `--grad` once and every button, icon, ring and accent updates.

### Pricing

Pricing lives in `index.html` inside `#pricing`. Each plan is a `.price-card`
containing `.price-name`, `.price-num`, `.price-period` and a `.price-features`
list — edit the text directly, no JavaScript changes needed.

### Statistics & counters

Any element with `data-count` animates when scrolled into view:

```html
<span data-count="48210" data-sep="true">0</span>   <!-- 48,210 -->
<span data-count="95" data-suffix="%">0</span>      <!-- 95% -->
```

- `data-count` — target number
- `data-suffix` — appended text (`%`, `K+`, `/7`)
- `data-sep="true"` — thousands separators

### Reveal animations

Add to any element:

```html
<div data-reveal="up" data-delay="120">…</div>
```

`data-reveal` accepts `up`, `left`, `right` or `zoom`. `data-delay` is in
milliseconds and drives the stagger.

---

## 📱 Responsive breakpoints

Verified at **1920 / 1440 / 768 / 375 / 320 px** with no horizontal scrolling.

| Breakpoint | Behaviour |
|---|---|
| `< 992px` | Mobile nav panel, stacked hero, hidden dashboard sidebar |
| `< 768px` | Single-column hero mockup, 2×2 KPI grid, stacked stats |
| `< 576px` | Horizontal step timeline, compact cards, full-width CTAs |
| `< 360px` | Reduced type scale, icon-only agent nodes |

---

## ♿ Accessibility

- Skip-to-content link
- Semantic landmarks (`nav`, `main`, `section`, `footer`, `figure`)
- `aria-label` / `aria-current` / `aria-busy` on interactive elements
- Visible `:focus-visible` outlines
- All decorative visuals marked `aria-hidden="true"`
- Motion fully disabled under `prefers-reduced-motion: reduce`

---

## 📄 Content notice

All statistics, dashboard values, testimonials and pricing shown on the page are
**illustrative sample data** for demonstration purposes, and are labelled as such
in the UI.

---

## 🧾 License

Free to use and modify for personal and commercial projects.
