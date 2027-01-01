# On-Site SEO & Technical QA Checklist (`v7.24` — Track A of Pre-Deploy QA Agent)

Executed automatically **before any deploy** by the isolated **Pre-Deploy QA Agent** (`references/pre-deploy-qa.md` — `full` mode by default, or `light` mode when the user asks to expedite / *"run lighter validation"*). Every item below MUST be verified mechanically with `PASS` / `FAIL` + file/command evidence (**zero rubber-stamping**).

---

## Mandatory 14-Point On-Site SEO Checklist

1. **Zero-Drift Prerenderer & Clean `public/` Sync:** `apps/<slug>/scripts/prerender-routes.mjs` is byte-identical to `skills/scripts/prerender-routes.mjs` (`v7.17`), source `index.html` contains `<link rel="canonical" href="https://<domain>/" />`, and `public/` contains zero stale files shadowed by `prerender-routes.mjs` (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `404.html`).
2. **Canonical Apex, HTTP `Link` Canonical, `www -> apex 301`, Uppercase 301, 410, Markdown Negotiation & Machine-File/`*.pages.dev` Noindex:** `dist/_worker.js` redirects `www.<domain>` -> `<domain>` (`301`), redirects uppercase non-asset paths to lowercase (`301`), supports `gonePaths` (`410`), supports `Accept: text/markdown` content negotiation with `Vary: Accept`, emits `X-Robots-Tag: noindex, nofollow` on `*.pages.dev`, emits `X-Robots-Tag: noindex, follow` on machine files & `.md` twins (`/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/ads.txt`, `/manifest.webmanifest`, `*.md`), AND emits `Link: <https://<host><path>>; rel="canonical"` on `200 text/html` responses.
3. **Branded `404.html` & HTML Sitemap (`/sitemap/`):** `dist/404.html` exists with `<meta name="robots" content="noindex, follow">` + `/` + top spokes; `dist/sitemap/index.html` exists, is linked from `#seo-legal-links`, and is listed in `sitemap.xml`.
4. **Robots Meta Directives:** Every indexable route emits `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`; any `noindex: true` route emits `<meta name="robots" content="noindex, follow" />` and is omitted from `sitemap.xml`.
5. **SERP Length Hygiene & Zero Cannibalization:** Every indexable route has a unique `<title>` (`<= 62` chars) and unique `<meta name="description">` (`120–160` chars on `/` and default-language tool spokes), static `<h1>` in `#root`/`#studio-root`, zero raw unrendered Markdown links (`](/path/)`), and cross-page 4-gram Jaccard editorial overlap `<= 30%`.
6. **Honest `<lastmod>` & Visible Attribution:** `sitemap.xml` `<lastmod>`, JSON-LD `dateModified`, and visible `#seo-editorial-meta` (`Last updated: YYYY-MM-DD · Verified by...`) derive from `route.dateModified` -> `config.lastModified` -> `git log -1` (never blindly stamped with today's date).
7. **Complete Social, Favicon & WebP Visuals:** `og:image`, `og:image:width` (`1200`), `og:image:height` (`630`), `og:image:alt`, and `twitter:image:alt` present on every route; `public/favicon.ico`, `public/og-image.png`, and `public/og-image.webp` exist (`#seo-editorial-visual` renders `<picture>` WebP `srcset`).
8. **Complete Structured Data (JSON-LD) & Visible Breadcrumbs/HowTo:**
   - Homepage emits `Organization` (with `logo` `ImageObject` + `sameAs`), `WebSite` (`dateModified`), `WebPage` (`SpeakableSpecification` targeting `#seo-tldr` & `#frequently-asked-questions`), `ItemList`, `HowTo`, `SoftwareApplication` (`UseAction`, `image`, `screenshot`, zero fake `aggregateRating`), `BreadcrumbList`, and `FAQPage`.
   - Every route with `howToSteps` renders visible `<div id="how-to-use"><ol>...</ol></div>` matching its `HowTo` JSON-LD (never hidden JSON-LD-only `HowTo`).
   - Non-home routes render visible `#seo-breadcrumb` (`aria-current="page"`) matching `BreadcrumbList`.
   - `/about/` emits `AboutPage` JSON-LD and omits `SoftwareApplication`; `/privacy/`, `/terms/`, `/contact/` omit `SoftwareApplication`.
9. **Clean Internal Linking, Zero Orphan Spokes & Hub-and-Spoke Architecture:**
   - `#seo-related-tools` links **only `<= 5` topically related** same-language tool spokes (+ `/sitemap/` link), zero legal/locale leaks.
   - **Zero Orphan Spokes (v7.18 Hard Gate):** Because `#seo-related-tools` is capped at 5 links, **every** default-language tool spoke MUST receive `>= 1` (target `>= 2`) contextual inline `[anchor](/spoke/)` link from `/` or sister spokes (`lead`, `whyBullets`, `howToSteps`, `sections`, or `faqs`) so zero money spokes end up `"URL is unknown to Google"` in GSC.
   - `#seo-locale-switcher` holds localized landing links; `#seo-legal-links` holds `/about/`, `/privacy/`, `/terms/`, `/contact/`, `/sitemap/`.
   - **Hub-and-Spoke `#seo-studio-siblings`** (only on `/` and `/about/`): smaller standalone tools link **only** to `https://crispwebtools.com/` (zero smaller-to-smaller cross-linking); `crispwebtools.com` links to live studio tools; all studio URLs include a trailing `/` (zero `Page with redirect` noise in GSC).
10. **Editorial Depth, Comparison & Linkable Assets:**
    - `>= 1` competitor-alternative / comparison spoke (`-alternative` / `-vs-`) with `specTable`.
    - `>= 1` reference / cheat-sheet linkable asset spoke (`-cheat-sheet` / `-guide` / `-calendar` / `-reference`).
    - `/about/` E-E-A-T page + `/privacy/`, `/terms/`, `/contact/`, and `public/ads.txt`.
    - Visible `#seo-tldr` answer-first citation capsule, `#seo-editorial-meta`, `#seo-section-tabs`, `lead`, `whyBullets`, `howToSteps` (`#how-to-use`), route-specific `sections` (`paragraphs`), `faqs` (`>= 6` primary, `>= 4` spoke), and lazy-loaded `#seo-editorial-visual`.
11. **Full International SEO (`hreflang` + Localized Interactive UI):** `<html lang>`, `og:locale`, `hreflang="x-default"`, and `>= 2` localized routes (`/es/`, `/de/`, etc.) present in HTML & `sitemap.xml`, AND interactive UI strings (`src/core/i18n.ts`) are localized when visiting localized routes.
12. **AEO, Markdown Twins, Agent Discovery & `/cdn-cgi/` Hygiene:** `dist/llms.txt`, `dist/llms-full.txt` (including GFM `specTable` tables & `sections`), per-route Markdown twins (`dist/index.md` & `dist/<slug>/index.md` with `<link rel="alternate" type="text/markdown">`), `dist/.well-known/agent.json`, `dist/<indexNowKey>.txt`, and AI-welcoming `dist/robots.txt` (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `DuckAssistBot`, `MistralAI-User`, `Amazonbot`, `LLMs-Txt:`, `Disallow: /cdn-cgi/`), plus Cloudflare zone `email_obfuscation: off`.
13. **Performance, Caching & Security Headers (`public/_headers` + `<head>`):**
    - Strict CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.
    - `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and `/fonts/*`.
    - `Access-Control-Allow-Origin: *` + `Cache-Control` on `/llms.txt`, `/llms-full.txt`, and `/.well-known/agent.json`.
    - `content-visibility: auto` on `#seo-editorial` and `<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin />`.
14. **Mechanical Gates & Live Verification (`v7.24`):**
    - `node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod [--require-qa]` exits `0` (including zero Safari-hostile `preserveDrawingBuffer: true` WebGL init, full `WorkspaceMode` WebMCP coverage, full nested `i18n` view coverage, GSC indexing hard gates, Legal/Security sign-off, and fresh `record-qa-receipt.mjs` SHA-256 + `capture-full-surface.mjs` matrix receipt when `--require-qa` is passed).
    - Post-deploy (`Step 11` / Fleet): `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` exits `0` (`6/6` crawler UAs `200`, `www -> apex 301`, HTTP `Link: rel="canonical"`, machine-file `X-Robots-Tag: noindex, follow`, `Disallow: /cdn-cgi/`, Cloudflare `email_obfuscation: off`, DNS GSC TXT, IndexNow, Observability Hub), and post-hydration browser check confirms single visible `<h1>` and clean heading hierarchy (`h1 -> h2 -> h3`).

---

## Post-SEO QA Agent Output Contract

The Post-SEO QA Agent MUST return:
- `SEO_QA_VERDICT: PASS | FAIL`
- A 14-row markdown checklist table (`#1`–`#14`) with `PASS` / `FAIL` and concrete proof for each app audited.
- Any failing item blocks step progression until fixed and re-verified.
