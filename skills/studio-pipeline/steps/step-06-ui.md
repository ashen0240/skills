# Step 6: Build UI, Onboarding & All 4 States

## Context to Load
- ONLY Step 3's locked Design Tokens + `src/core/` public interfaces.

## Actions
1. Build every MVP screen using the locked CSS tokens (Light + Dark mode parity).
2. Implement all 4 states (`Empty`, `Loading`, `Error`, `Populated`) + confirmation prompts on destructive actions + Undo toast where applicable.
3. Build instant first-60-seconds onboarding (preloaded realistic sample so users get the "Aha!" moment immediately, zero blank walls).
4. Ensure unmistakable 2-second clarity (clear title/subtitle telling a stranger what the app does).

## Automated Gate (Objective Pass/Fail)
- `npm run lint && npm run build && npm test` exit `0`.
- Live `browser` subagent opens Desktop (`1440×900`, Light + Dark) and Mobile (`390×844`):
  - **0 console errors** and **0 uncaught page exceptions**.
  - **0px horizontal page overflow** on mobile.
  - Every primary interactive button/control is actually clicked and verified working.

## Fresh Critic Subagent Rubric (Mandatory 2-Round Loop)
- **Round 1:** Fresh browser UI Critic inspects live Desktop + Mobile views and writes a harsh defect log (truncation, overlap, cramped touch targets <44px, ambiguous labels, dead space, low-contrast swatches).
- **Fix + Round 2:** Fix every P0/P1 defect, then re-verify in Round 2 until 100% PASS.
- Output a **10-Second Visual Gallery** artifact (Desktop + Mobile screenshots) so the human can sign off without clicking through manually.

## Human Gate (15 sec)
Glance at the Visual Gallery and flag any taste tweaks.
