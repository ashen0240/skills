# Studio Skills & ReelFactory v2.1 Monorepo (`ashen0240/skills`)

Single-repo portable setup containing **all Antigravity skills**, **pure-AI ReelFactory golden benchmarks**, and the **43-component React/Remotion Motion-UI Video Engine (`reels-factory/`)** so any laptop is ready in one command.

## 1-Command Setup on Any New Laptop (macOS / Linux)

```bash
mkdir -p ~/repos
git clone git@github.com:ashen0240/skills.git ~/repos/skills
~/repos/skills/install.sh
```

Then add your ElevenLabs API key to `~/repos/reels-factory/.env`:
```bash
ELEVENLABS_API_KEY=sk_...
```

What `./install.sh` sets up automatically:
1. Symlinks all 4 skills (`studio-pipeline`, `viral-remotion-reels`, `ig-reels-scout`, `impeccable-ui`) into `~/.gemini/config/skills/`.
2. Links `~/repos/reels-factory -> ~/repos/skills/reels-factory`.
3. Runs `npm install`, synthesizes all tactile foley & `-20dB` rhythmic beds (`node scripts/generate-sfx.mjs`), and verifies `npx tsc --noEmit`.
4. Configures architecture-portable `bin/ffmpeg` and `bin/ffprobe` wrappers.

---

## Repository Structure

- **`skills/studio-pipeline/`** — Unified 17-step indie web product discovery, Impeccable non-AI UI build (with Blind Non-AI Turing Veto Gate & Swiss/Figma UI3 craft), Agent-First Web (`WebMCP` + `/llms.txt`), 2-agent browser/post-deploy QA, GA4 telemetry, SEO & monetization pipeline.
- **`skills/viral-remotion-reels/`** — ReelFactory v2.1 multi-agent parallel Scene-Crew skill:
  - `agents/{producer,scene-builder,assembler,scene-reviewer}.md`
  - `workflows/build_reel.py` (`run_workflow` parallel orchestrator with automatic retry & checkpoint resumption)
- **`skills/impeccable-ui/`** — Anti-AI UI/UX craft floor, Swiss typography, and Figma/Notion UI bar.
- **`skills/ig-reels-scout/`** — Weekly pure-AI outlier Reels format scout & Hook Stack / script auditors (`hookscore.py`, `beats.py`, `detect.py`).
- **`reels-factory/`** — Remotion `1080×1920 @ 30fps` Motion-UI engine:
  - `COMPONENT_CATALOG.md` & `src/shared/` — **43 theme-aware motion components** + 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`)
  - `scripts/` — `generate-vo.mjs` (`eleven_v3` word timestamps), `master-audio.mjs` (`ITU-R BS.1770-4` `-14.0 LUFS` loudness master), `audit-reel.mjs` (`0.5s` deterministic machine QA & 8-frame contact sheets), `capture-app-states.mjs` (`2x` Playwright captures)
  - `public/fonts/` — Self-hosted `Geist`, `Geist Mono`, and `Instrument Serif` (`.woff2`)
- **`references/benchmarks/reels/golden/`** — Pure-AI `@reelfactory.dev` golden contact sheets (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png` + 4 pinned style sheets).
- **`scripts/`** — `export-step-pdf.mjs`, `upload-drive-safe.mjs`, `prerender-routes.mjs`.

## Central Cloud Hubs
- **Processes Constitution Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts & Products Registry Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`
- **Products Google Drive Hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels Golden Benchmarks Hub:** `My Drive > work > Reels > 00-Golden-Formats` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`)
