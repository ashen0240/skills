---
name: impeccable-ui
description: >-
  Out-of-distribution professional UI/UX design and anti-AI-slop craft floor for
  web utilities, tools, and product interfaces. Synthesizes Paul Bakaus's Impeccable
  (Operate mode, Cowan's <=4 working-memory rule, craft-floor bans), Anthropic's
  frontend-design, Subframe design/motion guidance, and Mobbin taste rules. Load
  before designing UI candidates (Step 03B), implementing React/CSS UI (Step 06),
  or auditing visual polish (Step 08).
---

# Impeccable UI & Anti-AI-Slop Craft Floor

Work as the design director of a flagship product studio (Linear, Figma, CleanShot X, Raycast, Squoosh, Excalidraw). Your job is to ship interfaces that immediately read as **human-authored, category-leading software** — never an LLM Tailwind template.

---

## 1. Surface Mode First: `Operate` vs. `Persuade` (*Impeccable*)

Web utilities and interactive tools are **`Operate`** surfaces first, with a **`Read`** editorial specification section below the fold:
1. **Immediate Task Clarity:** Someone who uses tools in this category must see the canvas/input and know how to complete the job within **2 seconds** — before noticing any stylistic flourish.
2. **The 4 Contributions of a Visual World:** On an `Operate` surface, a visual world contributes **only**:
   - **Typography** (an intentional, loaded webfont family + tabular numeral mono strictly for coordinates/measurements)
   - **Palette** (committed light paper/stone or true achromatic obsidian/zinc — never default blue-tinted Tailwind slate `#0B0F19` / `#0F172A`)
   - **Density** (generous canvas breathing room + compact, quiet toolbars)
   - **One Signature Move** (e.g., direct-manipulation optical guides on the canvas, spring-snapping recessed segmented track, drafting ruler ticks)
3. **Spend Boldness Once (*Anthropic `frontend-design` & Coco Chanel Rule*):** Let **one** element carry accent weight (the primary export/action CTA or the live interactive stage). Keep every surrounding control quiet, neutral, and subordinate. Before finishing, look at the screen and **remove one unnecessary badge, border, or label**.

---

## 2. Cowan's Working-Memory Rule (`<=4` Choices Per Group)

Humans hold **`<=4` items** in working memory at once (*Impeccable `critique-rubric.md`*):
- **Never dump 15–30 individually bordered pill buttons into a sidebar ("The Wall of Options").**
- **Recessed Segmented Tracks Over Bordered Button Grids:** Group mutually exclusive 2–4 way choices inside a single recessed track (`padding: 2px; background: var(--track); border-radius: 8px`) where only the active segment elevates (`background: var(--thumb); box-shadow: 0 1px 2px rgba(0,0,0,0.08)`) — **never** outline every inactive choice with a `1px` border and **never** prepend `"✓ "` text to active buttons!
- **Action Hierarchy:** **1** solid high-contrast primary CTA (`Export`), **1–2** quiet secondary buttons, and tuck tertiary/advanced controls (`Phone edge-clip`, `Symmetry guide`, `Mask opacity`, `NLE recipe`) into clean native `<select>` menus, popovers, or a `<details>` progressive-disclosure drawer (`More options`).

---

## 3. Hard Anti-AI-Slop Bans (Enforced Mechanically by `verify-repo-gates.mjs`)

Delete on sight — no generic default earns these back:
1. **BAN Dark-Navy Tailwind Cockpit Soup:** Never use blue-tinted dark slates (`#0B0E14`, `#0B0F19`, `#0F172A`, `#111827`) paired with `#2563EB` blue + glowing green `#10B981`/`#4ADE80` pills, and never use Claude's `#F4F1EA` cream + `#D97757` terracotta cliché. Choose **Daylight Tactile Studio** (`#F5F5F4` / `#FAFAFA` canvas well, `#FFFFFF` panels, `#E4E4E7` `1px` hairlines, `#18181B` ink) or **True Achromatic Obsidian** (`#0C0C0E` stage, `#161618` panels, `#27272A` hairlines, `#F4F4F5` ink).
2. **BAN ALL-CAPS Eyebrows, Numbered Kickers & Middle-Dot Meta Strings:** Never place tracked-out uppercase labels above headings (`VERIFIED V2026.1 GEOMETRY`), never number non-sequential sections (`1 · RATIO & OUTPUT`, `01 / 02 / 03`), and never stuff headers with `'A · B · C'` middle-dot strings or spaced em-dash slogans. Use calm **sentence case** (`Canvas ratio`, `Platform overlay`, `Framing`).
3. **BAN Marketing Trust-Badge Clutter in App Chrome:** Never put glowing green `"✓ 100% Local · Zero Upload"` or `"● Live"` pills in the TopBar. State privacy calmly in plain text inside the dropzone hint or footer.
4. **BAN Unicode Glyph / Emoji Faux-Icons:** Never use `✓`, `✦`, `⏳`, `★`, `↺`, `⌖`, `⚠`, or trailing `→` inside buttons. Draw crisp inline `<svg>` icons from one consistent stroke family (`1.75px` stroke, `round` caps/joins).
5. **BAN Unexamined Default Fonts & Monospace Costumes:** Load an intentional Google/self-hosted webfont (`Plus Jakarta Sans`, `DM Sans`, `Instrument Sans`, `Space Grotesk`, `General Sans`) in `index.html`, and restrict monospace (`JetBrains Mono` / `IBM Plex Mono` with `font-variant-numeric: tabular-nums`) **strictly** to numeric dimensions, timecodes, hex codes, and ratios — never prose labels.
6. **BAN 3-Equal-Stat-Box Heroes & Nested Cards:** Below the fold (`#seo-editorial`), never render a 3-column metric card row (`100% Local | 6 Ratios | 0ms Latency`) or cards nested inside cards. Ship a clean specification header, real reference table, worked examples, and structured `<dl>`/`<details>` FAQ.
7. **Declare Elevation Once:** Separate a surface with a `1px` hairline border **OR** a subtle offset shadow — never both, and zero colored glow halos.

---

## 4. Motion, Browser Surfaces & Dual-Shell Ergonomics (*Subframe* & *Emil Kowalski*)

- **Purposeful Decelerating Motion:** Hover/press/toggle `120–180ms`; popovers/sheets `180–240ms` using `cubic-bezier(0.22, 1, 0.36, 1)` (exits 1/3 faster; **never `ease-in`**, **never scale modals from `0`**). Gate hover styles behind `@media (hover: hover)` and honor `prefers-reduced-motion: reduce`.
- **Theme Browser Surfaces:** Style `::selection`, `focus-visible` rings, custom range tracks/thumbs, and scrollbars from your CSS tokens instead of leaking raw browser defaults.
- **Dedicated Desktop Web (`1440×900`) vs. Mobile / iOS WebView (`390×844`) Shells:**
  - **Desktop:** Canvas occupies **75–82%** of the viewport; single clean `48px` header + disciplined `320–352px` inspector rail with sticky primary export footer.
  - **Mobile / iOS WebView (`100dvh`):** Unobstructed canvas stage + thumb-first bottom dock (`pb-[env(safe-area-inset-bottom)]`), bottom-sheet drawers, `>=44×44px` hitboxes, `>=16px` `<input>` font-size, and **zero desktop keyboard hints** (`⌘V`, `Hold Space`).
