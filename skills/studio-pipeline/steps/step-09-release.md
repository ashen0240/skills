# Step 09: Unified Go-Live Gate — Review Staging Gallery, Buy `.com` & Production Cutover

## Context to Load
- ONLY `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) + Step 01's pre-cleared `<winning-name>.com` + `.studio/drive-manifest.json`.
- **Zero Post-QA HTML Edit Rule:** Because all UI, legal routes, JSON-LD, `/llms.txt`, `/.well-known/agent.json`, `sitemap.xml`, `robots.txt`, and CWV passed QA in `Steps 07–08`, Step 09 flips to the live `.com` purely via `VITE_SITE_URL=https://<domain>.com` + `VITE_GA_MEASUREMENT_ID=G-...` — **zero manual HTML or layout edits**! *(And because Reels now run in `Step 13` inside the Grow phase, Google Search Console indexing starts immediately and you never burn ElevenLabs VO credits before `<domain>.com` is locked and live!)*

## Unified Human Gate #3 (2-Min Go-Live Check)
Present a single crisp Go-Live Summary:
1. **Staging App & Visual Gallery:** Live `https://<project-name>.pages.dev` (or Hub preview URL) + `08-QA-Visual-Gallery.pdf`.
2. **Cutover Mode Approval:**
   - **Mode A (Default — Existing Live Hub `.com` Subfolder `<hub>.com/<tool-slug>/`):** **`$0` domain spend, `0` new DNS/GA4/GSC setup!** Founder approves merging/deploying `/<tool-slug>/` + its `5–15` sub-spokes directly onto the live Hub `.com` (immediately inheriting the Hub's `DR`, GA4 property, GSC verification, and active header-bidding ad stack!).
   - **Mode B (Bootstrapping One of Our 2–4 Core Hub `.com`s or Approved Breakout Standalone `.com`):** Founder buys `<domain>.com` on an **independent registrar** (default: **Porkbun** `~$11/yr`, or Namecheap / Spaceship — **NEVER Cloudflare Registrar** so domain ownership stays decoupled from hosting), points the domain's nameservers to Cloudflare for DNS + Pages hosting + Cloudflare Email Routing, creates the GA4 Property under `ashen0246@gmail.com`, and deploys with `VITE_SITE_URL=https://<domain>.com` + `VITE_GA_MEASUREMENT_ID=G-...`.
3. **Cloudflare Hosting Account Placement (from Step 03A Risk Check):** Confirm whether this product deploys to the **Main Studio Cloudflare Account** (`da317bf0f09554a6e1d17b319533608f` — default for clean 100% client-side static tools) or requires an **Isolated Account / Alternate Host** (required if any Step 03A abuse/DMCA/proxy/ownership risk trigger fired).

## Actions (Once `.com` Is Purchased at Independent Registrar & Pointed to Cloudflare NS)
1. **Custom DNS, Forced HTTPS, `email_obfuscation: off` & Email Routing (`setup-seo-dns.mjs`):**
   - Add `<domain>.com` as a zone in Cloudflare, update the nameservers at the independent registrar (Porkbun/Namecheap) to Cloudflare's assigned NS pair, and attach `<domain>.com` and `www.<domain>.com` (with canonical `www -> apex` redirect + forced HTTPS) to the Cloudflare Pages project (`main` auto-deploy).
   - Enable **Cloudflare Email Routing** (`hello@<domain>.com` -> `ashen0246@gmail.com`) + SPF/DKIM/`_dmarc` TXT, and **disable Cloudflare `email_obfuscation` (`off`)** via `setup-seo-dns.mjs` so Cloudflare never injects `/cdn-cgi/l/email-protection` links (which trigger Google Search Console 404s).
2. **Google Analytics 4 (GA4-Only) Property Creation & Env Cutover:**
   - Create a dedicated **GA4 Property** for `<domain>.com` under `ashen0246@gmail.com` (**do NOT enable Cloudflare Web Analytics**).
   - Set `VITE_SITE_URL=https://<domain>.com` and `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in Cloudflare Pages production env vars, run `VITE_SITE_URL=https://<domain>.com VITE_GA_MEASUREMENT_ID=G-... npm run build` (so `scripts/prerender-routes.mjs` regenerates `.com` canonicals, `/llms.txt`, `/.well-known/agent.json`, `sitemap.xml`, `robots.txt`, and `https://<domain>.com/og-image.png`), and deploy to production.
3. **Update `Accounts` Products Registry:**
   - Log `<domain>.com`, GA4 Measurement ID, and `feedback@` alias in `Accounts` Google Sheet (`Products Registry`).

## Mandatory Step PDF, Milestone Executive Summary & `QA/Step-09-Release/` Cutover Machine Receipt
1. Write `docs/steps/09-Release.md` containing raw `curl -I` logs for `https://<domain>.com` and `https://www.<domain>.com` (HTTPS + CSP + HSTS), GA4 ID & `VITE_SITE_URL` cutover proof, zero `pages.dev`/`localhost` grep check across `dist/`, and rollback runbook.
2. Upload `Turn-1-Cutover-Machine-Gate.pdf` -> `QA/Step-09-Release/`, upload `09-Release.pdf` -> `<productFolderId>`, and **refresh milestone `00-Executive-Summary.pdf`**.

## Automated Cutover Machine Gate (Full 4-Agent Visual & WebMCP QA Runs Immediately Next in `Step 10`)
- HTTP `200` / clean `www -> apex` redirect over HTTPS + CSP/HSTS on `https://<domain>.com` across `/`, SEO spokes, legal pages, `/llms.txt`, `/.well-known/agent.json`, `/robots.txt`, `/sitemap.xml`, `/og-image.png`; `0` `pages.dev`/`localhost` leaks in `dist/`; `upload-drive-safe.mjs ls` confirms PDFs. Advances directly to `Step 10`.
