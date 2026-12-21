# Step 9B: Post-Launch Observability, GA4 Measurement Plan & Crash Visibility

## Context to Load
- ONLY Step 2's upfront GA4 event spec + live `.com` domain + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`).
- Goal: Guarantee complete visibility into **how users acquire, activate, share, convert, and crash** on the live production site with zero PII leaks and `$0/mo` cost.

## Mandatory Sections (GA4 Measurement Plan + Observability)
1. **GA4 Event Data Dictionary (`snake_case`, `object_action`, <=40 chars):**
   - Use Google-recommended standard events first (`sign_up`, `login`, `begin_checkout`, `purchase`) where applicable.
   - Define clean `object_action` custom events across all 4 lifecycle stages (e.g., `app_open`, `file_loaded`, `core_action_completed`, `export_completed`, `tab_switched`) using single event names + low-cardinality parameters (never `step_1`, `step_2` explosion; never raw user text, emails, or PII).
   - List the exact **Custom Dimensions** and **Key Events (Conversions)** to register inside the GA4 Admin UI immediately after deploy.
2. **Organic Share Loop & Acquisition Attribution:**
   - Track the built-in viral share loop explicitly: `share_link_created`, `share_link_opened` (capturing `?ref=` / `utm_source` from Reels, TikTok, Slack, or Google), and `export_completed` (with `has_watermark` boolean if applicable) so you can measure true organic word-of-mouth.
3. **Zero-Cost Production Crash & Error Visibility:**
   - Wire global `window.onerror`, `window.onunhandledrejection`, and a top-level React `ErrorBoundary` directly to GA4's built-in `exception` event:
     `gtag('event', 'exception', { description, error_type, error_code, fatal })`
   - Track 3 failure tiers: **Fatal UI Crashes** (`fatal: true`), **API / Network Failures** (`error_type: 'api_error'`), and **User Validation Blockers** (`error_type: 'validation_error'`, `fatal: false`).
4. **Edge Traffic & Real-User Core Web Vitals:**
   - Verify **Cloudflare Web Analytics** (`auto_install: true`, zero cookies) is enabled on the live `.com` zone for edge-level pageviews, referrers, mobile/desktop split, and CrUX Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`).
5. **Post-Deploy Live Telemetry Verification:**
   - Confirm `gtag.js` (`G-...`) and `cloudflareinsights.com` beacon load cleanly on live `https://<domain>.com` with zero CSP blocks (`public/_headers` must allow `*.google-analytics.com`, `*.googletagmanager.com`, `static.cloudflareinsights.com`).

## Output Artifact (Google Drive PDF)
- Export `09B-Observability-and-GA4.pdf` (Data Dictionary table, Custom Dimensions/Key Events checklist, crash-handler code proof, live beacon verification, Dual-Critic scores) and upload to `My Drive > work > Products/<ProductName>/`.

## Automated Gate (Objective Pass/Fail)
- Zero PII passed into any `trackEvent` / `gtag` call.
- `window.onerror`, `window.onunhandledrejection`, and React `ErrorBoundary` wired to `gtag('event', 'exception', ...)`.
- Live `https://<domain>.com` serves `gtag` Measurement ID + passes CSP without blocking analytics requests.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Analytics & Observability Rubric):** Audits `snake_case` naming, cardinality/PII hygiene, share-loop tracking, crash handler coverage, and CSP allowlist -> `Confidence: X%`.
- **Critic B (Freeform Product Growth Lead):** *"In 30 days, will this exact GA4 dashboard tell me clearly which feature people love, where they drop off, whether Reels or SEO drives better users, and if iOS Safari is crashing?"* -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate to human.

## Human Gate
**NONE — 100% Automated** (register Custom Dimensions & Key Events in GA4 UI when reviewing `09B-Observability-and-GA4.pdf`).
