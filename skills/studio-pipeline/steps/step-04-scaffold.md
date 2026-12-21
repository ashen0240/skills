# Step 4: Project Scaffolding & CI Setup

## Context to Load
- ONLY Step 3A's `Architecture` (`ARCHITECTURE.md`) and Step 3B's locked token file.

## Actions
1. Create the local repo in `~/Desktop/repos/<project-name>` and wire SSH remote `git@github.com:ashen0240/<project-name>.git`.
2. Scaffold clean Vite + React + TypeScript + Tailwind + Vitest starter with strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `src/vite-env.d.ts` (`/// <reference types="vite/client" />`), and pinned Node version matching Cloudflare Pages (`.nvmrc` / `engines`).
3. Add `.gitignore` (`.env*`, `node_modules`, `dist`), `.env.example`, flat `eslint.config.js` (`--max-warnings 0`) with machine-enforced `src/core/` isolation using BOTH `no-restricted-imports` (banning `react`, `react-dom`, heavy browser libs) AND `no-restricted-globals` (banning `window`, `document`, `localStorage`, `sessionStorage`, `navigator`, `fetch` in `src/core/**`), and clean `src/core/` vs. `src/components/` folders.
4. Add hardened `.github/workflows/ci.yml` (`permissions: contents: read`, pinned `@v4` actions) running on every push:
   - `npm ci` -> `npx tsc --noEmit` -> `npm run lint` -> `npm test` -> `npm run build` -> `npm audit --omit=dev --audit-level=high`.
5. Write a concise "Future You" `README.md` with exact local run, test, build, and deploy commands.

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `tsc`, `npm run build`, and `npm test` all exit `0` locally.
- Zero secrets committed; `.gitignore` and `.env.example` verified.
- GitHub Actions CI passes green on `main`.

## Dual-Critic Confidence Gate
**Not required** — 100% machine-verified by strict TypeScript, ESLint, build, and CI.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 5 once CI is green.
