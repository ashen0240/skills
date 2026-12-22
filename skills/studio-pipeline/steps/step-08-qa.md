# Step 08: 5-Layer Free Staging QA (`*.pages.dev`), Anti-Slop Verification & Visual Gallery

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` + **`references/two-agent-browser-qa.md`**.
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + `seo-routes.json` + `.studio/drive-manifest.json`.
- **Automated Flow Rule:** Step 08 is **100% Automated** so overnight runs advance straight into **`Step 09` (Render 5 Distinct `.mp4` Reels)** — letting you review **both** `08-QA-Visual-Gallery.pdf` AND all 5 rendered `.mp4` Reels together at `Step 10` before spending `\$10.44` on a `.com`!

## Actions
1. **Layer 1 — Deterministic Code, ESLint, Fuzz, Pre-Render & `verify-repo-gates.mjs` Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test` (unit + BDD + 200-run `fast-check` fuzz), `VITE_SITE_URL=https://<project-name>.pages.dev npm run build`, `node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod`, and `npm audit --omit=dev --audit-level=high` (all exit `0`).
2. **Layer 2 — Zero-Token-Bloat Free Cloudflare Pages Staging Deploy (`https://<project-name>.pages.dev`):**
   - Keep `X-Robots-Tag: noindex, nofollow` on staging `*.pages.dev` builds (stripped on `.com` cutover).
   - Deploy via `cloudflare_cloudflare` MCP (`upload-token`) + local `node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"` + MCP `POST .../deployments`.
   - Verify HTTP `200` + CSP/HSTS headers (confirming zero blocked webfont/GA4 requests!) across `/`, SEO spokes, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png` (`1200×630`).
3. **Layer 3 — Execute Live 2-Agent Exhaustive Browser QA Squad (`references/two-agent-browser-qa.md`):**
   - Spawn **Test Agent A (Desktop `1440×900` Light + Dark)** and **Test Agent B (Mobile / iOS WebView `390×844` + Adversarial "Break It" Pass)** against live `https://<project-name>.pages.dev`, saving numbered PNGs to `docs/screenshots/08/`.
4. **Layer 4 — Per-Turn Bot Reports in `QA/Step-08-Staging-QA/` & Landscape Visual Gallery:**
   - On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-08-Staging-QA/`.
   - Render Landscape `08-QA-Visual-Gallery.pdf` (`--landscape`, BDD Traceability Matrix + every live Desktop Light/Dark, Mobile Light/Dark & `og-image.png` screenshot + raw `verify-repo-gates.mjs`/CI/HTTP logs), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated & Blind Dual-Critic Gate (`>=85%` from BOTH Blind Critics)
- Green CI + `verify-repo-gates.mjs --stage=prod` exit `0` + live `https://<project-name>.pages.dev` with **0 console/CSP errors**, **0px mobile overflow**, and **0 P0/P1 defects**.
- **Critic A (5-Layer QA, Impeccable Craft & BDD Rubric)** + **Critic B (Freeform Harsh Design Lead & Phone User)** loop (max 3 turns) until **both `>=85%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to **`Step 09` (Render 5 Distinct `.mp4` Reels)**!
