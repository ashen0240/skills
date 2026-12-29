#!/usr/bin/env node
/**
 * Zero-wrangle remote cloud agent hydrator for `ashen0240/skills`.
 *
 * Usage:
 *   node ~/repos/skills/scripts/hydrate-remote.mjs                  # Hydrate .env + flagship benchmark MP4
 *   node ~/repos/skills/scripts/hydrate-remote.mjs --all-benchmarks # Also download all 9 golden MP4s
 *   node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets   # Upload updated local reels-factory/.env to private Drive _Secrets
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const HUBS = JSON.parse(readFileSync(join(REPO_ROOT, 'config', 'remote-hubs.json'), 'utf8'));
const UPLOAD_SAFE = join(__dirname, 'upload-drive-safe.mjs');
const ENV_PATH = join(REPO_ROOT, 'reels-factory', '.env');
const GOLDEN_DIR = join(REPO_ROOT, 'references', 'benchmarks', 'reels', 'golden');

const ENV_KEYS = [
  'ELEVENLABS_API_KEY',
  'ELEVENLABS_VOICE_ID',
  'APIFY_API_TOKEN',
  'SCRAPECREATORS_API_KEY',
  'IG_USER_ID',
  'IG_ACCESS_TOKEN',
];

function hasRealElevenLabsKey(filePath) {
  if (!existsSync(filePath)) return false;
  const txt = readFileSync(filePath, 'utf8');
  const m = txt.match(/^ELEVENLABS_API_KEY=(.+)$/m);
  if (!m) return false;
  const val = m[1].trim().replace(/^["']|["']$/g, '');
  return val.length >= 16 && !val.includes('sk_...') && !val.includes('your_');
}

function runUploadSafe(args) {
  const res = spawnSync(process.execPath, [UPLOAD_SAFE, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return res;
}

function pushSecrets() {
  if (!hasRealElevenLabsKey(ENV_PATH)) {
    console.error(`[hydrate-remote] Refusing to push ${ENV_PATH}: missing real ELEVENLABS_API_KEY.`);
    process.exit(1);
  }
  const res = runUploadSafe(['update', HUBS.googleDrive.reelsEnvFileId, ENV_PATH]);
  if (res.status !== 0) {
    console.error(`[hydrate-remote] Failed to update Drive secrets:\n${res.stderr || res.stdout}`);
    process.exit(res.status || 1);
  }
  console.log('[hydrate-remote] Updated private Google Drive _Secrets/reels-factory.env.');
}

function hydrateSecrets() {
  if (hasRealElevenLabsKey(ENV_PATH)) {
    console.log('[hydrate-remote] Secrets already present in reels-factory/.env (skipped).');
    return true;
  }

  // Priority 1: Cloud agent environment variables
  if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_API_KEY.length >= 16) {
    const lines = [];
    for (const key of ENV_KEYS) {
      if (process.env[key]) lines.push(`${key}=${process.env[key]}`);
    }
    writeFileSync(ENV_PATH, `${lines.join('\n')}\n`, 'utf8');
    chmodSync(ENV_PATH, 0o600);
    console.log(`[hydrate-remote] Hydrated reels-factory/.env from environment variables (${lines.length} keys).`);
    return true;
  }

  // Priority 2: Private owner-only Google Drive _Secrets/reels-factory.env
  console.log('[hydrate-remote] Pulling reels-factory/.env from private Google Drive _Secrets...');
  const res = runUploadSafe(['download', HUBS.googleDrive.reelsEnvFileId, ENV_PATH]);
  if (res.status === 0 && hasRealElevenLabsKey(ENV_PATH)) {
    chmodSync(ENV_PATH, 0o600);
    console.log('[hydrate-remote] Hydrated reels-factory/.env from Google Drive (chmod 600).');
    return true;
  }

  console.warn(
    '[hydrate-remote] WARNING: Could not hydrate reels-factory/.env automatically (neither env vars nor signed-in gdrive available).',
  );
  if (res.stderr) console.warn(res.stderr.trim());
  return false;
}

function hydrateBenchmarks(allBenchmarks) {
  mkdirSync(GOLDEN_DIR, { recursive: true });
  const targets = HUBS.goldenBenchmarkMp4s.filter((b) => allBenchmarks || b.required);
  let downloaded = 0;
  let skipped = 0;

  for (const item of targets) {
    const dest = join(GOLDEN_DIR, item.name);
    if (existsSync(dest) && statSync(dest).size > 100_000) {
      skipped++;
      continue;
    }
    console.log(`[hydrate-remote] Downloading golden benchmark ${item.name} from Google Drive...`);
    const res = runUploadSafe(['download', item.fileId, dest]);
    if (res.status !== 0 || !existsSync(dest) || statSync(dest).size < 100_000) {
      console.warn(`[hydrate-remote] WARNING: Failed to download ${item.name}: ${(res.stderr || res.stdout || '').trim()}`);
      continue;
    }
    downloaded++;
  }
  console.log(`[hydrate-remote] Golden benchmarks ready (${skipped} already cached, ${downloaded} downloaded).`);
}

function hydrateSeoServiceAccount() {
  const fileId = HUBS.googleDrive?.seoServiceAccountFileId;
  if (!fileId) return false;
  const secretsDir = join(REPO_ROOT, '.secrets');
  const dest = join(secretsDir, 'studio-seo-sa.json');
  if (existsSync(dest) && statSync(dest).size > 200) {
    console.log('[hydrate-remote] SEO service account already present in .secrets/studio-seo-sa.json (skipped).');
    return true;
  }
  mkdirSync(secretsDir, { recursive: true });
  chmodSync(secretsDir, 0o700);
  console.log('[hydrate-remote] Pulling studio-seo-sa.json from private Google Drive _Secrets...');
  const res = runUploadSafe(['download', fileId, dest]);
  if (res.status === 0 && existsSync(dest) && statSync(dest).size > 200) {
    chmodSync(dest, 0o600);
    console.log('[hydrate-remote] Hydrated .secrets/studio-seo-sa.json from Google Drive (chmod 600).');
    return true;
  }
  console.warn('[hydrate-remote] WARNING: Could not hydrate .secrets/studio-seo-sa.json automatically.');
  return false;
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has('--push-secrets')) {
    pushSecrets();
    return;
  }
  hydrateSecrets();
  hydrateSeoServiceAccount();
  hydrateBenchmarks(args.has('--all-benchmarks'));
}

main();
