#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Automated Step 11 SEO DNS & IndexNow Setup (`studio-pipeline` v7.9).
 *
 * Usage:
 *   node ~/repos/skills/scripts/setup-seo-dns.mjs <appDir> [--gsc-token "google-site-verification=..."] [--dry-run]
 *
 * Actions:
 *   1. Reads `seo-routes.json` from `<appDir>` to resolve canonical domain & IndexNow key.
 *   2. Resolves Cloudflare Zone ID via `$CLOUDFLARE_API_TOKEN` (`GET /client/v4/zones?name=<domain>`).
 *   3. Checks existing TXT records for `google-site-verification=...`; if `--gsc-token` is provided
 *      and not yet present, creates the Cloudflare TXT record (`ttl: 1`) and verifies propagation via `dig @1.1.1.1`.
 *   4. Verifies live HTTP 200 on `/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and `/<indexNowKey>.txt`.
 *   5. Runs `ping-indexnow.mjs` to push all public URLs to Bing, DuckDuckGo, Yahoo, Ecosia, Copilot, and Yandex.
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

function getFlag(name) {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) return args[idx + 1];
  const eq = args.find((a) => a.startsWith(`${name}=`));
  return eq ? eq.slice(name.length + 1) : '';
}

const gscTokenRaw = getFlag('--gsc-token').replace(/^["']|["']$/g, '').trim();
const appDirArg = args.find((a) => !a.startsWith('--') && a !== gscTokenRaw) || '.';
const appDir = resolve(process.cwd(), appDirArg);
const seoRoutesPath = resolve(appDir, 'seo-routes.json');

if (!existsSync(seoRoutesPath)) {
  console.error(`[setup-seo-dns] Missing ${seoRoutesPath}`);
  process.exit(1);
}

const seoConfig = JSON.parse(readFileSync(seoRoutesPath, 'utf8'));
const siteUrl = (process.env.VITE_SITE_URL || seoConfig.siteUrl || '').replace(/\/+$/, '');
if (!siteUrl || siteUrl.includes('example.com') || siteUrl.includes('pages.dev')) {
  console.error(`[setup-seo-dns] Refusing non-production siteUrl "${siteUrl}".`);
  process.exit(1);
}

const domain = new URL(siteUrl).host.replace(/^www\./, '');
const indexNowKey = process.env.INDEXNOW_KEY || seoConfig.indexNowKey || '';
const cfToken = process.env.CLOUDFLARE_API_TOKEN || '';

async function cfRequest(path, options = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${cfToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(`Cloudflare API ${path} failed (${res.status}): ${JSON.stringify(json.errors || json)}`);
  }
  return json.result;
}

async function checkEndpoint(url) {
  const res = await fetch(url, { redirect: 'follow' });
  const text = await res.text();
  return { url, status: res.status, ok: res.ok, bytes: text.length, text };
}

function digTxt(host) {
  try {
    return execFileSync('dig', ['+short', 'TXT', host, '@1.1.1.1'], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

async function main() {
  console.log(`[setup-seo-dns] Target: ${domain} (${siteUrl})${dryRun ? ' [DRY RUN]' : ''}`);

  // 1. Cloudflare DNS TXT verification check / upsert
  if (!cfToken) {
    console.warn('[setup-seo-dns] CLOUDFLARE_API_TOKEN not set — skipping Cloudflare DNS TXT step.');
  } else {
    const zones = await cfRequest(`/zones?name=${encodeURIComponent(domain)}`);
    const zone = zones[0];
    if (!zone) {
      console.warn(`[setup-seo-dns] Cloudflare zone not found for ${domain}.`);
    } else {
      console.log(`[setup-seo-dns] Cloudflare Zone ID: ${zone.id} (${zone.status})`);
      const txtRecords = await cfRequest(`/zones/${zone.id}/dns_records?type=TXT&name=${encodeURIComponent(domain)}`);
      const existingGsc = txtRecords.filter((r) => String(r.content || '').includes('google-site-verification='));

      if (gscTokenRaw) {
        const normalizedToken = gscTokenRaw.startsWith('google-site-verification=')
          ? gscTokenRaw
          : `google-site-verification=${gscTokenRaw}`;
        const alreadyPresent = existingGsc.some((r) => String(r.content || '').replace(/^"|"$/g, '') === normalizedToken);
        if (alreadyPresent) {
          console.log(`[setup-seo-dns] GSC TXT record already present: ${normalizedToken}`);
        } else if (dryRun) {
          console.log(`[setup-seo-dns] DRY RUN: would add TXT ${domain} -> ${normalizedToken}`);
        } else {
          const created = await cfRequest(`/zones/${zone.id}/dns_records`, {
            method: 'POST',
            body: JSON.stringify({ type: 'TXT', name: domain, content: normalizedToken, ttl: 1 }),
          });
          console.log(`[setup-seo-dns] Added Cloudflare TXT record (${created.id}): ${normalizedToken}`);
          await new Promise((r) => setTimeout(r, 2000));
          const resolved = digTxt(domain);
          console.log(`[setup-seo-dns] dig @1.1.1.1 TXT ${domain}:\n${resolved || '(pending propagation)'}`);
        }
      } else if (existingGsc.length > 0) {
        console.log(`[setup-seo-dns] Existing GSC TXT record found: ${existingGsc.map((r) => r.content).join(', ')}`);
      } else {
        console.warn(`[setup-seo-dns] NO google-site-verification TXT record found on ${domain}. Pass --gsc-token "google-site-verification=..." to add it.`);
      }

      // Ensure _dmarc.<domain> TXT record exists (prevents spoofing & supports hello@<domain> Email Routing)
      const dmarcHost = `_dmarc.${domain}`;
      const existingDmarc = await cfRequest(`/zones/${zone.id}/dns_records?type=TXT&name=${encodeURIComponent(dmarcHost)}`);
      if (existingDmarc.length > 0) {
        console.log(`[setup-seo-dns] Existing DMARC TXT found: ${existingDmarc[0].content}`);
      } else if (dryRun) {
        console.log(`[setup-seo-dns] DRY RUN: would add TXT ${dmarcHost} -> v=DMARC1; p=none; rua=mailto:hello@${domain}`);
      } else {
        await cfRequest(`/zones/${zone.id}/dns_records`, {
          method: 'POST',
          body: JSON.stringify({ type: 'TXT', name: dmarcHost, content: `v=DMARC1; p=none; rua=mailto:hello@${domain}`, ttl: 1 }),
        });
        console.log(`[setup-seo-dns] Added Cloudflare DMARC TXT record: ${dmarcHost}`);
      }

      // Ensure hello@<domain> -> STUDIO_OWNER_EMAIL Cloudflare Email Routing rule exists
      const destEmail = (process.env.STUDIO_OWNER_EMAIL || 'ashen0246@gmail.com').trim().toLowerCase();
      const helloAddr = `hello@${domain}`;
      if (!dryRun) {
        try {
          // Best-effort enable Email Routing DNS + zone flag (requires Zone Settings:Edit)
          await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/email/routing/dns`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
          });
          await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/email/routing/enable`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
          });
          const rulesRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/email/routing/rules`, {
            headers: { Authorization: `Bearer ${cfToken}` },
          });
          if (rulesRes.ok) {
            const rulesJson = await rulesRes.json();
            const hasHello = (rulesJson.result || []).some((r) =>
              (r.matchers || []).some((m) => String(m.value || '').toLowerCase() === helloAddr),
            );
            if (hasHello) {
              console.log(`[setup-seo-dns] Email Routing rule already exists: ${helloAddr} -> ${destEmail}`);
            } else {
              const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/email/routing/rules`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: `Forward ${helloAddr} to studio inbox`,
                  enabled: true,
                  matchers: [{ type: 'literal', field: 'to', value: helloAddr }],
                  actions: [{ type: 'forward', value: [destEmail] }],
                }),
              });
              if (createRes.ok) {
                console.log(`[setup-seo-dns] Created Cloudflare Email Routing rule: ${helloAddr} -> ${destEmail}`);
              }
            }
          }
        } catch (err) {
          console.warn(`[setup-seo-dns] Email Routing check skipped: ${err.message}`);
        }
        try {
          const eoRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/settings/email_obfuscation`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ value: 'off' }),
          });
          if (eoRes.ok) {
            console.log(`[setup-seo-dns] Disabled Cloudflare email_obfuscation (prevents /cdn-cgi/l/email-protection 404s in GSC).`);
          }
        } catch (err) {
          console.warn(`[setup-seo-dns] email_obfuscation update skipped: ${err.message}`);
        }
        try {
          const rumRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone.id}/settings/rum`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ value: 'off' }),
          });
          if (rumRes.ok) {
            console.log(`[setup-seo-dns] Disabled Cloudflare Web Analytics RUM auto-injection (prevents CSP-violating beacon.min.js).`);
          }
        } catch (err) {
          console.warn(`[setup-seo-dns] RUM disable skipped: ${err.message}`);
        }
      }
    }
  }

  // 2. Live SEO endpoints check
  const urlsToCheck = [
    `${siteUrl}/`,
    `${siteUrl}/robots.txt`,
    `${siteUrl}/sitemap.xml`,
    `${siteUrl}/llms.txt`,
  ];
  if (indexNowKey) urlsToCheck.push(`${siteUrl}/${indexNowKey}.txt`);

  let endpointFailures = 0;
  for (const url of urlsToCheck) {
    const res = await checkEndpoint(url);
    const extra = url.endsWith('/sitemap.xml')
      ? ` (${(res.text.match(/<loc>/g) || []).length} URLs)`
      : '';
    console.log(`[setup-seo-dns] ${res.ok ? 'OK  ' : 'FAIL'} HTTP ${res.status} ${url}${extra}`);
    if (!res.ok) endpointFailures++;
  }

  // 3. IndexNow batch push
  if (indexNowKey) {
    const pingScript = resolve(__dirname, 'ping-indexnow.mjs');
    const pingArgs = [pingScript, appDir, ...(dryRun ? ['--dry-run'] : [])];
    const out = execFileSync(process.execPath, pingArgs, { encoding: 'utf8' }).trim();
    console.log(out);
  } else {
    console.warn('[setup-seo-dns] Missing indexNowKey in seo-routes.json — skipping IndexNow push.');
  }

  if (endpointFailures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[setup-seo-dns] Error: ${err.message}`);
  process.exit(1);
});
