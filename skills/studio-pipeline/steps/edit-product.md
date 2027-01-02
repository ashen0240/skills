# Edit Product Workflow (`E1 → E3` — Existing Studio Apps)

Use this workflow whenever modifying an **existing** app in `ashen0240/web-apps/apps/<slug>/` (UI tweaks, bug fixes, SEO updates, or new feature expansions). For **new** products, use the main **Create New Product (`Steps 00–15`)** router in `SKILL.md`.

**Single Source of Truth (Zero Drift):** This workflow shares the exact same mechanical gates (`verify-repo-gates.mjs`), Pre-Deploy QA contract (`references/pre-deploy-qa.md`), QA receipt recorder (`record-qa-receipt.mjs`), and deployer (`pack-pages-deploy.mjs`) as **Create New Product**.

---

## Step E1 — Scope & Risk-Surface Check
1. **Classify the Edit:**
   - **Small / Targeted Edit** (UI/CSS tweak, bug fix, layout polish, copy/SEO edit): list affected files and go straight to **Step E2**.
   - **Feature Expansion** (new tool, mode, route, export format, or non-trivial math/rendering logic): first inspect the top 2–3 live competitors for that feature so we match every table-stakes capability and explicitly list our **Competitive Advantages ("How We Win")** (more complete features, higher accuracy/clarity, cleaner UI/UX), then update `SPEC.md` (BDD + GA4 events) and `ARCHITECTURE.md` (pure `src/core/` + fallback parity) — zero ad-hoc feature hacks, zero "Coming Soon" stubs, and 100% free at launch unless `Step 15` monetization is already active.
2. **Identify Risk Surfaces (Mechanical Trigger):**
   - After editing (or to preview the diff), run:
     ```bash
     node ~/repos/skills/scripts/record-qa-receipt.mjs apps/<slug> --check-risk
     ```
   - **Legal Bot (`Track D`) is automatically required if:**
     - Initial launch (no prior `.studio/qa-receipt.json`), OR
     - Diff touches `/privacy/`, `/terms/`, `/about/`, `seo-routes.json`, `SPEC.md`, disclaimers, camera/mic/media permissions, exported reports, or legal/medical/compliance copy.
   - **Security Bot (`Track E`) is automatically required if:**
     - Initial launch, OR
     - Diff touches `public/_headers`, `functions/` / `_worker.js`, `package.json` / lockfile, `scripts/`, file/SVG/HTML parsing or export, `fetch()`/URL handling, `DOMParser`, `dangerouslySetInnerHTML`, or auth.
   - If neither risk surface is touched (e.g., pure CSS, layout, spacing, or routine component polish), Legal Bot and/or Security Bot may be cleanly skipped via `--legal-skip` / `--security-skip` (mechanically verified by `record-qa-receipt.mjs`).

---

## Step E2 — Implement & Mechanical Gate
1. **Implement Cleanly:**
   - Keep all non-trivial math, geometry, or transform logic in `src/core/` with unit tests covering non-zero offsets and edge cases.
   - Update `src/core/i18n.ts` and WebMCP tools (`window.__AGENT_TOOLS__`) whenever adding or renaming user-facing actions.
   - Update `seo-routes.json` whenever adding routes.
   - Every fallback/degradation path (e.g., `?renderer=2d`) must remain deterministically testable.
2. **Run Mandatory Mechanical Gates (`exit 0`):**
   ```bash
   npm --prefix apps/<slug> run lint && \
   npm --prefix apps/<slug> run typecheck && \
   npm --prefix apps/<slug> test && \
   npm --prefix apps/<slug> run build && \
   node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod
   ```
   *(Deterministic `<1s` checks — secrets, CSP/security headers, outbound links, disclaimers, GSC indexing, ESLint boundaries — ALWAYS run on every edit, even when Legal/Security LLM bots are skipped.)*

---

## Step E3 — Risk-Based Pre-Deploy QA & Ship
1. **Capture Full-Surface Matrix (Zero-Hint Cold Audit):**
   - Start local `vite preview` and run `node ~/repos/skills/scripts/capture-full-surface.mjs <previewUrl> /tmp/qa-<slug>` (Desktop + Mobile, Dark + Light, `>= 6` surfaces).
2. **Run Required + Risk-Triggered QA Subagents (`references/pre-deploy-qa.md`):**
   - **Always Required:**
     - Isolated **Browser QA** (cold stranger pass on touched flows, Desktop + Mobile, Dark + Light, plus any fallback trigger like `?renderer=2d`)
     - Isolated **Critic A** (Rubric & Agent-Readiness: `>= 85%`, `AGENT_USABILITY_PASS: YES`)
     - Isolated **Critic B** (Blind Design Director: `>= 85%`, `OBVIOUSLY_AI_UI: NO`, `MATCHES_BENCHMARK_QUALITY: YES`)
   - **Required on Feature Expansions / Interactive Tool Edits:**
     - Isolated **Feature Completeness & WYSIWYG Fidelity Critic (`Track F`)** — enforces Preview === Export fidelity (P0 veto on fake CSS approximations), category table-stakes completeness, and zero half-built sub-tools (`FEATURE_COMPLETENESS_PASS: YES`).
   - **Conditional (Mechanically Enforced by `--check-risk`):**
     - **Legal Bot (`Track D`)** — run ONLY when `legalRequired === true` (`LEGAL_SIGN_OFF: PASS`); otherwise pass `--legal-skip`.
     - **Security Bot (`Track E`)** — run ONLY when `securityRequired === true` (`SECURITY_SIGN_OFF: PASS`); otherwise pass `--security-skip`.
   - Fix **every** `Critical`/`High`/`Medium` defect (`0` open) and re-verify the failing critic on fresh screenshots.
3. **Stamp Receipt, Push & Deploy:**
   ```bash
   node ~/repos/skills/scripts/record-qa-receipt.mjs apps/<slug> --workflow edit \
     --critic-a-id <id> --critic-a-score <score> --agent-pass true \
     --critic-b-id <id> --critic-b-score <score> --obviously-ai false --benchmark true \
     --browser-id <id> \
     [--legal-skip | --legal-id <id> --legal-pass true] \
     [--security-skip | --security-id <id> --security-pass true] \
     --defects-file <defects.json> --surface-count <N> --light-verified true --zero-hint true

   node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=release
   ```
   - **Autonomous PR & Auto-Deploy (zero user commands):**
     1. Run `node ~/repos/skills/scripts/fleet-pr.mjs status` to check for competing open PRs on `apps/<slug>/`.
     2. Commit on a feature branch (`feat/<slug>-<short-task>` — never push directly to `main`), push, and open a PR (`gh pr create -R ashen0240/web-apps --base main --fill`).
     3. Wait for `ci-pass` (if a competing PR merges first, rebase onto `origin/main`, rebuild, and re-run Pre-Deploy QA on the merged tree), then merge via `gh pr merge <num> -R ashen0240/web-apps --squash --delete-branch`.
     4. Watch `.github/workflows/deploy-pages.yml` complete for `<slug>` (`gh run watch --exit-status`), then verify live via `node ~/repos/skills/scripts/check-seo-health.mjs apps/<slug>` (plus live Worker endpoint check if `functions/` or `_worker.js` changed). *(Use `pack-pages-deploy.mjs` only as an emergency fallback if GitHub Actions is down.)*
   - Update `STUDIO_TODO.md` / `STUDIO_PROJECTS.json` (+ Google Doc) if product status or milestones changed.
