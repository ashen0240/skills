# Studio Skills & ReelFactory v5.0 Monorepo (`ashen0240/skills`)

Single-repo portable setup containing **all 4 Antigravity studio skills**, **100% pure-AI `@reelfactory.dev` golden benchmarks**, and the **50-component React/Remotion + ElevenLabs Motion-UI Video Engine (`reels-factory/`)** so any laptop is ready in one command.

## 1-Command Setup on Any Laptop or Remote Cloud Agent (macOS / Linux)

```bash
mkdir -p ~/repos
git clone https://github.com/ashen0240/skills.git ~/repos/skills   # or git@github.com:ashen0240/skills.git
~/repos/skills/install.sh
```

What `./install.sh` sets up automatically (zero manual secret wrangling!):
1. Symlinks all 4 skills (`studio-pipeline`, `viral-remotion-reels`, `ig-reels-scout`, `impeccable-ui`) into `~/.gemini/config/skills/` and registers `plugins/` (`deadlock-guard`, `skills-auto-sync`).
2. Links `~/repos/reels-factory -> ~/repos/skills/reels-factory`.
3. Runs `npm install`, synthesizes tactile studio foley WAVs + 3 music beds (`node scripts/generate-sfx.mjs`), and ensures a headless Chrome/Chromium binary is available on Linux or macOS.
4. Auto-hydrates `reels-factory/.env` (from cloud env vars OR private owner-only `My Drive > work > _Secrets/reels-factory.env`) and downloads the flagship golden benchmark `.mp4` from Google Drive (`node scripts/hydrate-remote.mjs`).
5. Runs `node scripts/doctor-remote.mjs` to verify both the Website workflow (PDF export, Drive CLI) and Reels workflow (FFmpeg, ElevenLabs secrets, golden MP4, SFX/beds, TypeScript) end-to-end.

> **Rotating secrets:** Update `~/repos/reels-factory/.env` locally, then run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets` to sync the private Google Drive vault (never committed to GitHub).
> **Uploading artifacts to Google Drive:** Use `node ~/repos/skills/scripts/upload-drive-safe.mjs` for website PDFs/QA reports and `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <outDir> <driveReelsFolderId>` for Reels MP4s + `Storyboards/`.

---

## Repository Structure

- **`skills/studio-pipeline/` (`v7.24`)** — Unified 17-step 100% all-browser, traffic-first Mid/High portfolio pipeline (`$5–$12+` header-bidding RPM utilities & viral daily browser games), Impeccable non-AI UI build (`OBVIOUSLY_AI_UI: NO` Turing Veto Gate + Figma/Notion UI bar), Agent-First Web (`WebMCP` + `/llms.txt` + `/.well-known/agent.json`), Lauren Tan ESLint/verifier gates (`--require-qa` mechanical QA receipt + Zero-Hint Cold Audit), 2-agent browser/post-deploy QA, GA4/GSC/SEO, & post-launch ReelFactory v5.0 Reels (`Step 13`).
- **`skills/viral-remotion-reels/` (`v5.0`)** — Complete ReelFactory-parity pure-AI video pipeline:
  - `RUBRIC.md` (`v5.0`) & `SCRIPT_RUBRIC.md` (`v5.3`) — Calibrated 10-dimension blind pairwise rubric anchored to `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` with hard `<= 6.0` / `0.0` defect score caps and zero-tolerance visual/verbal brand accuracy.
  - `agents/{scripter,script-reviewer,world-director,scene-reviewer}.md` — Script & Voice Critics (`Gemini Neon (Medium)`) + Unified Conversational Scripter -> Fluid Kinetic World Director -> Blind Anonymized `Video X vs. Video Y` `.mp4` Pairwise Critics.
  - `workflows/{build_reel,build_batch}.py` — `run_workflow` single-Reel and parallel-batch orchestrators.
  - `scripts/{publish-ig-reel,publish-tiktok,publish-youtube-short}.mjs` — Automated Meta Graph API `v21.0` Trial-Reel / Feed, TikTok & YouTube Shorts publishers & schedule queue (`04 · POST`).
- **`skills/ig-reels-scout/` (`v4.0`)** — Broad IG keyword/hashtag product-Reel scout + auto-snowball watchlist (`scout_outliers.py`), strict 5-point `M1–M5` product-selling Motion-UI mimic gate before outlier/views/likes/comments ranking, and own-account winner/dropoff analyzer (`05 · LEARN`, `analyze_accounts.py`).
- **`skills/impeccable-ui/` (`v7.6`)** — Anti-AI typography & UI/UX craft floor, Agent-First WebMCP ergonomics, and Figma/Notion workspace benchmark gate.
- **`reels-factory/` (`v5.0`)** — Remotion `1080×1920 @ 30fps` Motion-UI engine:
  - `COMPONENT_CATALOG.md` & `src/shared/` — **50 zero-micro-chrome motion components** + 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`) + progressive word-by-word Gaussian blur-in `<EditorialCaptions />`.
  - `src/products/product-registry.json` — Locked canonical brand spelling, `.com` domain, and ordered spoken syllable sequence.
  - `scripts/` — `generate-vo.mjs` (100% ElevenLabs single-take VO + ordered `scribe_v1` ASR gate), `master-audio.mjs` (`-14.0 LUFS` ITU-R BS.1770-4 master), `audit-reel.mjs` (ElevenLabs + Brand + `0.5s` machine QA + Contact Sheets), `capture-app-states.mjs` (`2x` Playwright captures).
- **`references/benchmarks/reels/golden/`** — 100% AI `@reelfactory.dev` golden `.mp4` and Contact Sheet benchmarks (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` + 4 pinned style benchmarks).
- **`scripts/`** — `verify-repo-gates.mjs`, `record-qa-receipt.mjs`, `capture-full-surface.mjs`, `fleet-audit.mjs`, `fleet-deploy-seo.mjs`, `export-step-pdf.mjs`, `upload-drive-safe.mjs`, `prerender-routes.mjs`, `pack-pages-deploy.mjs`, `setup-seo-dns.mjs`, `sync-seo-google.mjs`, `check-seo-health.mjs`, `ping-indexnow.mjs`, `seo-demand-audit.mjs`, `check-brand-availability.mjs`, `idea-ledger.mjs`, `submissions-matrix.mjs`, `launch-submit.mjs`, `check-key-expiry.mjs`, `run-reels-loop.mjs`, `sync-deploys-snapshot.mjs`, `generate-postop-dashboard.mjs`.

## Live Studio Products
- **[SplitHue](https://splithue.com/)** — Scientifically accurate colorblind simulator (Machado 2009 & Brettel 1997) with side-by-side and interactive split slider views across all 8 vision types:
  - [PDF & Slide Deck Colorblind Auditor](https://splithue.com/pdf-colorblind-checker/)
  - [Colorblind Palette Checker & One-Click Auto-Fix](https://splithue.com/colorblind-palette-checker/)
- **[CleanPage PDF](https://cleanpagepdf.com/)** — 100% local browser PDF page cleaner, deskew & contrast studio.
- **[SafeZoneCrop](https://safezonecrop.com/)** — 100% local social video & image safe-zone cropper for Reels, TikTok & Shorts.
- **[CrispWebTools](https://crispwebtools.com/)** — Studio hub for fast visual browser utilities & quick-check tools.
- **[TimezoneBar](https://timezonebar.com/)** — Visual overlapping timezone scheduler & meeting bar.

## Central Cloud Hubs
- **Processes Constitution Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts & Products Registry Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`
- **Products Google Drive Hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels Golden Benchmarks Hub:** `My Drive > work > Reels > 00-Golden-Formats` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`)
