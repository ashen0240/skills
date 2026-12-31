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
 * Rate-Limit Resilience:
 *   - Adaptive RatePacer (AIMD): honors Retry-After, retries 429/503/ThrottleUser/ThrottleIP with exponential
 *     jitter backoff, automatically slows down global pacing whenever retries occur, and trips a circuit
 *     breaker on sustained throttling instead of hammering endpoints.
 *   - 24h local Bing disk cache (`/tmp/bing-kw-cache.json`) eliminates duplicate Bing quota burn.
 *
 * Usage:
 *   node scripts/scout-evergreen-seeds.mjs --out=/tmp/evergreen-traffic-seeds.json
 *   node scripts/scout-evergreen-seeds.mjs --batch-size=30 --min-bing-exact=3000 --target=40 --max-batches=4
 *   node scripts/scout-evergreen-seeds.mjs --drill="roblox" --min-bing-exact=3000 --out=/tmp/evergreen-drill.json
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BING_API_KEY = (process.env.BING_WEBMASTER_API_KEY || '').trim();
const DEFAULT_DICT_PATH = path.join(__dirname, 'data', 'english-20k-clean.txt');
const DEFAULT_CACHE_PATH = '/tmp/bing-kw-cache.json';
const CACHE_TTL_MS = 24 * 3600_000;
const STOPWORDS = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'free', 'online', 'tool']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class AdaptivePacer {
  constructor(name, { initialQps = 0.5, minQps = 0.05, maxRetries = 3, breakerThreshold = 5 } = {}) {
    this.name = name;
    this.qps = initialQps;
    this.minQps = minQps;
    this.maxRetries = maxRetries;
    this.breakerThreshold = breakerThreshold;
    this.nextSlotAt = 0;
    this.consecutiveHardFails = 0;
    this.retries = 0;
    this.throttledHits = 0;
    this.tripped = false;
  }

  async waitForSlot() {
    const intervalMs = Math.round(1000 / this.qps);
    const now = Date.now();
    const scheduled = Math.max(now, this.nextSlotAt);
    this.nextSlotAt = scheduled + intervalMs;
    const waitMs = scheduled - now;
    if (waitMs > 0) await sleep(waitMs);
  }

  async fetchJson(url, timeoutMs = 8000) {
    if (this.tripped) return { ok: false, status: 429, error: `${this.name}: circuit breaker tripped`, data: null };

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.waitForSlot();
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
        const text = await res.text();
        const isBingThrottle = /ThrottleUser|ThrottleIP/i.test(text);

        if (res.status === 429 || res.status === 503 || isBingThrottle) {
          this.throttledHits++;
          // Slow down global pace by 10% on every rate-limit hit
          this.qps = Math.max(this.minQps, Number((this.qps * 0.9).toFixed(4)));
          if (attempt < this.maxRetries) {
            this.retries++;
            const retryAfterSec = Number(res.headers.get('retry-after') || 0);
            const backoffMs = retryAfterSec > 0
              ? Math.min(10000, retryAfterSec * 1000)
              : Math.min(8000, 1000 * (2 ** attempt) + Math.floor(Math.random() * 400));
            await sleep(backoffMs);
            continue;
          }
          this.consecutiveHardFails++;
          if (this.consecutiveHardFails >= this.breakerThreshold) this.tripped = true;
          return { ok: false, status: res.status, error: isBingThrottle ? 'Bing Throttle' : `HTTP ${res.status}`, data: null };
        }

        if (!res.ok) {
          this.consecutiveHardFails++;
          if (this.consecutiveHardFails >= this.breakerThreshold) this.tripped = true;
          return { ok: false, status: res.status, error: `HTTP ${res.status}`, data: null };
        }

        const data = JSON.parse(text);
        this.consecutiveHardFails = 0;
        return { ok: true, status: res.status, error: null, data };
      } catch (err) {
        if (attempt < this.maxRetries) {
          this.retries++;
          this.qps = Math.max(this.minQps, Number((this.qps * 0.9).toFixed(4)));
          await sleep(800 * (attempt + 1));
          continue;
        }
        this.consecutiveHardFails++;
        if (this.consecutiveHardFails >= this.breakerThreshold) this.tripped = true;
        return { ok: false, status: 0, error: err.message, data: null };
      }
    }
    return { ok: false, status: 0, error: 'exhausted retries', data: null };
  }

  stats() {
    return {
      finalQps: this.qps,
      intervalMs: Math.round(1000 / this.qps),
      retries: this.retries,
      throttledHits: this.throttledHits,
      circuitBreakerTripped: this.tripped,
    };
  }
}

function parseArgs(argv) {
  const opts = {
    words: null,
    drill: null,
    drillMinFreq: 25,
    drillBigrams: null,
    drillBingLimit: 40,
    dictPath: DEFAULT_DICT_PATH,
    cachePath: DEFAULT_CACHE_PATH,
    noCache: false,
    cursorPath: path.join(os.homedir(), 'repos', 'web-apps', 'STUDIO_DICT_CURSOR.json'),
    noCursor: false,
    qps: 0.5, // Default 0.5 QPS (1 request every 2s); auto-slows 10% on any rate-limit hit
    batchSize: 30,
    maxBatches: 4,
    target: 40,
    minBingExact: 3000,
    maxResults: 120,
    concurrency: 2,
    ledgerPath: path.join(os.homedir(), 'repos', 'web-apps', 'STUDIO_IDEA_LEDGER.jsonl'),
    keywordsVaultPath: path.join(os.homedir(), 'repos', 'web-apps', 'data', 'STUDIO_KEYWORDS.jsonl'),
    noKeywordsVault: false,
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--words=')) {
      opts.words = arg.slice('--words='.length).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    } else if (arg.startsWith('--drill=')) {
      opts.drill = arg.slice('--drill='.length).trim().toLowerCase();
    } else if (arg.startsWith('--drill-min-freq=')) {
      opts.drillMinFreq = Math.max(5, Number(arg.split('=')[1]) || 25);
    } else if (arg.startsWith('--drill-bigrams=')) {
      opts.drillBigrams = Math.max(10, Number(arg.split('=')[1]) || 60);
    } else if (arg.startsWith('--drill-bing-limit=')) {
      opts.drillBingLimit = Math.max(10, Number(arg.split('=')[1]) || 40);
    } else if (arg.startsWith('--dict=')) {
      opts.dictPath = arg.slice('--dict='.length).trim();
    } else if (arg === '--no-cache') {
      opts.noCache = true;
    } else if (arg.startsWith('--cursor=')) {
      opts.cursorPath = arg.slice('--cursor='.length).trim();
    } else if (arg === '--no-cursor') {
      opts.noCursor = true;
    } else if (arg.startsWith('--qps=')) {
      opts.qps = Math.max(0.05, Number(arg.split('=')[1]) || 0.5);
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
      opts.concurrency = Math.max(1, Math.min(8, Number(arg.split('=')[1]) || 2));
    } else if (arg.startsWith('--ledger=')) {
      opts.ledgerPath = arg.slice('--ledger='.length).trim();
    } else if (arg.startsWith('--keywords-vault=')) {
      opts.keywordsVaultPath = arg.slice('--keywords-vault='.length).trim();
    } else if (arg === '--no-keywords-vault') {
      opts.noKeywordsVault = true;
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

function loadCache(cachePath) {
  try {
    if (!fs.existsSync(cachePath)) return {};
    const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    const now = Date.now();
    const fresh = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.ts === 'number' && now - v.ts < CACHE_TTL_MS && Array.isArray(v.items)) {
        fresh[k] = v;
      }
    }
    return fresh;
  } catch {
    return {};
  }
}

function saveCache(cachePath, cache) {
  try {
    fs.writeFileSync(cachePath, JSON.stringify(cache));
  } catch {
    // non-fatal
  }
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

function loadKeywordsVaultSet(vaultPath) {
  const set = new Set();
  if (!vaultPath || !fs.existsSync(vaultPath)) return set;
  try {
    const lines = fs.readFileSync(vaultPath, 'utf8').split('\n').filter(Boolean);
    for (const line of lines) {
      try {
        const row = JSON.parse(line);
        if (row.kw) set.add(String(row.kw).toLowerCase().trim());
      } catch {}
    }
  } catch {}
  return set;
}

// Partition the sorted A-Z dictionary into 4 equal quartiles (Q1 a-d, Q2 d-l, Q3 l-r, Q4 r-z)
function buildAlphabeticalQuartiles(dictWords) {
  const sorted = [...dictWords].sort((a, b) => a.localeCompare(b));
  const qSize = Math.ceil(sorted.length / 4);
  return [0, 1, 2, 3].map((i) => {
    const words = sorted.slice(i * qSize, (i + 1) * qSize);
    const first = (words[0] || '?')[0];
    const last = (words[words.length - 1] || '?')[0];
    return {
      id: `Q${i + 1}`,
      range: `${first}-${last}`,
      words,
    };
  });
}

function loadCursor(cursorPath, quartiles) {
  const dictSize = quartiles.reduce((acc, q) => acc + q.words.length, 0);
  try {
    if (cursorPath && fs.existsSync(cursorPath)) {
      const c = JSON.parse(fs.readFileSync(cursorPath, 'utf8'));
      if (Array.isArray(c.cursors) && c.cursors.length === 4) {
        return {
          cycle: Number(c.cycle || 1),
          mode: '4-quartile-az',
          dictionarySize: dictSize,
          cursors: quartiles.map((q, idx) => ({
            id: q.id,
            range: q.range,
            offset: Math.max(0, Math.min(Number(c.cursors[idx]?.offset || 0), q.words.length)),
            size: q.words.length,
          })),
          totalWordsScanned: Number(c.totalWordsScanned || 0),
          updatedAt: c.updatedAt || null,
        };
      }
    }
  } catch {
    // start fresh on parse error
  }
  return {
    cycle: 1,
    mode: '4-quartile-az',
    dictionarySize: dictSize,
    cursors: quartiles.map((q) => ({
      id: q.id,
      range: q.range,
      offset: 0,
      size: q.words.length,
    })),
    totalWordsScanned: 0,
    updatedAt: null,
  };
}

function saveCursor(cursorPath, cursor) {
  if (!cursorPath) return;
  try {
    fs.mkdirSync(path.dirname(path.resolve(cursorPath)), { recursive: true });
    fs.writeFileSync(cursorPath, JSON.stringify({ ...cursor, updatedAt: new Date().toISOString() }, null, 2) + '\n');
  } catch {
    // non-fatal
  }
}

function drawFromFourCursors(quartiles, cursor, batchSize) {
  // If all 4 quartiles finished, wrap cleanly to next cycle
  if (cursor.cursors.every((c, i) => c.offset >= quartiles[i].words.length)) {
    cursor.cycle += 1;
    cursor.cursors.forEach((c) => { c.offset = 0; });
  }
  const picked = [];
  let qIdx = 0;
  let stalled = 0;
  while (picked.length < batchSize && stalled < 4) {
    const q = quartiles[qIdx];
    const c = cursor.cursors[qIdx];
    if (c.offset < q.words.length) {
      picked.push(q.words[c.offset]);
      c.offset += 1;
      cursor.totalWordsScanned += 1;
      stalled = 0;
    } else {
      stalled += 1;
    }
    qIdx = (qIdx + 1) % 4;
  }
  return picked;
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

async function main() {
  if (!BING_API_KEY) {
    console.error('❌ BING_WEBMASTER_API_KEY is not set in environment.');
    process.exit(1);
  }

  const opts = parseArgs(process.argv);
  const blockedLedger = loadBlockedLedgerSet(opts.ledgerPath);
  const vaultKeywords = (!opts.noKeywordsVault && opts.keywordsVaultPath)
    ? loadKeywordsVaultSet(opts.keywordsVaultPath)
    : new Set();
  let vaultKeywordsAdded = 0;
  const cache = opts.noCache ? {} : loadCache(opts.cachePath);
  const bingPacer = new AdaptivePacer('bing', { initialQps: opts.qps, minQps: 0.05 });
  const acPacer = new AdaptivePacer('google_autocomplete', { initialQps: opts.qps, minQps: 0.05 });

  let cacheHits = 0;
  let cacheDirty = false;

  async function fetchBingRelated(word) {
    if (!opts.noCache && cache[word]) {
      cacheHits++;
      return { word, error: null, items: cache[word].items };
    }
    const startDate = isoDateDaysAgo(90);
    const endDate = isoDateDaysAgo(1);
    const url = `https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?q=${encodeURIComponent(word)}&country=us&language=en-US&startDate=${startDate}&endDate=${endDate}&apikey=${encodeURIComponent(BING_API_KEY)}`;
    const res = await bingPacer.fetchJson(url, 8000);
    if (!res.ok) return { word, error: res.error, items: [] };
    const rows = Array.isArray(res.data?.d) ? res.data.d : [];
    const items = rows.map((r) => ({
      query: String(r.Query || '').trim().toLowerCase(),
      bing90dExact: Number(r.Impressions || 0),
      bing90dBroad: Number(r.BroadImpressions || 0),
    }));
    if (!opts.noCache) {
      cache[word] = { ts: Date.now(), items };
      cacheDirty = true;
    }
    return { word, error: null, items };
  }

  async function fetchGoogleAutocomplete(prefix) {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(prefix)}`;
    const res = await acPacer.fetchJson(url, 5000);
    if (!res.ok) return [];
    return Array.isArray(res.data?.[1]) ? res.data[1].map((s) => String(s).trim().toLowerCase()).filter(Boolean) : [];
  }

  let dict = [];
  let topHalf = [];
  let bottomHalf = [];
  if (!opts.words || opts.drill) {
    if (!fs.existsSync(opts.dictPath)) {
      console.error(`❌ Dictionary file not found: ${opts.dictPath}`);
      process.exit(1);
    }
    dict = fs.readFileSync(opts.dictPath, 'utf8').split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
    const splitIdx = Math.floor(dict.length * 0.55);
    topHalf = dict.slice(0, splitIdx);
    bottomHalf = dict.slice(splitIdx);
  }

  let drillMeta = null;
  if (opts.drill) {
    let bigrams = getCommonBigrams(dict, opts.drillMinFreq);
    if (opts.drillBigrams && opts.drillBigrams < bigrams.length) {
      // Shuffle and slice if a cap was requested
      bigrams = [...bigrams].sort(() => Math.random() - 0.5).slice(0, opts.drillBigrams);
    }
    // Pace Google Autocomplete at concurrency=3 with adaptive slowdown on any 429
    const acLists = await mapPool(bigrams, 3, (bg) => fetchGoogleAutocomplete(`${opts.drill} ${bg}`));
    const seenChild = new Set();
    const childSeeds = [];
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
      drillDepth: opts.drill.split(/\s+/).length + 1,
      commonBigramsQueried: bigrams.length,
      autocompletePhrasesFound: new Set(acLists.flat()).size,
      childSeedsSentToBing: childSeeds.length,
      autocompletePacer: acPacer.stats(),
    };
  }

  const useCursor = !opts.words && !opts.drill && !opts.noCursor;
  const quartiles = dict.length > 0 ? buildAlphabeticalQuartiles(dict) : [];
  const cursor = useCursor ? loadCursor(opts.cursorPath, quartiles) : null;
  const wordsPolled = [];
  const merged = new Map();
  let batchesRun = 0;
  let totalRaw = 0;
  let ledgerSkipped = 0;
  let errors = 0;

  const maxLoops = opts.words ? 1 : opts.maxBatches;

  for (let b = 0; b < maxLoops; b++) {
    if (bingPacer.tripped) break;
    batchesRun++;

    let batchWords;
    if (opts.words) {
      batchWords = opts.words;
    } else if (useCursor) {
      batchWords = drawFromFourCursors(quartiles, cursor, opts.batchSize);
    } else {
      // Ephemeral 4-quartile draw when --no-cursor is passed
      const tempCursor = loadCursor(null, quartiles);
      tempCursor.cursors.forEach((c) => { c.offset = Math.floor(Math.random() * Math.max(1, c.size - opts.batchSize)); });
      batchWords = drawFromFourCursors(quartiles, tempCursor, opts.batchSize);
    }

    wordsPolled.push(...batchWords);

    const responses = await mapPool(batchWords, opts.concurrency, fetchBingRelated);
    for (const res of responses) {
      if (res.error) {
        errors++;
        continue;
      }
      for (const item of res.items) {
        totalRaw++;

        // Append every scraped keyword >= 1,000 Bing 90d exact to the studio keywords vault
        if (item.query && item.bing90dExact >= 1000 && opts.keywordsVaultPath && !opts.noKeywordsVault) {
          const lk = item.query.trim().toLowerCase();
          if (!vaultKeywords.has(lk)) {
            vaultKeywords.add(lk);
            vaultKeywordsAdded++;
            const row = {
              kw: lk,
              seed: res.word,
              bing90dExact: item.bing90dExact,
              bing90dBroad: item.bing90dBroad,
              estGoogleLow: Math.round(item.bing90dExact * 4),
              estGoogleHigh: Math.round(item.bing90dExact * 6.7),
              date: new Date().toISOString().slice(0, 10),
            };
            try {
              fs.mkdirSync(path.dirname(opts.keywordsVaultPath), { recursive: true });
              fs.appendFileSync(opts.keywordsVaultPath, JSON.stringify(row) + '\n');
            } catch {}
          }
        }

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

    // Save 4 cursors + Bing cache after each completed batch so long sweeps are 100% crash-safe
    if (useCursor && !bingPacer.tripped) {
      saveCursor(opts.cursorPath, cursor);
    }
    if (cacheDirty) {
      saveCache(opts.cachePath, cache);
      cacheDirty = false;
    }

    if (merged.size >= opts.target) break;
  }

  if (cacheDirty) saveCache(opts.cachePath, cache);

  const perWordCount = {};
  const ranked = [...merged.values()]
    .sort((a, b) => b.bing90dExact - a.bing90dExact)
    .filter((item) => {
      const w = item.fromWords[0];
      perWordCount[w] = (perWordCount[w] || 0) + 1;
      return perWordCount[w] <= 5;
    })
    .slice(0, opts.maxResults);

  const totalCycleOffset = useCursor ? cursor.cursors.reduce((acc, c) => acc + c.offset, 0) : 0;
  const dictProgress = useCursor
    ? {
        cycle: cursor.cycle,
        mode: '4-quartile-az',
        offset: totalCycleOffset,
        dictionarySize: dict.length,
        percentComplete: Number(((totalCycleOffset / Math.max(1, dict.length)) * 100).toFixed(2)),
        cursors: cursor.cursors,
        totalWordsScanned: cursor.totalWordsScanned,
        cursorPath: opts.cursorPath,
      }
    : null;

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'B_EVERGREEN',
    source: opts.drill ? 'bigram_drill_bing_unfiltered' : '4_quartile_dictionary_bing_unfiltered',
    drill: drillMeta,
    dictionarySize: dict.length,
    dictionaryProgress: dictProgress,
    minBing90dExact: opts.minBingExact,
    clusterFloorBing90dExact: 12000,
    batchesRun,
    wordsPolled,
    pacer: {
      bing: bingPacer.stats(),
      cacheHits,
    },
    counts: {
      wordsSampled: wordsPolled.length,
      rawExpanded: totalRaw,
      newKeywordsVaultAdded: vaultKeywordsAdded,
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
    console.log(`Wrote ${ranked.length} net-new queries >= ${opts.minBingExact} Bing 90d exact (${wordsPolled.length} seeds, ${cacheHits} cache hits) to ${opts.out}`);
    if (opts.keywordsVaultPath && !opts.noKeywordsVault) {
      console.log(`🔑 Keywords Vault: ${vaultKeywordsAdded} new keywords (>=1,000 exact) appended to ${opts.keywordsVaultPath}`);
    }
    if (dictProgress) {
      const qStr = dictProgress.cursors.map((c) => `${c.id}(${c.range}): ${c.offset}/${c.size}`).join(', ');
      console.log(`📖 Dictionary progress: ${dictProgress.offset.toLocaleString()} / ${dictProgress.dictionarySize.toLocaleString()} (${dictProgress.percentComplete}%, Cycle ${dictProgress.cycle}) [${qStr}]`);
    }
    console.log(JSON.stringify({ ...report.counts, pacer: report.pacer }, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
