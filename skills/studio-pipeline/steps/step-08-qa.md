# Step 08: 5-Layer Free Staging QA (`*.pages.dev`), Live Agent-Operability & Non-AI Veto Gate

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` (`v7.3`) + **`references/two-agent-browser-qa.md`** (`v7.3`).
- ONLY Step 02's `SPEC.md` + `seo-routes.json` + `.studio/drive-manifest.json`.

## Actions
1. **Layer 1 — Deterministic Code, ESLint, Fuzz, Pre-Render & `verify-repo-gates.mjs` (`v7.3`) Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test`, `VITE_SITE_URL=https://<project-name>.pages.dev npm run build`, **`node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod`**, and `npm audit --omit=dev --audit-level=high` (all exit `0`).
2. **Layer 2 — Zero-Token-Bloat Cloudflare Pages Staging Deploy (`https://<project-name>.pages.dev`):**
   - Deploy via `cloudflare_cloudflare` MCP (`upload-token`) + `pack-pages-deploy.mjs --upload-with-jwt "<JWT>"` + MCP `POST .../deployments`.
   - Verify HTTP `200` across `/`, SEO spokes, `/llms.txt`, `/.well-known/agent.json`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png`.
3. **Layer 3 — Live 2-Agent Browser QA Squad + Agent-Operability Audit (`references/two-agent-browser-qa.md`):**
   - **Test Agent A (Desktop `1440×900` Light + Dark + Cold AI-Agent `/llms.txt` & `WebMCP` / `__AGENT_TOOLS__` Operability Test -> `AGENT_USABILITY_PASS: YES`)** and **Test Agent B (Mobile `390×844` + Adversarial Break-It Pass)** against live `https://<project-name>.pages.dev`.
4. **Layer 4 — Blind Dual-Critics + Hard `OBVIOUSLY_AI_UI: NO` Veto Gate & Visual Gallery:**
   - Upload all **4 verbatim bot report PDFs** per turn to `QA/Step-08-Staging-QA/`.
   - **Progression requires ALL FOUR:** Critic A `>=85%`, Critic B `>=85%`, **`OBVIOUSLY_AI_UI: NO`** (from Blind Critic B), and **`AGENT_USABILITY_PASS: YES`** (from Browser Agent A).
   - Render Landscape `08-QA-Visual-Gallery.pdf` (`--landscape`) and upload to `<productFolderId>`.

## Human Gate
**NONE — 100% Automated.** Advances directly to **`Step 09` (Render 5 Distinct `.mp4` Reels)**!
