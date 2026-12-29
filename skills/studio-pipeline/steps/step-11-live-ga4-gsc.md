# Step 11: Live `.com` GA4 Beacon Audit, Search Console Submission & Portfolio Flywheel Sync

## Context to Load
- ONLY Step 07's `src/lib/analytics.ts` + live `https://<domain>.com` + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json`.
- **Zero Code Mutation Rule:** Step 11 performs **zero HTML/JS edits** (preserving Step 10's Post-Deploy QA sign-off). It verifies live `.com` GA4 network beacons, registers the domain in Google Search Console + Bing/IndexNow so SEO indexing begins immediately, and wires reciprocal Cross-Portfolio Sibling Backlinks.

## Actions (Expert Frameworks: *Dave McClure's AARRR* + *Google's HEART UX Framework*)
1. **Single-Pane GA4 & `Web Studio Operations` Schema (`references/observability-standard.md` v7.10, `$0/mo`, Zero PII):**
   - Document the live GA4 Data Dictionary covering all 10 standardized studio events (`app_open`, `input_loaded`, `feature_used`, `output_exported`, `feature_error`, `ui_friction`, `web_vital`, `sibling_link_clicked`, `consent_updated`, `exception`) plus any app-specific events (**100% GA4-only — zero Cloudflare Web Analytics JS**).
   - Confirm all **15 canonical Event-Scoped Custom Dimensions** (`feature_name`, `input_source`, `output_format`, `error_code`, `error_source`, `friction_kind`, `target_id`, `metric_name`, `metric_rating`, `target_domain`, `route`, `viewport_class`, `is_webview`, `input_mode`, `is_sample`), **3 Event-Scoped Custom Metrics** (`ms_to_first_action`, `ms_since_load`, `metric_value`), and **`output_exported` Key Event**.
2. **Live `.com` GA4 Network Beacon Verification:**
   - Verify (reusing Step 10's live network trace or 1 focused `browser` beacon check) that boot + primary action + export/share triggers `googletagmanager.com/gtag/js?id=G-...` and `google-analytics.com/g/collect` returning HTTP `200`/`204` with `en=app_open` on boot, **0 passive `input_loaded` on auto-boot**, **0 reserved `ep.source` leaks**, **0 CSP blocks**, and **0 PII in query params**.
3. **Zero-Click Google Search Console + GA4 + `Web Studio Operations` Auto-Registration (`sync-seo-google.mjs` + `IndexNow`):**
   - **Zero-Click Google API Sync (Service Account in Drive `_Secrets`):** Run **`node ~/repos/skills/scripts/sync-seo-google.mjs apps/<slug>`**. This automatically:
     1. Auto-verifies `sc-domain:<domain>.com` via Google Site Verification API + Cloudflare DNS TXT (`$CLOUDFLARE_API_TOKEN`) if not yet verified.
     2. Submits `https://<domain>.com/sitemap.xml` to Google Search Console (`PUT /webmasters/v3/sites/.../sitemaps/...`).
     3. Inspects `/` and every SEO spoke URL via GSC URL Inspection API and prints exact `verdict` / `coverageState`.
     4. Auto-discovers the GA4 Property ID by Measurement ID (`G-...`), provisions all **15 canonical Studio Custom Dimensions** + **3 Custom Metrics** + **`output_exported` Key Event**, and checks 7-day GA4 Data API totals.
     5. Upserts the product's row in **Studio Observability Hub → `Sites`** (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`) via Google Sheets API.
     6. **Auto-registers the product into `apps/web-tool-metrics/src/config/products.json`** (`id`, `name`, `domain`, `ga4PropertyId`, `gscSiteUrl`, `live`). Whenever `products.json` is updated, immediately build, commit/push, and redeploy `apps/web-tool-metrics` (`npm --prefix apps/web-tool-metrics run build` + `pack-pages-deploy.mjs` to project `web-tool-metrics`) so the new site goes live across all 4 tabs of `https://web-tool-metrics.pages.dev` with zero manual dashboard edits!
   - **IndexNow + Live Endpoint Setup:** Run **`node ~/repos/skills/scripts/setup-seo-dns.mjs apps/<slug>`** and **`node ~/repos/skills/scripts/ping-indexnow.mjs apps/<slug>`** to verify live HTTP `200` on `/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/<indexNowKey>.txt` and push all URLs to **both** `api.indexnow.org/indexnow` and `www.bing.com/indexnow` (`HTTP 200`).
   - **Bing Webmaster Tools GSC Import (Required for Bing, DuckDuckGo, Yahoo, Ecosia, Copilot & ChatGPT Search):** IndexNow alone does not guarantee initial domain discovery in Bing. Ensure the domain is imported into **Bing Webmaster Tools** (`https://www.bing.com/webmasters` → **Import from Google Search Console** → import `<domain>.com` + `sitemap.xml`).
   - **Automated Health Gate:** Run **`node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>`** (or `--url https://<domain>.com`) and confirm exit `0` — verifying static HTML `<h1>` inside `#root`, `www -> apex` HTTP `301`, `robots.txt` explicit `OAI-SearchBot` + `GPTBot`, `6/6` crawler UAs (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`) returning HTTP `200`, static internal `<a href>` spoke links, DNS GSC TXT, and Observability Hub sync.
4. **Cross-Portfolio Sibling Flywheel Auto-Sync (`products.json` → Branded Footer):**
   - `prerender-routes.mjs` automatically reads `apps/web-studio-operations/src/config/products.json` and renders a clean, branded **"More Studio Tools"** footer (`#seo-studio-siblings`, brand names only — zero keyword-stuffed anchors) linking exclusively to other products with `"live": true` (automatically tracked by `studioTelemetry.ts` via `sibling_link_clicked`).
   - Whenever `sync-seo-google.mjs` flips a newly launched `.com` to `"live": true` in `products.json`, rebuild and redeploy the other `"live": true` apps in `ashen0240/web-apps` (`node ~/repos/skills/scripts/fleet-deploy-seo.mjs`) so reciprocal branded links go live across the entire active portfolio with zero manual footer edits.
5. **Mandatory Post-SEO QA Agent (`references/seo-qa-checklist.md`):**
   - Spawn a fresh isolated **Post-SEO QA Agent** (`invoke_subagent`) to mechanically verify all 14 items in `references/seo-qa-checklist.md` against the live `.com` + `dist/` build and return `SEO_QA_VERDICT: PASS` before advancing to `Step 12`.

## Mandatory Step PDF & Blind Adversarial `QA/Step-11-Live-GA4-and-GSC/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) + Post-SEO QA Checklist receipt (`SEO_QA_VERDICT: PASS`) to `QA/Step-11-Live-GA4-and-GSC/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `11-Live-GA4-and-GSC.pdf` (AARRR + HEART Data Dictionary, 15-dim / 3-metric GA4 schema receipt, live `/g/collect` network proof, `sync-seo-google.mjs` & `check-seo-health.mjs` output receipts, `web-studio-operations` live registration proof, GSC sitemap + URL inspection + dual `IndexNow` + Bing Webmaster API status, sibling backlink pairing, 14-point SEO QA sign-off) and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics + `SEO_QA_VERDICT: PASS`)
- Live `/g/collect` returns `200`/`204` with `0` PII and `0` CSP violations; `node ~/repos/skills/scripts/sync-seo-google.mjs apps/<slug>` verifies GSC + Bing + submits sitemap + provisions 15 GA4 dims & 3 metrics + updates Observability Hub & `apps/web-studio-operations/src/config/products.json`; `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` exits `0` (static `<h1>`, `www->apex 301`, `OAI-SearchBot`+`GPTBot`, `6/6` crawler UAs `200`); `ping-indexnow.mjs` returns `200` on both `api.indexnow.org` & `www.bing.com`; Post-SEO QA Agent returns `SEO_QA_VERDICT: PASS`; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12` (Grow Phase: Launch & Backlinks).
