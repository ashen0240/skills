# Weekly Studio Hygiene Rulebook (`HYGIENE.md`)

Canonical rulebook governing the three recurring Antigravity background automations:
1. **`Weekly Skills Drift & Streamlining`** (`weekly-skills-hygiene`) — Mondays, Wednesdays, and Fridays at 9:00 AM `America/Los_Angeles`
2. **`Weekly Drive & GitHub Hygiene`** (`weekly-drive-github-hygiene`) — Mondays, Wednesdays, and Fridays at 9:30 AM `America/Los_Angeles`
3. **`Weekly Fleet Patch`** (`weekly-fleet-patch`) — Mondays at 10:00 AM `America/Los_Angeles` (PR-first; zero-op exit when all apps pass)

Edit this file anytime to tighten naming conventions, protect folders/repos, or adjust cleanup thresholds without editing cron configs.

---

## Shared Safety Laws (Non-Negotiable)

1. **Zero Permanent Data Destruction**:
   - **NEVER** run `gdrive mutate empty-trash`, `gdocs mutate delete-doc`, `gdocs mutate delete`, `gsheets mutate delete`, `gh repo delete`, or `git push --force`.
   - Use **only** 30-day recoverable `gdrive mutate trash <FILE_ID>` for strictly unambiguous Drive junk (defined below).
2. **PR-First for All Git Repositories**:
   - Never push automated cleanup commits directly to `main` or `master`.
   - Before making edits in any local repo, check `git status --porcelain`. If the working tree has uncommitted user work-in-progress, **do not stash, reset, or overwrite it** — report the dirty state in the weekly digest instead.
   - Push automated fixes to `chore/skills-hygiene-YYYY-MM-DD` or `chore/repo-hygiene-YYYY-MM-DD` and open a Pull Request.
3. **Continuity & Verifiable Deliverables**:
   - Every run writes a dated Markdown digest to `/Users/andy/.gemini/antigravity/hygiene-reports/`:
     - `YYYY-MM-DD-skills-hygiene.md`
     - `YYYY-MM-DD-drive-github-hygiene.md`
   - At the start of each run, read the most recent prior report in `/Users/andy/.gemini/antigravity/hygiene-reports/` so previously flagged items and recent PRs are tracked cleanly without nagging or duplicating open PRs.

---

## Automation 1: `Weekly Skills Drift & Streamlining`

### Scope
- **Monorepo**: `/Users/andy/repos/skills` (`ashen0240/skills`)
- **Active Symlinked Skills** (`~/.gemini/config/skills/*`):
  - `skills/studio-pipeline/`
  - `skills/viral-remotion-reels/`
  - `skills/ig-reels-scout/`
  - `skills/impeccable-ui/`
- **Engine & Tooling**: `reels-factory/`, `scripts/`, `templates/`, `references/`, `README.md`, `install.sh`
- **Cloud Reference Anchors (Read-Only Alignment)**:
  - `Processes` Constitution Google Doc: `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
  - `Accounts` & Products Registry Sheet: `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`

### 6 Weekly Audit & Cleanup Passes
1. **Version & Header Drift**:
   - Compare version numbers across each skill's YAML frontmatter `description`, `# Heading`, `README.md`, script header comments (`scripts/*.mjs`, `reels-factory/scripts/*.mjs`), and references inside sibling skills.
   - Sync stale version strings so `README.md` and cross-skill references always match the authoritative `SKILL.md` version.
2. **Broken Links, Paths & Cloud IDs**:
   - Verify every symlink in `~/.gemini/config/skills/` points to a valid directory in `/Users/andy/repos/skills/skills/`.
   - Verify every relative path, script path, workflow path (`workflows/*.py`, `agents/*.md`, `steps/*.md`), and component count (`COMPONENT_CATALOG.md` vs `reels-factory/src/shared/`) resolves on disk.
   - Verify every hardcoded Google Drive/Doc/Sheet ID referenced in `README.md` and `SKILL.md` files resolves via `gdrive readonly info <ID>`.
3. **Rule Inconsistencies & Outdated Artifacts**:
   - Check for contradictory thresholds, font lists, rubric caps, or banned-pattern regexes between `studio-pipeline`, `impeccable-ui`, `viral-remotion-reels/RUBRIC.md`, and `scripts/verify-repo-gates.mjs`.
   - Flag or remove dead/unreferenced helper scripts, leftover `TODO`/`FIXME`/`HACK` markers, `.DS_Store` files, or stale temporary outputs.
4. **Progressive-Disclosure Streamlining**:
   - Identify duplicated rule blocks pasted across multiple `SKILL.md` files or `SKILL.md` files exceeding ~450 lines where verbose tables/examples can be extracted into lazy-loaded `references/*.md` files without losing trigger clarity.
5. **Agent Retrospective & Workflow Audit (Last 7 Days)**:
   - **Critic & QA Loop Audit:** Inspect `Products/*/QA/Step-XX/Turn-N-*.pdf` files modified in the last 7 days inside `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`). Flag any step that required `Turn 2+` loops or hit vetoes (`OBVIOUSLY_AI_UI: YES`, `MATCHES_BENCHMARK_QUALITY: NO`, `AGENT_USABILITY_PASS: NO`), and group the recurring defect categories (e.g., copy-law leaks, mobile overflow, WebMCP/DOM bugs, font/CSP issues).
   - **Pipeline & CI Bottlenecks:** Check recent failed GitHub Actions runs across active `ashen0240/*` repos and list any products stalled mid-pipeline (e.g., missing Step 08 QA or unpushed local repos).
   - **Shift-Left, Speed & Parallelization Upgrades:** Propose (and where safe/mechanical, implement in the same `chore/skills-hygiene-YYYY-MM-DD` PR) up to 2–3 high-leverage upgrades **without sacrificing quality, rubric thresholds, or dual-critic rigor**:
     - **Shift-Left Deterministic Gates:** Move recurring critic/QA defects into `<1s` deterministic checks in `scripts/verify-repo-gates.mjs`.
     - **Optimize & Parallelize Skills:** Audit `studio-pipeline`, `impeccable-ui`, `viral-remotion-reels`, `ig-reels-scout`, and helper scripts for unnecessary serial steps, sequential subagent calls, redundant tool/build/render loops, or slow I/O that can be parallelized (e.g., concurrent subagents, parallel QA/verification, batched Drive/CLI calls) or streamlined while keeping output quality and critic standards 100% intact.
     - **Instruction Clarity:** Clarify ambiguous instructions or prune redundant steps/tool calls across active skills.
   - Include a dedicated **`## Agent Retrospective, Speed & Streamlining`** section in the weekly digest (`YYYY-MM-DD-skills-hygiene.md`).
6. **Mechanical Verification**:
   - Run `npx tsc --noEmit` in `/Users/andy/repos/skills/reels-factory` and `node --check scripts/verify-repo-gates.mjs` before committing any changes.
   - Check open PRs (`gh pr list -R ashen0240/skills --state open`) to avoid opening duplicate hygiene PRs; update or supersede any unmerged `chore/skills-hygiene-*` branch cleanly.

---

## Automation 2: `Weekly Drive & GitHub Hygiene`

### A. Google Drive Scope (STRICT BOUNDARY)
- **Allowed Scope ONLY**:
  1. **`My Drive > work`** (`1UHggwEoeSabeelrrbpa9vckS_aEAcDh9`) and its subtrees:
     - `Processes` Doc (`1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`)
     - `Accounts` Sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`)
     - `Products` Hub (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`)
     - `Reels` Hub (`1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`)
  2. **Loose files directly in `My Drive` root** (`gdrive readonly ls root --max 100 --json` — inspect **files** in `root`, do **NOT** recurse into personal root folders such as `Applications`, `Finance Tracker`, `Monies`, `Old Stuff`, `Poker`, `SWE Learnings`, `Useful Stuff`, `Watch`, `Wens`, `Workout`, or `fih`).
- **CLI Pitfall Guard**: Never invoke `gdrive readonly ls` without an explicit folder ID (`root` or `<FOLDER_ID>`), because bare `ls` lists every file across the entire Drive account.
- **Ownership & Sharing Guard**: Only mutate files where `ashen0246@gmail.com` is an owner (`canEdit` / owner). Before moving (`gdrive mutate mv`) any file out of a folder, check `gdrive readonly permissions <ID>` so collaborator access inherited from a shared parent folder is never accidentally stripped.

### B. Google Drive Cleanup, Naming & Formatting Rules
1. **Title & Naming Standardization (`gdrive mutate rename`)**:
   - Inside `Products/<ProductName>/`: enforce numbered step naming (`00-Executive-Summary.pdf`, `00A-Discovery.pdf`, `01-Brief.pdf`, `02-Spec-and-MVP.pdf`, `03A-Architecture.pdf`, `03B-Design-System.pdf`, `04-Scaffold-and-CI.pdf`, `05-Core-and-Tests.pdf`, `06-UI-Build.pdf`, `07-Prod-and-SEO-Wiring.pdf`, `08-QA-Visual-Gallery.pdf`, `09-Release.pdf`, `10-Post-Deploy-QA.pdf`, `11-Live-GA4-and-GSC.pdf`, `12-Launch-and-Backlinks.pdf`, `13-Reels-Plan.pdf`, `14-Day7-and-Day30-Review.pdf`, `15-Monetization-Scale.pdf`).
   - Inside `Reels/`: enforce clean kebab-case / prefix naming (`<prefix>-<style>-<product>[-Cover|-Contact-Sheet].<ext>`).
   - Auto-rename obvious messy titles inside `work` (e.g., trailing `Copy of ...`, accidental whitespace/double extensions, or `Untitled *` docs whose title is obvious from their H1 heading via `gdocs readonly`). If an `Untitled *` doc has unclear contents, flag it instead of guessing.
2. **Loose Root Studio Artifacts**:
   - If studio/Reel deliverables (e.g. `v4-*-Cover.png`, `v4-*.mp4`, `*-Contact-Sheet.png`, numbered step PDFs) sit loose in `My Drive` root:
     - Check whether an identical file (same name + byte `size`) already lives inside `My Drive > work > Reels` or `Products`. If yes, move the loose root duplicate to 30-day Trash (`gdrive mutate trash <ID>`).
     - If no canonical copy exists inside `work`, move it into the matching `work/Reels` or `work/Products` subfolder (or `work/_Inbox` if the target subfolder is ambiguous) and log the move.
3. **30-Day Drive Trash Rules (`gdrive mutate trash`)**:
   - Auto-trash **only** high-confidence junk owned by `ashen0246@gmail.com` within scope:
     - Exact byte-size duplicate uploads in the same folder (`same filename` or `(1)` suffix + identical `size`), keeping the newest canonical file.
     - Empty `Untitled document` / `Untitled spreadsheet` / `Untitled presentation` files untouched for >30 days.
     - Explicit temporary test artifacts (`tmp-*`, `test-upload-*`, `.DS_Store`) untouched for >30 days.
   - **Flag (Do NOT auto-trash)**: single-copy personal exports (e.g. `.zip` archives after deduplicating exact byte-identical copies), personal photos (`IMG_*`), or older project docs whose obsolescence isn't 100% certain.
4. **Core Doc & Registry Formatting Audit (Read-Only Check)**:
   - Inspect `Processes` (`1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`) via `gdocs readonly` and `Accounts` (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`) via `gsheets readonly` to check:
     - Every product folder in `My Drive > work > Products` and active studio repo in `/Users/andy/repos` is registered consistently in `Accounts`.
     - Heading hierarchy, broken links, or outdated version mentions in `Processes` are flagged with exact replacement lines.

### C. GitHub (`ashen0240/*`) & Local `/Users/andy/repos` Rules
1. **Invoke GitHub CLI via Plugin Launcher**:
   - Always call `/Users/andy/.gemini/config/plugins/github/skills/github/scripts/gh` (never bare system `gh`, and never chain `gh ... && git ...` on the same shell line).
2. **Repository Hygiene Checks**:
   - List `ashen0240` repos (`gh repo list ashen0240 --limit 50 --json name,description,isPrivate,defaultBranchRef,pushedAt,url`) and inspect local checkouts in `/Users/andy/repos/*`:
     - **Missing Descriptions**: For active studio repos with empty GitHub descriptions, infer a crisp 1-sentence description from `README.md` / `package.json` and set it via `gh repo edit ashen0240/<repo> --description "..."` (or propose it in the report if ambiguous).
     - **Tracked Junk & Formatting**: Remove `.DS_Store` files in `/Users/andy/repos`, check for tracked `.DS_Store` / build artifacts / missing `.gitignore` rules or malformed `README.md` headers in active repos, and open a `chore/repo-hygiene-YYYY-MM-DD` PR when fixes are needed.
     - **Branch, PR & CI Health**: Check open PRs, stale merged remote branches, and recent failed GitHub Actions workflows across active repos; prune already-merged `chore/*-hygiene-*` branches and summarize open items.
     - **Local vs. Remote Sync**: Report any local repo in `/Users/andy/repos` that has uncommitted changes, unpushed commits, missing `.git`, or a remote URL that doesn't resolve on GitHub (e.g. renamed or uncreated remote).

---

## Automation 3: `Weekly Fleet Patch` (`weekly-fleet-patch`)

- **Schedule:** Mondays at 10:00 AM `America/Los_Angeles` (right after `weekly-skills-hygiene`).
- **Procedure:** Follow `skills/studio-pipeline/steps/fleet-patch.md`:
  1. Pull latest `ashen0240/skills` and `ashen0240/web-apps` via `sync-from-github.sh`.
  2. Run `node ~/repos/skills/scripts/fleet-audit.mjs --source-only --json`. If all apps pass, exit immediately and report `"Fleet 100% clean — no PR needed."`
  3. If any apps fail, check for an existing open `chore/fleet-patch-*` PR in `ashen0240/web-apps` (update/supersede cleanly rather than duplicating), branch `chore/fleet-patch-YYYY-MM-DD`, patch **only** failing apps in parallel, and run the **2-Tier Fleet QA Gate** (Tier 1 deterministic build/lint/test/gate; Tier 2 adds `vite preview` desktop `1440x900` + mobile `390x844` zero-console-error / zero-overflow / `#agent-live-status` / `__AGENT_TOOLS__` smoke check for any UI/DOM edit).
  4. Apply the **Safety Cap**: if an app requires a large/risky refactor instead of a surgical fix, skip it and document it in the PR body.
  5. Open a single Pull Request in `ashen0240/web-apps` with before/after audit results and Tier 1/2 QA summary. Never push straight to `main` or live `.com` unattended.
