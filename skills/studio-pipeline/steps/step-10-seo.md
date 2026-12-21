# Step 10: Live `.com` SEO Verification, E-E-A-T, Core Web Vitals & Search Console

## Context to Load
- ONLY Step 01's Keyword Cluster + Step 03A's Pre-Rendered SEO Route Map + live `https://<domain>.com` + `.studio/drive-manifest.json`.
- **Cohesion Note:** Keyword research (`Step 01`), static pre-rendered spoke URL architecture (`Step 03A`), and hero `<h1>` + worked-example FAQ layout (`Steps 03B` & `06`) were already built in Phases 1–2. **Step 10 audits live `.com` technical SEO, schema, Core Web Vitals, and submits the site to Google Search Console & Bing/IndexNow.**

## Actions (Expert Frameworks: *Google E-E-A-T & Helpful Content System* + *Ahrefs / Backlinko Utility-SEO Playbook*)
1. **Live 4-Surface Exact-Intent Audit (Brandable Name Rule + *Backlinko* Title Formula):**
   - Verify via live `curl` (raw pre-JS HTML!) across `/` AND every pre-rendered Hub-and-Spoke sub-intent route (`/<sub-tool>/`) that each page serves unique, non-duplicated:
     1. `<title>` (`<=60` chars front-loading the exact plain-English query)
     2. Visible TopBar subtitle + above-the-fold `<h1>`
     3. `<meta name="description">` (`140–160` chars: *"Free, instant in browser, no signup"*) + self-referencing `<link rel="canonical" href="https://<domain>.com/..." />`
     4. Below-the-fold **Worked Examples, Real Domain Methodology & FAQ** (linked to `/about/`, `/privacy/`, `/terms/`, `feedback@<domain>.com` for verifiable **Google E-E-A-T**).
   - Verify `robots.txt` points to `https://<domain>.com/sitemap.xml` and allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, and `PerplexityBot` for Google + AI Search citations.
2. **Validated JSON-LD Structured Data (Zero Search Spam):**
   - Validate live `SoftwareApplication` (`name`, `url`, `operatingSystem: "All"`, `applicationCategory`, `offers.price: "0.00"` — **NEVER fabricate `aggregateRating` or `reviewCount`**), `WebSite`, and `FAQPage` (matching visible FAQ text 1:1).
3. **Core Web Vitals (CWV) & Lighthouse SEO `>=95` Gate:**
   - Measure live `https://<domain>.com` verifying **`LCP <= 2.5s`**, **`INP <= 200ms`**, **`CLS <= 0.1`**, and **Lighthouse SEO `>=95`**.
4. **Google Search Console, Bing Webmaster & IndexNow Submission:**
   - Verify domain ownership in **Google Search Console** (via Cloudflare DNS TXT record) and **Bing Webmaster Tools**, submit `/sitemap.xml`, and ping IndexNow for `/` + the initial 5–15 Hub-and-Spoke URLs *(do NOT scale past 20 spoke URLs until Step 13/14 confirms `>=70%` GSC indexing)*.

## Mandatory Step PDF & `QA/Step-10-SEO/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-10-SEO` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Write `docs/steps/10-SEO.md` (raw `curl` pre-JS HTML audit across `/` + spokes, JSON-LD validation, E-E-A-T & Lighthouse/CWV metrics, GSC/sitemap submission receipts), render `10-SEO.pdf`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Raw `curl` confirms unique static `<title>`, `<h1>`, canonical, `robots.txt`, `/sitemap.xml`, and valid JSON-LD (`SoftwareApplication` + `FAQPage`) on live `https://<domain>.com` + all spoke URLs.
- Lighthouse SEO `>=95`, `LCP <= 2.5s`, `CLS <= 0.1`; `gdrive readonly ls <productFolderId>` confirms `10-SEO.pdf` and `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Technical SEO, E-E-A-T & Schema Rubric)** + **Critic B (Freeform SERP Competitor Benchmark vs. current Google `#1–#3`)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=80%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 11`.
