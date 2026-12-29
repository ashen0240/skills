#!/usr/bin/env node
/**
 * API Key & Token Expiry Watchdog (`ashen0240/skills`).
 *
 * Reads non-secret metadata from `config/key-registry.json`, optionally verifies
 * live expiry from provider APIs when credentials are present in the environment
 * (never printing secret values), and exits non-zero if any key is expired,
 * revoked, or within its warning window (triggering GitHub Actions email alerts).
 *
 * Usage:
 *   node scripts/check-key-expiry.mjs
 *   node scripts/check-key-expiry.mjs --json
 *   node scripts/check-key-expiry.mjs --warn-days=45
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const REGISTRY_PATH = join(REPO_ROOT, 'config', 'key-registry.json');

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const warnOverrideArg = args.find((a) => a.startsWith('--warn-days='));
const warnOverride = warnOverrideArg ? Number(warnOverrideArg.split('=')[1]) : null;

const MS_PER_DAY = 86_400_000;

async function fetchCloudflareExpiry(token) {
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401 || res.status === 403) {
      return { liveVerified: true, revoked: true, expiresAt: null, detail: `HTTP ${res.status}` };
    }
    const json = await res.json();
    const status = json?.result?.status;
    const expiresOn = json?.result?.expires_on || null;
    if (!json?.success || (status && status !== 'active')) {
      return {
        liveVerified: true,
        revoked: true,
        expiresAt: expiresOn,
        detail: `Cloudflare token status: ${status || 'inactive'}`,
      };
    }
    return {
      liveVerified: true,
      revoked: false,
      expiresAt: expiresOn,
      detail: expiresOn ? `Live verified (active, expires ${expiresOn.slice(0, 10)})` : 'Live verified (active, no expiry)',
    };
  } catch (err) {
    return { liveVerified: false, revoked: false, expiresAt: null, detail: `Live check skipped: ${err.message}` };
  }
}

async function fetchGitHubHeaderExpiry(token) {
  try {
    const res = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'StudioKeyWatchdog/1.0',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401 || res.status === 403) {
      return { liveVerified: true, revoked: true, expiresAt: null, detail: `HTTP ${res.status}` };
    }
    const rawExp = res.headers.get('github-authentication-token-expiration');
    if (rawExp) {
      const parsed = new Date(rawExp);
      const iso = Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
      return {
        liveVerified: true,
        revoked: false,
        expiresAt: iso,
        detail: iso ? `Live header verified (expires ${iso.slice(0, 10)})` : `Live header: ${rawExp}`,
      };
    }
    return { liveVerified: true, revoked: false, expiresAt: null, detail: 'Live verified (no expiration header)' };
  } catch (err) {
    return { liveVerified: false, revoked: false, expiresAt: null, detail: `Live check skipped: ${err.message}` };
  }
}

function evaluateKey(entry, live, defaultWarnDays, defaultCriticalDays, nowMs) {
  const warnDays = Number.isFinite(warnOverride) && warnOverride !== null
    ? warnOverride
    : (entry.warnDays ?? defaultWarnDays);
  const criticalDays = entry.criticalDays ?? defaultCriticalDays;
  const expiresAt = live?.expiresAt || entry.expiresAt || null;

  if (live?.revoked) {
    return {
      ...entry,
      expiresAt,
      daysRemaining: 0,
      status: 'revoked',
      liveVerified: true,
      liveDetail: live.detail,
    };
  }

  if (entry.expiryType === 'planned' && !expiresAt) {
    return {
      ...entry,
      expiresAt: null,
      daysRemaining: null,
      status: 'planned',
      liveVerified: Boolean(live?.liveVerified),
      liveDetail: live?.detail || 'Planned — not yet minted',
    };
  }

  if (!expiresAt) {
    return {
      ...entry,
      expiresAt: null,
      daysRemaining: null,
      status: entry.expiryType === 'fixed' ? 'unknown' : 'no_expiry',
      liveVerified: Boolean(live?.liveVerified),
      liveDetail:
        live?.detail ||
        (entry.expiryType === 'fixed'
          ? 'Fixed-expiry key with unset registry date (auto-detected live on Ops Dashboard)'
          : 'No fixed expiry'),
    };
  }

  const expMs = Date.parse(expiresAt);
  if (Number.isNaN(expMs)) {
    return {
      ...entry,
      expiresAt,
      daysRemaining: null,
      status: 'unknown',
      liveVerified: Boolean(live?.liveVerified),
      liveDetail: `Invalid expiresAt date: ${expiresAt}`,
    };
  }

  const daysRemaining = Math.floor((expMs - nowMs) / MS_PER_DAY);
  let status = 'ok';
  if (daysRemaining < 0) status = 'expired';
  else if (daysRemaining <= criticalDays) status = 'critical';
  else if (daysRemaining <= warnDays) status = 'warn';

  return {
    ...entry,
    expiresAt,
    daysRemaining,
    status,
    liveVerified: Boolean(live?.liveVerified),
    liveDetail: live?.detail || `Registry date (${expiresAt.slice(0, 10)})`,
  };
}

async function main() {
  const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
  const defaultWarnDays = registry.defaultWarnDays ?? 30;
  const defaultCriticalDays = registry.defaultCriticalDays ?? 7;
  const nowMs = Date.now();

  const results = await Promise.all(
    (registry.keys || []).map(async (entry) => {
      let live = null;
      if (entry.liveCheck === 'cloudflare_verify' && process.env.CLOUDFLARE_API_TOKEN) {
        live = await fetchCloudflareExpiry(process.env.CLOUDFLARE_API_TOKEN);
      } else if (entry.liveCheck === 'github_header' && process.env.GITHUB_TODO_TOKEN) {
        live = await fetchGitHubHeaderExpiry(process.env.GITHUB_TODO_TOKEN);
      }
      return evaluateKey(entry, live, defaultWarnDays, defaultCriticalDays, nowMs);
    }),
  );

  const summary = {
    checkedAt: new Date(nowMs).toISOString(),
    total: results.length,
    expired: results.filter((r) => r.status === 'expired' || r.status === 'revoked').length,
    critical: results.filter((r) => r.status === 'critical').length,
    warn: results.filter((r) => r.status === 'warn').length,
    ok: results.filter((r) => r.status === 'ok' || r.status === 'no_expiry').length,
    unknown: results.filter((r) => r.status === 'unknown').length,
    planned: results.filter((r) => r.status === 'planned').length,
  };

  const alerts = results.filter((r) => ['expired', 'revoked', 'critical', 'warn'].includes(r.status));

  if (asJson) {
    console.log(JSON.stringify({ summary, alerts, keys: results }, null, 2));
  } else {
    console.log(`\n=== Studio API Key Expiry Check (${summary.checkedAt.slice(0, 10)}) ===`);
    for (const r of results) {
      const badge = {
        expired: 'EXPIRED ',
        revoked: 'REVOKED ',
        critical: 'CRIT    ',
        warn: 'WARN    ',
        ok: 'OK      ',
        no_expiry: 'NO-EXP  ',
        unknown: 'LIVE/TBD',
        planned: 'PLANNED ',
      }[r.status] || r.status.toUpperCase();
      const daysStr =
        r.daysRemaining === null
          ? '—'
          : r.daysRemaining < 0
            ? `${Math.abs(r.daysRemaining)}d ago`
            : `${r.daysRemaining}d left`;
      const expStr = r.expiresAt ? r.expiresAt.slice(0, 10) : 'n/a';
      const liveTag = r.liveVerified ? ' [live]' : '';
      console.log(`  [${badge}] ${r.name.padEnd(32)} | ${expStr.padEnd(10)} | ${daysStr.padEnd(9)}${liveTag}`);
      if (['expired', 'revoked', 'critical', 'warn'].includes(r.status)) {
        console.log(`             -> Remint: ${r.remintUrl}`);
        console.log(`             -> Stored: ${(r.storedIn || []).join(', ')}`);
      }
    }
    console.log(
      `\nSummary: ${summary.total} keys | ${summary.expired} expired/revoked | ${summary.critical} critical | ${summary.warn} warning | ${summary.ok} ok\n`,
    );
  }

  if (alerts.length > 0) {
    if (!asJson) {
      console.error(
        `ACTION REQUIRED: ${alerts.length} API key(s) expired, revoked, or expiring within warning threshold.`,
      );
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[check-key-expiry] Fatal error:', err);
  process.exit(1);
});
