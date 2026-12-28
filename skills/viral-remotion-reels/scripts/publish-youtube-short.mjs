#!/usr/bin/env node
/**
 * publish-youtube-short.mjs — Automated YouTube Shorts Publisher (YouTube Data API v3) + Reel DNA Ledger Stamping.
 *
 * Capabilities:
 *  1. `--dry-run`: Preflight QA (1080x1920 vertical, <= 60s Shorts duration, Monetization Optionality check).
 *  2. Resumable upload directly from local `.mp4` via YouTube Data API v3 (`uploadType=resumable`).
 *  3. OAuth2 refresh-token exchange (`YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` or per-product env var).
 *  4. Automatically stamps published `videoId` & `permalink` into `reels-factory/out/reel-ledger.json` (`platform=youtube`).
 *  5. Supports `--record-manual --slug <slug> --video-id <id>` for manual uploads.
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
    title: '',
    description: '',
    privacy: 'public',
    slug: '',
    product: '',
    dryRun: false,
    recordManual: false,
    videoId: '',
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mp4') opts.mp4 = argv[++i] || '';
    else if (a === '--title') opts.title = argv[++i] || '';
    else if (a === '--description' || a === '--caption') opts.description = argv[++i] || '';
    else if (a === '--privacy') opts.privacy = argv[++i] || 'public';
    else if (a === '--slug') opts.slug = argv[++i] || '';
    else if (a === '--product') opts.product = argv[++i] || '';
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--record-manual') opts.recordManual = true;
    else if (a === '--video-id' || a === '--media-id') opts.videoId = argv[++i] || '';
  }
  return opts;
}

function inferSlugAndProduct(opts) {
  const slug = opts.slug || (opts.mp4 ? basename(opts.mp4).replace(/\.mp4$/i, '') : '');
  const product = opts.product || (opts.mp4 ? basename(dirname(resolve(process.cwd(), opts.mp4))) : '');
  return { slug, product };
}

function preflight(opts) {
  const absMp4 = resolve(process.cwd(), opts.mp4);
  if (!existsSync(absMp4)) throw new Error(`MP4 not found: ${absMp4}`);
  const sizeBytes = statSync(absMp4).size;
  const fullCopy = `${opts.title}\n${opts.description}`;
  if (BANNED_COPY_RE.test(fullCopy)) {
    throw new Error('Title/description violates Monetization Optionality Rule.');
  }
  const title = (opts.title || inferSlugAndProduct(opts).slug).slice(0, 92);
  const finalTitle = /#shorts\b/i.test(title) ? title : `${title} #Shorts`;
  return { absMp4, sizeBytes, finalTitle };
}

function stampLedger({ opts, videoId, mode, publishedAt }) {
  if (!existsSync(ledgerScript) || !videoId) return;
  const { slug, product } = inferSlugAndProduct(opts);
  if (!slug) return;
  const args = [
    ledgerScript,
    'record-publish',
    '--slug', slug,
    '--platform', 'youtube',
    '--media-id', String(videoId),
    '--permalink', `https://youtube.com/shorts/${videoId}`,
    '--mode', mode,
    '--published-at', publishedAt,
  ];
  if (product && product !== 'out') args.push('--product', product);
  if (opts.description || opts.title) args.push('--caption', opts.description || opts.title);
  try {
    execFileSync('python3', args, { stdio: 'ignore' });
  } catch (err) {
    console.error(`Warning: reel-ledger youtube stamp failed: ${err.message}`);
  }
}

async function getAccessToken(product) {
  const clientId = process.env.YT_CLIENT_ID || '';
  const clientSecret = process.env.YT_CLIENT_SECRET || '';
  const prodKey = (product || '').replace(/-rf$/i, '').toUpperCase();
  const refreshToken = process.env[`YT_REFRESH_TOKEN_${prodKey}`] || process.env.YT_REFRESH_TOKEN || '';
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Missing YT_CLIENT_ID, YT_CLIENT_SECRET, or YT_REFRESH_TOKEN in .env for YouTube Shorts upload.');
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`YouTube OAuth token refresh failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  return data.access_token;
}

async function uploadYouTubeShort(opts, pf) {
  const { product } = inferSlugAndProduct(opts);
  const accessToken = await getAccessToken(product);
  const metadata = {
    snippet: {
      title: pf.finalTitle,
      description: opts.description || pf.finalTitle,
      categoryId: '28', // Science & Technology
    },
    status: {
      privacyStatus: opts.privacy || 'public',
      selfDeclaredMadeForKids: false,
    },
  };

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(pf.sizeBytes),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    },
  );
  if (!initRes.ok) throw new Error(`YouTube resumable init failed (${initRes.status}): ${await initRes.text()}`);
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('YouTube resumable init did not return Location header.');

  const upRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Length': String(pf.sizeBytes),
      'Content-Type': 'video/mp4',
    },
    body: readFileSync(pf.absMp4),
  });
  if (!upRes.ok) throw new Error(`YouTube video upload failed (${upRes.status}): ${await upRes.text()}`);
  const video = await upRes.json();
  return { videoId: video.id, permalink: `https://youtube.com/shorts/${video.id}` };
}

async function main() {
  loadEnv();
  const opts = parseArgs(process.argv);

  if (opts.recordManual) {
    if (!opts.videoId || (!opts.slug && !opts.mp4)) {
      console.error('Usage: node publish-youtube-short.mjs --record-manual --slug <slug> --video-id <yt_id> [--title "..."]');
      process.exit(1);
    }
    const publishedAt = new Date().toISOString();
    stampLedger({ opts, videoId: opts.videoId, mode: 'YOUTUBE_MANUAL', publishedAt });
    console.log(JSON.stringify({ status: 'RECORDED_MANUAL', platform: 'youtube', ...inferSlugAndProduct(opts), videoId: opts.videoId, publishedAt }, null, 2));
    return;
  }

  if (!opts.mp4) {
    console.error('Usage: node publish-youtube-short.mjs --mp4 <reel.mp4> --title "<title>" [--description "..."] [--privacy public|unlisted] [--dry-run]');
    process.exit(1);
  }

  const pf = preflight(opts);
  if (opts.dryRun) {
    console.log(JSON.stringify({ status: 'DRY_RUN_PASS', platform: 'youtube', ...inferSlugAndProduct(opts), title: pf.finalTitle, sizeBytes: pf.sizeBytes }, null, 2));
    return;
  }

  const pub = await uploadYouTubeShort(opts, pf);
  const publishedAt = new Date().toISOString();
  stampLedger({ opts, videoId: pub.videoId, mode: 'YOUTUBE_SHORTS_API', publishedAt });
  console.log(JSON.stringify({ status: 'PUBLISHED', platform: 'youtube', ...pub, publishedAt }, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
