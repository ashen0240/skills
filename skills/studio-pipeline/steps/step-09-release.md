# Step 9: `.com` Domain Purchase, Legal Compliance Gate & Live Production Release

## Context to Load
- ONLY `Processes` tab `t.4s5tfhpd4acr` (`Web App Add-On`) + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + `.studio/drive-manifest.json` + **`skills/post-deploy-qa/SKILL.md`**.

## Domain Timing Rule (Zero Wasted Domains)
- Steps 4–8 run entirely on free **`https://<project-name>.pages.dev`** staging URLs.
- **ONLY buy the `.com` domain here at Step 9** after Step 8's Visual Gallery passes `>=85%` QA!

## Actions
1. **`.com` Purchase, Custom DNS & Edge Services:**
   - Human buys the winning `.com` on **Cloudflare Registrar** (wholesale ~$10.44/yr, zero markup) -> Agent attaches `<domain>.com` and `www.<domain>.com` to the Cloudflare Pages project (`main` auto-deploy, forced HTTPS).
   - Enable **Cloudflare Email Routing** (`feedback@<domain>.com` & `support@<domain>.com` -> central Gmail) + verify SPF/DKIM/DMARC records if Resend outbound email is active.
   - Enable **Cloudflare Web Analytics** (1-click auto-install via Cloudflare MCP) and inject the production **GA4 Measurement ID (`G-...`)**.
2. **Legal, Privacy & Google Policy Compliance Gate (MANDATORY):**
   - **Live Canonical Legal Pages:** Verify `/privacy/`, `/terms/`, `/about/`, `/contact/`, and `/ads.txt` resolve on `https://<domain>.com` with **zero leftover `pages.dev`, `.app`, or `localhost` strings**.
   - **GDPR / CCPA Truthfulness:** Privacy Policy explicitly names every active third party (Cloudflare, Google Analytics 4, Stripe/Paddle, Resend, AdSense when active), distinguishes client-side browser processing from server calls, and **never** displays "100% local" badges on server-backed features.
   - **Google AdSense & Search Spam Policy:** Substantive below-the-fold editorial explainer/FAQ copy present (prevents AdSense Thin Content rejection); zero ad slots adjacent to Download/Export buttons or behind artificial loading gates; zero fabricated `aggregateRating`/`reviewCount` in JSON-LD; Google EEA/UK **Consent Mode v2 (CMP)** ready prior to enabling ads.
   - **FTC Click-to-Cancel & License Hygiene:** Clear non-medical/legal/financial disclaimers where relevant; upfront renewal cadence + 1-click self-serve Stripe/Paddle cancellation portal if Paid Pro is active; `MIT`/`Apache-2.0` dependency license check (zero GPL contamination).
3. **Execute `post-deploy-qa` Live Production Verification on `https://<domain>.com`:**
   - Run `curl -I` verifying HTTP `200` over HTTPS + HSTS/CSP headers on `/`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml` (both apex and `www`), confirm latest JS bundle hash + Open Graph (`og:title`, `og:description`, `og:image`) & Twitter Card tags.
   - Invoke **`skills/post-deploy-qa/SKILL.md`** against live `https://<domain>.com` (Desktop + Mobile live smoke & interactive pass), document 1-click Cloudflare Pages rollback in `README.md`, and log the live `.com` + email aliases in `Accounts` Google Sheet (`Products Registry`).

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/09-Release.md` containing: live `https://<domain>.com` `curl -I` HTTP/CSP/HSTS outputs across all primary + legal + SEO routes, Legal & Google Policy compliance checklist, live `.com` Desktop & Mobile verification screenshots, rollback runbook, and Dual-Critic Round 1 -> Final diff log.
- Render `09-Release.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/09-Release.md docs/pdfs/09-Release.pdf "<Product> — 09 Production Release"
  gdrive mutate upload docs/pdfs/09-Release.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- `curl -I` confirms HTTP `200` over HTTPS + CSP/HSTS headers on `/`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml` (apex + `www`).
- Zero `pages.dev`/`localhost` strings in live HTML/JS; `post-deploy-qa` reports 0 console/page errors on live `.com`; `gdrive readonly ls <productFolderId>` confirms `09-Release.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Release, DNS & Legal Compliance Rubric):** Audits HTTPS/HSTS/CSP, legal pages, AdSense/GDPR/FTC compliance, OG tags, email routing, rollback docs, and `09-Release.pdf` completeness -> `Confidence: X%`.
- **Critic B (Freeform Cold `.com` Visitor):** Opens `https://<domain>.com` cold on Desktop & Mobile and asks *"Does this feel authoritative, fast, legally trustworthy, and ready for 100k visitors today?"* -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `09-Release.pdf`.

## Human Gate (REQUIRED — 2 min)
Purchase the `.com` domain on Cloudflare Registrar (if not yet registered) and approve live launch.
