# Step 11: Live `.com` GA4 Beacon Audit, Search Console Submission & Portfolio Flywheel Sync

## Context to Load
- ONLY Step 07's `src/lib/analytics.ts` + live `https://<domain>.com` + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json`.
- **Zero Code Mutation Rule:** Step 11 performs **zero HTML/JS edits** (preserving Step 10's Post-Deploy QA sign-off). It verifies live `.com` GA4 network beacons, registers the domain in Google Search Console + Bing/IndexNow so SEO indexing begins immediately, and wires reciprocal Cross-Portfolio Sibling Backlinks.

## Actions (Expert Frameworks: *Dave McClure's AARRR* + *Google's HEART UX Framework*)
1. **Single-Pane GA4 "Studio Health" Admin Setup (`references/observability-standard.md`, `$0/mo`, Zero PII):**
   - Document the live GA4 Data Dictionary covering all 10 standardized studio events (`app_open`, `input_loaded`, `feature_used`, `output_exported`, `feature_error`, `ui_friction`, `web_vital`, `sibling_link_clicked`, `consent_updated`, `exception`) plus any app-specific events (**100% GA4-only — zero Cloudflare Web Analytics JS**).
   - Output the exact one-time GA4 Admin checklist: register the **10 canonical Event-Scoped Custom Dimensions** (`feature_name`, `input_source`, `output_format`, `error_code`, `error_source`, `friction_kind`, `target_id`, `metric_name`, `metric_rating`, `target_domain`), mark `output_exported` as a **Key Event**, link **Google Search Console** natively inside GA4 Admin (so SEO queries live in the same GA4 sidebar), and publish the 5-report **"Studio Health"** GA4 collection.
2. **Live `.com` GA4 Network Beacon Verification:**
   - Verify (reusing Step 10's live network trace or 1 focused `browser` beacon check) that primary action + export/share triggers `googletagmanager.com/gtag/js?id=G-...` and `google-analytics.com/g/collect` returning HTTP `200`/`204` with **0 CSP blocks and 0 PII in query params**.
3. **Google Search Console (DNS TXT + Sitemap + Spoke Indexing), Bing Webmaster & Automated `IndexNow` Batch Push:**
   - **DNS TXT Verification Gate:** Check Cloudflare DNS TXT records (`GET /client/v4/zones/<zoneId>/dns_records?type=TXT` and `dig +short TXT <domain>.com @1.1.1.1`) for `google-site-verification=...`. If missing, request the `google-site-verification=...` token from the user (GSC → **Add property → Domain → `<domain>.com`**), add it immediately via Cloudflare DNS API (`POST /client/v4/zones/<zoneId>/dns_records`, `type: "TXT"`, `ttl: 1`), and verify live DNS propagation with `dig +short TXT <domain>.com @1.1.1.1`.
   - **GSC Sitemap + Spoke Request Indexing:** Once DNS is verified in GSC, submit `https://<domain>.com/sitemap.xml` under **Sitemaps** AND run **URL Inspection → Request Indexing** on `/` and every SEO spoke URL in `sitemap.xml` (so new domains don't sit unindexed for weeks). Record current `site:<domain>.com` index count.
   - **IndexNow Push:** Confirm `https://<domain>.com/<indexNowKey>.txt` returns HTTP `200`, then run **`node ~/repos/skills/scripts/ping-indexnow.mjs apps/<slug>`** (expect HTTP `200`) to push `/` + all tool & spoke URLs into Bing, DuckDuckGo, Yahoo, Ecosia, Copilot, and Yandex within minutes.
4. **Studio Observability Hub (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`) Non-Blank Wiring Audit:**
   - Inspect the `Sites` tab of **Studio Observability Hub** (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`) and verify the product's row has exact canonical `Product`/`Domain`, a **non-blank `GA4_Property_ID`**, `GSC_Site_URL = sc-domain:<domain>.com`, `Cloudflare_Zone_ID`, and `Active = TRUE`.
   - If `GA4_Property_ID` is blank (which causes `Portfolio_Overview` to silently report `0`), instruct the user to run **Studio Observability → 1. Setup Tabs & Auto-Discover GA4 Properties**, **2. Auto-Register 10 GA4 Custom Dimensions**, and **3. Sync All Sites Now** inside the Sheet.
5. **Cross-Portfolio Sibling Flywheel Reciprocal Note:**
   - Identify 1–2 existing live sibling studio sites in `Accounts -> Products Registry` where adding a contextual footer link to `https://<domain>.com` will pass immediate `DR 20+` studio authority to this brand-new `DR 0` domain.

## Mandatory Step PDF & Blind Adversarial `QA/Step-11-Live-GA4-and-GSC/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-11-Live-GA4-and-GSC/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `11-Live-GA4-and-GSC.pdf` (AARRR + HEART Data Dictionary, GA4 Admin setup table, live `/g/collect` network proof, Cloudflare `google-site-verification` TXT proof, GSC sitemap + spoke Request Indexing & `IndexNow` HTTP 200 receipts, Observability Hub `Sites`-tab verification, sibling backlink pairing) and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Live `/g/collect` returns `200`/`204` with `0` PII and `0` CSP violations; `google-site-verification` TXT resolves via `dig`; `sitemap.xml` submitted & spoke URLs requested for indexing; `ping-indexnow.mjs` returns `200`; Observability Hub `Sites` row verified non-blank; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12` (Grow Phase: Launch & Backlinks).
