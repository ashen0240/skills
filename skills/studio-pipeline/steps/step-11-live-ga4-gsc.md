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
   - **1-Command DNS TXT + Endpoint + IndexNow Setup:** Run **`node ~/repos/skills/scripts/setup-seo-dns.mjs apps/<slug> [--gsc-token "google-site-verification=..."]`**. If no `google-site-verification=` TXT record exists yet in Cloudflare DNS, ask the user for the GSC Domain verification token (`Add property -> Domain -> <domain>.com`), re-run with `--gsc-token`, and confirm `dig @1.1.1.1` resolution + live HTTP `200` on `/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/<indexNowKey>.txt` + `IndexNow` HTTP `200`.
   - **GSC Sitemap + Spoke Request Indexing:** Once DNS is verified in GSC, submit `https://<domain>.com/sitemap.xml` (either via **Studio Observability → 4. Submit All Sitemaps to Google Search Console** in the Sheet or GSC **Sitemaps**), and run **URL Inspection → Request Indexing** on `/` and every SEO spoke URL in `sitemap.xml`. Record current `site:<domain>.com` index count.
4. **Studio Observability Hub (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`) Automated Health Gate:**
   - Run **`node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>`** to mechanically verify live SEO endpoints, Cloudflare `google-site-verification` TXT, and that the product's row in **Studio Observability Hub → `Sites`** has non-blank `GA4_Property_ID`, `GSC_Site_URL = sc-domain:<domain>.com`, and `Cloudflare_Zone_ID`.
   - If `GA4_Property_ID` is blank (flagged as `MISSING_GA4_ID`), instruct the user to run **Studio Observability → 1. Setup Tabs & Auto-Discover GA4 Properties**, **2. Auto-Register 10 GA4 Custom Dimensions**, **3. Sync All Sites Now**, and **4. Submit All Sitemaps to Google Search Console**.
5. **Cross-Portfolio Sibling Flywheel Reciprocal Note:**
   - Identify 1–2 existing live sibling studio sites in `Accounts -> Products Registry` where adding a contextual footer link to `https://<domain>.com` will pass immediate `DR 20+` studio authority to this brand-new `DR 0` domain.

## Mandatory Step PDF & Blind Adversarial `QA/Step-11-Live-GA4-and-GSC/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-11-Live-GA4-and-GSC/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `11-Live-GA4-and-GSC.pdf` (AARRR + HEART Data Dictionary, GA4 Admin setup table, live `/g/collect` network proof, `setup-seo-dns.mjs` & `check-seo-health.mjs` output receipts, GSC sitemap + spoke Request Indexing status, sibling backlink pairing) and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Live `/g/collect` returns `200`/`204` with `0` PII and `0` CSP violations; `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` exits `0` (DNS GSC TXT + live endpoints + non-blank Observability Hub `Sites` row); `ping-indexnow.mjs` returns `200`; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12` (Grow Phase: Launch & Backlinks).
