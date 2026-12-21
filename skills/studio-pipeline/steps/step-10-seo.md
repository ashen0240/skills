# Step 10: SEO & Organic Search Engine Setup (Explicit SEO Step)

## Context to Load
- ONLY Step 1's target keywords + live `.com` domain + `Processes` tab `t.advzmr6mttyc` (Step 4).
- Goal: Make every web utility rank Top 3 on Google and get cited cleanly by AI answer engines (ChatGPT Search, Perplexity, Google AI Overviews).

## Actions
1. **On-Page & Exact-Intent SEO Foundation (Brandable Name Rule):**
   - Even when the brand name is non-descriptive (e.g., `SplitHue` instead of `ColorBlindSimulator`), explicitly surface the exact primary search queries users type in **all 4 places**: `<title>` (`<Brand> — Free <Exact Primary Query>`), visible above-the-fold `<h1>` + subtitle, `<meta name="description">`, and a clean below-the-fold FAQ/explainer block (without cluttering the hero workspace).
   - Add a self-referencing `<link rel="canonical" href="https://<domain>.com/" />` on every route.
   - Clean `robots.txt` pointing to `/sitemap.xml` (with explicit AI crawler policy — allow `OAI-SearchBot`/`PerplexityBot` if you want AI search citations).
   - Verify SSR/static HTML renders core headline, description, and schema directly in `index.html` (so Googlebot sees full content without waiting on JS).
2. **JSON-LD Structured Data (Search + AI Citation Ready — Zero Spam):**
   - Embed validated JSON-LD for **`SoftwareApplication`** (`name`, `operatingSystem: "All"`, `applicationCategory`, `offers.price: "0.00"` — **NEVER fabricate `aggregateRating` or `reviewCount`** per Google Search Spam Policy), **`WebSite`**, and **`FAQPage`** (heavily parsed by LLMs & AI search).
3. **Core Web Vitals (CWV) Gate:**
   - Verify **LCP <= 2.5s**, **INP <= 200ms**, **CLS <= 0.1** (lazy-load heavy libraries like `pdfjs-dist`, optimize images, reserve explicit dimensions for media/ad containers so layout never shifts).
4. **Search Console & Directory Seeding:**
   - Submit domain + `/sitemap.xml` to **Google Search Console** (instant verify via Cloudflare DNS TXT record) and **Bing Webmaster Tools**.
   - List on 3–5 high-authority relevant directories (Product Hunt, AlternativeTo, BetaList, niche tool lists) for initial domain authority backlinks.
5. **Programmatic SEO Pilot (For High-Traffic Utilities — Optional Scale Lever):**
   - If the utility has distinct long-tail queries (e.g., *"deuteranopia simulator"*, *"check PDF for colorblindness"*, *"convert X to Y"*), launch a **controlled pilot of 10–20 genuinely useful, intent-specific landing pages** linked in a clean hub-and-spoke footer/directory — each with unique interactive presets/FAQs (never thin spam).
   - Monitor Google Search Console for 30 days; only scale past 20 URLs once **>=70% of pilot URLs index cleanly**.

## Automated Gate (Objective Pass/Fail)
- `curl` verifies canonical tag, `robots.txt`, `/sitemap.xml`, and valid JSON-LD `SoftwareApplication` + `FAQPage` markup in live production HTML.
- Lighthouse / CWV check passes LCP <= 2.5s, CLS <= 0.1, SEO score >= 95.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Technical SEO Rubric):** Audits canonicals, `robots.txt`, `/sitemap.xml`, JSON-LD `SoftwareApplication` + `FAQPage` validity, Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), and zero thin pages -> `Confidence: X%`.
- **Critic B (Freeform Search Intent Critic):** Compares our live page against the current Google #1–#3 competitors for our target keywords and checks if our copy, speed, and utility beat them -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate to human.

## Human Gate
**NONE — 100% Automated** (except 1-click Google Search Console verify if not automated via DNS).
