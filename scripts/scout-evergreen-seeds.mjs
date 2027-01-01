#!/usr/bin/env node
/**
 * scout-evergreen-seeds.mjs — Pure Random-Dictionary, Traffic-First ($0/mo) Evergreen Miner (Track B).
 *
 * Uses Google Ads Keyword Planner API v26 (`KeywordPlanIdeaService.GenerateKeywordIdeas`) via
 * `studio-seo-bot` Service Account (`config/remote-hubs.json` -> `googleAds.customerId`) for EXACT
 * Google US monthly search volumes, 12-month trends, competition index, and CPC — zero Bing proxy math!
 *
 * Threshold Derivation (Why --min-monthly-searches=15000 primary / 75,000 cluster?):
 *   - Studio Core Business Model absolute minimum (Easy SERP, Day-1 Stripe Pass, No AIO):
 *       $30/day = $900/mo ÷ $0.12/visit = 7,500 site visits/mo
 *       7,500 visits/mo ÷ 10% Top-3 CTR = 75,000 Google cluster searches/mo
 *   - Single primary keyword floor (20%–50% of cluster) = ≥ 15,000 Google US monthly searches
 *     (If Google AIO appears at 4% CTR, cluster floor is 2.5x higher: ≥ 187,500/mo.
 *      Repeat-habit daily games are exempt down to ≥ 7,500/mo due to direct return visits.)
 *
 * Rate-Limit Resilience:
 *   - GoogleAdsPacer enforces KeywordPlanIdeaService's 1 QPS cap (default 0.85 QPS), retries
 *     429/503/RESOURCE_EXHAUSTED with exponential jitter backoff, and trips a circuit breaker on
 *     sustained throttling.
 *   - 24h local disk cache (`/tmp/google-ads-kw-cache.json`) eliminates duplicate API calls.
 *
 * Usage:
 *   node scripts/scout-evergreen-seeds.mjs --out=/tmp/evergreen-traffic-seeds.json
 *   node scripts/scout-evergreen-seeds.mjs --batch-size=30 --min-monthly-searches=15000 --target=40 --max-batches=4
 *   node scripts/scout-evergreen-seeds.mjs --drill="roblox" --min-monthly-searches=15000 --out=/tmp/evergreen-drill.json
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GoogleAdsPacer,
  generateKeywordIdeas,
  resolveGoogleAdsCustomerId,
} from './lib/google-ads-keywords.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DICT_PATH = path.join(__dirname, 'data', 'english-20k-clean.txt');
const DEFAULT_CACHE_PATH = '/tmp/google-ads-kw-cache.json';
const CACHE_TTL_MS = 24 * 3600_000;
const STOPWORDS = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'free', 'online', 'tool']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class AutocompletePacer {
  constructor(name, { initialQps = 1.5, minQps = 0.1, maxRetries = 3, breakerThreshold = 5 } = {}) {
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

  async fetchJson(url, timeoutMs = 6000) {
    if (this.tripped) return { ok: false, status: 429, error: `${this.name}: circuit breaker tripped`, data: null };
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.waitForSlot();
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
        if (res.status === 429 || res.status === 503) {
          this.throttledHits++;
          this.qps = Math.max(this.minQps, Number((this.qps * 0.85).toFixed(4)));
          if (attempt < this.maxRetries) {
            this.retries++;
            await sleep(Math.min(8000, 1000 * (2 ** attempt) + Math.floor(Math.random() * 400)));
            continue;
          }
          this.consecutiveHardFails++;
          if (this.consecutiveHardFails >= this.breakerThreshold) this.tripped = true;
          return { ok: false, status: res.status, error: `HTTP ${res.status}`, data: null };
        }
        if (!res.ok) return { ok: false, status: res.status, error: `HTTP ${res.status}`, data: null };
        const data = await res.json();
        this.consecutiveHardFails = 0;
        return { ok: true, status: res.status, error: null, data };
      } catch (err) {
        if (attempt < this.maxRetries) {
          this.retries++;
          await sleep(800 * (attempt + 1));
          continue;
        }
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
    drillSeedLimit: 40,
    dictPath: DEFAULT_DICT_PATH,
    cachePath: DEFAULT_CACHE_PATH,
    noCache: false,
    cursorPath: path.join(os.homedir(), 'repos', 'web-apps', 'STUDIO_DICT_CURSOR.json'),
    noCursor: false,
    qps: 0.85, // KeywordPlanIdeaService hard cap is 1 QPS
    batchSize: 30,
    maxBatches: 4,
    target: 40,
    minMonthlySearches: 15000,
    vaultFloor: 5000,
    maxResults: 120,
    pageSize: 10000,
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
    } else if (arg.startsWith('--drill-limit=') || arg.startsWith('--drill-bing-limit=')) {
      opts.drillSeedLimit = Math.max(10, Number(arg.split('=')[1]) || 40);
    } else if (arg.startsWith('--dict=')) {
      opts.dictPath = arg.slice('--dict='.length).trim();
    } else if (arg === '--no-cache') {
      opts.noCache = true;
    } else if (arg.startsWith('--cursor=')) {
      opts.cursorPath = arg.slice('--cursor='.length).trim();
    } else if (arg === '--no-cursor') {
      opts.noCursor = true;
    } else if (arg.startsWith('--qps=')) {
      opts.qps = Math.min(0.95, Math.max(0.1, Number(arg.split('=')[1]) || 0.85));
    } else if (arg.startsWith('--batch-size=')) {
      opts.batchSize = Math.max(5, Number(arg.split('=')[1]) || 30);
    } else if (arg.startsWith('--max-batches=')) {
      opts.maxBatches = Math.max(1, Math.min(10, Number(arg.split('=')[1]) || 4));
    } else if (arg.startsWith('--target=')) {
      opts.target = Math.max(1, Number(arg.split('=')[1]) || 40);
    } else if (arg.startsWith('--min-monthly-searches=')) {
      opts.minMonthlySearches = Number(arg.split('=')[1]) || 15000;
    } else if (arg.startsWith('--min-bing-exact=')) {
      // Backwards-compatible alias: convert legacy Bing 90d exact floor to Google monthly (~5x)
      opts.minMonthlySearches = (Number(arg.split('=')[1]) || 3000) * 5;
    } else if (arg.startsWith('--max=')) {
      opts.maxResults = Number(arg.split('=')[1]) || 120;
    } else if (arg.startsWith('--page-size=')) {
      opts.pageSize = Math.max(20, Math.min(10000, Number(arg.split('=')[1]) || 10000));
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

function normKey(q) {
  return [...new Set(
    String(q || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOPWORDS.has(t)),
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
  const opts = parseArgs(process.argv);

  let customerId;
  try {
    customerId = await resolveGoogleAdsCustomerId();
  } catch (err) {
    console.error(`❌ Google Ads API unavailable: ${err.message}`);
    process.exit(1);
  }

  const blockedLedger = loadBlockedLedgerSet(opts.ledgerPath);
  const vaultKeywords = (!opts.noKeywordsVault && opts.keywordsVaultPath)
    ? loadKeywordsVaultSet(opts.keywordsVaultPath)
    : new Set();
  let vaultKeywordsAdded = 0;
  const cache = opts.noCache ? {} : loadCache(opts.cachePath);
  const adsPacer = new GoogleAdsPacer({ initialQps: opts.qps, minQps: 0.1 });
  const acPacer = new AutocompletePacer('google_autocomplete', { initialQps: 1.5, minQps: 0.1 });

  let cacheHits = 0;
  let cacheDirty = false;

  async function fetchGoogleKeywordIdeasForWord(word) {
    if (!opts.noCache && cache[word]) {
      cacheHits++;
      return { word, error: null, items: cache[word].items };
    }
    const res = await generateKeywordIdeas([word], {
      lang: 'en',
      pageSize: opts.pageSize,
      pacer: adsPacer,
    });
    if (!res.ok) return { word, error: res.error, items: [] };
    if (!opts.noCache) {
      cache[word] = { ts: Date.now(), items: res.items };
      cacheDirty = true;
    }
    return { word, error: null, items: res.items };
  }

  async function fetchGoogleAutocomplete(prefix) {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(prefix)}`;
    const res = await acPacer.fetchJson(url, 5000);
    if (!res.ok) return [];
    return Array.isArray(res.data?.[1]) ? res.data[1].map((s) => String(s).trim().toLowerCase()).filter(Boolean) : [];
  }

  let dict = [];
  if (!opts.words || opts.drill) {
    if (!fs.existsSync(opts.dictPath)) {
      console.error(`❌ Dictionary file not found: ${opts.dictPath}`);
      process.exit(1);
    }
    dict = fs.readFileSync(opts.dictPath, 'utf8').split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
  }

  let drillMeta = null;
  if (opts.drill) {
    let bigrams = getCommonBigrams(dict, opts.drillMinFreq);
    if (opts.drillBigrams && opts.drillBigrams < bigrams.length) {
      bigrams = [...bigrams].sort(() => Math.random() - 0.5).slice(0, opts.drillBigrams);
    }
    const acLists = await mapPool(bigrams, 3, (bg) => fetchGoogleAutocomplete(`${opts.drill} ${bg}`));
    const seenChild = new Set();
    const childSeeds = [];
    for (let rank = 0; rank < 3 && childSeeds.length < opts.drillSeedLimit; rank++) {
      for (const list of acLists) {
        if (childSeeds.length >= opts.drillSeedLimit) break;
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
      childSeedsSentToGoogleAds: childSeeds.length,
      autocompletePacer: acPacer.stats(),
    };
  }

  const useCursor = !opts.words && !opts.drill && !opts.noCursor;
  const quartiles = dict.length > 0 ? buildAlphabeticalQuartiles(dict) : [];
  const cursor = useCursor ? loadCursor(opts.cursorPath, quartiles) : null;
  const wordsPolled = [];
  const merged = new Map();
  const bySeedWord = new Map(); // seedWord -> Map<normKey, item> for hub cluster rollup (>=5k/mo spokes)
  const HUB_SPOKE_FLOOR = 5000;
  const HUB_ANCHOR_FLOOR = 10000;
  const HUB_CLUSTER_FLOOR = 75000;
  let batchesRun = 0;
  let totalRaw = 0;
  let ledgerSkipped = 0;
  let errors = 0;

  const maxLoops = opts.words ? 1 : opts.maxBatches;

  for (let b = 0; b < maxLoops; b++) {
    if (adsPacer.tripped) break;
    batchesRun++;

    let batchWords;
    if (opts.words) {
      batchWords = opts.words;
    } else if (useCursor) {
      batchWords = drawFromFourCursors(quartiles, cursor, opts.batchSize);
    } else {
      const tempCursor = loadCursor(null, quartiles);
      tempCursor.cursors.forEach((c) => { c.offset = Math.floor(Math.random() * Math.max(1, c.size - opts.batchSize)); });
      batchWords = drawFromFourCursors(quartiles, tempCursor, opts.batchSize);
    }

    wordsPolled.push(...batchWords);

    // Sequential through GoogleAdsPacer (1 QPS hard cap on KeywordPlanIdeaService)
    const responses = [];
    for (const w of batchWords) {
      if (adsPacer.tripped) break;
      responses.push(await fetchGoogleKeywordIdeasForWord(w));
    }

    for (const res of responses) {
      if (res.error) {
        errors++;
        continue;
      }
      for (const item of res.items) {
        totalRaw++;

        // Append every scraped keyword >= 5,000 Google monthly searches to the studio keywords vault
        if (item.query && item.avgMonthlySearches >= opts.vaultFloor && opts.keywordsVaultPath && !opts.noKeywordsVault) {
          const lk = item.query.trim().toLowerCase();
          if (!vaultKeywords.has(lk)) {
            vaultKeywords.add(lk);
            vaultKeywordsAdded++;
            const row = {
              kw: lk,
              seed: res.word,
              source: 'google_ads',
              googleMonthlySearches: item.avgMonthlySearches,
              competition: item.competition,
              competitionIndex: item.competitionIndex,
              cpcLowUsd: item.lowTopOfPageBidUsd,
              cpcHighUsd: item.highTopOfPageBidUsd,
              trend3mPct: item.trend3mPct,
              date: new Date().toISOString().slice(0, 10),
            };
            try {
              fs.mkdirSync(path.dirname(opts.keywordsVaultPath), { recursive: true });
              fs.appendFileSync(opts.keywordsVaultPath, JSON.stringify(row) + '\n');
            } catch {}
          }
        }

        if (!item.query || item.avgMonthlySearches < HUB_SPOKE_FLOOR) continue;

        const nk = normKey(item.query);
        if (blockedLedger.has(item.query) || (nk && blockedLedger.has(nk))) {
          ledgerSkipped++;
          continue;
        }

        // Collect unblocked >=5k/mo spokes per seed word (deduped by normKey) for Hub Cluster rollup
        if (nk) {
          if (!bySeedWord.has(res.word)) bySeedWord.set(res.word, new Map());
          const seedMap = bySeedWord.get(res.word);
          const prevSpoke = seedMap.get(nk);
          if (!prevSpoke || item.avgMonthlySearches > prevSpoke.googleMonthlySearches) {
            seedMap.set(nk, {
              query: item.query,
              googleMonthlySearches: item.avgMonthlySearches,
              competition: item.competition,
              competitionIndex: item.competitionIndex,
              cpcLowUsd: item.lowTopOfPageBidUsd,
              cpcHighUsd: item.highTopOfPageBidUsd,
              trend3mPct: item.trend3mPct,
            });
          }
        }

        if (item.avgMonthlySearches < opts.minMonthlySearches) continue;

        const existing = merged.get(item.query);
        if (existing) {
          existing.googleMonthlySearches = Math.max(existing.googleMonthlySearches, item.avgMonthlySearches);
          if (!existing.fromWords.includes(res.word)) existing.fromWords.push(res.word);
        } else {
          merged.set(item.query, {
            query: item.query,
            fromWords: [res.word],
            googleMonthlySearches: item.avgMonthlySearches,
            competition: item.competition,
            competitionIndex: item.competitionIndex,
            cpcLowUsd: item.lowTopOfPageBidUsd,
            cpcHighUsd: item.highTopOfPageBidUsd,
            trend3mPct: item.trend3mPct,
          });
        }
      }
    }

    if (useCursor && !adsPacer.tripped) {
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
    .sort((a, b) => b.googleMonthlySearches - a.googleMonthlySearches)
    .filter((item) => {
      const w = item.fromWords[0];
      perWordCount[w] = (perWordCount[w] || 0) + 1;
      return perWordCount[w] <= 5;
    })
    .slice(0, opts.maxResults);

  // Build deterministic Hub Clusters: >=3 distinct spokes (>=5k/mo), anchor >=10k/mo, top-6 sum >=75k/mo
  const hubClusters = [];
  for (const [seedWord, spokeMap] of bySeedWord.entries()) {
    const spokes = [...spokeMap.values()].sort((a, b) => b.googleMonthlySearches - a.googleMonthlySearches);
    if (spokes.length < 3 || spokes[0].googleMonthlySearches < HUB_ANCHOR_FLOOR) continue;
    const topSpokes = spokes.slice(0, 6);
    const combinedMonthlySearches = topSpokes.reduce((sum, s) => sum + s.googleMonthlySearches, 0);
    if (combinedMonthlySearches < HUB_CLUSTER_FLOOR) continue;
    hubClusters.push({
      seedWord,
      anchorQuery: topSpokes[0].query,
      anchorMonthlySearches: topSpokes[0].googleMonthlySearches,
      spokeCount: topSpokes.length,
      combinedMonthlySearches,
      topSpokes,
    });
  }
  hubClusters.sort((a, b) => b.combinedMonthlySearches - a.combinedMonthlySearches);
  const topHubClusters = hubClusters.slice(0, 25);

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
    provider: 'google_ads_keyword_planner',
    customerId,
    source: opts.drill ? 'bigram_drill_google_ads_unfiltered' : '4_quartile_dictionary_google_ads_unfiltered',
    drill: drillMeta,
    dictionarySize: dict.length,
    dictionaryProgress: dictProgress,
    minGoogleMonthlySearches: opts.minMonthlySearches,
    hubAnchorFloorGoogleMonthlySearches: HUB_ANCHOR_FLOOR,
    hubSpokeFloorGoogleMonthlySearches: HUB_SPOKE_FLOOR,
    clusterFloorGoogleMonthlySearches: HUB_CLUSTER_FLOOR,
    batchesRun,
    wordsPolled,
    pacer: {
      googleAds: adsPacer.stats(),
      cacheHits,
    },
    counts: {
      wordsSampled: wordsPolled.length,
      rawExpanded: totalRaw,
      newKeywordsVaultAdded: vaultKeywordsAdded,
      ledgerSkipped,
      qualifiedAboveFloor: ranked.length,
      qualifiedHubClusters: topHubClusters.length,
      errors,
    },
    candidates: ranked,
    hubClusters: topHubClusters,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${ranked.length} net-new queries >= ${opts.minMonthlySearches.toLocaleString()}/mo + ${topHubClusters.length} hub clusters >= ${HUB_CLUSTER_FLOOR.toLocaleString()}/mo (${wordsPolled.length} seeds, ${cacheHits} cache hits) to ${opts.out}`);
    if (opts.keywordsVaultPath && !opts.noKeywordsVault) {
      console.log(`🔑 Keywords Vault: ${vaultKeywordsAdded} new keywords (>=${opts.vaultFloor.toLocaleString()}/mo) appended to ${opts.keywordsVaultPath}`);
    }
    if (dictProgress) {
      const qStr = dictProgress.cursors.map((c) => `${c.id}(${c.range}): ${c.offset}/${c.size}`).join(', ');
      console.log(`📖 Dictionary progress: ${dictProgress.offset.toLocaleString()} / ${dictProgress.dictionarySize.toLocaleString()} (${dictProgress.percentComplete}%, Cycle ${dictProgress.cycle}) [${qStr}]`);
    }
    if (adsPacer.throttledHits > 0 || adsPacer.tripped) {
      console.log(`⚠️ Google Ads pacer: throttled=${adsPacer.throttledHits}, retries=${adsPacer.retries}, finalQps=${adsPacer.qps}, tripped=${adsPacer.tripped}`);
    }
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error('❌ scout-evergreen-seeds failed:', err);
  process.exit(1);
});
