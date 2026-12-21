# Step 07: Production Code Wiring (GA4-Only Telemetry, OWASP ASVS L1, Legal Routes, Email & Billing)

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 02's GA4 event spec + Step 03A's Stack/OWASP ASVS L1 architecture + `.studio/drive-manifest.json`.
- **Strict Cohesion Boundary:** Step 07 wires **repo code, security headers, legal pages, and integrations**. Custom `.com` DNS happens in `Step 09`, live `.com` browser QA + uptime monitoring in `Step 09B`, and live GA4 network beacon verification in `Step 09C`.

## Actions (Expert Security Standard: *OWASP ASVS Level 1*)
1. **100% Google Analytics 4 (GA4-Only) Telemetry & `$0/mo` Crash Handler (`src/lib/analytics.ts`):**
   - **Stick strictly to Google Analytics 4 (`gtag.js`, `VITE_GA_MEASUREMENT_ID`) — do NOT wire Cloudflare Web Analytics or PostHog.**
   - Implement typed `trackEvent(eventName, params)` (`snake_case`, `object_action`, `<=40` chars, low-cardinality params, **zero PII/filenames/emails**) covering Step 02's funnel + Organic Share Loop (`app_open`, `input_loaded`, `core_action_completed`, `export_completed`, `share_link_created`, `share_link_opened`).
   - Wire global `window.onerror`, `window.onunhandledrejection`, and a top-level React `ErrorBoundary` directly to `gtag('event', 'exception', { description, error_type, error_code, fatal })`.
2. **OWASP ASVS L1 Security Hardening (`public/_headers` & `functions/`):**
   - Create `public/_headers` enforcing strict **Content-Security-Policy (CSP)** (allowlisting `https://*.googletagmanager.com` and `https://*.google-analytics.com` for GA4 — no extra third-party trackers), `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
   - On any backend function (`functions/api/*` or `supabase/functions/*`): block private-IP SSRF CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`), enforce payload byte & timeout caps, verify magic bytes/MIME, apply per-IP/per-user rate limits, and expose `/api/health` returning `200 OK` (if a backend exists).
   - Confirm **zero secrets** in git history or `dist/`.
3. **Truthful Legal & Google Policy Routes (`/privacy/`, `/terms/`, `/about/`, `/contact/`, `public/ads.txt`):**
   - Pre-render clean `/privacy/`, `/terms/`, `/about/`, `/contact/` (`feedback@<domain>.com`), and `public/ads.txt` placeholder into the build:
     - Privacy Policy discloses **only the third parties actually used** (Cloudflare hosting, Google Analytics 4, plus Stripe/Paddle/Resend/AdSense when active); **never** claim "100% local" on tabs calling backend APIs; include Step 01's required non-medical/legal/financial disclaimers.
4. **Tiered Email, Optional Micro-Capture & Unbypassable Server-Side Billing Code:**
   - **Email & Optional Owned-Audience Capture:** Wire `feedback@<domain>.com` footer link; for audit/report utilities, optionally wire a non-gating *"Email me this report"* action via **Resend** (`3k/mo` free, server-side key only; defer **Loops** until `1,000+` users).
   - **Paid Pro (Only When Active in v1 — Recurring Only):** Wire **Stripe** or **Paddle** signed webhooks -> **Supabase Postgres** `subscriptions` (`SELECT`-only user RLS; writes strictly via `service_role`), enforce server-side JWT + active entitlement checks on every Pro route, expose 1-click self-serve cancellation portal (FTC Click-to-Cancel), and enable hard **Spend Caps**.
5. **Accounts Registry:** Log any newly provisioned service in `Accounts` Google Sheet (**NEVER** store passwords or API keys).

## Mandatory Step PDF & `QA/Step-07-Prod-Wiring/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-07-Prod-Wiring` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Render `07-Prod-Wiring.pdf` (GA4-only `analytics.ts` + crash handler proof, `public/_headers` CSP/HSTS, OWASP ASVS L1 audit, git/`dist/` secret scan, legal routes check), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` exit `0`; secret scan on repo + `dist/` returns `0` hits; `dist/_headers` enforces GA4-compatible CSP + HSTS; legal routes pre-render cleanly.
- `gdrive readonly ls <productFolderId>` confirms `07-Prod-Wiring.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (OWASP ASVS L1, GA4-Only & Legal Rubric)** + **Critic B (Freeform Security & Cost Attacker)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=80%`**.

## Human Gate
**NONE for Free launches (100% Automated).** If Paid Pro is live in v1, **30-sec Human Check**: verify hard spend caps are ON and run 1 test checkout.
