# Portfolio

Personal portfolio of Roman Kovalenko: seven live demos, case studies and contacts. The site is prerendered to static HTML for GitHub Pages.

## Stack

- React 19 and TypeScript, built with Vite
- Two prerendered pages: `/` (English) and `/ru/` (Russian)
- Playwright for the end-to-end suite, Lighthouse CI for the budgets

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://127.0.0.1:5173 |
| `npm run build` | Client build, SSR build, then prerender of both pages into `dist/` |
| `npm run preview` | Serves the built `dist/` on http://127.0.0.1:4321 |
| `npm run typecheck` | TypeScript project build, no emit |
| `npm run lint` | ESLint over sources, tests and configs |
| `npm test` | Playwright suite against the built site |
| `npm run lighthouse` | Lighthouse CI on `dist/` |
| `npm run stats` | Refreshes `public/github.json` from the GitHub API |

Node 22.19 or newer is required: Vite does not start on older 22.x, and the Lighthouse CLI asks for 22.19.

## How prerendering works

`npm run build` runs three steps:

1. `vite build` emits the client bundle and the HTML template with hashed assets.
2. `vite build --ssr src/prerender.tsx` bundles the server entry into `dist-ssr/`.
3. `node scripts/prerender.mjs` calls `renderToString` for each locale and injects the markup and the locale head (title, description, canonical, hreflang, Open Graph, JSON-LD) into the template, writing `dist/index.html` and `dist/ru/index.html`.

Both pages therefore ship the full text without JavaScript. The client then hydrates the same markup.

## Structure

- `src/data/` — project order and per-locale copy. The `SiteContent` type makes a missing string a compile error; `projects.ts` fixes the order of the cards.
- `src/components/` — sections, cards, the case dialog, the canvas background.
- `src/hooks/` — theme, scroll state, reveal, spotlight, GitHub numbers, copy status.
- `src/styles/` — tokens, layout and component styles, split along the original boundaries and imported in one order.
- `public/` — previews, 404 page, icons, `robots.txt`, `sitemap.xml`, `github.json`.
- `tests/` — Playwright specs: English and Russian pages, prerendered HTML, behaviour.

## Deployment

`.github/workflows/deploy.yml` runs typecheck, lint, build, the test suite and Lighthouse on every push to `main`, then publishes `dist/` to GitHub Pages.
