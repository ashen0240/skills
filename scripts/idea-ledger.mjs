#!/usr/bin/env node
/**
 * Studio Idea Ledger CLI (`scripts/idea-ledger.mjs`)
 *
 * Persistent append-only JSONL index (`web-apps/STUDIO_IDEA_LEDGER.jsonl`) of every
 * keyword/idea evaluated by Step 00A/00B so stateless scouts never double-dip or waste
 * tokens re-evaluating already built, queued, or killed keywords.
 *
 * Commands:
 *   seed-from-apps [--web-apps=<dir>] [--ledger=<path>]
 *   filter <candidates.json> [--out=<path>] [--no-in-place] [--ledger=<path>] [--json]
 *   check <kw1> [kw2 ...] [--ledger=<path>] [--json]
 *   record --kw="..." --status="..." [--track=A|B] [--vertical="..."]
 *          [--ai-trend=tailwind|neutral|headwind] [--aio=true|false|null]
 *          [--reason="..."] [--slug="..."] [--recheck-days=120|none] [--ledger=<path>]
 *   record-batch <results.json> [--ledger=<path>]
 *   stats [--ledger=<path>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FILLER_WORDS = new Set([
  'a', 'an', 'the', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'with', 'without',
  'from', 'my', 'your', 'free', 'online', 'tool', 'tools', 'best', 'app', 'web',
  'website', 'browser', 'no', 'signup', 'login', 'instant', 'fast', 'simple', 'easy',
]);

const VALID_STATUSES = new Set([
  'BUILT', 'QUEUED', 'NO_GO', 'CRITIC_VETO',
  'KILLED_GATE_1', 'KILLED_GATE_2', 'KILLED_GATE_3',
  'KILLED_GATE_4', 'KILLED_GATE_5', 'KILLED_GATE_6',
]);

const COOLDOWN_STATUSES = new Set(['KILLED_GATE_5', 'KILLED_GATE_6']);

const LEGAL_OR_META_SLUGS = new Set([
  'privacy', 'terms', 'about', 'contact', '404', 'sitemap', 'robots',
]);

const LOCALE_PREFIXES = new Set(['es', 'de', 'fr', 'pt', 'ja', 'ko', 'zh', 'it', 'nl']);

export function normalizeKeyword(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const tokens = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return '';
  const filtered = tokens.filter((t) => !FILLER_WORDS.has(t));
  const core = filtered.length > 0 ? filtered : tokens;
  return [...new Set(core)].sort().join(' ');
}

const TOOL_SYNONYMS = {
  calc: 'calc', calculator: 'calc', simulator: 'calc', planner: 'calc', estimator: 'calc',
  gen: 'gen', generator: 'gen', maker: 'gen', builder: 'gen', creator: 'gen',
  checker: 'check', validator: 'check', tester: 'check', verifier: 'check',
  converter: 'conv', transformer: 'conv',
  cropper: 'crop', resizer: 'crop', previewer: 'crop',
  tracker: 'track', timer: 'track', monitor: 'track',
};

const FUZZY_JACCARD_THRESHOLD = 0.72;

export function canonicalTokenSet(raw) {
  const norm = normalizeKeyword(raw);
  if (!norm) return new Set();
  return new Set(norm.split(' ').map((t) => TOOL_SYNONYMS[t] || t));
}

export function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function findFuzzyLedgerMatch(query, ledger, today) {
  const qSet = canonicalTokenSet(query);
  if (qSet.size < 2) return null;
  let best = null;
  for (const entry of ledger.values()) {
    if (!isEntryBlocked(entry, today)) continue;
    const eSet = canonicalTokenSet(entry.kw || entry.norm);
    const sim = jaccardSimilarity(qSet, eSet);
    if (sim >= FUZZY_JACCARD_THRESHOLD && (!best || sim > best.sim)) {
      best = { entry, sim: Number(sim.toFixed(2)) };
    }
  }
  return best;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function resolveWebAppsDir(explicitDir) {
  if (explicitDir) return path.resolve(explicitDir);
  const candidates = [
    path.resolve(__dirname, '..', '..', 'web-apps'),
    path.join(os.homedir(), 'repos', 'web-apps'),
    path.join(os.homedir(), 'ashen0240', 'web-apps'),
    process.cwd(),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'apps'))) return dir;
  }
  return candidates[0];
}

function resolveLedgerPath(explicitLedger, explicitWebApps) {
  if (explicitLedger) return path.resolve(explicitLedger);
  return path.join(resolveWebAppsDir(explicitWebApps), 'STUDIO_IDEA_LEDGER.jsonl');
}

export function loadLedger(ledgerPath) {
  const map = new Map();
  if (!fs.existsSync(ledgerPath)) return map;
  const raw = fs.readFileSync(ledgerPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const row = JSON.parse(line);
      const norm = row.norm || normalizeKeyword(row.kw);
      if (!norm) continue;
      row.norm = norm;
      map.set(norm, row); // latest row wins
    } catch {
      // ignore malformed line defensively
    }
  }
  return map;
}

export function isEntryBlocked(entry, today = todayISO()) {
  if (!entry) return false;
  if (!entry.recheckAfter) return true; // null => permanent
  return today < entry.recheckAfter;
}

function computeRecheckAfter(status, recheckDaysArg, dateStr) {
  if (recheckDaysArg !== undefined && recheckDaysArg !== null) {
    if (String(recheckDaysArg).toLowerCase() === 'none' || Number(recheckDaysArg) <= 0) {
      return null;
    }
    const n = Number(recheckDaysArg);
    if (Number.isFinite(n) && n > 0) return addDaysISO(dateStr, Math.round(n));
  }
  return COOLDOWN_STATUSES.has(status) ? addDaysISO(dateStr, 120) : null;
}

function buildRow(input) {
  const kw = String(input.kw || input.query || '').trim();
  if (!kw) throw new Error('Missing required keyword (--kw)');
  const norm = normalizeKeyword(kw);
  if (!norm) throw new Error(`Keyword normalized to empty string: "${kw}"`);

  const status = String(input.status || '').toUpperCase();
  if (!VALID_STATUSES.has(status)) {
    throw new Error(`Invalid status "${status}". Expected one of: ${[...VALID_STATUSES].join(', ')}`);
  }

  const date = input.date || todayISO();
  const row = {
    kw,
    norm,
    track: input.track ? String(input.track).toUpperCase().replace(/^A_.*/, 'A').replace(/^B_.*/, 'B') : 'B',
    vertical: input.vertical || 'general',
    status,
    aiTrend: input.aiTrend || input.ai_trend || (status === 'KILLED_GATE_2' ? 'headwind' : 'neutral'),
    aio: input.aio === true || input.aio === 'true' ? true : input.aio === false || input.aio === 'false' ? false : null,
    reason: String(input.reason || '').trim().slice(0, 140),
    recheckAfter: input.recheckAfter !== undefined
      ? input.recheckAfter
      : computeRecheckAfter(status, input.recheckDays, date),
    date,
  };
  if (input.slug) row.slug = String(input.slug).trim();
  return row;
}

function appendRows(ledgerPath, rows) {
  if (rows.length === 0) return;
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  const payload = rows.map((r) => JSON.stringify(r)).join('\n') + '\n';
  fs.appendFileSync(ledgerPath, payload, 'utf8');
}

function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq !== -1) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function inferVertical(slug, routes) {
  const text = `${slug} ${routes?.[0]?.title || ''}`.toLowerCase();
  if (/exif|mediameta|scrub/.test(text)) return 'privacy-media';
  if (/pdf/.test(text)) return 'pdf';
  if (/crop|video|reel|tiktok|social/.test(text)) return 'creator';
  if (/color|hue|palette|contrast/.test(text)) return 'design';
  if (/time|zone|meeting|clock/.test(text)) return 'productivity';
  if (/rig|outfit|3d|avatar/.test(text)) return '3d-gaming';
  return 'utilities';
}

function cmdSeedFromApps(flags) {
  const webAppsDir = resolveWebAppsDir(flags['web-apps']);
  const ledgerPath = resolveLedgerPath(flags.ledger, webAppsDir);
  const appsDir = path.join(webAppsDir, 'apps');
  if (!fs.existsSync(appsDir)) {
    throw new Error(`Apps directory not found: ${appsDir}`);
  }

  const existing = loadLedger(ledgerPath);
  const toAppend = [];
  const today = todayISO();

  const slugs = fs.readdirSync(appsDir).sort();
  for (const slug of slugs) {
    const seoPath = path.join(appsDir, slug, 'seo-routes.json');
    if (!fs.existsSync(seoPath)) continue;

    const seo = JSON.parse(fs.readFileSync(seoPath, 'utf8'));
    const routes = Array.isArray(seo.routes) ? seo.routes : [];
    const vertical = inferVertical(slug, routes);
    const domain = (seo.siteUrl || `${slug}.com`).replace(/^https?:\/\//, '').replace(/\/$/, '');

    const addKw = (kw, reason) => {
      const norm = normalizeKeyword(kw);
      if (!norm) return;
      const prev = existing.get(norm);
      if (prev && prev.status === 'BUILT') return;
      const row = buildRow({
        kw,
        track: 'B',
        vertical,
        status: 'BUILT',
        aiTrend: 'tailwind',
        aio: null,
        reason,
        slug,
        recheckAfter: null,
        date: today,
      });
      existing.set(norm, row);
      toAppend.push(row);
    };

    // Seed brand slug itself
    addKw(slug, `live app (${domain})`);

    for (const r of routes) {
      if (!r || typeof r.path !== 'string') continue;
      if (r.noindex === true) continue;
      if (r.lang && r.lang !== 'en') continue;

      const cleanPath = r.path.replace(/^\/+|\/+$/g, '');
      if (!cleanPath) {
        // Root route: derive primary keyword from h1 if concise
        if (r.h1 && r.h1.length <= 70) {
          addKw(r.h1, `primary root at ${domain}`);
        }
        continue;
      }

      const segments = cleanPath.split('/');
      if (LOCALE_PREFIXES.has(segments[0])) continue;
      if (LEGAL_OR_META_SLUGS.has(segments[0])) continue;

      const kwFromSlug = segments.join(' ').replace(/-/g, ' ').trim();
      if (kwFromSlug.length >= 3) {
        addKw(kwFromSlug, `spoke route /${cleanPath}/ on ${domain}`);
      }
    }
  }

  appendRows(ledgerPath, toAppend);
  console.log(`✅ Seeded ${toAppend.length} new BUILT keyword rows into ${ledgerPath} (total unique: ${existing.size})`);
}

function cmdFilter(positional, flags) {
  const inputFile = positional[0];
  if (!inputFile) throw new Error('Usage: idea-ledger.mjs filter <candidates.json> [--out=<path>] [--no-in-place]');
  const ledgerPath = resolveLedgerPath(flags.ledger, flags['web-apps']);
  const ledger = loadLedger(ledgerPath);
  const today = todayISO();

  const raw = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  const isWrapped = !Array.isArray(raw) && Array.isArray(raw.candidates);
  const list = isWrapped ? raw.candidates : Array.isArray(raw) ? raw : [];

  const kept = [];
  const skipped = [];
  const seenInBatch = new Set();
  const seenBatchSets = [];

  for (const cand of list) {
    const query = typeof cand === 'string' ? cand : (cand.query || cand.kw || '');
    const norm = normalizeKeyword(query);
    if (!norm) {
      skipped.push({ query, matchStatus: 'EMPTY_QUERY', reason: 'blank keyword' });
      continue;
    }

    const qSet = canonicalTokenSet(query);
    const batchNearDup = seenBatchSets.find((prev) => jaccardSimilarity(qSet, prev.set) >= FUZZY_JACCARD_THRESHOLD);
    if (seenInBatch.has(norm) || batchNearDup) {
      skipped.push({
        query,
        norm,
        matchStatus: 'DUPLICATE_IN_BATCH',
        reason: batchNearDup
          ? `near-duplicate of "${batchNearDup.query}" in same batch`
          : 'duplicate within same scout run',
      });
      continue;
    }

    const hit = ledger.get(norm);
    if (hit && isEntryBlocked(hit, today)) {
      skipped.push({
        query,
        norm,
        matchStatus: hit.status,
        recheckAfter: hit.recheckAfter,
        reason: hit.reason || hit.slug || 'already evaluated',
      });
      continue;
    }

    const fuzzyHit = findFuzzyLedgerMatch(query, ledger, today);
    if (fuzzyHit) {
      skipped.push({
        query,
        norm,
        matchStatus: `NEAR_DUP_${fuzzyHit.entry.status}`,
        recheckAfter: fuzzyHit.entry.recheckAfter,
        reason: `near-duplicate (${Math.round(fuzzyHit.sim * 100)}%) of "${fuzzyHit.entry.kw}"`,
      });
      continue;
    }

    seenInBatch.add(norm);
    seenBatchSets.push({ query, set: qSet });
    kept.push(cand);
  }

  const outPath = flags.out ? path.resolve(flags.out) : (flags['no-in-place'] ? null : path.resolve(inputFile));
  if (outPath) {
    const outData = isWrapped
      ? { ...raw, candidates: kept, ledgerFilteredOut: skipped.length, ledgerCheckedAt: new Date().toISOString() }
      : kept;
    fs.writeFileSync(outPath, JSON.stringify(outData, null, 2) + '\n', 'utf8');
  }

  if (flags.json) {
    console.log(JSON.stringify({ total: list.length, kept: kept.length, skippedCount: skipped.length, skipped }, null, 2));
  } else {
    console.log(`🔎 Ledger filter (${path.basename(ledgerPath)}, ${ledger.size} indexed): ${kept.length} kept, ${skipped.length} skipped out of ${list.length}`);
    for (const s of skipped) {
      console.log(`   - SKIP "${s.query}" → ${s.matchStatus}${s.recheckAfter ? ` (recheck ${s.recheckAfter})` : ' (permanent)'}: ${s.reason}`);
    }
  }
}

function cmdCheck(positional, flags) {
  if (positional.length === 0) throw new Error('Usage: idea-ledger.mjs check <kw1> [kw2 ...]');
  const ledgerPath = resolveLedgerPath(flags.ledger, flags['web-apps']);
  const ledger = loadLedger(ledgerPath);
  const today = todayISO();

  const results = positional.map((kw) => {
    const norm = normalizeKeyword(kw);
    const hit = ledger.get(norm);
    const blocked = isEntryBlocked(hit, today);
    return {
      kw,
      norm,
      blocked,
      status: hit ? hit.status : 'OPEN',
      recheckAfter: hit ? hit.recheckAfter : null,
      reason: hit ? hit.reason : null,
      slug: hit?.slug || null,
    };
  });

  if (flags.json) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      if (r.blocked) {
        console.log(`⛔ BLOCKED  "${r.kw}" [${r.norm}] → ${r.status}${r.recheckAfter ? ` until ${r.recheckAfter}` : ' (permanent)'} — ${r.reason || r.slug || ''}`);
      } else if (r.status !== 'OPEN') {
        console.log(`🔄 RECHECK  "${r.kw}" [${r.norm}] → cooldown expired (${r.status} on ${r.recheckAfter})`);
      } else {
        console.log(`✅ OPEN     "${r.kw}" [${r.norm}]`);
      }
    }
  }
}

function cmdRecord(flags) {
  const ledgerPath = resolveLedgerPath(flags.ledger, flags['web-apps']);
  const row = buildRow({
    kw: flags.kw,
    status: flags.status,
    track: flags.track,
    vertical: flags.vertical,
    aiTrend: flags['ai-trend'] || flags.aiTrend,
    aio: flags.aio,
    reason: flags.reason,
    slug: flags.slug,
    recheckDays: flags['recheck-days'],
  });
  appendRows(ledgerPath, [row]);
  console.log(`📝 Recorded [${row.status}] "${row.kw}" (${row.norm}) → ${ledgerPath}${row.recheckAfter ? ` (recheck after ${row.recheckAfter})` : ' (permanent)'}`);
}

function cmdRecordBatch(positional, flags) {
  const inputFile = positional[0];
  if (!inputFile) throw new Error('Usage: idea-ledger.mjs record-batch <results.json>');
  const ledgerPath = resolveLedgerPath(flags.ledger, flags['web-apps']);
  const parsed = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  const items = Array.isArray(parsed) ? parsed : (parsed.results || parsed.candidates || []);
  const rows = items.map((item) => buildRow(item));
  appendRows(ledgerPath, rows);
  console.log(`📝 Recorded ${rows.length} rows into ${ledgerPath}`);
}

function cmdStats(flags) {
  const ledgerPath = resolveLedgerPath(flags.ledger, flags['web-apps']);
  const ledger = loadLedger(ledgerPath);
  const today = todayISO();

  const byStatus = {};
  const byAiTrend = {};
  const byVertical = {};
  let permanentBlocked = 0;
  let cooldownBlocked = 0;
  let recheckable = 0;

  for (const row of ledger.values()) {
    byStatus[row.status] = (byStatus[row.status] || 0) + 1;
    byAiTrend[row.aiTrend || 'unknown'] = (byAiTrend[row.aiTrend || 'unknown'] || 0) + 1;
    byVertical[row.vertical || 'general'] = (byVertical[row.vertical || 'general'] || 0) + 1;
    if (!row.recheckAfter) permanentBlocked++;
    else if (today < row.recheckAfter) cooldownBlocked++;
    else recheckable++;
  }

  const summary = {
    ledgerPath,
    uniqueKeywords: ledger.size,
    permanentBlocked,
    cooldownBlocked,
    recheckable,
    byStatus,
    byAiTrend,
    byVertical,
  };

  if (flags.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`📊 Studio Idea Ledger: ${ledger.size} unique keywords (${permanentBlocked} permanent, ${cooldownBlocked} on cooldown, ${recheckable} recheckable)`);
    console.log(`   Statuses:  ${Object.entries(byStatus).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`);
    console.log(`   AI Trends: ${Object.entries(byAiTrend).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`);
    console.log(`   Verticals: ${Object.entries(byVertical).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`);
  }
}

function main() {
  const [, , cmd, ...rest] = process.argv;
  const { flags, positional } = parseFlags(rest);
  try {
    switch (cmd) {
      case 'seed-from-apps': cmdSeedFromApps(flags); break;
      case 'filter': cmdFilter(positional, flags); break;
      case 'check': cmdCheck(positional, flags); break;
      case 'record': cmdRecord(flags); break;
      case 'record-batch': cmdRecordBatch(positional, flags); break;
      case 'stats': cmdStats(flags); break;
      default:
        console.error('Usage: node scripts/idea-ledger.mjs <seed-from-apps|filter|check|record|record-batch|stats> [args]');
        process.exit(1);
    }
  } catch (err) {
    console.error(`❌ idea-ledger error: ${err.message}`);
    process.exit(1);
  }
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return path.resolve(process.argv[1]) === __filename;
  }
})();

if (isDirectRun) {
  main();
}
