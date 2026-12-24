# Family Lineage Studio

Interactive, privacy-first **Family Lineage Studio** for building, styling, and exporting print-ready vector family trees (**Vanshavali**) — completely in your browser with zero server uploads.

Live App: [https://family-lineage-studio.pages.dev](https://family-lineage-studio.pages.dev)

---

## Key Features

- **Visual Interactive Tree Canvas**
  - Start cleanly from your earliest ancestor (**GGGG-Grandparent**) and grow branches downward (`+ Child`) or upward (`+ Parent`).
  - Automatic sibling position labels (**Eldest / Middle / Youngest / 2nd / 3rd / 4th**) with left-to-right elder detection and sibling reordering.
  - Multi-child branch junction markers (e.g., `3 Sons`) for clean generational flow.
  - Full desktop mouse pan/wheel zoom plus **mobile 1-finger pan & 2-finger pinch-to-zoom** with responsive `Tree Canvas` / `Edit Selected` tabs.

- **Bilingual Support (English `12pt` & Hindi `15pt`)**
  - Automatic **Unicode Hindi & English → Kruti Dev `010/011`** conversion with editable Kruti Dev overrides for legacy print workflows.
  - Switch between **Casual Hindi** (`सबसे बड़ा`, `[बड़े] से छोटा`, `सबसे छोटा`) and **Shudh Hindi** (`ज्येष्ठ`, `मध्यम`, `कनिष्ठ`).
  - Presets for **RAJ 07**, **Kruti Dev**, **Bhartiya Hindi**, **Georgia**, **Playfair Display**, **Lora**, **Garamond**, or any custom installed system font.

- **Paternal & Maternal Lineages**
  - Maintain **two independent family trees** in one project file:
    - **Paternal** (*Pitru Paksh* / Father's lineage)
    - **Maternal** (*Matru Paksh* / Mother's lineage)

- **Print-Grade Vector Exports & Local Security**
  - Export **layered Vector `.svg`** (editable directly in CorelDRAW, Adobe Illustrator, or PageMaker) with non-print editor badges (`G1 · LINEAGE`) stripped automatically.
  - Export **Vector `.pdf`** (`A4`, `A3`, `A2` landscape) and 4 heritage themes (`Botanical Sage`, `Heritage Parchment`, `Royal Marigold`, `Midnight Slate`).
  - Save plain **`.json`** backups or **AES-256 encrypted `.ftree`** files (Web Crypto API) locally, plus **Print-Safe Mode** to hide DOBs, birth times, and villages before sharing.
  - Indented **Text Outline** editor for fast keyboard tree entry.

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

## Deploy to Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name family-lineage-studio --branch main
```

---

Made By [HrshD1eux Studio](https://hrshd1eux.vercel.app/)
