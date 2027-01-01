# Pre-Deploy QA Agent Contract (`full` Default · `light` Expedited Mode)

**Mandatory Pre-Deploy Gate:** Whenever **any** change is about to be deployed to Cloudflare Pages (new product build, feature/UI edit, SEO/copy update, or fleet patch), spawn a **fresh, isolated Pre-Deploy QA Agent** (`invoke_subagent`) **BEFORE** running `pack-pages-deploy.mjs` or `fleet-deploy-seo.mjs` (deploy phase). Defects must be caught and fixed **before** they ever reach production.

---

## Execution Modes

| Mode | When to Use | What Runs | Verdict Format |
|---|---|---|---|
| **`full` (Default)** | Every deploy unless the user explicitly asks to expedite / *"run lighter validation"*. | **All 3 Tracks (A + B + C):** Full 14-point On-Site SEO/AEO/Security checklist + Full Workflow Browser/UI/Agent-Readiness QA (on local `vite preview` whenever UI/CSS/DOM/routes changed) + Build/Test/Diff Hygiene. | `PRE_DEPLOY_QA_VERDICT: PASS` or `FAIL` |
| **`light` (Expedited)** | Only when the user explicitly requests *"expedite"*, *"run lighter validation"*, or *"light QA"*. | **Fast Diff-Scoped Audit (`<60s`):** Build + `verify-repo-gates.mjs --stage=prod` + diff-scoped review of touched files + critical invariants (title quality/length, `dist/404.html`, `dist/_worker.js`, headers/CSP/caching, zero secrets). Skips multi-viewport browser walkthrough. | `PRE_DEPLOY_QA_VERDICT: PASS (LIGHT)` or `FAIL` |

---

## Track A — Full 14-Point On-Site SEO, AI SEO / GEO & Security Audit (`references/seo-qa-checklist.md` `v7.22`)
Verify mechanically against `dist/`, `public/`, `seo-routes.json`, and `scripts/prerender-routes.mjs`:
1. Zero-drift `scripts/prerender-routes.mjs` (byte-identical to `skills/scripts/prerender-routes.mjs` `v7.17`), `<link rel="canonical" href="https://<domain>/" />` in source `index.html`, and zero stale `public/` files shadowed by `prerender-routes.mjs`.
2. `dist/_worker.js` enforces `www -> apex 301`, uppercase non-asset paths -> lowercase `301`, `410 Gone`, `Accept: text/markdown` content negotiation with `Vary: Accept`, `*.pages.dev` `X-Robots-Tag: noindex, nofollow`, `X-Robots-Tag: noindex, follow` on machine files & `.md` twins (`/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/ads.txt`, `/manifest.webmanifest`, `*.md`), and `Link: <https://<host><path>>; rel="canonical"` on `200 text/html` responses.
3. Branded `dist/404.html` (`noindex, follow` + `/` + top spokes) AND user-facing `dist/sitemap/index.html` (linked from `#seo-legal-links` and included in `sitemap.xml`).
4. `<meta name="robots">` (`index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; `noindex, follow` on `noindex: true`).
5. SERP length & quality hygiene: unique `<title>` (`<= 62` chars, zero double-brand or dangling words), `<meta description>` (`<= 160` chars), static `<h1>` in `#root`/`#studio-root`, and cross-page 4-gram Jaccard copy overlap `<= 30%`.
6. Honest `<lastmod>` & visible attribution: `sitemap.xml`, JSON-LD `dateModified`, and visible `#seo-editorial-meta` (`Last updated: YYYY-MM-DD · Verified by...`) derived from `route.dateModified` → `config.lastModified` → `git log -1`.
7. Complete OG/Twitter, favicon & WebP visuals (`og:image`, `1200x630`, `og:image:alt`, `twitter:image:alt`, `public/favicon.ico`, `public/og-image.png`, `public/og-image.webp` + `og-image-720.webp` `<picture>` `srcset`).
8. Complete JSON-LD & visible breadcrumbs (`Organization` + `logo` + hub-and-spoke `sameAs`, `WebSite`, `WebPage` + `SpeakableSpecification` targeting `#seo-tldr` & `#frequently-asked-questions`, `ItemList`, `HowTo`, `SoftwareApplication` + `image`/`screenshot`, `BreadcrumbList` matching visible `#seo-breadcrumb`, `FAQPage`; `/about/` emits `AboutPage` and omits `SoftwareApplication`; `/privacy/`, `/terms/`, `/contact/` omit `SoftwareApplication`).
9. Clean internal linking & Hub-and-Spoke architecture: `#seo-related-tools` capped at `<= 5` topically related same-language spokes (+ `/sitemap/`), separate `#seo-locale-switcher`, `#seo-legal-links` (all 4 trust routes + `/sitemap/`), **Hub-and-Spoke `#seo-studio-siblings`** (only on `/` and `/about/`: smaller tools link ONLY to `crispwebtools.com`, zero smaller-to-smaller cross-linking; `crispwebtools.com` links to live studio tools), contextual inline `[anchor](/spoke/)` links, and trailing `/` on all studio URLs.
10. Editorial depth: comparison spoke w/ `specTable`, reference/cheat-sheet spoke, `ads.txt`, `#seo-tldr` citation capsule, `#seo-section-tabs`, FAQs (`>= 6`/`>= 4`), lazy `#seo-editorial-visual`.
11. Full International SEO: `<html lang>`, `og:locale`, `hreflang="x-default"` + `>= 2` localized routes in HTML & `sitemap.xml`, AND **100% localized interactive React UI (`src/core/i18n.ts`)** verified on `/es/` and `/de/` in Track B browser QA.
12. AEO & Agent discovery: `dist/llms.txt`, `dist/llms-full.txt` (including GFM `specTable` tables & `sections`), per-route Markdown twins (`dist/index.md` + `dist/<slug>/index.md` with `<link rel="alternate" type="text/markdown">`), `dist/.well-known/agent.json`, `dist/<indexNowKey>.txt`, and `dist/robots.txt` (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `DuckAssistBot`, `MistralAI-User`, `Amazonbot`, `LLMs-Txt:`, `Disallow: /cdn-cgi/`), plus Cloudflare `email_obfuscation: off`.
13. Headers & performance: CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, immutable `/assets/*` & `/fonts/*`, `ACAO: *` + `Cache-Control` on `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `content-visibility: auto`, GTM `preconnect`.
14. `node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod` exits `0`.

## Track B — Thorough Functional, UI Craft & Agent-Readiness Audit (`full` Mode)
*(Matches the rigor of `references/two-agent-browser-qa.md` on local `vite preview` whenever UI, CSS, components, or routes changed):*
- Desktop (`1440×900`) and mobile (`390×844`) render cleanly with **0 console errors**, **0 uncaught page errors**, **0 failed network requests**, and **0 horizontal overflow**.
- **Post-hydration heading check:** Exactly 1 visible `<h1>` matching page intent and clean heading order (`h1 -> h2 -> h3`).
- **Human Task-Intuitiveness Audit (`HUMAN_INTUITIVENESS_PASS: YES`):** Explicitly list the **5–7 most common things a first-time human visitor wants to accomplish** on this site, attempt each cold on desktop & mobile purely from the visible UI, and output a per-task `INTUITIVE: YES | NO` table confirming: (a) instant landing clarity, (b) most common actions surfaced at 1-click top level (never deeply nested/hidden), and (c) complete functionality without visual clutter (clean progressive disclosure for secondary options). Any common task rated `NO` or cluttered/incomplete workspace fails QA.
- **Interactive workflow smoke test & Hard Feedback Visibility Check:** Core tool action + export/output works end-to-end with zero broken controls, AND the above-the-fold **`Feedback`** (`header a[href^="mailto:hello@"]`) link MUST be **visibly rendered and clickable above the fold at BOTH desktop (`1440×900`, `1280×800`) AND mobile (`390×844`)** (non-zero bounding box `width >= 32, height >= 28`, never `hidden` / `0×0` on mobile — missing or hidden on mobile is an automatic **P0 `FAIL`**).
- **Cross-Browser & All-Device Native Compatibility (`CROSS_BROWSER_COMPAT_PASS: YES`):** Verify native operation across Chrome, Safari/iOS WebKit, Firefox, Edge, in-app WebViews, and Desktop/Tablet/Mobile touch (prefer universal native web primitives; zero unguarded Chromium-only APIs like `showOpenFilePicker` or `OffscreenCanvas`; pointer/touch-friendly canvas drags with `touch-action: none` and zero hover-only menus).
- **Mandatory Fallback-Path & Hotfix Visual Verification:** **Every** fallback or degradation path (e.g., WebGL → 2D Canvas via `?renderer=2d`, WASM → JS, corrupt-storage recovery) MUST expose a deterministic test trigger and be **visually verified in the browser** across all primary modes before deploy—never assume a fallback works just because it compiles. Follow-up hotfixes touching rendering, layout, or fallback code are **never** exempt from browser visual verification.
- **Pure-Math Test Hygiene:** Any non-trivial math, geometry, projection, or transform logic (UV mapping, affine matrices, crop solvers) MUST live in `src/core/` with unit tests covering non-zero offsets and edge cases—never buried untested inside `src/lib/`.
- **Agent-Readiness (`AGENT_USABILITY_PASS: YES`):** `window.__AGENT_TOOLS__` (`listTools()`, `getState()`, `callTool()`) + `#agent-live-status` semantic DOM mirror (`sr-only`, valid JSON) verified live.
- **Design Craft Veto (when UI changed):** Blind Figma/Notion benchmark audit returns `OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES`.

## Track C — Build, Tests & Git Diff Hygiene (`full` & `light`)
- `npm run lint && npm run typecheck && npm test && npm run build` pass cleanly for every changed app.
- `git diff` reviewed for unintended edits, mangled copy, or committed secrets.

---

## Adversarial Prompt Rules & Blocking Contract
- Every Pre-Deploy QA Agent prompt MUST open adversarially: *"You are an independent adversarial Pre-Deploy QA Auditor. Assume at least 3 concrete defects exist in this pending deploy until you mechanically prove otherwise. Do NOT edit files."*
- On **`PRE_DEPLOY_QA_VERDICT: FAIL`**, deployment is **hard-blocked**: fix every defect, rebuild, and re-run the Pre-Deploy QA Agent until `PASS` (or `PASS (LIGHT)` if expedited).
- After `full` Pre-Deploy QA & Blind Dual-Critic pass on UI/app releases, stamp `.studio/qa-receipt.json` via `node ~/repos/skills/scripts/record-qa-receipt.mjs` and confirm `verify-repo-gates.mjs apps/<slug> --stage=prod --require-qa` exits `0`.
- **Concurrent-Agent & Post-Rebase Rule (B1 Cross-Chat Guardrail):**
  - `pack-pages-deploy.mjs` mechanically enforces `HEAD === live origin/main` (both pre-upload and pre-deploy-flip) and requires `dist/` to be newer than every tracked file in `apps/<slug>/`.
  - If `git push` or `pack-pages-deploy.mjs` is rejected because another chat/agent pushed newer commits to `origin/main`, you MUST `git pull --rebase origin main`. If any incoming commit touched the same `apps/<slug>/`, you MUST rebuild (`npm run build`), re-run tests, and **re-run the Pre-Deploy QA Agent on the merged tree** before pushing and deploying—never deploy a pre-rebase build or unverified merge.
  - Within a single chat, if parallel subagents edit the same app, integrate all changes through one coordinator and run one combined build + Pre-Deploy QA pass on the merged tree before deploying.
- After deploy succeeds, run `check-seo-health.mjs` for live endpoint verification (fast `<5s` live smoke check).
