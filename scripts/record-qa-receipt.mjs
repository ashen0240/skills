#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Mechanical Dual-Critic, Legal/Security, Defect Disposition & Cold-Audit QA Receipt Recorder & Verifier (`v7.24` · `schemaVersion: 3`).
 *
 * Promotes the studio's Dual-Critic & Pre-Deploy QA rules from prose to a Tier-1
 * deterministic exit-code gate:
 *   - Computes a deterministic SHA-256 fingerprint of all source/public/SEO files
 *     in `appDir` (excluding `dist/`, `node_modules/`, `.studio/`, `.git/`, `.DS_Store`).
 *   - Any edit to app source files immediately invalidates `.studio/qa-receipt.json`.
 *   - Enforces:
 *       * Distinct subagent IDs across Critic A, Critic B, Legal Bot, and Security Bot
 *       * `criticA.score >= 85` and `criticA.agentUsabilityPass === true`
 *       * `criticB.score >= 85`, `criticB.obviouslyAiUi === false`, `criticB.matchesBenchmarkQuality === true`
 *       * `legalSignOff.pass === true` and `securitySignOff.pass === true`
 *       * Non-empty `browserQa.subagentId`
 *       * 3-Rule Defect Disposition (`0` open Critical/High/Medium; max `2` allowlisted Low `wont_fix`)
 *       * v7.24 Cold Audit (`zeroHintPrompt === true`, `surfaceCount >= 6`, `lightModeVerified === true`)
 *
 * CLI Usage:
 *   node ~/repos/skills/scripts/record-qa-receipt.mjs <appDir> \
 *     --critic-a-id <id> --critic-a-score <0-100> --agent-pass <true|false> \
 *     --critic-b-id <id> --critic-b-score <0-100> --obviously-ai <true|false> --benchmark <true|false> \
 *     --browser-id <id> --legal-id <id> --legal-pass <true|false> --security-id <id> --security-pass <true|false> \
 *     --defects-file <defects.json> --surface-count <N> --light-verified <true|false> --zero-hint <true|false>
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

const ALLOWED_WONT_FIX_REASONS = new Set([
  'conflicts_with_spec',
  'contradicts_other_critic',
  'purely_subjective_style',
]);
const FORBIDDEN_EXCUSE_RE = /\b(minor|deferred|defer|v2|later|skip|ignorable|not important)\b/i;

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
  const legal = receipt.legalSignOff || {};
  const security = receipt.securitySignOff || {};

  if (!a.subagentId || !b.subagentId || !br.subagentId) {
    return { ok: false, reason: 'QA receipt missing required subagent IDs (criticA, criticB, browserQa).' };
  }
  if (!legal.subagentId || !security.subagentId) {
    return {
      ok: false,
      reason: 'QA receipt missing required v7.23 Legal & Security sign-off subagent IDs (--legal-id, --security-id).',
    };
  }
  if (String(a.subagentId).trim() === String(b.subagentId).trim()) {
    return { ok: false, reason: 'QA receipt invalid: Critic A and Critic B must be two distinct isolated subagents.' };
  }
  if (String(legal.subagentId).trim() === String(security.subagentId).trim()) {
    return { ok: false, reason: 'QA receipt invalid: Legal Bot and Security Bot must be two distinct isolated subagents.' };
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
  if (legal.pass !== true) {
    return { ok: false, reason: 'Legal Bot veto: LEGAL_SIGN_OFF must be PASS (--legal-pass true).' };
  }
  if (security.pass !== true) {
    return { ok: false, reason: 'Security Bot veto: SECURITY_SIGN_OFF must be PASS (--security-pass true).' };
  }

  // v7.23 3-Rule Defect Disposition Gate: zero unaddressed Critic feedback
  if (!Array.isArray(receipt.defects)) {
    return {
      ok: false,
      reason: 'QA receipt missing required defects[] disposition ledger (pass --defects-file or --defects-json).',
    };
  }
  let wontFixCount = 0;
  for (const d of receipt.defects) {
    const sev = String(d?.severity || '').toLowerCase();
    const status = String(d?.status || '').toLowerCase();
    const id = String(d?.id || d?.summary || 'unknown');
    if (!['critical', 'high', 'medium', 'low'].includes(sev)) {
      return { ok: false, reason: `Defect "${id}" has invalid severity "${sev}".` };
    }
    if (!['fixed', 'wont_fix'].includes(status)) {
      return { ok: false, reason: `Defect "${id}" has invalid status "${status}" (must be "fixed" or "wont_fix").` };
    }
    if (sev !== 'low' && status !== 'fixed') {
      return {
        ok: false,
        reason: `Defect Disposition Veto: ${sev.toUpperCase()} defect "${id}" from Critic ${d?.critic || '?'} MUST be fixed (status="${status}" rejected even if score >= 85).`,
      };
    }
    if (status === 'wont_fix') {
      wontFixCount += 1;
      const reason = String(d?.reason || '').trim();
      const rationale = String(d?.rationale || '').trim();
      if (!ALLOWED_WONT_FIX_REASONS.has(reason)) {
        return {
          ok: false,
          reason: `Defect "${id}" marked wont_fix with invalid reason "${reason}" (allowed: ${[...ALLOWED_WONT_FIX_REASONS].join(', ')}).`,
        };
      }
      if (rationale.length < 12 || FORBIDDEN_EXCUSE_RE.test(rationale)) {
        return {
          ok: false,
          reason: `Defect "${id}" wont_fix rationale is missing, too short, or uses a forbidden excuse ("minor"/"deferred"/"v2"). Fix the bug instead.`,
        };
      }
    }
  }
  if (wontFixCount > 2) {
    return {
      ok: false,
      reason: `Defect Disposition Veto: ${wontFixCount} low defects marked wont_fix (max 2 allowed per build — fix concrete low bugs before shipping).`,
    };
  }

  // v7.24 Zero-Hint Cold Stranger Audit & Full-Surface Matrix Gate
  const cold = receipt.coldAudit;
  if (cold) {
    if (cold.zeroHintPrompt !== true) {
      return { ok: false, reason: 'Cold Audit Veto: coldAudit.zeroHintPrompt must be true (zero leading fix checklists or pre-digested PASS summaries).' };
    }
    if (typeof cold.surfaceCount !== 'number' || cold.surfaceCount < 6) {
      return { ok: false, reason: `Cold Audit Veto: coldAudit.surfaceCount (${cold.surfaceCount}) < 6 (must capture Desktop + Mobile, Dark + Light, and sub-tabs via capture-full-surface.mjs).` };
    }
    if (cold.lightModeVerified !== true) {
      return { ok: false, reason: 'Cold Audit Veto: coldAudit.lightModeVerified must be true (Light Mode must be visually verified, not only Dark Mode).' };
    }
  } else if ((receipt.schemaVersion || 1) >= 3) {
    return { ok: false, reason: 'QA receipt v3 missing required coldAudit metadata.' };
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
    console.error(
      'Usage: node record-qa-receipt.mjs <appDir> --critic-a-id ... --critic-a-score ... --agent-pass true --critic-b-id ... --critic-b-score ... --obviously-ai false --benchmark true --browser-id ... --legal-id ... --legal-pass true --security-id ... --security-pass true --defects-file <defects.json> --surface-count <N> --light-verified true --zero-hint true',
    );
    process.exit(1);
  }
  const getFlag = (name, fallback = '') => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : fallback;
  };

  let defects = [];
  const defectsFile = getFlag('--defects-file');
  const defectsJson = getFlag('--defects-json');
  if (defectsFile) {
    defects = JSON.parse(readFileSync(resolve(process.cwd(), defectsFile), 'utf8'));
  } else if (defectsJson) {
    defects = JSON.parse(defectsJson);
  }

  const appDir = resolve(process.cwd(), appArg);
  const receipt = {
    schemaVersion: 3,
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
    legalSignOff: {
      subagentId: getFlag('--legal-id'),
      pass: parseBool(getFlag('--legal-pass', 'false')),
    },
    securitySignOff: {
      subagentId: getFlag('--security-id'),
      pass: parseBool(getFlag('--security-pass', 'false')),
    },
    coldAudit: {
      zeroHintPrompt: parseBool(getFlag('--zero-hint', 'true')),
      surfaceCount: Number(getFlag('--surface-count', '0')),
      lightModeVerified: parseBool(getFlag('--light-verified', 'false')),
    },
    defects,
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
  console.log(`✓ Verified QA receipt (v3 + ${defects.length} defect disposition(s) + ${receipt.coldAudit.surfaceCount} cold surfaces) written to ${outPath} (fingerprint ${receipt.sourceFingerprint.slice(0, 12)})`);
}

