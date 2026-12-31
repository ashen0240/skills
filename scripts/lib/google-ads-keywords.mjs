import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getGoogleSaToken } from './google-sa-auth.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..', '..');

export const GOOGLE_ADS_SCOPE = 'https://www.googleapis.com/auth/adwords';
export const DEFAULT_API_VERSION = 'v26';

export const LANG_GEO_MAP = {
  en: { language: 'languageConstants/1000', geo: 'geoTargetConstants/2840' }, // US English
  es: { language: 'languageConstants/1003', geo: 'geoTargetConstants/2724' }, // Spain Spanish
  de: { language: 'languageConstants/1001', geo: 'geoTargetConstants/2276' }, // Germany German
  fr: { language: 'languageConstants/1002', geo: 'geoTargetConstants/2250' }, // France French
  pt: { language: 'languageConstants/1014', geo: 'geoTargetConstants/2076' }, // Brazil Portuguese
  ja: { language: 'languageConstants/1005', geo: 'geoTargetConstants/2392' }, // Japan Japanese
  ko: { language: 'languageConstants/1012', geo: 'geoTargetConstants/2410' }, // Korea Korean
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let cachedCustomerId = null;
let cachedApiVersion = null;

function readHubsConfig() {
  try {
    return JSON.parse(readFileSync(join(REPO_ROOT, 'config', 'remote-hubs.json'), 'utf8'));
  } catch {
    return {};
  }
}

export function getGoogleAdsApiVersion() {
  if (cachedApiVersion) return cachedApiVersion;
  const hubs = readHubsConfig();
  cachedApiVersion = (process.env.GOOGLE_ADS_API_VERSION || hubs.googleAds?.apiVersion || DEFAULT_API_VERSION).trim();
  return cachedApiVersion;
}

export async function resolveGoogleAdsCustomerId() {
  if (cachedCustomerId) return cachedCustomerId;
  const envCid = (process.env.GOOGLE_ADS_CUSTOMER_ID || '').replace(/-/g, '').trim();
  if (envCid) {
    cachedCustomerId = envCid;
    return cachedCustomerId;
  }
  const hubs = readHubsConfig();
  const cfgCid = String(hubs.googleAds?.customerId || '').replace(/-/g, '').trim();
  if (cfgCid) {
    cachedCustomerId = cfgCid;
    return cachedCustomerId;
  }

  const token = await getGoogleSaToken([GOOGLE_ADS_SCOPE]);
  const version = getGoogleAdsApiVersion();
  const res = await fetch(`https://googleads.googleapis.com/${version}/customers:listAccessibleCustomers`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`listAccessibleCustomers failed (HTTP ${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  const first = data.resourceNames?.[0];
  if (!first) {
    throw new Error('No accessible Google Ads customers found for studio-seo-bot service account.');
  }
  cachedCustomerId = first.replace(/^customers\//, '');
  return cachedCustomerId;
}

export class GoogleAdsPacer {
  constructor({ initialQps = 0.85, minQps = 0.1, maxRetries = 4, breakerThreshold = 5 } = {}) {
    this.qps = Math.min(0.95, Math.max(minQps, initialQps)); // KeywordPlanIdeaService hard cap is 1 QPS
    this.minQps = minQps;
    this.maxRetries = maxRetries;
    this.breakerThreshold = breakerThreshold;
    this.nextSlotAt = 0;
    this.consecutiveHardFails = 0;
    this.retries = 0;
    this.throttledHits = 0;
    this.requests = 0;
    this.tripped = false;
  }

  async waitForSlot() {
    const intervalMs = Math.ceil(1000 / this.qps);
    const now = Date.now();
    const scheduled = Math.max(now, this.nextSlotAt);
    this.nextSlotAt = scheduled + intervalMs;
    const waitMs = scheduled - now;
    if (waitMs > 0) await sleep(waitMs);
  }

  async postJson(url, body, timeoutMs = 15_000) {
    if (this.tripped) {
      return { ok: false, status: 429, error: 'google_ads: circuit breaker tripped', data: null };
    }

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.waitForSlot();
      this.requests++;
      try {
        const token = await getGoogleSaToken([GOOGLE_ADS_SCOPE]);
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(timeoutMs),
        });
        const text = await res.text();
        const isQuota = res.status === 429 || res.status === 503 || /RESOURCE_EXHAUSTED/i.test(text);

        if (isQuota) {
          this.throttledHits++;
          this.qps = Math.max(this.minQps, Number((this.qps * 0.75).toFixed(4)));
          if (attempt < this.maxRetries) {
            this.retries++;
            const retryAfterSec = Number(res.headers.get('retry-after') || 0);
            const backoffMs = retryAfterSec > 0
              ? Math.min(15_000, retryAfterSec * 1000)
              : Math.min(12_000, 1500 * (2 ** attempt) + Math.floor(Math.random() * 400));
            await sleep(backoffMs);
            continue;
          }
          this.consecutiveHardFails++;
          if (this.consecutiveHardFails >= this.breakerThreshold) this.tripped = true;
          return { ok: false, status: res.status, error: `Google Ads quota/throttle (${res.status})`, data: null };
        }

        if (!res.ok) {
          return { ok: false, status: res.status, error: `HTTP ${res.status}: ${text.slice(0, 300)}`, data: null };
        }

        const data = JSON.parse(text);
        this.consecutiveHardFails = 0;
        return { ok: true, status: res.status, error: null, data };
      } catch (err) {
        if (attempt < this.maxRetries) {
          this.retries++;
          this.qps = Math.max(this.minQps, Number((this.qps * 0.85).toFixed(4)));
          await sleep(1000 * (attempt + 1));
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
      requests: this.requests,
      retries: this.retries,
      throttledHits: this.throttledHits,
      circuitBreakerTripped: this.tripped,
    };
  }
}

export function computeTrend3mPct(monthlySearchVolumes) {
  if (!Array.isArray(monthlySearchVolumes) || monthlySearchVolumes.length < 6) return null;
  const nums = monthlySearchVolumes.map((m) => Number(m.monthlySearches || 0));
  const recent = nums.slice(-3);
  const prior = nums.slice(0, -3);
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const priorAvg = prior.reduce((a, b) => a + b, 0) / prior.length;
  if (priorAvg <= 0) return recentAvg > 0 ? 100 : 0;
  return Math.round(((recentAvg - priorAvg) / priorAvg) * 100);
}

export function normalizeKeywordMetric(text, metrics = {}) {
  const avgMonthlySearches = Number(metrics.avgMonthlySearches || 0);
  const competition = metrics.competition || 'UNSPECIFIED';
  const competitionIndex = metrics.competitionIndex != null ? Number(metrics.competitionIndex) : null;
  const lowTopOfPageBidUsd = metrics.lowTopOfPageBidMicros != null
    ? Number((Number(metrics.lowTopOfPageBidMicros) / 1_000_000).toFixed(2))
    : null;
  const highTopOfPageBidUsd = metrics.highTopOfPageBidMicros != null
    ? Number((Number(metrics.highTopOfPageBidMicros) / 1_000_000).toFixed(2))
    : null;
  const monthlySearchVolumes = Array.isArray(metrics.monthlySearchVolumes) ? metrics.monthlySearchVolumes : [];
  const trend3mPct = computeTrend3mPct(monthlySearchVolumes);

  return {
    query: String(text || '').trim().toLowerCase(),
    avgMonthlySearches,
    competition,
    competitionIndex,
    lowTopOfPageBidUsd,
    highTopOfPageBidUsd,
    trend3mPct,
  };
}

/**
 * Generates related keyword ideas + exact monthly search metrics from 1..20 seed keywords.
 */
export async function generateKeywordIdeas(seedKeywords, {
  lang = 'en',
  geoTargetConstants,
  language,
  pageSize = 10000,
  pacer = new GoogleAdsPacer(),
} = {}) {
  const seeds = (Array.isArray(seedKeywords) ? seedKeywords : [seedKeywords])
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .slice(0, 20);
  if (!seeds.length) return { ok: true, error: null, items: [] };

  const cid = await resolveGoogleAdsCustomerId();
  const version = getGoogleAdsApiVersion();
  const defaults = LANG_GEO_MAP[lang] || LANG_GEO_MAP.en;
  const url = `https://googleads.googleapis.com/${version}/customers/${cid}:generateKeywordIdeas`;

  const body = {
    keywordSeed: { keywords: seeds },
    geoTargetConstants: geoTargetConstants || [defaults.geo],
    language: language || defaults.language,
    keywordPlanNetwork: 'GOOGLE_SEARCH',
    pageSize: Math.max(1, Math.min(10000, pageSize)),
  };

  const res = await pacer.postJson(url, body);
  if (!res.ok) return { ok: false, error: res.error, items: [] };

  const rows = Array.isArray(res.data?.results) ? res.data.results : [];
  const items = rows
    .map((r) => normalizeKeywordMetric(r.text, r.keywordIdeaMetrics || {}))
    .filter((item) => item.query);

  return { ok: true, error: null, items };
}

/**
 * Fetches exact historical monthly search metrics for an arbitrary list of keywords in batches.
 * Returns Map<lowercaseQuery, normalizedMetric>.
 */
export async function generateKeywordHistoricalMetrics(keywords, {
  lang = 'en',
  geoTargetConstants,
  language,
  batchSize = 500,
  pacer = new GoogleAdsPacer(),
} = {}) {
  const unique = [...new Set(
    (keywords || []).map((k) => String(k || '').trim()).filter(Boolean),
  )];
  const map = new Map();
  if (!unique.length) return { ok: true, error: null, metrics: map };

  const cid = await resolveGoogleAdsCustomerId();
  const version = getGoogleAdsApiVersion();
  const defaults = LANG_GEO_MAP[lang] || LANG_GEO_MAP.en;
  const url = `https://googleads.googleapis.com/${version}/customers/${cid}:generateKeywordHistoricalMetrics`;

  for (let i = 0; i < unique.length; i += batchSize) {
    const chunk = unique.slice(i, i + batchSize);
    const body = {
      keywords: chunk,
      geoTargetConstants: geoTargetConstants || [defaults.geo],
      language: language || defaults.language,
      keywordPlanNetwork: 'GOOGLE_SEARCH',
    };
    const res = await pacer.postJson(url, body);
    if (!res.ok) {
      return { ok: false, error: res.error, metrics: map };
    }
    const rows = Array.isArray(res.data?.results) ? res.data.results : [];
    for (const r of rows) {
      const m = normalizeKeywordMetric(r.text, r.keywordMetrics || {});
      if (m.query) map.set(m.query, m);
      // Map close variants back to requested text when Google normalizes phrasing
      if (Array.isArray(r.closeVariants)) {
        for (const cv of r.closeVariants) {
          const lcv = String(cv || '').trim().toLowerCase();
          if (lcv && !map.has(lcv)) map.set(lcv, { ...m, query: lcv });
        }
      }
    }
  }

  return { ok: true, error: null, metrics: map };
}
