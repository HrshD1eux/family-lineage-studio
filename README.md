<p align="center">
  <img src="./public/favicon.svg" alt="Family Lineage Studio Logo" width="110" height="110" />
</p>

<h1 align="center">Family Lineage Studio</h1>

<p align="center">
  Interactive, privacy-first family tree &amp; <em>Vanshavali</em> studio for building, styling, and exporting print-ready vector SVG &amp; PDF posters — directly in your browser.
</p>

<p align="center">
  <a href="https://family-lineage-studio.pages.dev"><strong>Cloudflare Pages</strong></a>
  &nbsp;·&nbsp;
  <a href="https://hrshd1eux.github.io/family-lineage-studio/"><strong>GitHub Pages</strong></a>
  &nbsp;·&nbsp;
  <a href="https://hrshd1eux.vercel.app/"><strong>HrshD1eux Studio</strong></a>
</p>

---

## Key Features

- **Visual Interactive Tree Canvas**
  - Start cleanly from your earliest ancestor (**GGGG-Grandparent**) and grow branches downward (`+ Child`) or upward (`+ Parent`).
  - **Smart Auto Sibling Labels & Custom Overrides:** Left-to-right automatic birth order (`Elder` / `Younger` for 2 children, `Eldest` / `Middle` / `Youngest` / `2nd` / `3rd` / `4th` for 3+), plus `Edit Manually` / `Custom` badges in both English and Hindi.
  - Multi-child branch junction markers (e.g., `3 Sons`) and expired member support (`DOD` date when not Living).
  - Full desktop mouse pan/wheel zoom plus **mobile 1-finger pan & 2-finger pinch-to-zoom** with responsive `Tree Canvas` / `Edit Selected` tabs.

- **Bilingual Support with Embedded Hindi Web Fonts (`12pt` EN / `15pt` HI)**
  - Bundled `@font-face` **RAJ 07**, **RAJ 04**, **RAJ 11**, **RAJ 14**, **Kruti Dev 010/011/050/100** web fonts so Hindi renders accurately across **mobile browsers** (iOS/Android) as well as desktop.
  - Automatic **Unicode Hindi & English → Kruti Dev `010/011`** conversion with editable Kruti Dev overrides for legacy print workflows.
  - Switch between **Casual Hindi** (`बड़ा`, `सबसे बड़ा`, `[बड़े का नाम] से छोटा`, `सबसे छोटा`) and **Shudh Hindi** (`ज्येष्ठ`, `मध्यम`, `अनुज`, `कनिष्ठ`).

- **Paternal & Maternal Lineages**
  - Maintain **two independent family trees** in one project file:
    - **Paternal** (*Pitru Paksh* / Father's lineage)
    - **Maternal** (*Matru Paksh* / Mother's lineage)

- **Print-Grade Vector Exports & Local Security**
  - Export **layered Vector `.svg`** (editable directly in CorelDRAW, Adobe Illustrator, or PageMaker) with non-print editor badges (`G1 · LINEAGE`) stripped automatically.
  - Export **Vector `.pdf`** (`A4`, `A3`, `A2` landscape) and 4 heritage themes (`Botanical Sage`, `Heritage Parchment`, `Royal Marigold`, `Midnight Slate`).
  - Save plain **`.json`** backups or **AES-256 encrypted `.ftree`** files (Web Crypto API) locally, plus **Print-Safe Mode** to hide DOBs, birth times, and villages before sharing.

---

## Development

```bash
# Install dependencies
npm install

# Run local dev server
npm run dev

# Type-check & build production bundle (dist/)
npm run build
```

## Deploy

```bash
npm run build
npx wrangler pages deploy dist --project-name family-lineage-studio --branch main
```

GitHub Pages deploys automatically from `main` via GitHub Actions (`.github/workflows/pages.yml`).

---

## License

Public Open-Source Repository — **All Rights Reserved** to **HrshD1eux Studio** ([hrshd1eux.vercel.app](https://hrshd1eux.vercel.app/)).
Source code is publicly inspectable so you can verify privacy and behavior, but **you may not use it for any commercial purpose or copy any source code, design assets, or contents into another app, website, or program**. See [LICENSE](./LICENSE) for details.
