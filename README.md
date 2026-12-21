# Studio Skills (`ashen0240/skills` — v6.0)

Version-controlled Antigravity skill for the **unified 18-step automated indie web product discovery, build, 2-agent browser/post-deploy QA, GA4 telemetry, SEO, Reels & monetization pipeline (`v6.0`)**.

- **Human master constitution:** `Processes` Google Doc (`1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`)
- **Accounts registry:** `Accounts` Google Sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`)
- **Central Google Drive audit hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels video factory:** `~/Desktop/repos/reels-factory` (Remotion + ElevenLabs `eleven_multilingual_v2`)
- **All local project repos:** `~/Desktop/repos/<project-name>`

## Unified Skill & Scripts
- `skills/studio-pipeline/` — Single unified, lazy-loaded pipeline (`Step 00` Discovery through `Step 14` Monetization & Scale) featuring:
  - `.studio/drive-manifest.json` handoff (`productFolderId`, `reelsReviewFolderId`, `qaFolderId`, `execSummaryFileId`)
  - Mandatory main deliverable PDFs (`00-Executive-Summary.pdf` + `00A` through `14` + candidate `.mp4` Reels in `Reels/`)
  - Mandatory **`QA/<Step-Folder>/Turn-<N>-<Bot>.pdf`** Google Drive folders logging every Browser-QA and Dual-Critic subagent's verbatim per-turn report (`Turn 1`, `Turn 2`, `Turn 3`)
  - Built-in **2-Agent Exhaustive Browser & Post-Deploy QA Squad** (`references/two-agent-browser-qa.md` + dedicated `Step 09B` live `.com` QA & daily uptime monitor)
  - Locked **3-Layer Stack & Storage Matrix**, **Early Phase-1 Legal/Trademark/AdSense & SEO Route Architecture**, and **100% GA4-Only** analytics
- `scripts/export-step-pdf.mjs` — Zero-dependency Markdown/HTML -> PDF renderer with embedded PNG screenshot figures and `--landscape` deck support via headless Chrome.

## Local Symlink Setup (macOS)
```bash
mkdir -p ~/.gemini/config/skills
ln -sfn ~/Desktop/repos/skills/skills/studio-pipeline ~/.gemini/config/skills/studio-pipeline
```
