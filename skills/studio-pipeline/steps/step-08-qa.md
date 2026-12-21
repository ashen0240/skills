# Step 08: 5-Layer Free Staging QA (`*.pages.dev`) & Complete UI Visual Gallery

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + Step 03A's SEO Route Map + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`**.

## Actions
1. **Layer 1 — Deterministic Code, Fuzz & Dependency Audit Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test` (unit + BDD + 200-run `fast-check` fuzz), `npm run build`, and `npm audit --omit=dev --audit-level=high` (all must exit `0`).
2. **Layer 2 — 1-Command Free Cloudflare Pages Staging Deploy (`*.pages.dev`):**
   - Deploy `dist/` to free Cloudflare Pages staging before spending `$0` on a `.com` domain:
     ```bash
     npx wrangler pages project create <project-name> --production-branch=main || true
     npx wrangler pages deploy dist --project-name=<project-name>
     ```
   - Verify HTTP `200` + `public/_headers` (GA4 CSP/HSTS) + `/`, pre-rendered SEO spokes, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png` on `https://<project-name>.pages.dev`.
3. **Layer 3 — Execute Internal 2-Agent Exhaustive Browser QA Squad (`references/two-agent-browser-qa.md`):**
   - Spawn **Test Agent A (Desktop `1440×900` Light + Dark)** and **Test Agent B (Mobile / iOS WebView `390×844` + Adversarial "Break It" Stress Pass)** against live `https://<project-name>.pages.dev`, saving numbered screenshots to `docs/screenshots/08/`.
4. **Layer 4 — Mandatory Per-Turn Bot Reports in `QA/Step-08-Staging-QA/` & Landscape Visual Proof Deck:**
   - Create `Step-08-Staging-QA` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** into `QA/Step-08-Staging-QA/`:
     - `Turn-<N>-Browser-QA-Desktop.pdf` (`--landscape`) · `Turn-<N>-Browser-QA-Mobile.pdf` (`--landscape`)
     - `Turn-<N>-Critic-A-Rubric.pdf` · `Turn-<N>-Critic-B-Freeform.pdf`
   - Assemble `docs/steps/08-QA-Visual-Gallery.md` (**BDD Traceability Matrix** + **every Desktop, Mobile & `og-image.png` screenshot** + raw CI/HTTP/console/DOM logs + `BACKLOG.md` + Turn-1 -> Final summary), render Landscape `08-QA-Visual-Gallery.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Green CI + live `https://<project-name>.pages.dev` HTTP `200` with **0 console errors**, **0 uncaught page exceptions**, **0px mobile overflow**, and **0 P0/P1 defects**.
- `gdrive readonly ls <productFolderId>` confirms `08-QA-Visual-Gallery.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms all 4 `Turn-N-*.pdf` bot reports per turn.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (5-Layer QA & BDD Traceability Rubric)** + **Critic B (Freeform Harsh Real-World User)** inspect the live `*.pages.dev` URL and every screenshot -> upload `Turn-<N>-Critic-*.pdf`, fix/redeploy, and loop (max 3 turns) until **both `>=85%`**.

## Human Gate (REQUIRED — 2 min Visual Gallery Sign-Off)
Glance through `08-QA-Visual-Gallery.pdf` in Google Drive (and optional phone tap on `https://<project-name>.pages.dev`) before purchasing the `.com` domain in `Step 09`.
