# Internal Reference: 2-Agent Exhaustive Browser QA Squad (`two-agent-browser-qa.md`)

Loaded ONLY by **`Step 06` (Local UI Build)**, **`Step 08` (`*.pages.dev` Staging QA)**, **`Step 09B` (Live `.com` Post-Deploy QA)**, or whenever the user requests standalone `post-deploy-qa` on any URL.

---

## 1. Spawn Two Independent `browser` Subagents in Parallel (Every Turn)

### Test Agent A — Desktop Exhaustive BDD, SEO, Brand Assets & GA4 Tester (`1440×900`, Light + Dark)
1. **Infrastructure, Headers, Brand Assets & GA4 Beacon Checks:**
   - Verify HTTP `200` on `/`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, `/apple-touch-icon.png`, `/manifest.webmanifest`, and `/og-image.png` (`1200×630`) — plus every pre-rendered SEO spoke route from `ARCHITECTURE.md` (both apex and `www` on live `.com`).
   - On deployed URLs (`*.pages.dev` / `.com`): verify `Content-Security-Policy` + `Strict-Transport-Security` headers, valid JSON-LD (`SoftwareApplication` + `FAQPage`, zero fake `aggregateRating`), zero leftover `localhost`/`pages.dev` strings on `.com`, and confirm **GA4 (`googletagmanager.com/gtag/js` + `/g/collect`)** is NOT blocked by CSP.
2. **Exhaustive Desktop Interactive Flows:**
   - Execute **100% of `Given / When / Then` BDD criteria** from `SPEC.md` end-to-end (`<2s` preloaded sample, upload/paste, every primary tool/tab, modals/drawers, real export/download, Organic Share Loop URL copy & reload restoration, Light <-> Dark toggle).
   - Verify keyboard-only accessibility (`Tab`, `Enter`, `Escape` on modals) and **zero color-only status badges**.
   - Capture numbered PNG screenshots (`desktop-01-preloaded.png`, `desktop-02-primary-flow.png`, ..., `desktop-dark.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

### Test Agent B — Mobile / iOS WebView Ergonomics & Adversarial "Break It" Tester (`390×844`)
1. **Dedicated Mobile & iOS In-App WebView Ergonomics (No Squished Desktop):**
   - Measure **0px horizontal overflow** across every DOM node (`minLeft >= 0`, `maxRight <= 390`).
   - Measure primary touch targets (**`>=44px`** height), mobile `<input>`/`<select>`/`<textarea>` computed `font-size` (**`>=16px`** to prevent iOS Safari auto-zoom), `touch-action: none` on draggable sliders, and `100dvh` + `env(safe-area-inset-bottom)` bottom-dock clearance.
   - Verify **zero desktop keyboard hints** (`Hold Space`, `⌘V`, `Press Esc`) leak onto mobile and zero overlapping toasts/chevrons/docks.
2. **Adversarial "Break It" Stress Pass:**
   - Submit blank inputs, malformed strings/URLs, oversized/corrupt/wrong-MIME files, spam rapid double-clicks, delete all items -> verify `Empty` state -> tap `Undo` -> verify restoration + auto-dismissed toast, and refresh mid-flow to confirm state persistence.
   - Capture numbered mobile PNG screenshots (`mobile-01-initial.png`, `mobile-02-primary-action.png`, `mobile-03-bottom-sheet.png`, `mobile-04-empty-undo.png`, `mobile-05-error-recovery.png`, `mobile-06-export-share.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

---

## 2. Mandatory Per-Turn Raw Bot Report PDFs in `QA/<Step-Folder>/` (NEVER SKIP)

To prove every QA bot and Critic bot genuinely ran across `Turn 1`, `Turn 2`, `Turn 3`:
1. Ensure `<stepQaFolderId>` exists inside `<qaFolderId>` (from `.studio/drive-manifest.json`):
   `gdrive mutate mkdir "<Step-Folder>" --parent <qaFolderId>` (e.g. `Step-06-UI-Build`, `Step-08-Staging-QA`, `Step-09B-Post-Deploy-QA`).
2. On **every turn `N` (`1`, `2`, `3`)**, save each bot's **unedited verbatim output** (including `Subagent conversationId`, `Timestamp`, `Turn N`, raw measurements/defects, and embedded screenshots) and upload all 4 individual PDFs to `<stepQaFolderId>` (**NEVER overwrite Turn 1 when uploading Turn 2**):
   - `Turn-<N>-Browser-QA-Desktop.pdf` (`--landscape`, Test Agent A verbatim report + Desktop screenshots)
   - `Turn-<N>-Browser-QA-Mobile.pdf` (`--landscape`, Test Agent B verbatim report + Mobile screenshots)
   - `Turn-<N>-Critic-A-Rubric.pdf` (Critic A verbatim rubric grading + score)
   - `Turn-<N>-Critic-B-Freeform.pdf` (Critic B verbatim cold-user attack + score)
3. **Dual-Critic Threshold:** Fix every defect and repeat (`Turn N+1`) until **BOTH Critic A and Critic B score `>=85%`** (max 3 turns).
4. **Automated Gate Check:** Run `gdrive readonly ls <stepQaFolderId>` to confirm every `Turn-N-*.pdf` bot report is live in Google Drive alongside the step's main Landscape Visual Proof PDF in `<productFolderId>`.
