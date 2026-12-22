# Step 06: Impeccable UI Build, Zero-View-`useEffect`, Brand/OG Assets & Local 2-Agent QA

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` + **`references/two-agent-browser-qa.md`**.
- ONLY Step 03B's winning Visual World + locked Light/Dark CSS tokens + Step 03A's Static SEO Route Map + `src/core/` public interfaces + `.studio/drive-manifest.json`.

## Actions
1. **Impeccable Craft Floor & Zero-View-`useEffect` Architecture (*Paul Bakaus* + *Lauren Tan*):**
   - Build every screen strictly from Step 03B's winning Visual World tokens and loaded webfont pairing (**zero** blue-navy `#0B0E14`/`#0B0F19`, **zero** Unicode faux-icon glyphs `✓`/`✦`/`⏳`/`★`/`↺`, **zero** numbered ALL-CAPS kickers `1 · SECTION`, **zero** glowing green `"✓ 100% Local"` header pills, **zero** 3-stat-box hero cards!).
   - Use **recessed segmented tracks** (`<=4` options per group) + progressive disclosure (`<select>` / popover / `<details>` `More options`) + consistent `1.75px`-stroke inline `<svg>` icons + `cubic-bezier(0.22, 1, 0.36, 1)` `<240ms` motion (`@media (hover: hover)`).
   - **Zero Raw `useEffect` in `src/components/**` & `src/App.tsx`:** Compute derived state in render/`useMemo`, trigger side effects in event handlers, and isolate unavoidable DOM/media/keyboard/URL subscriptions inside audited hooks in `src/lib/hooks/use*.ts` (enforced by `eslint.config.js` + `verify-repo-gates.mjs`).
2. **Dedicated Desktop Web (`1440×900`) vs. Mobile / iOS WebView (`390×844`) Shells:**
   - **Desktop (`lg+`):** `78%+` canvas stage, calm `48px` header with plain-English sentence-case subtitle, disciplined `320–356px` inspector rail with sticky single-accent primary Export CTA, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`).
   - **Mobile / iOS WebView (`<lg`, `100dvh`):** Unobstructed canvas stage, visible 1-line tool subtitle, thumb-first bottom dock (`pb-[env(safe-area-inset-bottom)]`), bottom sheets, `>=44px` touch targets, `>=16px` `<input>` font-size, **zero desktop keyboard hints**.
3. **All 4 UI States, WCAG 2.2 AA, Organic Share Loop & Editorial Spec Section:**
   - Implement `Empty` (`<2s` preloaded realistic sample), `Loading`, `Error` (plain recovery copy), and `Populated` + Undo toasts + 1-click **Organic Share Loop**.
   - Below the fold (`#seo-editorial`), ship an authoritative **Specification Reference Table + Worked Examples + Structured FAQ** across `/` and all SEO spoke routes (allow Google Fonts CSS/font origins in `public/_headers` CSP if loaded from `fonts.googleapis.com` / `fonts.gstatic.com`, or self-host WOFF2 in `public/fonts/`).
4. **Brand Identity, PWA Manifest & `1200×630` Open Graph Card (`public/og-image.png`):**
   - Generate token-matched `public/favicon.svg`, `public/apple-touch-icon.png` (`180×180`), `public/manifest.webmanifest`, and an Impeccable-styled **`1200×630` `public/og-image.png`** via headless Chrome.
5. **Deterministic Gate + Local 2-Agent Exhaustive Browser QA (`references/two-agent-browser-qa.md`):**
   - Run `npm run lint && npx tsc --noEmit && npm test && npm run build && node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=ui` (must exit `0` **before** browser/critic subagents!).
   - Serve `npx vite preview --port 4173` and execute **`references/two-agent-browser-qa.md`** (Desktop `1440×900` Light+Dark + Mobile `390×844` WebView + Adversarial Break-It pass).

## Mandatory Landscape PDF & `QA/Step-06-UI-Build/Turn-N` Bot Reports (NEVER SKIP)
1. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-06-UI-Build/`.
2. Render Landscape `06-UI-Build.pdf` (`--landscape`) embedding Desktop Light/Dark, Mobile Light/Dark, and `og-image.png` screenshots + `verify-repo-gates.mjs` output, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated & Blind Dual-Critic Gate (`>=85%` from BOTH Critics)
- `npm run lint`, `tsc`, `npm test`, `npm run build`, and `verify-repo-gates.mjs . --stage=ui` exit `0`; 0 console errors, 0px mobile overflow, `>=44px` mobile hitboxes.
- **Critic A (Impeccable Craft Floor, Brand/OG & Ergonomics Rubric)** + **Critic B (Freeform Design Director & Phone User — rejects any AI-slop UI tell)** loop until **both `>=85%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 07`.
