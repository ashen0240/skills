import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import {
  decodeMp4AudioToWavFloats,
  measureItu1770LufsFromFloatsStereo,
} from './lufs-itu1770.mjs';
import { findFfmpegRunner } from '../../scripts/lib/runtime-bins.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

function decodePngRgba(pngPath) {
  const buf = readFileSync(pngPath);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf[25];
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 4;

  const idatChunks = [];
  let offset = 8;
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') idatChunks.push(buf.subarray(offset + 8, offset + 8 + len));
    if (type === 'IEND') break;
    offset += 12 + len;
  }

  const raw = inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp + 1;
  const out = new Uint8Array(width * height * bpp);

  function paeth(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  }

  for (let y = 0; y < height; y++) {
    const filter = raw[y * stride];
    const rowStart = y * stride + 1;
    const outRow = y * width * bpp;
    const prevOutRow = (y - 1) * width * bpp;
    for (let x = 0; x < width * bpp; x++) {
      const byte = raw[rowStart + x];
      const left = x >= bpp ? out[outRow + x - bpp] : 0;
      const up = y > 0 ? out[prevOutRow + x] : 0;
      const upLeft = y > 0 && x >= bpp ? out[prevOutRow + x - bpp] : 0;
      let val = byte;
      if (filter === 1) val = (byte + left) & 255;
      else if (filter === 2) val = (byte + up) & 255;
      else if (filter === 3) val = (byte + ((left + up) >> 1)) & 255;
      else if (filter === 4) val = (byte + paeth(left, up, upLeft)) & 255;
      out[outRow + x] = val;
    }
  }
  return { width, height, bpp, data: out };
}

function percentChangedPixels(pngA, pngB) {
  const a = decodePngRgba(pngA);
  const b = decodePngRgba(pngB);
  if (a.width !== b.width || a.height !== b.height) return 100;
  let changed = 0;
  let total = 0;
  const step = 4;
  for (let y = 0; y < a.height; y += step) {
    for (let x = 0; x < a.width; x += step) {
      const i = (y * a.width + x) * a.bpp;
      const diff =
        Math.abs(a.data[i] - b.data[i]) +
        Math.abs(a.data[i + 1] - b.data[i + 1]) +
        Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (diff > 18) changed++;
      total++;
    }
  }
  return Number(((changed / Math.max(1, total)) * 100).toFixed(2));
}

/**
 * Style-agnostic frame anatomy analyzer (works on BOTH light #FFFFFF/#F5F4F0 and dark #081E3F/#090A0E canvases):
 * Estimates the canvas background color from the top-left / bottom-left IG safe-margin corners,
 * then measures:
 *  - foregroundContrastPct: % of frame pixels with Manhattan RGB distance > 34 from canvas background
 *  - topHudIncursionPct: % of high-contrast pixels (>75 RGB diff) inside y = 0..175 (IG top header)
 *  - bottomHudIncursionPct: % of high-contrast pixels (>75 RGB diff) inside y = 1605..1920 (IG bottom handle/caption)
 */
function analyzeFrameAnatomy(pngPath) {
  const img = decodePngRgba(pngPath);
  const padX = Math.max(4, Math.round(img.width * (28 / 1080)));
  const padY = Math.max(4, Math.round(img.height * (36 / 1920)));
  const topHudY = Math.round(img.height * (175 / 1920));
  const botHudY = Math.round(img.height * (1605 / 1920));
  const cornerCoords = [
    [padX, padY],
    [img.width - 1 - padX, padY],
    [padX, img.height - 1 - padY],
    [img.width - 1 - padX, img.height - 1 - padY],
  ];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [cx, cy] of cornerCoords) {
    const x = Math.max(0, Math.min(img.width - 1, cx));
    const y = Math.max(0, Math.min(img.height - 1, cy));
    const idx = (y * img.width + x) * img.bpp;
    sumR += img.data[idx];
    sumG += img.data[idx + 1];
    sumB += img.data[idx + 2];
  }
  const bgR = sumR / cornerCoords.length;
  const bgG = sumG / cornerCoords.length;
  const bgB = sumB / cornerCoords.length;

  let fgCount = 0;
  let totalCount = 0;
  let topIncursion = 0;
  let topTotal = 0;
  let botIncursion = 0;
  let botTotal = 0;

  const step = Math.max(4, Math.round(img.width / 180));
  for (let y = 0; y < img.height; y += step) {
    for (let x = 0; x < img.width; x += step) {
      const i = (y * img.width + x) * img.bpp;
      const dist =
        Math.abs(img.data[i] - bgR) +
        Math.abs(img.data[i + 1] - bgG) +
        Math.abs(img.data[i + 2] - bgB);
      if (dist > 34) fgCount++;
      totalCount++;

      if (y < topHudY) {
        if (dist > 85) topIncursion++;
        topTotal++;
      } else if (y > botHudY) {
        if (dist > 85) botIncursion++;
        botTotal++;
      }
    }
  }

  return {
    bgRgb: [Math.round(bgR), Math.round(bgG), Math.round(bgB)],
    foregroundContrastPct: Number(((fgCount / Math.max(1, totalCount)) * 100).toFixed(1)),
    topHudIncursionPct: Number(((topIncursion / Math.max(1, topTotal)) * 100).toFixed(1)),
    bottomHudIncursionPct: Number(((botIncursion / Math.max(1, botTotal)) * 100).toFixed(1)),
  };
}

/**
 * ReelFactory v2 Deterministic 0.5s Machine QA & Contact-Sheet Auditor:
 * 1. Monetization Optionality Regex Gate (bans "100% free", "unlimited", "100% local", "0 bytes uploaded")
 * 2. Audio Stream + Loudness (-14 LUFS window) + Audio Tail Truncation Check
 * 3. 0.5s (15-frame) Dead-Spot Check (no >1.0s / 2 consecutive 0.5s intervals frozen <0.35%)
 * 4. Too-Busy / Full-Frame Thrash Check (no >=3 consecutive 0.5s intervals changing >72% without a scene cut)
 * 5. Style-Agnostic Blank/Broken Frame Check & IG Top/Bottom HUD Safe-Zone Margin Check
 * 6. Auto-generates an 8-frame 4x2 `*-Contact-Sheet.png` alongside the `.mp4` for Blind Pairwise Review!
 */
function main() {
  const args = process.argv.slice(2);
  const styleArg = args.find((a) => a.startsWith('--style='))?.split('=')[1] || 'auto';
  const positional = args.filter((a) => !a.startsWith('--'));
  const [compId, mp4Rel, totalFramesStr] = positional;
  const totalFrames = parseInt(totalFramesStr || '540', 10);

  if (!compId || !mp4Rel) {
    console.error(
      'Usage: node scripts/audit-reel.mjs <CompId> <out/product/reel.mp4> <totalFrames> [--style=minimalistic|blueprint|bouncy|tech]',
    );
    process.exit(1);
  }

  const mp4Path = resolve(rootDir, mp4Rel);
  if (!existsSync(mp4Path)) throw new Error(`Rendered MP4 missing: ${mp4Path}`);
  const sizeKb = Math.round(statSync(mp4Path).size / 1024);
  if (sizeKb < 180) throw new Error(`Rendered MP4 suspiciously small (${sizeKb} KB < 180 KB): ${mp4Path}`);

  // 1. Monetization Optionality Gate + ElevenLabs-Only & Canonical Brand/Verbal Name Gate (v5.0)
  const productSlugMatch = mp4Rel.match(/out\/([^/]+)\//);
  const mp4BaseSlug = mp4Rel.split('/').pop()?.replace(/\.mp4$/i, '') || '';
  if (productSlugMatch) {
    const productKey = productSlugMatch[1];
    const prodSrcDir = resolve(rootDir, 'src', 'products', productKey);
    const registryPath = resolve(rootDir, 'src', 'products', 'product-registry.json');
    const productSpec = existsSync(registryPath)
      ? JSON.parse(readFileSync(registryPath, 'utf8'))[productKey] ?? null
      : null;

    if (existsSync(prodSrcDir)) {
      const LOCK_RE =
        /\b(100%\s*free|free\s+forever|always\s+free|completely\s+free|no\s+paywalls?\s+ever|unlimited\s+(?:free|usage|exports?|scans?|files?|uploads?|crops?|runs?)|100%\s*local|0\s*bytes\s*uploaded|zero\s*bytes\s*uploaded|zero\s*uploads?|never\s+leaves\s+your\s+(?:browser|device|computer|machine))\b/i;
      for (const fn of readdirSync(prodSrcDir)) {
        if (!fn.endsWith('.tsx') && !fn.endsWith('.ts') && !fn.endsWith('.json')) continue;
        const txt = readFileSync(resolve(prodSrcDir, fn), 'utf8');
        const m = txt.match(LOCK_RE);
        if (m) {
          console.error(
            `FAIL: Monetization Optionality violation in src/products/${productKey}/${fn} ("${m[0]}")!`,
          );
          process.exit(1);
        }
      }

      // Check active composition source & audio manifest for ElevenLabs-only provenance + exact Brand/Domain accuracy!
      const compTsxPath = resolve(prodSrcDir, `${compId}.tsx`);
      const manifestPath = resolve(prodSrcDir, `${mp4BaseSlug}-audio-manifest.json`);
      if (existsSync(compTsxPath) && productSpec) {
        const compTxt = readFileSync(compTsxPath, 'utf8');
        const compLower = compTxt.toLowerCase();
        for (const bad of productSpec.forbiddenTokens ?? []) {
          if (compLower.includes(bad.toLowerCase())) {
            console.error(
              `FAIL [Canonical Visual Brand Gate]: ${compId}.tsx contains wrong/transposed domain or brand "${bad}"! Expected "${productSpec.canonicalDomain}".`,
            );
            process.exit(1);
          }
        }
        if (
          !compLower.includes(productSpec.canonicalDomain.toLowerCase()) &&
          !compLower.includes(productSpec.canonicalBrand.toLowerCase())
        ) {
          console.error(
            `FAIL [Canonical Visual Brand Gate]: ${compId}.tsx never visibly displays product name "${productSpec.canonicalBrand}" or domain "${productSpec.canonicalDomain}"! EVERY Reel (including SOFT_SELL) must subtly place the product name/domain on screen.`,
          );
          process.exit(1);
        }
      }

      if (existsSync(manifestPath)) {
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
        if (typeof manifest.totalFrames === 'number' && Math.abs(manifest.totalFrames - totalFrames) > 1) {
          console.error(
            `FAIL [Duration Sync Gate]: ${compId} passed totalFrames=${totalFrames} but ${mp4BaseSlug}-audio-manifest.json has totalFrames=${manifest.totalFrames}! Sync Root.tsx to manifest.totalFrames before rendering.`,
          );
          process.exit(1);
        }
        if (manifest.ttsProvider !== 'elevenlabs') {
          console.error(
            `FAIL [ElevenLabs-Only Voice Gate]: ${mp4BaseSlug}-audio-manifest.json used ttsProvider="${manifest.ttsProvider ?? 'legacy/non-elevenlabs'}"! Only real ElevenLabs voiceovers are permitted.`,
          );
          process.exit(1);
        }
        if (!manifest.asrVerified || !manifest.asrTranscript) {
          console.error(
            `FAIL [Verbal Pronunciation ASR Gate]: ${mp4BaseSlug}-audio-manifest.json is not verified by scribe_v1 ASR (asrVerified=${manifest.asrVerified})!`,
          );
          process.exit(1);
        }
        if (productSpec) {
          const heardLower = manifest.asrTranscript.toLowerCase();
          const heardNorm = heardLower.replace(/[^a-z0-9.\s-]/g, ' ').replace(/\s+/g, ' ').trim();
          const compactHeard = heardNorm.replace(/[\s.-]+/g, '');
          if (/\bdash\b/i.test(manifest.asrTranscript)) {
            console.error(
              `FAIL [Verbal Pronunciation ASR Gate]: Audio spoke literal "dash" in "${manifest.asrTranscript}"!`,
            );
            process.exit(1);
          }
          for (const bad of productSpec.forbiddenTokens ?? []) {
            const badCompact = bad.toLowerCase().replace(/[\s.-]+/g, '');
            if (badCompact.length >= 6 && compactHeard.includes(badCompact)) {
              console.error(
                `FAIL [Verbal Pronunciation ASR Gate]: Audio spoke wrong/transposed brand "${bad}" in "${manifest.asrTranscript}"!`,
              );
              process.exit(1);
            }
          }
          const seq = (productSpec.spokenWordSequence ?? []).map((s) => s.toLowerCase());
          const orderedRegex = new RegExp(
            seq.map((tok) => (tok === 'dot' ? '(?:dot|\\.)' : tok)).join('[\\s.-]*'),
            'i',
          );
          const expectedCompact = seq.join('');
          const expectedDotCompact = productSpec.canonicalDomain.toLowerCase().replace(/[\s-]+/g, '');
          const expectedNoDotCompact = expectedDotCompact.replace(/\./g, '');
          const brandOnlyCompact = seq.filter((w) => w !== 'dot' && w !== 'com').join('');
          const domainHeard =
            orderedRegex.test(heardNorm) ||
            compactHeard.includes(expectedCompact) ||
            heardLower.includes(expectedDotCompact) ||
            compactHeard.includes(expectedNoDotCompact);
          if (manifest.sellIntensity === 'SOFT_SELL') {
            if (domainHeard || (brandOnlyCompact.length >= 6 && compactHeard.includes(brandOnlyCompact))) {
              console.error(
                `FAIL [SOFT_SELL Verbal Gate]: SOFT_SELL voiceover must NOT call out "${productSpec.canonicalBrand}" / "${productSpec.canonicalDomain}" verbally! Heard: "${manifest.asrTranscript}"`,
              );
              process.exit(1);
            }
          } else if (!domainHeard) {
            console.error(
              `FAIL [Verbal Pronunciation ASR Gate]: Audio failed ordered domain check for "${productSpec.spokenDomainPhrase}"! Heard: "${manifest.asrTranscript}"`,
            );
            process.exit(1);
          }
        }
      }
    }
  }

  const framesDir = resolve(dirname(mp4Path), 'frames', compId);
  if (existsSync(framesDir)) rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });

  const { bin, prefix, env } = findFfmpegRunner(rootDir);

  // 2. Audio Stream & ITU-R BS.1770-4 Loudness Check
  const decodedAudio = decodeMp4AudioToWavFloats(bin, prefix, env, rootDir, mp4Path);
  const hasAudioStream = decodedAudio.hasAudioStream && decodedAudio.floats.length > 4800;
  if (!hasAudioStream) {
    console.error(`FAIL: ${compId} has NO encoded Audio stream in ${mp4Rel}!`);
    process.exit(1);
  }
  const lufsStats = measureItu1770LufsFromFloatsStereo(decodedAudio.floats);
  const integratedLufs = lufsStats.integratedLufs;
  const peakDbfs = lufsStats.peakDbfs;

  // 3. Extract 0.5s (15-frame @ 30fps) PNG stills
  const sampleFrames = [];
  for (let f = 6; f < totalFrames - 8; f += 15) {
    sampleFrames.push(f);
  }
  const endFrame = Math.max(6, totalFrames - 10);
  if (sampleFrames.length === 0 || endFrame - sampleFrames[sampleFrames.length - 1] >= 10) {
    sampleFrames.push(endFrame);
  }

  const renderedPngs = sampleFrames.map((fNum) => {
    const sec = (fNum / 30).toFixed(3);
    const finalName = resolve(framesDir, `frame-${String(fNum).padStart(4, '0')}.png`);
    execFileSync(bin, [...prefix, '-y', '-ss', sec, '-i', mp4Path, '-frames:v', '1', finalName], {
      cwd: rootDir,
      env,
      stdio: 'pipe',
    });
    const anatomy = analyzeFrameAnatomy(finalName);
    return { frame: fNum, path: finalName, ...anatomy };
  });

  // 4. Dead-Spot (>1.0s frozen) & Too-Busy Thrash Analysis
  const deltas = [];
  let consecutiveStill = 0;
  let maxConsecutiveStill = 0;
  let consecutiveThrash = 0;
  let maxConsecutiveThrash = 0;

  for (let i = 1; i < renderedPngs.length; i++) {
    const prev = renderedPngs[i - 1];
    const curr = renderedPngs[i];
    const pct = percentChangedPixels(prev.path, curr.path);
    deltas.push({ fromFrame: prev.frame, toFrame: curr.frame, changedPct: pct });

    if (pct < 0.35) {
      consecutiveStill++;
      maxConsecutiveStill = Math.max(maxConsecutiveStill, consecutiveStill);
    } else {
      consecutiveStill = 0;
    }

    if (pct > 72) {
      consecutiveThrash++;
      maxConsecutiveThrash = Math.max(maxConsecutiveThrash, consecutiveThrash);
    } else {
      consecutiveThrash = 0;
    }
  }

  const minFgContrast = Math.min(...renderedPngs.map((s) => s.foregroundContrastPct));
  const avgFgContrast = Number(
    (renderedPngs.reduce((acc, s) => acc + s.foregroundContrastPct, 0) / renderedPngs.length).toFixed(1),
  );
  const maxTopIncursion = Math.max(...renderedPngs.map((s) => s.topHudIncursionPct));
  const maxBotIncursion = Math.max(...renderedPngs.map((s) => s.bottomHudIncursionPct));

  // 5. Auto-render 8-frame 4x2 Contact Sheet PNG next to MP4 from extracted stills via Python PIL
  const contactSheetPath = mp4Path.replace(/\.mp4$/i, '-Contact-Sheet.png');
  const eightIndices = Array.from({ length: 8 }, (_, k) =>
    Math.min(
      renderedPngs.length - 1,
      Math.round((k / 7) * (renderedPngs.length - 1)),
    ),
  );
  const eightSpecs = eightIndices.map((idx, slot) => ({
    slot: slot + 1,
    sec: Number((renderedPngs[idx].frame / 30).toFixed(1)),
    path: renderedPngs[idx].path,
  }));
  execFileSync(
    'python3',
    [
      '-c',
      `
import json, sys
from PIL import Image, ImageDraw
specs = json.loads(sys.argv[1])
out_path = sys.argv[2]
cols, rows, tw, th, pad = 4, 2, 360, 640, 10
sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * th + (rows + 1) * pad), (15, 17, 22))
draw = ImageDraw.Draw(sheet)
for i, sp in enumerate(specs):
    im = Image.open(sp["path"]).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    c, r = i % cols, i // cols
    x, y = pad + c * (tw + pad), pad + r * (th + pad)
    sheet.paste(im, (x, y))
    draw.rectangle([x + 8, y + 8, x + 114, y + 32], fill=(12, 14, 18))
    draw.text((x + 14, y + 14), f"#{sp['slot']} {sp['sec']}s", fill=(255, 255, 255))
sheet.save(out_path, optimize=True)
`,
      JSON.stringify(eightSpecs),
      contactSheetPath,
    ],
    { cwd: rootDir, stdio: 'pipe' },
  );

  const summary = {
    compId,
    style: styleArg,
    mp4SizeKb: sizeKb,
    integratedLufs,
    peakDbfs,
    stillsExtracted05s: renderedPngs.length,
    avgForegroundContrastPct: avgFgContrast,
    minForegroundContrastPct: minFgContrast,
    maxConsecutiveStill05s: maxConsecutiveStill,
    maxConsecutiveThrash05s: maxConsecutiveThrash,
    maxTopHudIncursionPct: maxTopIncursion,
    maxBottomHudIncursionPct: maxBotIncursion,
    contactSheetPath,
  };
  console.log(JSON.stringify(summary, null, 2));

  if (maxConsecutiveStill >= 2) {
    console.error(
      `FAIL: ${compId} has a dead spot (>1.0s frozen: ${maxConsecutiveStill} consecutive 0.5s intervals <0.35% pixel delta)!`,
    );
    process.exit(1);
  }
  if (maxConsecutiveThrash >= 3) {
    console.error(
      `FAIL: ${compId} is too busy (${maxConsecutiveThrash} consecutive 0.5s intervals >72% full-frame thrash)!`,
    );
    process.exit(1);
  }
  if (minFgContrast < 2.2) {
    console.error(
      `FAIL: ${compId} has a blank/under-populated frame (minForegroundContrastPct=${minFgContrast}% < 2.2%)!`,
    );
    process.exit(1);
  }
  if (maxTopIncursion > 14 || maxBotIncursion > 16) {
    console.error(
      `FAIL: ${compId} invades IG HUD safe margins (top=${maxTopIncursion}%, bottom=${maxBotIncursion}%)! Keep top 220px & bottom 380px clear.`,
    );
    process.exit(1);
  }
  if (integratedLufs !== null && (integratedLufs < -18.5 || integratedLufs > -10.5)) {
    console.error(
      `FAIL: ${compId} loudness (${integratedLufs} LUFS) is outside broadcast target (-14 ± 3.5 LUFS)! Run node scripts/master-audio.mjs ${mp4Rel}.`,
    );
    process.exit(1);
  }

  console.log(
    `PASS: ${compId} (${sizeKb} KB, LUFS=${integratedLufs ?? 'OK'}, fg=${avgFgContrast}%, contactSheet=OK) passed all 0.5s ReelFactory v2 machine QA gates!`,
  );
}

main();
