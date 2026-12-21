# Step 10: SEO, E-E-A-T & AI Search Engine Setup (Explicit SEO Step)

## Context to Load
- ONLY Step 1's target keywords + live `https://<domain>.com` + `Processes` tab `t.advzmr6mttyc` (Step 4) + `.studio/drive-manifest.json`.
- Goal: Rank Top 3 on Google Organic Search and earn direct citations in AI Answer Engines (Google AI Overviews, ChatGPT Search, Perplexity).

## Actions (Expert Frameworks: *Google E-E-A-T & Helpful Content System* + *Ahrefs / Backlinko Utility-SEO Playbook*)
1. **Exact-Intent On-Page SEO (Brandable Name Rule + *Backlinko* Front-Loaded Title Formula):**
   - Even when the brand name is abstract (`SplitHue`, `ZoneScrub`), explicitly surface the exact plain-English search query users type in **all 4 places**:
     1. `<title>` (`<Brand> — Free <Exact Primary Search Query>` or `<Exact Primary Query> — Free Online Tool | <Brand>`, `<=60` chars)
     2. Visible TopBar subtitle + above-the-fold `<h1>` (zero clutter in the interactive workspace)
     3. `<meta name="description">` (`140–160` chars highlighting *"Free, instant in browser, no signup"*)
     4. Clean below-the-fold **Worked Examples + FAQ** section
   - Enforce self-referencing `<link rel="canonical" href="https://<domain>.com/..." />` on every route, clean `robots.txt` pointing to `/sitemap.xml` (explicitly allowing `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`), and static/pre-rendered headline + schema + FAQ in initial HTML so crawlers never wait on client JS.
2. **Google E-E-A-T & Anti-Pogo-Sticking Signals (*Helpful Content System*):**
   - **Experience & Instant Dwell Time:** Tool loads interactive sample data in `<2s` above the fold with zero signup wall so searchers engage immediately instead of bouncing back to Google SERPs.
   - **Expertise & Trustworthiness:** Below-the-fold guide explains **real domain methodology & concrete worked examples** (never generic AI filler) linked to verifiable `/about/` authorship, `/privacy/`, `/terms/`, and `feedback@<domain>.com`.
3. **Validated JSON-LD Structured Data (Search + AI Overviews — Zero Spam):**
   - Embed schema.org JSON-LD for **`SoftwareApplication`** (`name`, `url`, `operatingSystem: "All"`, `applicationCategory`, `offers.price: "0.00"`, `priceCurrency: "USD"` — **NEVER fabricate `aggregateRating` or `reviewCount`** per Google Search Spam Policy), **`WebSite`**, and **`FAQPage`** (matching visible FAQ text 1:1).
4. **Core Web Vitals (CWV), Search Console & *Ahrefs* Hub-and-Spoke Programmatic SEO Pilot:**
   - Verify **LCP <= 2.5s**, **INP <= 200ms**, **CLS <= 0.1** (lazy-load heavy chunks like `pdfjs-dist`, reserve explicit dimensions for media & future ad slots).
   - Submit domain + `/sitemap.xml` to **Google Search Console** (Cloudflare DNS TXT verification) & **Bing Webmaster Tools**, plus prepare 3–5 authority directory listings (AlternativeTo, Product Hunt, niche utility lists).
   - **Hub-and-Spoke pSEO Pilot (When Long-Tail Sub-Intents Exist):** Ship a controlled **10–20 URL pilot** linked from a clean footer/hub where **each spoke URL pre-configures the interactive tool for that specific sub-intent** (e.g., `/deuteranopia-simulator/`, `/strip-pdf-metadata/`) + unique worked example & FAQ. Monitor GSC for 30 days and scale past 20 URLs **only if >=70% index cleanly**.

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/10-SEO.md` containing: live `curl` audit of `<title>`, `<h1>`, `<meta description>`, canonical, `robots.txt`, and `/sitemap.xml`; validated JSON-LD blocks; E-E-A-T & CWV (`LCP`/`INP`/`CLS` + Lighthouse SEO `>=95`) report; Hub-and-Spoke URL table; and Dual-Critic Round 1 -> Final diff log.
- Render `10-SEO.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/10-SEO.md docs/pdfs/10-SEO.pdf "<Product> — 10 SEO & E-E-A-T"
  gdrive mutate upload docs/pdfs/10-SEO.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- `curl` confirms canonical tag, `robots.txt`, `/sitemap.xml`, and valid JSON-LD `SoftwareApplication` + `FAQPage` (zero fake ratings) on live `https://<domain>.com`.
- Lighthouse SEO score `>=95`, `LCP <= 2.5s`, `CLS <= 0.1`; `gdrive readonly ls <productFolderId>` confirms `10-SEO.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Technical SEO, E-E-A-T & Schema Rubric):** Audits 4-surface exact-intent keyword placement, canonicals, JSON-LD validity, CWV metrics, E-E-A-T trust signals, and zero thin pSEO pages -> `Confidence: X%`.
- **Critic B (Freeform SERP Competitor Benchmark):** Compares live `https://<domain>.com` side-by-side against current Google `#1–#3` organic results for the primary query: *"Does our page load faster, solve the query quicker above the fold, and earn higher click-through + dwell time?"* -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `10-SEO.pdf`.

## Human Gate
**NONE — 100% Automated** (1-click Google Search Console DNS TXT verify if not already verified via Cloudflare).
