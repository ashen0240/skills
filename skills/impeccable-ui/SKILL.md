---
name: impeccable-ui
description: >-
  Out-of-distribution professional UI/UX design, anti-AI-font discipline, Blind
  Non-AI Turing Veto Gate, Figma/Notion Pairwise Benchmark Gate, and Agent-Ready
  (WebMCP + semantic DOM) craft floor for web utilities and product interfaces
  (v7.6). Synthesizes Paul Bakaus's Impeccable (Operate mode, typeset.md,
  Cowan's <=4 working-memory rule, craft-floor bans), Anthropic's frontend-design,
  Subframe design/motion guidance, and Mobbin taste rules.
---

# Impeccable UI, Non-AI Typography & Agent-Ready Craft Floor (v7.6)

Work as the design director of a flagship product studio (Linear, Figma, Vercel, Söhne/Swiss editorial tools, CleanShot X). Your job is to ship interfaces that **pass a blind senior designer's "Did an AI build this?" inspection (`OBVIOUSLY_AI_UI: NO`)**, **match Figma UI3 / Notion workspace polish (`MATCHES_BENCHMARK_QUALITY: YES`)**, AND are effortless for **both human users and autonomous AI browser agents** to operate.

---

## 1. Non-AI Typography Discipline (*Why Fonts Look "AI" & What to Use Instead*)

Nothing outs an LLM-generated website faster than **overused template fonts** or **putting dotted-zero coding monospace on UI buttons**:

1. **HARD-BANNED "AI Slop" UI Fonts (Enforced by `verify-repo-gates.mjs`):**
   - **BAN `Plus Jakarta Sans`**, **BAN `Space Grotesk`**, and **BAN bare `Inter` / system-only fallback**: these three sit at the epicenter of 2025/2026 LLM/shadcn/Tailwind boilerplate and immediately trigger *"an AI generated this"* fatigue.
   - **BAN "Monospace as a Technical Costume" (*Impeccable `craft-floor.md`*):** NEVER apply `JetBrains Mono` / `Fira Code` (with slashed/dotted `0`s) to UI buttons (`1080w`, `40% legal CTA`, `9:16`), segmented controls, slider labels (`82%`), or prose table cells! Restrict monospace (`Geist Mono` / `IBM Plex Mono`) **strictly** to literal `<code>` snippets, CLI commands, or raw `#HEX` inputs.
2. **Approved Human-Studio Type Systems (Self-Hosted `.woff2` in `public/fonts/` — ZERO Google Fonts CDN `<link>`s):**
   - Per *Impeccable `typeset.md`*, `Operate + Read` utility tools look most authoritative with **one cohesive, finely engineered Swiss/Neo-Grotesque or modern humanist sans-serif** self-hosted in `public/fonts/` (`font-src 'self'` CSP safe) using native OpenType **`font-variant-numeric: tabular-nums`** (`font-feature-settings: "tnum" 1`) for all numeric UI readouts, ratios, sliders, and specification tables:
     - **`Geist`** (Vercel's sharp Swiss engineering neo-grotesque — crisp, un-quirky, non-bouncy terminals)
     - **`Switzer`** or **`Satoshi`** or **`General Sans`** (Fontshare / ITF — `PP Neue Montreal` & `Söhne` Swiss heritage)
     - **`Manrope`** or **`Figtree`** (balanced semi-closed apertures without Jakarta's cartoon curves)
     - **`Bricolage Grotesque`** or **`Instrument Serif`** (used *sparingly* as an editorial display accent only when a distinct World C calls for editorial contrast)
   - Set `text-wrap: balance` on headings and `text-wrap: pretty` on body prose (`45–75ch` measure).

---

## 2. Surface Mode (`Operate`), Cowan's `<=4` Rule & Hard Anti-Slop Bans

1. **`Operate` Mode First (*Impeccable*):** Task clarity leads within **2 seconds**. The canvas/workspace occupies `75–82%` of the desktop viewport. Spend boldness **once** (on the single primary action CTA or the interactive stage); remove one unnecessary border, badge, or label before shipping (*Coco Chanel rule*).
2. **Cowan's `<=4` Working-Memory Rule:**
   - Never dump 15–30 individually bordered pill buttons into a sidebar.
   - Group 2–4 mutually exclusive choices inside **recessed segmented tracks** (`background: var(--track); padding: 2px`, elevated active thumb, **zero** `"✓ "` prefixes) and tuck secondary controls into native/accessible popovers or `<details>` (`More options`).
3. **Hard Visual Bans:**
   - **BAN** blue-tinted dark-navy slates (`#0B0E14`, `#0B0F19`, `#0F172A`, `#111827`) + glowing emerald `"✓ 100% Local"` header pills, and **BAN** `#F4F1EA` + `#D97757` Claude cream/terracotta. Use **Daylight Tactile Studio** (`#F4F4F5` / `#FAFAFA` stage, `#FFFFFF` panels, `#E4E4E7` `1px` hairlines, `#18181B` ink) or **True Achromatic Obsidian** (`#0C0C0E` stage, `#161618` panels, `#27272A` hairlines, `#F4F4F5` ink).
   - **BAN** ALL-CAPS eyebrows/kickers, numbered headers (`1 · RATIO`), middle-dot `'A · B · C'` meta strings, Unicode button glyphs (`✓`, `✦`, `⏳`, `★`, `↺`, `⌖`, `→`), 3-stat-box hero rows, gradient text, and nested cards. Draw consistent `1.75px`-stroke inline `<svg>` icons and write calm **sentence-case** labels.
   - **BAN Future-Locking Copy Claims (Monetization Optionality Rule):** Even when v1 runs client-side for free, **NEVER** display badges, footer lines, or marketing copy claiming `"100% Free"`, `"Free Forever"`, `"Always Free"`, `"Unlimited"`, `"100% Local"`, `"0 bytes uploaded"`, or `"Never leaves your browser/device"`. Lead with capability and speed (*"Instant browser workspace · No account needed to start"*) so future paid limits or cloud processing never contradict past UI promises.

---

## 3. Agent-First Web Ergonomics ("Accessibility = Agent-ability")

Every UI we ship must be **10/10 operable by autonomous AI agents** (WebMCP browsers, Playwright/browser subagents, Claude Computer Use, OpenAI Operator) without weakening human aesthetics:
1. **Live Semantic State Mirror (`<output id="agent-live-status">{json}</output>`):** Whenever primary state lives inside a `<canvas>` or visual widget, render `<output id="agent-live-status" class="sr-only" aria-live="polite" aria-label={summary} data-agent-state={json}>{json}</output>` putting the JSON directly inside **`textContent`** as well as `data-agent-state` (because restricted Web-Worker browser sandboxes strip arbitrary `data-*` attributes and block `page.evaluate`, whereas `textContent` is readable by 100% of DOM/accessibility browser agents!).
2. **Direct File & Action Affordances:** Always include a directly targetable `<input type="file" id="agent-file-input" aria-label="...">` and discrete button/preset equivalents (`data-agent-action="..."`, explicit `aria-label`, `aria-pressed`) for every drag/pinch/canvas gesture — **zero** hover-only menus, **zero** CAPTCHAs, and **zero** blocking popups on free tools.
3. **In-Browser WebMCP (`document.modelContext ?? navigator.modelContext`) + `window.__AGENT_TOOLS__`:** Register schema-typed tools (`get_state`, `configure`, `load_sample`, `export_result`) so WebMCP and script-capable browser agents can operate the entire tool in **1 structured call**, paired with `/llms.txt` and `/.well-known/agent.json` for cold agent discovery.

---

## 4. Mandatory Blind "Not Obviously AI UI" + Figma/Notion Pairwise Benchmark Gate

On every UI/QA critic step (`03B`, `08`, `10`, `15`), **Critic A & Critic B** enforce two non-negotiable visual gates:
1. **Pairwise Workspace Benchmark Gate (`MATCHES_BENCHMARK_QUALITY: YES | NO`):**
   - **Visual / Canvas / Media Utilities** (e.g., `SafeZoneCrop`, `SplitHue`, `FrameCut`) are graded against **Figma's In-App Editor & Inspector UI** (`28–32px` precision controls, `11–13px` dense labels, `1px` `#E6E6E6` hairlines, `#F5F5F5` unobstructed work stage, floating tool dock, **real photographic/authentic sample files** instead of synthetic SVG placeholder boxes).
   - **Document / Table / Data / Scheduling Utilities** (e.g., `ScrubPage PDF`, `TimezoneBar`) are graded against **Notion's In-App Document & Database UI** (warm stone `#FFFFFF` / `#F7F7F5` surfaces, extreme border restraint without boxes-inside-boxes, calm flat rows, quiet progressive disclosure).
   - *(Never copy `.com` SaaS marketing homepages or multi-user enterprise sidebar bloat onto a single-purpose tool.)*
2. **Blind Turing Veto (`OBVIOUSLY_AI_UI: NO`):**
   - Critic B MUST output both **`OBVIOUSLY_AI_UI: YES | NO`** and **`MATCHES_BENCHMARK_QUALITY: YES | NO`** at the top of its report.
   - **Any `OBVIOUSLY_AI_UI: YES` or `MATCHES_BENCHMARK_QUALITY: NO` automatically caps the score at `<=65%` and VETOES step progression.**
