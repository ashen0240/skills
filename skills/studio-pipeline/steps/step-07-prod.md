# Step 07: Production Code, Technical SEO/CWV, Agent Discovery (`/llms.txt`), Sibling Flywheel, GA4-Only & OWASP

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`, `Products Registry` tab) + Step 02's GA4 event spec + Step 03A's Stack/SEO/OWASP architecture + `.studio/drive-manifest.json`.
- **Zero Post-QA Edits Rule:** Every HTML tag, JSON-LD schema, `/llms.txt`, `/.well-known/agent.json`, `sitemap.xml`, `robots.txt`, Cross-Portfolio Sibling Footer Link, and CWV optimization MUST be finalized **before** `Step 08` Staging QA!

## Actions (Expert Standards: *OWASP ASVS L1*, *Google E-E-A-T*, *AEO / `llmstxt.org` / WebMCP*)
1. **Canonical Studio GA4-Only Observability (`src/lib/studioTelemetry.ts` from `~/repos/skills/scripts/templates/studioTelemetry.ts` v7.10):**
   - Stick strictly to GA4 (`gtag.js` via `window.dataLayer.push(arguments)`, `VITE_GA4_MEASUREMENT_ID` / `VITE_GA_MEASUREMENT_ID` or `<script src="/consent-init.js" data-ga-id="G-...">` — zero Cloudflare Web Analytics or PostHog), Consent Mode v2 defaults, and attribution-safe `getAttributionSafePageLocation()` (preserves `utm_*` / `ref` / click-ID params while stripping user payload query strings; mirror the same whitelist in `public/consent-init.js`).
   - Wire the full standardized contract (`references/observability-standard.md`): `app_open` -> `input_loaded` -> `feature_used` -> `output_exported` (Key Event), handled `feature_error` in all tool `try/catch` blocks (including zero-PII `unsupported_ext_<ext>` on rejected file types so `Web Studio Operations` surfaces missing format demand), 3-tier zero-PII `exception` (`ErrorBoundary` + `window.onerror` + `unhandledrejection`), automatic `ui_friction` (rage/dead clicks via `data-track-id` + `panel_abandoned`), real-user `web_vital` (`LCP`/`INP`/`CLS`), and automatic `sibling_link_clicked` flywheel tracking.
   - **Funnel & Attribution Hygiene:** **Never** fire `trackInputLoaded()` (`input_loaded`) on passive `auto_boot` mount samples (only on explicit user upload/paste/URL/sample-click), and **never** pass reserved `{ source: ... }` in any GA4 event payload (use `input_source` or `error_source`).
2. **Complete 9-Pillar On-Site SEO (`v7.13`), Bing `IndexNow`, International `hreflang`, Deep AEO (`/llms.txt` + `/llms-full.txt`), CWV & Sibling Flywheel:**
   - **(#1) Cross-Site Sibling Mesh:** Automatically link all live studio `.com` sibling tools via `More Studio Tools` (`prerender-routes.mjs` v7.13 reads `web-studio-operations/src/config/products.json`).
   - **(#2) Competitor-Alternative & Comparison Spokes:** Include `>= 1` `-alternative` or `-vs-` spoke with a factual privacy/feature comparison `specTable`.
   - **(#3) Long-Tail Workflow / Corridor Spokes:** Pre-render intent-specific workflow/corridor pages reusing the same app with pre-loaded presets.
   - **(#4) Substantive E-E-A-T `/about/` + Trust Pages:** Pre-render `/about/` (engineering methodology, verifiable zero-upload privacy proof, `Last Verified` date), `/privacy/`, `/terms/`, and `/contact/`.
   - **(#5) Reference / Cheat-Sheet Linkable Asset Spoke:** Include `>= 1` evergreen reference guide (`-cheat-sheet`, `-guide`, `-calendar`, or `-reference`) designed for organic citations & AI Overviews.
   - **(#6) Core Web Vitals & Code-Splitting:** Split heavy vendor engines (`pdfjs-dist`, `pdf-lib`, etc.) via Vite `manualChunks` / dynamic imports, self-host fonts with `font-display: swap`, and verify **SEO `>=95`**, **`LCP <= 2.5s`**, **`INP <= 200ms`**, **`CLS <= 0.1`**.
   - **(#7) Richer Structured Data & Jump-Tabs:** Emit `Organization` (`sameAs` studio entity graph) + `WebSite` (`dateModified`) + `SoftwareApplication` (`UseAction`) + `ItemList` + `HowTo` + `BreadcrumbList` + `FAQPage` JSON-LD (zero fake `aggregateRating`), plus visible **Overview / Specs & Comparison / FAQ / Related Tools** jump-tabs (`#seo-section-tabs`) in `#seo-editorial`.
   - **(#8) Internal Linking, Zero Cannibalization & Branded `404.html`:** Visible breadcrumbs, same-language-only `#seo-related-tools`, separate `#seo-locale-switcher` and `#seo-legal-links`, contextual inline `[anchor](/spoke/)` links in `whyBullets`/`faqs`, zero duplicate `<title>`/`<h1>`, SERP length budgets (`<title>` `<= 62`, `<meta description>` `<= 160`), and auto-generated branded `dist/404.html`.
   - **(#9) International SEO (`hreflang`):** Wire `hreflang="x-default"` + `>= 2` localized top landing pages (`/es/`, `/de/`, etc.) in `seo-routes.json` (`alternates`) and `sitemap.xml`.
   - **(#10) Complete Technical Polish (`v7.14`):** `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">` (`noindex, follow` on `noindex: true`), honest git/config `<lastmod>`/`dateModified`, `og:image:width`/`height`/`alt` + `twitter:image:alt`, `Organization.logo` + `SoftwareApplication.screenshot` + `AboutPage` on `/about/` (no `SoftwareApplication` on legal routes), lazy `#seo-editorial-visual`, `content-visibility: auto`, GTM `preconnect`, and `dist/_worker.js` (`www -> apex 301` + `*.pages.dev` `X-Robots-Tag: noindex, nofollow`).
   - Verify `dist/llms.txt`, `dist/llms-full.txt`, `dist/.well-known/agent.json`, `dist/<indexNowKey>.txt`, `dist/sitemap.xml`, AI-welcoming `dist/robots.txt`, and `node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod` (exit `0`).
3. **OWASP ASVS L1 Security Hardening, Caching & Truthful Legal Routes:**
   - `public/_headers`: strict **CSP** (GA4 allowlisted, `font-src 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, immutable `Cache-Control` on `/assets/*` & `/fonts/*`, and `Access-Control-Allow-Origin: *` + `Cache-Control` on `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`.
   - Pre-render truthful `/privacy/`, `/terms/`, `/about/`, `/contact/`, and `public/ads.txt` (state clearly that user files are processed **100% locally in the browser** and never uploaded to servers, while noting standard Google Analytics 4 and display-ad network scripts).
4. **Mandatory Post-SEO QA Agent (`references/seo-qa-checklist.md`):**
   - After `verify-repo-gates.mjs --stage=prod` exits `0`, spawn a fresh isolated **Post-SEO QA Agent** (`invoke_subagent`) to audit every item `#1–#14` in `references/seo-qa-checklist.md` and return `SEO_QA_VERDICT: PASS` before advancing to `Step 08`.

## Mandatory Step PDF & Blind Adversarial `QA/Step-07-Prod-Wiring/Turn-N` Bot Reports
- Upload `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (`>=80%` both) + Post-SEO QA Checklist receipt (`SEO_QA_VERDICT: PASS`) to `QA/Step-07-Prod-Wiring/` and `07-Prod-and-SEO-Wiring.pdf` to `<productFolderId>`.

## Human Gate
**NONE for Free launches (100% Automated).**
