# Step 12: Day-1 Community Launch & High-DR Directory Backlinks

## Context to Load
- ONLY Step 01's Competitor/Audience channels + live `https://<domain>.com` + Step 11's GA4 UTM tags + `.studio/drive-manifest.json`.
- **Purpose:** Enter the **Grow, Triage & Monetize** phase by lifting the brand-new `DR 0` `.com` toward `DR 15+` with evergreen utility directories and seeding authentic Day-1 community traffic (while `Step 13` renders and packages the short-form Reels engine next).

## Actions
1. **Day-1 Long-Tail Workflow Spokes (Zero-Competition Capture):**
   - Alongside core head-term pages, ship **5–8 workflow-intent long-tail spokes** in `seo-routes.json` (e.g. `<tool-ecosystem>-<task>-checker`, `<legacy-incumbent>-alternative`) with answer-first descriptions, `Why` bullets, comparison/spec tables, deep FAQs, static `#root <h1>` fallback, and clean client routing so the brand-new `DR 0` domain wins immediate long-tail Google, Bing, and AI-search citations before head terms mature.
2. **GA4-Clean UTM Attribution Links:**
   - Generate verified `200 OK` UTM URLs (`?utm_source=alternativeto`, `utm_source=reddit`, `utm_source=hn`, `utm_source=producthunt`, `utm_source=tiktok_bio`, `utm_source=ig_bio`, `utm_source=yt_shorts`) tested against client routing and `?z=` URL-state parsers.
3. **Priority-Gated, Anti-Spam 3-Lane Launch & Backlink Workflow (`scripts/data/launch-directories.json` v2):**
   - **Hard Privacy Rule:** NEVER publish or submit under personal handles (`ashen0240`) or personal email (`ashen0246@gmail.com`). Use strictly brand-only identities (`CrispWebTools`, `<ProductName>`, `hello@<domain>` for public contact, `dev@crispwebtools.com` for private directory logins, or `$CRISPWEBTOOLS_GH_TOKEN` for brand-only GitHub PRs).
   - **Human-Sounding, Zero-Bot-Tone PRs & Submissions (Hard Rule):** Every GitHub PR, directory description, and community post MUST read like a concise, matter-of-fact human developer wrote it — zero AI-buzzword fluff, zero marketing hype, zero em-dash spam, zero bulleted sales pitches. Keep PR bodies to 2–3 plain sentences explaining what the tool does, where it was placed, and offering to adjust wording if preferred.
   - **Step 12.0 — Set App Priority & Check Aggregate Anti-Spam Guard FIRST (Mandatory):**
     - Assign `"priority": "high" | "medium" | "low"` in `apps/<slug>/submissions.json` (and `"isStudioHub": true` only for `crispwebtools`) based on Step 00b/01 commercial & organic potential:
       - **`high` (flagship apps):** Eligible for ALL active directories including human-moderated launches & 1-at-a-time FIFO queues (`Product Hunt`, `Show HN`, `AlternativeTo`, `Indie Hackers`, `Peerlist`, `SaaSHub`, `TinyLaunch`, `Uneed`).
       - **`medium` (solid utilities):** Eligible for free indie/dofollow boards (`PeerPush`, `What Launched Today`, `Product Watch`, `Better Launch`, `TOOOLS.design`, `DevHunt`, `OpenHunts`, `PitchWall`, `Startup Buffer`, `10015`) + Lane A + Lane C niche directories.
       - **`low` (quick/narrow utilities):** ONLY Lane A automated Tier-0 + Lane C niche directories. NEVER spend 1-at-a-time or human-moderated slots on low-priority apps.
     - Run the studio-wide anti-spam & priority router before submitting anywhere:
       `node ~/repos/skills/scripts/submissions-matrix.mjs --for-app=<slug>`
     - Respect aggregate studio limits (`<=15` directory submissions/24h, `<=45`/7d across ALL apps, `<=1` human-moderated community launch per 14d, plus per-directory `cooldownDays` and `maxPending` FIFO queues). If `THROTTLED` or `QUEUE_FULL`/`COOLDOWN`, do NOT force-submit — log and wait for the cooldown window.
   - **Lane A — Launch-Day Auto-Run (All Priorities: `low`, `medium`, `high`):**
     - `node ~/repos/skills/scripts/launch-submit.mjs apps/<slug>`
       (IndexNow, Bing `SubmitUrlBatch`, Wayback Machine archival, and brand-only GitHub hub when `$CRISPWEBTOOLS_GH_TOKEN` is set; plus verified free Tier-0 open forms: `Startup Collections`, `Launchpedia`, `llmshub.de`, `llms.txt Hub`).
   - **Lane B — Priority-Gated Core Free Directories (`medium` & `high` only, Site-First):**
     - Only target `status: "active"` directories in `scripts/data/launch-directories.json` (skip `paid_only`, `b2b_enterprise`, `badge_required`, `turnstile_waitlist` unless explicitly requested).
     - Prefer **site-first** batching via browser agent (1 login per site, letting sites auto-fetch favicons/OG images when supported, running 1 site at a time when local uploads are required) or the persistent-profile local runner:
       `node ~/repos/skills/scripts/launch-submit-local.mjs apps/<slug> [--priority=high|medium|low]`
     - Studio-level profiles (`studioOnly: true`: `Startup Ranking`, `Crunchbase`, `F6S`, `Trustpilot`) are submitted **once** for `CrispWebTools`, never per app.
   - **Lane C — Per-App Niche Directory & Awesome-List Discovery (All Priorities, 3–8 high-intent targets):**
     - Before closing Step 12, discover **3–8 niche-specific directories, curated lists, or GitHub `awesome-*` repos** tailored to this app's category and Step 01 competitors:
       - Queries: `"submit a tool" <niche>`, `"suggest a tool" <niche>`, `site:github.com "awesome-<niche>"`, `"<competitor> alternatives"`.
       - Examples: Design/A11y (`TOOOLS.design`, `awesome-accessibility`, `awesome-design-tools`), PDF/Privacy (`awesome-pdf`, `awesome-privacy`), Video/Creators (`TOOOLS.design`, creator tool lists), Remote/Productivity (`awesome-remote-job`).
     - Log every niche submission (URL, PR number, status) into `apps/<slug>/submissions.json` so `submissions-matrix.mjs` tracks both core and niche backlinks in one place.
   - **Sync Dashboard Snapshot:** After logging submissions, refresh the studio matrix snapshot and push `apps/*/submissions.json` to `ashen0240/web-apps`:
     `node ~/repos/skills/scripts/submissions-matrix.mjs --write-json=~/repos/web-apps/apps/web-studio-operations/public/submissions-matrix.json`
4. **Anti-Ban, Value-First Community Launch Posts (Day 1–3):**
   - Draft non-promotional, craft-first posts for **2–3 exact subreddits / X / niche forums** where Step 01 proved real user complaints exist (zero ChatGPT hype or spammy emojis).
5. **Optional Backlink Multiplier — Reproducible Benchmark Study (Flagship Hubs Only, No Generic Blogging):**
   - Never run a generic informational blog (AI Overviews absorb `"what is / how to"` queries and `DR 0` blogs earn zero links). Instead, for flagship hubs with a deterministic `src/core/` engine, optionally publish **1 original, reproducible mini-study** on the product's own domain (never a mixed `crispwebtools.com` blog) by running the actual engine on **20–50 real public examples/datasets** (e.g., auditing 30 open-source UI/chart palettes with SplitHue's engine) — **zero fabricated stats** — with a clean findings table linking straight into the live tool, then share on Show HN, niche subreddits, and newsletters to earn real referring domains.

## Mandatory Step PDF & Blind Adversarial `QA/Step-12-Launch/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-12-Launch/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `12-Launch-and-Backlinks.pdf` and upload to `<productFolderId>`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- `5–8` workflow-intent long-tail spokes live in `sitemap.xml` and passing `check-seo-health.mjs`; all UTM links resolve `200 OK` on live `https://<domain>.com` without breaking URL state; `5–8` directory packets + `2–3` community posts complete; `upload-drive-safe.mjs ls` confirms PDFs; both blind critics `>=80%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to **`Step 13` (Pure-AI Reels Factory & Publishing)**!
