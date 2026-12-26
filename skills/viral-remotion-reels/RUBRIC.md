# ReelFactory v4.0 Master Grading Rubric (`100-Point` · `10 Orthogonal Dimensions`)

Every Reel produced by `viral-remotion-reels` — and every external candidate Reel evaluated by `ig-reels-scout` — is graded against this **10-Dimension Audio-Visual, Comprehension & Retention Rubric (`10 × 10 = 100 points`)**.

## Mandatory Multimodal Inspection Protocol (`read_file` on `.mp4` Video+Audio!)
Both independent blind critics (`Critic A` and `Critic B`) **MUST call `read_file` on**:
1. **The rendered `.mp4` video+audio** (`out/<product>/<slug>.mp4`) — listening to voice smoothness across sentence/scene transitions and performing the **Sound-Off Mute Comprehension Test** on the visual stage.
2. **The paired `@reelfactory.dev` benchmark `.mp4` + Contact Sheet** (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` and `RF-Library-motion-graphics`, `RF-Library-made-twice-navy`, `RF-Library-overbooking-bouncy`, or `RF-Library-passwords-tech`).
3. **`*-Contact-Sheet.png`, `*-Cover.png`, and `3` full-resolution `1080×1920` stills.**

> **SPEED & BLINDNESS RULE:** Critics must **NEVER** call `run_command` and **NEVER** read `.tsx` source code. Batch `read_file` calls into `2–3` turns and call `finish` immediately.

## Pass / Hard-Veto Thresholds
A Reel **PASSES** only when **BOTH** independent critics return:
- **`totalScore >= 90` / `100`**
- **`minDimensionScore >= 8` / `10`** across **ALL 10 dimensions** (a `7/10` on *any* dimension — especially Visual Comprehension, Script Clarity, Voice Smoothness, or Scene Connectedness — is an automatic **VETO / FAIL**!)
- **`pronunciationClean: true`**, **`obviouslyAiSlop: false`**, **`matchesBenchmarkQuality: true`**

---

## The 10 Orthogonal Grading Dimensions (`0–10` Points Each)

### `D1` — Voice Smoothness & Cross-Scene Prosody Flow (`0–10` · Veto `< 8`)
- **`9–10` (Silky Single-Take Storyteller):** Continuous single-take voice recording played at native **`1.0x` (`playbackRate: 1.0`)** with **zero** phase-vocoder time-stretching warble, **zero** splices, and **zero** cold-start pitch resets. Sentences glide smoothly across scene boundaries via natural human connectors (*"And..."*, *"Because..."*, *"Even worse..."*, *"So..."*) rather than stopping dead on choppy 2-word fragments. `100%` crystal-clear pronunciation of every word and URL (plain space-separated phonetics, zero spoken `"dash"`, zero slurs). Dry studio mix (`-14.0 ± 1.0 LUFS`) with ultra-subtle (`0.11–0.15`) foley that never interrupts speech.
- **`0–7` (Fail):** Choppy staccato start-stop cadence between scenes; metallic time-stretched audio grain; loud foley stepping on words; any slurred word or spoken `"dash"`.

### `D2` — Script Clarity, Plain-English Conciseness & Zero Jargon (`0–10` · Veto `< 8`)
- **`9–10` (Effortless First-Listen Clarity):**
  - **7th-Grade Instant Comprehension:** A first-time viewer immediately understands the concrete problem, why it hurts, and what the tool does on the **very first listen**.
  - **Zero Cryptic Insider Jargon:** Never speaks opaque spec jargon like *"420px HUD"*, *"720px safe box"*, *"250px top mask"*, *"3-app safe masks"*, or *"palette token"* without plain everyday words (*"TikTok's like buttons cover the side of your video"*, *"the username bar hides your bottom captions"*, *"Instagram's profile grid chops your title in half"*, *"your red delete button and green save button look like the exact same brown"*).
  - **Tight & Flowing (`44–60` words across `4–5` complete flowing sentences for an `18–22s` Reel):** Zero 2-word LinkedIn-bro fragments (*"Paid or organic."*, *"Feed looks fine."*), zero AI clichés (*"seamless"*, *"game-changer"*), `>=80%` problem/proof before natural `<=20%` URL payoff, and `0` banned *"100% free / unlimited / 100% local / 0 bytes uploaded"* locks.
- **`0–7` (Fail):** Cryptic pixel/spec jargon that confuses casual viewers; choppy fragment sentences; bloated or repetitive phrasing.

### `D3` — Literal Visual Comprehension (`The Sound-Off Mute Test`) (`0–10` · Veto `< 8`)
- **`9–10` (100% Self-Explanatory on Mute):** If you **mute the audio and cover the upper-third captions**, a viewer watching ONLY the center stage can tell within **2 seconds** what real-world thing is on screen, what is breaking, and how it gets fixed!
  - Shows **literal, recognizable real-world objects & UIs** (e.g. an actual iPhone playing a photo/video Reel where recognizable Heart/Comment/Share icons & `@handle` caption visibly cover the video's text — and then watching the text slide cleanly into the clear center zone; an actual `3×3` Instagram Profile Grid visibly slicing cover titles and then centering them; an actual UI modal with Red `[Delete]` vs Green `[Save]` buttons visibly turning identical olive-brown under a sliding `"Colorblind View"` lens).
- **`0–7` (Fail — Abstract Box Syndrome):** Abstract striped rectangles or generic metric tiles labelled `"PAID -40%"`, `"420PX HUD"`, or upward growth charts where a viewer on mute cannot immediately see the real-world problem happening.

### `D4` — Visual Glanceability, Typography Scale & Clean Margins (`0–10` · Veto `< 8`)
- **`9–10`:** Clean focal hierarchy (`<= 6` readable stage words at a time, primary labels `>= 26–44px`, zero `11–13px` SaaS boilerplate chrome headers/footers, zero text overlap or clipping, razor-sharp vectors / `2x` assets, 100% clean IG HUD safe zones `top 245px`, `bottom 390px`, critical numbers left of `x = 955px`).
- **`0–7` (Fail):** Busy overlapping labels, tiny unreadable subheaders, or IG HUD margin collisions.

### `D5` — 3-Act Persistent Visual Continuity (`Scene-to-Scene Connectedness`) (`0–10` · Veto `< 8`)
- **`9–10` (One Unified Film World — Zero Widget Whiplash):** Like `@reelfactory.dev`'s `overbooking-bouncy` (persistent airplane cabin), `made-twice-navy` (persistent `Video A vs Video B` phones), and `passwords-tech` (persistent multi-window world), the Reel uses **3–4 cohesive acts sharing a persistent evolving visual centerpiece** rather than cutting across 8–9 unrelated UI widgets!
  - Act 1 introduces the recognizable object & flaw -> Act 2 evolves **that exact same visual object** step-by-step on stage (via camera zoom/pan, sliding comparison lens, or side-by-side split) -> Act 3 glides smoothly (`whip-up` or `zoom-out`) into the resolved state + clean URL bar.
- **`0–7` (Fail — PowerPoint / Widget Whiplash):** Cutting every 2 seconds to a completely new, unrelated card shape/diagram so the viewer must re-decode a new layout from scratch on every sentence.

### `D6` — Pacing, Visual Breathing Room & Momentum (`0–10` · Veto `< 8`)
- **`9–10`:** Smooth, confident rhythm: clear state transformations happen every **`2.2s–3.4s`** *inside* the persistent stage, with **`20–30` frames (`0.7–1.0s`) of calm readable settle** after each transformation so the eye effortlessly comprehends the before-and-after, while subtle micro-motion keeps every `0.5s` alive.
- **`0–7` (Fail):** Either frantic `<1.5s` layout swaps that don't give the brain time to understand what changed, OR frozen `>1.5s` dead stretches.

### `D7` — Visual Stimulation & Tactile Physicality (`0–10` · Veto `< 8`)
- **`9–10`:** Genuinely satisfying tactile mechanics: sliding glass comparison lenses, real photography inside crisp device frames, physical text/cards gliding out from behind button overlays, scattering & sorting post thumbnails, mechanical split-flap boards, curved cursor arcs with click ripples, and optical Z-depth blur (`blur(5px)`). At most `1` rubber stamp in an entire Reel.
- **`0–7` (Fail):** Flat opacity fades, repetitive stamps on every beat, or static lifeless boxes.

### `D8` — Frame-Exact Audio-Visual Sync & Optical Focus-Pull Captions (`0–10` · Veto `< 8`)
- **`9–10`:** Stage state transformations fire within **`±2 frames`** of the exact spoken word (*"buried"*, *"chops"*, *"slide"*, *"identical"*). Upper-third `<EditorialCaptions />` mount compact **`2–4` word phrases layout-locked from frame 0 of each phrase** (zero sideways flex jumping!) with upcoming words pre-blurred (`blur(6.5px)`) and snapping into sharp focus (`blur(0px)`) on speech.
- **`0–7` (Fail):** Off-beat visual triggers (`>8f` drift) or caption words popping in and shifting neighbors sideways.

### `D9` — Pinned Design System Fidelity & Non-AI Aesthetic (`0–10` · Veto `< 8`)
- **`9–10`:** Strict `60/30/10` fidelity to one of the 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`), self-hosted `Geist` / `Geist Mono` / `Instrument Serif`, zero dark karaoke caption boxes, zero yellow stickers, zero neon glows, zero gradient text, zero raw emojis.
- **`0–7` (Fail):** Any generic AI-video tell or off-system palette drift.

### `D10` — Earned Payoff, `3:4` Cover & Blind `@reelfactory.dev` Parity (`0–10` · Veto `< 8`)
- **`9–10`:** Earned, natural `<domain>.com` payoff with `>=30` frames of settled end hold; crisp editorial `*-Cover.png` unclipped inside `3:4` & `1:1` profile grids; unmistakable studio parity with `@reelfactory.dev`.
- **`0–7` (Fail):** Rushed cutoff, pushy sales tone, clipped Cover, or lower clarity/polish than `@reelfactory.dev`.
