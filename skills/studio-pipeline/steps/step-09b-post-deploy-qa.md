# Step 09B: Post-Deploy Live `.com` 2-Agent QA & Daily Synthetic Uptime Monitor

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + Step 03A's SEO Route Map + live `https://<domain>.com` + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`**.
- **Why This Step Exists Inside `studio-pipeline`:** Moving from `*.pages.dev` (`Step 08`) to `https://<domain>.com` (`Step 09`) introduces production-only failure modes (`www`/apex redirect loops, CORS/canonical mismatches, Cloudflare zone settings breaking WASM/workers, broken absolute `og:image` URLs, or missing env vars). This step exhaustively verifies the real `.com` and sets up automated daily uptime monitoring across your portfolio.

## Actions
1. **Run Internal 2-Agent Exhaustive Browser QA Squad Against Live `https://<domain>.com` (`references/two-agent-browser-qa.md`):**
   - **Test Agent A (Desktop `1440×900`, Light + Dark on live `https://<domain>.com`):**
     - Verifies `www.<domain>.com` -> `https://<domain>.com` HTTPS redirect, live bundle hash, CSP/HSTS headers, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, all pre-rendered SEO spoke URLs, absolute `https://<domain>.com/og-image.png` (`1200×630`), and 100% of `Given / When / Then` BDD criteria + keyboard navigation (`0` console/page errors).
   - **Test Agent B (Mobile / iOS WebView `390×844` on live `https://<domain>.com`):**
     - Verifies `0px` horizontal overflow across all DOM nodes, `>=44px` touch hitboxes, `>=16px` mobile inputs, `touch-action: none` sliders, `100dvh` safe-area bottom dock, zero desktop keyboard hints, and runs the full **Adversarial "Break It" Stress Pass** on production (`0` console/page errors).
   - Save all numbered live `.com` Desktop & Mobile PNG screenshots in `docs/screenshots/09B/`.
2. **Wire Zero-Cost Daily Synthetic Uptime & Backend Keep-Alive Monitor (`.github/workflows/uptime-monitor.yml`):**
   - Add a lightweight scheduled GitHub Actions workflow (`cron: '17 */12 * * *'`, every 12 hours + `workflow_dispatch`) that runs `curl -fsSL` against `https://<domain>.com/`, `https://<domain>.com/sitemap.xml`, and `https://<domain>.com/api/health` (if a backend exists):
     - Immediately triggers a GitHub failure email to your inbox if any production route goes down or SSL expires.
     - Automatically prevents any free-tier backend/Supabase database from auto-pausing after 7 idle days across a multi-site `$0/mo` autopilot portfolio!

## Mandatory Landscape PDF & `QA/Step-09B-Post-Deploy-QA/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-09B-Post-Deploy-QA` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** into `QA/Step-09B-Post-Deploy-QA/`:
   - `Turn-<N>-Browser-QA-Desktop.pdf` (`--landscape`) · `Turn-<N>-Browser-QA-Mobile.pdf` (`--landscape`)
   - `Turn-<N>-Critic-A-Rubric.pdf` · `Turn-<N>-Critic-B-Freeform.pdf`
2. Assemble `docs/steps/09B-Post-Deploy-QA.md` (Live `.com` BDD Traceability Matrix + every live `.com` Desktop & Mobile PNG screenshot + `www`/HTTPS/CSP/OG verification logs + `uptime-monitor.yml` run proof), render Landscape `09B-Post-Deploy-QA.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Both browser QA agents pass 100% of checks on live `https://<domain>.com` (`0` console errors, `0` uncaught exceptions, `0px` mobile overflow, `200 OK` on `/og-image.png` and all SEO/legal routes).
- `.github/workflows/uptime-monitor.yml` committed and verified passing locally/on GitHub.
- `gdrive readonly ls <productFolderId>` confirms `09B-Post-Deploy-QA.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms all 4 `Turn-N-*.pdf` bot reports per turn.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Live Production QA & Uptime Rubric)** + **Critic B (Freeform Cold `.com` Mobile/Desktop Visitor)** inspect every live `.com` screenshot and log -> upload `Turn-<N>-Critic-*.pdf`, hotfix/redeploy any defect, and loop (max 3 turns) until **both `>=85%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 09C`.
