#!/usr/bin/env node
/**
 * seo-demand-audit.mjs — Free ($0/mo) Keyword Demand & Competitor Gap Auditor
 *
 * Answers 3 core SEO questions without paid tools (Semrush/Ahrefs):
 *   1. Are people actually searching for the pages we built?
 *      -> Google Ads Keyword Planner API v26 (exact monthly Google searches, CPC, competition, 3m trend)
 *         + Google Autocomplete (exact + stem), with Bing Webmaster API as optional fallback
 *   2. What are competitors getting traffic from that we're missing?
 *      -> Competitor sitemap.xml topic mining + token-gap diff against our routes
 *   3. Are we cannibalizing our own pages or naming them things nobody types?
 *      -> Route overlap detector + Keep / Rename / Prune-or-Retarget verdict
 *
 * Usage:
 *   # Audit an existing app (reads <appDir>/seo-routes.json):
 *   node scripts/seo-demand-audit.mjs ~/repos/web-apps/apps/cleanpagepdf
 *   node scripts/seo-demand-audit.mjs ~/repos/web-apps/apps/cleanpagepdf --competitors=https://www.metadata2go.com,https://www.sejda.com
 *   node scripts/seo-demand-audit.mjs ~/repos/web-apps/apps/cleanpagepdf --strict --json
 *
 *   # Pre-build discovery audit (Step 00 / Step 01, before seo-routes.json exists):
 *   node scripts/seo-demand-audit.mjs --queries="remove pdf metadata,strip exif data,edit video date" --competitors=https://www.metadata2go.com
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  GoogleAdsPacer,
  generateKeywordHistoricalMetrics,
  generateKeywordIdeas,
  resolveGoogleAdsCustomerId,
} from './lib/google-ads-keywords.mjs';

const BING_API_KEY = (process.env.BING_WEBMASTER_API_KEY || '').trim();
const SKIP_SLUGS = new Set(['about', 'privacy', 'terms', 'contact', '404', 'sitemap', 'legal']);
const STOPWORDS = new Set([
  'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'at', 'by', 'with', 'from', 'and', 'or',
  'vs', 'your', 'free', 'online', 'tool', 'tools', 'app', 'best', 'how', 'guide', 'studio',
  'local', 'browser', 'no', 'upload', 'en', 'es', 'de', 'fr', 'pt', 'ja', 'ko',
]);

function parseArgs(argv) {
  const opts = {
    appDir: null,
    queries: [],
    competitors: [],
    strict: false,
    standalone: false,
    json: false,
    outFile: null,
    includeLocalized: false,
    concurrency: 5,
    useBingFallback: false,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--queries=')) {
      opts.queries = arg.slice('--queries='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--competitors=')) {
      opts.competitors = arg.slice('--competitors='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--out=')) {
      opts.outFile = arg.slice('--out='.length).trim();
    } else if (arg.startsWith('--concurrency=')) {
      opts.concurrency = Math.max(1, Math.min(10, Number(arg.slice('--concurrency='.length)) || 5));
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--standalone') {
      opts.standalone = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--include-localized') {
      opts.includeLocalized = true;
    } else if (arg === '--bing') {
      opts.useBingFallback = true;
    } else if (!arg.startsWith('--') && !opts.appDir) {
      opts.appDir = path.resolve(arg);
    }
  }
  return opts;
}

function isoDateDaysAgo(days) {
  const d = new Date(Date.now() - days * 86400_000);
  return d.toISOString().slice(0, 10);
}

function normalizeQuery(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u024F\s-]/g, ' ')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(str) {
  return normalizeQuery(str)
    .split(' ')
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function slugToQuery(routePath, title, brandName) {
  const cleanPath = String(routePath || '/').replace(/^\/+|\/+$/g, '');
  if (!cleanPath || cleanPath.length <= 3) {
    let t = String(title || '');
    if (brandName) {
      const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      t = t.replace(new RegExp(escaped, 'ig'), '');
    }
    t = t.split(/[—–|]/)[0] || t;
    return normalizeQuery(t).split(' ').slice(0, 6).join(' ');
  }
  const parts = cleanPath.split('/');
  const last = parts[parts.length - 1];
  return normalizeQuery(last);
}

function buildStem(query) {
  const words = normalizeQuery(query).split(' ').filter(Boolean);
  if (words.length <= 3) return words.join(' ');
  const core = words.filter((w) => !['for', 'from', 'with', 'without', 'and', 'to', 'the', 'of', 'in'].includes(w));
  return (core.length >= 2 ? core : words).slice(0, 3).join(' ');
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; StudioSEOAudit/1.0)' },
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; StudioSEOAudit/1.0)' },
    });
    if (!res.ok) return { ok: false, status: res.status, text: '' };
    const text = await res.text();
    return { ok: true, status: res.status, text };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, text: '' };
  } finally {
    clearTimeout(timer);
  }
}

async function googleAutocomplete(query, lang = 'en') {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(lang)}&q=${encodeURIComponent(query)}`;
  const res = await fetchJsonWithTimeout(url, 6000);
  if (!res.ok || !Array.isArray(res.data) || !Array.isArray(res.data[1])) {
    return [];
  }
  return res.data[1].map((s) => String(s).trim()).filter(Boolean);
}

async function bingKeywordStats(query, lang = 'en') {
  if (!BING_API_KEY) return { available: false, impressions: 0, broadImpressions: 0, related: [] };
  const startDate = isoDateDaysAgo(90);
  const endDate = isoDateDaysAgo(1);
  const langTag = lang === 'es' ? 'es-ES' : lang === 'de' ? 'de-DE' : 'en-US';
  const country = lang === 'es' ? 'es' : lang === 'de' ? 'de' : 'us';

  const kwUrl = `https://ssl.bing.com/webmaster/api.svc/json/GetKeyword?q=${encodeURIComponent(query)}&country=${country}&language=${langTag}&startDate=${startDate}&endDate=${endDate}&apikey=${encodeURIComponent(BING_API_KEY)}`;
  const relUrl = `https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?q=${encodeURIComponent(query)}&country=${country}&language=${langTag}&startDate=${startDate}&endDate=${endDate}&apikey=${encodeURIComponent(BING_API_KEY)}`;

  const [kwRes, relRes] = await Promise.all([
    fetchJsonWithTimeout(kwUrl, 8000),
    fetchJsonWithTimeout(relUrl, 8000),
  ]);

  const impressions = Number(kwRes.data?.d?.Impressions || 0);
  const broadImpressions = Number(kwRes.data?.d?.BroadImpressions || 0);

  const qTokens = new Set(tokensOf(query));
  const minOverlap = Math.min(2, qTokens.size);
  const rawRelated = Array.isArray(relRes.data?.d) ? relRes.data.d : [];
  const related = rawRelated
    .filter((item) => {
      const rt = tokensOf(item.Query);
      const hits = rt.filter((t) => qTokens.has(t)).length;
      return hits >= minOverlap && (item.Impressions > 0 || item.BroadImpressions > 0);
    })
    .sort((a, b) => (b.Impressions || 0) - (a.Impressions || 0))
    .slice(0, 5)
    .map((item) => ({
      query: item.Query,
      impressions: Number(item.Impressions || 0),
      broadImpressions: Number(item.BroadImpressions || 0),
    }));

  return { available: true, impressions, broadImpressions, related };
}

async function mapPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

function detectCannibalization(results) {
  const enItems = results.filter((r) => r.lang === 'en' && r.path && r.path !== '/');
  const pairs = [];
  for (let i = 0; i < enItems.length; i++) {
    const aTokens = new Set(tokensOf(enItems[i].query));
    if (aTokens.size < 2) continue;
    for (let j = i + 1; j < enItems.length; j++) {
      const bTokens = new Set(tokensOf(enItems[j].query));
      if (bTokens.size < 2) continue;
      let shared = 0;
      for (const t of aTokens) if (bTokens.has(t)) shared++;
      const jaccard = shared / (aTokens.size + bTokens.size - shared);
      if (jaccard >= 0.65) {
        pairs.push({
          a: enItems[i].path,
          b: enItems[j].path,
          overlapPct: Math.round(jaccard * 100),
        });
      }
    }
  }
  return pairs;
}

async function fetchCompetitorUrls(origin) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const candidates = [`${cleanOrigin}/sitemap.xml`, `${cleanOrigin}/sitemap_index.xml`];
  const urls = new Set();

  for (const smUrl of candidates) {
    const res = await fetchTextWithTimeout(smUrl, 8000);
    if (!res.ok || !res.text.includes('<loc>')) continue;
    const locs = [...res.text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].trim());
    if (res.text.includes('<sitemapindex')) {
      const subMaps = locs.filter((u) => !/blog|post|news|tag|author|es\.|de\.|fr\.|ja\.|zh\./i.test(u)).slice(0, 3);
      for (const sub of subMaps) {
        const subRes = await fetchTextWithTimeout(sub, 8000);
        if (!subRes.ok) continue;
        for (const m of subRes.text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)) {
          urls.add(m[1].trim());
        }
      }
    } else {
      for (const u of locs) urls.add(u);
    }
    if (urls.size > 0) break;
  }
  return [...urls];
}

async function findCompetitorGaps(competitors, ourResults, seedTokens) {
  if (!competitors.length) return [];
  const ourTokenSets = ourResults.map((r) => new Set(tokensOf(`${r.query} ${r.title || ''}`)));
  const gaps = [];

  for (const comp of competitors) {
    const urls = await fetchCompetitorUrls(comp);
    if (!urls.length) {
      gaps.push({ competitor: comp, status: 'sitemap_unavailable', missingTopics: [] });
      continue;
    }
    const candidateSlugs = [];
    for (const u of urls) {
      try {
        const parsed = new URL(u);
        const segs = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
        if (!segs.length || segs.length > 2) continue;
        if (segs.length === 2 && segs[0].length === 2 && segs[0] !== 'en') continue;
        const slug = segs[segs.length - 1];
        if (SKIP_SLUGS.has(slug) || slug.length < 4 || /\.(xml|pdf|png|jpg)$/.test(slug)) continue;
        const q = normalizeQuery(slug);
        const toks = tokensOf(q);
        if (toks.length < 2) continue;
        if (seedTokens.size > 0 && !toks.some((t) => seedTokens.has(t))) continue;
        const covered = ourTokenSets.some((ourSet) => {
          let hit = 0;
          for (const t of toks) if (ourSet.has(t)) hit++;
          return hit / toks.length >= 0.65;
        });
        if (!covered) {
          candidateSlugs.push({ slug: `/${segs.join('/')}`, query: q, url: u });
        }
      } catch {
        // ignore invalid URL
      }
    }
    const seen = new Set();
    const unique = [];
    for (const c of candidateSlugs) {
      if (seen.has(c.query)) continue;
      seen.add(c.query);
      unique.push(c);
      if (unique.length >= 15) break;
    }
    gaps.push({ competitor: comp, status: 'ok', totalSitemapUrls: urls.length, missingTopics: unique });
  }
  return gaps;
}

async function main() {
  const opts = parseArgs(process.argv);
  let brandName = 'Discovery Audit';
  let siteUrl = '';
  let items = [];

  if (opts.appDir) {
    const routesFile = path.join(opts.appDir, 'seo-routes.json');
    if (!fs.existsSync(routesFile)) {
      console.error(`ERROR: ${routesFile} not found. Pass --queries="..." for pre-build discovery.`);
      process.exit(2);
    }
    const cfg = JSON.parse(fs.readFileSync(routesFile, 'utf8'));
    brandName = cfg.brandName || path.basename(opts.appDir);
    siteUrl = cfg.siteUrl || '';
    for (const r of cfg.routes || []) {
      if (r.noindex) continue;
      const cleanSeg = String(r.path || '/').replace(/^\/+|\/+$/g, '').split('/')[0];
      if (SKIP_SLUGS.has(cleanSeg)) continue;
      const lang = r.lang || cfg.defaultLang || 'en';
      if (!opts.includeLocalized && lang !== 'en') continue;
      const query = slugToQuery(r.path, r.h1 || r.title, brandName);
      if (!query) continue;
      items.push({ path: r.path, title: r.title, lang, query });
    }
  } else if (opts.queries.length > 0) {
    items = opts.queries.map((q) => ({ path: null, title: null, lang: 'en', query: normalizeQuery(q) }));
  } else {
    console.error('Usage: node seo-demand-audit.mjs <appDir> [--competitors=...] [--strict] [--json]');
    console.error('   or: node seo-demand-audit.mjs --queries="q1,q2" [--competitors=...]');
    process.exit(2);
  }

  // Prefer Google Ads Keyword Planner API v26 (exact monthly volume in 1 batch call per language)
  let googleAdsEnabled = false;
  const adsPacer = new GoogleAdsPacer({ initialQps: 0.85 });
  const adsMetricsByLang = new Map(); // lang -> Map<query, metric>

  if (!opts.useBingFallback) {
    try {
      await resolveGoogleAdsCustomerId();
      const byLang = new Map();
      for (const item of items) {
        const lang = item.lang || 'en';
        if (!byLang.has(lang)) byLang.set(lang, new Set());
        byLang.get(lang).add(item.query);
        const stem = buildStem(item.query);
        if (stem && stem !== item.query) byLang.get(lang).add(stem);
      }
      for (const [lang, kwSet] of byLang.entries()) {
        const res = await generateKeywordHistoricalMetrics([...kwSet], { lang, pacer: adsPacer });
        if (res.ok) {
          adsMetricsByLang.set(lang, res.metrics);
          googleAdsEnabled = true;
        }
      }
    } catch {
      googleAdsEnabled = false;
    }
  }

  const volumeProvider = googleAdsEnabled
    ? 'google_ads'
    : BING_API_KEY
      ? 'bing_fallback'
      : 'autocomplete_only';

  async function auditQueryItem(item) {
    const { path: routePath, title, lang = 'en', query } = item;
    const stem = buildStem(query);

    const [exactSugs, stemSugs] = await Promise.all([
      googleAutocomplete(query, lang),
      stem !== query ? googleAutocomplete(stem, lang) : Promise.resolve([]),
    ]);

    const normQ = normalizeQuery(query);
    const exactInAuto = exactSugs.some((s) => normalizeQuery(s).includes(normQ) || normQ.includes(normalizeQuery(s)));
    const stemRelevantAuto = stemSugs.filter((s) => {
      const st = tokensOf(s);
      const qt = new Set(tokensOf(query));
      return st.filter((t) => qt.has(t)).length >= Math.min(2, qt.size);
    });

    if (googleAdsEnabled) {
      const mMap = adsMetricsByLang.get(lang) || new Map();
      const exactM = mMap.get(normQ) || null;
      const stemM = stem !== query ? (mMap.get(normalizeQuery(stem)) || null) : null;
      const googleMonthlySearches = exactM?.avgMonthlySearches || 0;
      const stemMonthlySearches = stemM?.avgMonthlySearches || 0;

      // If exact volume is zero/tiny, pull top related keyword idea from Google Ads
      let relatedIdeas = [];
      if (googleMonthlySearches < 50 && items.length <= 30) {
        const ideaRes = await generateKeywordIdeas([query], { lang, pageSize: 10, pacer: adsPacer });
        if (ideaRes.ok) {
          const qt = new Set(tokensOf(query));
          const minOverlap = Math.min(2, qt.size);
          relatedIdeas = ideaRes.items
            .filter((x) => x.avgMonthlySearches > 0 && tokensOf(x.query).filter((t) => qt.has(t)).length >= minOverlap)
            .sort((a, b) => b.avgMonthlySearches - a.avgMonthlySearches)
            .slice(0, 4);
        }
      }

      let verdict = 'PRUNE_OR_RETARGET';
      let reason = 'No Google Autocomplete match and 0 Google monthly searches';
      let suggestedPhrasing = null;

      if (googleMonthlySearches >= 50 || exactInAuto || exactSugs.length >= 2) {
        verdict = 'KEEP';
        const signals = [];
        if (googleMonthlySearches > 0) {
          const cpc = exactM?.highTopOfPageBidUsd != null ? ` · CPC $${exactM.lowTopOfPageBidUsd ?? 0}–$${exactM.highTopOfPageBidUsd}` : '';
          const comp = exactM?.competition && exactM.competition !== 'UNSPECIFIED' ? ` · ${exactM.competition}` : '';
          signals.push(`Google: ${googleMonthlySearches.toLocaleString()}/mo${comp}${cpc}`);
        }
        if (exactSugs.length > 0) signals.push(`Auto: ${exactSugs.length}`);
        reason = signals.join(' · ') || 'Verified demand';
      } else if (stemMonthlySearches >= 50 || relatedIdeas.length >= 1 || stemRelevantAuto.length >= 1) {
        verdict = 'RENAME';
        suggestedPhrasing = relatedIdeas[0]?.query || stemRelevantAuto[0] || stem;
        reason = `Weak exact match (${googleMonthlySearches}/mo), stronger demand on "${suggestedPhrasing}"`;
      } else if (stemSugs.length >= 1 || googleMonthlySearches > 0) {
        verdict = 'RENAME';
        suggestedPhrasing = stemSugs[0] || stem;
        reason = `Low exact signal; closer real search is "${suggestedPhrasing}"`;
      }

      let hotnessTier = 'COLD';
      if (googleMonthlySearches >= 10000) {
        hotnessTier = 'HOT_HEAD';
      } else if (googleMonthlySearches >= 1500) {
        hotnessTier = 'WARM_MID';
      } else if (googleMonthlySearches >= 100 || exactSugs.length >= 6) {
        hotnessTier = 'LONG_TAIL';
      }

      return {
        path: routePath || null,
        title: title || null,
        lang,
        query,
        stem,
        verdict,
        hotnessTier,
        googleMonthlySearches,
        competition: exactM?.competition || 'UNSPECIFIED',
        competitionIndex: exactM?.competitionIndex ?? null,
        cpcLowUsd: exactM?.lowTopOfPageBidUsd ?? null,
        cpcHighUsd: exactM?.highTopOfPageBidUsd ?? null,
        trend3mPct: exactM?.trend3mPct ?? null,
        reason,
        suggestedPhrasing,
        googleExactSuggestions: exactSugs.slice(0, 5),
        googleStemSuggestions: stemRelevantAuto.slice(0, 5),
        relatedIdeas,
      };
    }

    // Legacy Bing Webmaster API fallback when Google Ads SA is unavailable
    const [bingExact, bingStem] = await Promise.all([
      bingKeywordStats(query, lang),
      stem !== query ? bingKeywordStats(stem, lang) : Promise.resolve({ available: false, impressions: 0, broadImpressions: 0, related: [] }),
    ]);

    const bingExactImp = bingExact.impressions || 0;
    const bingBroadImp = Math.max(bingExact.broadImpressions || 0, bingStem.broadImpressions || 0);
    const bingStemImp = bingStem.impressions || 0;

    let verdict = 'PRUNE_OR_RETARGET';
    let reason = 'No Google Autocomplete match and 0 Bing 90-day impressions';
    let suggestedPhrasing = null;

    if (exactInAuto || exactSugs.length >= 2 || bingExactImp >= 5) {
      verdict = 'KEEP';
      const signals = [];
      if (exactSugs.length > 0) signals.push(`Google Auto: ${exactSugs.length}`);
      if (bingExactImp > 0) signals.push(`Bing 90d: ${bingExactImp} exact / ${bingExact.broadImpressions} broad`);
      reason = signals.join(' · ') || 'Verified demand';
    } else if (stemRelevantAuto.length >= 1 || bingStemImp >= 5 || bingBroadImp >= 20 || bingExact.related.length >= 1) {
      verdict = 'RENAME';
      suggestedPhrasing = stemRelevantAuto[0] || bingExact.related[0]?.query || bingStem.related?.[0]?.query || stem;
      reason = `Weak exact match, but strong demand on "${suggestedPhrasing}"`;
    } else if (stemSugs.length >= 1 || bingExactImp > 0 || bingBroadImp > 0) {
      verdict = 'RENAME';
      suggestedPhrasing = stemSugs[0] || stem;
      reason = `Low exact signal; closer real search is "${suggestedPhrasing}"`;
    }

    const estGoogleMonthly = bingExactImp > 0 ? Math.round((bingExactImp / 3) * 15) : 0;
    let hotnessTier = 'COLD';
    if (bingExactImp >= 2000) hotnessTier = 'HOT_HEAD';
    else if (bingExactImp >= 300) hotnessTier = 'WARM_MID';
    else if (bingExactImp >= 20 || exactSugs.length >= 6) hotnessTier = 'LONG_TAIL';

    return {
      path: routePath || null,
      title: title || null,
      lang,
      query,
      stem,
      verdict,
      hotnessTier,
      googleMonthlySearches: estGoogleMonthly,
      reason,
      suggestedPhrasing,
      googleExactSuggestions: exactSugs.slice(0, 5),
      googleStemSuggestions: stemRelevantAuto.slice(0, 5),
      bingExactImpressions90d: bingExactImp,
      bingBroadImpressions90d: bingBroadImp,
      bingRelated: (bingExact.related.length ? bingExact.related : bingStem.related || []).slice(0, 4),
    };
  }

  const results = await mapPool(items, opts.concurrency, auditQueryItem);
  const cannibalization = detectCannibalization(results);

  const seedTokens = new Set();
  for (const r of results.slice(0, 8)) {
    for (const t of tokensOf(r.query)) seedTokens.add(t);
  }
  const competitorGaps = await findCompetitorGaps(opts.competitors, results, seedTokens);

  const totalGoogleMonthlySearches = results.reduce((sum, r) => sum + (r.googleMonthlySearches || 0), 0);
  const hotHeadCount = results.filter((r) => r.hotnessTier === 'HOT_HEAD').length;
  const warmMidCount = results.filter((r) => r.hotnessTier === 'WARM_MID').length;

  let clusterScale = 'UNVERIFIED_NO_VOLUME_API';
  if (googleAdsEnabled || BING_API_KEY) {
    if (hotHeadCount >= 1 && totalGoogleMonthlySearches >= 20000) {
      clusterScale = 'STANDALONE_READY';
    } else if (totalGoogleMonthlySearches >= 3000) {
      clusterScale = 'HUB_SUBFOLDER';
    } else {
      clusterScale = 'TOO_COLD';
    }
  }

  const summary = {
    brandName,
    siteUrl,
    auditedAt: new Date().toISOString(),
    volumeProvider,
    googleAdsEnabled,
    totalAudited: results.length,
    keepCount: results.filter((r) => r.verdict === 'KEEP').length,
    renameCount: results.filter((r) => r.verdict === 'RENAME').length,
    pruneOrRetargetCount: results.filter((r) => r.verdict === 'PRUNE_OR_RETARGET').length,
    hotHeadCount,
    warmMidCount,
    totalGoogleMonthlySearches,
    clusterScale,
    cannibalizationPairs: cannibalization,
    competitorGaps,
    routes: results,
  };

  if (opts.outFile) {
    fs.writeFileSync(opts.outFile, JSON.stringify(summary, null, 2));
  }

  if (opts.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`\n=== SEO Demand Audit: ${brandName} ${siteUrl ? `(${siteUrl})` : ''} ===`);
    console.log(`Audited: ${summary.totalAudited} | KEEP: ${summary.keepCount} | RENAME: ${summary.renameCount} | PRUNE/RETARGET: ${summary.pruneOrRetargetCount} | Volume API: ${volumeProvider}`);
    console.log(
      `Hotness & Scale: ${clusterScale} | HOT_HEAD: ${hotHeadCount} | WARM_MID: ${warmMidCount} | Cluster Google Monthly Searches: ${totalGoogleMonthlySearches.toLocaleString()}/mo\n`,
    );
    for (const r of results) {
      const tag = r.verdict === 'KEEP' ? '[KEEP]  ' : r.verdict === 'RENAME' ? '[RENAME]' : '[PRUNE] ';
      const heat = `[${r.hotnessTier.padEnd(9)}]`;
      const loc = r.path ? `${r.path} -> ` : '';
      const extra = r.suggestedPhrasing ? ` | Try: "${r.suggestedPhrasing}"` : '';
      const topSug = r.googleExactSuggestions[0] || r.googleStemSuggestions[0] || '';
      const trend = r.trend3mPct != null ? ` | 3m Trend: ${r.trend3mPct >= 0 ? '+' : ''}${r.trend3mPct}%` : '';
      console.log(`${tag} ${heat} ${loc}"${r.query}" (${r.reason}${trend})${extra}${topSug && !extra ? ` | Auto: "${topSug}"` : ''}`);
    }
    if (cannibalization.length) {
      console.log('\nPotential Cannibalization (>=65% keyword overlap):');
      for (const c of cannibalization) {
        console.log(`  - ${c.a}  <->  ${c.b} (${c.overlapPct}% overlap)`);
      }
    }
    if (competitorGaps.length) {
      console.log('\nCompetitor Sitemap Gap Ideas:');
      for (const g of competitorGaps) {
        if (g.status !== 'ok') {
          console.log(`  - ${g.competitor}: sitemap unavailable`);
        } else {
          console.log(`  - ${g.competitor} (${g.totalSitemapUrls} URLs) -> ${g.missingTopics.length} missing relevant topics:`);
          for (const t of g.missingTopics.slice(0, 8)) {
            console.log(`      * "${t.query}" (${t.slug})`);
          }
        }
      }
    }
  }

  if (opts.standalone && (googleAdsEnabled || BING_API_KEY) && clusterScale !== 'STANDALONE_READY') {
    console.error(
      `\nSTANDALONE SCALE GATE FAILED: clusterScale=${clusterScale} (HOT_HEAD=${hotHeadCount}, Google Monthly=${totalGoogleMonthlySearches.toLocaleString()}; standalone .com requires >=1 HOT_HEAD >=10,000/mo AND >=20,000 combined monthly searches). Route as a crispwebtools.com Hub subfolder or pick a hotter niche.`,
    );
    process.exit(1);
  }

  if (opts.strict) {
    const pruneRatio = summary.totalAudited > 0 ? summary.pruneOrRetargetCount / summary.totalAudited : 0;
    if (pruneRatio > 0.3) {
      console.error(`\nSTRICT GATE FAILED: ${Math.round(pruneRatio * 100)}% of audited routes (${summary.pruneOrRetargetCount}/${summary.totalAudited}) have zero verified search demand (max allowed: 30%).`);
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
