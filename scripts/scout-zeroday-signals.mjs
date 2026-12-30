#!/usr/bin/env node
/**
 * scout-zeroday-signals.mjs — Free ($0/mo) Zero-Day Signal Scraper for Agent 1A (Track A, <=6h).
 *
 * Polls live, real-time upstream velocity sources and expands promising entities via
 * Google Autocomplete tool modifiers into a structured candidates JSON for Agent 2 (Step 00B):
 *   1. GitHub <24h–48h star-velocity spikes (via `gh api`, requires connected GitHub CLI)
 *   2. Hacker News Top & Show HN stories with high hourly point velocity (Firebase API, $0)
 *   3. Google Autocomplete tool-intent expansion (calculator, converter, checker, online, free)
 *
 * Usage:
 *   node scripts/scout-zeroday-signals.mjs --out=/tmp/candidates-zeroday.json
 *   node scripts/scout-zeroday-signals.mjs --hours=48 --min-stars=100 --min-stars-per-hr=15
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TOOL_MODIFIERS = ['online', 'converter', 'calculator', 'checker', 'generator', 'viewer'];
const TRADEMARK_BLOCKLIST = [
  'openai', 'chatgpt', 'claude', 'anthropic', 'gemini', 'google', 'apple', 'iphone',
  'microsoft', 'windows', 'adobe', 'photoshop', 'figma', 'canva', 'roblox', 'minecraft',
  'tiktok', 'instagram', 'youtube', 'facebook', 'meta', 'netflix', 'spotify', 'amazon',
  'shopify', 'stripe', 'discord', 'slack', 'notion', 'tesla', 'nvidia',
];

function parseArgs(argv) {
  const opts = {
    hours: 48,
    minStars: 150,
    minStarsPerHr: 10,
    minHnScorePerHr: 25,
    maxGh: 20,
    maxHn: 20,
    out: null,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--hours=')) opts.hours = Number(arg.split('=')[1]) || 48;
    else if (arg.startsWith('--min-stars=')) opts.minStars = Number(arg.split('=')[1]) || 150;
    else if (arg.startsWith('--min-stars-per-hr=')) opts.minStarsPerHr = Number(arg.split('=')[1]) || 10;
    else if (arg.startsWith('--min-hn-per-hr=')) opts.minHnScorePerHr = Number(arg.split('=')[1]) || 25;
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length).trim();
  }
  return opts;
}

function hasTrademark(text) {
  const lower = ` ${String(text || '').toLowerCase()} `;
  return TRADEMARK_BLOCKLIST.some((tm) => lower.includes(` ${tm} `) || lower.includes(` ${tm}-`) || lower.includes(`-${tm} `));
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

function pollGitHubSpikes(opts) {
  const since = new Date(Date.now() - opts.hours * 3600_000).toISOString().slice(0, 10);
  const query = `search/repositories?q=created:>${since}+stars:>${opts.minStars}&sort=stars&order=desc&per_page=${opts.maxGh}`;
  try {
    const raw = execFileSync('gh', ['api', query], { encoding: 'utf8', timeout: 10000 });
    const parsed = JSON.parse(raw);
    const now = Date.now();
    return (parsed.items || [])
      .map((repo) => {
        const ageHrs = Math.max(1, (now - Date.parse(repo.created_at)) / 3600_000);
        const starsPerHr = Number((repo.stargazers_count / ageHrs).toFixed(1));
        return {
          source: 'github_spike',
          funnel: 'zero_day',
          rawTerm: repo.name.replace(/[-_]+/g, ' ').trim(),
          title: repo.full_name,
          description: (repo.description || '').slice(0, 220),
          triggerUrl: repo.html_url,
          metrics: {
            stars: repo.stargazers_count,
            ageHours: Number(ageHrs.toFixed(1)),
            starsPerHour: starsPerHr,
            language: repo.language || 'unknown',
          },
          trademarkFlag: hasTrademark(`${repo.name} ${repo.description || ''}`),
        };
      })
      .filter((r) => r.metrics.starsPerHour >= opts.minStarsPerHr);
  } catch (err) {
    return [{ source: 'github_spike', error: err.message }];
  }
}

async function pollHackerNewsSpikes(opts) {
  try {
    const [topRes, showRes] = await Promise.all([
      fetch('https://hacker-news.firebaseio.com/v0/topstories.json', { signal: AbortSignal.timeout(5000) }),
      fetch('https://hacker-news.firebaseio.com/v0/showstories.json', { signal: AbortSignal.timeout(5000) }),
    ]);
    const topIds = (await topRes.json()).slice(0, opts.maxHn);
    const showIds = (await showRes.json()).slice(0, 10);
    const uniqueIds = [...new Set([...topIds, ...showIds])];
    const nowSec = Date.now() / 1000;

    const items = await Promise.all(
      uniqueIds.map(async (id) => {
        try {
          const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { signal: AbortSignal.timeout(4000) });
          return await r.json();
        } catch {
          return null;
        }
      })
    );

    return items
      .filter((it) => it && it.title && it.score)
      .map((it) => {
        const ageHrs = Math.max(0.5, (nowSec - it.time) / 3600);
        const ptsPerHr = Number((it.score / ageHrs).toFixed(1));
        const cleanTitle = it.title.replace(/^Show HN:\s*/i, '').trim();
        const shortEntity = cleanTitle.split(/[–—:|(]/)[0].trim().split(/\s+/).slice(0, 4).join(' ');
        return {
          source: 'hacker_news',
          funnel: 'zero_day',
          rawTerm: shortEntity,
          title: it.title,
          description: it.title,
          triggerUrl: it.url || `https://news.ycombinator.com/item?id=${it.id}`,
          hnUrl: `https://news.ycombinator.com/item?id=${it.id}`,
          metrics: {
            score: it.score,
            comments: it.descendants || 0,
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

async function enrichWithAutocomplete(candidates) {
  const enriched = [];
  for (const cand of candidates) {
    if (cand.error || !cand.rawTerm || cand.rawTerm.length < 3) {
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
  const ghCandidates = pollGitHubSpikes(opts);
  const hnCandidates = await pollHackerNewsSpikes(opts);
  const combined = [...ghCandidates, ...hnCandidates].slice(0, 30);
  const enriched = await enrichWithAutocomplete(combined);

  const report = {
    generatedAt: new Date().toISOString(),
    track: 'A_ZERO_DAY',
    windowHours: opts.hours,
    counts: {
      githubSpikes: ghCandidates.filter((c) => !c.error).length,
      hnSpikes: hnCandidates.filter((c) => !c.error).length,
      totalCandidates: enriched.filter((c) => !c.error).length,
      withToolAutocomplete: enriched.filter((c) => (c.autocompleteToolHits || []).length > 0).length,
    },
    candidates: enriched,
  };

  const json = JSON.stringify(report, null, 2);
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, json);
    console.log(`Wrote ${report.counts.totalCandidates} zero-day candidates to ${opts.out}`);
    console.log(JSON.stringify(report.counts, null, 2));
  } else {
    console.log(json);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
