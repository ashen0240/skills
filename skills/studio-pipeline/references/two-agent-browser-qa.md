# Internal Reference: 2-Agent Exhaustive Browser QA Squad (`two-agent-browser-qa.md` — v7.1)

Loaded ONLY by **`Step 06` (Local UI Build)**, **`Step 08` (`*.pages.dev` Staging QA)**, **`Step 11` (Live `.com` Post-Deploy QA)**, **`Step 15` (Monetization & Scale QA)**, or standalone post-deploy QA requests.

---

## 1. Spawn Two Independent `browser` Subagents in Parallel (Every Turn)

### Test Agent A — Desktop Exhaustive BDD, SEO, Brand Assets & GA4 Tester (`1440×900`, Light + Dark)
1. **Infrastructure, Headers, Brand Assets & GA4 Beacon Checks:**
   - Verify HTTP `200` on `/`, every pre-rendered SEO spoke route in `seo-routes.json`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, `/apple-touch-icon.png`, `/manifest.webmanifest`, and `/og-image.png` (`1200×630`) — testing both apex and `www` redirect on live `.com`.
   - On deployed URLs (`*.pages.dev` / `.com`): verify `Content-Security-Policy` + `Strict-Transport-Security` headers, valid JSON-LD (`SoftwareApplication` + `FAQPage`, zero fake `aggregateRating`), zero leftover `localhost`/`pages.dev` strings on `.com`, and confirm **GA4 (`googletagmanager.com/gtag/js` + `/g/collect`)** is NOT blocked by CSP.
2. **Exhaustive Desktop Interactive Flows:**
   - Execute **100% of `Given / When / Then` BDD criteria** from `SPEC.md` end-to-end (`<2s` preloaded sample, upload/paste, every primary tool/tab, modals/drawers, real export/download, Organic Share Loop URL copy & reload restoration, Light <-> Dark toggle).
   - Verify keyboard-only accessibility (`Tab`, `Enter`, `Escape` on modals) and **zero color-only status badges**.
   - Capture numbered PNG screenshots (`desktop-01-preloaded.png`, `desktop-02-primary-flow.png`, ..., `desktop-dark.png`) and assert **0 console errors** + **0 uncaught page exceptions**.
   - **`webview_browser` Unclipped Framebuffer & File-Input Rules:**
     - Assert responsive layout metrics at `1440×900` (Desktop) and `390×844` + `390×670` in-app WebView (Mobile), then set viewport to **`1280×800` (Desktop)** and **`390×780` (Mobile)** before calling `page.screenshot()` so `webview_browser`'s `1280×800` framebuffer ceiling never crops right sidebars or bottom bars! Always capture **fresh screenshots on every turn** (never reuse Turn 1 PNGs on Turn 2), and reset theme/`localStorage` at the end of each script.
     - For file-upload tests inside `browser` subagents, pass inline `{ name, mimeType, buffer: Buffer.from(...) }` directly to `locator('input[type="file"]').setInputFiles(...)` (works deterministically across nested subagents without `browser_sandbox/uploads` path issues).

### Test Agent B — Mobile / iOS WebView Ergonomics & Adversarial "Break It" Tester (`390×844`)
1. **Dedicated Mobile & iOS In-App WebView Ergonomics (No Squished Desktop):**
   - Measure **0px horizontal overflow** across every DOM node (`minLeft >= 0`, `maxRight <= 390`).
   - Measure primary touch targets (**`>=44px`** height), mobile `<input>`/`<select>`/`<textarea>` computed `font-size` (**`>=16px`** to prevent iOS Safari auto-zoom), `touch-action: none` on draggable sliders, and `100dvh` + `env(safe-area-inset-bottom)` bottom-dock clearance.
   - Verify **zero desktop keyboard hints** (`Hold Space`, `⌘V`, `Press Esc`) leak onto mobile and zero overlapping toasts/chevrons/docks.
2. **Adversarial "Break It" Stress Pass:**
   - Submit blank inputs, malformed strings/URLs, oversized/corrupt/wrong-MIME files, spam rapid double-clicks, delete all items -> verify `Empty` state -> tap `Undo` -> verify restoration + auto-dismissed toast, and refresh mid-flow to confirm state persistence.
   - Capture numbered mobile PNG screenshots (`mobile-01-initial.png` .. `mobile-06-export-share.png`) and assert **0 console errors** + **0 uncaught page exceptions**.

---

## 2. Blind Adversarial Critics & Per-Turn Raw Bot PDFs (`upload-drive-safe.mjs`)

1. **Blind Adversarial Critic Rule:** When spawning Critic A & Critic B to inspect the screenshots + QA logs, **NEVER reveal the `85%` passing threshold** — instruct both critics: *"Assume at least 3 concrete UI, mobile-ergonomics, or QA flaws exist in these screenshots and logs; find every one before assigning an honest 0–100 score."*
2. **Rate-Limit-Safe Per-Turn Bot Uploads:** Use `node ~/repos/skills/scripts/upload-drive-safe.mjs` to create `<Step-Folder>` inside `<qaFolderId>` and upload all **4 verbatim bot report PDFs** on **every turn `N` (`1`, `2`, `3`)** (**NEVER overwrite Turn 1 when uploading Turn 2**):
   - `Turn-<N>-Browser-QA-Desktop.pdf` (`--landscape`) · `Turn-<N>-Browser-QA-Mobile.pdf` (`--landscape`)
   - `Turn-<N>-Critic-A-Rubric.pdf` · `Turn-<N>-Critic-B-Freeform.pdf`
3. Fix every defect and repeat (`Turn N+1`) until **BOTH Critic A and Critic B score `>=85%`** (max 3 turns), then verify with `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>`.
