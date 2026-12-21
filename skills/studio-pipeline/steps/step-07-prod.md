# Step 7: Production Wiring (Security, Analytics, Email & Payments)

## Context to Load
- ONLY `Processes` tab `t.advzmr6mttyc` (Backend & Hosting Guide) + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 2's upfront GA4 event spec.

## Actions
1. **Analytics & Zero-Cost Production Crash Visibility (Always On Day 1 — $0/mo):**
   - Wire **Google Analytics 4 (GA4)** via `gtag` firing all Step 2 custom feature events (`app_open`, `tab_switched`, core actions, exports, errors).
   - Wire global `window.onerror` + `window.onunhandledrejection` to `gtag('event', 'exception', { description, fatal })` so silent browser crashes in production (especially iOS Safari) show up immediately in GA4 at `$0/mo`.
   - Enable **Cloudflare Web Analytics** (auto-injected, zero cookies) once custom domain is attached at Step 9.
2. **Feedback & Email Infrastructure (Tiered — Don't Overbuild Early):**
   - **Day 1 Free Launch:** Wire free **Cloudflare Email Routing** (`feedback@<domain>.com` -> central Gmail) visible in footer (or Formspree if zero-email-exposure needed).
   - **When Auth / Email List Is Needed:** Use **Resend** (free up to 3,000 emails/mo) for transactional magic links/receipts or a lightweight waitlist/launch capture; add **Loops** only once you have 1,000+ signups needing lifecycle drip sequences. Verify SPF/DKIM/DMARC records in Cloudflare DNS.
3. **Subscription Payments (Only When Paid Pro Is Enabled — Recurring Only):**
   - Use **Stripe** (or **Paddle** as Merchant of Record if you want hands-off global VAT/sales tax compliance — note Lemon Squeezy wound down independent sign-ups into Stripe Managed Payments).
   - Wire webhook -> **Supabase Postgres** entitlement table (`subscriptions` with RLS ON) -> verify every Pro feature executes **server-side** via Edge Function checking signed JWT + active subscription.
4. **Security Hardening:**
   - Zero secrets in git or `dist/` bundle; SSRF/private-IP blocking, payload size caps, timeouts, and per-IP/per-user rate limits on every backend function; confirm hard **Spend Caps ON** on Supabase & paid APIs.
5. **Accounts Registry:** Log every new service/dashboard URL in the `Accounts` Google Sheet (NEVER store raw passwords or API keys).

## Automated Gate (Objective Pass/Fail)
- Zero secrets found in git or `dist/`.
- Every backend endpoint rejects private IPs, oversized payloads, and unauthenticated Pro requests (`401`/`403`).
- GA4 `gtag` events verified firing in code.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Security & Ops Rubric):** Audits zero secrets in git/`dist/`, RLS policies, unbypassable server-side Pro checks, GA4 events, email SPF/DKIM/DMARC, and billing spend caps -> `Confidence: X%`.
- **Critic B (Freeform Attacker):** Tries to bypass Pro in DevTools, spam public endpoints, or trigger unbounded API/server costs -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate to human.

## Human Gate
**NONE for Free launches (Automated).** If Paid Pro is enabled in v1, **30-sec Human Check**: confirm billing caps are ON and run 1 test checkout.
