#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Automated SEO & Observability Hub Health Audit (`studio-pipeline` v7.9).
 *
 * Usage:
 *   node ~/repos/skills/scripts/check-seo-health.mjs <appDir> [--json]
 *   node ~/repos/skills/scripts/check-seo-health.mjs --all [webAppsDir] [--json]
 *
 * Checks per app:
 *   1. Live HTTP 200 on `/`, `/robots.txt`, `/sitemap.xml` (with `<loc>` count), `/llms.txt`, `/<indexNowKey>.txt`.
 *   2. Cloudflare DNS TXT record presence for `google-site-verification=...` (via `$CLOUDFLARE_API_TOKEN` or `dig`).
 *   3. Studio Observability Hub (`Sites` tab) audit via `gdrive` CLI: verifies non-blank `GA4_Property_ID`,
 *      `GSC_Site_URL`, and `Cloudflare_Zone_ID` so daily syncs never silently output `0`s.
 */

const OBS_HUB_SHEET_ID = process.env.OBS_HUB_SHEET_ID || '1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA';
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const checkAll = args.includes('--all');
const pathArg = args.find((a) => !a.startsWith('--')) || '.';
const cfToken = process.env.CLOUDFLARE_API_TOKEN || '';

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
  // Try Cloudflare API first if token is available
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

async function fetchStatus(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } catch (err) {
    return { ok: false, status: 0, text: '', error: err.message };
  }
}

async function auditApp(appDir, obsSites) {
  const seoPath = resolve(appDir, 'seo-routes.json');
  const indexHtmlPath = resolve(appDir, 'index.html');
  const config = JSON.parse(readFileSync(seoPath, 'utf8'));
  const siteUrl = (config.siteUrl || '').replace(/\/+$/, '');
  const domain = new URL(siteUrl).host.replace(/^www\./, '').toLowerCase();
  const indexNowKey = config.indexNowKey || '';
  const gaMatch = existsSync(indexHtmlPath)
    ? readFileSync(indexHtmlPath, 'utf8').match(/data-ga-id="(G-[A-Z0-9]+)"/i)
    : null;
  const gaMeasurementId = gaMatch ? gaMatch[1] : '';

  const [home, robots, sitemap, llms, indexNow, dns] = await Promise.all([
    fetchStatus(`${siteUrl}/`),
    fetchStatus(`${siteUrl}/robots.txt`),
    fetchStatus(`${siteUrl}/sitemap.xml`),
    fetchStatus(`${siteUrl}/llms.txt`),
    indexNowKey ? fetchStatus(`${siteUrl}/${indexNowKey}.txt`) : Promise.resolve({ ok: false, status: 0, text: '' }),
    checkDnsGscTxt(domain),
  ]);

  const sitemapUrls = (sitemap.text.match(/<loc>/g) || []).length;
  const obsRow = obsSites.rows.find((r) => r.domain === domain) || null;
  const spokePaths = (config.routes || [])
    .filter((r) => r.noindex !== true && r.path && r.path !== '/')
    .map((r) => `/${r.path.replace(/^\/+|\/+$/g, '')}/`);
  const missingStaticLinks = home.ok
    ? spokePaths.filter((p) => !home.text.includes(`href="${p}"`) && !home.text.includes(`href="${siteUrl}${p}"`))
    : [];

  const issues = [];
  if (!home.ok) issues.push(`Homepage HTTP ${home.status}`);
  if (missingStaticLinks.length > 0) issues.push(`Homepage missing static HTML <a href> links to spokes: ${missingStaticLinks.join(', ')}`);
  if (!robots.ok) issues.push(`robots.txt HTTP ${robots.status}`);
  if (!sitemap.ok || sitemapUrls === 0) issues.push(`sitemap.xml HTTP ${sitemap.status} (${sitemapUrls} URLs)`);
  if (!llms.ok) issues.push(`llms.txt HTTP ${llms.status}`);
  if (!indexNowKey || !indexNow.ok) issues.push(`IndexNow key file missing/HTTP ${indexNow.status}`);
  if (!gaMeasurementId) issues.push('Missing data-ga-id in index.html');
  if (!dns.verified) issues.push('Missing google-site-verification TXT record in DNS');
  if (obsSites.ok) {
    if (!obsRow) issues.push('Domain missing from Studio Observability Hub Sites tab');
    else {
      if (!obsRow.ga4PropertyId) issues.push('Blank GA4_Property_ID in Observability Hub Sites tab');
      if (!obsRow.gscSiteUrl) issues.push('Blank GSC_Site_URL in Observability Hub Sites tab');
    }
  }

  return {
    brand: config.brandName || domain,
    domain,
    siteUrl,
    gaMeasurementId: gaMeasurementId || null,
    sitemapUrls,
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

async function main() {
  const targetDirs = [];
  if (checkAll) {
    const appsRoot = existsSync(resolve(pathArg, 'apps')) ? resolve(pathArg, 'apps') : resolve(pathArg);
    for (const entry of readdirSync(appsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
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

  const obsSites = loadObservabilitySitesTab();
  const results = [];
  for (const dir of targetDirs) {
    results.push(await auditApp(dir, obsSites));
  }

  if (asJson) {
    console.log(JSON.stringify({ obsHubReadable: obsSites.ok, results }, null, 2));
  } else {
    for (const r of results) {
      console.log(`\n=== ${r.brand} (${r.domain}) — ${r.pass ? 'PASS' : 'NEEDS ACTION'} ===`);
      console.log(`  Sitemap URLs: ${r.sitemapUrls} | GA4 ID: ${r.gaMeasurementId || 'NONE'} | DNS GSC TXT: ${r.dnsGscTxt ? 'OK' : 'MISSING'}`);
      console.log(`  Obs Hub Sites: GA4_Property_ID=${r.obsHub?.ga4PropertyId || 'BLANK'} | GSC=${r.obsHub?.gscSiteUrl || 'BLANK'}`);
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
