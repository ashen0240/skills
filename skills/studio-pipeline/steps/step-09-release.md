# Step 9: Legal, Storefront & Release Prep

## Context to Load
- ONLY the matching Platform Add-On tab (`Web App Add-On` `t.4s5tfhpd4acr` or `iOS App Add-On` `t.one9m2sc16p`).

## Actions
1. Publish live `/privacy/`, `/terms/`, and `/sitemap.xml` using the final `.com` domain.
2. Verify Open Graph (`og:title`, `og:description`, `og:image`) and Twitter Card previews.
3. Submit domain + sitemap to Google Search Console (DNS TXT verify via Cloudflare).
4. Document exact deploy + 1-click rollback steps in `README.md`.
5. Save release checklist to Project Doc tab `Launch Prep`.

## Automated Gate (Objective Pass/Fail)
- `curl -I` confirms HTTP `200` on `/`, `/privacy/`, `/terms/`, `/sitemap.xml` over HTTPS (apex + `www`).
- Zero broken asset links or old staging domain references (`.app` / `localhost`).

## Fresh Critic Subagent Rubric
Fresh Launch Critic checks landing page copy: *"Can a first-time visitor from TikTok/Reels understand what this app does and get value in under 5 seconds?"*

## Human Gate (30 sec)
Final glance and press Deploy / Submit.
