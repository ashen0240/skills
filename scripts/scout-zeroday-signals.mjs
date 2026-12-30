#!/usr/bin/env node
/**
 * scout-zeroday-signals.mjs — Free ($0/mo) 6-Category Breakout & Pre-Launch Radar for Agent 1A (Track A).
 *
 * Plan C Hybrid Radar across 6 curated niches (with Google Trends ds:0 as secondary confirmation boost):
 *   1. games_roblox           — Roblox Official Explore API (Top Trending + Up-and-Coming) + Steam Store/Charts
 *   2. collectibles_tcg       — Google News TCG Releases RSS + MTGGoldfish RSS + Wargamer RSS
 *   3. platform_ui            — SocialMediaToday + YouTube Blog + 9to5Mac + The Verge + Product Hunt RSS
 *   4. hardware_formats       — GSMArena + MacRumors + Chrome Developers + WebKit Blog RSS
 *   5. pricing_shipping_travel — Google News Shipping/Fees + Airline/Bag Policy RSS + SupplyChainDive + Simple Flying
 *   6. dev_protocols          — Hacker News Algolia API + GitHub Search API (protocols/specs; excludes raw LLM weights)
 *
 * Modes:
 *   --mode=breakout   (default) Fast Breakout Loop (12-24h surges & live drops)
 *   --mode=prelaunch  Pre-Launch "Coming Soon" Loop (7-30d upcoming sets, specs, hardware, fee changes)
 *   --mode=all        Both loops combined
 *
 * Usage:
 *   node scripts/scout-zeroday-signals.mjs --mode=breakout --out=/tmp/candidates-zeroday-raw.json
 *   node scripts/scout-zeroday-signals.mjs --mode=prelaunch --out=/tmp/candidates-prelaunch-raw.json
 *   node scripts/scout-zeroday-signals.mjs --mode=all --categories=games_roblox,collectibles_tcg
 */

import fs from 'node:fs';
import path from 'node:path';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ALL_CATEGORIES = [
  'games_roblox',
  'collectibles_tcg',
  'platform_ui',
  'hardware_formats',
  'pricing_shipping_travel',
  'dev_protocols',
];

const TRADEMARK_BLOCKLIST = [
  'openai', 'chatgpt', 'claude', 'anthropic', 'gemini', 'google', 'apple', 'iphone',
  'microsoft', 'windows', 'adobe', 'photoshop', 'figma', 'canva', 'roblox', 'minecraft',
  'tiktok', 'instagram', 'youtube', 'facebook', 'meta', 'netflix', 'spotify', 'amazon',
  'shopify', 'stripe', 'discord', 'slack', 'notion', 'tesla', 'nvidia', 'pokemon', 'nintendo',
];

// Exclude raw AI model-weight drops in dev_protocols (keep protocols/specs like MCP, llms.txt, WebGPU, etc.)
const RAW_AI_MODEL_RE = /\b(llm\s+weights|fine-?tun(e|ing)|gguf|lora\s+checkpoint|quantiz(ed|ation)|billion\s+param|\d+b\s+(model|instruct|chat|base)|diffusion\s+model|text-to-video\s+model|deepseek-?[vr]\d|llama-?\d|qwen-?\d|mistral-?\d)\b/i;

// Signals that an item is an upcoming / pre-launch event (7-30d head start)
const PRELAUNCH_RE = /\b(coming\s+soon|upcoming|pre-?order|pre-?launch|releasing\s+(in|next|on)|launches?\s+(in|next|on)|beta\s+\d|public\s+beta|developer\s+beta|effective\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|starting\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|rolls?\s+out\s+(next|in)|will\s+(launch|release|unveil|add|change|raise|introduce)|set\s+to\s+(launch|release|debut)|announced\s+for|new\s+set|expansion\s+releasing)\b/i;

// Actionable spec / rule / launch / mechanic keywords for RSS filtering (reduces pure opinion/fluff)
const ACTIONABLE_RSS_RE = /\b(update|launch(es|ed|ing)?|release[sd]?|roll(s|ed|ing)?\s+out|new\s+(feature|set|expansion|format|spec|rule|policy|fee|rate|size|limit|grid|ratio|layout|protocol|standard|api|element|device|handheld|phone)|change[sd]?|unveil[sd]?|beta|pricing|fee[s]?|surcharge|baggage|carry-?on|sizer|dimension|format|codec|avif|webp|heic|spatial|mcp|llms\.txt|tcg|booster|pack|card\s+set|gacha|coming\s+soon|pre-?order)\b/i;

function parseArgs(argv) {
  const opts = {
    mode: 'breakout', // breakout | prelaunch | all
    hours: 24,
    prelaunchDays: 14,
    categories: [...ALL_CATEGORIES],
    minRobloxPlayers: 5000,
    minHnPoints: 100,
    maxPerCategory: 8,
    maxResults: 48,
    includeTrendsBoost: true,
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--mode=')) {
      const m = arg.split('=')[1].trim().toLowerCase();
      if (['breakout', 'prelaunch', 'all'].includes(m)) opts.mode = m;
    } else if (arg.startsWith('--hours=')) opts.hours = Number(arg.split('=')[1]) || 24;
    else if (arg.startsWith('--prelaunch-days=')) opts.prelaunchDays = Number(arg.split('=')[1]) || 14;
    else if (arg.startsWith('--categories=')) {
      opts.categories = arg.split('=')[1].split(',').map((s) => s.trim()).filter((c) => ALL_CATEGORIES.includes(c));
    } else if (arg.startsWith('--min-roblox-players=')) opts.minRobloxPlayers = Number(arg.split('=')[1]) || 5000;
    else if (arg.startsWith('--min-hn-points=')) opts.minHnPoints = Number(arg.split('=')[1]) || 100;
    else if (arg.startsWith('--max-per-category=')) opts.maxPerCategory = Number(arg.split('=')[1]) || 8;
    else if (arg.startsWith('--max=')) opts.maxResults = Number(arg.split('=')[1]) || 48;
    else if (arg === '--no-trends-boost') opts.includeTrendsBoost = false;
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length).trim();
  }
  return opts;
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasTrademark(text) {
  const lower = ` ${String(text || '').toLowerCase()} `;
  return TRADEMARK_BLOCKLIST.some((tm) => lower.includes(` ${tm} `) || lower.includes(` ${tm}-`) || lower.includes(`-${tm} `));
}

function parseRssItems(xml, sourceName, category) {
  const blocks = [...xml.matchAll(/<(?:item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/(?:item|entry)>/g)].map((m) => m[1]);
  const items = [];
  for (const b of blocks) {
    const title = decodeXmlEntities((b.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '');
    if (!title) continue;
    let link = (b.match(/<link[^>]*href=["']([^"']+)["']/) || [])[1]
      || decodeXmlEntities((b.match(/<link[^>]*>([\s\S]*?)<\/link>/) || [])[1] || '');
    link = link.trim();
    const pubRaw = (b.match(/<(?:pubDate|published|updated)[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/) || [])[1] || '';
    const pubMs = pubRaw ? Date.parse(pubRaw.trim()) : Date.now();
    const ageHours = Number.isNaN(pubMs) ? 12 : Math.max(0, Number(((Date.now() - pubMs) / 3600_000).toFixed(1)));
    const desc = decodeXmlEntities((b.match(/<(?:description|summary|content)[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/) || [])[1] || '').slice(0, 220);
    items.push({ source: sourceName, category, title, link, ageHours, desc });
  }
  return items;
}

async function fetchJson(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchText(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/xml, text/xml, */*' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Secondary confirmation only: Google Trends US/GB active trending terms (never primary ticker)
async function fetchTrendsConfirmationSet() {
  const terms = new Set();
  await Promise.all(['US', 'GB'].map(async (geo) => {
    try {
      const html = await fetchText(`https://trends.google.com/trending?geo=${geo}&hl=en-US&hours=24`, 8000);
      const m = html.match(/AF_initDataCallback\(\{key:\s*'ds:0'[\s\S]*?data:(\[[\s\S]*?\]),\s*sideChannel:/);
      if (!m) return;
      const rows = JSON.parse(m[1])[1] || [];
      for (const r of rows) {
        const t = String(r[0] || '').trim().toLowerCase();
        if (t.length >= 4) terms.add(t);
      }
    } catch {
      // best-effort confirmation
    }
  }));
  return terms;
}

// 1. Breakout Games & Roblox
async function pollGamesRoblox(opts, errors) {
  const out = [];
  const tasks = [];

  // Roblox Official Explore API (Top Trending + Up-and-Coming)
  if (opts.mode !== 'prelaunch') {
    tasks.push((async () => {
      try {
        const data = await fetchJson('https://apis.roblox.com/explore-api/v1/get-sorts?sessionId=00000000-0000-0000-0000-000000000001');
        const targetSorts = (data.sorts || []).filter((s) => ['up-and-coming', 'top-trending'].includes(s.sortId));
        const seen = new Set();
        for (const sort of targetSorts) {
          for (const g of (sort.games || []).slice(0, 25)) {
            const players = Number(g.playerCount || 0);
            if (players < opts.minRobloxPlayers) continue;
            const cleanName = String(g.name || '').trim();
            if (!cleanName || seen.has(cleanName.toLowerCase())) continue;
            seen.add(cleanName.toLowerCase());
            const isFreshTag = /\[(release|new|beta|update|alpha)\b/i.test(cleanName);
            const score = (sort.sortId === 'up-and-coming' ? 1.4 : 1.0) * (isFreshTag ? 1.3 : 1.0) * Math.log10(players + 10) * 20;
            out.push({
              category: 'games_roblox',
              signalType: 'BREAKOUT',
              source: `roblox_${sort.sortId}`,
              rawTerm: cleanName,
              title: cleanName,
              description: `Roblox ${sort.sortDisplayName}: ${players.toLocaleString()} concurrent players`,
              triggerUrl: `https://www.roblox.com/games/${g.rootPlaceId || ''}`,
              ageHours: sort.sortId === 'up-and-coming' ? 12 : 24,
              score: Number(score.toFixed(1)),
              metrics: { concurrentPlayers: players, sort: sort.sortId, freshTag: isFreshTag },
              trademarkFlag: true, // Roblox ecosystem companion tool (nominative SEO, clean .com required)
            });
          }
        }
      } catch (err) {
        errors.push({ category: 'games_roblox', source: 'roblox_explore', error: err.message });
      }
    })());
  }

  // Steam Store featuredcategories (top_sellers for breakout, coming_soon for prelaunch)
  tasks.push((async () => {
    try {
      const data = await fetchJson('https://store.steampowered.com/api/featuredcategories/?cc=us&l=en');
      if (opts.mode !== 'prelaunch') {
        for (const [idx, g] of (data.top_sellers?.items || []).slice(0, 10).entries()) {
          if (!g.name || /steam deck/i.test(g.name)) continue;
          out.push({
            category: 'games_roblox',
            signalType: 'BREAKOUT',
            source: 'steam_top_sellers',
            rawTerm: g.name,
            title: g.name,
            description: `Steam Top Sellers #${idx + 1} (appId ${g.id})`,
            triggerUrl: `https://store.steampowered.com/app/${g.id}/`,
            ageHours: 12,
            score: Number((95 - idx * 4).toFixed(1)),
            metrics: { steamRank: idx + 1, appId: g.id, discountPct: g.discount_percent || 0 },
            trademarkFlag: hasTrademark(g.name),
          });
        }
      }
      if (opts.mode !== 'breakout') {
        for (const [idx, g] of (data.coming_soon?.items || []).slice(0, 10).entries()) {
          if (!g.name || /\b(soundtrack|ost|demo|playtest|dlc)\b/i.test(g.name)) continue;
          out.push({
            category: 'games_roblox',
            signalType: 'PRELAUNCH',
            source: 'steam_coming_soon',
            rawTerm: g.name,
            title: g.name,
            description: `Steam Coming Soon #${idx + 1} (appId ${g.id})`,
            triggerUrl: `https://store.steampowered.com/app/${g.id}/`,
            ageHours: 24,
            score: Number((90 - idx * 4).toFixed(1)),
            metrics: { comingSoonRank: idx + 1, appId: g.id },
            trademarkFlag: hasTrademark(g.name),
          });
        }
      }
    } catch (err) {
      errors.push({ category: 'games_roblox', source: 'steam_featuredcategories', error: err.message });
    }
  })());

  await Promise.all(tasks);
  return out;
}

// Generic RSS category poller (Categories 2, 3, 4, 5)
async function pollRssCategory(category, feeds, opts, errors) {
  const maxAgeHours = opts.mode === 'breakout' ? Math.max(opts.hours, 48) : opts.prelaunchDays * 24;
  const out = [];

  await Promise.all(feeds.map(async ({ name, url, requireActionable = true }) => {
    try {
      const xml = await fetchText(url, 8000);
      const items = parseRssItems(xml, name, category);
      for (const it of items) {
        if (it.ageHours > maxAgeHours) continue;
        const text = `${it.title} ${it.desc}`;
        if (requireActionable && !ACTIONABLE_RSS_RE.test(text)) continue;

        const isPrelaunch = PRELAUNCH_RE.test(text);
        if (opts.mode === 'breakout' && it.ageHours > Math.max(opts.hours, 36) && !isPrelaunch) continue;
        if (opts.mode === 'prelaunch' && !isPrelaunch) continue;

        const signalType = isPrelaunch ? 'PRELAUNCH' : 'BREAKOUT';
        const recencyScore = Math.max(10, 80 - it.ageHours * 1.2);
        const bonus = isPrelaunch ? 15 : 0;
        out.push({
          category,
          signalType,
          source: name,
          rawTerm: it.title,
          title: it.title,
          description: it.desc || it.title,
          triggerUrl: it.link,
          ageHours: it.ageHours,
          score: Number((recencyScore + bonus).toFixed(1)),
          metrics: { publishedHoursAgo: it.ageHours },
          trademarkFlag: hasTrademark(it.title),
        });
      }
    } catch (err) {
      errors.push({ category, source: name, error: err.message });
    }
  }));

  return out;
}

// 6. New Dev & Web Standards / Protocols (excludes raw AI model-weight drops)
async function pollDevProtocols(opts, errors) {
  const out = [];
  const tasks = [];

  // Hacker News Algolia API
  tasks.push((async () => {
    try {
      const cutoffSec = Math.floor(Date.now() / 1000) - (opts.mode === 'prelaunch' ? opts.prelaunchDays * 86400 : Math.max(opts.hours, 36) * 3600);
      const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points%3E${opts.minHnPoints},created_at_i%3E${cutoffSec}&hitsPerPage=25`;
      const data = await fetchJson(url);
      for (const h of data.hits || []) {
        const title = String(h.title || '').trim();
        if (!title || RAW_AI_MODEL_RE.test(title)) continue;
        const ageHours = Number(Math.max(0.5, (Date.now() / 1000 - h.created_at_i) / 3600).toFixed(1));
        const isPrelaunch = PRELAUNCH_RE.test(title);
        if (opts.mode === 'prelaunch' && !isPrelaunch) continue;
        const ptsPerHr = Number((h.points / ageHours).toFixed(1));
        out.push({
          category: 'dev_protocols',
          signalType: isPrelaunch ? 'PRELAUNCH' : 'BREAKOUT',
          source: 'hacker_news',
          rawTerm: title,
          title,
          description: `HN ${h.points} pts (${ptsPerHr} pts/hr, ${h.num_comments || 0} comments)`,
          triggerUrl: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          ageHours,
          score: Number((Math.min(100, ptsPerHr * 2 + Math.log10(h.points + 1) * 20)).toFixed(1)),
          metrics: { hnPoints: h.points, hnPtsPerHr: ptsPerHr, comments: h.num_comments || 0 },
          trademarkFlag: hasTrademark(title),
        });
      }
    } catch (err) {
      errors.push({ category: 'dev_protocols', source: 'hacker_news', error: err.message });
    }
  })());

  // GitHub Search API (surging new repos created in last 14 days, excluding raw model weights)
  if (opts.mode !== 'prelaunch') {
    tasks.push((async () => {
      try {
        const sinceDate = new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 10);
        const url = `https://api.github.com/search/repositories?q=created:%3E${sinceDate}&sort=stars&order=desc&per_page=15`;
        const data = await fetchJson(url);
        for (const repo of data.items || []) {
          const text = `${repo.full_name} ${repo.description || ''}`;
          if (RAW_AI_MODEL_RE.test(text)) continue;
          const ageHours = Number(Math.max(1, (Date.now() - Date.parse(repo.created_at)) / 3600_000).toFixed(1));
          const starsPerHr = Number((repo.stargazers_count / ageHours).toFixed(1));
          out.push({
            category: 'dev_protocols',
            signalType: 'BREAKOUT',
            source: 'github_surging',
            rawTerm: repo.name,
            title: `${repo.full_name}: ${(repo.description || '').slice(0, 90)}`,
            description: repo.description || repo.full_name,
            triggerUrl: repo.html_url,
            ageHours,
            score: Number((Math.min(100, starsPerHr * 4 + Math.log10(repo.stargazers_count + 1) * 20)).toFixed(1)),
            metrics: { stars: repo.stargazers_count, starsPerHr, language: repo.language || null },
            trademarkFlag: hasTrademark(repo.full_name),
          });
        }
      } catch (err) {
        errors.push({ category: 'dev_protocols', source: 'github_surging', error: err.message });
      }
    })());
  }

  await Promise.all(tasks);
  return out;
}

const RSS_FEEDS_BY_CATEGORY = {
  collectibles_tcg: [
    { name: 'gnews_tcg', url: 'https://news.google.com/rss/search?q=(%22Pokemon+TCG%22+OR+Lorcana+OR+%22One+Piece+TCG%22+OR+%22Magic+the+Gathering%22+OR+%22TCG+Pocket%22)+(set+OR+expansion+OR+release+OR+launch)+when:7d&hl=en-US&gl=US&ceid=US:en', requireActionable: false },
    { name: 'mtggoldfish', url: 'https://www.mtggoldfish.com/feed', requireActionable: true },
    { name: 'wargamer', url: 'https://www.wargamer.com/feed', requireActionable: true },
  ],
  platform_ui: [
    { name: 'socialmediatoday', url: 'https://www.socialmediatoday.com/feeds/news/', requireActionable: true },
    { name: 'youtube_blog', url: 'https://blog.youtube/rss/', requireActionable: true },
    { name: '9to5mac', url: 'https://9to5mac.com/feed/', requireActionable: true },
    { name: 'theverge', url: 'https://www.theverge.com/rss/index.xml', requireActionable: true },
    { name: 'producthunt', url: 'https://www.producthunt.com/feed', requireActionable: false },
  ],
  hardware_formats: [
    { name: 'gsmarena', url: 'https://www.gsmarena.com/rss-news-reviews.php3', requireActionable: true },
    { name: 'macrumors', url: 'https://feeds.macrumors.com/MacRumors-All', requireActionable: true },
    { name: 'chrome_devs', url: 'https://developer.chrome.com/static/blog/feed.xml', requireActionable: false },
    { name: 'webkit_blog', url: 'https://webkit.org/feed/', requireActionable: false },
  ],
  pricing_shipping_travel: [
    { name: 'gnews_shipping_fees', url: 'https://news.google.com/rss/search?q=(USPS+OR+UPS+OR+FedEx+OR+Etsy+OR+eBay+OR+Shopify)+(fee+OR+%22rate+change%22+OR+surcharge+OR+pricing)+when:7d&hl=en-US&gl=US&ceid=US:en', requireActionable: false },
    { name: 'gnews_airline_bags', url: 'https://news.google.com/rss/search?q=(airline+OR+carry-on+OR+baggage+OR+sizer)+(fee+OR+policy+OR+rule)+when:7d&hl=en-US&gl=US&ceid=US:en', requireActionable: false },
    { name: 'supplychaindive', url: 'https://www.supplychaindive.com/feeds/news/', requireActionable: true },
    { name: 'simpleflying', url: 'https://simpleflying.com/feed/', requireActionable: true },
  ],
};

async function main() {
  const opts = parseArgs(process.argv);
  const errors = [];
  const activeSet = new Set(opts.categories);

  const [
    trendsSet,
    gamesItems,
    tcgItems,
    platformItems,
    hardwareItems,
    shippingItems,
    devItems,
  ] = await Promise.all([
    opts.includeTrendsBoost ? fetchTrendsConfirmationSet() : Promise.resolve(new Set()),
    activeSet.has('games_roblox') ? pollGamesRoblox(opts, errors) : Promise.resolve([]),
    activeSet.has('collectibles_tcg') ? pollRssCategory('collectibles_tcg', RSS_FEEDS_BY_CATEGORY.collectibles_tcg, opts, errors) : Promise.resolve([]),
    activeSet.has('platform_ui') ? pollRssCategory('platform_ui', RSS_FEEDS_BY_CATEGORY.platform_ui, opts, errors) : Promise.resolve([]),
    activeSet.has('hardware_formats') ? pollRssCategory('hardware_formats', RSS_FEEDS_BY_CATEGORY.hardware_formats, opts, errors) : Promise.resolve([]),
    activeSet.has('pricing_shipping_travel') ? pollRssCategory('pricing_shipping_travel', RSS_FEEDS_BY_CATEGORY.pricing_shipping_travel, opts, errors) : Promise.resolve([]),
    activeSet.has('dev_protocols') ? pollDevProtocols(opts, errors) : Promise.resolve([]),
  ]);

  const rawAll = [...gamesItems, ...tcgItems, ...platformItems, ...hardwareItems, ...shippingItems, ...devItems];

  // Dedupe by normalized title and apply Google Trends confirmation boost
  const seen = new Set();
  const deduped = [];
  for (const item of rawAll) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    let trendsBoost = false;
    if (trendsSet.size > 0) {
      for (const term of trendsSet) {
        if (key.includes(term)) {
          trendsBoost = true;
          break;
        }
      }
    }
    if (trendsBoost) item.score = Number((item.score + 20).toFixed(1));
    item.trendsBoost = trendsBoost;
    item.funnel = item.signalType === 'PRELAUNCH' ? 'prelaunch' : 'zero_day';
    item.freshnessTier = item.signalType === 'PRELAUNCH'
      ? 'PRELAUNCH_UPCOMING'
      : (item.ageHours <= 12 ? 'HOT_<=12H' : 'FRESH_<=24H');
    deduped.push(item);
  }

  // Balance output across categories so no single feed hogs the list
  const perCatCount = {};
  const balanced = deduped
    .sort((a, b) => b.score - a.score)
    .filter((item) => {
      perCatCount[item.category] = (perCatCount[item.category] || 0) + 1;
      return perCatCount[item.category] <= opts.maxPerCategory;
    })
    .slice(0, opts.maxResults);

  const byCategory = {};
  for (const c of opts.categories) {
    byCategory[c] = balanced.filter((i) => i.category === c).length;
  }

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'A_ZERO_DAY',
    mode: opts.mode,
    sourceMode: 'plan_c_6_category_radar',
    categoriesScanned: opts.categories,
    counts: {
      total: balanced.length,
      breakout: balanced.filter((c) => c.signalType === 'BREAKOUT').length,
      prelaunch: balanced.filter((c) => c.signalType === 'PRELAUNCH').length,
      trendsBoosted: balanced.filter((c) => c.trendsBoost).length,
      byCategory,
      errors: errors.length,
    },
    errors,
    candidates: balanced,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${report.counts.total} Track A signals (mode=${opts.mode}) to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
