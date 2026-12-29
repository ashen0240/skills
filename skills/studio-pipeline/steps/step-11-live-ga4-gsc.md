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
3. **Zero-Click Google Search Console + Bing + GA4 + Email Routing + `Web Studio Operations` Auto-Registration (`sync-seo-google.mjs` + `setup-seo-dns.mjs` + `ping-indexnow.mjs`):**
   - **Zero-Click Google + Bing API Sync (Service Account in Drive `_Secrets` + `$BING_WEBMASTER_API_KEY`):** Run **`node ~/repos/skills/scripts/sync-seo-google.mjs apps/<slug>`**. This automatically:
     1. Auto-verifies `sc-domain:<domain>.com` via Google Site Verification API + Cloudflare DNS TXT (`$CLOUDFLARE_API_TOKEN`) AND **delegates GSC Owner access to `ashen0246@gmail.com`** (`STUDIO_OWNER_EMAIL`).
     2. Submits `https://<domain>.com/sitemap.xml` to Google Search Console (`PUT /webmasters/v3/sites/.../sitemaps/...`).
     3. Auto-adds and verifies the domain in **Bing Webmaster Tools** (`AddSite` + Cloudflare `CNAME → verify.bing.com` + `VerifySite` + `SubmitFeed` + `SubmitUrlBatch` via `$BING_WEBMASTER_API_KEY` — feeding Bing, DuckDuckGo, Yahoo, Ecosia, Copilot & ChatGPT Search with zero manual import).
     4. Inspects `/` and every SEO spoke URL via GSC URL Inspection API and prints exact `verdict` / `coverageState`.
     5. Auto-discovers the GA4 Property ID by Measurement ID (`G-...`, created under `accounts/420564469`), provisions all **15 canonical Studio Custom Dimensions** + **3 Custom Metrics** + **`output_exported` Key Event**, and checks 7-day GA4 Data API totals.
     6. Upserts the product's row in **Studio Observability Hub → `Sites`** (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`) via Google Sheets API.
     7. **Auto-registers the product into `apps/web-studio-operations/src/config/products.json`** (`id`, `name`, `domain`, `ga4PropertyId`, `gscSiteUrl`, `cfZoneId`, `canaryPaths`, `knownSpokes`, `live: true`). Whenever `products.json` is updated, immediately build, commit/push, and redeploy `apps/web-studio-operations` (`npm --prefix apps/web-studio-operations run build` + `pack-pages-deploy.mjs --deploy web-studio-operations`) so the new site goes live across `https://web-studio-operations.pages.dev` with zero manual dashboard edits!
   - **DNS, DMARC, Cloudflare Email Routing (`hello@<domain>`) & Triple IndexNow:** Run **`node ~/repos/skills/scripts/setup-seo-dns.mjs apps/<slug>`** and **`node ~/repos/skills/scripts/ping-indexnow.mjs apps/<slug>`** to:
     - Provision `_dmarc.<domain>` TXT, enable **Cloudflare Email Routing** (`MX` + `SPF` + `DKIM` + zone activation), and create the `hello@<domain>` → `ashen0246@gmail.com` forwarding rule automatically.
     - Verify live HTTP `200` on `/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/<indexNowKey>.txt` and push all URLs in parallel to **`api.indexnow.org`**, **`www.bing.com`**, and **`yandex.com`** (`HTTP 200`).
   - **Automated Health Gate:** Run **`node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>`** (or `fleet-deploy-seo.mjs --health-only`) and confirm exit `0` — verifying static HTML `<h1>` inside `#root`, `www -> apex` HTTP `301`, `robots.txt` explicit `OAI-SearchBot` + `GPTBot`, `6/6` crawler UAs returning HTTP `200`, static internal `<a href>` spoke links, DNS GSC TXT, and Observability Hub sync.
4. **Cross-Portfolio Sibling Flywheel Auto-Sync (`products.json` → Branded Footer):**
   - `prerender-routes.mjs` automatically reads `apps/web-studio-operations/src/config/products.json` and renders a clean, branded **"More Studio Tools"** footer (`#seo-studio-siblings`, brand names only — zero keyword-stuffed anchors) linking exclusively to other products with `"live": true` (automatically tracked by `studioTelemetry.ts` via `sibling_link_clicked`).
   - Whenever `sync-seo-google.mjs` flips a newly launched `.com` to `"live": true` in `products.json`, rebuild the other `"live": true` apps, run the **Pre-Deploy QA Agent** (`references/pre-deploy-qa.md`, `full` default or `light` if expedited), and redeploy via `node ~/repos/skills/scripts/fleet-deploy-seo.mjs` so reciprocal branded links go live across the entire active portfolio with zero regressions.

## Mandatory Step PDF & Blind Adversarial `QA/Step-11-Live-GA4-and-GSC/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-11-Live-GA4-and-GSC/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `11-Live-GA4-and-GSC.pdf` (AARRR + HEART Data Dictionary, 15-dim / 3-metric GA4 schema receipt, live `/g/collect` network proof, `sync-seo-google.mjs` & `check-seo-health.mjs` output receipts, `web-studio-operations` live registration proof, GSC sitemap + owner delegation + Bing Webmaster API + triple `IndexNow` (Bing/IndexNow/Yandex) + Cloudflare Email Routing/DMARC status, sibling backlink pairing, Pre-Deploy QA sign-off) and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Live `/g/collect` returns `200`/`204` with `0` PII and `0` CSP violations; `node ~/repos/skills/scripts/sync-seo-google.mjs apps/<slug>` verifies GSC + delegates owner + verifies Bing + submits sitemaps + provisions 15 GA4 dims & 3 metrics + updates Observability Hub & `apps/web-studio-operations/src/config/products.json`; `setup-seo-dns.mjs` enables Cloudflare Email Routing (`hello@<domain>`) + `_dmarc`; `ping-indexnow.mjs` returns `200` on `api.indexnow.org`, `www.bing.com`, and `yandex.com`; `check-seo-health.mjs` exits `0`; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12` (Grow Phase: Launch & Backlinks).
