#!/usr/bin/env node
/**
 * Pushes live Antigravity CLI model quota (`agy usage --json`) directly to the
 * Studio Observability Hub Google Sheet (`Agy_Usage!A1:C1`) via Service Account.
 *
 * Why direct Sheets instead of POSTing to web-studio-operations.pages.dev:
 *   Keeps web-studio-operations.pages.dev 100% locked behind Cloudflare Zero Trust
 *   Access with ZERO Bypass rules needed!
 *
 * Zero model quota consumed.
 *
 * Usage:
 *   node ~/repos/skills/scripts/push-agy-usage.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir, hostname } from 'node:os';
import { join } from 'node:path';
import { getGoogleSaToken } from './lib/google-sa-auth.mjs';

const OBS_SHEET_ID = '1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA';
const SHEET_TAB = 'Agy_Usage';
const ENDPOINT =
  process.env.WEB_STUDIO_OPS_AGY_URL ||
  'https://web-studio-operations.pages.dev/api/agy-usage';
const TOKEN_FILE = join(homedir(), '.config', 'studio-ops', 'agy-usage-token');

function clampPct(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

function toPct(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val <= 1 && val >= 0 ? clampPct(val * 100) : clampPct(val);
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/%/g, '').trim();
    const num = Number(cleaned);
    if (Number.isFinite(num)) {
      return cleaned.includes('.') && num <= 1 && num >= 0 && !val.includes('%')
        ? clampPct(num * 100)
        : clampPct(num);
    }
  }
  return null;
}

function extractWindow(entry, fallbackId, fallbackLabel) {
  const rem =
    toPct(entry.remainingPct) ??
    toPct(entry.remainingPercent) ??
    toPct(entry.remainingPercentage) ??
    toPct(entry.remainingFraction) ??
    toPct(entry.remaining);
  const used =
    toPct(entry.usedPct) ??
    toPct(entry.usedPercent) ??
    toPct(entry.usedPercentage) ??
    toPct(entry.usedFraction) ??
    toPct(entry.utilization) ??
    toPct(entry.percentUsed);

  let usedPct;
  let remainingPct;
  if (used !== null && rem !== null) {
    usedPct = used;
    remainingPct = rem;
  } else if (rem !== null) {
    remainingPct = rem;
    usedPct = clampPct(100 - rem);
  } else if (used !== null) {
    usedPct = used;
    remainingPct = clampPct(100 - used);
  } else {
    return null;
  }

  const label = String(
    entry.label ||
      entry.displayName ||
      entry.name ||
      entry.modelGroup ||
      entry.model ||
      entry.window ||
      fallbackLabel,
  ).trim();

  const resetRaw =
    entry.resetAt ||
    entry.resetTime ||
    entry.resetsAt ||
    entry.nextResetTime ||
    entry.resetTimestamp ||
    null;

  const resetLabelRaw =
    entry.resetLabel || entry.resetIn || entry.timeUntilReset || null;

  return {
    id: String(entry.id || fallbackId)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-'),
    label: label || fallbackLabel,
    usedPct,
    remainingPct,
    resetAt: typeof resetRaw === 'string' && resetRaw.trim() ? resetRaw.trim() : null,
    resetLabel:
      typeof resetLabelRaw === 'string' && resetLabelRaw.trim()
        ? resetLabelRaw.trim()
        : null,
  };
}

function normalizeAgyUsage(raw, host) {
  const syncedAt = new Date().toISOString();
  const obj = raw && typeof raw === 'object' ? raw : {};

  const windows = [];
  const seen = new Set();
  const pushWin = (w) => {
    if (!w) return;
    const key = w.label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    windows.push(w);
  };

  const arrayKeys = ['windows', 'quotas', 'modelGroups', 'groups', 'models', 'buckets', 'limits'];
  for (const k of arrayKeys) {
    const val = obj[k];
    if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        if (item && typeof item === 'object') {
          pushWin(extractWindow(item, `${k}-${idx}`, `${k} ${idx + 1}`));
          if (item.fiveHour && typeof item.fiveHour === 'object') {
            pushWin(
              extractWindow(
                item.fiveHour,
                `${k}-${idx}-5h`,
                `${String(item.label || item.name || 'Quota')} (5h)`,
              ),
            );
          }
          if (item.weekly && typeof item.weekly === 'object') {
            pushWin(
              extractWindow(
                item.weekly,
                `${k}-${idx}-7d`,
                `${String(item.label || item.name || 'Quota')} (Weekly)`,
              ),
            );
          }
        }
      });
    } else if (val && typeof val === 'object') {
      for (const [subKey, subVal] of Object.entries(val)) {
        if (subVal && typeof subVal === 'object') {
          pushWin(extractWindow(subVal, subKey, subKey));
        }
      }
    }
  }

  for (const [k, label] of [
    ['fiveHour', '5-Hour Window'],
    ['five_hour', '5-Hour Window'],
    ['session', '5-Hour Window'],
    ['weekly', 'Weekly Window'],
    ['sevenDay', 'Weekly Window'],
  ]) {
    if (obj[k] && typeof obj[k] === 'object') {
      pushWin(extractWindow(obj[k], k, label));
    }
  }

  if (windows.length === 0) {
    pushWin(extractWindow(obj, 'primary', 'Model Quota'));
  }

  const planRaw = obj.plan || obj.tier || obj.planName || obj.account?.plan || null;
  const creditsObj =
    obj.aiCredits && typeof obj.aiCredits === 'object'
      ? obj.aiCredits
      : obj.credits && typeof obj.credits === 'object'
        ? obj.credits
        : null;

  const creditsNum =
    typeof obj.aiCredits === 'number'
      ? obj.aiCredits
      : typeof obj.creditsBalance === 'number'
        ? obj.creditsBalance
        : creditsObj && typeof creditsObj.remaining === 'number'
          ? creditsObj.remaining
          : creditsObj && typeof creditsObj.balance === 'number'
            ? creditsObj.balance
            : null;

  const creditsEnabled =
    typeof obj.aiCreditsEnabled === 'boolean'
      ? obj.aiCreditsEnabled
      : typeof obj.useG1Credits === 'boolean'
        ? obj.useG1Credits
        : creditsObj && typeof creditsObj.enabled === 'boolean'
          ? creditsObj.enabled
          : null;

  return {
    synced: true,
    syncedAt,
    host: host ? host.slice(0, 64) : null,
    plan: typeof planRaw === 'string' && planRaw.trim() ? planRaw.trim().slice(0, 64) : null,
    aiCredits: creditsNum !== null && Number.isFinite(creditsNum) ? Math.round(creditsNum) : null,
    aiCreditsEnabled: creditsEnabled,
    windows: windows.slice(0, 12),
  };
}

function readAgyUsageJson() {
  const candidates = [
    process.env.AGY_BIN || '',
    'agy',
    join(homedir(), '.local', 'bin', 'agy'),
    '/usr/local/bin/agy',
    '/opt/homebrew/bin/agy',
  ].filter(Boolean);

  let lastErr = null;
  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, ['usage', '--json'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 15_000,
      }).trim();
      if (!out) continue;
      const jsonStart = out.indexOf('{');
      const arrStart = out.indexOf('[');
      const start =
        jsonStart !== -1 && (arrStart === -1 || jsonStart < arrStart)
          ? jsonStart
          : arrStart;
      if (start === -1) continue;
      return JSON.parse(out.slice(start));
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(
    `Failed to run "agy usage --json". Ensure Antigravity CLI (agy) is installed and signed in. (${lastErr?.message || 'not found'})`,
  );
}

async function ensureAgyUsageTab(accessToken) {
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}?fields=sheets.properties.title`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!metaRes.ok) {
    throw new Error(`Sheets metadata check failed (HTTP ${metaRes.status})`);
  }
  const meta = await metaRes.json();
  if ((meta.sheets || []).some((s) => s.properties?.title === SHEET_TAB)) return;

  const addRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [{ addSheet: { properties: { title: SHEET_TAB, hidden: true } } }],
      }),
    },
  );
  if (!addRes.ok) {
    throw new Error(`Failed to create ${SHEET_TAB} tab (HTTP ${addRes.status})`);
  }
}

async function pushDirectToSheets(usage) {
  const accessToken = await getGoogleSaToken(['https://www.googleapis.com/auth/spreadsheets']);
  await ensureAgyUsageTab(accessToken);
  const normalized = normalizeAgyUsage(usage, hostname());

  const putRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${OBS_SHEET_ID}/values/${encodeURIComponent(`${SHEET_TAB}!A1:C1`)}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [[JSON.stringify(normalized), normalized.syncedAt, normalized.host || '']],
      }),
    },
  );
  if (!putRes.ok) {
    throw new Error(`Sheets write failed (HTTP ${putRes.status}): ${await putRes.text()}`);
  }
  console.log(
    `[push-agy-usage] Synced directly to Google Sheets (${SHEET_TAB}) at ${normalized.syncedAt} (${normalized.windows.length} window(s))`,
  );
}

async function pushViaHttpFallback(usage) {
  const token =
    process.env.AGY_USAGE_TOKEN?.trim() ||
    (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8').trim() : '');
  if (!token) throw new Error('Missing AGY_USAGE_TOKEN for HTTP fallback');

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    redirect: 'manual',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ host: hostname(), usage }),
  });
  if (res.status >= 300 && res.status < 400) {
    throw new Error(`Blocked by Cloudflare Zero Trust Access (HTTP ${res.status})`);
  }
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP push failed (${res.status}): ${text}`);
  console.log(`[push-agy-usage] Synced via HTTP -> ${text}`);
}

async function main() {
  const usage = readAgyUsageJson();
  try {
    await pushDirectToSheets(usage);
  } catch (sheetsErr) {
    console.warn(`[push-agy-usage] Direct Sheets sync failed (${sheetsErr.message}); trying HTTP fallback...`);
    await pushViaHttpFallback(usage);
  }
}

main().catch((err) => {
  console.error(`[push-agy-usage] ${err.message}`);
  process.exit(1);
});
