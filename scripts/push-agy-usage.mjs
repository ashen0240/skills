#!/usr/bin/env node
/**
 * Pushes live Antigravity CLI model quota (`agy usage --json`) to Web Studio Operations.
 * Zero model quota consumed.
 *
 * Usage:
 *   node ~/repos/skills/scripts/push-agy-usage.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir, hostname } from 'node:os';
import { join } from 'node:path';

const ENDPOINT =
  process.env.WEB_STUDIO_OPS_AGY_URL ||
  'https://web-studio-operations.pages.dev/api/agy-usage';

const TOKEN_FILE = join(homedir(), '.config', 'studio-ops', 'agy-usage-token');

function resolveToken() {
  if (process.env.AGY_USAGE_TOKEN && process.env.AGY_USAGE_TOKEN.trim()) {
    return process.env.AGY_USAGE_TOKEN.trim();
  }
  if (existsSync(TOKEN_FILE)) {
    return readFileSync(TOKEN_FILE, 'utf8').trim();
  }
  throw new Error(
    `Missing AGY_USAGE_TOKEN. Run ~/repos/skills/scripts/install-agy-usage-sync.sh first.`,
  );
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

async function main() {
  const token = resolveToken();
  const usage = readAgyUsageJson();

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      host: hostname(),
      usage,
    }),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Push failed (HTTP ${res.status}): ${text}`);
  }
  console.log(`[push-agy-usage] Synced to ${ENDPOINT} -> ${text}`);
}

main().catch((err) => {
  console.error(`[push-agy-usage] ${err.message}`);
  process.exit(1);
});
