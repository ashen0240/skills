---
name: post-deploy-qa
description: >-
  Exhaustive 2-Agent UI & Post-Deploy Live Test Squad + Dual-Critic Sign-Off
  (>=85%, v5.0). Use after any UI build (Step 6), staging deploy (Step 8), or
  live .com production release (Step 9) to exhaustively test Desktop +
  Mobile/iOS WebView ergonomics, adversarial edge cases, live HTTP/CSP/SEO/GA4
  beacons, and upload flow-by-flow Landscape screenshot proof PDFs to Google
  Drive via .studio/drive-manifest.json.
---

# Post-Deploy & Exhaustive UI QA Skill v5.0 (2-Agent Test Squad + Dual-Critic)

Invoke this skill whenever verifying a local production preview (**Step 6** -> `06-UI-Build.pdf`), a `https://<project>.pages.dev` staging deploy (**Step 8** -> `08-QA-Visual-Gallery.pdf`), or a live `https://<domain>.com` production release (**Step 9** -> `09-Release.pdf`).

Read `.studio/drive-manifest.json` (`productFolderId`, `execSummaryFileId`) and Step 2's `SPEC.md` (`Given / When / Then` BDD acceptance criteria) before launching the squad.

## The 2-Agent Exhaustive Test Squad (Spawn in Parallel via `browser` Subagents)

### Test Agent A — Desktop Exhaustive BDD & Live Infrastructure Tester (`1440×900`, Light + Dark)
1. **Live HTTP, Security Header, SEO & Beacon Checks (when testing `*.pages.dev` or `.com`):**
   - Verify HTTP `200` over HTTPS + `Content-Security-Policy` / `Strict-Transport-Security` headers on `/`, `/privacy/`, `/terms/`, `/about/`, `/contact/`, `/robots.txt`, and `/sitemap.xml` (both apex and `www` on `.com`).
   - Confirm latest JS bundle hash is served, valid JSON-LD (`SoftwareApplication` + `FAQPage`, zero fake `aggregateRating`) is present in HTML, and `gtag.js` + `cloudflareinsights.com` network requests are **not** blocked by CSP.
2. **Exhaustive Desktop Interactive Flows:**
   - Execute **100% of `Given / When / Then` BDD criteria** from `SPEC.md` end-to-end (preloaded sample, file upload/paste, every primary control/tab, modal/drawer open & close, real file export/download, Organic Share Loop link copy & reload restoration, Light <-> Dark mode toggle).
   - Test keyboard-only accessibility (`Tab`, `Enter`, `Escape` on modals) and verify **zero color-only status indicators**.
   - Capture numbered **flow-by-flow PNG screenshots** (`desktop-01-preloaded.png`, `desktop-02-primary-flow.png`, ..., `desktop-dark.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

### Test Agent B — Mobile / iOS WebView Ergonomics & Adversarial "Break It" Tester (`390×844`)
1. **Dedicated Mobile & iOS In-App WebView Ergonomics (No Squished Desktop):**
   - Measure **0px horizontal overflow** across all DOM nodes (`minLeft >= 0`, `maxRight <= 390`).
   - Measure primary interactive touch targets (**`>=44px`** height), mobile `<input>`/`<select>`/`<textarea>` computed `font-size` (**`>=16px`** to prevent iOS Safari auto-zoom), `touch-action: none` on draggable sliders, and `100dvh` + `env(safe-area-inset-bottom)` bottom-dock clearance.
   - Verify **zero desktop keyboard hints** (`Hold Space`, `⌘V`, `Press Esc`) appear on mobile and zero overlapping toasts/chevrons/docks.
2. **Adversarial "Break It" Stress Pass:**
   - Submit blank inputs, malformed strings/URLs, oversized/corrupt/wrong-MIME files, rapid double-clicks, delete all items -> verify `Empty` state -> tap `Undo` -> verify full restoration + auto-dismissed toast, and refresh mid-flow to verify persistence.
   - Capture numbered **flow-by-flow mobile PNG screenshots** (`mobile-01-initial.png`, `mobile-02-primary-action.png`, `mobile-03-bottom-sheet.png`, `mobile-04-empty-undo.png`, `mobile-05-error-recovery.png`, `mobile-06-export-share.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

## Dual-Critic Sign-Off Gate (Required: >=85% from BOTH Critics)
Once Test Agents A & B return their logs and PNG screenshots, spawn **2 fresh isolated critics** (both visually inspect the rendered PNGs via `read_file`):
- **Critic A (QA & BDD Traceability Rubric):** Verifies 100% of `SPEC.md` BDD criteria map to both a passing test and a numbered screenshot, 0 console/CSP errors, 0px mobile overflow, `>=44px` hitboxes, and all legal/SEO routes live -> `Confidence: X%`.
- **Critic B (Freeform Harsh Real-World User):** Inspects every Desktop & Mobile screenshot cold and attacks any awkward text wrap, clipped label, low contrast, sluggish/confusing flow, or desktop-squished control -> `Confidence: X%`.
- Fix every P0/P1 defect, rebuild/redeploy, and re-run the failing test agent until **both critics >=85%** (max 3 loops).

## Mandatory Landscape Visual Proof PDF & Google Drive Verification
1. Assemble the caller step's Markdown deck (`docs/steps/06-UI-Build.md`, `docs/steps/08-QA-Visual-Gallery.md`, or `docs/steps/09-Release.md`) embedding:
   - **BDD Traceability Matrix** (`BDD ID` -> `Automated Test` -> `Desktop/Mobile Screenshot #` -> `PASS`)
   - **Every numbered Desktop & Mobile PNG screenshot** (`![Caption](../screenshots/<step>/<file>.png)`)
   - **Raw console, DOM measurement, and `curl -I` HTTP/CSP logs** + **Dual-Critic Round 1 -> Final revision diff log**
2. Render in **Landscape** (NEVER `--print-to-pdf` a live interactive app HTML directly) and upload using `.studio/drive-manifest.json`:
   ```bash
   node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <deck.md> <out.pdf> "<Product> — <Step Title>" --landscape
   gdrive mutate upload <out.pdf> --parent <productFolderId>   # or gdrive mutate update <existingFileId> <out.pdf>
   gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
   gdrive readonly ls <productFolderId>
   ```
