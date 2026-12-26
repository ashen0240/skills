# Studio Skills & ReelFactory v5.0 Monorepo (`ashen0240/skills`)

Single-repo portable setup containing **all 4 Antigravity studio skills**, **100% pure-AI `@reelfactory.dev` golden benchmarks**, and the **49-component React/Remotion + ElevenLabs Motion-UI Video Engine (`reels-factory/`)** so any laptop is ready in one command.

## 1-Command Setup on Any Laptop (macOS / Linux)

```bash
mkdir -p ~/repos
git clone git@github.com:ashen0240/skills.git ~/repos/skills
~/repos/skills/install.sh
```

Add your ElevenLabs API key (and optional Meta Graph API credentials for `04 · POST` / `05 · LEARN`) to `~/repos/reels-factory/.env`:
```bash
ELEVENLABS_API_KEY=sk_...
IG_USER_ID=...
IG_ACCESS_TOKEN=...
```

What `./install.sh` sets up automatically:
1. Symlinks all 4 skills (`studio-pipeline`, `viral-remotion-reels`, `ig-reels-scout`, `impeccable-ui`) into `~/.gemini/config/skills/`.
2. Links `~/repos/reels-factory -> ~/repos/skills/reels-factory`.
3. Runs `npm install`, synthesizes tactile studio foley WAVs (`node scripts/generate-sfx.mjs`), and verifies `npx tsc --noEmit`.
4. Configures architecture-portable `bin/ffmpeg` and `bin/ffprobe` wrappers.

---

## Repository Structure

- **`skills/studio-pipeline/` (`v7.5`)** — Unified 17-step indie web product discovery, Impeccable non-AI UI build (`OBVIOUSLY_AI_UI: NO` Turing Veto Gate + Figma/Notion UI bar), Agent-First Web (`WebMCP` + `/llms.txt` + `/.well-known/agent.json`), Lauren Tan ESLint/verifier gates, 2-agent browser/post-deploy QA, ReelFactory v5.0 Reels, GA4 telemetry, SEO & monetization pipeline.
- **`skills/viral-remotion-reels/` (`v5.0`)** — Complete ReelFactory-parity pure-AI video pipeline:
  - `RUBRIC.md` (`v5.0`) — Calibrated 10-dimension blind pairwise rubric anchored to `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` with hard `<= 6.0` / `0.0` defect score caps and zero-tolerance visual/verbal brand accuracy.
  - `agents/{scripter,world-director,scene-reviewer}.md` — 3-agent unified architecture (Conversational Scripter -> Fluid Kinetic World Director -> Blind Anonymized `Video X vs. Video Y` `.mp4` Pairwise Critics).
  - `workflows/{build_reel,build_batch}.py` — `run_workflow` single-Reel and parallel-batch orchestrators.
  - `scripts/publish-ig-reel.mjs` — Automated Meta Graph API `v21.0` Trial-Reel / Feed publisher & schedule queue (`04 · POST`).
- **`skills/ig-reels-scout/` (`v3.0`)** — Own-account winner/dropoff performance analyzer (`05 · LEARN`, `analyze_accounts.py`) + strict `DESIGNED_MOTION_UI_EDITORIAL` theme-matched weekly outlier scout.
- **`skills/impeccable-ui/` (`v7.5`)** — Anti-AI typography & UI/UX craft floor, Agent-First WebMCP ergonomics, and Figma/Notion workspace benchmark gate.
- **`reels-factory/` (`v5.0`)** — Remotion `1080×1920 @ 30fps` Motion-UI engine:
  - `COMPONENT_CATALOG.md` & `src/shared/` — **49 zero-micro-chrome motion components** + 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`) + progressive word-by-word Gaussian blur-in `<EditorialCaptions />`.
  - `src/products/product-registry.json` — Locked canonical brand spelling, `.com` domain, and ordered spoken syllable sequence.
  - `scripts/` — `generate-vo.mjs` (100% ElevenLabs single-take VO + ordered `scribe_v1` ASR gate), `master-audio.mjs` (`-14.0 LUFS` ITU-R BS.1770-4 master), `audit-reel.mjs` (ElevenLabs + Brand + `0.5s` machine QA + Contact Sheets), `capture-app-states.mjs` (`2x` Playwright captures).
- **`references/benchmarks/reels/golden/`** — 100% AI `@reelfactory.dev` golden `.mp4` and Contact Sheet benchmarks (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` + 4 pinned style benchmarks).
- **`scripts/`** — `verify-repo-gates.mjs`, `export-step-pdf.mjs`, `upload-drive-safe.mjs`, `prerender-routes.mjs`, `pack-pages-deploy.mjs`.

## Central Cloud Hubs
- **Processes Constitution Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts & Products Registry Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`
- **Products Google Drive Hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels Golden Benchmarks Hub:** `My Drive > work > Reels > 00-Golden-Formats` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`)
