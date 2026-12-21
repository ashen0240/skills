# Step 11: Post-Deploy Live `.com` 2-Agent QA & 12-Hour Synthetic Uptime Monitor

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + `seo-routes.json` + live `https://<domain>.com` + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`**.
- **Purpose:** Verify the real `https://<domain>.com` production release end-to-end (catching `www`/apex SSL/redirect loops, CORS/CSP quirks, WASM worker issues, or broken absolute `og:image` cards) and wire automated 12-hour uptime & backend keep-alive monitoring.

## Actions
1. **Run Internal 2-Agent Exhaustive Browser QA Squad Against Live `https://<domain>.com` (`references/two-agent-browser-qa.md`):**
   - **Test Agent A (Desktop `1440×900`, Light + Dark on live `https://<domain>.com`):** Verifies `www -> apex` HTTPS redirect, CSP/HSTS headers, `/`, all pre-rendered SEO spokes, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, absolute `https://<domain>.com/og-image.png` (`1200×630`), GA4 `gtag/js` load, and 100% of `Given / When / Then` BDD flows + keyboard navigation (`0` console/page errors).
   - **Test Agent B (Mobile / iOS WebView `390×844` on live `https://<domain>.com`):** Verifies `0px` horizontal overflow across all DOM nodes, `>=44px` hitboxes, `>=16px` mobile inputs, `touch-action: none` sliders, `100dvh` safe-area dock, zero desktop keyboard hints, and runs the **Adversarial "Break It" Stress Pass** (`0` console/page errors).
   - Save numbered live `.com` Desktop & Mobile PNG screenshots in `docs/screenshots/11/`.
2. **Wire Zero-Cost 12-Hour Synthetic Uptime & Backend Keep-Alive Monitor (`.github/workflows/uptime-monitor.yml`):**
   - Add scheduled GitHub Actions workflow (`cron: '17 */12 * * *'` + `workflow_dispatch`) running `curl -fsSL` on `https://<domain>.com/`, `https://<domain>.com/sitemap.xml`, and `https://<domain>.com/api/health` (if backend exists) — alerting your inbox on downtime and preventing free-tier backends/DBs from auto-pausing after 7 idle days.

## Mandatory Landscape PDF & `QA/Step-11-Post-Deploy-QA/Turn-N` Bot Reports (`upload-drive-safe.mjs`)
1. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-11-Post-Deploy-QA/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render Landscape `11-Post-Deploy-QA.pdf` (`--landscape`, Live `.com` BDD Matrix + every live `.com` Desktop & Mobile screenshot + `uptime-monitor.yml` proof), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate & Dual-Critic Gate (Required: >=85% from BOTH Blind Critics)
- `0` console/page errors + `0px` mobile overflow on live `https://<domain>.com`; `uptime-monitor.yml` verified; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=85%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12`.
