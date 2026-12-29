---
name: studio-pipeline
description: >-
  Unified lazy-loaded indie web product discovery, Impeccable non-AI UI build
  (with Blind OBVIOUSLY_AI_UI: NO + Figma/Notion Benchmark Veto Gate & non-AI
  Swiss typography), Agent-First Web (WebMCP + /llms.txt + /.well-known/agent.json),
  Lauren Tan ESLint/verifier gates, 2-agent browser/post-deploy QA, GA4/GSC/SEO,
  post-launch Pure-AI Remotion + ElevenLabs v5.0 Reels factory, & ad-traffic monetization pipeline (v7.8).
---

# Studio Automated Pipeline v7.8 (Unified Lazy Router)

**Context Budget & Step-Boundary Sync Rule (MANDATORY):** Before starting **every** new step (before reading `steps/step-*.md` or spawning subagents), run `~/repos/skills/scripts/sync-from-github.sh` (`<1s`) and re-read that step file fresh from disk so mid-run skill updates are always applied. NEVER load the full `Processes` Google Doc or all step files at once—read **ONLY** the single `steps/step-*.md` file for the active step (plus **`impeccable-ui/SKILL.md`** on UI steps `03B`/`06`/`08`, **`references/two-agent-browser-qa.md`** on QA steps `08`/`10`/`15`, and **`viral-remotion-reels/SKILL.md`** on `Step 13`), `.studio/drive-manifest.json`, and the immediately required prior step artifact.

**10 Non-Negotiable Studio Laws (`v7.10`):**
1. **Single Private Product Monorepo (`ashen0240/web-apps` -> `apps/<slug>/`) + Separate Standalone Literal-SEO `.com` Domains:** Every product lives in its own app directory (`~/repos/web-apps/apps/<slug>/`) inside the single private monorepo `ashen0240/web-apps` (eliminating per-repo GitHub token friction for remote cloud agents), while still shipping on its own standalone literal, SEO-keyword-rich `.com` domain and Cloudflare Pages project (`splithue.com`, `safezonecrop.com`, `cleanpagepdf.com`, `timezonebar.com`, `crispwebtools.com`), linked together via clean cross-portfolio footer links.
2. **100% Browser-Side Execution & Ad-Traffic-Only Business Model (ZERO `Pro` Paywalls):** Every app executes client-side in the user's browser on `$0/mo` static Cloudflare Pages targeting Mid (`1.5M–2M` PVs/mo) and High (`8M–15M+` PVs/mo) search + repeat traffic, monetized via display ads (`ads.txt`, Consent Mode v2 / IAB TCF 2.2, reserved zero-CLS ad containers hidden until traffic threshold) and optional non-gating contextual partner links. **ZERO `Pro` buttons, ZERO `ProModal`/`ProPreviewModal` components, ZERO pricing modals, ZERO artificial daily/page paywall gates, and ZERO paid entitlement `/functions` endpoints.** Hard-ban Google AI Overview / zero-click text converters in favor of visual/file/WASM workflows or sticky daily browser games.
3. **Lauren Tan (Grok Build) Trust-Pyramid Mandate:** Copy `~/repos/skills/templates/eslint.config.js` (zero raw `useEffect` in `src/components/**` & `src/App.tsx`, zero DOM in `src/core/**`) AND pass **`node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir>`** (`<1s` mechanical, non-AI-font, self-hosted font/CSP, anti-slop, monetization-optionality & agent-readiness check) **BEFORE** spawning any Critic subagents.
4. **Hard Blind "Not Obviously AI UI" + Figma/Notion Benchmark Gate (`OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES`):** On every UI/QA critic step (`03B`, `08`, `10`, `15`), Critic B acts as a blind senior design director comparing against **Figma UI3 & Notion in-app workspace craft** and MUST output **`OBVIOUSLY_AI_UI: NO`** and **`MATCHES_BENCHMARK_QUALITY: YES`** (banning overused AI fonts `Plus Jakarta Sans`/`Space Grotesk`/bare `Inter` and `JetBrains Mono` button costumes in favor of self-hosted Swiss/human-studio sans like `Geist`/`Switzer`/`Satoshi`/`General Sans`/`Manrope`/`Figtree` with native `tabular-nums`). **Any `OBVIOUSLY_AI_UI: YES` or `MATCHES_BENCHMARK_QUALITY: NO` automatically vetoes step progression (`<=65%`).**
5. **Agent-First Websites (`AEO` + `/llms.txt` + `/llms-full.txt` + `/.well-known/agent.json` + `WebMCP` + Bing `IndexNow`):** Every website must be effortless for search engines and AI agents to **find** (`/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, static `IndexNow` key + `scripts/ping-indexnow.mjs`, AI-welcoming `robots.txt` emitted automatically by `prerender-routes.mjs`) AND **operate** (`document.modelContext`/`navigator.modelContext` WebMCP tools + `window.__AGENT_TOOLS__` + `#agent-file-input` + `#agent-live-status` semantic state mirror + stateless URL deep-links, live-tested by Browser QA Agent A with `AGENT_USABILITY_PASS: YES`).
6. **Monetization & Architecture Optionality Copy Law (NEVER Advertise `"100% Local"` or `"100% Free"`):** Even though every tool runs client-side with zero paywalls, **NEVER promise or advertise** `"100% local"`, `"100% browser-local"`, `"100% free"`, `"free forever"`, `"always free"`, `"unlimited"`, `"0 bytes uploaded"`, `"files never leave your device"`, `"never leaves your browser"`, or `"works in Airplane Mode"` anywhere in UI copy, `<title>`/`<meta>`, `README.md`, `seo-routes.json`, `/privacy/`, `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, or Reels (enforced mechanically by `verify-repo-gates.mjs` and `audit-reel.mjs`). Use truthful, feature-scoped operational copy instead (*"Standard tools run directly in your browser tab. No account required to start."*).
7. **Canonical Brand & 100% ElevenLabs Reels Parity Law (`ReelFactory v5.0`):** Register every product's exact `canonicalBrand`, `.com` domain, and ordered `spokenWordSequence` in `~/repos/reels-factory/src/products/product-registry.json` at Step 01/13. Every Reel must use **100% real ElevenLabs** single-take VO (`ttsProvider === "elevenlabs"`, zero synthetic fallbacks), verify ordered verbal syllables via `scribe_v1` ASR, pass blind side-by-side `Video X vs. Video Y` `.mp4` grading against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4`, and keep **only final `.mp4`s** at the top level of `Reels/` (with Contact Sheets/Covers/Reports inside `Reels/Storyboards/`).
8. **Max-Autonomy & Proof-Before-Handoff Law:** Do as much of every step autonomously as possible using all available CLIs, APIs, service accounts, plugins, browser tools, and scripts. **NEVER** notify or ask the user to perform a manual action (outside an explicit creative/business approval gate) until you have **proven** you cannot do it yourself: include a concise **Proof-of-Impossibility Receipt** citing the exact CLI/API/scope check attempted and exact error or hard boundary (billing, domain purchase, CAPTCHA, 2FA/interactive login), and stage 100% of prerequisites and post-action verification so the user does the absolute minimum.
9. **Proactive Self-Automation Law:** Treat every remaining manual user step as automation debt. Whenever a pipeline step requires manual action (or recurs across products), actively check whether an API, CLI, service account, webhook, or script in `~/repos/skills/scripts/` can eliminate it. If automatable now with existing credentials, build and commit the automation; if it needs a one-time user unlock (token, OAuth scope, or service-account grant), explicitly propose that unlock alongside the handoff so future runs are zero-click.
10. **Security-by-Default Law (Enforced Mechanically by `verify-repo-gates.mjs` + Weekly Security Bot):** Every public app, internal dashboard, and Cloudflare Worker MUST enforce: (a) **Zero committed secrets** (hard-blocked by secret regex scanner), (b) **Strict security headers** in `public/_headers` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`), (c) **Fail-closed auth & least-privilege keys** on any private/internal dashboard or API (Cloudflare Zero Trust Access + Worker header/JWT verification, read-only keys for dashboards), (d) **SSRF protection** on any Worker proxy endpoint fetching user-supplied URLs (blocking `localhost`, RFC1918 private IPs, and cloud metadata `169.254.169.254`), and (e) **Zero PII / zero secret leakage** in telemetry or error responses.

---

## Blind Adversarial Dual-Critic Gate & `QA/Step-XX/Turn-N` Bot Audit Trail

Every non-machine step (all steps except deterministic machine gates `Step 04`, `Step 06`, and `Step 09` post-cutover check, plus `Step 13` which runs `viral-remotion-reels`'s `>=90/100` 10-dimension multimodal `.mp4` double-critic gate) spawns **two fresh, isolated critic subagents** (plus **2 parallel Browser QA subagents** on `Steps 08`, `10`, and `15`):
1. **Critic A — Structured Rubric & Agent-Readiness Auditor:** Grades every required section, automated gate log, `AGENT_USABILITY_PASS`, or visual frame -> outputs **Confidence Score (0–100%)** + itemized defects.
2. **Critic B — Freeform Devil's Advocate & Blind "Human-or-AI" Turing Veto Judge:** Attacks from raw customer / design-director / mobile-user instinct -> outputs **`OBVIOUSLY_AI_UI: YES | NO`** + **`MATCHES_BENCHMARK_QUALITY: YES | NO`** (on UI steps `03B`, `08`, `10`, `15`) + **Confidence Score (0–100%)**.
- **BLIND ADVERSARIAL PROMPT CONTRACT (ANTI-RUBBER-STAMP RULE):**
  - **NEVER** tell Critic A or Critic B the required passing score (`80%` / `85%`).
  - Every Critic prompt MUST begin: *"You are an independent adversarial auditor inspecting an unverified draft. Assume at least 3 concrete flaws exist. Identify every real defect, UX friction, missing edge case, agent-usability gap, security/policy gap, or AI-slop tell before assigning a strict, honest 0–100 score."*
- **Progression Threshold (Enforced by Router Only):**
  - **`>=85%` from BOTH critics** on **`00`, `01`**;
  - **`>=85%` from BOTH critics + `OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES`** on **`03B` (ALL 3 options)**, and **+ `AGENT_USABILITY_PASS: YES`** on **`08`, `10`, `15`**;
  - **`>=90/100` (`minDimension >= 8/10`) from BOTH multimodal `.mp4` critics** on **`13` (ALL 4–5 MP4s)**;
  - **`>=80%` from BOTH critics** on **`02`, `03A`, `05`, `07`, `11`, `12`, `14`**;
  - **Deterministic Machine Exit `0`** on **`04`, `06` (`--stage=ui` + local WebMCP smoke), and `09` (DNS/HTTPS/env cutover check, verified visually right after in `Step 10`)**.
- **Mandatory `QA/` Google Drive Bot Folder & Milestone `00-Executive-Summary.pdf` Rule:** Upload verbatim per-turn PDFs sequentially via **`node ~/repos/skills/scripts/upload-drive-safe.mjs`** (`upload-many` supported) inside `QA/<Step-Folder>/` (**NEVER overwrite Turn 1 when uploading Turn 2**). Only generate/refresh `00-Executive-Summary.pdf` at **Human Gate milestones (`Steps 01`, `09`, `14`, `15`)** to avoid redundant mid-build PDF/Drive churn.

---

## Step Router (17 Cohesive Steps — Zero Post-QA HTML Edits, Reels in Grow Phase After `.com` Is Live)

| Step | Phase | Gate Mode | Read ONLY This File (+ Companion Skill) | Main Drive PDF + `QA/<Step>/` Bot Folder |
| :---: | :--- | :--- | :--- | :--- |
| **00*** | Discover | **Human Gate (Optional)** | `steps/step-00-discovery.md` | `00A-Discovery.pdf` + `QA/Step-00-Discovery/` |
| **01** | Plan | **Human Gate #1 (60s)** | `steps/step-01-brief.md` | `01-Brief.pdf` + `00-Executive-Summary.pdf` + `QA/Step-01-Brief/` |
| **02** | Plan | Automated | `steps/step-02-spec.md` | `02-Spec-and-MVP.pdf` + `QA/Step-02-Spec/` |
| **03A** | Plan | Automated | `steps/step-03-design.md` | `03A-Architecture.pdf` + `QA/Step-03A-Architecture/` |
| **03B** | Plan | **Human Gate #2 (3 UIs)** | `steps/step-03b-ui-design.md` + `impeccable-ui` | `03B-Design-System.pdf` (`--landscape`) + `QA/Step-03B-UI-Design/` |
| **04** | Build | Automated (CI Exit 0) | `steps/step-04-scaffold.md` | `04-Scaffold-and-CI.pdf` + `QA/Step-04-Scaffold/` |
| **05** | Build | Automated | `steps/step-05-core.md` | `05-Core-and-Tests.pdf` + `QA/Step-05-Core/` |
| **06** | Build | Automated (UI Machine Gate) | `steps/step-06-ui.md` + `impeccable-ui` | `06-UI-Build.pdf` (`--landscape`, + WebMCP/OG) + `QA/Step-06-UI-Build/` |
| **07** | Build | Automated | `steps/step-07-prod.md` | `07-Prod-and-SEO-Wiring.pdf` (GA4, `/llms.txt`, SEO/CWV) + `QA/Step-07-Prod-Wiring/` |
| **08** | Verify | Automated (4-Agent QA) | `steps/step-08-qa.md` + `impeccable-ui` | `08-QA-Visual-Gallery.pdf` (`--landscape`, `*.pages.dev`) + `QA/Step-08-Staging-QA/` |
| **09** | Ship | **Human Gate #3 (Go-Live)** | `steps/step-09-release.md` | `09-Release.pdf` + `00-Executive-Summary.pdf` + `QA/Step-09-Release/` |
| **10** | Ship | Automated (4-Agent QA) | `steps/step-10-post-deploy-qa.md` | `10-Post-Deploy-QA.pdf` (`--landscape`, live `.com` + Uptime) + `QA/Step-10-Post-Deploy-QA/` |
| **11** | Ship | Automated | `steps/step-11-live-ga4-gsc.md` | `11-Live-GA4-and-GSC.pdf` (GA4 Beacons, Search Console, Registry) + `QA/Step-11-Live-GA4-and-GSC/` |
| **12** | Grow | Automated | `steps/step-12-launch.md` | `12-Launch-and-Backlinks.pdf` (UTMs, DR0 Directories, Communities) + `QA/Step-12-Launch/` |
| **13** | Grow | **Human Gate #4 (Storyboards)** | `steps/step-13-reels.md` + `viral-remotion-reels` | `13-Reels-Plan.pdf` (`--landscape`) + `5 MP4s in Reels/` + `QA/Step-13-Reels/` |
| **14** | Grow | **Human Gate (Day 7 / 30)** | `steps/step-14-review.md` | `14-Day7-and-Day30-Review.pdf` + `00-Executive-Summary.pdf` + `QA/Step-14-Review/` |
| **15** | Scale | **Human Gate (Monetize)** | `steps/step-15-monetize.md` | `15-Monetization-Scale.pdf` (`--landscape`) + `00-Executive-Summary.pdf` + `QA/Step-15-Monetization-Scale/` |
| **Fleet** | Maintain | Automated (Delta Only) | `steps/fleet-patch.md` | *(No PDF/Drive churn — surgical delta across failing/target apps only)* |

## Shared Studio Constants
- **Unified Product Monorepo (Default for ALL Web Products):** **`ashen0240/web-apps`** (`~/repos/web-apps/apps/<slug>/` · `https://github.com/ashen0240/web-apps.git`) — one private repo housing all apps (`apps/cleanpagepdf/`, `apps/splithue/`, `apps/crispwebtools/`, `apps/safezonecrop/`, `apps/timezonebar/`). Each app deploys `apps/<slug>/dist` independently to its own Cloudflare Pages project (`<slug>.pages.dev`) and standalone `.com` domain. Always `git pull --rebase origin main` before pushing so parallel agents never conflict.
- **Skills Hub (`ashen0240/skills`):** `~/repos/skills` (public studio skills, verifier scripts, and ReelFactory v5.0).
- **Cloudflare Pages Direct Upload:** Deploy `apps/<slug>/dist` via `pack-pages-deploy.mjs`. If `GET /client/v4/accounts` returns `[]` under a `Pages:Edit` + `DNS:Edit` token, resolve Account ID via `GET /client/v4/zones` (`result[0].account.id`) or `CLOUDFLARE_ACCOUNT_ID`.
- **Turnkey Scripts & Templates:**
  - `~/repos/skills/templates/eslint.config.js` (Lauren Tan ESLint boundary rules)
  - `node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir> [--stage=core|ui|prod]` (`<1s` mechanical, non-AI-font, self-hosted font/CSP, anti-slop & `/llms.txt`/WebMCP verifier)
  - `node ~/repos/skills/scripts/fleet-audit.mjs [webAppsDir] [--stage=core|ui|prod] [--only=slug1,slug2] [--json]` (runs `verify-repo-gates.mjs` across all apps in `web-apps/apps/*` and reports only drift/failures)
  - `~/repos/skills/scripts/prerender-routes.mjs` (pre-renders static SEO routes + `hreflang` + `#seo-editorial` Why/Table/FAQs + `/llms.txt` + `/llms-full.txt` + `/.well-known/agent.json` + `IndexNow` key + Bing/AI `robots.txt`)
  - `node ~/repos/skills/scripts/ping-indexnow.mjs <repoDir>` (pushes all Hub/spoke URLs to Bing, DuckDuckGo, Yahoo, Ecosia, Copilot & Yandex via IndexNow)
  - `node ~/repos/skills/scripts/setup-seo-dns.mjs <appDir> [--gsc-token "..."]` (upserts Cloudflare `google-site-verification` TXT, verifies live SEO endpoints, and pushes IndexNow)
  - `node ~/repos/skills/scripts/sync-seo-google.mjs <appDir>` (zero-click Service Account sync: GSC verification + sitemap submit + URL inspection + GA4 15 dims, 3 metrics & Key Event + Observability Hub Sheets upsert + `apps/web-studio-operations/src/config/products.json` auto-registration)
  - `node ~/repos/skills/scripts/check-seo-health.mjs <appDir|--all>` (audits live SEO endpoints, Cloudflare GSC TXT, and non-blank Studio Observability Hub `Sites` wiring)
  - `node ~/repos/skills/scripts/export-step-pdf.mjs <in.md> <out.pdf> "<Title>" [--landscape]`
  - `node ~/repos/skills/scripts/upload-drive-safe.mjs <mkdir|upload|upload-many|update|ls|trash> ...`
  - `node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"`
- **Analytics & Observability Standard (`v7.10`):** **100% Google Analytics 4 (`gtag.js` ONLY)** under `ashen0246@gmail.com`, standardized via `~/repos/skills/scripts/templates/studioTelemetry.ts` and `references/observability-standard.md` (10 canonical zero-PII events + 15 GA4 Custom Dimensions + 3 Custom Metrics + live 4-tab `Web Studio Operations` dashboard at `https://web-studio-operations.pages.dev`; enforced by `verify-repo-gates.mjs --stage=prod`).
- **Processes Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4` · **Accounts Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`.
