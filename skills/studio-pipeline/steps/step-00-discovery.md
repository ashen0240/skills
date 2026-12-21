# Step 00 (Optional): Niche & Keyword Opportunity Discovery

## When to Run
- Run `Step 00` whenever you want the agent to **hunt for and validate high-traffic web utility ideas** rather than supplying a locked idea prompt. *(Skip directly to `Step 01` when you already have a specific product idea.)*

## Actions (Expert Frameworks: *Ahrefs SERP Gap Mining*, *The Mom Test*, *7 Powers*)
1. **Mine 10–15 Raw Web Utility Angles -> Filter Down to Top 3–5 Ranked Opportunities:**
   - Hunt specifically for **"2008 Incumbent" High-Traffic Web Utilities** (like EasyBib, Smallpdf, Photopea, TinyPNG, Coolors) where search demand is huge (`100k–1M+/mo` category queries) yet current `#1–#3` Google results are slow, dated, ad-choked, or force clunky desktop downloads/paywalls.
2. **Score Every Candidate Against 6 Hard Filters (Reject Any Failure):**
   - **1. Web-Native Advantage ("Why Browser Beats Download"):** Zero-install browser URL is strictly superior to an iOS/desktop app (2-min workflow, instant link sharing, locked school/office laptops).
   - **2. Search Demand & Keyword Cluster:** Identifiable primary query + 5–10 long-tail sub-intent queries totaling `100k+/mo` searches.
   - **3. ChatGPT-Proof Tactile UI:** Interactive canvas/PDF/image/audio/video/visual-diff tool a text LLM prompt cannot replace.
   - **4. Low Ad-Blocker Audience:** Students, teachers, creators, marketers, general consumers, or office teams (~15–25% ad-block; avoid pure dev-only utilities).
   - **5. `$0/mo` Client-Side Free Tier:** Core free utility runs 100% in-browser (`Canvas`, `WASM`, `pdf.js`, `pdf-lib`) with clear B2B/power-user Server-Pro upgrade headroom.
   - **6. Early Legal, AdSense & `.com` Availability Pre-Check:**
     - Zero DMCA/copyright-ripping, zero COPPA under-13 traps, zero regulated YMYL medical/legal/financial advice liability, and 100% Google AdSense + Stripe/Paddle AUP eligible.
     - At least 2 clean `.com` names verified available via `perl -e 'alarm 4; exec @ARGV' whois -h whois.verisign-grs.com <name>.com | grep -iE "No match|Domain Name:"` + zero USPTO/Google software brand conflicts.

## Mandatory Drive PDF & `QA/Step-00-Discovery/Turn-N` Bot Reports
1. Create a temporary or batch discovery folder in `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) — or once the `#1` candidate is recommended, bootstrap `<ProductName>/`, `<ProductName>/Reels/`, and `<ProductName>/QA/Step-00-Discovery/` and write `.studio/drive-manifest.json` (`{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }`).
2. For **every critic turn (`Turn 1..3`)**, save and upload verbatim bot reports (`Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-00-Discovery/`.
3. Export `00A-Discovery.pdf` (scored Top 3–5 Comparison Matrix, live competitor URLs, Verisign `.com` receipts, Legal/AdSense pre-check, recommended `#1` pick) via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- All Top 3–5 candidates include `>=2` live weak-incumbent URLs, Verisign `.com` availability output, and Legal/AdSense pass receipts.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls` confirms `00A-Discovery.pdf` in `<productFolderId>` AND `Turn-N-Critic-*.pdf` reports in `QA/Step-00-Discovery/`.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (Portfolio Filter Rubric):** Audits all 6 hard filters, real SERP incumbents, `.com` WHOIS receipts, and Legal/AdSense safety -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform `$1M/yr` Portfolio Investor):** Attacks low-traffic toys, ChatGPT wrappers, or high-adblock dev traps -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both critics `>=85%`**.

## Human Gate (REQUIRED — 60 sec)
Pick 1 winning opportunity from `00A-Discovery.pdf` to advance into `Step 01` *(or pre-authorize auto-selecting the highest-scoring `#1` pick in `/goal` overnight runs)*.
