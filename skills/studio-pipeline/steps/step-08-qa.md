# Step 8: 5-Layer Staging QA Gate (`*.pages.dev`) & Complete UI Visual Gallery

## Context to Load
- ONLY Step 2's `SPEC.md` (`Given / When / Then` BDD criteria) + `.studio/drive-manifest.json` + **`skills/post-deploy-qa/SKILL.md`**.

## Actions
1. **Layer 1 — Deterministic Code, Fuzz & Dependency Audit Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test` (unit + BDD + 200-run `fast-check` fuzz), `npm run build`, and `npm audit --omit=dev --audit-level=high` (all must exit `0`).
2. **Layer 2 — 1-Command Free Cloudflare Pages Staging Deploy (`*.pages.dev`):**
   - Create Cloudflare Pages project if first deploy, then deploy compiled `dist/` before spending `$0` on a domain:
     ```bash
     npx wrangler pages project create <project-name> --production-branch=main || true
     npx wrangler pages deploy dist --project-name=<project-name>
     ```
   - Verify HTTP `200` + `public/_headers` (CSP/HSTS) + `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml` on live `https://<project-name>.pages.dev`.
3. **Layer 3 — Execute `post-deploy-qa` 2-Agent Exhaustive Test Squad on Live `https://<project-name>.pages.dev`:**
   - Invoke **`skills/post-deploy-qa/SKILL.md`** against the live `https://<project-name>.pages.dev` staging URL:
     - **Test Agent A (Desktop `1440×900`, Light + Dark):** Executes 100% of Step 2 `Given / When / Then` BDD criteria end-to-end, keyboard navigation (`Tab`/`Enter`/`Escape`), Organic Share Loop URL reload, legal routes, and JSON-LD/CSP checks.
     - **Test Agent B (Mobile / iOS WebView `390×844`):** Verifies `0px` horizontal overflow across all DOM nodes, `>=44px` touch hitboxes, `>=16px` mobile inputs, `touch-action: none` sliders, `100dvh` safe-area dock, zero desktop keyboard hints, and runs the **Adversarial "Break It" Stress Pass** (blank/malformed inputs, wrong/oversized files, rapid double-clicks, delete -> Empty -> Undo, mid-flow refresh).
   - Save all numbered Desktop & Mobile PNG screenshots in `docs/screenshots/08/`.
4. **Layer 4 — Complete Flow-by-Flow Visual Proof Deck (`08-QA-Visual-Gallery.pdf`):**
   - Write `docs/steps/08-QA-Visual-Gallery.md` containing:
     1. **BDD Traceability Matrix:** Every Step 2 `Given / When / Then` criterion mapped to `Vitest Test` + `Live Staging Screenshot #` + `PASS`.
     2. **Every Numbered Desktop (`1440×900` Light + Dark) & Mobile (`390×844`) PNG Screenshot** proving every single working flow, tab, modal/sheet, empty state, error state, share/export toast, and legal page.
     3. **Raw CI, `curl -I` Header, Browser Console & DOM Measurement Logs** + **Deferred V2 Polish (`BACKLOG.md`)** + **Dual-Critic Round 1 -> Final revision diff log**.
   - Render in **Landscape** (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
     ```bash
     node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/08-QA-Visual-Gallery.md docs/pdfs/08-QA-Visual-Gallery.pdf "<Product> — 08 QA Visual Gallery" --landscape
     gdrive mutate upload docs/pdfs/08-QA-Visual-Gallery.pdf --parent <productFolderId>
     gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
     ```

## Automated Gate (Objective Pass/Fail)
- Green CI (`lint`, `tsc`, `test`, `build`, `audit`) + live `https://<project-name>.pages.dev` serving HTTP `200` with **0 console errors**, **0 uncaught page exceptions**, **0px mobile overflow**, and **0 P0/P1 defects**.
- `gdrive readonly ls <productFolderId>` confirms `08-QA-Visual-Gallery.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (5-Layer QA & BDD Traceability Rubric):** Verifies 100% of Step 2 BDD criteria have both an automated test and an embedded live staging screenshot in `08-QA-Visual-Gallery.pdf`, 0 console/CSP errors, and legal/SEO routes live -> `Confidence: X%`.
- **Critic B (Freeform Harsh Real-World User):** Inspects every screenshot in `08-QA-Visual-Gallery.pdf` and the live `*.pages.dev` URL cold: *"Would a stranger landing from Google or TikTok immediately understand this, finish their task smoothly on an iPhone, and trust it?"* -> `Confidence: X%`.
- Fix any defect, redeploy to `*.pages.dev`, re-screenshot, and `gdrive mutate update` `08-QA-Visual-Gallery.pdf` until **both critics >=85%** (max 3 loops).

## Human Gate (REQUIRED — 2 min Visual Gallery Sign-Off)
Glance through `08-QA-Visual-Gallery.pdf` in Google Drive (and optional quick phone check on `https://<project-name>.pages.dev`) before purchasing the `.com` domain in Step 9.
