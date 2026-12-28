#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Fleet Audit — Runs `verify-repo-gates.mjs` across all apps in `ashen0240/web-apps/apps/*`
 * and reports only the drift (which apps pass, and exact failing checks per failing app).
 *
 * Usage:
 *   node ~/repos/skills/scripts/fleet-audit.mjs [webAppsDir] [--stage=core|ui|prod] [--only=slug1,slug2] [--source-only] [--json]
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const gateScript = join(__dirname, 'verify-repo-gates.mjs');

const args = process.argv.slice(2);
let dirArg = null;
let stage = 'prod';
let onlySlugs = null;
let jsonMode = false;
let sourceOnly = false;

for (const arg of args) {
  if (arg === '--json') {
    jsonMode = true;
  } else if (arg === '--source-only') {
    sourceOnly = true;
  } else if (arg.startsWith('--stage=')) {
    stage = arg.slice('--stage='.length).toLowerCase() || 'prod';
  } else if (arg.startsWith('--only=')) {
    onlySlugs = new Set(
      arg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
  } else if (!arg.startsWith('-')) {
    dirArg = arg;
  }
}

function resolveWebAppsDir(explicitDir) {
  if (explicitDir) {
    const abs = resolve(process.cwd(), explicitDir);
    if (existsSync(join(abs, 'apps'))) return abs;
    if (existsSync(abs) && abs.endsWith('/apps')) return dirname(abs);
    throw new Error(`Could not find an apps/ directory under ${abs}`);
  }

  const candidates = [
    process.cwd(),
    join(homedir(), 'repos', 'web-apps'),
    join(homedir(), 'ashen0240', 'web-apps'),
  ];
  for (const candidate of candidates) {
    if (existsSync(join(candidate, 'apps'))) return candidate;
  }
  throw new Error(
    `Could not locate web-apps repo. Pass its path explicitly: node fleet-audit.mjs /path/to/web-apps`,
  );
}

const webAppsDir = resolveWebAppsDir(dirArg);
const appsRoot = join(webAppsDir, 'apps');

const slugs = readdirSync(appsRoot)
  .filter((name) => {
    const full = join(appsRoot, name);
    return statSync(full).isDirectory() && existsSync(join(full, 'package.json'));
  })
  .filter((name) => !onlySlugs || onlySlugs.has(name))
  .sort();

if (slugs.length === 0) {
  console.error(`No matching apps found under ${appsRoot}`);
  process.exit(2);
}

const results = [];

for (const slug of slugs) {
  const appDir = join(appsRoot, slug);
  const proc = spawnSync(process.execPath, [gateScript, appDir, `--stage=${stage}`], {
    encoding: 'utf8',
  });

  const combined = `${proc.stdout || ''}\n${proc.stderr || ''}`;
  const lines = combined.split(/\r?\n/);
  const passedChecks = lines.filter((l) => l.trim().startsWith('✓ ')).length;
  const rawFailures = lines
    .map((l) => l.trim())
    .filter((l) => l.startsWith('✕ '))
    .map((l) => l.slice(2).trim());

  const failures = sourceOnly
    ? rawFailures.filter((f) => !f.startsWith('Missing dist/ directory'))
    : rawFailures;

  const passed = failures.length === 0 && (proc.status === 0 || (sourceOnly && rawFailures.length > 0));
  if (!passed && failures.length === 0) {
    failures.push(`verify-repo-gates exited with status ${proc.status}: ${(proc.stderr || proc.stdout || '').trim()}`);
  }

  results.push({
    slug,
    appDir,
    passed,
    passedChecks,
    failures,
  });
}

const failingApps = results.filter((r) => !r.passed);

if (jsonMode) {
  console.log(
    JSON.stringify(
      {
        webAppsDir,
        stage,
        totalApps: results.length,
        passedApps: results.length - failingApps.length,
        failingApps: failingApps.length,
        results,
      },
      null,
      2,
    ),
  );
  process.exit(failingApps.length > 0 ? 1 : 0);
}

console.log(`\n=== Fleet Audit (${stage.toUpperCase()}) · ${webAppsDir} ===`);
for (const r of results) {
  if (r.passed) {
    console.log(`  ✓ ${r.slug.padEnd(14)} PASS (${r.passedChecks} checks)`);
  } else {
    console.log(`  ✕ ${r.slug.padEnd(14)} FAIL (${r.failures.length} failing, ${r.passedChecks} passing)`);
    for (const f of r.failures) {
      console.log(`      - ${f}`);
    }
  }
}

console.log(
  `\nSummary: ${results.length - failingApps.length}/${results.length} apps passed${
    failingApps.length > 0 ? ` · Needs patch: ${failingApps.map((r) => r.slug).join(', ')}` : ' · Fleet in sync!'
  }\n`,
);

process.exit(failingApps.length > 0 ? 1 : 0);
