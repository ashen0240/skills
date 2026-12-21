# Step 10: Unified Go-Live Gate — Review Gallery + 5 Reels, Buy `.com` & Production Cutover

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 01's pre-cleared `<winning-name>.com` + `.studio/drive-manifest.json`.
- **Zero Post-QA HTML Edit Rule:** Because all UI, legal routes, JSON-LD, `sitemap.xml`, `robots.txt`, and CWV passed QA in `Steps 07–08`, Step 10 flips to the live `.com` purely via `VITE_SITE_URL=https://<domain>.com` + `VITE_GA_MEASUREMENT_ID=G-...` — **zero manual HTML or layout edits**!

## Unified Human Gate #3 (3-Min Go-Live Check — Before Spending `$10.44`)
Present a single crisp Go-Live Summary so the founder reviews everything in one sitting:
1. **Staging App & Visual Gallery:** Live `https://<project-name>.pages.dev` + `08-QA-Visual-Gallery.pdf`.
2. **5 Rendered Candidate Reels:** Direct link to `My Drive > work > Products/<ProductName>/Reels/` + `09-Reels-Plan.pdf` (founder picks winning Reels to promote to `My Drive > work > Reels > <ProductName>`).
3. **Domain Purchase Approval:** Founder buys `<domain>.com` on **Cloudflare Registrar** (~`$10.44/yr`).

## Actions (Once `.com` Is Purchased)
1. **Custom DNS, Forced HTTPS & Email Routing:**
   - Attach `<domain>.com` and `www.<domain>.com` (with canonical `www -> apex` redirect + forced HTTPS) to the Cloudflare Pages project (`main` auto-deploy).
   - Enable **Cloudflare Email Routing** (`feedback@<domain>.com` & `support@<domain>.com` -> central Gmail) + SPF/DKIM/DMARC if Resend outbound email is active.
2. **Google Analytics 4 (GA4-Only) Property Creation & Env Cutover:**
   - Create a dedicated **GA4 Property** for `<domain>.com` under `ashen0246@gmail.com` (**do NOT enable Cloudflare Web Analytics**).
   - Set `VITE_SITE_URL=https://<domain>.com` and `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in Cloudflare Pages production env vars, run `VITE_SITE_URL=https://<domain>.com VITE_GA_MEASUREMENT_ID=G-... npm run build` (so `scripts/prerender-routes.mjs` regenerates `.com` canonicals, `sitemap.xml`, `robots.txt`, and `https://<domain>.com/og-image.png`), and deploy to production.
3. **Promote Approved Reels & Update `Accounts` Products Registry:**
   - Copy the human-approved winning `.mp4` Reels from `<reelsReviewFolderId>` into `My Drive > work > Reels > <ProductName>` (parent `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`).
   - Log `<domain>.com`, GA4 Measurement ID, and `feedback@` alias in `Accounts` Google Sheet (`Products Registry`).

## Mandatory Step PDF & Blind Adversarial `QA/Step-10-Release/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-10-Release/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `10-Release.pdf` (apex + `www` HTTPS/CSP/HSTS `curl -I` logs, GA4 ID & `VITE_SITE_URL` cutover proof, zero `pages.dev`/`localhost` grep check, rollback runbook), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- HTTP `200` / clean redirect over HTTPS + CSP/HSTS on `https://<domain>.com` across `/`, SEO spokes, legal pages, `/robots.txt`, `/sitemap.xml`, `/og-image.png`; zero `pages.dev`/`localhost` leaks; `upload-drive-safe.mjs ls` confirms all PDFs; both blind critics `>=80%`.
