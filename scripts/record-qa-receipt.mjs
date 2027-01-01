#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Mechanical Dual-Critic & Pre-Deploy QA Receipt Recorder & Verifier (`v7.22`).
 *
 * Promotes the studio's Dual-Critic & Pre-Deploy QA rule from prose to a Tier-1
 * deterministic exit-code gate:
 *   - Computes a deterministic SHA-256 fingerprint of all source/public/SEO files
 *     in `appDir` (excluding `dist/`, `node_modules/`, `.studio/`, `.git/`).
 *   - Any edit to app source files immediately invalidates `.studio/qa-receipt.json`.
 *   - Enforces:
 *       * Two distinct critic subagent IDs (`criticA.subagentId !== criticB.subagentId`)
 *       * `criticA.score >= 85` and `criticA.agentUsabilityPass === true`
 *       * `criticB.score >= 85`, `criticB.obviouslyAiUi === false`, `criticB.matchesBenchmarkQuality === true`
 *       * Non-empty `browserQa.subagentId`
 *
 * CLI Usage:
 *   node ~/repos/skills/scripts/record-qa-receipt.mjs <appDir> \
 *     --critic-a-id <id> --critic-a-score <0-100> --agent-pass <true|false> \
 *     --critic-b-id <id> --critic-b-score <0-100> --obviously-ai <true|false> --benchmark <true|false> \
 *     --browser-id <id> [--renderer-2d <true|false>]
 */

const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', '.studio', '.vite', 'coverage']);
const IGNORE_FILES = new Set(['.DS_Store']);

function collectFiles(rootDir, currentDir = rootDir, acc = []) {
  if (!existsSync(currentDir)) return acc;
  const entries = readdirSync(currentDir).sort();
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry) || IGNORE_FILES.has(entry)) continue;
    const full = join(currentDir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectFiles(rootDir, full, acc);
    } else if (st.isFile()) {
      acc.push(full);
    }
  }
  return acc;
}

export function computeAppSourceFingerprint(appDir) {
  const absDir = resolve(appDir);
  const hash = createHash('sha256');
  const files = collectFiles(absDir);
  for (const file of files) {
    const rel = relative(absDir, file).replace(/\\/g, '/');
    hash.update(rel);
    hash.update('\0');
    hash.update(readFileSync(file));
    hash.update('\0');
  }
  return hash.digest('hex');
}

export function verifyQaReceipt(appDir) {
  const absDir = resolve(appDir);
  const receiptPath = join(absDir, '.studio', 'qa-receipt.json');
  if (!existsSync(receiptPath)) {
    return {
      ok: false,
      reason: `Missing ${receiptPath}. Run isolated Browser QA + Blind Dual-Critic (Critic A & Critic B) and record the receipt via scripts/record-qa-receipt.mjs.`,
    };
  }

  let receipt;
  try {
    receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
  } catch (err) {
    return { ok: false, reason: `Malformed ${receiptPath}: ${err?.message || err}` };
  }

  const currentFingerprint = computeAppSourceFingerprint(absDir);
  if (receipt.sourceFingerprint !== currentFingerprint) {
    return {
      ok: false,
      reason: `Stale QA receipt in ${receiptPath}: source files changed after QA was recorded (${String(receipt.sourceFingerprint || '').slice(0, 10)} != ${currentFingerprint.slice(0, 10)}). Re-run Pre-Deploy QA & Dual-Critic on the current build.`,
    };
  }

  const a = receipt.criticA || {};
  const b = receipt.criticB || {};
  const br = receipt.browserQa || {};

  if (!a.subagentId || !b.subagentId || !br.subagentId) {
    return { ok: false, reason: 'QA receipt missing required subagent IDs (criticA, criticB, browserQa).' };
  }
  if (String(a.subagentId).trim() === String(b.subagentId).trim()) {
    return { ok: false, reason: 'QA receipt invalid: Critic A and Critic B must be two distinct isolated subagents.' };
  }
  if (typeof a.score !== 'number' || a.score < 85) {
    return { ok: false, reason: `Critic A score ${a.score} < 85 threshold.` };
  }
  if (a.agentUsabilityPass !== true) {
    return { ok: false, reason: 'Critic A AGENT_USABILITY_PASS is not true.' };
  }
  if (typeof b.score !== 'number' || b.score < 85) {
    return { ok: false, reason: `Critic B score ${b.score} < 85 threshold.` };
  }
  if (b.obviouslyAiUi !== false) {
    return { ok: false, reason: 'Critic B veto: OBVIOUSLY_AI_UI must be false.' };
  }
  if (b.matchesBenchmarkQuality !== true) {
    return { ok: false, reason: 'Critic B veto: MATCHES_BENCHMARK_QUALITY must be true.' };
  }

  return { ok: true, receipt };
}

function parseBool(val) {
  return String(val).toLowerCase() === 'true' || String(val).toLowerCase() === 'yes';
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const appArg = args[0];
  if (!appArg || appArg.startsWith('--')) {
    console.error('Usage: node record-qa-receipt.mjs <appDir> --critic-a-id ... --critic-a-score ... --agent-pass true --critic-b-id ... --critic-b-score ... --obviously-ai false --benchmark true --browser-id ...');
    process.exit(1);
  }
  const getFlag = (name, fallback = '') => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : fallback;
  };

  const appDir = resolve(process.cwd(), appArg);
  const receipt = {
    schemaVersion: 1,
    sourceFingerprint: computeAppSourceFingerprint(appDir),
    recordedAtUtc: new Date().toISOString(),
    criticA: {
      subagentId: getFlag('--critic-a-id'),
      score: Number(getFlag('--critic-a-score', '0')),
      agentUsabilityPass: parseBool(getFlag('--agent-pass', 'false')),
    },
    criticB: {
      subagentId: getFlag('--critic-b-id'),
      score: Number(getFlag('--critic-b-score', '0')),
      obviouslyAiUi: parseBool(getFlag('--obviously-ai', 'true')),
      matchesBenchmarkQuality: parseBool(getFlag('--benchmark', 'false')),
    },
    browserQa: {
      subagentId: getFlag('--browser-id'),
      verifiedRenderer2d: parseBool(getFlag('--renderer-2d', 'true')),
    },
  };

  const studioDir = join(appDir, '.studio');
  mkdirSync(studioDir, { recursive: true });
  const outPath = join(studioDir, 'qa-receipt.json');
  writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n', 'utf8');

  const check = verifyQaReceipt(appDir);
  if (!check.ok) {
    console.error(`❌ QA RECEIPT REJECTED: ${check.reason}`);
    process.exit(1);
  }
  console.log(`✓ Verified QA receipt written to ${outPath} (fingerprint ${receipt.sourceFingerprint.slice(0, 12)})`);
}
