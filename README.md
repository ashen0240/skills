# Studio Skills (`ashen0240/skills` — v7.0)

Version-controlled Antigravity skill for the **unified 17-step automated indie web product discovery, build, 2-agent browser/post-deploy QA, 5-archetype Reels factory, GA4 telemetry, SEO & monetization pipeline (`v7.0`)**.

- **Human master constitution:** `Processes` Google Doc (`1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`)
- **Accounts & Products Registry:** `Accounts` Google Sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`)
- **Central Google Drive audit hub:** `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
- **Reels video factory:** `~/repos/reels-factory` (symlinked at `~/Desktop/repos/reels-factory`)
- **Local project repos (iCloud-safe):** `~/repos/<project-name>` (symlinked at `~/Desktop/repos/<project-name>`)

## Unified Skill & Turnkey Scripts
- `skills/studio-pipeline/` — Unified lazy-loaded pipeline (`Step 00` Discovery through `Step 15` Monetization & Scale) with Blind Adversarial Dual-Critic gates, per-turn `QA/<Step>/Turn-N` bot report folders, zero post-QA HTML edits, and Reels rendered *before* `.com` domain purchase (`Step 09` -> unified Go-Live Gate `Step 10`).
- `scripts/export-step-pdf.mjs` — Zero-dependency Markdown/HTML -> PDF renderer (`--landscape` screenshot deck support).
- `scripts/upload-drive-safe.mjs` — Paced (`1.5s`) + exponential-backoff (`5s->15s->30s->45s`) Google Drive CLI wrapper preventing `403`/`429` burst rate-limit drops.
- `scripts/prerender-routes.mjs` — Reusable Vite static multi-route SEO HTML + JSON-LD + `sitemap.xml` + `robots.txt` pre-renderer controlled via `VITE_SITE_URL`.

## Local Symlink Setup (macOS)
```bash
mkdir -p ~/.gemini/config/skills
ln -sfn ~/repos/skills/skills/studio-pipeline ~/.gemini/config/skills/studio-pipeline
```
