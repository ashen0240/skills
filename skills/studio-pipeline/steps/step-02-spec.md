# Step 2: Feature Spec & Scope Lock

## Context to Load
- ONLY Step 1's `Brief` (`BRIEF.md` or `Brief` tab).
- Goal: Guarantee **(1) Feature Completeness** (no missing expected table-stakes) and **(2) Effortless Usability & Predictable Behavior** (every feature is self-evident and works as expected).

## Mandatory Sections
1. **5-Second First Impression & Core Loop ("Finish the Job"):**
   - Map the 1 primary user loop: *Land from Google/Reels -> Instant Action (<5s, zero login) -> Complete Deliverable*.
   - Never stop halfway at a diagnosis — the user must leave with a finished output (downloaded file, copied fix, exported image/PDF).
2. **Feature Completeness — Kano Model & Competitor Parity Table:**
   - Pull the top features from the >=3 competitors in Step 1 and explicitly mark every one **`Match`**, **`Beat`**, or **`Intentionally Cut (reason)`** so no table-stakes feature is ever forgotten.
   - Bucket every v1 feature using **Noriaki Kano's Model**:
     - **Table Stakes (Must-Haves):** Expected basics (drag-and-drop, paste, undo, mobile touch support, export/download, clear/reset).
     - **Differentiators:** Where we clearly beat the #1 competitor.
     - **Delighters:** The shareable "Aha!" hook.
   - Keep v1 focused (**1–3 clean surfaces**, zero "airplane cockpit" clutter); push extras to `BACKLOG.md`.
3. **Usability & Expected Behavior (*Don't Make Me Think* + Nielsen + BDD):**
   - **3-Second Self-Evident Rule (Steve Krug):** Every primary control must be immediately clear without reading instructions or tooltips; preload a realistic demo so there is no dead blank state.
   - **Nielsen Error Prevention & Forgiveness:** Sensible defaults, instant Undo, confirmation on destructive actions, plain-English recoverable errors.
   - **Testable Acceptance Criteria (`Given / When / Then`)** for EVERY v1 feature (e.g., *Given a user uploads a PNG on mobile, When they drag the slider, Then vertical scroll locks and the split updates smoothly*). These flow directly into Step 5 unit tests and Step 6/8 browser QA.
4. **State × Action Matrix & All 4 UI States:**
   - For every core entity: full CRUD + Undo/Reset + Reload persistence across all states.
   - Explicitly define `Empty` (or preloaded sample), `Loading`, `Error`, and `Populated` + bad/oversized input handling.
5. **High-Traffic Hybrid Spec (Ad Slots + Free vs. Pro + Viral Share Loop):**
   - Reserve 1–2 clean, non-intrusive ad zones in the layout (turned on only after traffic scales; never placed next to primary "Download" buttons per Google AdSense accidental-click policy).
   - Bake in **1 effortless organic share hook** (shareable URL state like `?z=...`, or a subtle optional `Made with <domain>.com` footer on exported cards).
   - Define exact Free (client-side, `$0` cost, zero login) vs. Pro (ad-free + batch/unlimited + Pro exports) split, explicitly flagging which Pro logic runs server-side to prevent DevTools bypass.
6. **Upfront GA4 Event Spec (5–8 Events):**
   - Lock exact custom GA4 event names (`app_open`, primary actions, exports, tab switches, errors) before coding.

## Output
- Project Doc tab `Spec & MVP` + local `BACKLOG.md`.

## Automated Gate (Objective Pass/Fail)
- Competitor Feature Parity table present with zero unaccounted table-stakes.
- Every v1 feature has concrete `Given / When / Then` acceptance criteria.
- Every core entity has all 4 UI states + State × Action coverage + upfront GA4 event list.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Structured Rubric Auditor):** Verifies Kano/competitor parity, complete 4-state + State × Action matrices, concrete `Given/When/Then` criteria, server/client Pro split, and GA4 events -> `Confidence: X%`.
- **Critic B (Freeform Impatient User — *Don't Make Me Think*):** Walks through the spec as a distracted first-time user on a phone; flags anything confusing, missing, redundant, or half-finished -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate exact disagreement to the human.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 3A once the Automated Gate and Dual-Critic >=80% Gate pass (only escalates to human if 3 revision loops fail to reach >=80%).
