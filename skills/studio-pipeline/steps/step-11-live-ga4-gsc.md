# Step 11: Live `.com` GA4 Beacon Audit, Search Console Submission & Portfolio Flywheel Sync

## Context to Load
- ONLY Step 07's `src/lib/analytics.ts` + live `https://<domain>.com` + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json`.
- **Zero Code Mutation Rule:** Step 11 performs **zero HTML/JS edits** (preserving Step 10's Post-Deploy QA sign-off). It verifies live `.com` GA4 network beacons, registers the domain in Google Search Console + Bing/IndexNow so SEO indexing begins immediately, and wires reciprocal Cross-Portfolio Sibling Backlinks.

## Actions (Expert Frameworks: *Dave McClure's AARRR* + *Google's HEART UX Framework*)
1. **AARRR + HEART GA4-Only Measurement Plan & Admin Setup Table (`$0/mo`, Zero PII):**
   - Document the live GA4 Data Dictionary (`snake_case`, `object_action`, `<=40` chars, **100% GA4-only — zero Cloudflare Web Analytics**) across Acquisition (`utm_source`/`?ref=`), Activation (`app_open -> input_loaded -> core_action_completed -> export_completed`), Retention, Referral (Share Loop K-factor), Revenue, HEART Task Success, and 3-tier `exception` Crash-Free Rate.
   - Output the exact **Custom Dimensions** and **Key Events (Conversions)** registration checklist for GA4 Admin (`G-...`).
2. **Live `.com` GA4 Network Beacon Verification:**
   - Verify (reusing Step 10's live network trace or 1 focused `browser` beacon check) that primary action + export/share triggers `googletagmanager.com/gtag/js?id=G-...` and `google-analytics.com/g/collect` returning HTTP `200`/`204` with **0 CSP blocks and 0 PII in query params**.
3. **Google Search Console, Bing Webmaster & Automated `IndexNow` Batch Push:**
   - Verify `<domain>.com` ownership once per Hub in **Google Search Console** (DNS TXT) and **Bing Webmaster Tools**, submit `https://<domain>.com/sitemap.xml`, and run **`node ~/repos/skills/scripts/ping-indexnow.mjs .`** to push `/` + all tool & spoke URLs into Bing, DuckDuckGo, Yahoo, Ecosia, Copilot, and Yandex within minutes!
4. **Cross-Portfolio Sibling Flywheel Reciprocal Note:**
   - Identify 1–2 existing live sibling studio sites in `Accounts -> Products Registry` where adding a contextual footer link to `https://<domain>.com` will pass immediate `DR 20+` studio authority to this brand-new `DR 0` domain.

## Mandatory Step PDF & Blind Adversarial `QA/Step-11-Live-GA4-and-GSC/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-11-Live-GA4-and-GSC/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `11-Live-GA4-and-GSC.pdf` (AARRR + HEART Data Dictionary, GA4 Admin setup table, live `/g/collect` network proof, GSC/Bing/IndexNow submission receipts, sibling backlink pairing) and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Live `/g/collect` returns `200`/`204` with `0` PII and `0` CSP violations; `sitemap.xml` submitted; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 12` (Grow Phase: Launch & Backlinks).
