---
name: studio-pipeline
description: >-
  Unified lazy-loaded indie web product discovery, Impeccable non-AI UI build
  (with Blind OBVIOUSLY_AI_UI: NO Turing Veto Gate & non-AI Swiss typography),
  Agent-First Web (WebMCP + /llms.txt + /.well-known/agent.json), Lauren Tan
  ESLint/verifier gates, 2-agent browser/post-deploy QA, Viral Remotion +
  ElevenLabs v5.0 Reels factory, GA4 telemetry, SEO & ad-traffic monetization pipeline (v7.8).
---

# Studio Automated Pipeline v7.8 (Unified Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all step files at once. Read **ONLY** the single `steps/step-*.md` file for the active step (plus **`impeccable-ui/SKILL.md`** on UI steps `03B`/`06`/`08`, **`references/two-agent-browser-qa.md`** on QA steps `06`/`08`/`11`/`15`, and **`viral-remotion-reels/SKILL.md`** on `Step 09`), `.studio/drive-manifest.json`, and the immediately required prior step artifact.

**7 Non-Negotiable Studio Laws (`v7.8`):**
1. **Separate Standalone `.com` Domains + Cross-Portfolio Flywheel (NOT Subfolder Mounting):** Each product ships on its own standalone `.com` domain on static Cloudflare Pages (e.g., `splithue.com`, `safezonecrop.com`, `cleanpagepdf.com`/`scrubpagepdf.com`, `zonescrub.com`), linked together via clean cross-portfolio footer links and an optional directory hub (`swifttabs.com`).
2. **100% Browser-Side Execution & Ad-Traffic-Only Business Model (ZERO `Pro` Paywalls):** Every app executes client-side in the user's browser on `$0/mo` static Cloudflare Pages targeting Mid (`1.5M–2M` PVs/mo) and High (`8M–15M+` PVs/mo) search + repeat traffic, monetized via display ads (`ads.txt`, Consent Mode v2 / IAB TCF 2.2, reserved zero-CLS ad containers hidden until traffic threshold) and optional non-gating contextual partner links. **ZERO `Pro` buttons, ZERO `ProModal`/`ProPreviewModal` components, ZERO pricing modals, ZERO artificial daily/page paywall gates, and ZERO paid entitlement `/functions` endpoints.**
3. **Lauren Tan (Grok Build) Trust-Pyramid Mandate:** Copy `~/repos/skills/templates/eslint.config.js` (zero raw `useEffect` in `src/components/**` & `src/App.tsx`, zero DOM in `src/core/**`) AND pass **`node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir>`** (`<1s` mechanical, non-AI-font, anti-slop, monetization-optionality & agent-readiness check) **BEFORE** spawning any Critic subagents.
4. **Hard Blind "Not Obviously AI UI" + Benchmark Gate (`OBVIOUSLY_AI_UI: NO`):** On every UI/QA step (`03B`, `06`, `08`, `11`, `15`), Critic B acts as a blind senior design director comparing against **Figma & Notion in-app workspace craft** and MUST output `OBVIOUSLY_AI_UI: NO` (banning overused AI fonts `Plus Jakarta Sans`/`Space Grotesk`/bare `Inter` and `JetBrains Mono` button costumes in favor of crisp Swiss/human-studio sans like `Geist`/`Switzer`/`Satoshi`/`Manrope` with native `tabular-nums`). **Any `OBVIOUSLY_AI_UI: YES` automatically vetoes step progression (`<=65%`).**
5. **Agent-First Websites (`AEO` + `/llms.txt` + `/llms-full.txt` + `/.well-known/agent.json` + `WebMCP` + Bing `IndexNow`):** Every website must be effortless for search engines and AI agents to **find** (`/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, static `IndexNow` key + `scripts/ping-indexnow.mjs`, AI-welcoming `robots.txt` emitted automatically by `prerender-routes.mjs`) AND **operate** (`document.modelContext`/`navigator.modelContext` WebMCP tools + `window.__AGENT_TOOLS__` + `#agent-file-input` + `#agent-live-status` semantic state mirror + stateless URL deep-links, live-tested by Browser QA Agent A with `AGENT_USABILITY_PASS: YES`).
6. **Monetization & Architecture Optionality Copy Law (NEVER Advertise `"100% Local"` or `"100% Free"`):** Even though every tool runs client-side with zero paywalls, **NEVER promise or advertise** `"100% local"`, `"100% browser-local"`, `"100% free"`, `"free forever"`, `"always free"`, `"unlimited"`, `"0 bytes uploaded"`, `"files never leave your device"`, `"never leaves your browser"`, or `"works in Airplane Mode"` anywhere in UI copy, `<title>`/`<meta>`, `README.md`, `seo-routes.json`, `/privacy/`, `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, or Reels (enforced mechanically by `verify-repo-gates.mjs`). Use truthful, feature-scoped operational copy instead (*"Standard tools run directly in your browser tab. No account required to start."*).
7. **Canonical Brand & 100% ElevenLabs Reels Parity Law (`ReelFactory v5.0`):** Register every product's exact `canonicalBrand`, `.com` domain, and ordered `spokenWordSequence` in `~/repos/reels-factory/src/products/product-registry.json` at Step 01/09. Every Reel must use **100% real ElevenLabs** single-take VO (`ttsProvider === "elevenlabs"`, zero synthetic fallbacks), verify ordered verbal syllables via `scribe_v1` ASR, pass blind side-by-side `Video X vs. Video Y` `.mp4` grading against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4`, and keep **only final `.mp4`s** at the top level of `Reels/` (with Contact Sheets/Covers/Reports inside `Reels/Storyboards/`).

---

## Blind Adversarial Dual-Critic Gate & `QA/Step-XX/Turn-N` Bot Audit Trail

Every step (except deterministic CI scaffold `Step 04`) spawns **two fresh, isolated critic subagents** (plus **2 parallel Browser QA subagents** on `Steps 06`, `08`, `11`, and `15`):
1. **Critic A — Structured Rubric & Agent-Readiness Auditor:** Grades every required section, automated gate log, `AGENT_USABILITY_PASS`, or visual frame -> outputs **Confidence Score (0–100%)** + itemized defects.
2. **Critic B — Freeform Devil's Advocate & Blind "Human-or-AI" Turing Veto Judge:** Attacks from raw customer / design-director / mobile-user / TikTok-scroller instinct -> outputs **`OBVIOUSLY_AI_UI: YES | NO`** (on UI steps) + **Confidence Score (0–100%)**.
- **BLIND ADVERSARIAL PROMPT CONTRACT (ANTI-RUBBER-STAMP RULE):**
  - **NEVER** tell Critic A or Critic B the required passing score (`80%` / `85%`).
  - Every Critic prompt MUST begin: *"You are an independent adversarial auditor inspecting an unverified draft. Assume at least 3 concrete flaws exist. Identify every real defect, UX friction, missing edge case, agent-usability gap, security/policy gap, or AI-slop tell before assigning a strict, honest 0–100 score."*
- **Progression Threshold (Enforced by Router Only):** **`>=85%` from BOTH critics** (+ **`OBVIOUSLY_AI_UI: NO`** & **`AGENT_USABILITY_PASS: YES`** on UI/QA steps) on **`00`, `01`, `03B` (ALL 3 options), `06`, `08`, `09` (ALL 5 MP4s), `11`, `15`**; **`>=80%` from BOTH critics** on **`02`, `03A`, `05`, `07`, `10`, `12`, `13`, `14`**.
- **Mandatory `QA/` Google Drive Bot Folder Rule:** Upload verbatim per-turn PDFs sequentially via **`node ~/repos/skills/scripts/upload-drive-safe.mjs`** inside `QA/<Step-Folder>/` (**NEVER overwrite Turn 1 when uploading Turn 2**).

---

## Step Router (17 Cohesive Steps — Zero Post-QA Edits, Reels Before `.com` Purchase)

| Step | Phase | Gate Mode | Read ONLY This File (+ Companion Skill) | Main Drive PDF + `QA/<Step>/` Bot Folder |
| :---: | :--- | :--- | :--- | :--- |
| **00*** | Discover | **Human Gate (Optional)** | `steps/step-00-discovery.md` | `00A-Discovery.pdf` + `QA/Step-00-Discovery/` |
| **01** | Plan | **Human Gate #1 (60s)** | `steps/step-01-brief.md` | `01-Brief.pdf` + `00-Executive-Summary.pdf` + `QA/Step-01-Brief/` |
| **02** | Plan | Automated | `steps/step-02-spec.md` | `02-Spec-and-MVP.pdf` + `QA/Step-02-Spec/` |
| **03A** | Plan | Automated | `steps/step-03-design.md` | `03A-Architecture.pdf` + `QA/Step-03A-Architecture/` |
| **03B** | Plan | **Human Gate #2 (3 UIs)** | `steps/step-03b-ui-design.md` + `impeccable-ui` | `03B-Design-System.pdf` (`--landscape`) + `QA/Step-03B-UI-Design/` |
| **04** | Build | Automated (CI Exit 0) | `steps/step-04-scaffold.md` | `04-Scaffold-and-CI.pdf` + `QA/Step-04-Scaffold/` |
| **05** | Build | Automated | `steps/step-05-core.md` | `05-Core-and-Tests.pdf` + `QA/Step-05-Core/` |
| **06** | Build | Automated | `steps/step-06-ui.md` + `impeccable-ui` | `06-UI-Build.pdf` (`--landscape`, + WebMCP/OG) + `QA/Step-06-UI-Build/` |
| **07** | Build | Automated** | `steps/step-07-prod.md` | `07-Prod-and-SEO-Wiring.pdf` (GA4, `/llms.txt`, SEO/CWV) + `QA/Step-07-Prod-Wiring/` |
| **08** | Verify | Automated | `steps/step-08-qa.md` + `impeccable-ui` | `08-QA-Visual-Gallery.pdf` (`--landscape`, `*.pages.dev`) + `QA/Step-08-Staging-QA/` |
| **09** | Verify | Automated | `steps/step-09-reels.md` + `viral-remotion-reels` | `09-Reels-Plan.pdf` (`--landscape`) + `5 MP4s in Reels/` + `QA/Step-09-Reels/` |
| **10** | Ship | **Human Gate #3 (Go-Live)** | `steps/step-10-release.md` | `10-Release.pdf` (Review Gallery+Reels -> Buy `.com` & Deploy) + `QA/Step-10-Release/` |
| **11** | Ship | Automated | `steps/step-11-post-deploy-qa.md` | `11-Post-Deploy-QA.pdf` (`--landscape`, live `.com` + Uptime) + `QA/Step-11-Post-Deploy-QA/` |
| **12** | Ship | Automated | `steps/step-12-live-ga4-gsc.md` | `12-Live-GA4-and-GSC.pdf` (GA4 Beacons, Search Console, Registry) + `QA/Step-12-Live-GA4-and-GSC/` |
| **13** | Grow | Automated | `steps/step-13-launch.md` | `13-Launch-and-Backlinks.pdf` (DR0 Directories + Native Mobile Reels) + `QA/Step-13-Launch/` |
| **14** | Grow | **Human Gate (Day 7 / 30)** | `steps/step-14-review.md` | `14-Day7-and-Day30-Review.pdf` (Day-7 Triage -> Day-30 Pull) + `QA/Step-14-Review/` |
| **15** | Scale | **Human Gate (Monetize)** | `steps/step-15-monetize.md` | `15-Monetization-Scale.pdf` (`--landscape`, Ads+CMP, Pro, 20 Reels) + `QA/Step-15-Monetization-Scale/` |

## Shared Studio Constants
- **Local Repos Root (iCloud-Safe):** `~/repos/<project-name>`.
- **Turnkey Scripts & Templates:**
  - `~/repos/skills/templates/eslint.config.js` (Lauren Tan ESLint boundary rules)
  - `node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir> [--stage=core|ui|prod]` (`<1s` mechanical, non-AI-font, anti-slop & `/llms.txt`/WebMCP verifier)
  - `~/repos/skills/scripts/prerender-routes.mjs` (pre-renders static SEO routes + `/llms.txt` + `/.well-known/agent.json` + AI-agent `robots.txt`)
  - `node ~/repos/skills/scripts/export-step-pdf.mjs <in.md> <out.pdf> "<Title>" [--landscape]`
  - `node ~/repos/skills/scripts/upload-drive-safe.mjs <mkdir|upload|upload-many|update|ls|trash> ...`
  - `node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"`
- **Analytics Standard:** **100% Google Analytics 4 (`gtag.js` ONLY)** under `ashen0246@gmail.com`.
- **Processes Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4` · **Accounts Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`.
