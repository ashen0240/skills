# Step 10: Post-Deploy Live `.com` Cutover Smoke, SEO Health & 12h Uptime Monitor

## Context to Load
- Live `https://<domain>.com` + `.studio/drive-manifest.json`.
- **Why Smoke-Only (No Duplicate 4-Agent UI Rerun):** Because `Step 09` flips ONLY `VITE_SITE_URL` + `VITE_GA_MEASUREMENT_ID` (zero code/UI/HTML changes after `Step 08`'s full 4-Agent QA + Dual-Critics + Legal/Security sign-off), `Step 10` verifies live `.com` cutover health in `<2 min` without duplicating `Step 08`. *(If ANY code/UI edit was made after `Step 08`, re-run `Step 08` / `steps/edit-product.md` first.)*

## Actions
1. **Deterministic Live `.com` Health & SEO Verification (`<10s`):**
   - Run `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` — verifies HTTP `200` on `/`, spokes, `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/sitemap.xml`, `/robots.txt`, `/og-image.png`, `www -> apex 301`, HTTP `Link: rel="canonical"`, `X-Robots-Tag: noindex, follow` on machine files, CSP/HSTS headers, and `email_obfuscation: off`.
   - If the app has `functions/` or `_worker.js`, run a live HTTP check against every Worker endpoint on `https://<domain>.com`.
2. **Fast Single-Agent Live Browser Smoke (`<2 min`):**
   - Run **1 browser subagent** on live `https://<domain>.com` (Desktop + Mobile) confirming:
     - `0` console errors, `0` uncaught page errors, `0` failed network requests, `0px` mobile horizontal overflow
     - Live core action + export completes cleanly and `window.__AGENT_TOOLS__` / `#agent-live-status` returns valid JSON
     - Live GA4 `gtag` loads cleanly with the production Measurement ID.
3. **Wire Zero-Cost 12-Hour Synthetic Uptime Monitor (`.github/workflows/uptime-monitor.yml`):**
   - Scheduled GitHub Actions workflow (`cron: '17 */12 * * *'`) pinging `/`, `/llms.txt`, `/sitemap.xml`, and any Worker health endpoint.

## Automated Gate (Objective Pass/Fail)
- `check-seo-health.mjs apps/<slug>` exits `0`, live browser smoke reports `0` console/page/network errors, and uptime workflow is committed.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 11`.
