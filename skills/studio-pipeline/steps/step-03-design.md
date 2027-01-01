# Step 03A: Technical Architecture, Stack/DB Decision Matrix & SEO Route Map (No Visual UI Design)

## Context to Load
- ONLY Step 01's Keyword Cluster + Step 02's `SPEC.md` + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Engineering architecture, 100% client-side execution, static SEO pre-rendering, cross-browser fallback parity, OWASP ASVS L1 security, and Cloudflare account isolation ONLY (visual UI design belongs strictly in `Step 03B`; payments/paywalls are deferred until post-traction `Step 15`).

## Mandatory Sections (Expert Frameworks: *Clean Architecture*, *OWASP ASVS Level 1*)

### 1. 100% All-Browser Mandate & Escape-Hatch Matrix (HARD STUDIO RULES)
Explicitly confirm in `ARCHITECTURE.md` that the product launches **100% free & 100% Browser Client** (zero servers, zero DB, zero auth, zero Stripe/paywalls at launch):
- **Frontend vs. Backend Rule (STRONG DEFAULT = 100% Static Browser Client on Cloudflare Pages — `$0/mo` at `15M` PVs/mo):**
  - **100% Browser Client (`Canvas`, `Web Workers`, `WASM`, `WebAudio`, `WebGL`, `pdf.js`, `pdf-lib`, deterministic `YYYY-MM-DD` daily game seeds on Cloudflare Pages — `$0/mo`, ZERO Servers/DB/Auth):** Mandatory studio default for **95%+ of builds**! If a feature would require a backend server, re-architect it to run locally in browser WASM/Workers/IndexedDB or cut that sub-feature so the site scales from `1k` to `15M` PVs/mo with `$0` infra and `0` ops alerts.
  - **Rare Opt-In Escape Hatch (ONLY When Explicitly Approved by Founder — NEVER Default):**
    - *Stateless Proxy (`Cloudflare Pages Functions` `functions/api/*.ts` — `$0/mo`, NO DB, `<= 45` subrequests):* Only if the core product is physically impossible without a stateless server CORS fetch.
- **Storage & State Rule (100% Zero-DB Browser Persistence):**
  - **URL Query / Hash State (`?z=...`, `<2KB`):** Default for **1-click shareable links & deep-linked presets** (`$0` DB cost).
  - **`localStorage` (Versioned JSON, `<2MB`):** Default for user settings, daily game streaks/stats, recent history, theme, and presets (`schemaVersion` + corrupt-JSON fallback mandatory).
  - **`IndexedDB` (`2MB–250MB`):** Default for local drafts/workspaces containing large binary files (PDFs, images, audio, video frames).

### 2. Clean Core Decoupling (`src/core/`) & Cross-Browser Fallback Parity
- **Clean Architecture (`src/core/`):** Pure framework-free domain/math/geometry engine (`src/core/` with zero React/DOM/browser globals and unit tests covering non-zero offsets & edge cases) cleanly separated from thin views (`src/components/`) and browser I/O (`src/lib/`).
- **Cross-Browser Fallbacks:** Every WebGL/WASM/advanced browser capability MUST specify a pure-2D/JS degradation path with a deterministic test trigger (e.g., `?renderer=2d`).

### 3. Monorepo App & Standalone `.com` Pre-Rendered Route Map (One-Way Door!)
- **Unified Monorepo + Standalone `.com` Architecture (`ashen0240/web-apps/apps/<slug>/` → `https://<slug>.com/`):**
  - House the app in `~/repos/web-apps/apps/<slug>/` deploying independently to `<slug>.pages.dev` and `https://<slug>.com/`.
  - Pre-render static HTML (`dist/index.html` + `5–15` preset sub-spokes `dist/<spoke>/index.html` + `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/sitemap/`) with unique `<title>`, `<h1>`, `<meta description>`, canonical URL, **`800–1,500`-word rich methodology/FAQ `#seo-editorial` section**, and `SoftwareApplication` + `FAQPage` JSON-LD so Googlebot & AI crawlers never hit an empty `<div id="root">`.

### 4. OWASP ASVS L1 Security & One-Way Doors Register
- Flag One-Way Doors (`.com` domain, public SEO URL slugs, localStorage/IndexedDB schema).
- Enforce **OWASP ASVS L1 (Client + Optional Worker)**: zero unsanitized `dangerouslySetInnerHTML`/`innerHTML`/`eval`, sanitized SVG/HTML uploads & exports (`escapeHtml`/`escapeXml`), strict `^https?://` URL guards, file-size/pixel/decompression caps + `URL.revokeObjectURL` cleanup, GA4-compatible strict CSP/HSTS `_headers`, and private-IP CIDR SSRF blocking + `<= 45` subrequest budget if any Cloudflare Worker exists.

### 5. Domain Registrar Decoupling & Cloudflare Account Isolation Risk Check
- **Registrar Policy (Mandatory):** Purchase `<domain>.com` at an **independent registrar** (default: **Porkbun**, or Namecheap / Spaceship — **NEVER Cloudflare Registrar**) and point its nameservers to Cloudflare for DNS + Pages hosting so domain ownership is never locked inside a hosting account.
- **Per-Product Hosting Account Risk Evaluation (`MAIN_ACCOUNT` vs. `ISOLATED_ACCOUNT`):** Explicitly score this product on the 4 blast-radius triggers and record the verdict in `ARCHITECTURE.md`:
  1. **User-Generated / Hosted Abuse Risk:** Does it host user-uploaded public files, public paste/share URLs, or URL shorteners that could draw phishing/malware/CSAM reports?
  2. **DMCA / Proxy / Scraping Risk:** Does it proxy/fetch third-party origins (`functions/api/*`), scrape external sites, or touch copyright-sensitive workflows (media downloading, ripping, DRM/watermark removal)?
  3. **Policy / Trademark / T&S False-Positive Risk:** Does it touch gray-area/regulated niches, security/evasion framing, or brand-adjacent terms with elevated Trust & Safety report risk?
  4. **Ownership / Exit Isolation:** Is it owned by a separate LLC/client or actively built for standalone acquisition?
  - **Verdict Rule:** If **all 4 are NO** (clean 100% local static tool), deploy to the **Main Studio Cloudflare Account** (`da317bf0f09554a6e1d17b319533608f`). If **any trigger is YES**, require an **Isolated Account / Alternate Host** (e.g., separate Cloudflare account or Vercel/Netlify) and flag it for Founder sign-off at `Step 09`.

## Mandatory Step PDF & `QA/Step-03A-Architecture/Turn-N` Bot Reports (NEVER SKIP)
1. Save `ARCHITECTURE.md` and create `Step-03A-Architecture` inside `<qaFolderId>`.
2. On **every critic turn (`Turn 1..3`)**, upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` to `QA/Step-03A-Architecture/`.
3. Render `03A-Architecture.pdf` via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- 100% All-Browser `$0/mo` Justification, `src/core/` isolation tree + fallback parity, Static Pre-Rendered SEO Route Map, OWASP ASVS L1 controls, and **Independent Registrar + Cloudflare Account Isolation Verdict (`MAIN_ACCOUNT` vs `ISOLATED_ACCOUNT`)** verified.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `03A-Architecture.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Staff Architect, SEO Routing & OWASP Rubric):** Audits 100% client-side architecture, `src/core/` isolation + fallback triggers, static HTML SEO pre-rendering, `$0` scalability, and OWASP ASVS L1 -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Security, Cross-Browser & Cost Attacker):** Tries to break XSS/SVG sanitization, trigger OOM/DoS on oversized files, break Safari/mobile WebGL fallbacks, force unnecessary server costs, or expose blank SPA HTML to Googlebot -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `03A-Architecture.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 03B`.
