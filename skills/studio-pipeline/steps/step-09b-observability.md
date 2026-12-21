# Step 9B: Live Production Telemetry Audit, AARRR + HEART GA4 Measurement Plan & Crash Visibility

## Context to Load
- ONLY Step 7's `src/lib/analytics.ts` + live `https://<domain>.com` + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json`.
- **Strict Cohesion Boundary:** Step 7 wrote the `analytics.ts` and crash-handler code; **Step 9B verifies live production network beacons on `https://<domain>.com` and produces the formal AARRR + HEART Measurement Plan & GA4 Admin Registration Spec** so Day-30 decisions (Step 12) run on trustworthy data at `$0/mo`.

## Mandatory Sections (Expert Frameworks: *Dave McClure's AARRR* + *Google's HEART UX Framework*)
1. **AARRR Pirate Metrics Funnel & GA4 Data Dictionary (`snake_case`, `object_action`, `<=40` chars, zero PII):**
   - Prefer Google-recommended standard events (`sign_up`, `login`, `begin_checkout`, `purchase`) where applicable, paired with clean low-cardinality `object_action` events across all 5 AARRR stages:
     - **Acquisition:** `utm_source` / `?ref=` attribution separating Google Organic SEO, TikTok/IG Reels, Direct, and Viral Share Links (`share_link_opened`).
     - **Activation (Time-to-First-Value):** `app_open` -> `input_loaded` -> `core_action_completed` -> `export_completed` step conversion rates.
     - **Retention:** 7-day / 30-day returning users + persisted workspace reload events.
     - **Referral (Organic Share Loop):** `share_link_created` -> `share_link_opened` K-factor ratio + branded/watermarked export count.
     - **Revenue:** `pro_paywall_viewed` -> `begin_checkout` -> `purchase` (plus engaged sessions `>=30s` benchmarking future display-ad RPM yield).
2. **Google HEART UX Quality & Crash-Free Telemetry (`$0/mo`):**
   - **Task Success & Time-on-Task:** Ratio of `export_completed` (or primary job finished) to `input_loaded`.
   - **3-Tier Crash & Error Visibility (`gtag('event', 'exception', ...)`):** Verify live coverage of **Tier 1 Fatal UI Crashes** (`window.onerror`, `unhandledrejection`, React `ErrorBoundary` with `fatal: true`), **Tier 2 API / Fetch Failures** (`error_type: 'api_error'`), and **Tier 3 User Input Friction** (`error_type: 'validation_error'`, `fatal: false`) — guaranteeing zero user filenames, text, or emails ever enter `description`.
3. **GA4 Admin Setup Checklist (Custom Dimensions & Key Events):**
   - Exact table of **Custom Dimensions** (`event`-scoped low-cardinality parameters) and **Key Events (Conversions)** ready for 60-second registration in GA4 Admin (`G-...`).
4. **Live Production Beacon, CrUX & CSP Network Verification (`https://<domain>.com`):**
   - Open live `https://<domain>.com` in a `browser` subagent, perform 1 real primary action + export/share, and inspect network requests + console to prove:
     - `googletagmanager.com/gtag/js?id=G-...` and `/g/collect` (GA4) return HTTP `200`/`204` with **0 CSP violations**.
     - `static.cloudflareinsights.com/beacon.min.js` (Cloudflare Web Analytics — zero-cookie edge traffic + CrUX Core Web Vitals `LCP`/`INP`/`CLS`) loads cleanly with **0 CSP blocks**.

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/09B-Observability-and-GA4.md` containing: the AARRR + HEART Event Data Dictionary table, GA4 Custom Dimensions & Key Events setup table, PII-hygiene audit, **live `https://<domain>.com` browser network beacon & CSP verification log**, and Dual-Critic Round 1 -> Final diff log.
- Render `09B-Observability-and-GA4.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/09B-Observability-and-GA4.md docs/pdfs/09B-Observability-and-GA4.pdf "<Product> — 09B Observability & GA4"
  gdrive mutate upload docs/pdfs/09B-Observability-and-GA4.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- Zero PII in any `trackEvent` / `exception` payload.
- Live browser network audit on `https://<domain>.com` confirms GA4 (`G-...`) + Cloudflare Web Analytics beacons fire (`200`/`204`) with **0 console or CSP errors**.
- `gdrive readonly ls <productFolderId>` confirms `09B-Observability-and-GA4.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (AARRR/HEART Telemetry & Privacy Rubric):** Audits `snake_case` naming, parameter cardinality, zero-PII guarantee, 3-tier crash taxonomy, and live CSP/beacon proof -> `Confidence: X%`.
- **Critic B (Freeform Day-30 Portfolio Growth Lead):** *"In 30 days, will this exact GA4 setup tell me unambiguously whether SEO or Reels brings higher-activating users, whether the Share Loop works, where mobile users drop off, and if iOS Safari is silently crashing?"* -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `09B-Observability-and-GA4.pdf`.

## Human Gate
**NONE — 100% Automated** (toggle Custom Dimensions & Key Events in GA4 Admin using the table in `09B-Observability-and-GA4.pdf`).
