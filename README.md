# Elan Orchid Farm

Website for Elan Orchid Farm, built with Next.js 16 (App Router), React 19 and Tailwind CSS v4.

## Run locally

Requires Node.js 24 (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint + typecheck + production build
```

## Structure

- `src/app/` — routes: `/`, `/varieties`, `/variety.html?id=<code>`, `/dat-hoa-tet`
- `src/components/sites/thtfarm/` — page components, styles and data
  - `data/varieties.json` — variety catalog; `photo: true` marks images that keep their photo background
  - `data/translations.json` — EN/VI strings
- `apps-script/` — Google Apps Script that saves Tết orders (Sheet, PDF in Drive, email); set-up steps in its README, test with `node --test apps-script/dat-hoa-tet.test.mjs`
- `public/sites/thtfarm/` — logo and images (`images/th/<color>/<code>.webp` or `.png`)

## Deploy to Vercel

Import the repository in Vercel (framework preset: Next.js, defaults are fine), or run `npx vercel --prod`. No environment variables are needed.
