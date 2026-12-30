#!/usr/bin/env node
/**
 * scout-evergreen-seeds.mjs — Traffic-First ($0/mo) Rotating Evergreen Keyword Miner for Agent 1B (Track B).
 *
 * Guarantees BOTH high search traffic AND diversity on every run:
 *   1. Rotates across a 60-seed, 12-vertical bank (sampling 5 random verticals / 25 seeds per run by default,
 *      plus any custom `--seeds` or paywalled competitor `--sitemaps`).
 *   2. Calls Bing Webmaster `GetRelatedKeywords` (`$BING_WEBMASTER_API_KEY`) for real 90-day US impressions.
 *   3. Strips trademarks, annual rollovers (2024-2039), micro-niches below `--min-bing-exact`,
 *      AND automatically excludes every active/blocked keyword in `STUDIO_IDEA_LEDGER.jsonl` (zero context cost).
 *   4. Sorts strictly by real search traffic descending (`estGoogleMonthly` scaled from Bing 90d exact).
 *
 * Usage:
 *   node scripts/scout-evergreen-seeds.mjs --out=/tmp/evergreen-traffic-seeds.json
 *   node scripts/scout-evergreen-seeds.mjs --verticals=5 --sample=25 --min-bing-exact=1500
 *   node scripts/scout-evergreen-seeds.mjs --seeds="video compressor,floor plan maker" --sitemaps="https://www.kapwing.com/sitemap.xml"
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BING_API_KEY = (process.env.BING_WEBMASTER_API_KEY || '').trim();
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// 60 broad tool-intent roots across 12 unrelated verticals (rotated every run for diversity)
const SEED_BANK_BY_VERTICAL = {
  video_creator: [
    'video compressor online', 'subtitle generator', 'video trimmer online', 'gif maker online', 'screen recorder online',
  ],
  audio_music: [
    'audio converter online', 'voice remover online', 'audio cutter online', 'metronome online', 'pitch shifter online',
  ],
  image_ai_lastmile: [
    'background remover', 'image upscaler', 'heic to jpg', 'webp to png', 'image compressor online',
  ],
  design_print: [
    'mockup generator', 'svg converter', 'font generator', 'pixel art maker', 'color palette generator',
  ],
  architecture_cad: [
    'floor plan maker', 'diagram maker online', 'room layout planner', 'stl viewer online', 'square footage calculator',
  ],
  smb_docs: [
    'invoice generator', 'receipt generator', 'signature generator', 'pay stub generator', 'qr code generator',
  ],
  ecommerce_shipping: [
    'barcode generator', 'shipping label maker', 'profit margin calculator', 'sku generator', 'dimensional weight calculator',
  ],
  data_dev: [
    'csv converter', 'json formatter', 'sql formatter', 'regex tester', 'markdown to pdf',
  ],
  education_teachers: [
    'flashcard maker', 'worksheet generator', 'crossword puzzle maker', 'word search generator', 'rubric maker',
  ],
  gaming_daily: [
    'daily word game', 'typing speed test', 'chess puzzle', 'sudoku online', 'memory game online',
  ],
  finance_calc: [
    'mortgage calculator', 'compound interest calculator', 'loan amortization calculator', 'retirement calculator', 'net worth calculator',
  ],
  fitness_culinary: [
    'macro calculator', 'pace calculator', 'recipe converter', 'meal planner', 'tdee calculator',
  ],
};

const TRADEMARK_BLOCKLIST = [
  'openai', 'chatgpt', 'claude', 'anthropic', 'gemini', 'google', 'apple', 'iphone',
  'microsoft', 'windows', 'excel', 'word', 'powerpoint', 'adobe', 'photoshop', 'illustrator',
  'figma', 'canva', 'roblox', 'minecraft', 'fortnite', 'tiktok', 'instagram', 'youtube',
  'facebook', 'meta', 'netflix', 'spotify', 'amazon', 'shopify', 'stripe', 'discord',
  'slack', 'notion', 'tesla', 'nvidia', 'whatsapp', 'snapchat', 'pinterest', 'linkedin',
  'desmos', 'wolfram', 'symbolab', 'photomath', 'grammarly', 'capcut',
];

// Ultra-generic DR-95/SERP-widget head terms that drown out actionable tool clusters
const GENERIC_HEAD_BLOCKLIST = new Set([
  'calculator', 'calculator online', 'calculator free', 'online calculator', 'free calculator',
  'scientific calculator', 'graphing calculator', 'percentage calculator', 'age calculator',
  'bmi calculator', 'date calculator', 'time calculator', 'gpa calculator', 'grade calculator',
  'mortgage calculator', 'loan calculator', 'tip calculator', 'discount calculator',
]);

const STOPWORDS = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'free', 'online', 'tool']);
const TOOL_INTENT_RE = /\b(calculator|converter|generator|maker|creator|editor|compressor|resizer|cropper|remover|checker|validator|viewer|formatter|splitter|merger|extractor|optimizer|planner|simulator|builder|designer|translator|transcriber|recorder|player|tester|test|game|quiz|puzzle|cutter|trimmer|shifter|upscaler|metronome|sudoku|online|free|to\s+[a-z0-9]{2,5})\b/i;
const ROLLOVER_YEAR_RE = /\b(202[4-9]|203\d)\b/;

function parseArgs(argv) {
  const opts = {
    seeds: null,
    sitemaps: [],
    verticalCount: 5,
    sampleCount: 25,
    all: false,
    minBingExact: 1500,
    maxResults: 60,
    concurrency: 6,
    ledgerPath: path.join(os.homedir(), 'repos', 'web-apps', 'STUDIO_IDEA_LEDGER.jsonl'),
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--seeds=')) {
      opts.seeds = arg.slice('--seeds='.length).split(',').map((s) => s.trim()).filter(Boolean).map((seed) => ({ vertical: 'custom', seed }));
    } else if (arg.startsWith('--sitemaps=')) {
      opts.sitemaps = arg.slice('--sitemaps='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--verticals=')) {
      opts.verticalCount = Math.max(1, Number(arg.split('=')[1]) || 5);
    } else if (arg.startsWith('--sample=')) {
      opts.sampleCount = Math.max(1, Number(arg.split('=')[1]) || 25);
    } else if (arg === '--all') {
      opts.all = true;
    } else if (arg.startsWith('--min-bing-exact=')) {
      opts.minBingExact = Number(arg.split('=')[1]) || 1500;
    } else if (arg.startsWith('--max=')) {
      opts.maxResults = Number(arg.split('=')[1]) || 60;
    } else if (arg.startsWith('--concurrency=')) {
      opts.concurrency = Math.max(1, Math.min(10, Number(arg.split('=')[1]) || 6));
    } else if (arg.startsWith('--ledger=')) {
      opts.ledgerPath = arg.slice('--ledger='.length).trim();
    } else if (arg.startsWith('--out=')) {
      opts.out = arg.slice('--out='.length).trim();
    }
  }
  return opts;
}

function isoDateDaysAgo(days) {
  return new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10);
}

function normKey(q) {
  return [...new Set(
    String(q || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOPWORDS.has(t))
  )].sort().join(' ');
}

function loadBlockedLedgerSet(ledgerPath) {
  const blocked = new Set();
  if (!ledgerPath || !fs.existsSync(ledgerPath)) return blocked;
  const today = new Date().toISOString().slice(0, 10);
  const lines = fs.readFileSync(ledgerPath, 'utf8').split('\n').filter(Boolean);
  for (const line of lines) {
    try {
      const row = JSON.parse(line);
      if (!row.recheckAfter || today < row.recheckAfter) {
        if (row.kw) blocked.add(row.kw.toLowerCase());
        if (row.norm) blocked.add(row.norm);
      }
    } catch {
      // ignore malformed line
    }
  }
  return blocked;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function selectSeedList(opts) {
  if (opts.seeds) return { verticalsPicked: ['custom'], seedList: opts.seeds };
  const allVerticals = Object.keys(SEED_BANK_BY_VERTICAL);
  if (opts.all) {
    const seedList = allVerticals.flatMap((v) => SEED_BANK_BY_VERTICAL[v].map((seed) => ({ vertical: v, seed })));
    return { verticalsPicked: allVerticals, seedList };
  }
  const pickedVerticals = shuffle(allVerticals).slice(0, Math.min(opts.verticalCount, allVerticals.length));
  const pool = pickedVerticals.flatMap((v) => SEED_BANK_BY_VERTICAL[v].map((seed) => ({ vertical: v, seed })));
  return { verticalsPicked: pickedVerticals, seedList: shuffle(pool).slice(0, opts.sampleCount) };
}

function hasTrademark(text) {
  const lower = ` ${String(text || '').toLowerCase()} `;
  return TRADEMARK_BLOCKLIST.some((tm) => lower.includes(` ${tm} `) || lower.includes(` ${tm}-`) || lower.includes(`-${tm} `));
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

async function fetchBingRelated(seed) {
  const startDate = isoDateDaysAgo(90);
  const endDate = isoDateDaysAgo(1);
  const url = `https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?q=${encodeURIComponent(seed)}&country=us&language=en-US&startDate=${startDate}&endDate=${endDate}&apikey=${encodeURIComponent(BING_API_KEY)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { error: `HTTP ${res.status}`, items: [] };
    const data = await res.json();
    const rows = Array.isArray(data?.d) ? data.d : [];
    return {
      error: null,
      items: rows.map((r) => ({
        query: String(r.Query || '').trim().toLowerCase(),
        bing90dExact: Number(r.Impressions || 0),
        bing90dBroad: Number(r.BroadImpressions || 0),
      })),
    };
  } catch (err) {
    return { error: err.message, items: [] };
  }
}

async function extractSitemapSeeds(sitemapUrl) {
  try {
    const res = await fetch(sitemapUrl, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
    const seeds = [];
    for (const loc of locs) {
      try {
        const u = new URL(loc);
        const seg = u.pathname.split('/').filter(Boolean).pop() || '';
        const phrase = seg.replace(/[-_]+/g, ' ').replace(/\.(html?|php|aspx?)$/i, '').trim().toLowerCase();
        if (phrase.length >= 6 && phrase.length <= 45 && TOOL_INTENT_RE.test(phrase) && !hasTrademark(phrase)) {
          seeds.push({ vertical: `sitemap:${u.hostname}`, seed: phrase });
        }
      } catch {
        // ignore invalid URLs
      }
    }
    return shuffle(seeds).slice(0, 15);
  } catch {
    return [];
  }
}

async function main() {
  if (!BING_API_KEY) {
    console.error('❌ BING_WEBMASTER_API_KEY is not set in environment.');
    process.exit(1);
  }

  const opts = parseArgs(process.argv);
  const blockedLedger = loadBlockedLedgerSet(opts.ledgerPath);
  const { verticalsPicked, seedList: baseSeeds } = selectSeedList(opts);
  const sitemapSeeds = (await Promise.all(opts.sitemaps.map(extractSitemapSeeds))).flat();
  const seedList = [...baseSeeds, ...sitemapSeeds];

  const responses = await mapPool(seedList, opts.concurrency, async (entry) => {
    const r = await fetchBingRelated(entry.seed);
    return { ...entry, ...r };
  });

  const merged = new Map();
  let errors = 0;
  let totalRaw = 0;
  let ledgerSkipped = 0;

  for (const res of responses) {
    if (res.error) {
      errors++;
      continue;
    }
    for (const item of res.items) {
      totalRaw++;
      if (!item.query || item.bing90dExact < opts.minBingExact) continue;
      if (item.query.split(/\s+/).length < 2 || GENERIC_HEAD_BLOCKLIST.has(item.query)) continue;
      if (hasTrademark(item.query) || ROLLOVER_YEAR_RE.test(item.query)) continue;
      if (!TOOL_INTENT_RE.test(item.query)) continue;

      const nk = normKey(item.query);
      if (blockedLedger.has(item.query) || (nk && blockedLedger.has(nk))) {
        ledgerSkipped++;
        continue;
      }

      const existing = merged.get(item.query);
      if (existing) {
        existing.bing90dExact = Math.max(existing.bing90dExact, item.bing90dExact);
        existing.bing90dBroad = Math.max(existing.bing90dBroad, item.bing90dBroad);
        if (!existing.fromSeeds.includes(res.seed)) existing.fromSeeds.push(res.seed);
      } else {
        const estGoogleMonthlyLow = Math.round(item.bing90dExact * 4);
        const estGoogleMonthlyHigh = Math.round(item.bing90dExact * 6.7);
        merged.set(item.query, {
          query: item.query,
          vertical: res.vertical,
          fromSeeds: [res.seed],
          bing90dExact: item.bing90dExact,
          bing90dBroad: item.bing90dBroad,
          estGoogleMonthlyLow,
          estGoogleMonthlyHigh,
        });
      }
    }
  }

  // Balance output across sampled verticals (max 12 per vertical) so no single vertical hogs the list
  const perVertCount = {};
  const ranked = [...merged.values()]
    .sort((a, b) => b.bing90dExact - a.bing90dExact)
    .filter((item) => {
      perVertCount[item.vertical] = (perVertCount[item.vertical] || 0) + 1;
      return perVertCount[item.vertical] <= 12;
    })
    .slice(0, opts.maxResults);

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'B_EVERGREEN',
    source: 'bing_webmaster_related_keywords',
    verticalsPicked,
    seedsPolled: seedList.length,
    minBing90dExact: opts.minBingExact,
    counts: {
      rawExpanded: totalRaw,
      ledgerSkipped,
      qualifiedHighTraffic: ranked.length,
      errors,
    },
    candidates: ranked,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${ranked.length} net-new high-traffic Evergreen seeds (${verticalsPicked.join(', ')}) to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
