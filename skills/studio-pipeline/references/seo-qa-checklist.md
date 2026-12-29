# On-Site SEO & Technical QA Checklist + Post-SEO QA Agent Contract (`v7.14`)

Whenever an SEO step finishes (**`Step 07`**, **`Step 11`**, or any **Fleet SEO Patch**), spawn a **fresh, isolated Post-SEO QA Agent** (`invoke_subagent`) to independently audit **every single item below** against the actual built files (`dist/`, `public/`, `seo-routes.json`, `scripts/prerender-routes.mjs`) and live URLs. **Zero rubber-stamping:** every item MUST be verified mechanically with a `PASS` / `FAIL` + file/command evidence.

---

## Mandatory 14-Point On-Site SEO Checklist

1. **Zero-Drift Prerenderer Sync:** `apps/<slug>/scripts/prerender-routes.mjs` is byte-identical to `skills/scripts/prerender-routes.mjs` (`v7.14+`).
2. **Canonical Apex, `www -> apex 301` & `*.pages.dev` Noindex:** `dist/_worker.js` (generated via `public/_worker.js` or `scripts/build-worker.mjs`) redirects `www.<domain>` -> `<domain>` (`301`) AND emits `X-Robots-Tag: noindex, nofollow` on `*.pages.dev`.
3. **Branded `404.html` (Zero Soft-404s):** `dist/404.html` exists with `<meta name="robots" content="noindex, follow">` and links back to `/` and top spokes.
4. **Robots Meta Directives:** Every indexable route emits `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`; any `noindex: true` route emits `<meta name="robots" content="noindex, follow" />` and is omitted from `sitemap.xml`.
5. **SERP Length Hygiene & Zero Cannibalization:** Every indexable route has a unique `<title>` (`<= 62` chars) and unique `<meta name="description">` (`<= 160` chars), plus static `<h1>` in `#root`.
6. **Honest `<lastmod>` & `dateModified`:** `sitemap.xml` `<lastmod>` and JSON-LD `dateModified` derive from `route.dateModified` -> `config.lastModified` -> `git log -1` (never blindly stamped with today's date on unchanged builds).
7. **Complete Social / OG / Twitter Image Metadata:** `og:image`, `og:image:width` (`1200`), `og:image:height` (`630`), `og:image:alt`, and `twitter:image:alt` present on every route; `public/og-image.png` exists.
8. **Complete Structured Data (JSON-LD):**
   - Homepage emits `Organization` (with `logo` `ImageObject` + `sameAs`), `WebSite` (`dateModified`), `ItemList`, `HowTo`, `SoftwareApplication` (`UseAction`, `image`, `screenshot`, zero fake `aggregateRating`), `BreadcrumbList`, and `FAQPage`.
   - `/about/` emits `AboutPage` JSON-LD and omits `SoftwareApplication`.
   - `/privacy/`, `/terms/`, `/contact/` omit `SoftwareApplication`.
9. **Clean Internal Linking, Locale Separation & Contextual Links:**
   - `#seo-related-tools` links **only** same-language tool spokes (zero `/privacy/`, `/terms/`, `/contact/`, `/es/`, `/de/` leaks).
   - `#seo-locale-switcher` holds localized landing links; `#seo-legal-links` holds `/about/`, `/privacy/`, `/terms/`, `/contact/`.
   - `#seo-studio-siblings` links `>= 2` live studio `.com` siblings.
   - Contextual inline `[anchor](/spoke/)` links appear inside `whyBullets` or `faqs` on key routes.
10. **Editorial Depth, Comparison & Linkable Assets:**
    - `>= 1` competitor-alternative / comparison spoke (`-alternative` / `-vs-`) with `specTable`.
    - `>= 1` reference / cheat-sheet linkable asset spoke (`-cheat-sheet` / `-guide` / `-calendar` / `-reference`).
    - `/about/` E-E-A-T page + `/privacy/`, `/terms/`, `/contact/`, and `public/ads.txt`.
    - Visible `#seo-section-tabs`, `whyBullets`, `faqs` (`>= 6` primary, `>= 4` spoke), and lazy-loaded `#seo-editorial-visual` (`<img loading="lazy" width height alt>`).
11. **International SEO (`hreflang`):** `<html lang>`, `og:locale`, `hreflang="x-default"`, and `>= 2` localized routes (`/es/`, `/de/`, etc.) present in HTML and `sitemap.xml`.
12. **AEO & Agent Discovery:** `dist/llms.txt`, `dist/llms-full.txt`, `dist/.well-known/agent.json`, `dist/<indexNowKey>.txt`, and AI-welcoming `dist/robots.txt` (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `LLMs-Txt:`).
13. **Performance, Caching & Security Headers (`public/_headers` + `<head>`):**
    - Strict CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.
    - `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and `/fonts/*`.
    - `Access-Control-Allow-Origin: *` + `Cache-Control` on `/llms.txt`, `/llms-full.txt`, and `/.well-known/agent.json`.
    - `content-visibility: auto` on `#seo-editorial` and `<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin />`.
14. **Mechanical Gates & Live Verification:**
    - `node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod` exits `0`.
    - Post-deploy (`Step 11` / Fleet): `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` exits `0` (`6/6` crawler UAs `200`, `www -> apex 301`, DNS GSC TXT, IndexNow, Observability Hub), and post-hydration browser check confirms single visible `<h1>` and clean heading hierarchy (`h1 -> h2 -> h3`).

---

## Post-SEO QA Agent Output Contract

The Post-SEO QA Agent MUST return:
- `SEO_QA_VERDICT: PASS | FAIL`
- A 14-row markdown checklist table (`#1`–`#14`) with `PASS` / `FAIL` and concrete proof for each app audited.
- Any failing item blocks step progression until fixed and re-verified.
