#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Studio Fleet PR Queue & Bulk Fan-Out Helper (`ashen0240/web-apps`).
 *
 * Commands:
 *   status
 *     Inspect all open PRs in ashen0240/web-apps grouped by apps/<slug>/,
 *     highlighting competing PRs (2+ PRs touching the same app), CI status, and merge state.
 *
 *   split --topic <slug> [--title "..."] [--body "..."] [--dry-run] [--repo-dir <path>]
 *     Split uncommitted changes across multiple apps/<slug>/ directories into
 *     1 isolated branch + GitHub PR per app (`chore/fleet-<topic>-<app>`),
 *     using temporary git worktrees so the working directory stays intact.
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = resolve(__dirname, '..');
const DEFAULT_REPO = 'ashen0240/web-apps';

function resolveWebAppsDir(explicitDir) {
  if (explicitDir) return resolve(explicitDir);
  const sibling = resolve(SKILLS_ROOT, '..', 'web-apps');
  if (existsSync(join(sibling, '.git'))) return sibling;
  const fallback = '/home/antigravity/ashen0240/web-apps';
  if (existsSync(join(fallback, '.git'))) return fallback;
  throw new Error('Could not locate ashen0240/web-apps repository. Pass --repo-dir <path>.');
}

function run(cmd, args, cwd = process.cwd()) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok.startsWith('--')) {
      const eq = tok.indexOf('=');
      if (eq !== -1) {
        opts[tok.slice(2, eq)] = tok.slice(eq + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        opts[tok.slice(2)] = argv[++i];
      } else {
        opts[tok.slice(2)] = true;
      }
    } else {
      opts._.push(tok);
    }
  }
  return opts;
}

function summarizeChecks(rollup = []) {
  if (!Array.isArray(rollup) || rollup.length === 0) return 'NONE';
  let failed = 0;
  let pending = 0;
  for (const c of rollup) {
    const status = (c.status || c.state || '').toUpperCase();
    const conclusion = (c.conclusion || '').toUpperCase();
    if (['FAILURE', 'ERROR', 'TIMED_OUT', 'CANCELLED', 'ACTION_REQUIRED'].includes(conclusion) || status === 'FAILURE' || status === 'ERROR') {
      failed++;
    } else if (['QUEUED', 'IN_PROGRESS', 'PENDING', 'EXPECTED'].includes(status) || (!conclusion && status !== 'COMPLETED')) {
      pending++;
    }
  }
  if (failed > 0) return `FAIL(${failed})`;
  if (pending > 0) return `PENDING(${pending})`;
  return 'PASS';
}

function cmdStatus(opts) {
  const repo = typeof opts.repo === 'string' ? opts.repo : DEFAULT_REPO;
  const baseFields = 'number,title,headRefName,mergeable,mergeStateStatus,files,url';
  let raw = '[]';
  let hasChecks = true;
  try {
    raw = run('gh', [
      'pr', 'list',
      '-R', repo,
      '--state', 'open',
      '--limit', '100',
      '--json', `${baseFields},statusCheckRollup`,
    ]);
  } catch {
    hasChecks = false;
    raw = run('gh', [
      'pr', 'list',
      '-R', repo,
      '--state', 'open',
      '--limit', '100',
      '--json', baseFields,
    ]);
  }
  const prs = JSON.parse(raw || '[]');
  if (prs.length === 0) {
    console.log(`[fleet-pr] No open PRs in ${repo}. Queue is clear.`);
    return;
  }

  const byApp = new Map();
  for (const pr of prs) {
    const touched = new Set();
    for (const f of pr.files || []) {
      const m = /^apps\/([^/]+)\//.exec(f.path || '');
      touched.add(m ? m[1] : '_root');
    }
    if (touched.size === 0) touched.add('_empty');
    for (const app of touched) {
      if (!byApp.has(app)) byApp.set(app, []);
      byApp.get(app).push(pr);
    }
  }

  console.log(`[fleet-pr] Open PR Queue for ${repo} (${prs.length} PR${prs.length === 1 ? '' : 's'}):\n`);
  const sortedApps = [...byApp.keys()].sort();
  let competingCount = 0;
  for (const app of sortedApps) {
    const list = byApp.get(app);
    const competing = list.length > 1;
    if (competing) competingCount++;
    const tag = competing ? ' [COMPETING — merge & rebase serially]' : '';
    console.log(`• ${app} (${list.length})${tag}`);
    for (const pr of list) {
      const ci = hasChecks ? summarizeChecks(pr.statusCheckRollup) : 'N/A';
      const mergeState = pr.mergeStateStatus || pr.mergeable || 'UNKNOWN';
      console.log(`    #${pr.number}  CI:${ci}  MERGE:${mergeState}  branch:${pr.headRefName}`);
      console.log(`       ${pr.title}`);
      console.log(`       ${pr.url}`);
    }
  }
  if (competingCount > 0) {
    console.log(`\n⚠️  ${competingCount} app(s) have competing open PRs. Merge one first, then rebase & re-verify the rest.`);
  }
}

function cmdSplit(opts) {
  const topicRaw = typeof opts.topic === 'string' ? opts.topic : '';
  const topic = topicRaw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!topic) {
    console.error('Usage: node fleet-pr.mjs split --topic <slug> [--title "..."] [--body "..."] [--dry-run]');
    process.exit(1);
  }
  const dryRun = Boolean(opts['dry-run']);
  const webAppsDir = resolveWebAppsDir(typeof opts['repo-dir'] === 'string' ? opts['repo-dir'] : undefined);
  const title = typeof opts.title === 'string' ? opts.title : `Fleet update: ${topic}`;
  const body = typeof opts.body === 'string'
    ? opts.body
    : `Automated per-app fleet PR for \`${topic}\`.\n\nSplit per app so non-competing apps merge and deploy independently via \`deploy-pages.yml\`.`;

  const porcelain = run('git', ['status', '--porcelain', '-uall'], webAppsDir);
  if (!porcelain) {
    console.error('[fleet-pr] No uncommitted changes found in web-apps.');
    process.exit(1);
  }

  const perApp = new Map();
  const rootFiles = [];
  for (const line of porcelain.split('\n').filter(Boolean)) {
    const status = line.slice(0, 2);
    let filePath = line.slice(3).trim();
    if (filePath.includes(' -> ')) {
      filePath = filePath.split(' -> ').pop().trim();
    }
    const m = /^apps\/([^/]+)\//.exec(filePath);
    if (!m) {
      rootFiles.push({ status, filePath });
      continue;
    }
    const app = m[1];
    if (!perApp.has(app)) perApp.set(app, []);
    perApp.get(app).push({ status, filePath });
  }

  if (perApp.size === 0) {
    console.error('[fleet-pr] No changes under apps/<slug>/ found.');
    process.exit(1);
  }

  if (rootFiles.length > 0) {
    console.log(`[fleet-pr] Note: ${rootFiles.length} non-app root file(s) will be left untouched in your working tree.`);
  }

  console.log(`[fleet-pr] Preparing ${perApp.size} isolated per-app PR(s) for topic "${topic}"${dryRun ? ' (DRY RUN)' : ''}:`);
  for (const [app, entries] of [...perApp.entries()].sort()) {
    console.log(`  - apps/${app}/ (${entries.length} file(s)) -> branch chore/fleet-${topic}-${app}`);
  }
  if (dryRun) return;

  run('git', ['fetch', 'origin', 'main'], webAppsDir);

  const created = [];
  for (const [app, entries] of [...perApp.entries()].sort()) {
    const branch = `chore/fleet-${topic}-${app}`;
    const wtDir = mkdtempSync(join(tmpdir(), `fleet-pr-${app}-`));
    try {
      run('git', ['worktree', 'add', '-B', branch, wtDir, 'origin/main'], webAppsDir);
      for (const { status, filePath } of entries) {
        const src = join(webAppsDir, filePath);
        const dst = join(wtDir, filePath);
        if (status.includes('D') || !existsSync(src)) {
          rmSync(dst, { force: true });
        } else {
          mkdirSync(dirname(dst), { recursive: true });
          copyFileSync(src, dst);
        }
      }
      run('git', ['add', '-A', `apps/${app}`], wtDir);
      const staged = run('git', ['diff', '--cached', '--name-only'], wtDir);
      if (!staged) {
        console.log(`  [SKIP] ${app}: no diff against origin/main`);
        continue;
      }
      run('git', ['commit', '-m', `chore(${app}): ${title}`], wtDir);
      run('git', ['push', '-u', 'origin', branch, '--force-with-lease'], wtDir);
      const prUrl = run('gh', [
        'pr', 'create',
        '-R', DEFAULT_REPO,
        '--base', 'main',
        '--head', branch,
        '--title', `chore(${app}): ${title}`,
        '--body', body,
      ], wtDir);
      console.log(`  [OPENED] ${app} -> ${prUrl}`);
      created.push({ app, branch, prUrl });
    } finally {
      try {
        run('git', ['worktree', 'remove', '--force', wtDir], webAppsDir);
      } catch {
        rmSync(wtDir, { recursive: true, force: true });
      }
    }
  }

  console.log(`\n[fleet-pr] Done. Opened ${created.length} isolated per-app PR(s).`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const cmd = opts._[0];
  if (cmd === 'status') return cmdStatus(opts);
  if (cmd === 'split') return cmdSplit(opts);
  console.log('Usage:\n  node fleet-pr.mjs status\n  node fleet-pr.mjs split --topic <slug> [--title "..."] [--dry-run]');
  process.exit(1);
}

main();
