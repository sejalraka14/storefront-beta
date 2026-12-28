# CADENCE® (`storefront-beta`)

A dark industrial storefront for **CADENCE**, a fictional Berlin/Tokyo precision audio hardware and desktop instrument lab. Built from scratch using semantic **HTML5**, modular **CSS3**, and vanilla **JavaScript (ES Modules)** with zero dependencies or build pipeline—ready for static deployment on Vercel.

---

## Brand Identity & Visual System

- **Aesthetic**: Precision industrial hardware storefront inspired by Braun, Dieter Rams, and modern modular synthesizer labs.
- **Color Palette** (`css/theme.css`):
  - Carbon obsidian ground: `#0C0E11`
  - Slate surface: `#14171C` / elevated `#1B1F26`
  - Glacier white ink: `#F3F5F8`
  - Signal vermilion accent: `#FF4D1C`
  - Precision hairline dividers: `#252B34`
- **Typography**:
  - Headlines: **Space Grotesk** (geometric neo-grotesque)
  - Prices, SKUs, specs & controls: **IBM Plex Mono** (technical monospace)
  - Descriptions: **Inter** (clean UI sans)
- **Layout Highlights**:
  - Looping telemetry announcement ticker (pauses on hover & respects reduced-motion)
  - Bordered bento-grid hero pairing studio visual with live spec telemetry cells
  - Combined filter deck: category pills + **real-time search** (SKU, name, spec line) + **sorting** (Featured, Price ↑/↓, Name A–Z)
  - Centered **Spec Sheet Modal** featuring tabbed panels (*Overview* / *Tech Specs* / *In the Box*) and anodized chassis finish selector
  - Right-side **Hardware Crate (Cart Panel)** with `localStorage` persistence, promo code support (`AUDIO10` / `STUDIO15`), 8% tax ledger, and demo order receipt

---

## Architecture & Directory Structure

```text
storefront-beta/
├── index.html          # Semantic HTML5 layout, bento hero, modal & cart shells
├── vercel.json         # Clean URLs & immutable caching for static assets
├── README.md           # Documentation & deployment steps
├── .gitignore
├── css/
│   ├── reset.css       # Modern CSS box reset & accessibility helpers
│   ├── theme.css       # Dark carbon palette, typography & motion variables
│   ├── grid.css        # Ticker, topbar, bento hero, hardware grid, footer
│   ├── modules.css     # Pills, SKU cards, tabbed modal, cart ledger, toast
│   └── motion.css      # Keyframes, status pulse, marquee & reduced-motion
├── js/
│   ├── products.js     # 8 hardware SKUs with specs, editions & box contents
│   ├── store.js        # Cart state, promo engine, tax calculator & persistence
│   ├── ui.js           # Pure HTML template render functions
│   └── interactions.js # Event delegation, search/sort pipeline, keyboard Escape
└── assets/             # Local studio hardware photography
```

---

## Interactive Capabilities

1. **Multi-Axis Filtering** — Filter by category (*Headphones*, *Instruments*, *DAC & Amps*, *Studio Gear*), search by SKU/name/specs in real time, and sort results instantly.
2. **Tabbed Product Spec Modal** — Switch cleanly between *Overview*, *Tech Specs* table, and *In the Box* contents, choose a chassis finish, and add directly to the crate.
3. **Promo-Enabled Cart Ledger** — Try promo code **`AUDIO10`** (10% off) or **`STUDIO15`** (15% off); subtotal, discount, 8% estimated tax, and final total recalculate live and persist via `localStorage`.
4. **Demo Checkout Receipt** — Generates a `CAD-XXXXX` order reference without real billing.
5. **Release Alert Form** — Validates email input with inline monospace confirmation/error telemetry.
6. **Responsive Design & Accessibility** — Fluid layout from mobile sheets to 4-column desktop grids, keyboard `Escape` modal dismissal, ARIA roles/attributes, and reduced-motion fallbacks.

---

## Running Locally

Serve the directory over HTTP (required for ES Modules):

```bash
# Python 3
python -m http.server 4174

# or Node.js
npx serve .
```

Open `http://localhost:4174`.

## Deploying to Vercel

1. Push this independent repository to GitHub.
2. Import `storefront-beta` in Vercel as a static project (Framework Preset: **Other**, Output Directory: `.`).
3. Deploy immediately with `vercel.json` caching rules applied.
