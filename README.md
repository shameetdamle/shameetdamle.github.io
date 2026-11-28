# shameetdamle.github.io

Minimal, industrial-precision portfolio for **Shameet Ajay Damle** — Automation & Robotics Engineering undergraduate at MES Wadia College of Engineering (SPPU), Pune.

## Architecture

- **Framework:** React 19 + TypeScript (strict) + Vite
- **Styling:** Tailwind CSS + Matte Obsidian (`#09090B`) / Gallery Paper (`#F9F9F7`) tokens with Braun Signal Orange (`#E54D2E`) accent
- **Interactive Instrument:** High-DPI HTML5 Canvas 2-DOF planar inverse kinematics solver with delta-time damped inertia (`src/utils/kinematics.ts`)

## Single-Source Content

All identity metadata, project dossiers, technical disciplines, credentials, and external URLs reside in:

- [`src/data/portfolio.ts`](src/data/portfolio.ts)

Search for `[UPDATE_URL]` in `src/data/portfolio.ts` to plug in exact repository, Colab, credential, email, and LinkedIn URLs, and place your PDF at `public/Shameet_Damle_Resume.pdf`.

## Local Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## GitHub Pages Deployment

Configured with `base: '/'` in `vite.config.ts`, `public/.nojekyll`, and `.github/workflows/deploy.yml` for automatic deployment to `https://shameetdamle.github.io` on push to `main`.
