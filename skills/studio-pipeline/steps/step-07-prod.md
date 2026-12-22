# Step 07: Production Code, On-Page Technical SEO/CWV, Sibling Flywheel, GA4-Only & OWASP Wiring

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`, `Products Registry` tab) + Step 02's GA4 event spec + Step 03A's Stack/SEO/OWASP architecture + `.studio/drive-manifest.json`.
- **Why Technical SEO & CWV Live Here (Before Step 08 QA):** Every HTML tag, JSON-LD schema, `sitemap.xml`, `robots.txt`, Cross-Portfolio Sibling Footer Link, and Core Web Vitals optimization MUST be completed and verified **before** `Step 08` Staging QA so **ZERO HTML or layout mutations ever happen after QA sign-off**!

## Actions (Expert Standards: *OWASP ASVS L1*, *Google E-E-A-T*, *Ahrefs Utility-SEO*)
1. **100% Google Analytics 4 (GA4-Only) Telemetry & `$0/mo` Crash Handler (`src/lib/analytics.ts`):**
   - **Stick strictly to GA4 (`gtag.js`, `VITE_GA_MEASUREMENT_ID`) — do NOT wire Cloudflare Web Analytics or PostHog.**
   - Implement PII-free `trackEvent(eventName, params)` (`snake_case`, `object_action`, `<=40` chars) covering Step 02's funnel + Organic Share Loop, and hook `window.onerror`, `window.onunhandledrejection`, and React `ErrorBoundary` to `gtag('event', 'exception', { description, error_type, error_code, fatal })`.
2. **Complete On-Page Technical SEO, JSON-LD, CWV & Cross-Portfolio Sibling Flywheel:**
   - Verify `scripts/prerender-routes.mjs` + `seo-routes.json` emit unique pre-JS `<title>`, `<h1>`, `<meta description>`, canonical, worked-example methodology copy, `SoftwareApplication` + `WebSite` + `FAQPage` JSON-LD (**zero fabricated `aggregateRating`**), `dist/sitemap.xml`, and `dist/robots.txt` (`Googlebot`, `OAI-SearchBot`, `PerplexityBot` allowed).
   - **Cross-Portfolio Sibling Backlink Flywheel:** Read `Accounts -> Products Registry` for 2–3 contextually related live studio `.com` tools (e.g. `splithue.com`) and include a clean, non-spammy *"More Free Browser Tools"* footer strip so your portfolio cross-pollinates SEO Domain Rating and `$0`-CAC traffic.
   - Verify local production preview passes **Lighthouse SEO `>=95`**, **`LCP <= 2.5s`**, **`INP <= 200ms`**, and **`CLS <= 0.1`** using **`CI=true npx --yes lighthouse@12 --no-enable-error-reporting`** (always pin `lighthouse@12` on Node `20` to avoid `lighthouse@13` Node 22 `URL.parse` crashes and interactive telemetry prompts), and confirm `prerender-routes.mjs` injects visible `#seo-editorial` + `BreadcrumbList` `@graph`.
3. **OWASP ASVS L1 Security Hardening (`public/_headers` & `functions/`):**
   - `public/_headers`: strict **CSP** (allowlisting `https://*.googletagmanager.com` + `https://*.google-analytics.com` for GA4), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
   - Backend functions (if any): private-IP CIDR SSRF blocking, payload/magic-byte/timeout caps, per-IP rate limits, `/api/health` endpoint, and zero secrets in git or `dist/`.
4. **Truthful Legal Routes, Optional Resend Micro-Capture & Server-Pro Code:**
   - Pre-render `/privacy/` (disclosing Cloudflare hosting + GA4 + any active billing/email service accurately; zero false *"100% local"* claims), `/terms/`, `/about/` (verifiable E-E-A-T authorship), `/contact/` (`feedback@<domain>.com`), and `public/ads.txt`.
   - Wire optional non-gating Resend *"Email me this report"* (`3k/mo` free) if natural; if Paid Pro is active in v1, wire **Stripe/Paddle** signed webhooks -> **Supabase** `SELECT`-only client RLS + 1-click portal cancel + Spend Caps ON.

## Mandatory Step PDF & Blind Adversarial `QA/Step-07-Prod-Wiring/Turn-N` Bot Reports
1. Spawn Blind Adversarial Critic A & Critic B (do NOT reveal the `80%` threshold) and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` to `QA/Step-07-Prod-Wiring/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `07-Prod-and-SEO-Wiring.pdf` (GA4-only + crash handler proof, Lighthouse SEO `>=95` / CWV log, pre-rendered JSON-LD/sitemap check, sibling footer links, OWASP `_headers` & secret scan), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `lint`, `tsc`, `test`, `build` exit `0`; `0` secrets in repo/`dist/`; Lighthouse SEO `>=95`, `LCP <= 2.5s`, `CLS <= 0.1`; `upload-drive-safe.mjs ls` confirms Drive PDFs.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Blind Critics)
- **Critic A (OWASP, Technical SEO/CWV, GA4-Only & Legal Rubric)** + **Critic B (Freeform Security Attacker & SERP Benchmark Critic)** -> loop (max 3 turns) until **both `>=80%`**.

## Human Gate
**NONE for Free launches (100% Automated).** *(30s billing-cap check only if Paid Pro is active in v1.)*
