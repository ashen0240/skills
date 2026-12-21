# Step 11: Create Reels — Anti-AI-Slop Video Factory (Categories x Styles Matrix)

## Context to Load
- ONLY `Processes` tab `t.2st8pvb9doe2` (Reels Factory & Design Guide) + live `.com` product URL + key product screenshots/recordings.
- Local Factory Repo: `~/Desktop/repos/reels-factory` (Remotion + ElevenLabs `eleven_multilingual_v2`).
- **HARD RULE:** Render ALL Reels locally ONLY — **NEVER upload to Google Drive without explicit human approval.**

## Anti-AI-Slop Guardrails (MANDATORY — Every Single Reel)
Viewers instantly scroll past generic "AI slop." Every Reel MUST obey these rules:
1. **Real Product UI Only:** ZERO stock video of people laughing at laptops, ZERO generic floating 3D shapes, ZERO corporate templates. Show the **actual live app UI, real files, and real transformations**.
2. **Human Speech, Not ChatGPT-Speak:** Ban words like *"leverage, seamless, revolutionary, empower, unlock, game-changer."* Write like you're talking to a friend on Slack — short, punchy, specific.
3. **Natural Voice & Zero Overlap:**
   - Best: **Founder's real voice** recorded on iPhone/mic (imperfections = instant trust).
   - Automated default: ElevenLabs `eleven_multilingual_v2` **Brian** (`nPczCjzI2devNBz1zQrb`) generated at **`speed: 1.0`** with `previous_text`/`next_text` continuity; control final pacing in **Remotion only (`1.1x–1.2x`)** so audio never double-speeds or overlaps.
4. **0–3s Visual Motion Hook + Safe Zones:**
   - Never start with a logo or *"Hey guys..."* — open mid-action in the first 0.5 seconds (live split wipe, visual clash shock, fast cursor action, or contrarian call-out).
   - Fixed-slot word-by-word captions in the TikTok/Reels sweet spot (**`bottom >= 440px`**, zero sideways layout jump).
   - Top-layer transitions (`zIndex: 45+`), 2D transforms only (no 3D z-fighting).
5. **Optimize for Saves & Shares + Social SEO:** Put the exact searchable problem phrase in on-screen text and caption (TikTok/IG act as search engines).

---

## The 20-Reel Matrix (5 Categories x 4 Distinct Styles)

For every new product, **generate 3 to 5 distinct starter styles** (picking from different categories below) so the human can compare and pick the winning format before scaling to all 20 variations:

### Category 1: Visual Shock & Before/After Reveals *(Best for Cold Virality & Shares)*
1. **Split-Screen Wipe Reveal:** Live scanner beam wiping across a real UI/photo/slide to expose a hidden flaw instantly.
2. **Side-by-Side "What You See vs. What They See":** Split top/bottom comparison with dramatic reveal + 1-click fix.
3. **The 3-Second Instant Transformation:** Broken messy input -> 1 click in our tool -> clean finished output in under 15s.
4. **Hidden Failure Zoom-In:** Zoom tightly onto one specific broken detail (a clashing button, unreadable chart, ugly file) before zooming out to show the fix.

### Category 2: Over-the-Shoulder Real UI Demos ("The Anti-Demo") *(Best for Saves & Clicks)*
5. **3-Click Speedrun:** Fast real-browser cursor demo — *"Stop doing [tedious task] in 20 minutes. Watch this in 3 clicks."*
6. **Live Famous-Site / Public-File Teardown:** Run a famous website, viral chart, or public PDF through the tool live and react to what breaks.
7. **"Free Alternative to [Expensive/2008 Tool]":** Direct side-by-side showing the clunky legacy/paid tool vs. our clean free `.com` tool.
8. **Hidden Shortcut / Power Trick:** Show one clever workflow (e.g., `⌘V` paste screenshot -> instant result) that feels like a cheat code.

### Category 3: Pain-Point Call-Outs & Relatable Workflow Trauma *(Best for Comments & Shares)*
9. **The Direct Call-Out Hook:** *"If you still [do painful manual task], stop scrolling."* -> immediate real-UI fix.
10. **The Stat-Shock Opener:** Open with a jarring true number (*"1 in 12 men in your pitch meeting literally can't read this chart"*) + live visual proof.
11. **Client / Boss Nightmare Scenario:** Text-message / Slack-notification overlay (*"Hey, can you fix this before 9am?"*) -> solved in 5 seconds inside the app.
12. **Contrarian Hot Take:** *"Unpopular opinion: [standard practice] is quietly breaking your [site/deck/file]."* -> visual receipt.

### Category 4: Interactive Challenge & Community Hooks *(Best for Rewatches & Comments)*
13. **"Can You Spot the Problem?" Quiz:** 3-second countdown on a real screen/chart before revealing the hidden issue with our tool.
14. **Live Grade / Score Audit:** Put 3 recognizable examples on screen and give each a fast `Pass / Fail` grade using the live app.
15. **Myth-Busting Demo:** *"Everyone thinks [common color/design/file myth] works — watch what actually happens."*
16. **"Test Yours Free" Direct Challenge:** Show typing `yoursite.com` / dropping a file directly into the live app -> *"Try yours free, link in bio."*

### Category 5: Founder / Build-in-Public & Receipts *(Best for Trust & Brand Loyalty)*
17. **Raw Founder Voiceover Demo:** Unpolished screen capture + authentic casual narration explaining why you built this free tool.
18. **"I Built a Free Tool Because [Competitor] Looked Like 2008":** Quick side-by-side of the ugly incumbent vs. your sleek build.
19. **Real User Feedback -> Live Fix Story:** *"Someone told me the mobile slider was hard to hit — so I fixed it in 10 minutes."*
20. **Milestone / Traffic Receipt:** Show a real GA4 / Cloudflare traffic spike or user win + quick 5-second demo of the tool behind it.

---

## Automated Gate (Objective Pass/Fail)
- **3 to 5 distinct starter styles** rendered locally in `~/Desktop/repos/reels-factory/out/<product>/` (from at least 3 different categories above).
- Verified MP4 output: clean 1080×1920 @ 30fps, zero audio overlap, captions in `bottom >= 440px` safe zone, exact `.com` URL CTA.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Reels Design Rubric):** Audits 0–3s hook motion, caption safe zone, audio sync/pacing (1.1–1.2x), real-UI ratio, and CTA clarity -> `Confidence: X%`.
- **Critic B (Freeform Scroller — Anti-AI-Slop Critic):** *"Would I stop scrolling on TikTok/IG in 1.5 seconds, or does this scream 'faceless AI slop'? Would I save or share this?"* -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=85%**.

## Human Gate (REQUIRED — 2 min)
Watch the **3–5 rendered starter Reels** locally, pick your favorites, and give explicit approval before uploading to `Google Drive > work > Reels > <Product>` for native phone posting.
