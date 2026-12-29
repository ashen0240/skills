# Step 06: Impeccable Non-AI UI Build, Agent-Ready (`WebMCP`) Layer, OG Assets & Local UI Machine Gate

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` (`v7.6`).
- ONLY Step 03B's winning Visual World + Step 03A's Static SEO Route Map + `src/core/` public interfaces + `.studio/drive-manifest.json`.

## Actions
1. **Impeccable Non-AI Typography & Zero-View-`useEffect` Build (*Paul Bakaus* + *Lauren Tan*):**
   - Self-host `.woff2` files in `public/fonts/` for Step 03B's chosen human-studio sans-serif (`Geist`, `Switzer`, `Satoshi`, `General Sans`, `Manrope`, or `Figtree`) via `@font-face` with native `font-variant-numeric: tabular-nums` (`tnum`) across all UI controls, sliders, ratios, and tables (**ZERO** `fonts.googleapis.com` CDN links, **ZERO** `Plus Jakarta Sans`, **ZERO** `Space Grotesk`, **ZERO** `JetBrains Mono` on buttons/tables!).
   - Build Desktop (`1440×900`, `78%+` canvas) + Mobile/WebView (`390×844`, `100dvh`, `>=44px` targets, `>=16px` inputs, zero keyboard hints) shells with recessed segmented tracks, `<details>` progressive disclosure, `1.75px` inline `<svg>` icons, calm sentence-case labels, and **ZERO raw `useEffect` in `src/components/**` & `src/App.tsx`** (isolate browser subscriptions in `src/lib/hooks/use*.ts`).
   - **All-Browser & All-Device Native Rule:** Every feature must work natively across Chrome, Safari/iOS WebKit, Firefox, Edge, and mobile WebViews — zero unguarded Chromium-only APIs (`showOpenFilePicker`, `OffscreenCanvas`), zero `preserveDrawingBuffer: true` WebGL init, and any WebGL/Three.js surface MUST include a progressive retry (`failIfMajorPerformanceCaveat: false`) + a working pure-2D-Canvas software fallback (enforced by `verify-repo-gates.mjs`).
   - **Zero "Coming Soon" Placeholders or Unbuilt Features (Hard Rule):** Never render "Coming Soon" badges, "Roadmap" suites, "in v1" caveats, disabled stub controls, or planned/unbuilt features anywhere in the UI or `seo-routes.json`. Every visible control, category, or preset must be **100% built and working end-to-end**, or **omitted completely** (enforced mechanically by `verify-repo-gates.mjs`).
2. **3-Layer Agent-First Website Wiring (`WebMCP` + `window.__AGENT_TOOLS__` + `/llms.txt` + Semantic DOM):**
   - Create `src/lib/agentTools.ts` and wire via a clean hook in `src/lib/hooks/useAgentTools.ts`:
     1. Register JSON-Schema tools (`get_state`, `configure`, `load_sample`, `export_result`, plus domain tools) on **`document.modelContext ?? navigator.modelContext` (W3C WebMCP `registerTool`)** when supported AND expose **`window.__AGENT_TOOLS__`** (`listTools()`, `getState()`, `callTool(name, args)`).
     2. Render a directly addressable `<input type="file" id="agent-file-input" aria-label="...">` and a live semantic state mirror `<output id="agent-live-status" class="sr-only" aria-live="polite" data-agent-state={stateJson}>{stateJson}</output>` (**MUST render `{stateJson}` inside `textContent` as well as `data-agent-state`** so sandboxed Web-Worker browser agents can `JSON.parse(textContent())` without pixel OCR!).
   - Populate `agentConfig` (`summary`, `urlParams`, `deepLinkExamples`, `tools`) inside `seo-routes.json` so `scripts/prerender-routes.mjs` emits `/llms.txt` and `/.well-known/agent.json` automatically on `npm run build`!
3. **All 4 UI States, Visible Above-the-Fold Feedback Email, Organic Share Loop, Editorial Spec Section & `1200×630` `og-image.png`:**
   - Implement `Empty` (`<2s` sample), `Loading`, `Error`, `Populated`, Undo toasts, 1-click Share Loop, below-the-fold Specification Table + Worked Examples + FAQ, and token-matched `favicon.svg`, `apple-touch-icon.png` (`180×180`), `manifest.webmanifest`, and `1200×630` `public/og-image.png`.
   - **Visible Above-the-Fold Feedback & Help Email (Mandatory):** Place a quiet, 1-click **`Feedback`** (`mailto:hello@<domain>?subject=<Brand>%20Feedback`, `title="Feedback & help: hello@<domain>"`) link directly in the **top header / utility bar** (above the fold on desktop and mobile, never buried only in the SEO editorial footer), and display the readable `hello@<domain>` address in the app's visible utility/footer bar right below the workspace so webmail/mobile users can easily see and copy it. Enforced mechanically by `verify-repo-gates.mjs`.
4. **Deterministic `--stage=ui` Gate + Fast Single-Agent Local Smoke Verification (Full 4-Agent QA Runs in `Step 08` After `Step 07` Prod/CSP Wiring):**
   - Run `npm run lint && npx tsc --noEmit && npm test && npm run build && node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=ui` (must exit `0`!).
   - Serve `npx vite preview --port 4173` and run 1 fast `browser` subagent smoke check capturing Desktop (`1280×800`, Light + Dark) and Mobile (`390×780`, `0px` overflow) screenshots, verifying `JSON.parse(await locator('#agent-live-status').textContent())`, and asserting `0` console/page errors. *(The exhaustive 4-subagent 2-Browser + 2-Blind-Critic Turing Veto runs once on real Cloudflare headers/routes in `Step 08` after `Step 07` finishes GA4, CSP/HSTS, sibling links, and legal pages.)*

## Mandatory Landscape PDF & `QA/Step-06-UI-Build/` Machine Receipt
- Upload `Turn-1-Local-UI-Machine-Gate.pdf` to `QA/Step-06-UI-Build/` and Landscape `06-UI-Build.pdf` (`--landscape`) to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- `lint`, `tsc`, `test`, `build`, `verify-repo-gates.mjs . --stage=ui`, and local browser smoke check (`0` console errors, `0px` mobile overflow, valid `#agent-live-status` JSON `textContent`) all pass.

## Dual-Critic & Human Gates
**NONE — 100% Automated Machine Gate** (advances directly to `Step 07`, followed immediately by the full 4-Agent Staging QA & Blind Turing Veto in `Step 08`).
