# Step 07: Production Code, Technical SEO/CWV, Agent Discovery (`/llms.txt`), Sibling Flywheel, GA4-Only & OWASP

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`, `Products Registry` tab) + Step 02's GA4 event spec + Step 03A's Stack/SEO/OWASP architecture + `.studio/drive-manifest.json`.
- **Zero Post-QA Edits Rule:** Every HTML tag, JSON-LD schema, `/llms.txt`, `/.well-known/agent.json`, `sitemap.xml`, `robots.txt`, Cross-Portfolio Sibling Footer Link, and CWV optimization MUST be finalized **before** `Step 08` Staging QA!

## Actions (Expert Standards: *OWASP ASVS L1*, *Google E-E-A-T*, *AEO / `llmstxt.org` / WebMCP*)
1. **Canonical Studio GA4-Only Observability (`src/lib/studioTelemetry.ts` from `~/repos/skills/scripts/templates/studioTelemetry.ts` v7.10):**
   - Stick strictly to GA4 (`gtag.js` via `window.dataLayer.push(arguments)`, `VITE_GA4_MEASUREMENT_ID` / `VITE_GA_MEASUREMENT_ID` or `<script src="/consent-init.js" data-ga-id="G-...">` — zero Cloudflare Web Analytics or PostHog), Consent Mode v2 defaults, and attribution-safe `getAttributionSafePageLocation()` (preserves `utm_*` / `ref` / click-ID params while stripping user payload query strings; mirror the same whitelist in `public/consent-init.js`).
   - Wire the full standardized contract (`references/observability-standard.md`): `app_open` -> `input_loaded` -> `feature_used` -> `output_exported` (Key Event), handled `feature_error` in all tool `try/catch` blocks (including zero-PII `unsupported_ext_<ext>` on rejected file types so `Web Studio Operations` surfaces missing format demand), 3-tier zero-PII `exception` (`ErrorBoundary` + `window.onerror` + `unhandledrejection`), automatic `ui_friction` (rage/dead clicks via `data-track-id` + `panel_abandoned`), real-user `web_vital` (`LCP`/`INP`/`CLS`), and automatic `sibling_link_clicked` flywheel tracking.
   - **Funnel & Attribution Hygiene:** **Never** fire `trackInputLoaded()` (`input_loaded`) on passive `auto_boot` mount samples (only on explicit user upload/paste/URL/sample-click), and **never** pass reserved `{ source: ... }` in any GA4 event payload (use `input_source` or `error_source`).
2. **Complete Technical SEO, Bing `IndexNow`, International `hreflang`, Deep AEO (`/llms.txt` + `/llms-full.txt`), CWV & Sibling Flywheel:**
   - Verify `scripts/prerender-routes.mjs` (`v7.7`) + `seo-routes.json` emit unique `<title>`, `<h1>`, canonical, `<html lang="...">`, `hreflang` + `x-default`, `<link rel="alternate" type="text/markdown" href="/llms.txt">`, visible `#seo-editorial` containing **"Why It Matters" (`whyBullets`) + HTML Specification `<table>` (`specTable`) + `>=6–10` primary FAQs (`>=4–6` unique spoke FAQs)**, `SoftwareApplication` (`UseAction`) + `BreadcrumbList` + `WebSite` + `FAQPage` JSON-LD (zero fake `aggregateRating`), `dist/llms.txt`, **`dist/llms-full.txt`**, `dist/.well-known/agent.json`, `dist/<indexNowKey>.txt`, `dist/sitemap.xml`, and Bing/AI-welcoming `dist/robots.txt` (`Bingbot`, `DuckDuckBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `LLMs-Txt:`).
   - Include 2–3 related live studio `.com` sibling tools in a clean *"More Browser Tools"* footer strip.
   - Verify `CI=true npx --yes lighthouse@12 --no-enable-error-reporting` passes **SEO `>=95`**, **`LCP <= 2.5s`**, **`INP <= 200ms`**, and **`CLS <= 0.1`**, and run `node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod` (exit `0`).
3. **OWASP ASVS L1 Security Hardening & Truthful Legal Routes:**
   - `public/_headers`: strict **CSP** (GA4 allowlisted, `font-src 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
   - Pre-render truthful, **future-proof** `/privacy/`, `/terms/`, `/about/`, `/contact/`, and `public/ads.txt` (**never** promise `"100% free forever"`, `"unlimited usage"`, or `"files never leave your device / 0 bytes uploaded"` — state cleanly that standard browser tasks execute in-session while optional cloud/batch features, usage limits, or paid plans may process data server-side and evolve over time).

## Mandatory Step PDF & Blind Adversarial `QA/Step-07-Prod-Wiring/Turn-N` Bot Reports
- Upload `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (`>=80%` both) to `QA/Step-07-Prod-Wiring/` and `07-Prod-and-SEO-Wiring.pdf` to `<productFolderId>`.

## Human Gate
**NONE for Free launches (100% Automated).**
