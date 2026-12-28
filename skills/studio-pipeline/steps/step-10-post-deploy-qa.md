# Step 10: Post-Deploy Live `.com` 2-Agent QA, Agent-Operability, Non-AI Veto & 12h Uptime Monitor

## Context to Load
- ONLY Step 02's `SPEC.md` + `seo-routes.json` + live `https://<domain>.com` + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`** (`v7.6`).

## Actions
1. **Run Internal 2-Agent Exhaustive Browser QA Squad Against Live `https://<domain>.com` (`references/two-agent-browser-qa.md`):**
   - **Test Agent A (Desktop `1440×900` Light + Dark + Live `https://<domain>.com/llms.txt`, `/.well-known/agent.json`, & `WebMCP` / `__AGENT_TOOLS__` / `#agent-live-status` `textContent` Cold Agent Operability Test -> `AGENT_USABILITY_PASS: YES`)** verifies `www -> apex` HTTPS redirect, CSP (`font-src 'self'`, GA4 allowlisted) / HSTS, all spokes, legal pages, absolute `og-image.png`, GA4 load, and 100% BDD flows (`0` console/page errors).
   - **Test Agent B (Mobile / iOS WebView `390×844` + Adversarial Break-It Pass)** verifies `0px` horizontal overflow, `>=44px` hitboxes, `>=16px` inputs, and safe-area docks (`0` console/page errors).
2. **Wire Zero-Cost 12-Hour Synthetic Uptime & Backend Keep-Alive Monitor (`.github/workflows/uptime-monitor.yml`):**
   - Scheduled GitHub Actions workflow (`cron: '17 */12 * * *'`) pinging `/`, `/llms.txt`, `/sitemap.xml`, and `/api/health` (if backend exists).

## Mandatory Landscape PDF & Hard `OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES` + `AGENT_USABILITY_PASS: YES` Gate
- Upload all **4 verbatim bot PDFs** per turn to `QA/Step-10-Post-Deploy-QA/` via `upload-drive-safe.mjs upload-many` and Landscape `10-Post-Deploy-QA.pdf` (`--landscape`) to `<productFolderId>`; loop until Critic A `>=85%`, Critic B `>=85%`, **`OBVIOUSLY_AI_UI: NO`**, **`MATCHES_BENCHMARK_QUALITY: YES`**, and **`AGENT_USABILITY_PASS: YES`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 11`.
