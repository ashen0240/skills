---
name: post-deploy-qa
description: >-
  Exhaustive 2-Agent UI & Post-Deploy Live Test Squad + Dual-Critic Sign-Off
  (>=85%). Use after any UI build (Step 6), staging deploy (Step 8), or live
  .com production release (Step 9) to exhaustively test Desktop + Mobile/iOS
  WebView ergonomics, adversarial edge cases, live HTTP/SEO/GA4 beacons, and
  generate flow-by-flow screenshot proof PDFs.
---

# Post-Deploy & Exhaustive UI QA Skill (2-Agent Test Squad + Dual-Critic)

Use this skill whenever verifying a local build, `*.pages.dev` staging deploy, or live `https://<domain>.com` production release.

## The 2-Agent Exhaustive Test Squad (Run in Parallel via `browser` Subagents)

### Test Agent A — Desktop Exhaustive & Live Production Smoke Tester (`1440×900`, Light + Dark)
1. **Live Production Infrastructure Checks (if deployed URL):**
   - Verify HTTP `200` over HTTPS on `/`, `/privacy/`, `/terms/`, `/about/`, `/robots.txt`, `/sitemap.xml` (apex + `www`).
   - Confirm newly deployed JS bundle hash is live, JSON-LD `SoftwareApplication` + `FAQPage` exist in HTML, and `gtag.js` + `cloudflareinsights.com` beacons are not blocked by CSP.
2. **Exhaustive Desktop Interactive Flows:**
   - Execute **EVERY `Given / When / Then` BDD criterion** from `SPEC.md` end-to-end (preloaded demo, file upload/paste, primary actions, modal/drawer open & close, real file export/download, organic share link copy/reload persistence, Dark <-> Light toggle).
   - Test keyboard-only navigation (`Tab`, `Enter`, `Escape` on modals) and verify zero color-only status indicators.
   - Capture numbered **flow-by-flow screenshots** (`desktop-01-initial.png`, `desktop-02-action.png`, ..., `desktop-dark.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

### Test Agent B — Mobile / iOS WebView & Adversarial "Break It" Tester (`390×844`)
1. **Dedicated Mobile & iOS In-App WebView Ergonomics:**
   - Measure **0px horizontal overflow** across all DOM nodes (`minLeft >= 0`, `maxRight <= 390`).
   - Measure primary touch targets (`>=44px` height), mobile `<input>` font-size (`>=16px` to prevent iOS Safari auto-zoom), `touch-action: none` on draggable sliders, and `100dvh` / `safe-area-inset-bottom` dock clearance.
   - Verify **zero desktop keyboard hints** (`Hold Space`, `⌘V`) leak onto mobile and zero overlapping toasts/chevrons/docks.
2. **Adversarial "Break It" Stress Pass:**
   - Submit blank inputs, malformed strings, oversized/wrong-type files, spam rapid double-clicks, delete all items -> verify Empty State -> click Undo -> verify full restoration, and refresh mid-flow to verify persistence.
   - Capture numbered **flow-by-flow mobile screenshots** (`mobile-01-initial.png`, `mobile-02-action.png`, `mobile-03-empty.png`, `mobile-04-error.png`, `mobile-05-export.png`).
   - Assert **0 console errors** and **0 uncaught page exceptions**.

## Dual-Critic Sign-Off Gate (Required: >=85% from BOTH Critics)
After Test Agents A & B return their logs and screenshots, spawn **2 fresh critics**:
- **Critic A (QA & BDD Rubric Auditor):** Verifies 100% of Step 2 BDD criteria have both a passing test and a matching screenshot, 0 console errors, 0px mobile overflow, and all live routes/beacons pass -> `Confidence: X%`.
- **Critic B (Freeform Harsh Real-World User):** Inspects every Desktop & Mobile screenshot cold and flags any awkward wrapping, clipping, confusing label, or broken flow -> `Confidence: X%`.
- Fix any P0/P1 defect, redeploy, and re-run the failing test agent until **both critics >=85%** (max 3 loops).

## Output Artifact
- Build a Landscape Visual Proof PDF (`08-QA-Visual-Gallery.pdf` or `09-Post-Deploy-QA.pdf`) with the **BDD Traceability Matrix** + every Desktop & Mobile flow screenshot + raw console/HTTP logs + Dual-Critic revision log via `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <deck.md> <out.pdf> "<Title>" --landscape` and upload to `My Drive > work > Products/<ProductName>/`.
