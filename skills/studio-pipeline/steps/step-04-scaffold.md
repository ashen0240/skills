# Step 04: Project Scaffolding, Self-Hosted Swiss Fonts, Lauren Tan ESLint, `prerender-routes.mjs` & CI

## Context to Load
- ONLY Step 03A's `ARCHITECTURE.md` (Stack/DB choice + Static SEO Route Map) + Step 03B's winning CSS tokens & human-studio typeface choice + `.studio/drive-manifest.json`.

## Actions
1. Create the app directory inside the unified private product monorepo `~/repos/web-apps/apps/<slug>/` (`ashen0240/web-apps` — no new GitHub repository needed!) and register the app in `~/repos/web-apps/README.md` + `.github/workflows/ci.yml`.
2. Scaffold Vite + React + TypeScript + Tailwind v4 + Vitest + `fast-check` with strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `src/vite-env.d.ts`, **self-hosted `.woff2` font files in `public/fonts/` + `@font-face` in `src/index.css`** (matching Step 03B's chosen Swiss/human-studio sans-serif — **ZERO** `fonts.googleapis.com` CDN `<link>` tags so Step 07's `font-src 'self'` CSP works cleanly with zero edits!), and pinned Cloudflare Pages Node version (`.nvmrc`).
3. **Standardized Static Multi-Route SEO Pre-Renderer (`ZERO` Ad-Hoc Scripts):**
   - Copy `~/repos/skills/scripts/prerender-routes.mjs` into `<project>/scripts/prerender-routes.mjs`.
   - Create `seo-routes.json` populating Step 03A's `/` + `5–15` SEO spoke slugs + `/privacy/`, `/terms/`, `/about/`, `/contact/` (using `VITE_SITE_URL` override so staging `*.pages.dev` and live `https://<domain>.com` swap canonicals/OG/sitemap with **zero post-QA code edits**!).
   - Wire `"build": "tsc -b && vite build && node scripts/prerender-routes.mjs"` in `package.json`.
4. **Lauren Tan Hardened ESLint Boundaries (`ZERO` Custom Weakened Configs):**
   - Copy **`~/repos/skills/templates/eslint.config.js`** verbatim to `<project>/eslint.config.js` (`npm run lint` -> `eslint . --max-warnings 0`). This mechanically enforces:
     1. `src/core/**`: 100% pure ECMAScript (`es2021`), zero React/DOM/browser globals.
     2. `src/components/**` & `src/App.tsx`: **Bans raw `useEffect`** (derive state in render/`useMemo`, run side effects in event handlers, isolate browser subscriptions in `src/lib/hooks/use*.ts`) and bans direct `localStorage`/`sessionStorage`/`indexedDB`/`fetch`.
     3. Repo-wide: Bans `any`, `@ts-ignore`/`@ts-expect-error`, and `dangerouslySetInnerHTML`.
   - Add `.gitignore`, `.env.example`, hardened `.github/workflows/ci.yml` (`tsc` + `lint` + `test` + `build` + `npm audit --omit=dev --audit-level=high`), `README.md`, and copy `~/repos/skills/templates/AGENTS.md` to `<project>/AGENTS.md` (so any Antigravity Remote Agent opening this repo auto-bootstraps `~/repos/skills/install.sh` + Google Drive secrets).

## Mandatory Step PDF & `QA/Step-04-Scaffold/` Machine Receipt (`upload-drive-safe.mjs`)
- Write `docs/steps/04-Scaffold-and-CI.md` (repo tree + raw stdout of `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` showing pre-rendered routes + `dist/sitemap.xml`, and `npm audit --omit=dev --audit-level=high`).
- Upload via `node ~/repos/skills/scripts/upload-drive-safe.mjs`: `Turn-1-CI-Machine-Gate.pdf` -> `QA/Step-04-Scaffold/` and `04-Scaffold-and-CI.pdf` -> `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- All 5 CI commands exit `0`; `dist/sitemap.xml`, `dist/robots.txt`, and `dist/<spoke>/index.html` exist; `upload-drive-safe.mjs ls` confirms PDFs in Drive.

## Dual-Critic & Human Gates
**NONE — 100% Machine-Verified & Automated.** Advances directly to `Step 05`.
