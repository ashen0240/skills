# Step 08: 5-Layer Free Staging QA (`*.pages.dev`) & Complete UI Visual Gallery

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + `seo-routes.json` + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`**.
- **Automated Flow Rule:** Step 08 is **100% Automated** so overnight runs advance straight into **`Step 09` (Render 5 Distinct `.mp4` Reels)** — letting the founder review **both** `08-QA-Visual-Gallery.pdf` AND all 5 rendered `.mp4` Reels together at the single unified **`Step 10` Go-Live Gate** before spending `$10.44` on a `.com`!

## Actions
1. **Layer 1 — Deterministic Code, Pre-Render, Fuzz & Dependency Audit Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test` (unit + BDD + 200-run `fast-check` fuzz), `VITE_SITE_URL=https://<project-name>.pages.dev npm run build`, and `npm audit --omit=dev --audit-level=high` (all exit `0`).
2. **Layer 2 — Zero-Token-Bloat Free Cloudflare Pages Staging Deploy (`https://<project-name>.pages.dev`):**
   - Ensure `public/_headers` includes `X-Robots-Tag: noindex, nofollow` ONLY on staging `*.pages.dev` builds (stripped on `.com` production cutover) so staging previews don't compete with `.com` in Google Search.
   - **3-Step Zero-Token-Bloat Deploy via `cloudflare_cloudflare` MCP + `pack-pages-deploy.mjs`:**
     1. Via `cloudflare_cloudflare` MCP `execute`: create project (`POST /accounts/${accountId}/pages/projects` with `{ name: "<project-name>", production_branch: "main" }`, ignoring 409) and `GET /accounts/${accountId}/pages/projects/<project-name>/upload-token` -> copy short-lived `jwt`.
     2. In local terminal (uploads heavy asset blobs directly from Node — **0 LLM context tokens, `<2s`**!):
        `node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"`
     3. Via `cloudflare_cloudflare` MCP `execute`: `POST /accounts/${accountId}/pages/projects/<project-name>/deployments` with `FormData` containing only the `2 KB` `manifest` (plus `_headers` / `_redirects` Blobs) from `/tmp/<project>-manifest.json`!
   - Verify HTTP `200` + `public/_headers` (GA4 CSP/HSTS) + `/`, pre-rendered SEO spokes, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png` (`1200×630`) on `https://<project-name>.pages.dev`.
3. **Layer 3 — Execute Internal 2-Agent Exhaustive Browser QA Squad (`references/two-agent-browser-qa.md`):**
   - Spawn **Test Agent A (Desktop `1440×900` Light + Dark)** and **Test Agent B (Mobile / iOS WebView `390×844` + Adversarial "Break It" Stress Pass)** against live `https://<project-name>.pages.dev`, saving numbered PNG screenshots to `docs/screenshots/08/`.
4. **Layer 4 — Per-Turn Bot Reports in `QA/Step-08-Staging-QA/` & Landscape Visual Gallery (`upload-drive-safe.mjs`):**
   - On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-08-Staging-QA/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
   - Render Landscape `08-QA-Visual-Gallery.pdf` (`--landscape`, **BDD Traceability Matrix** + **every Desktop, Mobile & `og-image.png` screenshot** + raw CI/HTTP/console/DOM logs), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Green CI + live `https://<project-name>.pages.dev` HTTP `200` with **0 console errors**, **0 uncaught exceptions**, **0px mobile overflow**, and **0 P0/P1 defects**; `upload-drive-safe.mjs ls` confirms all PDFs.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Blind Critics)
- **Critic A (5-Layer QA & BDD Traceability Rubric)** + **Critic B (Freeform Harsh Real-World User)** (prompted blind without the `85%` threshold) -> loop (max 3 turns) until **both `>=85%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to **`Step 09` (Render 5 Distinct `.mp4` Reels)** so your Visual Gallery and all 5 Reels are waiting together for the unified `Step 10` Go-Live Gate!
