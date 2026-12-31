#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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
let explicitStage = null;
let onlySlugs = null;
let jsonMode = false;
let sourceOnly = false;
let includeAll = false;

for (const arg of args) {
  if (arg === '--json') {
    jsonMode = true;
  } else if (arg === '--source-only') {
    sourceOnly = true;
  } else if (arg === '--all') {
    includeAll = true;
  } else if (arg.startsWith('--stage=')) {
    explicitStage = arg.slice('--stage='.length).toLowerCase() || 'prod';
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

const stage = explicitStage || 'auto';
const projectsJsonPath = join(__dirname, '..', 'STUDIO_PROJECTS.json');
const projectStatusById = new Map();
if (existsSync(projectsJsonPath)) {
  try {
    const parsed = JSON.parse(readFileSync(projectsJsonPath, 'utf8'));
    for (const p of parsed.projects || []) {
      if (p?.id && p?.status) projectStatusById.set(p.id, p.status);
    }
  } catch {
    // ignore parse errors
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
    if (!statSync(full).isDirectory() || !existsSync(join(full, 'package.json'))) return false;
    if (onlySlugs) return onlySlugs.has(name);
    if (name === 'web-studio-operations') return false;
    if (includeAll || projectStatusById.size === 0) return true;
    const status = projectStatusById.get(name);
    if (explicitStage === 'prod') return status === 'live';
    return status === 'live' || status === 'staging';
  })
  .sort();

if (slugs.length === 0) {
  console.error(`No matching apps found under ${appsRoot}`);
  process.exit(2);
}

const results = [];

for (const slug of slugs) {
  const appDir = join(appsRoot, slug);
  const appStage =
    explicitStage || (projectStatusById.get(slug) === 'staging' ? 'staging' : 'prod');
  const proc = spawnSync(process.execPath, [gateScript, appDir, `--stage=${appStage}`], {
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
