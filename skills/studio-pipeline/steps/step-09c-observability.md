# Step 09C: Live GA4-Only Telemetry Audit, AARRR + HEART Measurement Plan & Crash Visibility

## Context to Load
- ONLY Step 07's `src/lib/analytics.ts` + live `https://<domain>.com` + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json`.
- **Analytics Rule:** **100% Google Analytics 4 (`gtag.js`) ONLY** — zero Cloudflare Web Analytics, zero PostHog.

## Mandatory Sections (Expert Frameworks: *Dave McClure's AARRR* + *Google's HEART UX Framework*)
1. **AARRR Pirate Metrics Funnel & GA4 Event Data Dictionary (`snake_case`, `object_action`, `<=40` chars, zero PII):**
   - Use Google-recommended standard events (`sign_up`, `login`, `begin_checkout`, `purchase`) where applicable, paired with clean low-cardinality `object_action` events across all 5 AARRR stages:
     - **Acquisition:** `utm_source` / `utm_medium` / `?ref=` attribution cleanly separating Google Organic SEO, TikTok/IG/Shorts Reels, Reddit/HN/PH Launch, Direct, and Viral Share Links (`share_link_opened`).
     - **Activation (Time-to-First-Value):** `app_open` -> `input_loaded` -> `core_action_completed` -> `export_completed` step conversion rates.
     - **Retention:** 7-day / 30-day returning users + persisted local workspace reload events.
     - **Referral (Organic Share Loop):** `share_link_created` -> `share_link_opened` K-factor ratio + branded export count.
     - **Revenue:** `pro_paywall_viewed` -> `begin_checkout` -> `purchase` (plus GA4 Engaged Sessions `>=30s` benchmarking future display-ad RPM yield).
2. **Google HEART UX Quality & `$0/mo` Crash-Free Telemetry:**
   - **Task Success Rate:** Ratio of `export_completed` (or primary job finished) to `input_loaded`.
   - **3-Tier GA4 Crash & Error Visibility (`gtag('event', 'exception', ...)`):** Verify live coverage of **Tier 1 Fatal UI Crashes** (`window.onerror`, `unhandledrejection`, React `ErrorBoundary` with `fatal: true`), **Tier 2 API / Fetch Failures** (`error_type: 'api_error'`), and **Tier 3 User Input Friction** (`error_type: 'validation_error'`, `fatal: false`) — guaranteeing zero user filenames, text, or emails ever enter `description`.
3. **GA4 Admin Registration Checklist (Custom Dimensions & Key Events):**
   - Exact table of **Custom Dimensions** (`event`-scoped low-cardinality parameters) and **Key Events (Conversions)** ready for 60-second setup in GA4 Admin (`G-...`).
4. **Live Production GA4 Network Beacon & CSP Audit (`https://<domain>.com`):**
   - Open live `https://<domain>.com` in a `browser` subagent, trigger 1 real primary action + export/share, and inspect network requests + console to prove `googletagmanager.com/gtag/js?id=G-...` and `google-analytics.com/g/collect` fire HTTP `200`/`204` with **0 CSP violations and 0 PII in query params**.

## Mandatory Step PDF & `QA/Step-09C-GA4-Observability/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-09C-GA4-Observability` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Render `09C-GA4-Observability.pdf` (AARRR + HEART Data Dictionary, GA4 Admin Custom Dimensions/Key Events table, PII audit, live `.com` `/g/collect` network proof), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Zero PII in any `trackEvent` / `exception` call; live browser network audit on `https://<domain>.com` confirms GA4 `G-...` `/g/collect` beacons fire (`200`/`204`) with `0` console or CSP errors.
- `gdrive readonly ls <productFolderId>` confirms `09C-GA4-Observability.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (AARRR/HEART GA4 & Privacy Rubric)** + **Critic B (Freeform Day-30 Portfolio Growth Lead)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=80%`**.

## Human Gate
**NONE — 100% Automated** (register Custom Dimensions & Key Events in GA4 Admin using `09C-GA4-Observability.pdf`).
