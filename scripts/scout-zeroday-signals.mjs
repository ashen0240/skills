#!/usr/bin/env node
/**
 * scout-zeroday-signals.mjs — Free ($0/mo) 24h Zero-Day Signal Scraper for Agent 1A (Track A).
 *
 * Polls 6 live, real-time ($0/mo, zero-auth) upstream velocity sources in parallel:
 *   1. Google Trends `ds:0` full Trending Now feed (US, GB, CA, AU; 24h window, ACTIVE non-noise categories)
 *   2. Google Trends RSS (US, GB, CA, AU; enriches matching trends with live news headlines)
 *   3. GitHub star-velocity spikes (`gh api`, forks >= 5 + non-empty description to block bot-star spam)
 *   4. Hacker News Algolia `<24h` high-velocity stories (`points/hr`)
 *   5. HuggingFace Trending Models & Spaces (AI-tailwind last-mile breakouts)
 *   6. Product Hunt Atom feed (`<24h` launches)
 *
 * Usage:
 *   node scripts/scout-zeroday-signals.mjs --out=/tmp/candidates-zeroday-raw.json
 *   node scripts/scout-zeroday-signals.mjs --hours=24 --geos=US,GB,CA,AU --min-trends-vol=1000
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TOOL_MODIFIERS = ['online', 'converter', 'calculator', 'checker', 'generator', 'viewer', 'editor', 'validator'];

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

// Categories excluded from Google Trends by default (celebrity, sports, politics, weather noise)
const GT_NOISE_CATS = new Set([4, 14, 17, 20]);

function parseArgs(argv) {
  const opts = {
    hours: 24,
    ghHours: 36,
    geos: ['US', 'GB', 'CA', 'AU'],
    minTrendsVol: 1000,
    minStars: 100,
    minForks: 5,
    minStarsPerHr: 15,
    minHnPoints: 60,
    minHnScorePerHr: 15,
    maxGh: 20,
    maxHn: 25,
    maxHf: 10,
    maxPh: 15,
    includeEndedTrends: false,
    skipAutocomplete: false,
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--hours=')) opts.hours = Number(arg.split('=')[1]) || 24;
    else if (arg.startsWith('--gh-hours=')) opts.ghHours = Number(arg.split('=')[1]) || 36;
    else if (arg.startsWith('--geos=')) opts.geos = arg.split('=')[1].split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    else if (arg.startsWith('--min-trends-vol=')) opts.minTrendsVol = Number(arg.split('=')[1]) || 1000;
    else if (arg.startsWith('--min-stars=')) opts.minStars = Number(arg.split('=')[1]) || 100;
    else if (arg.startsWith('--min-forks=')) opts.minForks = Number(arg.split('=')[1]) || 5;
    else if (arg.startsWith('--min-stars-per-hr=')) opts.minStarsPerHr = Number(arg.split('=')[1]) || 15;
    else if (arg.startsWith('--min-hn-points=')) opts.minHnPoints = Number(arg.split('=')[1]) || 60;
    else if (arg.startsWith('--min-hn-per-hr=')) opts.minHnScorePerHr = Number(arg.split('=')[1]) || 15;
    else if (arg === '--include-ended') opts.includeEndedTrends = true;
    else if (arg === '--skip-autocomplete') opts.skipAutocomplete = true;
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
  if (ageHours <= 24) return 'FRESH_<=24H';
  return 'EXTENDED_<=36H';
}

async function fetchAutocomplete(prefix) {
  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(prefix)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.[1]) ? data[1].slice(0, 6) : [];
  } catch {
    return [];
  }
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
        const res = await fetch(url, {
          headers: { 'User-Agent': UA },
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) {
          errors.push({ source: 'google_trends', geo, error: `HTTP ${res.status}` });
          return;
        }
        const html = await res.text();
        const m = html.match(/AF_initDataCallback\(\{key:\s*'ds:0'[\s\S]*?data:(\[[\s\S]*?\]),\s*sideChannel:/);
        if (!m) {
          errors.push({ source: 'google_trends', geo, error: 'ds:0 payload not found' });
          return;
        }
        const parsed = JSON.parse(m[1]);
        const rows = parsed[1] || [];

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
    // Prefer HOT_<=12H first, then multi-geo + higher volume
    if (a.freshnessTier !== b.freshnessTier) return a.freshnessTier === 'HOT_<=12H' ? -1 : 1;
    return (b.metrics.volume * b.metrics.geos.length) - (a.metrics.volume * a.metrics.geos.length);
  });

  return [...sorted.slice(0, 40), ...errors];
}

function pollGitHubSpikes(opts) {
  const since = new Date(Date.now() - opts.ghHours * 3600_000).toISOString().slice(0, 10);
  const query = `search/repositories?q=created:>=${since}+stars:>=${opts.minStars}+forks:>=${opts.minForks}&sort=stars&order=desc&per_page=${opts.maxGh}`;
  try {
    const raw = execFileSync('gh', ['api', query], { encoding: 'utf8', timeout: 10000 });
    const parsed = JSON.parse(raw);
    const now = Date.now();
    return (parsed.items || [])
      .filter((repo) => (repo.description || '').trim().length >= 10 && repo.language)
      .map((repo) => {
        const ageHrs = Math.max(1, (now - Date.parse(repo.created_at)) / 3600_000);
        const starsPerHr = Number((repo.stargazers_count / ageHrs).toFixed(1));
        return {
          source: 'github_spike',
          funnel: 'zero_day',
          freshnessTier: freshnessTier(ageHrs),
          rawTerm: repo.name.replace(/[-_]+/g, ' ').trim(),
          title: repo.full_name,
          description: (repo.description || '').slice(0, 220),
          triggerUrl: repo.html_url,
          metrics: {
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            ageHours: Number(ageHrs.toFixed(1)),
            starsPerHour: starsPerHr,
            language: repo.language,
          },
          trademarkFlag: hasTrademark(`${repo.name} ${repo.description || ''}`),
        };
      })
      .filter((r) => r.metrics.ageHours <= opts.ghHours && r.metrics.starsPerHour >= opts.minStarsPerHr);
  } catch (err) {
    return [{ source: 'github_spike', error: err.message }];
  }
}

async function pollHackerNewsSpikes(opts) {
  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const sinceSec = nowSec - opts.hours * 3600;
    const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=created_at_i>${sinceSec},points>${opts.minHnPoints}&hitsPerPage=${opts.maxHn}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [{ source: 'hacker_news', error: `HTTP ${res.status}` }];
    const data = await res.json();

    return (data.hits || [])
      .filter((it) => it && it.title && it.points)
      .map((it) => {
        const ageHrs = Math.max(0.5, (nowSec - it.created_at_i) / 3600);
        const ptsPerHr = Number((it.points / ageHrs).toFixed(1));
        const cleanTitle = it.title.replace(/^Show HN:\s*/i, '').trim();
        const shortEntity = cleanTitle.split(/[–—:|(]/)[0].trim().split(/\s+/).slice(0, 4).join(' ');
        return {
          source: 'hacker_news',
          funnel: 'zero_day',
          freshnessTier: freshnessTier(ageHrs),
          rawTerm: shortEntity,
          title: it.title,
          description: it.title,
          triggerUrl: it.url || `https://news.ycombinator.com/item?id=${it.objectID}`,
          hnUrl: `https://news.ycombinator.com/item?id=${it.objectID}`,
          metrics: {
            score: it.points,
            comments: it.num_comments || 0,
            ageHours: Number(ageHrs.toFixed(1)),
            pointsPerHour: ptsPerHr,
          },
          trademarkFlag: hasTrademark(it.title),
        };
      })
      .filter((it) => it.metrics.ageHours <= opts.hours && it.metrics.pointsPerHour >= opts.minHnScorePerHr)
      .sort((a, b) => b.metrics.pointsPerHour - a.metrics.pointsPerHour);
  } catch (err) {
    return [{ source: 'hacker_news', error: err.message }];
  }
}

async function pollHuggingFaceTrending(opts) {
  const results = [];
  await Promise.all(
    ['model', 'space'].map(async (type) => {
      try {
        const res = await fetch(`https://huggingface.co/api/trending?type=${type}&limit=${opts.maxHf}`, {
          headers: { 'User-Agent': UA },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) {
          results.push({ source: 'huggingface', type, error: `HTTP ${res.status}` });
          return;
        }
        const data = await res.json();
        for (const item of data.recentlyTrending || []) {
          const d = item.repoData || {};
          if (!d.id) continue;
          const shortName = d.id.split('/').pop().replace(/[-_]+/g, ' ').trim();
          results.push({
            source: 'huggingface',
            funnel: 'zero_day',
            freshnessTier: 'FRESH_<=24H',
            rawTerm: shortName,
            title: `${type}: ${d.id}`,
            description: `${type} (${d.pipeline_tag || d.sdk || 'ai'}) — ${d.likes || 0} likes`,
            triggerUrl: `https://huggingface.co/${type === 'space' ? 'spaces/' : ''}${d.id}`,
            metrics: {
              repoType: type,
              likes: d.likes || 0,
              pipelineTag: d.pipeline_tag || null,
            },
            trademarkFlag: hasTrademark(d.id),
          });
        }
      } catch (err) {
        results.push({ source: 'huggingface', type, error: err.message });
      }
    })
  );
  return results;
}

async function pollProductHunt(opts) {
  try {
    const res = await fetch('https://www.producthunt.com/feed', {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [{ source: 'product_hunt', error: `HTTP ${res.status}` }];
    const xml = await res.text();
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
    const now = Date.now();
    const out = [];

    for (const e of entries) {
      const title = decodeXmlEntities((e.match(/<title>(.*?)<\/title>/) || [])[1] || '').trim();
      const pub = (e.match(/<published>(.*?)<\/published>/) || [])[1] || '';
      const link = (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
      const content = decodeXmlEntities((e.match(/<content[^>]*>([\s\S]*?)<\/content>/) || [])[1] || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 200);
      if (!title || !pub) continue;
      const ageHours = Number(((now - Date.parse(pub)) / 3600_000).toFixed(1));
      if (ageHours > opts.hours) continue;
      out.push({
        source: 'product_hunt',
        funnel: 'zero_day',
        freshnessTier: freshnessTier(ageHours),
        rawTerm: title,
        title,
        description: content || title,
        triggerUrl: link,
        metrics: { ageHours },
        trademarkFlag: hasTrademark(`${title} ${content}`),
      });
    }
    return out.slice(0, opts.maxPh);
  } catch (err) {
    return [{ source: 'product_hunt', error: err.message }];
  }
}

async function enrichWithAutocomplete(candidates) {
  const enriched = [];
  // Only enrich up to top 25 candidates so runtime stays <5s
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (i >= 25 || cand.error || !cand.rawTerm || cand.rawTerm.length < 3) {
      enriched.push(cand);
      continue;
    }
    const baseSuggestions = await fetchAutocomplete(`${cand.rawTerm} `);
    const toolHits = baseSuggestions.filter((s) =>
      TOOL_MODIFIERS.some((m) => s.toLowerCase().includes(m))
    );
    enriched.push({
      ...cand,
      autocompleteTop6: baseSuggestions,
      autocompleteToolHits: toolHits,
    });
  }
  return enriched;
}

async function main() {
  const opts = parseArgs(process.argv);
  const [gtCandidates, hnCandidates, hfCandidates, phCandidates] = await Promise.all([
    pollGoogleTrends(opts),
    pollHackerNewsSpikes(opts),
    pollHuggingFaceTrending(opts),
    pollProductHunt(opts),
  ]);
  const ghCandidates = pollGitHubSpikes(opts);

  const combined = [
    ...gtCandidates,
    ...hfCandidates,
    ...ghCandidates,
    ...hnCandidates,
    ...phCandidates,
  ];
  const valid = combined.filter((c) => !c.error);
  const errors = combined.filter((c) => c.error);
  const enriched = opts.skipAutocomplete ? valid : await enrichWithAutocomplete(valid);

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'A_ZERO_DAY',
    windowHours: opts.hours,
    githubWindowHours: opts.ghHours,
    geos: opts.geos,
    counts: {
      googleTrends: gtCandidates.filter((c) => !c.error).length,
      googleTrendsHot12h: gtCandidates.filter((c) => !c.error && c.freshnessTier === 'HOT_<=12H').length,
      huggingface: hfCandidates.filter((c) => !c.error).length,
      githubSpikes: ghCandidates.filter((c) => !c.error).length,
      hnSpikes: hnCandidates.filter((c) => !c.error).length,
      productHunt: phCandidates.filter((c) => !c.error).length,
      totalCandidates: enriched.length,
      withToolAutocomplete: enriched.filter((c) => (c.autocompleteToolHits || []).length > 0).length,
      errors: errors.length,
    },
    errors,
    candidates: enriched,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${report.counts.totalCandidates} zero-day signals (${opts.hours}h window) to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
