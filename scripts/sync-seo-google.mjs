#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getGoogleSaToken } from './lib/google-sa-auth.mjs';

/**
 * Zero-Click Google Search Console + Bing Webmaster + GA4 + Observability Hub Sync (`studio-pipeline` v7.24).
 *
 * Uses the studio Service Account (`studio-seo-sa.json`, hydrated from private Drive `_Secrets`)
 * + `$CLOUDFLARE_API_TOKEN` + `$BING_WEBMASTER_API_KEY` to automate Step 11 end-to-end with zero manual clicks:
 *   1. GSC Domain auto-verification via Site Verification API + Cloudflare DNS TXT (if unverified)
 *   2. GSC Sitemap submission (`PUT /webmasters/v3/sites/sc-domain:<domain>/sitemaps/...`)
 *   3. GSC URL Inspection across `/` and all SEO spokes (classifies Indexed/PendingCrawl/Warning/ActionableError with GOOGLE_REASON vs WEBSITE_ISSUE)
 *   4. Bing Webmaster auto-verify + sitemap + SubmitUrlBatch
 *   5. GA4 Property auto-discovery by Measurement ID (`G-...`), 16 canonical Custom Dimensions +
 *      3 Custom Metrics + 3 Key Events (`output_exported`, `input_loaded`, `feature_used`) provisioning, and 7-day GA4 Data API check
 *   6. Studio Observability Hub Google Sheet `Sites` tab auto-upsert + `web-studio-operations` `products.json` registration
 *
 * Usage:
 *   node ~/repos/skills/scripts/sync-seo-google.mjs <appDir> [--inspect-only] [--no-inspect] [--json]
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const HUBS = JSON.parse(readFileSync(join(REPO_ROOT, 'config', 'remote-hubs.json'), 'utf8'));
const OBS_SHEET_ID = process.env.OBS_HUB_SHEET_ID || HUBS.googleDrive?.observabilityHubSheetId || '1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA';

const SCOPES = [
  'https://www.googleapis.com/auth/webmasters',
  'https://www.googleapis.com/auth/siteverification',
  'https://www.googleapis.com/auth/analytics.edit',
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
];

const CANONICAL_CUSTOM_DIMENSIONS = [
  { parameterName: 'feature_name', displayName: 'Feature Name' },
  { parameterName: 'input_source', displayName: 'Input Source' },
  { parameterName: 'output_format', displayName: 'Output Format' },
  { parameterName: 'error_code', displayName: 'Error Code' },
  { parameterName: 'error_source', displayName: 'Error Source' },
  { parameterName: 'friction_kind', displayName: 'Friction Kind' },
  { parameterName: 'target_id', displayName: 'Target ID' },
  { parameterName: 'metric_name', displayName: 'Web Vital Metric' },
  { parameterName: 'metric_rating', displayName: 'Web Vital Rating' },
  { parameterName: 'target_domain', displayName: 'Sibling Target Domain' },
  { parameterName: 'route', displayName: 'App Route' },
  { parameterName: 'viewport_class', displayName: 'Viewport Class' },
  { parameterName: 'is_webview', displayName: 'In App WebView' },
  { parameterName: 'is_bot', displayName: 'Is Automated Bot' },
  { parameterName: 'input_mode', displayName: 'Input Mode' },
  { parameterName: 'is_sample', displayName: 'Is Sample Input' },
];

const CANONICAL_CUSTOM_METRICS = [
  { parameterName: 'ms_to_first_action', displayName: 'Time to First Action', measurementUnit: 'MILLISECONDS' },
  { parameterName: 'ms_since_load', displayName: 'Time Since Input Load', measurementUnit: 'MILLISECONDS' },
  { parameterName: 'metric_value', displayName: 'Web Vital Value', measurementUnit: 'STANDARD' },
];

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const inspectOnly = args.includes('--inspect-only');
const noInspect = args.includes('--no-inspect');
const appDirArg = args.find((a) => !a.startsWith('--')) || '.';
const appDir = resolve(process.cwd(), appDirArg);
const seoRoutesPath = resolve(appDir, 'seo-routes.json');

if (!existsSync(seoRoutesPath)) {
  console.error(`[sync-seo-google] Missing ${seoRoutesPath}`);
  process.exit(1);
}

const seoConfig = JSON.parse(readFileSync(seoRoutesPath, 'utf8'));
const siteUrl = (process.env.VITE_SITE_URL || seoConfig.siteUrl || '').replace(/\/+$/, '');
const domain = new URL(siteUrl).host.replace(/^www\./, '').toLowerCase();
const brandName = seoConfig.brandName || domain;
const gscSiteUrl = `sc-domain:${domain}`;
const indexHtmlPath = resolve(appDir, 'index.html');
const gaMatch = existsSync(indexHtmlPath)
  ? readFileSync(indexHtmlPath, 'utf8').match(/data-ga-id="(G-[A-Z0-9]+)"/i)
  : null;
const measurementId = gaMatch ? gaMatch[1].toUpperCase() : '';
const cfToken = process.env.CLOUDFLARE_API_TOKEN || '';
const bingApiKey = (process.env.BING_WEBMASTER_API_KEY || '').trim();

async function gFetch(token, url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json, text };
}

async function resolveCfZoneId() {
  if (!cfToken) return '';
  const res = await fetch(`https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(domain)}`, {
    headers: { Authorization: `Bearer ${cfToken}` },
  });
  const json = await res.json();
  return json.result?.[0]?.id || '';
}

async function ensureCloudflareTxt(zoneId, content) {
  const listRes = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records?type=TXT&name=${encodeURIComponent(domain)}`,
    { headers: { Authorization: `Bearer ${cfToken}` } },
  );
  const listJson = await listRes.json();
  const exists = (listJson.result || []).some((r) => String(r.content || '').replace(/^"|"$/g, '') === content);
  if (exists) return { created: false };
  const addRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'TXT', name: domain, content, ttl: 1 }),
  });
  const addJson = await addRes.json();
  if (!addRes.ok || !addJson.success) {
    throw new Error(`Cloudflare TXT create failed: ${JSON.stringify(addJson.errors || addJson)}`);
  }
  return { created: true, id: addJson.result.id };
}

async function ensureCloudflareCname(zoneId, recordName, target) {
  const listRes = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records?type=CNAME&name=${encodeURIComponent(recordName)}`,
    { headers: { Authorization: `Bearer ${cfToken}` } },
  );
  const listJson = await listRes.json();
  const exists = (listJson.result || []).some(
    (r) => String(r.content || '').toLowerCase().replace(/\.$/, '') === target.toLowerCase().replace(/\.$/, ''),
  );
  if (exists) return { created: false };
  const addRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'CNAME', name: recordName, content: target, proxied: false, ttl: 1 }),
  });
  const addJson = await addRes.json();
  if (!addRes.ok || !addJson.success) {
    throw new Error(`Cloudflare CNAME create failed: ${JSON.stringify(addJson.errors || addJson)}`);
  }
  return { created: true, id: addJson.result.id };
}

async function bingFetch(method, params = '', body = null) {
  const qs = params ? `${params}&apikey=${encodeURIComponent(bingApiKey)}` : `apikey=${encodeURIComponent(bingApiKey)}`;
  const res = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/${method}?${qs}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json; charset=utf-8' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json, text };
}

async function ensureBingVerifiedAndSitemap(zoneId) {
  const bingSiteUrl = `${siteUrl}/`;
  const out = {
    siteUrl: bingSiteUrl,
    skipped: false,
    verified: false,
    sitemapSubmitted: false,
    urlsSubmitted: 0,
    notes: [],
  };
  if (!bingApiKey) {
    out.skipped = true;
    out.notes.push('Skipped (BING_WEBMASTER_API_KEY not set)');
    return out;
  }

  const findSite = async () => {
    const res = await bingFetch('GetUserSites');
    if (!res.ok) throw new Error(`Bing GetUserSites HTTP ${res.status}`);
    const sites = Array.isArray(res.json?.d) ? res.json.d : [];
    return sites.find((s) => String(s.Url || '').toLowerCase().replace(/\/+$/, '') === siteUrl.toLowerCase());
  };

  let entry = await findSite();
  if (!entry) {
    const addRes = await bingFetch('AddSite', '', { siteUrl: bingSiteUrl });
    if (!addRes.ok) {
      out.notes.push(`Bing AddSite failed (HTTP ${addRes.status}): ${addRes.text.slice(0, 160)}`);
      return out;
    }
    out.notes.push(`Added ${bingSiteUrl} to Bing Webmaster Tools.`);
    entry = await findSite();
  }

  if (entry && !entry.IsVerified && entry.DnsVerificationCode && zoneId && cfToken) {
    const cname = await ensureCloudflareCname(zoneId, entry.DnsVerificationCode, 'verify.bing.com');
    if (cname.created) {
      out.notes.push(`Created Cloudflare CNAME ${entry.DnsVerificationCode} -> verify.bing.com.`);
      await new Promise((r) => setTimeout(r, 4000));
    }
    const verRes = await bingFetch('VerifySite', '', { siteUrl: bingSiteUrl });
    if (verRes.ok) {
      entry = await findSite();
    } else {
      out.notes.push(`Bing VerifySite pending (HTTP ${verRes.status}); DNS propagation may take ~60s.`);
    }
  }

  out.verified = Boolean(entry?.IsVerified);
  if (!out.verified) {
    out.notes.push('Bing site not yet verified.');
    return out;
  }

  const sitemapUrl = `${siteUrl}/sitemap.xml`;
  const feedsRes = await bingFetch('GetFeeds', `siteUrl=${encodeURIComponent(bingSiteUrl)}`);
  const feeds = Array.isArray(feedsRes.json?.d) ? feedsRes.json.d : [];
  const hasFeed = feeds.some((f) => String(f.Url || '').toLowerCase() === sitemapUrl.toLowerCase());
  if (hasFeed) {
    out.sitemapSubmitted = true;
  } else {
    const subRes = await bingFetch('SubmitFeed', '', { siteUrl: bingSiteUrl, feedUrl: sitemapUrl });
    out.sitemapSubmitted = subRes.ok;
    if (subRes.ok) out.notes.push(`Submitted ${sitemapUrl} to Bing.`);
    else out.notes.push(`Bing SubmitFeed failed (HTTP ${subRes.status}).`);
  }

  try {
    const smRes = await fetch(sitemapUrl);
    if (smRes.ok) {
      const xml = await smRes.text();
      const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim()).filter(Boolean).slice(0, 100);
      if (urls.length > 0) {
        const batchRes = await bingFetch('SubmitUrlBatch', '', { siteUrl: bingSiteUrl, urlList: urls });
        if (batchRes.ok) out.urlsSubmitted = urls.length;
      }
    }
  } catch (err) {
    out.notes.push(`Bing SubmitUrlBatch skipped: ${err.message}`);
  }

  return out;
}

async function ensureGscVerifiedAndSitemap(token, zoneId) {
  const out = { siteUrl: gscSiteUrl, verified: false, sitemapSubmitted: false, notes: [] };
  const check = await gFetch(token, `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscSiteUrl)}`);
  if (check.ok) {
    out.verified = true;
    out.permissionLevel = check.json?.permissionLevel || 'verified';
  } else {
    // Attempt automated Site Verification via DNS_TXT + Cloudflare API
    const tokRes = await gFetch(token, 'https://www.googleapis.com/siteVerification/v1/token', {
      method: 'POST',
      body: JSON.stringify({
        verificationMethod: 'DNS_TXT',
        site: { type: 'INET_DOMAIN', identifier: domain },
      }),
    });
    if (tokRes.ok && tokRes.json?.token && zoneId && cfToken) {
      await ensureCloudflareTxt(zoneId, tokRes.json.token);
      await new Promise((r) => setTimeout(r, 3000));
      const verRes = await gFetch(
        token,
        'https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT',
        {
          method: 'POST',
          body: JSON.stringify({ site: { type: 'INET_DOMAIN', identifier: domain } }),
        },
      );
      if (verRes.ok) {
        await gFetch(token, `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscSiteUrl)}`, {
          method: 'PUT',
        });
        out.verified = true;
        out.notes.push('Auto-verified domain via Site Verification API + Cloudflare DNS');
      } else {
        out.notes.push(`Site Verification pending/failed (${verRes.status}): ${verRes.json?.error?.message || verRes.text}`);
      }
    } else {
      out.notes.push(`GSC check HTTP ${check.status}: ${check.json?.error?.message || check.text}`);
    }
  }

  // Always ensure the human studio owner email is delegated as a verified GSC co-owner
  const humanOwnerEmail = (process.env.STUDIO_OWNER_EMAIL || 'ashen0246@gmail.com').trim().toLowerCase();
  if (out.verified && humanOwnerEmail) {
    const resId = encodeURIComponent(`dns://${domain}`);
    const getRes = await gFetch(token, `https://www.googleapis.com/siteVerification/v1/webResource/${resId}`);
    if (getRes.ok && getRes.json) {
      const owners = Array.isArray(getRes.json.owners) ? [...getRes.json.owners] : [];
      if (!owners.some((o) => String(o).toLowerCase() === humanOwnerEmail)) {
        owners.push(humanOwnerEmail);
        const upd = await gFetch(token, `https://www.googleapis.com/siteVerification/v1/webResource/${resId}`, {
          method: 'PUT',
          body: JSON.stringify({ id: getRes.json.id, site: getRes.json.site, owners }),
        });
        if (upd.ok) {
          out.notes.push(`Delegated GSC Owner access to ${humanOwnerEmail}`);
        }
      }
    }
  }

  if (out.verified) {
    const sitemapUrl = `${siteUrl}/sitemap.xml`;
    const sub = await gFetch(
      token,
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscSiteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`,
      { method: 'PUT' },
    );
    out.sitemapSubmitted = sub.ok || sub.status === 204;
    if (!out.sitemapSubmitted) {
      out.notes.push(`Sitemap submit HTTP ${sub.status}: ${sub.json?.error?.message || sub.text}`);
    }
  }
  return out;
}

function classifyGscInspection(u) {
  if (u.error) {
    return { bucket: 'API_ERROR', causeOwner: 'API_ERROR', reason: u.error };
  }
  const verdict = String(u.verdict || 'UNKNOWN').toUpperCase();
  const cov = String(u.coverageState || 'UNKNOWN');
  const covLower = cov.toLowerCase();
  const robots = String(u.robotsTxtState || '').toUpperCase();
  const idxState = String(u.indexingState || '').toUpperCase();
  const fetchState = String(u.pageFetchState || '').toUpperCase();
  const norm = (s) => (s ? String(s).replace(/\/+$/, '') : '');
  const canonicalMismatch =
    Boolean(u.googleCanonical && u.userCanonical && norm(u.googleCanonical) !== norm(u.userCanonical));

  if (verdict === 'PASS') {
    return {
      bucket: 'INDEXED',
      causeOwner: 'OK',
      reason: `${cov}${u.lastCrawlTime ? ` (crawled ${u.lastCrawlTime.slice(0, 10)})` : ''}`,
    };
  }

  // Website Issues: concrete technical blockers on our site that we must fix, QA, and deploy
  if (robots === 'DISALLOWED' || covLower.includes('blocked by robots')) {
    return {
      bucket: 'ACTIONABLE_ERROR',
      causeOwner: 'WEBSITE_ISSUE',
      reason: `WEBSITE ISSUE — Blocked by robots.txt (robotsTxtState=${robots}, coverageState="${cov}")`,
    };
  }
  if (idxState.includes('DISALLOWED') || idxState.includes('NOINDEX') || covLower.includes('noindex')) {
    return {
      bucket: 'ACTIONABLE_ERROR',
      causeOwner: 'WEBSITE_ISSUE',
      reason: `WEBSITE ISSUE — Blocked by noindex directive (indexingState=${idxState}, coverageState="${cov}")`,
    };
  }
  if (
    covLower.includes('404') ||
    covLower.includes('not found') ||
    fetchState.includes('NOT_FOUND') ||
    fetchState.includes('SOFT_404') ||
    fetchState.includes('SERVER_ERROR') ||
    fetchState.includes('REDIRECT_ERROR') ||
    fetchState.includes('ACCESS_DENIED') ||
    fetchState.includes('BLOCKED')
  ) {
    return {
      bucket: 'ACTIONABLE_ERROR',
      causeOwner: 'WEBSITE_ISSUE',
      reason: `WEBSITE ISSUE — Fetch/HTTP error (pageFetchState=${fetchState || 'N/A'}, coverageState="${cov}")`,
    };
  }
  if (covLower.includes('redirect')) {
    return {
      bucket: 'ACTIONABLE_ERROR',
      causeOwner: 'WEBSITE_ISSUE',
      reason: `WEBSITE ISSUE — Page with redirect (coverageState="${cov}", googleCanonical=${u.googleCanonical || 'none'})`,
    };
  }
  if (canonicalMismatch || covLower.includes('duplicate') || covLower.includes('alternate page')) {
    return {
      bucket: 'ACTIONABLE_ERROR',
      causeOwner: 'WEBSITE_ISSUE',
      reason: `WEBSITE ISSUE — Canonical/duplicate conflict (coverageState="${cov}", userCanonical=${u.userCanonical || 'none'}, googleCanonical=${u.googleCanonical || 'none'})`,
    };
  }

  // Crawled by Googlebot, HTTP fetch OK, no technical error -> Google-side evaluation / authority queue
  // (Agent still checks verify-repo-gates.mjs for thin copy / <2 inbound links to confirm it is not a website content gap)
  if (covLower.includes('crawled - currently not indexed') || (u.lastCrawlTime && fetchState === 'SUCCESSFUL')) {
    const crawlDate = u.lastCrawlTime ? u.lastCrawlTime.slice(0, 10) : 'unknown date';
    return {
      bucket: 'WARNING_NOT_INDEXED',
      causeOwner: 'GOOGLE_REASON',
      reason: `GOOGLE REASON (verify copy/links) — Crawled on ${crawlDate} (${u.crawledAs || 'Googlebot'}, fetch=${fetchState || 'OK'}) with zero technical errors, but Google has not indexed it yet`,
    };
  }

  // Not crawled yet -> pure Google-side discovery queue
  if (!u.lastCrawlTime || covLower.includes('discovered - currently not indexed') || covLower.includes('unknown to google')) {
    return {
      bucket: 'PENDING_CRAWL',
      causeOwner: 'GOOGLE_REASON',
      reason: `GOOGLE REASON — Not crawled yet (${cov}; pageFetchState=${fetchState || 'UNSPECIFIED'}) — waiting in Googlebot crawl queue`,
    };
  }

  return {
    bucket: 'WARNING_NOT_INDEXED',
    causeOwner: 'GOOGLE_REASON',
    reason: `GOOGLE REASON — ${cov} (verdict=${verdict}, fetch=${fetchState || 'N/A'}, robots=${robots || 'N/A'}, indexing=${idxState || 'N/A'})`,
  };
}

async function inspectGscUrls(token) {
  const routes = (seoConfig.routes || []).filter((r) => r.noindex !== true);
  const urls = routes.map((r) => {
    const p = !r.path || r.path === '/' ? '/' : `/${r.path.replace(/^\/+|\/+$/g, '')}/`;
    return `${siteUrl}${p}`;
  });
  const results = [];
  for (const url of urls) {
    const res = await gFetch(token, 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
      method: 'POST',
      body: JSON.stringify({ inspectionUrl: url, siteUrl: gscSiteUrl, languageCode: 'en-US' }),
    });
    if (!res.ok) {
      const entry = { url, error: `HTTP ${res.status}: ${res.json?.error?.message || res.text}` };
      results.push({ ...entry, ...classifyGscInspection(entry) });
    } else {
      const idx = res.json?.inspectionResult?.indexStatusResult || {};
      const entry = {
        url,
        verdict: idx.verdict || 'UNKNOWN',
        coverageState: idx.coverageState || 'UNKNOWN',
        robotsTxtState: idx.robotsTxtState || null,
        indexingState: idx.indexingState || null,
        pageFetchState: idx.pageFetchState || null,
        crawledAs: idx.crawledAs || null,
        lastCrawlTime: idx.lastCrawlTime || null,
        userCanonical: idx.userCanonical || null,
        googleCanonical: idx.googleCanonical || null,
        sitemap: Array.isArray(idx.sitemap) ? idx.sitemap : [],
      };
      results.push({ ...entry, ...classifyGscInspection(entry) });
    }
  }
  return results;
}

async function syncGa4(token) {
  const out = { measurementId, propertyId: '', dimensionsCreated: 0, dimensionsTotal: 0, keyEventOk: false, users7d: 0, sessions7d: 0, pageviews7d: 0, notes: [] };
  const accRes = await gFetch(token, 'https://analyticsadmin.googleapis.com/v1beta/accountSummaries');
  if (!accRes.ok) {
    out.notes.push(`GA4 AccountSummaries HTTP ${accRes.status}: ${accRes.json?.error?.message || accRes.text}`);
    return out;
  }

  const props = [];
  for (const acc of accRes.json?.accountSummaries || []) {
    for (const p of acc.propertySummaries || []) {
      const id = String(p.property || '').replace(/^properties\//, '');
      if (id) props.push({ id, displayName: p.displayName || '' });
    }
  }

  // Match by Measurement ID first, then displayName
  for (const p of props) {
    if (measurementId) {
      const dsRes = await gFetch(token, `https://analyticsadmin.googleapis.com/v1beta/properties/${p.id}/dataStreams`);
      const streams = dsRes.json?.dataStreams || [];
      if (streams.some((s) => String(s.webStreamData?.measurementId || '').toUpperCase() === measurementId)) {
        out.propertyId = p.id;
        break;
      }
    }
  }
  if (!out.propertyId) {
    const slug = domain.replace(/\.com$/i, '');
    const match = props.find((p) => p.displayName.toLowerCase().replace(/\s+/g, '').includes(slug));
    if (match) out.propertyId = match.id;
  }
  if (!out.propertyId) {
    out.notes.push(`No GA4 property matched ${measurementId || domain} (found ${props.length} properties)`);
    return out;
  }

  // Provision 10 canonical custom dimensions
  const cdList = await gFetch(token, `https://analyticsadmin.googleapis.com/v1beta/properties/${out.propertyId}/customDimensions`);
  const existingParams = new Set((cdList.json?.customDimensions || []).map((c) => c.parameterName));
  out.dimensionsTotal = existingParams.size;

  for (const dim of CANONICAL_CUSTOM_DIMENSIONS) {
    if (existingParams.has(dim.parameterName)) continue;
    const createRes = await gFetch(
      token,
      `https://analyticsadmin.googleapis.com/v1beta/properties/${out.propertyId}/customDimensions`,
      {
        method: 'POST',
        body: JSON.stringify({ parameterName: dim.parameterName, displayName: dim.displayName, scope: 'EVENT' }),
      },
    );
    if (createRes.ok) {
      out.dimensionsCreated++;
      out.dimensionsTotal++;
    } else {
      out.notes.push(`Dim ${dim.parameterName} HTTP ${createRes.status}: ${createRes.json?.error?.message || ''}`);
    }
  }

  // Provision 3 canonical custom metrics
  const cmList = await gFetch(token, `https://analyticsadmin.googleapis.com/v1beta/properties/${out.propertyId}/customMetrics`);
  const existingMetrics = new Set((cmList.json?.customMetrics || []).map((c) => c.parameterName));
  out.metricsCreated = 0;
  out.metricsTotal = existingMetrics.size;

  for (const met of CANONICAL_CUSTOM_METRICS) {
    if (existingMetrics.has(met.parameterName)) continue;
    const createMet = await gFetch(
      token,
      `https://analyticsadmin.googleapis.com/v1beta/properties/${out.propertyId}/customMetrics`,
      {
        method: 'POST',
        body: JSON.stringify({
          parameterName: met.parameterName,
          displayName: met.displayName,
          scope: 'EVENT',
          measurementUnit: met.measurementUnit,
        }),
      },
    );
    if (createMet.ok) {
      out.metricsCreated++;
      out.metricsTotal++;
    } else {
      out.notes.push(`Metric ${met.parameterName} HTTP ${createMet.status}: ${createMet.json?.error?.message || ''}`);
    }
  }

  // Mark canonical Key Events: output_exported (per event) + input_loaded & feature_used (once per session for accurate single-page tool engagement)
  const CANONICAL_KEY_EVENTS = [
    { eventName: 'output_exported', countingMethod: 'ONCE_PER_EVENT' },
    { eventName: 'input_loaded', countingMethod: 'ONCE_PER_SESSION' },
    { eventName: 'feature_used', countingMethod: 'ONCE_PER_SESSION' },
  ];
  let allKeyEventsOk = true;
  out.keyEvents = [];
  for (const ke of CANONICAL_KEY_EVENTS) {
    const keRes = await gFetch(
      token,
      `https://analyticsadmin.googleapis.com/v1beta/properties/${out.propertyId}/keyEvents`,
      {
        method: 'POST',
        body: JSON.stringify(ke),
      },
    );
    const ok = keRes.ok || keRes.status === 409;
    if (!ok) {
      allKeyEventsOk = false;
      out.notes.push(`KeyEvent ${ke.eventName} HTTP ${keRes.status}: ${keRes.json?.error?.message || ''}`);
    }
    out.keyEvents.push({ ...ke, ok, status: keRes.status });
  }
  out.keyEventOk = allKeyEventsOk;

  // Fetch 7-day GA4 Data API totals
  const reportRes = await gFetch(
    token,
    `https://analyticsdata.googleapis.com/v1beta/properties/${out.propertyId}:runReport`,
    {
      method: 'POST',
      body: JSON.stringify({
        dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
      }),
    },
  );
  if (reportRes.ok && reportRes.json?.rows?.length) {
    const mv = reportRes.json.rows[0].metricValues || [];
    out.users7d = Number(mv[0]?.value || 0);
    out.sessions7d = Number(mv[1]?.value || 0);
    out.pageviews7d = Number(mv[2]?.value || 0);
  } else if (!reportRes.ok) {
    out.notes.push(`GA4 runReport HTTP ${reportRes.status}: ${reportRes.json?.error?.message || ''}`);
  }
  return out;
}

async function upsertObservabilitySitesRow(token, ga4PropertyId, cfZoneId) {
  const out = { updated: false, notes: [] };
  const readRes = await gFetch(
    token,
    `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}/values/${encodeURIComponent('Sites!A2:F100')}`,
  );
  if (!readRes.ok) {
    out.notes.push(`Sheets read HTTP ${readRes.status}: ${readRes.json?.error?.message || ''}`);
    return out;
  }
  const rows = readRes.json?.values || [];
  const idx = rows.findIndex((r) => String(r[1] || '').trim().toLowerCase() === domain);
  const targetRow = [brandName, domain, ga4PropertyId || (idx >= 0 ? rows[idx][2] || '' : ''), gscSiteUrl, cfZoneId || (idx >= 0 ? rows[idx][4] || '' : ''), 'TRUE'];

  if (idx >= 0) {
    const rowNum = idx + 2;
    const upd = await gFetch(
      token,
      `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}/values/${encodeURIComponent(`Sites!A${rowNum}:F${rowNum}`)}?valueInputOption=USER_ENTERED`,
      { method: 'PUT', body: JSON.stringify({ values: [targetRow] }) },
    );
    out.updated = upd.ok;
    if (!upd.ok) out.notes.push(`Sheets update HTTP ${upd.status}: ${upd.json?.error?.message || ''}`);
  } else {
    const app = await gFetch(
      token,
      `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}/values/${encodeURIComponent('Sites!A:F')}:append?valueInputOption=USER_ENTERED`,
      { method: 'POST', body: JSON.stringify({ values: [targetRow] }) },
    );
    out.updated = app.ok;
    if (!app.ok) out.notes.push(`Sheets append HTTP ${app.status}: ${app.json?.error?.message || ''}`);
  }
  return out;
}

function upsertWebToolMetricsRegistry(ga4PropertyId, cfZoneId) {
  const candidates = [
    resolve(appDir, '..', 'web-studio-operations', 'src', 'config', 'products.json'),
    resolve(REPO_ROOT, '..', 'web-apps', 'apps', 'web-studio-operations', 'src', 'config', 'products.json'),
  ];
  const registryPath = candidates.find((p) => existsSync(p));
  if (!registryPath) return { updated: false, reason: 'products.json not found' };

  const list = JSON.parse(readFileSync(registryPath, 'utf8'));
  const slug = basename(appDir).toLowerCase();
  const publicRoutes = (seoConfig.routes || [])
    .filter((r) => r.noindex !== true)
    .map((r) => (!r.path || r.path === '/' ? '/' : `/${r.path.replace(/^\/+|\/+$/g, '')}/`));
  const knownSpokes = publicRoutes.length > 0 ? publicRoutes : ['/'];
  const firstSpoke = knownSpokes.find((s) => s !== '/');
  const canaryPaths = ['/', '/sitemap.xml', ...(firstSpoke ? [firstSpoke] : [])];
  const palette = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'];

  const idx = list.findIndex((p) => p.id === slug || p.domain === domain);
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      id: slug,
      name: brandName,
      domain,
      ga4PropertyId: ga4PropertyId || list[idx].ga4PropertyId || '',
      gscSiteUrl,
      cfZoneId: cfZoneId || list[idx].cfZoneId || '',
      canaryPaths,
      knownSpokes,
      live: true,
    };
  } else {
    list.push({
      id: slug,
      name: brandName,
      domain,
      ga4PropertyId: ga4PropertyId || '',
      gscSiteUrl,
      cfZoneId: cfZoneId || '',
      canaryPaths,
      knownSpokes,
      accent: palette[list.length % palette.length],
      live: true,
    });
  }

  writeFileSync(registryPath, `${JSON.stringify(list, null, 2)}\n`, 'utf8');
  return { updated: true, path: registryPath };
}

async function main() {
  const token = await getGoogleSaToken(SCOPES);
  const cfZoneId = await resolveCfZoneId();

  const report = { brand: brandName, domain, siteUrl, cfZoneId };

  if (!inspectOnly) {
    report.gsc = await ensureGscVerifiedAndSitemap(token, cfZoneId);
    report.bing = await ensureBingVerifiedAndSitemap(cfZoneId);
    report.ga4 = await syncGa4(token);
    report.sheet = await upsertObservabilitySitesRow(token, report.ga4.propertyId, cfZoneId);
    report.dashboardRegistry = upsertWebToolMetricsRegistry(report.ga4.propertyId, cfZoneId);
  }
  if (!noInspect) {
    report.urlInspection = await inspectGscUrls(token);
    report.indexingSummary = {
      total: report.urlInspection.length,
      indexed: report.urlInspection.filter((u) => u.bucket === 'INDEXED').length,
      websiteIssues: report.urlInspection.filter((u) => u.causeOwner === 'WEBSITE_ISSUE').length,
      googleReasons: report.urlInspection.filter((u) => u.causeOwner === 'GOOGLE_REASON').length,
      pendingCrawl: report.urlInspection.filter((u) => u.bucket === 'PENDING_CRAWL').length,
      warningNotIndexed: report.urlInspection.filter((u) => u.bucket === 'WARNING_NOT_INDEXED').length,
      actionableErrors: report.urlInspection.filter((u) => u.bucket === 'ACTIONABLE_ERROR').length,
      apiErrors: report.urlInspection.filter((u) => u.bucket === 'API_ERROR').length,
    };
  }

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`\n=== Zero-Click Google + Bing Sync: ${brandName} (${domain}) ===`);
  if (report.gsc) {
    console.log(`  GSC Verified: ${report.gsc.verified ? 'YES' : 'NO'} | Sitemap Submitted: ${report.gsc.sitemapSubmitted ? 'YES' : 'NO'}`);
    for (const n of report.gsc.notes) console.log(`    - ${n}`);
  }
  if (report.bing) {
    if (report.bing.skipped) {
      console.log(`  Bing Webmaster: SKIPPED (set BING_WEBMASTER_API_KEY to automate)`);
    } else {
      console.log(`  Bing Verified: ${report.bing.verified ? 'YES' : 'NO'} | Sitemap Submitted: ${report.bing.sitemapSubmitted ? 'YES' : 'NO'} | URLs Submitted: ${report.bing.urlsSubmitted}`);
      for (const n of report.bing.notes) console.log(`    - ${n}`);
    }
  }
  if (report.ga4) {
    console.log(`  GA4 Property: ${report.ga4.propertyId || 'NOT FOUND'} (${measurementId}) | Dims: ${report.ga4.dimensionsTotal} (+${report.ga4.dimensionsCreated} new) | Metrics: ${report.ga4.metricsTotal || 0} (+${report.ga4.metricsCreated || 0} new) | KeyEvent: ${report.ga4.keyEventOk ? 'OK' : 'NO'}`);
    console.log(`  GA4 7-Day: users=${report.ga4.users7d}, sessions=${report.ga4.sessions7d}, pageviews=${report.ga4.pageviews7d}`);
    for (const n of report.ga4.notes) console.log(`    - ${n}`);
  }
  if (report.sheet) {
    console.log(`  Observability Hub Sites Tab: ${report.sheet.updated ? 'UPDATED' : 'FAILED'}`);
    for (const n of report.sheet.notes) console.log(`    - ${n}`);
  }
  if (report.dashboardRegistry) {
    console.log(`  Web Studio Operations Registry: ${report.dashboardRegistry.updated ? 'UPDATED (products.json)' : report.dashboardRegistry.reason}`);
  }
  if (report.urlInspection && report.indexingSummary) {
    const s = report.indexingSummary;
    console.log(
      `  GSC URL Inspection (${s.total} URLs): Indexed=${s.indexed} | WebsiteIssues=${s.websiteIssues} | GoogleReasons=${s.googleReasons} (PendingCrawl=${s.pendingCrawl}, CrawledNotIndexed=${s.warningNotIndexed})${s.apiErrors ? ` | ApiErrors=${s.apiErrors}` : ''}`,
    );
    const groups = [
      ['ACTIONABLE_ERROR', 'WEBSITE ISSUES (Auto-Fix, Final QA & Deploy)'],
      ['WARNING_NOT_INDEXED', 'GOOGLE REASONS — Crawled, Not Indexed Yet (Check Copy/Links)'],
      ['PENDING_CRAWL', 'GOOGLE REASONS — Pending Initial Crawl (Normal Queue)'],
      ['API_ERROR', 'API Inspection Errors'],
    ];
    for (const [bucket, label] of groups) {
      const items = report.urlInspection.filter((u) => u.bucket === bucket);
      if (items.length === 0) continue;
      console.log(`    [${label}] (${items.length}):`);
      for (const u of items) {
        console.log(`      - ${u.url}: ${u.reason}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(`[sync-seo-google] Error: ${err.message}`);
  process.exit(1);
});
