# Studio Skills (`ashen0240/skills` — v5.0)

Version-controlled Antigravity skills for the **14-step automated indie web product, SEO & Reels pipeline (`v5.0`)**.

- **Human master overview:** `Processes` Google Doc (`1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`)
- **Accounts registry:** `Accounts` Google Sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`)
- **Central Google Drive audit hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels video factory:** `~/Desktop/repos/reels-factory` (Remotion + ElevenLabs `eleven_multilingual_v2`)
- **All local project repos:** `~/Desktop/repos/<project-name>`

## Active Skills & Scripts
- `skills/studio-pipeline/` — Lazy-loaded 14-step (`01` through `12`, incl. `03A`/`03B` and `09`/`09B`) product pipeline with `.studio/drive-manifest.json` handoff, mandatory per-step Google Drive PDFs (`00-Executive-Summary.pdf` + `01`–`12` + rendered candidate `.mp4` Reels in `Reels/`), and 2-Agent Dual-Critic (`>=80–85%`) confidence loops.
- `skills/post-deploy-qa/` — Exhaustive 2-Agent browser QA squad (Desktop `1440×900` Light/Dark BDD + Mobile `390×844` iOS WebView ergonomics & Adversarial "Break It" pass) + Dual-Critic (`>=85%`) + Landscape screenshot proof PDFs.
- `scripts/export-step-pdf.mjs` — Zero-dependency Markdown/HTML -> PDF renderer with embedded PNG screenshot figures and `--landscape` deck support via headless Chrome.

## Local Symlink Setup (macOS)
```bash
mkdir -p ~/.gemini/config/skills
ln -sfn ~/Desktop/repos/skills/skills/studio-pipeline ~/.gemini/config/skills/studio-pipeline
ln -sfn ~/Desktop/repos/skills/skills/post-deploy-qa ~/.gemini/config/skills/post-deploy-qa
```
