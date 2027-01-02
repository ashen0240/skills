# Internal Reference: 2-Agent Exhaustive Browser QA, Agent-Operability & Non-AI Veto Squad (`v7.6`)

Loaded ONLY by **`Step 08` (`*.pages.dev` Staging QA)**, **`Step 10` (Live `.com` Post-Deploy QA)**, **`Step 15` (Monetization & Scale QA)**, or standalone post-deploy QA requests.

---

## 1. Spawn Two Independent `browser` Subagents in Parallel (Every Turn)

### Test Agent A — Desktop Exhaustive BDD, Agent-Operability (`WebMCP` + `/llms.txt`), SEO & GA4 Tester (`1440×900`, Light + Dark)
1. **Infrastructure, Headers, Brand Assets, GA4 & Agent-Discovery Manifest Checks:**
   - Verify HTTP `200` on `/`, every pre-rendered SEO spoke route in `seo-routes.json`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, **`/llms.txt`**, **`/.well-known/agent.json`**, `/favicon.svg`, `/apple-touch-icon.png`, `/manifest.webmanifest`, and `/og-image.png` (`1200×630`).
   - Verify `<link rel="alternate" type="text/markdown" href="/llms.txt">` in `<head>`, `LLMs-Txt:` in `/robots.txt`, `Content-Security-Policy` (`font-src 'self'`, zero blocked Google Fonts CDN calls) + `Strict-Transport-Security` headers, valid JSON-LD (`SoftwareApplication` + `FAQPage`, zero fake `aggregateRating`), and confirm **GA4 (`googletagmanager.com/gtag/js` + `/g/collect`)** is NOT blocked by CSP.
2. **Cold AI-Agent Discovery & `WebMCP` / `__AGENT_TOOLS__` Operability Test (`AGENT_USABILITY_PASS: YES | NO`):**
   - Act as a cold autonomous AI agent landing on the domain:
     1. Fetch `/llms.txt` and `/.well-known/agent.json` and confirm a visiting agent can understand every capability, URL deep-link parameter, and callable browser tool without reading source code.
     2. Open a pre-configured **stateless deep-link URL** documented in `/llms.txt` and confirm the workspace hydrates directly into that exact state.
     3. Where `page.evaluate` is available, invoke `window.__AGENT_TOOLS__.listTools()`, `getState()`, and `await callTool(...)`; in restricted sandboxes without `page.evaluate` (such as `webview_browser`), drive the UI via documented URL deep-links + semantic controls and read `JSON.parse(await locator('#agent-live-status').textContent())`!
     4. Verify `#agent-file-input` accepts programmatic `setInputFiles(...)` (using realistic dimensions `>=16×16px`) and `#agent-live-status` `.textContent()` mirrors accurate structured JSON state after changes without pixel OCR.
   - Output explicit header **`AGENT_USABILITY_PASS: YES | NO`** (any `NO` blocks step approval!).
3. **Human Task-Intuitiveness Audit (`HUMAN_INTUITIVENESS_PASS: YES | NO`) & Exhaustive Desktop Flows:**
   - **Cold First-Time Human Audit:** Before reading any code/docs, explicitly list the **5–7 most common real-world things a human landing on this site wants to accomplish** (e.g., immediately tell what the tool does in ≤3s, load/upload/paste input, perform the core action, tweak the most common setting, preview/compare, undo/reset, export/copy/share). Attempt every task cold purely from the visible UI and return a per-task **`INTUITIVE: YES | NO`** table verifying: **(a) top-level discoverability** (most common actions are 1-click/immediately visible—never deeply nested or hidden behind extra menus/tabs), **(b) completeness without clutter** (all expected real-world actions are present while secondary/advanced options stay cleanly tucked away so the workspace stays calm and uncluttered), and **(c) zero cryptic icons/labels or guesswork**. Output explicit header **`HUMAN_INTUITIVENESS_PASS: YES | NO`** (any common task marked `NO`, or a cluttered/incomplete primary workspace, blocks progression!).
   - Execute **100% of `Given / When / Then` BDD criteria** from `SPEC.md` end-to-end (`<2s` preloaded sample, upload/paste, every primary tool/tab, modals/drawers, real export/download, Organic Share Loop URL copy & reload restoration, Light <-> Dark toggle, keyboard `Tab`/`Enter`/`Escape`).
   - Set viewport to `1280×800` before `page.screenshot()` so `webview_browser`'s framebuffer never crops right sidebars; capture fresh numbered PNGs (`desktop-01-...png`) and assert **0 console errors** + **0 uncaught page exceptions**.

### Test Agent B — Mobile / iOS WebView Ergonomics & Adversarial "Break It" Tester (`390×844`)
1. **Dedicated Mobile & iOS In-App WebView Ergonomics (No Squished Desktop):**
   - Measure **0px horizontal overflow** across every DOM node (`minLeft >= 0`, `maxRight <= 390`), **`>=44px`** primary touch targets, **`>=16px`** mobile `<input>`/`<select>`/`<textarea>` computed `font-size`, `touch-action: none` sliders, `100dvh` + `env(safe-area-inset-bottom)` dock clearance, and **zero desktop keyboard hints** (`Hold Space`, `⌘V`).
2. **Adversarial "Break It" Stress Pass & WebKit/Canvas Pixel-Sanity Check:**
   - Submit blank inputs, malformed strings/URLs, oversized/corrupt/wrong-MIME files, spam rapid double-clicks, test `Empty` state + `Undo` toast restoration, and refresh mid-flow to confirm persistence.
   - **WebGL/Canvas Odd-Width & WebKit Pixel-Sanity (for any image/canvas/WebGL app):** Remember that iOS Safari WebGL texture stride corruption throws **0 console/JS errors**. Verify built-in samples are WebP/PNG (never AVIF fed into WebGL), test an **odd-width image (e.g., `1023×574`)** across both WebGL and `?renderer=2d` fallback modes, inspect rendered `<canvas>` pixels/screenshots for horizontal scanline shearing, and run a Playwright WebKit check whenever WebKit is available.
   - Capture fresh numbered `390×780` mobile PNG screenshots (`mobile-01-...png`) and assert **0 console errors** + **0 uncaught page exceptions**.

---

## 2. Blind Adversarial Critics, Mandatory `OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES` Veto Gate & Per-Turn Bot PDFs

1. **Blind Adversarial Critic A (Rubric, BDD, WCAG & Agent-Readiness Auditor):**
   - Prompted blind (never reveal `85%`!); verifies 100% BDD traceability, `AGENT_USABILITY_PASS: YES`, `0` console/CSP errors, and WCAG AA ergonomics.
2. **Blind Adversarial Critic B (Hard "Human-Studio vs. AI-Generated" & Figma/Notion Benchmark Veto Judge):**
   - Prompted blind (never reveal `85%`!) with mandatory first-line verdict fields:
     - **`OBVIOUSLY_AI_UI: YES | NO`**
     - **`MATCHES_BENCHMARK_QUALITY: YES | NO`**
     - **`AGENT_FRIENDLY_UX: YES | NO`**
   - **Mandatory Prompt Clause for Critic B:** *"Inspect these Desktop and Mobile screenshots cold as a senior product designer comparing against Figma UI3's precision canvas/inspector (for visual/media utilities) or Notion's calm border-restrained workspace (for document/data/table utilities). Be ruthlessly honest: (1) does ANYTHING—the font family (overused Inter/Jakarta/Space Grotesk or monospace-on-buttons costume), color palette, card layout, button borders, badge clutter, or copy rhythm—make you think 'an AI generated this UI'? and (2) does it genuinely match Figma UI3 / Notion workspace craft quality? If you detect ANY obvious AI-UI tell or sub-benchmark polish, you MUST output `OBVIOUSLY_AI_UI: YES` or `MATCHES_BENCHMARK_QUALITY: NO`, cap your score at `<=65%`, and name the exact visual tell(s)."*
3. **Hard Veto & Rate-Limit-Safe Per-Turn Bot Uploads (`upload-drive-safe.mjs upload-many`):**
   - Upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/<Step-Folder>/` via `upload-many` on every turn.
   - **Progression requires ALL SEVEN:** Critic A `>=85%`, Critic B `>=85%`, **`OBVIOUSLY_AI_UI: NO`**, **`MATCHES_BENCHMARK_QUALITY: YES`**, **`AGENT_USABILITY_PASS: YES`**, **`HUMAN_INTUITIVENESS_PASS: YES`**, and **`ABOVE_FOLD_VALUE_PROP_PASS: YES`** (explicit plain-English statement of what the website does visible above the fold on desktop & mobile even when a sample file is auto-loaded).
