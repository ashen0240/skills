#!/usr/bin/env node
/**
 * run-reels-loop.mjs — Unified Cloud-Agent & Cron Runner for the ReelFactory Closed-Loop System.
 *
 * Designed so ANY remote cloud agent or GitHub Actions workflow can run the entire
 * Publish -> Track -> Sync Explore+Exploit -> Digest loop with a single command:
 *
 *   node scripts/run-reels-loop.mjs --mode=publish-due [--dry-run]
 *   node scripts/run-reels-loop.mjs --mode=daily-track [--dry-run]
 *   node scripts/run-reels-loop.mjs --mode=weekly-refresh [--dry-run]
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillsRepo = resolve(__dirname, '..');
const reelsRoot = resolve(skillsRepo, 'reels-factory');

const publishIgScript = resolve(skillsRepo, 'skills/viral-remotion-reels/scripts/publish-ig-reel.mjs');
const ledgerScript = resolve(skillsRepo, 'skills/viral-remotion-reels/scripts/reel_ledger.py');
const digestScript = resolve(skillsRepo, 'skills/viral-remotion-reels/scripts/generate_learn_digest.py');
const analyzeScript = resolve(skillsRepo, 'skills/ig-reels-scout/scripts/analyze_accounts.py');
const accountsCfgPath = resolve(skillsRepo, 'config/reels-accounts.json');

function loadEnv() {
  for (const p of [resolve(reelsRoot, '.env'), resolve(skillsRepo, '.env')]) {
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#') || !t.includes('=')) continue;
      const eq = t.indexOf('=');
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

function runStep(label, cmd, args, allowFailure = false) {
  const res = spawnSync(cmd, args, { cwd: skillsRepo, encoding: 'utf8', env: process.env });
  const ok = res.status === 0;
  if (!ok && !allowFailure) {
    throw new Error(`[${label}] failed (exit ${res.status}): ${(res.stderr || res.stdout || '').trim()}`);
  }
  return {
    step: label,
    ok,
    exitCode: res.status,
    stdoutTail: (res.stdout || '').trim().split('\n').slice(-6).join('\n'),
    stderrTail: (res.stderr || '').trim().split('\n').slice(-4).join('\n'),
  };
}

function parseArgs(argv) {
  let mode = 'daily-track';
  let dryRun = false;
  for (const a of argv.slice(2)) {
    if (a.startsWith('--mode=')) mode = a.slice('--mode='.length);
    else if (a === '--dry-run') dryRun = true;
  }
  return { mode, dryRun };
}

function hasAnyIgCredentials() {
  if (process.env.IG_USER_ID && process.env.IG_ACCESS_TOKEN) return true;
  if (!existsSync(accountsCfgPath)) return false;
  try {
    const cfg = JSON.parse(readFileSync(accountsCfgPath, 'utf8'));
    for (const acct of Object.values(cfg.accounts || {})) {
      if (process.env[acct.igUserIdEnv] && process.env[acct.igAccessTokenEnv]) return true;
    }
  } catch {
    return false;
  }
  return false;
}

function main() {
  loadEnv();
  const { mode, dryRun } = parseArgs(process.argv);
  const steps = [];

  if (mode === 'publish-due') {
    const args = [publishIgScript, '--run-due'];
    if (dryRun) args.push('--dry-run');
    steps.push(runStep('publish-due', 'node', args));
  } else if (mode === 'daily-track' || mode === 'weekly-refresh') {
    // 1. Pull own-account IG insights + comments if credentials are configured
    if (!dryRun && hasAnyIgCredentials()) {
      steps.push(
        runStep(
          'analyze-own-ig',
          'python3',
          [analyzeScript, 'own', '--limit', '25', '--out', resolve(reelsRoot, 'out/own-account-learn.json')],
          true,
        ),
      );
    } else {
      steps.push({
        step: 'analyze-own-ig',
        ok: true,
        skipped: true,
        reason: dryRun ? 'dry-run' : 'No IG_USER_ID / IG_ACCESS_TOKEN configured yet',
      });
    }

    // 2. Sync unified Explore + Exploit loop (active-benchmarks.json <-> reel-ledger.json -> next-batch-recommendations.json)
    steps.push(runStep('sync-learning-loop', 'python3', [ledgerScript, 'sync-loop']));

    // 3. Regenerate weekly-learn-report.md
    steps.push(runStep('generate-learn-digest', 'python3', [digestScript]));

    // 4. Weekly token refresh check
    if (mode === 'weekly-refresh') {
      const refArgs = [publishIgScript, '--refresh-tokens'];
      if (dryRun) refArgs.push('--dry-run');
      steps.push(runStep('refresh-meta-tokens', 'node', refArgs, true));
    }
  } else {
    console.error(`Unknown --mode=${mode}. Expected: publish-due | daily-track | weekly-refresh`);
    process.exit(1);
  }

  console.log(JSON.stringify({ ranAt: new Date().toISOString(), mode, dryRun, steps }, null, 2));
}

main();
