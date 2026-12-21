# Step 04: Project Scaffolding, Pre-Render SEO Wiring & Hardened CI

## Context to Load
- ONLY Step 03A's `ARCHITECTURE.md` (Stack/DB choice + Static SEO Route Map) + Step 03B's winning CSS tokens + `.studio/drive-manifest.json`.

## Actions
1. Create local repo in `~/Desktop/repos/<project-name>` and wire SSH remote `git@github.com:ashen0240/<project-name>.git` (once GitHub repo exists).
2. Scaffold Vite + React + TypeScript + Tailwind v4 + Vitest + `fast-check` with strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `src/vite-env.d.ts`, pinned Node version matching Cloudflare Pages (`.nvmrc` / `engines`), and build-time static HTML pre-rendering for `/` + Step 03A's SEO spoke & legal routes.
3. Add `.gitignore` (`.env*`, `node_modules`, `dist`), `.env.example` (`VITE_GA_MEASUREMENT_ID`), and flat `eslint.config.js` (`--max-warnings 0`) enforcing `src/core/**` isolation via BOTH `no-restricted-imports` (`react`, `react-dom`, browser libs) AND `no-restricted-globals` (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`, `indexedDB`, `fetch`).
4. Add hardened `.github/workflows/ci.yml` (`permissions: contents: read`, pinned `@v4` actions): `npm ci -> npx tsc --noEmit -> npm run lint -> npm test -> npm run build -> npm audit --omit=dev --audit-level=high`.
5. Write a concise `README.md` with exact local run, test, build, staging deploy, and rollback commands.

## Mandatory Step PDF & `QA/Step-04-Scaffold/` Machine Receipt (NEVER SKIP)
- Write `docs/steps/04-Scaffold-and-CI.md` containing the repo folder tree + **raw terminal stdout** of `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high`.
- Create `Step-04-Scaffold` inside `<qaFolderId>`, upload `Turn-1-CI-Machine-Gate.pdf` to `QA/Step-04-Scaffold/`, upload `04-Scaffold-and-CI.pdf` to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high` all exit `0`; zero secrets committed.
- `gdrive readonly ls <productFolderId>` confirms `04-Scaffold-and-CI.pdf` and `gdrive readonly ls <stepQaFolderId>` confirms `Turn-1-CI-Machine-Gate.pdf`.

## Dual-Critic & Human Gates
**NONE — 100% Machine-Verified & Automated.** Advances directly to `Step 05`.
