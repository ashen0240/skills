#!/usr/bin/env node
/**
 * submissions-matrix.mjs — Studio-Wide Backlink Ledger, Priority Router & Aggregate Anti-Spam Guard
 *
 * Scans ~/repos/web-apps/apps/<slug>/submissions.json against scripts/data/launch-directories.json (v2)
 * to track:
 *   1. Aggregate studio velocity (24h / 7d / 30d) so we never trigger spam/ban flags as apps scale
 *   2. Per-directory cooldowns & maxPending rolling-queue limits (SaaSHub, TinyLaunch, Uneed, Show HN, PH)
 *   3. Priority-gated eligible queues per app (high | medium | low) + studio-only profiles
 *   4. JSON snapshot export for web-studio-operations dashboard
 *
 * Usage:
 *   node ~/repos/skills/scripts/submissions-matrix.mjs
 *   node ~/repos/skills/scripts/submissions-matrix.mjs --for-app=splithue [--priority=high|medium|low]
 *   node ~/repos/skills/scripts/submissions-matrix.mjs --json
 *   node ~/repos/skills/scripts/submissions-matrix.mjs --write-json=~/repos/web-apps/apps/web-studio-operations/public/submissions-matrix.json
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REGISTRY_PATH = join(__dirname, 'data', 'launch-directories.json');
const DEFAULT_APPS_DIR = join(homedir(), 'repos', 'web-apps', 'apps');
const AUTO_INDEX_IDS = new Set(['indexnow', 'wayback', 'bing-url-batch', 'brand-github-hub']);
const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };
const SKIP_APPS = new Set(['web-studio-operations']);

const args = process.argv.slice(2);
const appsDirArg = (args.find((a) => a.startsWith('--apps-dir=')) || '').slice('--apps-dir='.length);
const appsDir = resolve(appsDirArg ? appsDirArg.replace(/^~/, homedir()) : DEFAULT_APPS_DIR);
const forApp = (args.find((a) => a.startsWith('--for-app=')) || '').slice('--for-app='.length).trim().toLowerCase();
const priorityOverride = (args.find((a) => a.startsWith('--priority=')) || '').slice('--priority='.length).trim().toLowerCase();
const asJson = args.includes('--json');
const writeJsonArg = (args.find((a) => a.startsWith('--write-json=')) || '').slice('--write-json='.length);
const includeInactive = args.includes('--include-inactive');

const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
const spamGuard = registry.spamGuard || {
  maxStudioSubmissionsPerDay: 15,
  maxStudioSubmissionsPerWeek: 45,
  maxHumanCommunityPostsPer14Days: 1,
};

const nowMs = Date.now();
const DAY_MS = 86_400_000;

function loadApps() {
  if (!existsSync(appsDir)) return [];
  const dirs = readdirSync(appsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !SKIP_APPS.has(d.name))
    .map((d) => d.name)
    .sort();

  const apps = [];
  for (const slug of dirs) {
    const dir = join(appsDir, slug);
    const subPath = join(dir, 'submissions.json');
    const seoPath = join(dir, 'seo-routes.json');
    if (!existsSync(subPath) && !existsSync(seoPath)) continue;

    const sub = existsSync(subPath) ? JSON.parse(readFileSync(subPath, 'utf8')) : { entries: {} };
    const seo = existsSync(seoPath) ? JSON.parse(readFileSync(seoPath, 'utf8')) : {};
    const siteUrl = String(sub.siteUrl || seo.siteUrl || '').replace(/\/+$/, '');
    const domain = sub.domain || (siteUrl ? new URL(siteUrl).host.replace(/^www\./i, '').toLowerCase() : slug);
    const priority = (sub.priority || seo.priority || 'medium').toLowerCase();
    const isStudioHub = Boolean(sub.isStudioHub || slug === 'crispwebtools');

    apps.push({
      slug,
      brandName: sub.brandName || seo.brandName || slug,
      domain,
      siteUrl,
      priority: PRIORITY_RANK[priority] ? priority : 'medium',
      isStudioHub,
      nicheTags: Array.isArray(sub.nicheTags) ? sub.nicheTags : Array.isArray(seo.nicheTags) ? seo.nicheTags : [],
      entries: sub.entries || {},
      updatedAt: sub.updatedAt || null,
    });
  }
  return apps;
}

const apps = loadApps();
const dirById = new Map(registry.directories.map((d) => [d.id, d]));

// Compute aggregate studio velocity & per-directory cooldowns
let sub24h = 0;
let sub7d = 0;
let sub30d = 0;
let humanCommunity14d = 0;

const dirStats = new Map();
for (const d of registry.directories) {
  dirStats.set(d.id, {
    submittedApps: [],
    draftApps: [],
    blockedApps: [],
    recentPendingCount: 0,
    lastSubmittedMs: 0,
    lastSubmittedApp: null,
  });
}

const nicheEntries = [];

for (const app of apps) {
  for (const [id, entry] of Object.entries(app.entries)) {
    const ts = entry?.updatedAt ? Date.parse(entry.updatedAt) : 0;
    const ageDays = ts > 0 ? (nowMs - ts) / DAY_MS : Infinity;
    const status = entry?.status || 'unknown';
    const regDir = dirById.get(id);

    if (status === 'submitted' && !AUTO_INDEX_IDS.has(id) && ts > 0) {
      if (ageDays <= 1) sub24h++;
      if (ageDays <= 7) sub7d++;
      if (ageDays <= 30) sub30d++;
      if (regDir?.humanCommunity && ageDays <= 14) humanCommunity14d++;
    }

    if (regDir) {
      const st = dirStats.get(id);
      if (status === 'submitted') {
        st.submittedApps.push(app.slug);
        if (ts > st.lastSubmittedMs) {
          st.lastSubmittedMs = ts;
          st.lastSubmittedApp = app.slug;
        }
        // Treat submissions within last 14 days (unless explicitly approved) as pending for rolling-queue limits
        if (!entry.approvedAt && ageDays <= 14) {
          st.recentPendingCount++;
        }
      } else if (status === 'draft') {
        st.draftApps.push(app.slug);
      } else if (status === 'blocked') {
        st.blockedApps.push(app.slug);
      }
    } else if (!AUTO_INDEX_IDS.has(id)) {
      nicheEntries.push({ app: app.slug, id, status, url: entry.url || '', detail: entry.detail || '', updatedAt: entry.updatedAt || null });
    }
  }
}

function evaluateDirectory(d) {
  const st = dirStats.get(d.id);
  const daysSinceLast = st.lastSubmittedMs > 0 ? (nowMs - st.lastSubmittedMs) / DAY_MS : Infinity;
  const cooldownDays = Number(d.cooldownDays || 0);
  const cooldownRemaining = cooldownDays > 0 && daysSinceLast < cooldownDays ? Math.ceil(cooldownDays - daysSinceLast) : 0;
  const pendingBlocked = d.maxPending != null && st.recentPendingCount >= d.maxPending;
  const humanBlocked = Boolean(d.humanCommunity) && humanCommunity14d >= spamGuard.maxHumanCommunityPostsPer14Days;

  let gate = 'READY';
  let reason = '';
  if (d.status !== 'active') {
    gate = 'INACTIVE';
    reason = d.status;
  } else if (pendingBlocked) {
    gate = 'QUEUE_FULL';
    reason = `${st.recentPendingCount}/${d.maxPending} pending`;
  } else if (humanBlocked) {
    gate = 'COMMUNITY_COOLDOWN';
    reason = `${humanCommunity14d}/${spamGuard.maxHumanCommunityPostsPer14Days} community post in 14d`;
  } else if (cooldownRemaining > 0) {
    gate = 'COOLDOWN';
    reason = `wait ${cooldownRemaining}d (last: ${st.lastSubmittedApp})`;
  }

  return {
    id: d.id,
    name: d.name,
    tier: d.tier,
    dr: d.dr,
    follow: d.follow,
    status: d.status || 'active',
    minAppPriority: d.minAppPriority || 'medium',
    studioOnly: Boolean(d.studioOnly),
    humanCommunity: Boolean(d.humanCommunity),
    nicheTags: d.nicheTags || [],
    cooldownDays,
    maxPending: d.maxPending ?? null,
    gate,
    reason,
    submittedApps: st.submittedApps,
    draftApps: st.draftApps,
    blockedApps: st.blockedApps,
    lastSubmittedAt: st.lastSubmittedMs > 0 ? new Date(st.lastSubmittedMs).toISOString() : null,
    submitUrl: d.submitUrl,
  };
}

const evaluatedDirs = registry.directories.map(evaluateDirectory);
const velocityBlocked =
  sub24h >= spamGuard.maxStudioSubmissionsPerDay || sub7d >= spamGuard.maxStudioSubmissionsPerWeek;

const snapshot = {
  generatedAt: new Date().toISOString(),
  aggregateVelocity: {
    last24h: sub24h,
    maxPerDay: spamGuard.maxStudioSubmissionsPerDay,
    last7d: sub7d,
    maxPerWeek: spamGuard.maxStudioSubmissionsPerWeek,
    last30d: sub30d,
    humanCommunityLast14d: humanCommunity14d,
    maxHumanCommunityPer14d: spamGuard.maxHumanCommunityPostsPer14Days,
    status: velocityBlocked ? 'THROTTLED' : 'OK',
  },
  apps: apps.map((a) => ({
    slug: a.slug,
    brandName: a.brandName,
    domain: a.domain,
    siteUrl: a.siteUrl,
    priority: a.priority,
    isStudioHub: a.isStudioHub,
    submittedCount: Object.values(a.entries).filter((e) => e?.status === 'submitted').length,
    entries: a.entries,
  })),
  directories: evaluatedDirs,
  nicheSubmissions: nicheEntries,
};

if (writeJsonArg) {
  const outPath = resolve(writeJsonArg.replace(/^~/, homedir()));
  writeFileSync(outPath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`[submissions-matrix] Wrote snapshot to ${outPath}`);
}

if (asJson) {
  console.log(JSON.stringify(snapshot, null, 2));
  process.exit(0);
}

// Mode 1: App-specific priority + anti-spam queue
if (forApp) {
  const app = apps.find((a) => a.slug === forApp);
  if (!app) {
    console.error(`[submissions-matrix] App "${forApp}" not found under ${appsDir}`);
    process.exit(1);
  }
  const effPriority = PRIORITY_RANK[priorityOverride] ? priorityOverride : app.priority;
  const appRank = PRIORITY_RANK[effPriority];

  console.log(`\n=== Eligible Queue :: ${app.brandName} (${app.domain}) [priority=${effPriority.toUpperCase()}] ===`);
  console.log(
    `  Studio Velocity: ${sub24h}/${spamGuard.maxStudioSubmissionsPerDay} (24h) | ${sub7d}/${spamGuard.maxStudioSubmissionsPerWeek} (7d) | Human community 14d: ${humanCommunity14d}/${spamGuard.maxHumanCommunityPostsPer14Days} -> ${snapshot.aggregateVelocity.status}`,
  );

  const ready = [];
  const held = [];
  const done = [];

  for (const d of evaluatedDirs) {
    if (d.status !== 'active') continue;
    if (d.studioOnly && !app.isStudioHub) continue;
    const entry = app.entries[d.id];
    if (entry?.status === 'submitted') {
      done.push(d);
      continue;
    }
    const reqRank = PRIORITY_RANK[d.minAppPriority] || 2;
    if (appRank < reqRank) {
      held.push({ ...d, holdReason: `requires ${d.minAppPriority} priority` });
      continue;
    }
    if (d.gate !== 'READY') {
      held.push({ ...d, holdReason: `${d.gate}: ${d.reason}` });
      continue;
    }
    ready.push(d);
  }

  console.log(`\n  ALREADY SUBMITTED (${done.length}): ${done.map((d) => d.id).join(', ') || '(none)'}`);
  console.log(`\n  READY NOW (${ready.length}):`);
  for (const d of ready) {
    const tag = d.nicheTags.length ? ` [niche:${d.nicheTags.join(',')}]` : '';
    console.log(`    [DR ${String(d.dr).padStart(2)} · ${d.follow.padEnd(8)} · min:${d.minAppPriority.padEnd(6)}] ${d.id.padEnd(20)} -> ${d.submitUrl}${tag}`);
  }
  console.log(`\n  HELD BY PRIORITY OR ANTI-SPAM COOLDOWN (${held.length}):`);
  for (const d of held) {
    console.log(`    [${d.id.padEnd(20)}] ${d.holdReason}`);
  }
  process.exit(0);
}

// Mode 2: Full Studio Matrix
console.log('\n=== CrispWebTools Studio — Submissions Matrix & Anti-Spam Guard ===');
console.log(
  `  Aggregate Velocity: ${sub24h}/${spamGuard.maxStudioSubmissionsPerDay} (24h) | ${sub7d}/${spamGuard.maxStudioSubmissionsPerWeek} (7d) | ${sub30d} (30d) | Human community 14d: ${humanCommunity14d}/${spamGuard.maxHumanCommunityPostsPer14Days} [${snapshot.aggregateVelocity.status}]`,
);
console.log(
  `  Apps (${apps.length}): ${apps.map((a) => `${a.slug}(${a.priority[0].toUpperCase()})`).join(', ')}\n`,
);

const shownDirs = evaluatedDirs.filter((d) => includeInactive || d.status === 'active');
const header = `${'Directory'.padEnd(20)} ${'DR'.padStart(2)} ${'Link'.padEnd(8)} ${'MinP'.padEnd(6)} ${'Gate'.padEnd(18)} ${apps.map((a) => a.slug.slice(0, 7).padEnd(8)).join(' ')}`;
console.log(header);
console.log('-'.repeat(header.length));

for (const d of shownDirs) {
  const cells = apps.map((a) => {
    if (d.studioOnly && !a.isStudioHub) return '·'.padEnd(8);
    const st = a.entries[d.id]?.status;
    if (st === 'submitted') return 'DONE'.padEnd(8);
    if (st === 'draft') return 'DRAFT'.padEnd(8);
    if (st === 'blocked') return 'BLOCK'.padEnd(8);
    const eligible = (PRIORITY_RANK[a.priority] || 2) >= (PRIORITY_RANK[d.minAppPriority] || 2);
    return (eligible ? 'todo' : '-').padEnd(8);
  });
  const gateStr = d.gate === 'READY' ? 'READY' : `${d.gate}`;
  console.log(
    `${d.id.padEnd(20)} ${String(d.dr).padStart(2)} ${d.follow.padEnd(8)} ${d.minAppPriority.padEnd(6)} ${gateStr.padEnd(18)} ${cells.join(' ')}`,
  );
}

if (nicheEntries.length > 0) {
  console.log('\n  Niche / Awesome-List Submissions:');
  for (const n of nicheEntries) {
    console.log(`    - [${n.app}] ${n.id} (${n.status}) -> ${n.url}`);
  }
}
