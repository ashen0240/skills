# Step 04: Project Scaffolding, `prerender-routes.mjs` SEO Wiring & Hardened CI

## Context to Load
- ONLY Step 03A's `ARCHITECTURE.md` (Stack/DB choice + Static SEO Route Map) + Step 03B's winning CSS tokens + `.studio/drive-manifest.json`.

## Actions
1. Create local repo in `~/repos/<project-name>` (also accessible at `~/Desktop/repos/<project-name>` — outside iCloud Drive so `node_modules` never evicts) and wire SSH remote `git@github.com:ashen0240/<project-name>.git`.
2. Scaffold Vite + React + TypeScript + Tailwind v4 + Vitest + `fast-check` with strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `src/vite-env.d.ts`, and pinned Cloudflare Pages Node version (`.nvmrc`).
3. **Standardized Static Multi-Route SEO Pre-Renderer (`ZERO` Ad-Hoc Scripts):**
   - Copy `~/repos/skills/scripts/prerender-routes.mjs` into `<project>/scripts/prerender-routes.mjs`.
   - Create `seo-routes.json` populating Step 03A's `/` + `5–15` SEO spoke slugs + `/privacy/`, `/terms/`, `/about/`, `/contact/` (using `VITE_SITE_URL` override so staging `*.pages.dev` and live `https://<domain>.com` swap canonicals/OG/sitemap with **zero post-QA code edits**!).
   - Wire `"build": "tsc -b && vite build && node scripts/prerender-routes.mjs"` in `package.json`.
4. Add `.gitignore` (`.env*`, `node_modules`, `dist`), `.env.example` (`VITE_GA_MEASUREMENT_ID`, `VITE_SITE_URL`), flat `eslint.config.js` (`--max-warnings 0`) enforcing `src/core/**` isolation (`no-restricted-imports` + `no-restricted-globals`), hardened `.github/workflows/ci.yml` (`tsc` + `lint` + `test` + `build` + `npm audit --omit=dev --audit-level=high`), and `README.md`.

## Mandatory Step PDF & `QA/Step-04-Scaffold/` Machine Receipt (`upload-drive-safe.mjs`)
- Write `docs/steps/04-Scaffold-and-CI.md` (repo tree + raw stdout of `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` showing pre-rendered routes + `dist/sitemap.xml`, and `npm audit --omit=dev --audit-level=high`).
- Upload via `node ~/repos/skills/scripts/upload-drive-safe.mjs`: `Turn-1-CI-Machine-Gate.pdf` -> `QA/Step-04-Scaffold/`, `04-Scaffold-and-CI.pdf` -> `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- All 5 CI commands exit `0`; `dist/sitemap.xml`, `dist/robots.txt`, and `dist/<spoke>/index.html` exist; `upload-drive-safe.mjs ls` confirms PDFs in Drive.

## Dual-Critic & Human Gates
**NONE — 100% Machine-Verified & Automated.** Advances directly to `Step 05`.
