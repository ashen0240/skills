# Step 12: Day-1 Community Launch, Directory Seeding & DR-0 Seed Backlinks

## Context to Load
- ONLY Step 01's Competitor/Audience channels + live `https://<domain>.com` + Step 09C's GA4 UTM attribution tags + `.studio/drive-manifest.json`.
- **Why Separate From Step 13 (`Day-30 Review`):** A brand-new `.com` launches at **Domain Rating `0` (`DR 0`)**. Step 12 executes **immediately on Launch Day (Day 1–3)** to earn seed backlinks, search indexing velocity, and initial referral traffic—leaving `Step 13` strictly for real 30-day accumulated GA4 & Search Console data.

## Actions
1. **UTM Attribution Links (GA4-Clean Channel Tracking):**
   - Generate clean, copy-ready UTM links matching Step 09C's GA4 Acquisition taxonomy (`?utm_source=reddit&utm_medium=social&utm_campaign=launch`, `utm_source=hn`, `utm_source=producthunt`, `utm_source=tiktok_bio`, `utm_source=alternativeto`).
2. **High-Authority Directory & Seed Backlink Packet (Lifting `DR 0 -> DR 15+`):**
   - Prepare complete, submission-ready directory listings (exact tagline, `160`-char summary, `500`-char feature description, category tags, competitor tags like *"Free alternative to `<Incumbent>`"*, and `1200×630` `og-image.png` / Desktop screenshot paths) for **5–8 high-DR relevant directories**:
     - **AlternativeTo** (tag against Step 01's `>=3` paid/2008 rivals — highest-converting evergreen utility referrer), **Product Hunt**, **Hacker News (`Show HN`)**, **BetaList / Uneed / TinyLaunch**, and **2–3 niche-specific curated directories / GitHub Awesome lists**.
   - Execute any automated/CLI/IndexNow pings directly; queue human-login submissions as 1-click copy-paste cards.
3. **Anti-Ban, Value-First Community Launch Copy (Day 1–3):**
   - Draft authentic, non-promotional posts tailored to **2–3 exact subreddits / X / niche forums** where Step 01 proved users complain about the problem (lead with the solved pain, technical craft, or *"free zero-signup browser tool"* — zero ChatGPT hype or spammy marketing emojis that trigger mod bans).
4. **Short-Form Social Publishing Checklist (Cross-Posting Approved Step 11 Reels):**
   - Package platform-native titles, Social SEO keyword captions, pinned comment hooks, and bio link instructions for cross-posting your human-approved Step 11 Reels across **TikTok, Instagram Reels, and YouTube Shorts**.

## Mandatory Step PDF & `QA/Step-12-Launch/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-12-Launch` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Render `12-Launch-and-Backlinks.pdf` (UTM link table, 5–8 ready-to-submit high-DR directory packets, anti-ban community posts, Reels cross-posting Social SEO sheet), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- All UTM URLs resolve `200 OK` on live `https://<domain>.com` without breaking client routing or URL-state parsers (`?z=...`).
- `5–8` high-DR directory packets + `2–3` community launch posts + Reels Social SEO captions complete; `gdrive readonly ls <productFolderId>` confirms `12-Launch-and-Backlinks.pdf` and `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (DR-0 Backlink, UTM & Attribution Rubric):** Audits UTM hygiene, AlternativeTo competitor mapping, URL routing compatibility with `?utm_*`, and directory completeness -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Harsh Reddit Moderator / HN Reader):** Attacks anything that reads like an AI ad, self-promo spam, or generic launch fluff -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**.

## Human Gate
**NONE — 100% Automated** (use `12-Launch-and-Backlinks.pdf` to paste your 1-click directory & community posts).
