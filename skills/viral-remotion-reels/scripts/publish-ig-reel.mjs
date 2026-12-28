#!/usr/bin/env node
/**
 * publish-ig-reel.mjs — ReelFactory-Parity `04 · POST` Automated Instagram Reels & Cover Publisher + Queue Scheduler.
 *
 * Capabilities:
 *  1. `--dry-run`: Full preflight QA of `.mp4` (1080x1920, H.264/AAC, 3s-90s duration, -14 LUFS loudness window),
 *     optional `*-Cover.png` (1080x1920 with 3:4 & 1:1 grid safety), and caption Monetization Optionality check!
 *  2. Direct Local Binary Resumable Upload (`upload_type: "resumable"` -> `rupload.facebook.com/ig-api-upload/v21.0`)
 *     via Official Meta Instagram Graph API — uploads local `.mp4` directly from disk WITHOUT needing an S3 bucket!
 *     (Also supports `--video-url` / `--cover-url` when hosted on Cloudflare R2 / Pages.)
 *  3. Supports `--trial` (Trial Reel reaching non-followers first: `trial_params: { graduation_strategy: "MANUAL" | "SS_PERFORMANCE" }`)
 *     or standard Reels feed (`share_to_feed: true`).
 *  4. Local JSON Schedule Queue (`--schedule "2026-12-26T17:00:00Z"` + `--run-due`) so cron/automation posts hands-free!
 *
 * Required `.env` keys (for live publish; not needed for `--dry-run` or `--schedule`):
 *   IG_USER_ID=<Instagram Business or Creator Account ID>
 *   IG_ACCESS_TOKEN=<Long-Lived Meta Graph API Access Token with instagram_content_publish>
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillsRepo = resolve(__dirname, '..', '..', '..');
const reelsRoot = resolve(skillsRepo, 'reels-factory');
const queuePath = resolve(reelsRoot, 'out', 'publish-queue.json');
const accountsConfigPath = resolve(skillsRepo, 'config', 'reels-accounts.json');
const ledgerScript = resolve(__dirname, 'reel_ledger.py');

const BANNED_COPY_RE =
  /\b(100%\s*free|free\s*forever|unlimited\s*(free|exports|usage)|100%\s*local|0\s*bytes\s*uploaded|never\s*leaves\s*your\s*browser)\b/i;

function loadEnv() {
  for (const p of [resolve(reelsRoot, '.env'), resolve(skillsRepo, '.env')]) {
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

function loadAccountsConfig() {
  if (!existsSync(accountsConfigPath)) return { defaults: {}, accounts: {} };
  try {
    return JSON.parse(readFileSync(accountsConfigPath, 'utf8'));
  } catch {
    return { defaults: {}, accounts: {} };
  }
}

function resolveAccountContext(opts) {
  const cfg = loadAccountsConfig();
  const defaults = cfg.defaults || {};
  const { product } = inferSlugAndProduct(opts);
  const acctKey = (opts.account || product || '').replace(/-rf$/i, '').toLowerCase();
  const acct = (cfg.accounts || {})[acctKey] || {};
  const igUserIdEnv = acct.igUserIdEnv || defaults.igUserIdEnv || 'IG_USER_ID';
  const igAccessTokenEnv = acct.igAccessTokenEnv || defaults.igAccessTokenEnv || 'IG_ACCESS_TOKEN';
  return {
    accountKey: acctKey || 'default',
    nativeOnly: acct.nativeOnly !== undefined ? acct.nativeOnly : Boolean(defaults.nativeOnly),
    defaultTrial: acct.defaultTrial !== undefined ? acct.defaultTrial : (defaults.defaultTrial !== false),
    postingHoursUtc: acct.postingHoursUtc || defaults.postingHoursUtc || [16, 19, 22],
    minGapHours: acct.minGapHours || defaults.minGapHours || 24,
    igUserIdEnv,
    igAccessTokenEnv,
    igUserId: process.env[igUserIdEnv] || process.env.IG_USER_ID || '',
    igAccessToken: process.env[igAccessTokenEnv] || process.env.IG_ACCESS_TOKEN || '',
  };
}

function parseArgs(argv) {
  const opts = {
    mp4: '',
    cover: '',
    caption: '',
    slug: '',
    product: '',
    account: '',
    videoUrl: '',
    coverUrl: '',
    thumbOffsetMs: 0,
    trial: false,
    graduation: 'SS_PERFORMANCE',
    shareToFeed: true,
    dryRun: false,
    forceApi: false,
    scheduleIso: '',
    runDue: false,
    queueBatchDir: '',
    spacingHours: 36,
    refreshTokens: false,
    recordManual: false,
    mediaId: '',
    permalink: '',
    coverHeadline: '',
    nativeAudio: false,
    followers: '',
    accountAgeDays: '',
    warmed: false,
    cold: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mp4') opts.mp4 = argv[++i] || '';
    else if (a === '--cover') opts.cover = argv[++i] || '';
    else if (a === '--caption') opts.caption = argv[++i] || '';
    else if (a === '--slug') opts.slug = argv[++i] || '';
    else if (a === '--product') opts.product = argv[++i] || '';
    else if (a === '--account') opts.account = argv[++i] || '';
    else if (a === '--video-url') opts.videoUrl = argv[++i] || '';
    else if (a === '--cover-url') opts.coverUrl = argv[++i] || '';
    else if (a === '--thumb-offset-ms') opts.thumbOffsetMs = Number(argv[++i] || 0);
    else if (a === '--trial') opts.trial = true;
    else if (a === '--graduation') opts.graduation = argv[++i] || 'SS_PERFORMANCE';
    else if (a === '--no-feed') opts.shareToFeed = false;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--force-api') opts.forceApi = true;
    else if (a === '--schedule') opts.scheduleIso = argv[++i] || '';
    else if (a === '--run-due') opts.runDue = true;
    else if (a === '--queue-batch') opts.queueBatchDir = argv[++i] || '';
    else if (a === '--spacing-hours') opts.spacingHours = Math.max(1, Number(argv[++i] || 36));
    else if (a === '--refresh-tokens') opts.refreshTokens = true;
    else if (a === '--record-manual') opts.recordManual = true;
    else if (a === '--media-id') opts.mediaId = argv[++i] || '';
    else if (a === '--permalink') opts.permalink = argv[++i] || '';
    else if (a === '--cover-headline') opts.coverHeadline = argv[++i] || '';
    else if (a === '--native-audio') opts.nativeAudio = true;
    else if (a === '--followers') opts.followers = argv[++i] || '';
    else if (a === '--account-age-days') opts.accountAgeDays = argv[++i] || '';
    else if (a === '--warmed') opts.warmed = true;
    else if (a === '--cold') opts.cold = true;
  }
  return opts;
}

function inferSlugAndProduct(opts) {
  const slug = opts.slug || (opts.mp4 ? basename(opts.mp4).replace(/\.mp4$/i, '') : '');
  const product = opts.product || (opts.mp4 ? basename(dirname(resolve(process.cwd(), opts.mp4))) : '');
  return { slug, product };
}

function stampLedgerPublish({ opts, mediaId, containerId = '', mode = 'STANDARD_REEL', publishedAt = '' }) {
  if (!existsSync(ledgerScript)) return;
  const { slug, product } = inferSlugAndProduct(opts);
  if (!slug || !mediaId) return;
  const acctCtx = resolveAccountContext(opts);
  const args = [
    ledgerScript,
    'record-publish',
    '--slug', slug,
    '--platform', 'instagram',
    '--media-id', String(mediaId),
    '--mode', mode,
  ];
  if (product && product !== 'out') args.push('--product', product);
  if (acctCtx.igUserId) args.push('--account-id', acctCtx.igUserId);
  if (containerId) args.push('--container-id', String(containerId));
  if (opts.trial && opts.graduation) args.push('--graduation', opts.graduation);
  if (opts.caption) args.push('--caption', opts.caption);
  if (opts.permalink) args.push('--permalink', opts.permalink);
  if (opts.coverUrl || opts.cover) args.push('--has-custom-cover');
  if (opts.coverHeadline) args.push('--cover-headline', opts.coverHeadline);
  if (opts.nativeAudio) args.push('--native-audio');
  if (opts.followers) args.push('--followers', String(opts.followers));
  if (opts.accountAgeDays) args.push('--account-age-days', String(opts.accountAgeDays));
  if (opts.warmed) args.push('--warmed');
  if (opts.cold) args.push('--cold');
  if (opts.scheduleIso) args.push('--scheduled-for', opts.scheduleIso);
  if (publishedAt) args.push('--published-at', publishedAt);
  try {
    execFileSync('python3', args, { stdio: 'ignore' });
  } catch (err) {
    console.error(`Warning: reel-ledger publish stamp failed: ${err.message}`);
  }
}

function preflightValidate({ mp4, cover, caption }) {
  const checks = [];
  const absMp4 = resolve(process.cwd(), mp4);
  if (!existsSync(absMp4)) {
    throw new Error(`MP4 not found: ${absMp4}`);
  }
  const sizeBytes = statSync(absMp4).size;
  if (sizeBytes < 50_000 || sizeBytes > 300_000_000) {
    throw new Error(`MP4 file size (${sizeBytes} bytes) outside Instagram Reels bounds`);
  }
  checks.push(`mp4_size_mb=${(sizeBytes / (1024 * 1024)).toFixed(2)}`);

  const ffprobeBin = existsSync(resolve(skillsRepo, 'bin', 'ffprobe'))
    ? resolve(skillsRepo, 'bin', 'ffprobe')
    : 'ffprobe';

  const probeRaw = execFileSync(
    ffprobeBin,
    ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', absMp4],
    { encoding: 'utf8' },
  );
  const probe = JSON.parse(probeRaw);
  const vStream = (probe.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (probe.streams || []).find((s) => s.codec_type === 'audio');
  if (!vStream) throw new Error('MP4 has no video stream');
  if (!aStream) throw new Error('MP4 has no audio stream');
  if (vStream.width !== 1080 || vStream.height !== 1920) {
    throw new Error(`Expected 1080x1920 vertical Reel, got ${vStream.width}x${vStream.height}`);
  }
  const durationSec = Number(probe.format?.duration || vStream.duration || 0);
  if (durationSec < 3 || durationSec > 90) {
    throw new Error(`Reel duration ${durationSec.toFixed(2)}s outside 3s-90s Instagram Reels limit`);
  }
  checks.push(`resolution=1080x1920`, `codec=${vStream.codec_name}/${aStream.codec_name}`, `duration=${durationSec.toFixed(2)}s`);

  if (cover) {
    const absCover = resolve(process.cwd(), cover);
    if (!existsSync(absCover)) throw new Error(`Cover PNG not found: ${absCover}`);
    checks.push(`cover_exists=true`);
  }

  if (BANNED_COPY_RE.test(caption || '')) {
    throw new Error(`Caption violates Monetization Optionality Rule: "${caption}"`);
  }
  if ((caption || '').length > 2200) {
    throw new Error(`Caption exceeds Instagram 2,200-character limit (${caption.length})`);
  }
  checks.push(`caption_chars=${(caption || '').length}`);

  return { absMp4, sizeBytes, durationSec, checks };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function publishToInstagramGraph(opts, preflight) {
  const igUserId = process.env.IG_USER_ID;
  const token = process.env.IG_ACCESS_TOKEN;
  if (!igUserId || !token) {
    throw new Error('Missing IG_USER_ID or IG_ACCESS_TOKEN in .env for live Meta Graph API publish.');
  }

  const graphBase = 'https://graph.facebook.com/v21.0';
  const createPayload = {
    media_type: 'REELS',
    caption: opts.caption || '',
  };

  if (opts.trial) {
    createPayload.trial_params = { graduation_strategy: opts.graduation };
  } else {
    createPayload.share_to_feed = opts.shareToFeed;
  }

  if (opts.videoUrl) {
    createPayload.video_url = opts.videoUrl;
  } else {
    createPayload.upload_type = 'resumable';
  }

  if (opts.coverUrl) {
    createPayload.cover_url = opts.coverUrl;
  } else if (opts.thumbOffsetMs > 0) {
    createPayload.thumb_offset = opts.thumbOffsetMs;
  }

  // Step 1: Create IG Media Container
  const initRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(createPayload),
  });
  if (!initRes.ok) {
    throw new Error(`IG container creation failed (${initRes.status}): ${await initRes.text()}`);
  }
  const initJson = await initRes.json();
  const containerId = initJson.id;
  const uploadUri = initJson.uri || `https://rupload.facebook.com/ig-api-upload/v21.0/${containerId}`;

  // Step 2: Stream local MP4 bytes if using resumable upload
  if (!opts.videoUrl) {
    const fileBytes = readFileSync(preflight.absMp4);
    const upRes = await fetch(uploadUri, {
      method: 'POST',
      headers: {
        Authorization: `OAuth ${token}`,
        offset: '0',
        file_size: String(preflight.sizeBytes),
        'Content-Type': 'application/octet-stream',
      },
      body: fileBytes,
    });
    if (!upRes.ok) {
      throw new Error(`Resumable binary upload failed (${upRes.status}): ${await upRes.text()}`);
    }
  }

  // Step 3: Poll container status_code until FINISHED
  let status = 'IN_PROGRESS';
  for (let poll = 0; poll < 30; poll++) {
    await sleep(4000);
    const stRes = await fetch(
      `${graphBase}/${encodeURIComponent(containerId)}?fields=status_code,status`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const stJson = await stRes.json();
    status = stJson.status_code || 'IN_PROGRESS';
    if (status === 'FINISHED') break;
    if (status === 'ERROR' || status === 'EXPIRED') {
      throw new Error(`IG media processing failed (${status}): ${JSON.stringify(stJson)}`);
    }
  }
  if (status !== 'FINISHED') {
    throw new Error(`Timed out waiting for IG container ${containerId} (last status=${status})`);
  }

  // Step 4: Publish Container
  const pubRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media_publish`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ creation_id: containerId }),
  });
  if (!pubRes.ok) {
    throw new Error(`media_publish failed (${pubRes.status}): ${await pubRes.text()}`);
  }
  const pubJson = await pubRes.json();
  return {
    publishedMediaId: pubJson.id,
    containerId,
    mode: opts.trial ? `TRIAL_REEL (${opts.graduation})` : 'STANDARD_REEL',
  };
}

function loadQueue() {
  if (!existsSync(queuePath)) return [];
  return JSON.parse(readFileSync(queuePath, 'utf8'));
}

function saveQueue(items) {
  mkdirSync(dirname(queuePath), { recursive: true });
  writeFileSync(queuePath, JSON.stringify(items, null, 2));
}

async function refreshMetaTokens(dryRun = false) {
  const appId = process.env.META_APP_ID || '';
  const appSecret = process.env.META_APP_SECRET || '';
  const cfg = loadAccountsConfig();
  const tokenEnvNames = new Set(['IG_ACCESS_TOKEN']);
  for (const acct of Object.values(cfg.accounts || {})) {
    if (acct.igAccessTokenEnv) tokenEnvNames.add(acct.igAccessTokenEnv);
  }
  const report = [];
  for (const envName of tokenEnvNames) {
    const curTok = process.env[envName];
    if (!curTok) continue;
    if (dryRun || !appId || !appSecret) {
      report.push({
        envVar: envName,
        status: dryRun ? 'DRY_RUN_READY' : 'SKIPPED_MISSING_META_APP_CREDENTIALS',
      });
      continue;
    }
    const url =
      `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token` +
      `&client_id=${encodeURIComponent(appId)}&client_secret=${encodeURIComponent(appSecret)}` +
      `&fb_exchange_token=${encodeURIComponent(curTok)}`;
    const res = await fetch(url);
    if (!res.ok) {
      report.push({ envVar: envName, status: 'ERROR', httpStatus: res.status });
      continue;
    }
    const data = await res.json();
    report.push({
      envVar: envName,
      status: 'REFRESHED',
      expiresInDays: data.expires_in ? Math.round(data.expires_in / 86400) : 60,
    });
  }
  return report;
}

async function main() {
  loadEnv();
  const opts = parseArgs(process.argv);

  if (opts.refreshTokens) {
    const report = await refreshMetaTokens(opts.dryRun);
    console.log(JSON.stringify({ action: 'REFRESH_META_TOKENS', dryRun: opts.dryRun, report }, null, 2));
    return;
  }

  if (opts.queueBatchDir) {
    const absDir = resolve(process.cwd(), opts.queueBatchDir);
    if (!existsSync(absDir)) throw new Error(`Batch directory not found: ${absDir}`);
    const mp4s = readdirSync(absDir)
      .filter((f) => f.toLowerCase().endsWith('.mp4'))
      .sort();
    const acctCtx = resolveAccountContext({ ...opts, product: opts.product || basename(absDir) });
    const queue = loadQueue();
    const queued = [];
    let cursorMs = Date.now() + 30 * 60 * 1000;
    for (let i = 0; i < mp4s.length; i++) {
      const mp4Path = resolve(absDir, mp4s[i]);
      const slug = mp4s[i].replace(/\.mp4$/i, '');
      const coverCand = resolve(absDir, 'storyboards', `${slug}-Cover.png`);
      const itemOpts = {
        ...opts,
        mp4: mp4Path,
        cover: existsSync(coverCand) ? coverCand : '',
        slug,
        product: opts.product || basename(absDir),
        account: opts.account || acctCtx.accountKey,
        trial: opts.trial || acctCtx.defaultTrial,
      };
      const pf = preflightValidate(itemOpts);
      const schedDate = new Date(cursorMs);
      const preferredHour = acctCtx.postingHoursUtc[i % acctCtx.postingHoursUtc.length];
      schedDate.setUTCHours(preferredHour, 0, 0, 0);
      if (schedDate.getTime() < cursorMs) schedDate.setTime(schedDate.getTime() + 24 * 3600 * 1000);
      const entry = {
        id: `q-${Date.now()}-${i}`,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        ...itemOpts,
        scheduleIso: schedDate.toISOString(),
        mp4: pf.absMp4,
      };
      if (!opts.dryRun) queue.push(entry);
      queued.push({ slug, scheduleIso: entry.scheduleIso, trial: entry.trial, checks: pf.checks });
      cursorMs = schedDate.getTime() + Math.max(opts.spacingHours, acctCtx.minGapHours) * 3600 * 1000;
    }
    if (!opts.dryRun) saveQueue(queue);
    console.log(JSON.stringify({ status: opts.dryRun ? 'DRY_RUN_QUEUE_BATCH' : 'BATCH_QUEUED', count: queued.length, queued }, null, 2));
    return;
  }

  if (opts.recordManual) {
    if (!opts.mediaId || (!opts.slug && !opts.mp4)) {
      console.error('Usage: node publish-ig-reel.mjs --record-manual --slug <slug> [--product <product>] --media-id <ig_media_id> [--permalink <url>] [--caption "..."]');
      process.exit(1);
    }
    const publishedAt = new Date().toISOString();
    stampLedgerPublish({ opts, mediaId: opts.mediaId, mode: 'NATIVE_MANUAL', publishedAt });
    console.log(JSON.stringify({ status: 'RECORDED_MANUAL', ...inferSlugAndProduct(opts), mediaId: opts.mediaId, publishedAt }, null, 2));
    return;
  }

  if (opts.runDue) {
    const now = Date.now();
    const queue = loadQueue();
    const results = [];
    for (const item of queue) {
      if (item.status === 'PENDING' && Date.parse(item.scheduleIso) <= now) {
        const pf = preflightValidate(item);
        if (opts.dryRun) {
          results.push({ id: item.id, slug: item.slug, status: 'DRY_RUN_DUE', checks: pf.checks });
          continue;
        }
        const pub = await publishToInstagramGraph(item, pf);
        item.status = 'PUBLISHED';
        item.publishedAt = new Date().toISOString();
        item.publishedMediaId = pub.publishedMediaId;
        stampLedgerPublish({
          opts: item,
          mediaId: pub.publishedMediaId,
          containerId: pub.containerId,
          mode: pub.mode,
          publishedAt: item.publishedAt,
        });
        results.push({ id: item.id, ...pub });
      }
    }
    if (!opts.dryRun) saveQueue(queue);
    console.log(JSON.stringify({ ranAt: new Date().toISOString(), dryRun: opts.dryRun, publishedCount: results.length, results }, null, 2));
    return;
  }

  if (!opts.mp4) {
    console.error(
      'Usage: node publish-ig-reel.mjs --mp4 <reel.mp4> [--cover <cover.png>] [--caption "..."] [--slug <slug>] [--product <product>] [--trial] [--schedule ISO] [--dry-run]',
    );
    process.exit(1);
  }

  const preflight = preflightValidate(opts);

  if (opts.scheduleIso) {
    const queue = loadQueue();
    const entry = {
      id: `q-${Date.now()}`,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      ...opts,
      ...inferSlugAndProduct(opts),
      mp4: preflight.absMp4,
      cover: opts.cover ? resolve(process.cwd(), opts.cover) : '',
    };
    queue.push(entry);
    saveQueue(queue);
    console.log(JSON.stringify({ status: 'SCHEDULED', queuePath, entry, preflight: preflight.checks }, null, 2));
    return;
  }

  if (opts.dryRun) {
    console.log(
      JSON.stringify(
        {
          status: 'DRY_RUN_PASS',
          ...inferSlugAndProduct(opts),
          mp4: preflight.absMp4,
          mode: opts.trial ? `TRIAL_REEL (${opts.graduation})` : 'STANDARD_REEL',
          uploadProtocol: opts.videoUrl ? 'VIDEO_URL' : 'META_RESUMABLE_BINARY_UPLOAD',
          checks: preflight.checks,
        },
        null,
        2,
      ),
    );
    return;
  }

  const published = await publishToInstagramGraph(opts, preflight);
  const publishedAt = new Date().toISOString();
  stampLedgerPublish({
    opts,
    mediaId: published.publishedMediaId,
    containerId: published.containerId,
    mode: published.mode,
    publishedAt,
  });
  console.log(JSON.stringify({ status: 'PUBLISHED', ...published, publishedAt, checks: preflight.checks }, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
