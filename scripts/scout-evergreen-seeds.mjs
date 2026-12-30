#!/usr/bin/env node
/**
 * scout-evergreen-seeds.mjs — Pure Random-Dictionary, Traffic-First ($0/mo) Evergreen Miner (Track B).
 *
 * ZERO vertical boxes, ZERO positive tool-word steering ("calculator"/"converter"), ZERO post-Bing noise filtering.
 *
 * Threshold Derivation (Why --min-bing-exact=3000 primary / 12,000 cluster?):
 *   - Studio Core Business Model absolute minimum (Easy SERP, Day-1 Stripe Pass, No AIO):
 *       $30/day = $900/mo ÷ $0.12/visit = 7,500 site visits/mo
 *       7,500 visits/mo ÷ 10% Top-3 CTR = 75,000 Google cluster searches/mo
 *   - Bing Webmaster API returns 90-day US exact impressions (~5%–8.3% of US Google volume):
 *       Est. Monthly Google Searches = (Bing 90d Exact / 3 months) × (12x to 20x) = Bing 90d Exact × (4 to 6.7)
 *   - Working backwards from 75,000 Google searches/mo:
 *       Combined cluster floor (primary + 3–5 sub-keywords) = 75,000 ÷ 6.7 ≈ 11,200 → ≥ 12,000 Bing 90d exact
 *       Single primary keyword floor (25%–50% of cluster)   = ≥ 3,000 Bing 90d exact (~12k–20k/mo on 1 term alone)
 *       (If Google AIO appears at 4% CTR, cluster floor is 2.5x higher: ≥ 30,000 Bing 90d exact.
 *        Repeat-habit daily games are exempt down to ≥ 1,500 Bing 90d exact due to direct return visits.)
 *
 * How it works:
 *   1. Loads `scripts/data/english-20k-clean.txt` (17,472 words: Google 20k corpus minus swears,
 *      grammar glue & pure first names + 480 modern games/platforms/creator/SaaS/file-format ecosystems).
 *   2. Samples 70% from top half (1k–10k + modern ecosystems) and 30% from bottom half (10k–20k)
 *      in batches of 30 random words (never repeating within a run).
 *   3. Expands each word via Bing Webmaster `GetRelatedKeywords` (`$BING_WEBMASTER_API_KEY`) for real 90d impressions.
 *   4. Only filters out queries below `--min-bing-exact` (default 3000) and already-evaluated entries in
 *      `STUDIO_IDEA_LEDGER.jsonl`. Loops up to `--max-batches=4` until `--target=30` net-new queries are found.
 *
 * Usage:
 *   node scripts/scout-evergreen-seeds.mjs --out=/tmp/evergreen-traffic-seeds.json
 *   node scripts/scout-evergreen-seeds.mjs --batch-size=30 --min-bing-exact=3000 --target=40 --max-batches=4
 *   node scripts/scout-evergreen-seeds.mjs --words="roblox,rhythm,crochet" --min-bing-exact=1500
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BING_API_KEY = (process.env.BING_WEBMASTER_API_KEY || '').trim();
const DEFAULT_DICT_PATH = path.join(__dirname, 'data', 'english-20k-clean.txt');
const STOPWORDS = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'free', 'online', 'tool']);

function parseArgs(argv) {
  const opts = {
    words: null,
    drill: null,
    drillMinFreq: 25, // All common 2-letter word starts occurring >=25x in english-20k-clean.txt (~120-150 bigrams)
    drillBingLimit: 40, // Max unique autocomplete child phrases to expand via Bing
    dictPath: DEFAULT_DICT_PATH,
    batchSize: 30,
    maxBatches: 4,
    target: 40,
    minBingExact: 3000, // Derived from $30/d floor -> 75k/mo cluster -> >=12k cluster / >=3k primary Bing 90d exact
    maxResults: 120,
    concurrency: 6,
    ledgerPath: path.join(os.homedir(), 'repos', 'web-apps', 'STUDIO_IDEA_LEDGER.jsonl'),
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--words=')) {
      opts.words = arg.slice('--words='.length).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    } else if (arg.startsWith('--drill=')) {
      opts.drill = arg.slice('--drill='.length).trim().toLowerCase();
    } else if (arg.startsWith('--drill-min-freq=')) {
      opts.drillMinFreq = Math.max(5, Number(arg.split('=')[1]) || 25);
    } else if (arg.startsWith('--drill-bing-limit=')) {
      opts.drillBingLimit = Math.max(10, Number(arg.split('=')[1]) || 40);
    } else if (arg.startsWith('--dict=')) {
      opts.dictPath = arg.slice('--dict='.length).trim();
    } else if (arg.startsWith('--batch-size=')) {
      opts.batchSize = Math.max(5, Number(arg.split('=')[1]) || 30);
    } else if (arg.startsWith('--max-batches=')) {
      opts.maxBatches = Math.max(1, Math.min(10, Number(arg.split('=')[1]) || 4));
    } else if (arg.startsWith('--target=')) {
      opts.target = Math.max(1, Number(arg.split('=')[1]) || 40);
    } else if (arg.startsWith('--min-bing-exact=')) {
      opts.minBingExact = Number(arg.split('=')[1]) || 3000;
    } else if (arg.startsWith('--max=')) {
      opts.maxResults = Number(arg.split('=')[1]) || 120;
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

function sampleWeightedBatch(topHalf, bottomHalf, usedSet, batchSize) {
  const pickFrom = (arr, count) => {
    const picked = [];
    let guard = 0;
    while (picked.length < count && guard < count * 20) {
      guard++;
      const w = arr[Math.floor(Math.random() * arr.length)];
      if (!w || usedSet.has(w)) continue;
      usedSet.add(w);
      picked.push(w);
    }
    return picked;
  };
  const topCount = Math.round(batchSize * 0.7);
  const botCount = batchSize - topCount;
  return [...pickFrom(topHalf, topCount), ...pickFrom(bottomHalf, botCount)];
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

async function fetchBingRelated(word) {
  const startDate = isoDateDaysAgo(90);
  const endDate = isoDateDaysAgo(1);
  const url = `https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?q=${encodeURIComponent(word)}&country=us&language=en-US&startDate=${startDate}&endDate=${endDate}&apikey=${encodeURIComponent(BING_API_KEY)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { word, error: `HTTP ${res.status}`, items: [] };
    const data = await res.json();
    const rows = Array.isArray(data?.d) ? data.d : [];
    return {
      word,
      error: null,
      items: rows.map((r) => ({
        query: String(r.Query || '').trim().toLowerCase(),
        bing90dExact: Number(r.Impressions || 0),
        bing90dBroad: Number(r.BroadImpressions || 0),
      })),
    };
  } catch (err) {
    return { word, error: err.message, items: [] };
  }
}

function getCommonBigrams(dictWords, minFreq) {
  const counts = {};
  for (const w of dictWords) {
    if (/^[a-z]{3,}$/.test(w)) {
      const bg = w.slice(0, 2);
      counts[bg] = (counts[bg] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .filter(([, c]) => c >= minFreq)
    .sort((a, b) => b[1] - a[1])
    .map(([bg]) => bg);
}

async function fetchGoogleAutocomplete(prefix) {
  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(prefix)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.[1]) ? data[1].map((s) => String(s).trim().toLowerCase()).filter(Boolean) : [];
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

  let dict = [];
  let topHalf = [];
  let bottomHalf = [];
  if (!opts.words || opts.drill) {
    if (!fs.existsSync(opts.dictPath)) {
      console.error(`❌ Dictionary file not found: ${opts.dictPath}`);
      process.exit(1);
    }
    dict = fs.readFileSync(opts.dictPath, 'utf8').split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
    const splitIdx = Math.floor(dict.length * 0.55); // top ~10k + 480 modern ecosystems
    topHalf = dict.slice(0, splitIdx);
    bottomHalf = dict.slice(splitIdx);
  }

  // --drill="<word>": expand `<word> <bigram>` across all common 2-letter prefixes via Google Autocomplete -> Bing
  let drillMeta = null;
  if (opts.drill) {
    const bigrams = getCommonBigrams(dict, opts.drillMinFreq);
    const acLists = await mapPool(bigrams, 8, (bg) => fetchGoogleAutocomplete(`${opts.drill} ${bg}`));
    const seenChild = new Set();
    const childSeeds = [];
    // Round-robin pick 1st suggestion from each bigram first for maximum alphabetical diversity
    for (let rank = 0; rank < 3 && childSeeds.length < opts.drillBingLimit; rank++) {
      for (const list of acLists) {
        if (childSeeds.length >= opts.drillBingLimit) break;
        const phrase = list[rank];
        if (!phrase || seenChild.has(phrase) || phrase === opts.drill) continue;
        seenChild.add(phrase);
        childSeeds.push(phrase);
      }
    }
    opts.words = childSeeds;
    drillMeta = {
      rootWord: opts.drill,
      commonBigramsQueried: bigrams.length,
      autocompletePhrasesFound: new Set(acLists.flat()).size,
      childSeedsSentToBing: childSeeds.length,
    };
  }

  const usedWords = new Set();
  const wordsPolled = [];
  const merged = new Map();
  let batchesRun = 0;
  let totalRaw = 0;
  let ledgerSkipped = 0;
  let errors = 0;

  const maxLoops = opts.words ? 1 : opts.maxBatches;

  for (let b = 0; b < maxLoops; b++) {
    batchesRun++;
    const batchWords = opts.words || sampleWeightedBatch(topHalf, bottomHalf, usedWords, opts.batchSize);
    wordsPolled.push(...batchWords);

    const responses = await mapPool(batchWords, opts.concurrency, fetchBingRelated);
    for (const res of responses) {
      if (res.error) {
        errors++;
        continue;
      }
      for (const item of res.items) {
        totalRaw++;
        if (!item.query || item.bing90dExact < opts.minBingExact) continue;

        const nk = normKey(item.query);
        if (blockedLedger.has(item.query) || (nk && blockedLedger.has(nk))) {
          ledgerSkipped++;
          continue;
        }

        const existing = merged.get(item.query);
        if (existing) {
          existing.bing90dExact = Math.max(existing.bing90dExact, item.bing90dExact);
          existing.bing90dBroad = Math.max(existing.bing90dBroad, item.bing90dBroad);
          if (!existing.fromWords.includes(res.word)) existing.fromWords.push(res.word);
        } else {
          const estGoogleMonthlyLow = Math.round(item.bing90dExact * 4);
          const estGoogleMonthlyHigh = Math.round(item.bing90dExact * 6.7);
          merged.set(item.query, {
            query: item.query,
            fromWords: [res.word],
            bing90dExact: item.bing90dExact,
            bing90dBroad: item.bing90dBroad,
            estGoogleMonthlyLow,
            estGoogleMonthlyHigh,
          });
        }
      }
    }

    if (merged.size >= opts.target) break;
  }

  // Cap at 5 queries per seed word so every sampled random word gets fair representation
  const perWordCount = {};
  const ranked = [...merged.values()]
    .sort((a, b) => b.bing90dExact - a.bing90dExact)
    .filter((item) => {
      const w = item.fromWords[0];
      perWordCount[w] = (perWordCount[w] || 0) + 1;
      return perWordCount[w] <= 5;
    })
    .slice(0, opts.maxResults);

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'B_EVERGREEN',
    source: opts.drill ? 'bigram_drill_bing_unfiltered' : 'random_dictionary_bing_unfiltered',
    drill: drillMeta,
    dictionarySize: topHalf.length + bottomHalf.length,
    minBing90dExact: opts.minBingExact,
    clusterFloorBing90dExact: 12000,
    batchesRun,
    wordsPolled,
    counts: {
      wordsSampled: wordsPolled.length,
      rawExpanded: totalRaw,
      ledgerSkipped,
      qualifiedAboveFloor: ranked.length,
      errors,
    },
    candidates: ranked,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${ranked.length} net-new queries >= ${opts.minBingExact} Bing 90d exact (${wordsPolled.length} random words, ${batchesRun} batch(es)) to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
