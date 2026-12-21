# Step 09: `.com` Domain Purchase, DNS, GA4 Property Setup & Production Deploy

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 01's pre-cleared `.com` name + `.studio/drive-manifest.json`.
- **Strict Cohesion Boundary:** Step 09 purchases & attaches the `.com` domain, wires Email Routing + the production GA4 property (`G-...`), and deploys final `.com` canonicals. Exhaustive live `.com` 2-Agent Browser QA & uptime monitoring run immediately next in **`Step 09B`**.

## Domain Timing Rule (Zero Wasted Domains)
- Steps 04–08 run entirely on free **`https://<project-name>.pages.dev`** staging URLs.
- **ONLY buy the `.com` domain here at Step 09** after Step 08's Visual Gallery passes `>=85%` QA!

## Actions
1. **`.com` Purchase, Custom DNS & Email Routing:**
   - Human buys the winning `.com` on **Cloudflare Registrar** (wholesale ~$10.44/yr) -> Agent attaches `<domain>.com` and `www.<domain>.com` (with canonical redirect + forced HTTPS) to the Cloudflare Pages project (`main` auto-deploy).
   - Enable **Cloudflare Email Routing** (`feedback@<domain>.com` & `support@<domain>.com` -> central Gmail) + verify SPF/DKIM/DMARC DNS records if Resend outbound email is active.
2. **Google Analytics 4 (GA4-Only) Property Creation & Env Injection:**
   - Create a dedicated **GA4 Property** for `<domain>.com` under the studio Google Analytics account (`ashen0246@gmail.com`) -> inject `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` into Cloudflare Pages production environment variables (**do NOT enable Cloudflare Web Analytics**).
3. **Final `.com` Canonical Deploy & Legal/Google Policy Verification:**
   - Update canonical origin (`https://<domain>.com`) across `index.html`, pre-rendered SEO spokes, `sitemap.xml`, `robots.txt`, `og:url`/`og:image` (`https://<domain>.com/og-image.png`), `/privacy/`, `/terms/`, `/about/`, `/contact/`, and `/ads.txt`, then push/deploy to production.
   - Verify **zero leftover `pages.dev`, `.app`, or `localhost` strings** in compiled HTML/JS, confirm GDPR/CCPA disclosures match actual services used (Cloudflare hosting + GA4 + any active billing/email provider), document 1-click Cloudflare Pages rollback in `README.md`, and log the live `.com` + GA4 ID + email aliases in `Accounts` Google Sheet (`Products Registry`).

## Mandatory Step PDF & `QA/Step-09-Release/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-09-Release` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Write `docs/steps/09-Release.md` (DNS/HTTPS `curl -I` outputs on apex + `www`, Email Routing status, GA4 Measurement ID proof, Legal/Google compliance table, rollback runbook), render `09-Release.pdf`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `curl -I` confirms HTTP `200` / clean canonical redirect over HTTPS + CSP/HSTS headers on `https://<domain>.com` and `www.<domain>.com` across `/`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png`.
- Zero `pages.dev`/`localhost` strings in live HTML/JS; `gdrive readonly ls <productFolderId>` confirms `09-Release.pdf` and `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (DNS, Legal & Canonical Release Rubric)** + **Critic B (Freeform Launch Readiness Auditor)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=80%`**.

## Human Gate (REQUIRED — 2 min)
Purchase the `.com` domain on Cloudflare Registrar (if not yet owned) and approve live cutover into `Step 09B`.
