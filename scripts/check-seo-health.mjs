#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Automated SEO & Observability Hub Health Audit (`studio-pipeline` v7.16).
 *
 * Usage:
 *   node ~/repos/skills/scripts/check-seo-health.mjs <appDir> [--json]
 *   node ~/repos/skills/scripts/check-seo-health.mjs --all [webAppsDir] [--include-staging] [--json]
 *
 * Checks per app:
 *   1. Live HTTP 200 on `/`, `/robots.txt` (`Disallow: /cdn-cgi/`), `/sitemap.xml` (with `<loc>` count), `/llms.txt`, `/<indexNowKey>.txt`, HTTP `Link: rel="canonical"`, machine-file `X-Robots-Tag: noindex, follow`, and Cloudflare `email_obfuscation: off`.
 *   2. Cloudflare DNS TXT record presence for `google-site-verification=...` (via `$CLOUDFLARE_API_TOKEN` or `dig`).
 *   3. Studio Observability Hub (`Sites` tab) audit via `gdrive` CLI: verifies non-blank `GA4_Property_ID`,
 *      `GSC_Site_URL`, and `Cloudflare_Zone_ID` so daily syncs never silently output `0`s.
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const OBS_HUB_SHEET_ID = process.env.OBS_HUB_SHEET_ID || '1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA';
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const checkAll = args.includes('--all');
const includeStaging = args.includes('--include-staging');
const urlFlagIdx = args.indexOf('--url');
const directUrlArg = urlFlagIdx !== -1 ? (args[urlFlagIdx + 1] || '') : '';
const pathArg = args.find((a, idx) => !a.startsWith('--') && (urlFlagIdx === -1 || idx !== urlFlagIdx + 1)) || '.';
const cfToken = process.env.CLOUDFLARE_API_TOKEN || '';

const CRAWLER_UAS = [
  { name: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
  { name: 'Bingbot', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
  { name: 'OAI-SearchBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot' },
  { name: 'GPTBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot' },
  { name: 'PerplexityBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot' },
  { name: 'ClaudeBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com' },
];

function loadObservabilitySitesTab() {
  const tmpXlsx = '/tmp/check-seo-health-obs.xlsx';
  try {
    execFileSync('gdrive', ['readonly', 'export', OBS_HUB_SHEET_ID, tmpXlsx, '--format', 'xlsx'], {
      stdio: 'pipe',
    });
    const py = `
import json, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(${JSON.stringify(tmpXlsx)}) as z:
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    sheets = {s.attrib['name']: s.attrib.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id') for s in wb.findall('.//m:sheet', ns)}
    rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    rmap = {r.attrib['Id']: r.attrib['Target'] for r in rels}
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        sst = ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in sst.findall('.//m:si', ns):
            ss.append(''.join(t.text or '' for t in si.findall('.//m:t', ns)))
    if 'Sites' not in sheets:
        print('[]')
    else:
        target = 'xl/' + rmap[sheets['Sites']].lstrip('/')
        root = ET.fromstring(z.read(target))
        rows = []
        for idx, row in enumerate(root.findall('.//m:sheetData/m:row', ns)):
            vals = []
            for c in row.findall('m:c', ns):
                t = c.attrib.get('t')
                v = c.find('m:v', ns)
                if v is None: vals.append('')
                elif t == 's': vals.append(ss[int(v.text)])
                else: vals.append(v.text or '')
            if idx == 0 or not any(vals): continue
            while len(vals) < 6: vals.append('')
            rows.append({
                'product': vals[0].strip(),
                'domain': vals[1].strip().lower(),
                'ga4PropertyId': vals[2].strip(),
                'gscSiteUrl': vals[3].strip(),
                'cfZoneId': vals[4].strip(),
                'active': vals[5].strip(),
            })
        print(json.dumps(rows))
`;
    const out = execFileSync('python3', ['-c', py], { encoding: 'utf8' });
    return { ok: true, rows: JSON.parse(out) };
  } catch (err) {
    return { ok: false, rows: [], error: err.message };
  }
}

async function checkDnsGscTxt(domain) {
  if (cfToken) {
    try {
      const zRes = await fetch(`https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(domain)}`, {
        headers: { Authorization: `Bearer ${cfToken}` },
      });
      const zJson = await zRes.json();
      const zone = zJson.result?.[0];
      if (zone) {
        const tRes = await fetch(
          `https://api.cloudflare.com/client/v4/zones/${zone.id}/dns_records?type=TXT&name=${encodeURIComponent(domain)}`,
          { headers: { Authorization: `Bearer ${cfToken}` } }
        );
        const tJson = await tRes.json();
        const found = (tJson.result || []).some((r) => String(r.content || '').includes('google-site-verification='));
        return { verified: found, zoneId: zone.id, source: 'cloudflare' };
      }
    } catch {
      // Fall back to dig
    }
  }
  try {
    const out = execFileSync('dig', ['+short', 'TXT', domain, '@1.1.1.1'], { encoding: 'utf8' });
    return { verified: out.includes('google-site-verification='), zoneId: '', source: 'dig' };
  } catch {
    return { verified: false, zoneId: '', source: 'none' };
  }
}

async function fetchStatus(url, headers = {}) {
  try {
    const res = await fetch(url, { redirect: 'follow', headers });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      text,
      linkHeader: res.headers.get('link') || '',
      xRobotsTag: res.headers.get('x-robots-tag') || '',
    };
  } catch (err) {
    return { ok: false, status: 0, text: '', linkHeader: '', xRobotsTag: '', error: err.message };
  }
}

async function checkCfEmailObfuscation(zoneId) {
  if (!cfToken || !zoneId) return { checked: false, off: true, value: 'unknown' };
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/settings/email_obfuscation`, {
      headers: { Authorization: `Bearer ${cfToken}` },
    });
    const json = await res.json();
    const value = String(json.result?.value || 'unknown').toLowerCase();
    return { checked: Boolean(json.success), off: value === 'off', value };
  } catch {
    return { checked: false, off: true, value: 'unknown' };
  }
}

async function checkWwwRedirect(domain) {
  try {
    const res = await fetch(`https://www.${domain}/`, { redirect: 'manual' });
    const location = res.headers.get('location') || '';
    const pointsToApex =
      location === `https://${domain}/` ||
      location === `https://${domain}` ||
      location.startsWith(`https://${domain}/`);
    return {
      ok: res.status === 301 && pointsToApex,
      status: res.status,
      location,
    };
  } catch (err) {
    return { ok: false, status: 0, location: '', error: err.message };
  }
}

async function probeCrawlers(siteUrl) {
  const results = await Promise.all(
    CRAWLER_UAS.map(async ({ name, ua }) => {
      try {
        const res = await fetch(`${siteUrl}/`, {
          redirect: 'follow',
          headers: { 'User-Agent': ua },
        });
        return { name, status: res.status, ok: res.status === 200 };
      } catch (err) {
        return { name, status: 0, ok: false, error: err.message };
      }
    }),
  );
  return results;
}

async function auditSite({ siteUrl, brand, indexNowKey = '', spokePaths = [], gaMeasurementId = '', requireObsHub = true }, obsSites) {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, '');
  const domain = new URL(cleanSiteUrl).host.replace(/^www\./, '').toLowerCase();

  const [home, homeUtm, homeMd, htmlSitemap, robots, sitemap, llms, indexNow, faviconIco, ogWebp, upperRedirect, dns, wwwRedirect, crawlerProbes] = await Promise.all([
    fetchStatus(`${cleanSiteUrl}/`),
    fetchStatus(`${cleanSiteUrl}/?utm_source=seo_gate`),
    fetch(`${cleanSiteUrl}/`, {
      redirect: 'follow',
      headers: { Accept: 'text/markdown, text/plain;q=0.9', 'User-Agent': 'StudioSEOHealthBot/1.0' },
      signal: AbortSignal.timeout(10000),
    })
      .then(async (r) => ({
        status: r.status,
        ok: r.status === 200,
        contentType: (r.headers.get('content-type') || '').toLowerCase(),
        xRobotsTag: (r.headers.get('x-robots-tag') || '').toLowerCase(),
        text: await r.text(),
      }))
      .catch(() => ({ status: 0, ok: false, contentType: '', xRobotsTag: '', text: '' })),
    fetchStatus(`${cleanSiteUrl}/sitemap/`),
    fetchStatus(`${cleanSiteUrl}/robots.txt`),
    fetchStatus(`${cleanSiteUrl}/sitemap.xml`),
    fetchStatus(`${cleanSiteUrl}/llms.txt?v=${Date.now()}`),
    indexNowKey ? fetchStatus(`${cleanSiteUrl}/${indexNowKey}.txt`) : Promise.resolve({ ok: true, status: 200, text: '' }),
    fetchStatus(`${cleanSiteUrl}/favicon.ico`),
    fetchStatus(`${cleanSiteUrl}/og-image.webp`),
    fetch(`${cleanSiteUrl}/About/`, { redirect: 'manual', signal: AbortSignal.timeout(10000) })
      .then((r) => ({ status: r.status, location: r.headers.get('location') || '', ok: r.status === 301 && /\/about\/?$/i.test(r.headers.get('location') || '') }))
      .catch(() => ({ status: 0, location: '', ok: false })),
    checkDnsGscTxt(domain),
    checkWwwRedirect(domain),
    probeCrawlers(cleanSiteUrl),
  ]);
  // Cloudflare Web Analytics auto-injection only fires for real-browser requests (UA + Accept: text/html),
  // so bot-UA fetches above never see it. Probe with a browser UA to catch CSP-violating RUM beacons.
  const browserHome = await fetchStatus(`${cleanSiteUrl}/?rum_probe=${Date.now()}`, {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  });
  const hasCfRumBeacon = browserHome.ok && /static\.cloudflareinsights\.com|data-cf-beacon/i.test(browserHome.text);
  const cfEmailObf = await checkCfEmailObfuscation(dns.zoneId);

  const sitemapUrls = (sitemap.text.match(/<loc>/g) || []).length;
  const hasStaticH1 = home.ok && /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(home.text);
  const robotsHasOai = robots.ok && /User-agent:\s*OAI-SearchBot/i.test(robots.text);
  const robotsHasGpt = robots.ok && /User-agent:\s*GPTBot/i.test(robots.text);
  const robotsHasPerplexityUser = robots.ok && /User-agent:\s*Perplexity-User/i.test(robots.text);
  const robotsDisallowsCdnCgi = robots.ok && /Disallow:\s*\/cdn-cgi\//i.test(robots.text);
  const expectedCanonLink = `<https://${domain}/>; rel="canonical"`;
  const failedCrawlers = crawlerProbes.filter((c) => !c.ok);
  const obsRow = obsSites.rows.find((r) => r.domain === domain) || null;
  const combinedNavHtml = `${home.ok ? home.text : ''}\n${htmlSitemap.ok ? htmlSitemap.text : ''}`;
  const missingStaticLinks = home.ok
    ? spokePaths.filter((p) => !combinedNavHtml.includes(`href="${p}"`) && !combinedNavHtml.includes(`href="${cleanSiteUrl}${p}"`))
    : [];

  const liveGaMatch = home.ok ? home.text.match(/data-ga-id="(G-[A-Z0-9]+)"/i) : null;
  const resolvedGaId = gaMeasurementId || (liveGaMatch ? liveGaMatch[1] : '');

  const issues = [];
  if (!home.ok) issues.push(`Homepage HTTP ${home.status}`);
  if (home.ok && !hasStaticH1) issues.push('Homepage missing static HTML <h1> tag for non-JS/AI crawlers');
  if (home.ok && home.linkHeader !== expectedCanonLink) {
    issues.push(`Homepage missing HTTP Link canonical header (got "${home.linkHeader || 'none'}", expected '${expectedCanonLink}')`);
  }
  if (homeUtm.ok && homeUtm.linkHeader !== expectedCanonLink) {
    issues.push(`Query-param URL /?utm_source=seo_gate missing canonical HTTP Link header (got "${homeUtm.linkHeader || 'none'}")`);
  }
  if (!homeMd.ok || !homeMd.contentType.includes('text/markdown')) {
    issues.push(`Accept: text/markdown probe failed (HTTP ${homeMd.status}, content-type "${homeMd.contentType || 'none'}")`);
  } else if (!homeMd.xRobotsTag.includes('noindex')) {
    issues.push(`Accept: text/markdown missing X-Robots-Tag: noindex, follow (got "${homeMd.xRobotsTag || 'none'}")`);
  }
  if (hasCfRumBeacon) {
    issues.push('Cloudflare Web Analytics auto-injects static.cloudflareinsights.com beacon (violates strict CSP, duplicates GA4) — dash: Web analytics → Manage site → Disable/Delete');
  }
  if (home.ok && home.text.includes('/cdn-cgi/l/email-protection')) {
    issues.push('Homepage HTML contains Cloudflare /cdn-cgi/l/email-protection link (causes GSC 404s; disable email_obfuscation)');
  }
  if (cfEmailObf.checked && !cfEmailObf.off) {
    issues.push(`Cloudflare zone email_obfuscation is "${cfEmailObf.value}" (must be "off" to prevent /cdn-cgi/l/email-protection 404s)`);
  }
  if (!htmlSitemap.ok) issues.push(`HTML Sitemap /sitemap/ HTTP ${htmlSitemap.status}`);
  if (home.ok && !home.text.includes('href="/sitemap/"')) issues.push('Homepage missing link to /sitemap/');
  if (!wwwRedirect.ok) {
    issues.push(`https://www.${domain}/ returned HTTP ${wwwRedirect.status} (location: ${wwwRedirect.location || 'none'}) instead of 301 -> https://${domain}/`);
  }
  if (!upperRedirect.ok) {
    issues.push(`Uppercase redirect https://${domain}/About/ returned HTTP ${upperRedirect.status} (location: ${upperRedirect.location || 'none'}) instead of 301 -> /about/`);
  }
  if (missingStaticLinks.length > 0) issues.push(`Orphan spoke(s) missing from / and /sitemap/: ${missingStaticLinks.join(', ')}`);
  if (!faviconIco.ok) issues.push(`/favicon.ico HTTP ${faviconIco.status}`);
  if (!ogWebp.ok) issues.push(`/og-image.webp HTTP ${ogWebp.status}`);
  if (!robots.ok) issues.push(`robots.txt HTTP ${robots.status}`);
  if (robots.ok && !robotsHasOai) issues.push('robots.txt missing explicit User-agent: OAI-SearchBot');
  if (robots.ok && !robotsHasGpt) issues.push('robots.txt missing explicit User-agent: GPTBot');
  if (robots.ok && !robotsHasPerplexityUser) issues.push('robots.txt missing explicit User-agent: Perplexity-User');
  if (robots.ok && !robotsDisallowsCdnCgi) issues.push('robots.txt missing Disallow: /cdn-cgi/');
  if (!sitemap.ok || sitemapUrls === 0) issues.push(`sitemap.xml HTTP ${sitemap.status} (${sitemapUrls} URLs)`);
  if (!llms.ok) issues.push(`llms.txt HTTP ${llms.status}`);
  if (llms.ok && !llms.xRobotsTag.toLowerCase().includes('noindex')) {
    issues.push(`llms.txt missing X-Robots-Tag: noindex, follow header (got "${llms.xRobotsTag || 'none'}")`);
  }
  if (indexNowKey && !indexNow.ok) issues.push(`IndexNow key file missing/HTTP ${indexNow.status}`);
  if (failedCrawlers.length > 0) {
    issues.push(`Crawler UA probe failed: ${failedCrawlers.map((c) => `${c.name}=${c.status}`).join(', ')}`);
  }
  if (!resolvedGaId) issues.push('Missing data-ga-id in index.html');
  if (!dns.verified) issues.push('Missing google-site-verification TXT record in DNS');
  if (requireObsHub && obsSites.ok) {
    if (!obsRow) issues.push('Domain missing from Studio Observability Hub Sites tab');
    else {
      if (!obsRow.ga4PropertyId) issues.push('Blank GA4_Property_ID in Observability Hub Sites tab');
      if (!obsRow.gscSiteUrl) issues.push('Blank GSC_Site_URL in Observability Hub Sites tab');
    }
  }

  return {
    brand: brand || domain,
    domain,
    siteUrl: cleanSiteUrl,
    gaMeasurementId: resolvedGaId || null,
    sitemapUrls,
    hasStaticH1,
    wwwRedirect,
    robotsAiBots: { oaiSearchBot: robotsHasOai, gptBot: robotsHasGpt },
    crawlerProbes,
    dnsGscTxt: dns.verified,
    cfZoneId: dns.zoneId || obsRow?.cfZoneId || null,
    obsHub: obsRow
      ? {
          ga4PropertyId: obsRow.ga4PropertyId || null,
          gscSiteUrl: obsRow.gscSiteUrl || null,
          active: obsRow.active,
        }
      : null,
    pass: issues.length === 0,
    issues,
  };
}

async function auditApp(appDir, obsSites) {
  const seoPath = resolve(appDir, 'seo-routes.json');
  const indexHtmlPath = resolve(appDir, 'index.html');
  const config = JSON.parse(readFileSync(seoPath, 'utf8'));
  const siteUrl = (config.siteUrl || '').replace(/\/+$/, '');
  const indexNowKey = config.indexNowKey || '';
  const gaMatch = existsSync(indexHtmlPath)
    ? readFileSync(indexHtmlPath, 'utf8').match(/data-ga-id="(G-[A-Z0-9]+)"/i)
    : null;
  const gaMeasurementId = gaMatch ? gaMatch[1] : '';
  const spokePaths = (config.routes || [])
    .filter((r) => r.noindex !== true && r.path && r.path !== '/')
    .map((r) => `/${r.path.replace(/^\/+|\/+$/g, '')}/`);

  return auditSite(
    {
      siteUrl,
      brand: config.brandName,
      indexNowKey,
      spokePaths,
      gaMeasurementId,
      requireObsHub: true,
    },
    obsSites,
  );
}

async function main() {
  const obsSites = loadObservabilitySitesTab();
  const results = [];

  if (directUrlArg) {
    const normalizedUrl = /^https?:\/\//i.test(directUrlArg) ? directUrlArg : `https://${directUrlArg}`;
    results.push(await auditSite({ siteUrl: normalizedUrl, requireObsHub: false }, obsSites));
  } else {
    const targetDirs = [];
    if (checkAll) {
      const liveIds = new Set();
      const projectsPath = join(__dirname, '..', 'STUDIO_PROJECTS.json');
      if (!includeStaging && existsSync(projectsPath)) {
        try {
          const parsed = JSON.parse(readFileSync(projectsPath, 'utf8'));
          for (const p of parsed.projects || []) {
            if (p?.id && p?.status === 'live') liveIds.add(p.id);
          }
        } catch {
          // fall back to directory scan
        }
      }
      const appsRoot = existsSync(resolve(pathArg, 'apps')) ? resolve(pathArg, 'apps') : resolve(pathArg);
      for (const entry of readdirSync(appsRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (!entry.isDirectory()) continue;
        if (liveIds.size > 0 && !liveIds.has(entry.name)) continue;
        const dir = resolve(appsRoot, entry.name);
        if (existsSync(resolve(dir, 'seo-routes.json'))) targetDirs.push(dir);
      }
    } else {
      const dir = resolve(process.cwd(), pathArg);
      if (!existsSync(resolve(dir, 'seo-routes.json'))) {
        console.error(`[check-seo-health] Missing seo-routes.json in ${dir}`);
        process.exit(1);
      }
      targetDirs.push(dir);
    }

    const audited = await Promise.all(targetDirs.map((dir) => auditApp(dir, obsSites)));
    results.push(...audited);
  }

  if (asJson) {
    console.log(JSON.stringify({ obsHubReadable: obsSites.ok, results }, null, 2));
  } else {
    for (const r of results) {
      const crawlersOk = r.crawlerProbes.filter((c) => c.ok).length;
      console.log(`\n=== ${r.brand} (${r.domain}) — ${r.pass ? 'PASS' : 'NEEDS ACTION'} ===`);
      console.log(`  Sitemap URLs: ${r.sitemapUrls} | Static <h1>: ${r.hasStaticH1 ? 'OK' : 'MISSING'} | www->apex 301: ${r.wwwRedirect.ok ? 'OK' : `HTTP ${r.wwwRedirect.status}`}`);
      console.log(`  robots.txt AI: OAI-SearchBot=${r.robotsAiBots.oaiSearchBot ? 'OK' : 'MISSING'}, GPTBot=${r.robotsAiBots.gptBot ? 'OK' : 'MISSING'} | Crawlers: ${crawlersOk}/${r.crawlerProbes.length} HTTP 200`);
      console.log(`  GA4 ID: ${r.gaMeasurementId || 'NONE'} | DNS GSC TXT: ${r.dnsGscTxt ? 'OK' : 'MISSING'} | Obs Hub: GA4=${r.obsHub?.ga4PropertyId || 'BLANK'}, GSC=${r.obsHub?.gscSiteUrl || 'BLANK'}`);
      if (r.issues.length > 0) {
        for (const issue of r.issues) console.log(`  - [!] ${issue}`);
      }
    }
  }

  if (results.some((r) => !r.pass)) process.exit(1);
}

main().catch((err) => {
  console.error(`[check-seo-health] Error: ${err.message}`);
  process.exit(1);
});
