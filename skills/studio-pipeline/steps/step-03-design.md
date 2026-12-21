# Step 03A: Technical Architecture, Stack/DB Decision Matrix & SEO Route Map (No Visual UI Design)

## Context to Load
- ONLY Step 01's Keyword Cluster + Step 02's `SPEC.md` + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Engineering architecture, Frontend/Backend/DB selection, static SEO pre-rendering, OWASP ASVS L1 security, and server-side Pro enforcement ONLY (visual UI design belongs strictly in `Step 03B`).

## Mandatory Sections (Expert Frameworks: *Clean Architecture*, *OWASP ASVS Level 1*)

### 1. 3-Layer Frontend vs. Backend & Storage/DB Decision Matrix (HARD STUDIO RULES)
Explicitly justify every layer in `ARCHITECTURE.md` using these locked rules (zero framework roulette):
- **Frontend vs. Backend Rule (Default = 100% Browser Frontend):**
  - **100% Browser Client (`Canvas`, `Web Workers`, `WASM`, `pdf.js`, `pdf-lib` on Cloudflare Pages — `$0/mo`):** Mandatory default for all file transforms, calculators, simulators, and single-user editors.
  - **Stateless Backend (`Cloudflare Pages Functions` in `functions/api/*.ts` — `$0/mo`, NO Database):** Use *only* when browser CORS blocks external URL fetching (e.g. Site Audit) or a stateless secret API key is needed (e.g. Resend email) without user logins.
  - **Stateful Backend (`Supabase` Auth + Postgres + RLS + Edge Functions — Spend Cap ON):** Spin up a Supabase project **ONLY** when the app requires **User Login / Cross-Device Sync**, **Multi-User Shared Records**, or **Paid Pro Subscriptions** *(protects against Supabase's 2-free-project org limit and 7-day idle pause on free anonymous utilities)*.
  - **Heavy Compute Escape Hatch (`Railway` / `Fly.io` ~`$5/mo` capped Docker worker):** Use *only* for `>30s` FFmpeg/Python/Chromium jobs physically impossible in browser WASM or Edge Functions.
- **Storage & Database Rule (Never Spin Up Postgres for Anonymous Tools):**
  - **URL Query / Hash State (`?z=...`, `<2KB`):** Default for **1-click shareable links** (`$0` DB cost).
  - **`localStorage` (Versioned JSON, `<2MB`):** Default for user settings, recent history, theme, and small presets (`schemaVersion` + corrupt-JSON backup/fallback mandatory).
  - **`IndexedDB` (`2MB–250MB`):** Default for local drafts containing large binary files (PDFs, images, audio).
  - **`Supabase Postgres` (`RLS` ON Day 1; `SELECT`-only client RLS on billing/entitlement tables):** Use *only* for authenticated user records, multi-user data, and Stripe/Paddle Pro entitlements.
  - **`Cloudflare R2` (`$0` egress) / `Supabase Storage`:** Use if Paid Pro stores server-side files `>1MB` — **never** store binary blobs in Postgres rows.

### 2. Unbypassable Server-Side Pro Split + Clean Core Decoupling
- **Pro Tier (ALWAYS UNBYPASSABLE):** Every paid Pro capability & entitlement MUST execute and verify **server-side** (Edge Function checking signed JWT + Postgres `subscriptions` row; **never** a client-side `if (isPro)` flag).
- **Clean Architecture (`src/core/`):** Pure framework-free domain engine (`src/core/` with zero React/DOM/browser globals) cleanly separated from thin views (`src/components/`), browser I/O (`src/lib/`), and server routes (`functions/` or `supabase/functions/`).

### 3. Early SEO Pre-Rendered URL Route Map (One-Way Door — Plan Before Coding!)
- Define the exact **Static / Build-Time Pre-Rendered HTML Route Architecture** for `/` + Step 02's **5–15 long-tail SEO spoke routes** (`/<sub-tool>/`) + legal routes (`/privacy/`, `/terms/`, `/about/`, `/contact/`), mapping each route's unique static `<title>`, `<h1>`, `<meta description>`, `<link rel="canonical">`, tool preset config, and `FAQPage` JSON-LD so Googlebot & AI crawlers (`OAI-SearchBot`, `PerplexityBot`) never hit an empty `<div id="root">`.

### 4. OWASP ASVS L1 Security & One-Way Doors Register
- Flag One-Way Doors (`.com` domain, public SEO URL slugs, storage/DB schema, client-vs-server Pro boundary).
- Enforce **OWASP ASVS L1**: zero unsanitized `dangerouslySetInnerHTML`, PostgREST `SELECT`-only user RLS (writes strictly via `service_role` signed webhooks), private-IP CIDR SSRF blocking, file-size/pixel/decompression caps, `Stripe-Signature` / Paddle replay-safe webhook verification, GA4-compatible CSP/HSTS `_headers`, rate limits, and hard spend caps.

## Mandatory Step PDF & `QA/Step-03A-Architecture/Turn-N` Bot Reports (NEVER SKIP)
1. Save `ARCHITECTURE.md` and create `Step-03A-Architecture` inside `<qaFolderId>`.
2. On **every critic turn (`Turn 1..3`)**, upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` to `QA/Step-03A-Architecture/`.
3. Render `03A-Architecture.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Stack/Storage Justification table, `src/core/` isolation tree, Static Pre-Rendered SEO Route Map, 0 client-only Pro gates, and OWASP ASVS L1 controls verified.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `03A-Architecture.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Staff Architect, SEO Routing & OWASP Rubric):** Audits Frontend/Backend/DB choices, static HTML SEO pre-rendering, `$0` free scalability, RLS write-protection, and OWASP ASVS L1 -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Security & Cost Attacker):** Tries to unlock Pro in DevTools/PostgREST, force unnecessary DB costs, break SSRF/XSS, or expose blank SPA HTML to Googlebot -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `03A-Architecture.pdf` + `00-Executive-Summary.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 03B`.
