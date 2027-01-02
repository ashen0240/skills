# Step 08: 4-Layer Free Staging QA (`*.pages.dev`), Live Agent-Operability & Non-AI Veto Gate

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` (`v7.6`) + **`references/two-agent-browser-qa.md`** (`v7.6`).
- ONLY Step 02's `SPEC.md` + `seo-routes.json` + `.studio/drive-manifest.json`.

## Actions
1. **Layer 1 — Deterministic Code, ESLint, Fuzz, Pre-Render & `verify-repo-gates.mjs` (`v7.24`) Gate:**
   - Run `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test`, `VITE_SITE_URL=https://<project-name>.pages.dev npm run build`, **`node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod`** (enforcing v7.24 skills-freshness, GSC Indexing Hard Gates & Legal Screening Disclaimer Gate), and `npm audit --omit=dev --audit-level=high` (all exit `0`).
2. **Layer 2 — Local Preview 2-Agent Browser QA Squad + Agent-Operability Audit (`references/two-agent-browser-qa.md`):**
   - Start local `npx vite preview --port 4173` and run **Test Agent A (Desktop `1440×900` Light + Dark + Cold AI-Agent `/llms.txt` & `WebMCP` / `__AGENT_TOOLS__` / `#agent-live-status` `textContent` Operability Test -> `AGENT_USABILITY_PASS: YES`)** and **Test Agent B (Mobile `390×844` + Adversarial Break-It Pass + fallback triggers like `?renderer=2d`)**.
3. **Layer 3 — Zero-Hint Cold Audit, Blind Dual-Critics, Feature Completeness Critic + Independent Legal Bot & Security Bot Sign-Off (`references/pre-deploy-qa.md`):**
   - Capture the full hydrated screenshot matrix (`Desktop + Mobile`, `Dark + Light`, `>= 6` surfaces including sub-tabs) via `node ~/repos/skills/scripts/capture-full-surface.mjs http://127.0.0.1:4173 /tmp/<slug>-surfaces`.
   - Run **Critic A (Architect/Agent UX)**, **Critic B (Design/Brand)**, **Feature Completeness & WYSIWYG Fidelity Critic (`Track F`)**, **Legal & Compliance Bot (`LEGAL_SIGN_OFF: PASS`)**, and **Security Bot (`SECURITY_SIGN_OFF: PASS`)** in parallel as distinct isolated subagents using a Zero-Hint Cold Stranger prompt (never list fixes made or pre-digested PASS summaries).
   - Record the verified `.studio/qa-receipt.json` (`schemaVersion: 3`, `--workflow create`) via `record-qa-receipt.mjs` (`--critic-a-id`, `--critic-b-id`, `--browser-id`, `--legal-id`, `--legal-pass true`, `--security-id`, `--security-pass true`, `--defects-file`, `--surface-count`, `--light-verified true`, `--zero-hint true`) and confirm `verify-repo-gates.mjs . --stage=release` exits `0`.
   - Upload verbatim bot report PDFs per turn to `QA/Step-08-Staging-QA/` via `upload-drive-safe.mjs upload-many`.
   - **Progression requires ALL EIGHT:** Critic A `>=85%`, Critic B `>=85%`, **`OBVIOUSLY_AI_UI: NO`**, **`MATCHES_BENCHMARK_QUALITY: YES`**, **`AGENT_USABILITY_PASS: YES`**, **`FEATURE_COMPLETENESS_PASS: YES`**, **`LEGAL_SIGN_OFF: PASS`**, and **`SECURITY_SIGN_OFF: PASS`**.
4. **Layer 4 — Cloudflare Pages Staging Deploy (`https://<project-name>.pages.dev`) & Live Smoke Check:**
   - Commit `.studio/qa-receipt.json` on a branch (`feat/<slug>-step-08-qa`), open a PR to `main`, merge once `ci-pass` is green, and verify `.github/workflows/deploy-pages.yml` deploys `<slug>.pages.dev` (falling back to `pack-pages-deploy.mjs` only if GitHub Actions is unavailable).
   - Verify HTTP `200` + headers across `/`, SEO spokes, `/llms.txt`, `/.well-known/agent.json`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, and `/og-image.png`.
   - Render Landscape `08-QA-Visual-Gallery.pdf` (`--landscape`) and upload to `<productFolderId>`.

## Human Gate
**NONE — 100% Automated.** Advances directly to **`Step 09` (Go-Live Gate: Review Staging Gallery, Buy `.com` & Deploy)**!
