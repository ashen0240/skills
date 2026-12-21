# Step 7: Monetization, Security & Observability Wiring

## Context to Load
- ONLY `Processes` tab `t.advzmr6mttyc` (Backend & Hosting Guide) + `Accounts` sheet (`1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`).

## Actions
1. Wire **Cloudflare Web Analytics** (1-click auto-install via Cloudflare MCP, `$0/mo`, zero cookies).
2. Wire **Google Analytics 4 (GA4)** via `gtag` with custom feature events (`app_open`, `tab_switched`, core actions, exports).
3. Wire feedback/support routing (`feedback@<domain>.com` via Cloudflare Email Routing or Formspree) visible in the footer.
4. If backend/paid features exist: enable Supabase RLS on Day 1, keep `service_role` & payment keys server-only, add SSRF/rate-limit/input-size guards, and confirm Spend Cap ON.
5. Log all new services/URLs in the `Accounts` Google Sheet (NEVER store raw passwords or API keys).

## Automated Gate (Objective Pass/Fail)
- Zero secrets found in git or `dist/` client bundle.
- Live API routes reject private IPs / oversized payloads / malformed inputs.
- GA4 `gtag` and Cloudflare Web Analytics confirmed enabled.

## Fresh Critic Subagent Rubric
Spawn a fresh Security Critic to check for DevTools paywall bypass, unauthenticated write paths, SSRF, or unbounded API spend.

## Human Gate (30 sec)
Confirm billing caps are ON (and test sandbox checkout if paid).
