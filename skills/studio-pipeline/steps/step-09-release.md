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
2. **Legal & Compliance Pages:**
   - Publish live `/privacy/`, `/terms/`, and open-source attributions using the final `.com` canonical domain (zero leftover `.app` or `localhost` strings).
3. **Social Preview & Rollback Verification:**
   - Verify Open Graph (`og:title`, `og:description`, `og:image`) and Twitter Card previews.
   - Document exact deploy + 1-click Cloudflare Pages rollback steps in `README.md`.
   - Log domain, live URL, and email aliases in `Accounts` Google Sheet (`Products Registry`).

## Automated Gate (Objective Pass/Fail)
- `curl -I` confirms HTTP `200` over HTTPS on `/`, `/privacy/`, `/terms/`, `/sitemap.xml` (both apex and `www`).
- Zero broken assets or staging/old-domain strings in production HTML/JS.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Release Rubric):** Verifies HTTPS, legal URLs, OG cards, analytics beacons, email routing, and rollback docs -> `Confidence: X%`.
- **Critic B (Freeform Launch Reviewer):** Opens live `.com` cold and checks *"Does this feel trustworthy, fast, and ready for 100k visitors?"* -> `Confidence: X%`.

## Human Gate (REQUIRED — 2 min)
Buy the `.com` domain on Cloudflare Registrar (if not already owned) and approve go-live.
