# Step 7: Production Code Wiring (OWASP ASVS L1, Telemetry Code, Legal Routes, Email & Payments)

## Context to Load
- ONLY `Processes` tab `t.advzmr6mttyc` (Backend & Hosting Guide) + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 2's GA4 event spec + Step 3A's OWASP ASVS L1 architecture + `.studio/drive-manifest.json`.
- **Strict Cohesion Boundary:** Step 7 wires and tests **production code, security headers, legal pages, and integrations** inside the repo. Live `.com` DNS/Registrar setup happens in **Step 9**, and live production beacon verification + AARRR/HEART GA4 dashboard auditing happens in **Step 9B**.

## Actions (Expert Security Standard: *OWASP ASVS Level 1*)
1. **Code-Wire Telemetry & Zero-Cost Crash Handler (`src/lib/analytics.ts` — `$0/mo`):**
   - Implement typed `trackEvent(eventName, params)` (`snake_case`, `object_action`, `<=40` chars, low-cardinality params, **zero PII/filenames/emails**) covering Step 2's core funnel + Organic Share Loop (`app_open`, `input_loaded`, `core_action_completed`, `export_completed`, `share_link_created`, `share_link_opened`).
   - Wire global `window.onerror`, `window.onunhandledrejection`, and a top-level React `ErrorBoundary` to `gtag('event', 'exception', { description, error_type, error_code, fatal })` so iOS Safari / production runtime crashes surface automatically at `$0/mo`.
2. **OWASP ASVS L1 Security Hardening (`public/_headers` & `functions/`):**
   - Create `public/_headers` enforcing strict **Content-Security-Policy (CSP)** (explicitly allowlisting `https://*.googletagmanager.com`, `https://*.google-analytics.com`, and `https://static.cloudflareinsights.com`), `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
   - On every backend Worker / Edge Function (when present): block SSRF/private-IP CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`), enforce strict payload byte caps + request timeouts, validate file magic bytes/MIME, and apply per-IP/per-user rate limits.
   - Verify **zero secrets** in git history or compiled `dist/` assets.
3. **Legal & Google Policy Routes in Code (`/privacy/`, `/terms/`, `/about/`, `/contact/`, `public/ads.txt`):**
   - Build clean, accurate `/privacy/`, `/terms/`, `/about/`, and `/contact/` (`feedback@<domain>.com`) routes/pages plus `public/ads.txt` placeholder directly into the app build so Step 8 staging QA verifies them before domain purchase:
     - Disclose actual third parties (Cloudflare, GA4, Stripe/Paddle, Resend, AdSense when active); **never** claim "100% local" on tabs calling backend APIs; include non-medical/legal/financial disclaimers where applicable.
4. **Tiered Email & Unbypassable Server-Side Subscription Wiring:**
   - **Email:** Wire `feedback@<domain>.com` contact surface for Day 1 Cloudflare Email Routing; wire **Resend** (free 3k/mo) server-side only when auth/transactional email is active (defer **Loops** until `1,000+` users).
   - **Paid Pro (Only When Active in v1 — Recurring Subscriptions Only):** Use **Stripe** or **Paddle** (Merchant of Record for global VAT/sales tax — Lemon Squeezy wound down independent store sign-ups). Verify cryptographic `Stripe-Signature` / Paddle webhook signatures before writing to **Supabase Postgres** `subscriptions` (PostgREST `SELECT`-only user RLS; writes restricted to `service_role`), verify signed JWT + active entitlement server-side on every Pro endpoint, include 1-click self-serve cancellation portal link (FTC Click-to-Cancel), and confirm hard **Spend Caps ON**.
5. **Accounts Registry:** Record any newly configured service project in `Accounts` Google Sheet (**NEVER** store passwords or API keys).

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/07-Prod-Wiring.md` containing: `analytics.ts` & `ErrorBoundary` crash-wiring summary, `public/_headers` CSP/HSTS config, OWASP ASVS L1 verification table, git/`dist/` secret-scan stdout, legal routes check, and Dual-Critic Round 1 -> Final diff log.
- Render `07-Prod-Wiring.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/07-Prod-Wiring.md docs/pdfs/07-Prod-Wiring.pdf "<Product> — 07 Production Wiring"
  gdrive mutate upload docs/pdfs/07-Prod-Wiring.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` exit `0`.
- Secret scan across repo and `dist/` returns 0 hits; `dist/_headers` contains CSP + HSTS; `/privacy/`, `/terms/`, `/about/`, `/contact/` build cleanly; backend endpoints (if any) return `401`/`403`/`400`/`413` on unauthenticated Pro, SSRF, or oversized requests.
- `gdrive readonly ls <productFolderId>` confirms `07-Prod-Wiring.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (OWASP ASVS L1 & Compliance Rubric):** Audits `public/_headers` CSP/HSTS, zero secrets in `dist/`, PII-free `analytics.ts` + crash handler, RLS/webhook signature verification (if Paid Pro), and truthful `/privacy/` & `/terms/` pages -> `Confidence: X%`.
- **Critic B (Freeform Adversarial Security & Cost Attacker):** Attempts to bypass Pro in DevTools, smuggle PII into GA4 URLs/events, break CSP, or trigger unbounded serverless/API bills -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `07-Prod-Wiring.pdf`.

## Human Gate
**NONE for Free launches (100% Automated).** If Paid Pro is live in v1, **30-sec Human Check**: confirm hard billing spend caps are ON and run 1 test checkout.
