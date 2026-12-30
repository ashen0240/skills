#!/usr/bin/env node
/**
 * scout-zeroday-signals.mjs — Free ($0/mo) 24h Google Trends Zero-Day Scraper for Agent 1A (Track A).
 *
 * Google Trends ONLY:
 *   1. Google Trends `ds:0` full Trending Now feed (US, GB, CA, AU; 24h window, ACTIVE non-noise categories)
 *   2. Google Trends RSS (US, GB, CA, AU; enriches matching trends with live news headlines)
 *
 * Usage:
 *   node scripts/scout-zeroday-signals.mjs --out=/tmp/candidates-zeroday-raw.json
 *   node scripts/scout-zeroday-signals.mjs --hours=24 --geos=US,GB,CA,AU --min-trends-vol=1000
 */

import fs from 'node:fs';
import path from 'node:path';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const TRADEMARK_BLOCKLIST = [
  'openai', 'chatgpt', 'claude', 'anthropic', 'gemini', 'google', 'apple', 'iphone',
  'microsoft', 'windows', 'adobe', 'photoshop', 'figma', 'canva', 'roblox', 'minecraft',
  'tiktok', 'instagram', 'youtube', 'facebook', 'meta', 'netflix', 'spotify', 'amazon',
  'shopify', 'stripe', 'discord', 'slack', 'notion', 'tesla', 'nvidia', 'postman', 'bruno',
];

// Google Trends ds:0 numeric category IDs mapped from live US payloads
const GT_CATEGORY_NAMES = {
  1: 'autos',
  2: 'beauty_fashion',
  3: 'business_finance',
  4: 'entertainment',
  5: 'food_drink',
  6: 'games',
  7: 'health',
  8: 'hobbies_leisure',
  9: 'jobs_education',
  10: 'law_government',
  11: 'other',
  13: 'pets_animals',
  14: 'politics',
  15: 'science',
  16: 'shopping',
  17: 'sports',
  18: 'technology',
  19: 'travel',
  20: 'climate_weather',
};

// Excluded noise categories (celebrity/entertainment, politics, sports, weather)
const GT_NOISE_CATS = new Set([4, 14, 17, 20]);

function parseArgs(argv) {
  const opts = {
    hours: 24,
    geos: ['US', 'GB', 'CA', 'AU'],
    minTrendsVol: 1000,
    maxResults: 60,
    includeEndedTrends: false,
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--hours=')) opts.hours = Number(arg.split('=')[1]) || 24;
    else if (arg.startsWith('--geos=')) opts.geos = arg.split('=')[1].split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    else if (arg.startsWith('--min-trends-vol=')) opts.minTrendsVol = Number(arg.split('=')[1]) || 1000;
    else if (arg.startsWith('--max=')) opts.maxResults = Number(arg.split('=')[1]) || 60;
    else if (arg === '--include-ended') opts.includeEndedTrends = true;
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length).trim();
  }
  return opts;
}

function hasTrademark(text) {
  const lower = ` ${String(text || '').toLowerCase()} `;
  return TRADEMARK_BLOCKLIST.some((tm) => lower.includes(` ${tm} `) || lower.includes(` ${tm}-`) || lower.includes(`-${tm} `));
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function freshnessTier(ageHours) {
  if (typeof ageHours !== 'number' || Number.isNaN(ageHours)) return 'FRESH_<=24H';
  if (ageHours <= 12) return 'HOT_<=12H';
  return 'FRESH_<=24H';
}

async function pollGoogleTrendsRss(geos) {
  const headlineMap = new Map();
  await Promise.all(
    geos.map(async (geo) => {
      try {
        const res = await fetch(`https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`, {
          headers: { 'User-Agent': UA },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return;
        const xml = await res.text();
        const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
        for (const it of items) {
          const title = decodeXmlEntities((it.match(/<title>(.*?)<\/title>/) || [])[1] || '').trim();
          if (!title) continue;
          const headlines = [...it.matchAll(/<ht:news_item_title>(.*?)<\/ht:news_item_title>/g)]
            .map((m) => decodeXmlEntities(m[1]).trim())
            .filter(Boolean)
            .slice(0, 3);
          const key = title.toLowerCase();
          if (headlines.length > 0 && !headlineMap.has(key)) {
            headlineMap.set(key, headlines);
          }
        }
      } catch {
        // RSS enrichment is best-effort
      }
    })
  );
  return headlineMap;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchTextWithBackoff(url, { timeoutMs = 10000, maxRetries = 2 } = {}) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if ((res.status === 429 || res.status === 503) && attempt < maxRetries) {
        const retryAfterSec = Number(res.headers.get('retry-after') || 0);
        const backoffMs = retryAfterSec > 0
          ? Math.min(8000, retryAfterSec * 1000)
          : 900 * (2 ** attempt) + Math.floor(Math.random() * 300);
        await sleep(backoffMs);
        continue;
      }
      if (!res.ok) return { ok: false, status: res.status, text: '', error: `HTTP ${res.status}` };
      return { ok: true, status: res.status, text: await res.text(), error: null };
    } catch (err) {
      if (attempt < maxRetries) {
        await sleep(700 * (attempt + 1));
        continue;
      }
      return { ok: false, status: 0, text: '', error: err.message };
    }
  }
  return { ok: false, status: 0, text: '', error: 'exhausted retries' };
}

function validateDs0Schema(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return 'empty ds:0 rows array';
  const sample = rows.slice(0, 5);
  const validCount = sample.filter((r) =>
    Array.isArray(r) &&
    typeof r[0] === 'string' && r[0].trim().length > 0 &&
    typeof r[3]?.[0] === 'number' && r[3][0] > 1700000000 &&
    typeof r[6] === 'number'
  ).length;
  if (validCount === 0) {
    return 'ds:0 positional schema mismatch (Google may have reordered columns: expected row[0]=term, row[3][0]=epochSec, row[6]=volume)';
  }
  return null;
}

async function pollGoogleTrends(opts) {
  // Google Trends server only accepts hours in {4, 24, 48, 168}
  const serverHours = opts.hours <= 4 ? 4 : opts.hours <= 24 ? 24 : 48;
  const nowSec = Date.now() / 1000;
  const headlineMap = await pollGoogleTrendsRss(opts.geos);
  const merged = new Map();
  const errors = [];

  await Promise.all(
    opts.geos.map(async (geo) => {
      try {
        const url = `https://trends.google.com/trending?geo=${encodeURIComponent(geo)}&hl=en-US&hours=${serverHours}`;
        const res = await fetchTextWithBackoff(url, { timeoutMs: 10000, maxRetries: 2 });
        if (!res.ok) {
          errors.push({ source: 'google_trends', geo, error: res.error });
          return;
        }
        const html = res.text;
        const m = html.match(/AF_initDataCallback\(\{key:\s*'ds:0'[\s\S]*?data:(\[[\s\S]*?\]),\s*sideChannel:/);
        if (!m) {
          errors.push({ source: 'google_trends', geo, error: 'ds:0 payload not found' });
          return;
        }
        const parsed = JSON.parse(m[1]);
        const rows = parsed[1] || [];
        const schemaErr = validateDs0Schema(rows);
        if (schemaErr) {
          errors.push({ source: 'google_trends', geo, error: schemaErr });
          return;
        }

        for (const row of rows) {
          const term = String(row[0] || '').trim();
          if (!term) continue;
          const startSec = row[3]?.[0];
          const endSec = row[4]?.[0] || null;
          if (!startSec) continue;
          const ageHours = Number(((nowSec - startSec) / 3600).toFixed(1));
          if (ageHours > opts.hours) continue;
          if (!opts.includeEndedTrends && endSec) continue;

          const cats = Array.isArray(row[10]) ? row[10] : [];
          if (cats.some((c) => GT_NOISE_CATS.has(c))) continue;

          const volume = Number(row[6] || 0);
          if (volume < opts.minTrendsVol) continue;

          const pctIncrease = Number(row[8] || 0);
          const related = Array.isArray(row[9]) ? row[9].slice(0, 6) : [];
          const catNames = cats.map((c) => GT_CATEGORY_NAMES[c] || `cat_${c}`);
          const key = term.toLowerCase();

          if (merged.has(key)) {
            const existing = merged.get(key);
            if (!existing.metrics.geos.includes(geo)) existing.metrics.geos.push(geo);
            existing.metrics.volume = Math.max(existing.metrics.volume, volume);
            existing.metrics.pctIncrease = Math.max(existing.metrics.pctIncrease, pctIncrease);
            existing.metrics.ageHours = Math.min(existing.metrics.ageHours, ageHours);
            existing.freshnessTier = freshnessTier(existing.metrics.ageHours);
            continue;
          }

          merged.set(key, {
            source: 'google_trends',
            funnel: 'zero_day',
            freshnessTier: freshnessTier(ageHours),
            rawTerm: term,
            title: term,
            description: related.length > 0 ? `Related: ${related.join(', ')}` : term,
            triggerUrl: `https://trends.google.com/trends/explore?q=${encodeURIComponent(term)}&geo=${geo}&date=now%201-d`,
            categories: catNames,
            relatedQueries: related,
            newsHeadlines: headlineMap.get(key) || [],
            metrics: {
              volume,
              pctIncrease,
              ageHours,
              active: !endSec,
              geos: [geo],
            },
            trademarkFlag: hasTrademark(`${term} ${related.join(' ')}`),
          });
        }
      } catch (err) {
        errors.push({ source: 'google_trends', geo, error: err.message });
      }
    })
  );

  const sorted = [...merged.values()].sort((a, b) => {
    if (a.freshnessTier !== b.freshnessTier) return a.freshnessTier === 'HOT_<=12H' ? -1 : 1;
    return (b.metrics.volume * b.metrics.geos.length) - (a.metrics.volume * a.metrics.geos.length);
  });

  return { candidates: sorted.slice(0, opts.maxResults), errors };
}

async function main() {
  const opts = parseArgs(process.argv);
  const { candidates, errors } = await pollGoogleTrends(opts);

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'A_ZERO_DAY',
    sourceMode: 'google_trends_only',
    windowHours: opts.hours,
    geos: opts.geos,
    counts: {
      googleTrends: candidates.length,
      hot12h: candidates.filter((c) => c.freshnessTier === 'HOT_<=12H').length,
      fresh24h: candidates.filter((c) => c.freshnessTier === 'FRESH_<=24H').length,
      errors: errors.length,
    },
    errors,
    candidates,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${report.counts.googleTrends} Google Trends signals (${opts.hours}h window) to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
