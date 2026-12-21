# Step 4: Project Scaffolding & Hardened CI Setup

## Context to Load
- ONLY Step 3A's `ARCHITECTURE.md` + Step 3B's winning tokens + `.studio/drive-manifest.json`.

## Actions
1. Create local repo in `~/Desktop/repos/<project-name>` and wire SSH remote `git@github.com:ashen0240/<project-name>.git` (when GitHub repo exists).
2. Scaffold Vite + React + TypeScript + Tailwind v4 + Vitest + `fast-check` with strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `src/vite-env.d.ts` (`/// <reference types="vite/client" />`), and pinned Node version matching Cloudflare Pages (`.nvmrc` / `engines`).
3. Add `.gitignore` (`.env*`, `node_modules`, `dist`), `.env.example`, flat `eslint.config.js` (`--max-warnings 0`) enforcing `src/core/**` isolation via BOTH `no-restricted-imports` (`react`, `react-dom`, browser libs) AND `no-restricted-globals` (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`, `indexedDB`, `fetch`).
4. Add hardened `.github/workflows/ci.yml` (`permissions: contents: read`, pinned `@v4` actions): `npm ci -> npx tsc --noEmit -> npm run lint -> npm test -> npm run build -> npm audit --omit=dev --audit-level=high`.
5. Write a concise `README.md` with exact run, test, build, deploy, and rollback commands.

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/04-Scaffold-and-CI.md` containing the repo folder tree + **raw terminal stdout** of `tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high`.
- Render `04-Scaffold-and-CI.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high` all exit `0`.
- Zero secrets committed; `gdrive readonly ls <productFolderId>` confirms `04-Scaffold-and-CI.pdf` exists in Google Drive.

## Dual-Critic & Human Gates
**NONE — 100% Machine-Verified & Automated.** Advances directly to Step 5 once all commands exit `0` and `04-Scaffold-and-CI.pdf` is uploaded.
