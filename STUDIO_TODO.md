# Studio Master To-Do List (Single Source of Truth)

> **Canonical Repo Path:** `ashen0240/skills/STUDIO_TODO.md`  
> **Live Operations Hub:** https://web-studio-operations.pages.dev  
> **Observability Hub Sheet:** https://docs.google.com/spreadsheets/d/1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA/edit  
> **Last Updated:** 2026-12-29

---

## Do Immediately (Tonight's Manual Queue)
- [x] `[ops]` **Lock `web-studio-operations.pages.dev` behind Cloudflare Zero Trust Access (30 sec, `$0/mo`):** Open https://one.dash.cloudflare.com/da317bf0f09554a6e1d17b319533608f/access/apps → **Add an application → Self-hosted** → Domain `web-studio-operations.pages.dev` → Policy **Allow → Emails → `ashen0246@gmail.com`** → **Save**, then tell the agent **"Access saved"**.
- [ ] `[splithue]` **2-Click Bing Webmaster Tools Import (20 sec, currently 0 Bing indexed):** Open https://www.bing.com/webmasters → sign in as `ashen0246@gmail.com` → **Import from Google Search Console** → import `splithue.com` + `sitemap.xml` (all 13 URLs; covers Bing, Yahoo, DuckDuckGo, Ecosia, Copilot, ChatGPT Search).
- [ ] `[splithue]` **Optional: Request Indexing on SplitHue's 7 remaining unindexed spoke URLs in GSC UI** *(6/13 already indexed including `/pdf-colorblind-checker/`)*: `/colorblind-palette-checker/`, `/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`.
- [x] `[ops]` **Paste Studio Core Principles + Ops Map into Global Rules (15 sec, local desktop):** Open **Antigravity Desktop App → Plugins → Skills & Rules → Global Rules** (or `~/.gemini/GEMINI.md`) and paste **Section 0** and **Section 4** from `ashen0240/skills/AGENTS.md`.
- [x] `[ops]` **Connect Antigravity Quota Sync on laptop (10 sec):** Run `git -C ~/repos/skills pull --rebase && ~/repos/skills/scripts/install-agy-usage-sync.sh` to stream live 5-hour & weekly model quota bars every 5 min to `web-studio-operations.pages.dev`.
- [x] `[ops]` **(Optional 1-time unlock) Add `GITHUB_TODO_TOKEN` to `web-studio-operations` Pages secrets** *(fine-grained PAT scoped ONLY to `ashen0240/skills` Contents Read & Write)* so checking off or adding tasks on your phone commits directly to `STUDIO_TODO.md`.

---

## P0 — Security & Infrastructure Projects
- [ ] `[ops]` **Upgrade Secret Management (centralized vault + rotation):** Replace ad-hoc Google Drive `_Secrets` files with a proper zero-trust secrets manager (e.g. **GCP Secret Manager** or **Doppler / Infisical** free tier) with least-privilege IAM, access audit logs, and automated key rotation across local machines, remote agents, and Cloudflare Pages.
- [ ] `[ops]` **Create dedicated read-only Service Account for `web-studio-operations`** *(defense in depth)*: Create `web-studio-ops-reader@web-tool-automation.iam.gserviceaccount.com` (GA4 Viewer + GSC Restricted only) and swap it into Cloudflare Pages `GOOGLE_SA_JSON`, keeping `studio-seo-bot@...` strictly for CLI/agent automation.
- [ ] `[ops]` **Update `StudioObservabilityHub.gs`** in Google Sheets (**Extensions → Apps Script**) with the upgraded 15-dim template from `ashen0240/skills/scripts/templates/StudioObservabilityHub.gs`.
- [x] `[ops]` Add strict security headers (`public/_headers`) + `no-store` API cache + fail-closed `REQUIRE_CF_ACCESS` support to `apps/web-studio-operations`.
- [x] `[ops]` Add mechanical Security-by-Default & v7.10 telemetry gates to `ashen0240/skills/scripts/verify-repo-gates.mjs` and `studio-pipeline/SKILL.md`.

---

## P1 — SplitHue (`splithue.com`) Growth & SEO
- [x] `[splithue]` Verify `splithue.com` in Google Search Console via Site Verification API + Cloudflare DNS TXT.
- [x] `[splithue]` Submit `https://splithue.com/sitemap.xml` (13 URLs) to GSC + dual IndexNow (`HTTP 200`).
- [x] `[splithue]` Add static HTML internal `<a href>` spoke links + static `#root` `<h1>` + `www` → apex 301 + 6 workflow-intent spokes (`/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`).
- [x] `[splithue]` Provision all 15 canonical GA4 Custom Dimensions + 3 Custom Metrics + `output_exported` Key Event on GA4 Property `569802707`.
- [ ] `[splithue]` **Seed Initial Backlinks & Launch Distribution for `splithue.com`** (#1 ranking lever for Google + Bing/Yahoo/DDG/ChatGPT): Reddit (`r/accessibility`, `r/web_design`, `r/UI_Design`, `r/SideProject`), Show HN, Product Hunt, AlternativeTo, GitHub awesome-a11y lists, and short-form Reels/TikTok/Shorts.

---

## P2 — Product, Observability & Automated Weekly Bots
- [ ] `[ops]` **Adblock detection** — add lightweight adblock detection to studio web tools (and/or grant Cloudflare `Zone:Analytics:Read` so `web-studio-operations` automatically measures GA4 vs. Cloudflare Edge ad-block delta %).
- [ ] `[ops]` **Enable Weekly Automated Security Bot** *(already staged & paused — Monday 8:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-security-bot.yml`.
- [ ] `[ops]` **Enable Weekly Automated SEO Bot** *(already staged & paused — Monday 9:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-seo-bot.yml`.

---

## P3 — Remaining Studio Portfolio Launches
- [ ] `[cleanpagepdf]` **CleanPage PDF (`cleanpagepdf.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[timezonebar]` **TimezoneBar (`timezonebar.com`):** Run Step 08 Staging QA, purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[safezonecrop]` **SafeZoneCrop (`safezonecrop.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[crispwebtools]` **CrispWebTools (`crispwebtools.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
