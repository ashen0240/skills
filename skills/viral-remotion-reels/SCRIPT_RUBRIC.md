# ReelFactory v5.3 Calibrated Pre-Render Script & Voice Rubric (`SCRIPT_RUBRIC.md` · `100-Point` · `10 Dimensions`)

Every script (`*-script.json`) and synthesized `eleven_v3` single-take voiceover (`*-full-vo.mp3`) MUST pass **two independent `Gemini Neon (Medium)` Rating Critics (`Script Critic A` and `Script Critic B`) at `>= 90.0 / 100` (`min(S1..S10) >= 8.0`)** BEFORE `Phase 0.5` Human Storyboard Review or `Phase 1` Remotion world rendering can proceed.

---

## 1. Calibrated Gold-Standard Viral Anchor Scripts (`94–97 / 100` Reference Bar)

Never grade in a vacuum. Compare every candidate script word-for-word and rhythm-for-rhythm against these verified pure-AI viral anchors:

### Anchor A — `@reelfactory.dev` `RF-Library-overbooking-bouncy.mp4` (`SOFT_SELL` · `96/100` · `42` words)
> *"Airlines sell more seats than the plane has. On a 180-seat flight, about ten people never show. So they sell 190, and the plane still leaves full. When everyone does show, they pay someone to wait. That's why the gate asks for volunteers."*
- **Why it hits `96/100`:** Counter-intuitive 8-word everyday paradox (zero scolding `"Stop/Don't/Never"` ad formula), 5th-grade spoken sentences (`6–10` words each), zero participial chains, mid-script twist (*"When everyone does show..."*), and an unforgettable `"Aha! That's why!"` human close with **zero spoken product pitch**.

### Anchor B — `@reelfactory.dev` `RF-Library-passwords-tech.mp4` (`SOFT_SELL` · `97/100` · `59` words)
> *"The website you log into has no idea what your password is. It only keeps a scrambled version, called a hash. When you type your password, it scrambles that too and compares the two. That's why a real site can reset your password, not tell you the old one. If one emails your actual password back to you, leave."*
- **Why it hits `97/100`:** Mind-bending personal secret in sentence 1, crystal-clear visualizable steps, and a 1-word mic-drop punchline (*"leave."*) that triggers instant friend DMs.

### Anchor C — `@reelfactory.dev` `RF-Library-made-twice-navy.mp4` (`MEDIUM_SELL` · `95/100` · `47` words)
> *"I made the same reel twice. Once with our full repo, over two thousand files. Once with three prompts and a free skill. Same script, same voice, same model. And they came out almost identical. So what wasn't? The style was. That's the part worth fixing first."*
- **Why it hits `95/100`:** Short punchy spoken cadence (`3–9` words per beat), open-loop mid-reel question (*"So what wasn't?"*), zero corporate marketing adjectives.

### Anchor D — `@app.engineering` `DegBX3qB-FP` (`4.57M` Views, `334k` Likes)
> *"When you play online games, you're never quite seeing what's happening right now. You're seeing the past. So how do online games still feel instant? Imagine you're playing Fortnite. You sprint behind a wall, safe. Then, a split second later, you get eliminated anyway. How did they hit you through a wall? Here's what's happening..."*
- **Why it went `4.57M` viral:** Puts the viewer inside a visceral 2-second lived moment (*"You sprint behind a wall, safe... you get eliminated anyway"*) and asks the exact question in the viewer's head (*"How did they hit you through a wall?"*).

---

## 2. Mandatory Multimodal Audit Protocol & Hard Score Caps

1. **BOTH `Gemini Neon (Medium)` critics MUST call `read_file` on the synthesized `<slug>-full-vo.mp3`** (listening to real vocal delivery, word naturalness, inflection, and breath pacing) alongside reading `<slug>-script.json`, `<slug>-audio-manifest.json`, and the sibling batch scripts.
2. **HARD SCORE CAPS ARE MANDATORY:** Whenever any flaw under **`HARD CAP <= 6.0`** (or **`0.0` VETO**) occurs, you **MUST** cap that dimension at `<= 6.0` (or `0.0`), set the corresponding boolean veto flag (`feelsLikeAd`, `hasAiCopywriterSyntax`, or `tierContractFollowed: false`), and provide a concrete `suggestedRewrite`!

---

## 3. The 10 Script & Voice Dimensions (`0.0–10.0` Each · `100` Total)

### `S1` — First-2-Second Curiosity Gap & Thumb-Stop Intrigue (`0–10`)
- **`9.0–10.0`:** Lands in `4–10` everyday words (`< 2.4s`) with an **irresistible open curiosity loop** and **ZERO mention of the product name or website being sold (even in `HARD_SELL` or `MEDIUM_SELL`!)**: a counter-intuitive paradox (*"Almost half the screen you're looking at is fake."*), a funny/painful specific micro-confession (*"I paid \$200 for an ad nobody could tap."*), a live 2-second viewer game (*"One button saves. One deletes everything. Pick."*), or a relatable *"wait, why DOES that happen?"* mystery.
- **HARD CAP `<= 6.0`:**
  - Mentions the product name, website/domain, or `"I built"` pitch inside the opening Hook (`clips[0]`) — banned across ALL tiers (`SOFT_SELL`, `MEDIUM_SELL`, `HARD_SELL`).
  - Formulaic scolding copywriter commands (*"Stop trusting..."*, *"Don't export..."*, *"Never trust..."*) that preach at the viewer like an ad instead of opening a mystery, bet, or story.
  - Giving away the whole lesson in sentence 1 so there is no open question left to watch for.
  - Dry tutorial/explainer preambles (*"Every vertical video gets..."*, *"When cross-posting vertical video..."*).

### `S2` — `"Not-An-Ad"` Entertainment-First Smell Test (`0–10`)
- **`9.0–10.0`:** For `SOFT_SELL` (`100%` of runtime) and `MEDIUM_SELL` (`first 85–90%` of runtime), a cynical viewer who hates ads would **genuinely watch for entertainment, curiosity, or fun** — zero hint that a SaaS tool is about to be pitched. Even for `HARD_SELL`, the product speedrun feels like watching a satisfying magic trick rather than an infomercial.
- **HARD CAP `<= 6.0` (and set `feelsLikeAd = true`):**
  - Sounds like a B2B case study, landing-page hero, or infomercial (*"more than doubled the clicks"*, *"keeps all six tiles clean"*, *"fixes every crop in 5 seconds"*, *"saves hours of manual work"*).
  - Preachy "problem -> agitate -> solution" ad cadence where the viewer smells a sales pitch by second 4.

### `S3` — Spoken Human Ear-Test & Zero AI/Copywriter Syntax (`0–10`)
- **`9.0–10.0`:** Reads aloud at a 4th–6th grade conversational level like a sharp friend talking across a table: crisp `3–11` word spoken beats, varied sentence lengths (mixing a 10-word setup with a 4-word punch), natural contractions, active everyday verbs (*"ate"*, *"sliced"*, *"hid"*, *"melted"*).
- **HARD CAP `<= 6.0` (and set `hasAiCopywriterSyntax = true`):**
  - **AI participial / subordinate chains:** sentences glued together with `", while the..."`, `", turning every X into Y, until Z..."`, `", leaving one X that..."`, `", meaning nobody..."`, or `"It's not X, it's Y"`. Real humans do NOT speak in trailing participial clauses!
  - Corporate/AI buzzwords (*"unlock"*, *"elevate"*, *"seamlessly"*, *"effortlessly"*, *"streamline"*, *"game-changer"*, *"workflow"*, *"interface"*).
  - Abstract noun stacks (*"checkout or settings tap"*, *"shared center guide"*, *"three-platform export pipeline"*).

### `S4` — Mid-Reel Open-Loop Twist / Re-Hook (`Second 6–11` Retention Spike) (`0–10`)
- **`9.0–10.0`:** Right around the middle of the script (`Clip 2 -> Clip 3`, `~6–11s`), introduces a **pivot question, sudden escalation, or twist** (*"So why did zero people tap it?"*, *"Then I tapped my profile tab."*, *"Now look through colorblind eyes."*, *"Watch what lights up in red."*) that re-ignites curiosity halfway through.
- **HARD CAP `<= 6.0`:**
  - Flat linear grocery list (`Fact A. Also Fact B. Also Fact C. Use tool.`) with zero mid-script turn, question, or escalation beat.

### `S5` — Picture-Per-Beat Visual Show-ability (`0–10`)
- **`9.0–10.0`:** Every single `3–11` word clause maps `1:1` to an unmistakable physical motion on the Remotion stage (`0–3` big words, chunky vector action: buttons sliding over a CTA, square grid guillotining a title, two buttons melting into identical olive, cursor dragging one lime box).
- **HARD CAP `<= 6.0`:**
  - Abstract statements (*"optimizing engagement across channels"*, *"ensuring accessible contrast compliance"*) that cannot be drawn literally without walls of text.

### `S6` — Payoff Snap, `"Aha!"` Click & Friend-Share / Self-Check Reflex (`0–10`)
- **`9.0–10.0`:** Lands a sharp, memorable `"Aha!"` realization or visceral mic-drop line (*"Only that tiny postcard in the middle ever survives."* / *"One wrong guess wipes the whole project."*) that makes viewers immediately check their own phone or send the Reel to a designer/creator friend.
- **HARD CAP `<= 6.0`:**
  - Flat, forgettable instructional summary (*"Tucking every headline inside one center box keeps all six tiles clean."*).

### `S7` — Strict `SOFT / MEDIUM / HARD` Product Placement Contract (`0–10` · ZERO-TOLERANCE VETO)
- **`9.0–10.0`:**
  0. **Universal Hook Rule (ALL Tiers):** `clips[0]` (the opening Hook) MUST have **ZERO** mention of the product name, `.com` domain, or `"I built"` pitch — even in `HARD_SELL` or `MEDIUM_SELL`!
  1. **`SOFT_SELL`:** **`0` verbal mentions** of the product name, `.com` domain, `"I built"`, or ANY CTA anywhere in the audio! Closes on a pure entertaining/curiosity punchline while `storyboardBeats` specifies a **subtle visible product name/domain placement** somewhere on screen.
  2. **`MEDIUM_SELL`:** **`0` product, `.com`, or `"I built"` hints anywhere in `clips[0 .. N-2]`!** Calls out `<spokenDomainPhrase>` **ONLY in the very final sentence (`clips[N-1]`, `<= 8` breezy words)** so it lands like a casual tip from a friend, not a sales pitch.
  3. **`HARD_SELL`:** Keeps `clips[0]` brand-free, then calls out `<canonicalBrand>` **right after the hook (`clips[1..2]`) AND throughout (`>= 2` clips + final `<spokenDomainPhrase>`)** while walking step-by-step through a **concrete live product demo** (`drop clip -> see red collision zones -> drag safe mask`).
  4. **Zero Monetization Lock-In Claims:** Zero `"100% free"`, `"free forever"`, `"unlimited"`, `"100% local"`, or `"0 bytes uploaded"`.
- **HARD CAP `<= 6.0` (`tierContractFollowed = false`):** Any product/website mention in `clips[0]`, tier timing violation, spoken pitch in `SOFT_SELL`, early brand leak in `MEDIUM_SELL`, or missing post-hook multi-callout live demo in `HARD_SELL`.
- **ZERO-TOLERANCE VETO (`0.0 / 10`):** Any misspelled, transposed (`"safe crop zone"`), or hyphen-spoken (`"dash"`) brand/domain!

### `S8` — `eleven_v3` Vocal Prosody, Warmth & Brisk Breath Flow (`.mp3` Audio Audit) (`0–10`)
- **`9.0–10.0`:** Listening directly to `<slug>-full-vo.mp3`, the `eleven_v3` voice sounds genuinely human, expressive, and briskly conversational (`voiceSpeed ~1.07`) — punchy on short pivot lines, gliding smoothly across `~135ms` inter-sentence breaths matching `@reelfactory.dev` momentum, with crystal-clear pronunciation of every number and domain syllable.
- **HARD CAP `<= 6.0`:**
  - Monotone, sluggish, or theatrical infomercial announcer read; awkward `> 300ms` dead-air cue-card pauses; slurred or clipped words in the `.mp3`.

### `S9` — Ruthless Word Economy & Rhythm Variety (`0–10`)
- **`9.0–10.0`:** `38–55` words total (`15–21s`), zero filler padding (*"right now"*, *"basically"*, *"actually"*, *"straight over"* used twice), and dynamic cadence mixing medium setups (`8–11w`) with short 2–5 word punches (*"Zero clicks."*, *"Both turn olive."*, *"Watch why."*).
- **HARD CAP `<= 6.0`:**
  - Monotonous rhythm where every single sentence is the exact same `12–14` word length, or bloated `> 58`-word scripts.

### `S10` — Batch Distinctiveness & `@reelfactory.dev` Script Parity (`0–10`)
- **`9.0–10.0`:** Placed next to all sibling scripts in the batch AND the 4 Gold-Standard Viral Anchor Scripts above, this script has a **completely distinct POV, opening move, cadence, and emotional hook**, and genuinely matches `@reelfactory.dev` script quality (`>= 90/100`).
- **HARD CAP `<= 6.0`:**
  - Reuses the same opening grammar, sentence template, or emotional beat as another script in the batch, or feels noticeably weaker/more AI-written than `@reelfactory.dev`.
