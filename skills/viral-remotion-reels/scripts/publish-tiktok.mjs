#!/usr/bin/env node
/**
 * publish-tiktok.mjs — Automated TikTok Content Posting API v2 Publisher + Reel DNA Ledger Stamping.
 *
 * Defaults to INBOX (Draft) upload (`v2/post/publish/inbox/video/init/`) so you can attach a trending
 * native TikTok sound at 3-6% volume in 1 tap before posting; pass `--direct` for Direct Post once approved.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillsRepo = resolve(__dirname, '..', '..', '..');
const reelsRoot = resolve(skillsRepo, 'reels-factory');
const ledgerScript = resolve(__dirname, 'reel_ledger.py');

const BANNED_COPY_RE =
  /\b(100%\s*free|free\s*forever|unlimited\s*(free|exports|usage)|100%\s*local|0\s*bytes\s*uploaded|never\s*leaves\s*your\s*browser)\b/i;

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

function parseArgs(argv) {
  const opts = {
    mp4: '',
    caption: '',
    slug: '',
    product: '',
    direct: false,
    privacy: 'PUBLIC_TO_EVERYONE',
    dryRun: false,
    recordManual: false,
    mediaId: '',
    permalink: '',
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mp4') opts.mp4 = argv[++i] || '';
    else if (a === '--caption') opts.caption = argv[++i] || '';
    else if (a === '--slug') opts.slug = argv[++i] || '';
    else if (a === '--product') opts.product = argv[++i] || '';
    else if (a === '--direct') opts.direct = true;
    else if (a === '--privacy') opts.privacy = argv[++i] || 'PUBLIC_TO_EVERYONE';
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--record-manual') opts.recordManual = true;
    else if (a === '--media-id') opts.mediaId = argv[++i] || '';
    else if (a === '--permalink') opts.permalink = argv[++i] || '';
  }
  return opts;
}

function inferSlugAndProduct(opts) {
  const slug = opts.slug || (opts.mp4 ? basename(opts.mp4).replace(/\.mp4$/i, '') : '');
  const product = opts.product || (opts.mp4 ? basename(dirname(resolve(process.cwd(), opts.mp4))) : '');
  return { slug, product };
}

function stampLedger({ opts, mediaId, mode, publishedAt }) {
  if (!existsSync(ledgerScript) || !mediaId) return;
  const { slug, product } = inferSlugAndProduct(opts);
  if (!slug) return;
  const args = [
    ledgerScript,
    'record-publish',
    '--slug', slug,
    '--platform', 'tiktok',
    '--media-id', String(mediaId),
    '--mode', mode,
    '--published-at', publishedAt,
  ];
  if (product && product !== 'out') args.push('--product', product);
  if (opts.caption) args.push('--caption', opts.caption);
  if (opts.permalink) args.push('--permalink', opts.permalink);
  try {
    execFileSync('python3', args, { stdio: 'ignore' });
  } catch (err) {
    console.error(`Warning: reel-ledger tiktok stamp failed: ${err.message}`);
  }
}

async function uploadToTikTok(opts, absMp4, sizeBytes) {
  const { product } = inferSlugAndProduct(opts);
  const prodKey = (product || '').replace(/-rf$/i, '').toUpperCase();
  const token = process.env[`TIKTOK_ACCESS_TOKEN_${prodKey}`] || process.env.TIKTOK_ACCESS_TOKEN || '';
  if (!token) {
    throw new Error(`Missing TIKTOK_ACCESS_TOKEN_${prodKey} or TIKTOK_ACCESS_TOKEN in .env.`);
  }

  const endpoint = opts.direct
    ? 'https://open.tiktokapis.com/v2/post/publish/video/init/'
    : 'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/';

  const payload = opts.direct
    ? {
        post_info: {
          title: (opts.caption || '').slice(0, 2200),
          privacy_level: opts.privacy,
        },
        source_info: {
          source: 'FILE_UPLOAD',
          video_size: sizeBytes,
          chunk_size: sizeBytes,
          total_chunk_count: 1,
        },
      }
    : {
        source_info: {
          source: 'FILE_UPLOAD',
          video_size: sizeBytes,
          chunk_size: sizeBytes,
          total_chunk_count: 1,
        },
      };

  const initRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(payload),
  });
  if (!initRes.ok) throw new Error(`TikTok init failed (${initRes.status}): ${await initRes.text()}`);
  const initJson = await initRes.json();
  const publishId = initJson?.data?.publish_id;
  const uploadUrl = initJson?.data?.upload_url;
  if (!publishId || !uploadUrl) {
    throw new Error(`TikTok init missing publish_id/upload_url: ${JSON.stringify(initJson)}`);
  }

  const upRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(sizeBytes),
      'Content-Range': `bytes 0-${sizeBytes - 1}/${sizeBytes}`,
    },
    body: readFileSync(absMp4),
  });
  if (!upRes.ok) throw new Error(`TikTok binary upload failed (${upRes.status}): ${await upRes.text()}`);
  return { publishId, mode: opts.direct ? 'TIKTOK_DIRECT_POST' : 'TIKTOK_INBOX_DRAFT' };
}

async function main() {
  loadEnv();
  const opts = parseArgs(process.argv);

  if (opts.recordManual) {
    if (!opts.mediaId || (!opts.slug && !opts.mp4)) {
      console.error('Usage: node publish-tiktok.mjs --record-manual --slug <slug> --media-id <tt_id> [--permalink <url>]');
      process.exit(1);
    }
    const publishedAt = new Date().toISOString();
    stampLedger({ opts, mediaId: opts.mediaId, mode: 'TIKTOK_MANUAL', publishedAt });
    console.log(JSON.stringify({ status: 'RECORDED_MANUAL', platform: 'tiktok', ...inferSlugAndProduct(opts), mediaId: opts.mediaId, publishedAt }, null, 2));
    return;
  }

  if (!opts.mp4) {
    console.error('Usage: node publish-tiktok.mjs --mp4 <reel.mp4> [--caption "..."] [--direct] [--dry-run]');
    process.exit(1);
  }

  const absMp4 = resolve(process.cwd(), opts.mp4);
  if (!existsSync(absMp4)) throw new Error(`MP4 not found: ${absMp4}`);
  if (BANNED_COPY_RE.test(opts.caption || '')) {
    throw new Error('Caption violates Monetization Optionality Rule.');
  }
  const sizeBytes = statSync(absMp4).size;

  if (opts.dryRun) {
    console.log(
      JSON.stringify(
        {
          status: 'DRY_RUN_PASS',
          platform: 'tiktok',
          ...inferSlugAndProduct(opts),
          mode: opts.direct ? 'TIKTOK_DIRECT_POST' : 'TIKTOK_INBOX_DRAFT',
          sizeBytes,
        },
        null,
        2,
      ),
    );
    return;
  }

  const pub = await uploadToTikTok(opts, absMp4, sizeBytes);
  const publishedAt = new Date().toISOString();
  stampLedger({ opts, mediaId: pub.publishId, mode: pub.mode, publishedAt });
  console.log(JSON.stringify({ status: 'PUBLISHED', platform: 'tiktok', ...pub, publishedAt }, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
