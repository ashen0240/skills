# Step 9: Domain Purchase, Legal & Production Release

## Context to Load
- ONLY matching Platform Add-On tab (`Web App Add-On` `t.4s5tfhpd4acr`) + `Accounts` sheet.

## Domain Timing Rule (Save Money — Zero Wasted Domains)
- Steps 4–8 run entirely on free **`<project>.pages.dev`** staging URLs.
- **ONLY buy the `.com` domain here at Step 9** once the product has passed QA and you are ready to launch live!

## Actions
1. **Domain Purchase & DNS (Human buys `.com` -> Agent configures everything):**
   - Buy the winning `.com` domain on **Cloudflare Registrar** (wholesale ~$10.44/yr, zero markup, instant DNS/Pages/Email Routing integration) — or Porkbun pointed to Cloudflare DNS.
   - Attach both `<domain>.com` and `www.<domain>.com` to the Cloudflare Pages project (`main` branch auto-deploy) with forced HTTPS.
   - Enable **Cloudflare Email Routing** (`feedback@<domain>.com` & `support@<domain>.com` -> Gmail) + verify SPF/DKIM/DMARC records if sending outbound email.
   - Enable **Cloudflare Web Analytics** (1-click auto-install via Cloudflare MCP).
2. **Legal, Privacy & Google Policy Compliance Gate (MANDATORY):**
   - **Required Live Pages:** Publish `/privacy/`, `/terms/`, `/about/`, and `/contact/` (`feedback@<domain>.com`) using the final `.com` canonical domain (zero leftover `.app` or `localhost` strings).
   - **Privacy Accuracy (GDPR / CCPA):** Privacy Policy must explicitly list every third-party service actually used (Cloudflare, Google Analytics 4, Stripe/Paddle, Resend, AdSense if enabled), clearly distinguish browser-local processing from server requests, and **never** display misleading "100% local" badges on tabs that hit backend APIs.
   - **Google AdSense & Search Compliance:** Ensure real editorial explainer/FAQ content exists below the fold (avoids AdSense "Thin Content" rejection), never place ads adjacent to Download/Export buttons or behind artificial loading gates, never fabricate `aggregateRating` / `reviewCount` in JSON-LD (Google Search spam penalty), prepare `public/ads.txt`, and enable Google's built-in **EEA/UK Consent Mode v2 (CMP)** when ads activate.
   - **Disclaimers & Subscription Law (FTC Click-to-Cancel / CA ARL):** Include clear non-medical/non-legal/non-financial disclaimers where relevant; if Paid Pro is active, show exact price + renewal cadence upfront and provide a **1-click self-serve Cancel Subscription** link (Stripe/Paddle portal).
   - **IP / License Hygiene:** Include open-source attributions (`MIT`/`Apache-2.0` only; zero accidental GPL contamination) and zero unlicensed stock assets.
3. **Post-Deploy Live Smoke Check & Rollback Verification:**
   - After `git push` deploys to Cloudflare Pages, run live `curl -I` verifying HTTP `200` over HTTPS on `/`, `/privacy/`, `/terms/`, `/about/`, `/robots.txt`, `/sitemap.xml` (apex + `www`) AND confirm the new JS bundle hash is live.
   - Verify Open Graph (`og:title`, `og:description`, `og:image`) and Twitter Card previews, document 1-click Cloudflare Pages rollback in `README.md`, and log domain/aliases in `Accounts` Google Sheet (`Products Registry`).

## Automated Gate (Objective Pass/Fail)
- `curl -I` confirms HTTP `200` over HTTPS on `/`, `/privacy/`, `/terms/`, `/sitemap.xml` (both apex and `www`).
- Zero broken assets or staging/old-domain strings in production HTML/JS.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Release Rubric):** Verifies HTTPS, legal URLs, OG cards, analytics beacons, email routing, and rollback docs -> `Confidence: X%`.
- **Critic B (Freeform Launch Reviewer):** Opens live `.com` cold and checks *"Does this feel trustworthy, fast, and ready for 100k visitors?"* -> `Confidence: X%`.

## Human Gate (REQUIRED — 2 min)
Buy the `.com` domain on Cloudflare Registrar (if not already owned) and approve go-live.
