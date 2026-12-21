# Step 3A: Technical Architecture & Data Model (No Visual UI Design)

## Context to Load
- ONLY Step 2's `SPEC.md` + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Engineering architecture, data models, OWASP security, and server-side Pro enforcement ONLY (visual UI belongs strictly in Step 3B).

## Mandatory Sections (Expert Frameworks: *Clean Architecture*, *OWASP ASVS L1*)
1. **Client-First Free + Unbypassable Server-Side Pro Split (HARD REQUIREMENT):**
   - **Free Tier (98% traffic -> Ads):** 100% client-side in-browser (`Canvas`, `pdf.js`, `pdf-lib`, WASM, `localStorage`) so massive free traffic costs ~$0/mo on Cloudflare Pages.
   - **Pro Tier (ALWAYS UNBYPASSABLE):** Every paid Pro capability & entitlement MUST execute and verify **on the server** (Supabase Edge Function or Cloudflare Function validating signed JWT + Postgres subscription record). **NEVER gate paid value behind a client-side `if (isPro)` flag.**
2. **Strict Core / UI Decoupling (*Robert C. Martin's Clean Architecture*):**
   - Exact module tree separating pure framework-free domain logic (`src/core/`) from thin UI views (`src/components/`), browser I/O (`src/lib/`), and server endpoints (`functions/` or `supabase/functions/`).
3. **Typed Data Model & Persistence Safety:**
   - Integer cents for money, ISO-8601 UTC for time, explicit `schemaVersion`, and corrupt-storage backup/fallback.
   - Supabase Postgres (if backend): tables, indexes, and strict RLS (`SELECT`-only for clients on billing/entitlement tables; writes strictly via `service_role` webhooks/RPCs).
4. **One-Way Doors Callout:** Final `.com` domain, public SEO URL routes, DB schema/IDs, auth provider, and client-vs-server Pro boundary.
5. **OWASP ASVS L1 & Abuse Guardrails:**
   - DOM XSS prevention (no unsanitized `dangerouslySetInnerHTML`), Broken Access Control / PostgREST RLS bypass checks, SSRF host allowlisting/private-IP blocking, decompression/file-size/pixel caps, webhook cryptographic signature + replay-window verification, CSP/HSTS/`X-Frame-Options`, rate limits, and hard API spend caps.

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Save `ARCHITECTURE.md`, append Dual-Critic diff log + Decision/Risk Register, render `03A-Architecture.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Module tree enforces `src/core/` isolation, 0 client-only Pro gates, OWASP ASVS L1 checklist covered, and One-Way Doors documented.
- `gdrive readonly ls <productFolderId>` confirms `03A-Architecture.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Staff Architect & OWASP Rubric):** Audits decoupling, $0 free scalability, typed schema, RLS write-protection, and OWASP ASVS L1 controls -> `Confidence: X%`.
- **Critic B (Freeform Security & Systems Attacker):** Tries to unlock Pro via DevTools/PostgREST, run up a $500 API/GPU bill, or exploit SSRF/XSS -> `Confidence: X%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 3B once Automated + Dual-Critic >=80% pass.
