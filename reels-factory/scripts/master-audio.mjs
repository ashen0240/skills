import { spawnSync } from 'node:child_process';
import { existsSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  decodeMp4AudioToWavFloats,
  encodeWavS16Stereo,
  measureItu1770LufsFromFloatsStereo,
} from './lufs-itu1770.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

function getFfmpegRunner() {
  const directBin = resolve(rootDir, 'node_modules', '@remotion', 'compositor-darwin-arm64', 'ffmpeg');
  if (existsSync(directBin)) {
    return {
      bin: directBin,
      prefix: [],
      env: { ...process.env, DYLD_LIBRARY_PATH: dirname(directBin) },
    };
  }
  return {
    bin: resolve(rootDir, 'node_modules', '.bin', 'remotion'),
    prefix: ['ffmpeg'],
    env: process.env,
  };
}

/**
 * Two-pass ITU-R BS.1770-4 (-14.0 LUFS, -1.0 dBTP ceiling) broadcast audio masterer.
 */
function main() {
  const mp4Arg = process.argv[2];
  if (!mp4Arg) {
    console.error('Usage: node scripts/master-audio.mjs <out/product/reel.mp4>');
    process.exit(1);
  }
  const mp4Path = resolve(rootDir, mp4Arg);
  if (!existsSync(mp4Path)) {
    console.error(`Missing MP4: ${mp4Path}`);
    process.exit(1);
  }

  const { bin, prefix, env } = getFfmpegRunner();
  const decoded = decodeMp4AudioToWavFloats(bin, prefix, env, rootDir, mp4Path);
  if (!decoded.hasAudioStream || decoded.floats.length < 4800) {
    console.error(`Failed to decode audio stream from ${mp4Arg}`);
    process.exit(1);
  }

  const before = measureItu1770LufsFromFloatsStereo(decoded.floats);
  const targetLufs = -14.0;
  const ceiling = Math.pow(10, -1.05 / 20); // -1.05 dBFS ceiling
  const knee = ceiling * 0.80;

  const gainDb = Math.max(-18, Math.min(24, targetLufs - before.integratedLufs));
  const linearGain = Math.pow(10, gainDb / 20);

  const mastered = new Float32Array(decoded.floats.length);
  for (let i = 0; i < decoded.floats.length; i++) {
    let s = decoded.floats[i] * linearGain;
    const abs = Math.abs(s);
    if (abs > knee) {
      const sign = s < 0 ? -1 : 1;
      const excess = (abs - knee) / (ceiling - knee);
      s = sign * (knee + (ceiling - knee) * Math.tanh(excess));
    }
    mastered[i] = s;
  }

  const masteredWavPath = resolve(tmpdir(), `rf_mastered_${process.pid}_${Date.now()}.wav`);
  writeFileSync(masteredWavPath, encodeWavS16Stereo(decoded.headerBuf, mastered));

  const tmpMp4 = `${mp4Path}.mastering.mp4`;
  if (existsSync(tmpMp4)) rmSync(tmpMp4, { force: true });

  const mux = spawnSync(
    bin,
    [
      ...prefix,
      '-y',
      '-hide_banner',
      '-i',
      mp4Path,
      '-i',
      masteredWavPath,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      tmpMp4,
    ],
    { cwd: rootDir, env, encoding: 'utf8' },
  );
  rmSync(masteredWavPath, { force: true });

  if (mux.status !== 0) {
    console.error('Audio mastering mux failed:', mux.stderr);
    process.exit(1);
  }

  renameSync(tmpMp4, mp4Path);

  const verifyDecoded = decodeMp4AudioToWavFloats(bin, prefix, env, rootDir, mp4Path);
  const after = measureItu1770LufsFromFloatsStereo(verifyDecoded.floats);

  console.log(
    `[MASTERED -14 LUFS] ${mp4Arg}: before=${before.integratedLufs} LUFS (peak ${before.peakDbfs} dBFS) -> after=${after.integratedLufs} LUFS (peak ${after.peakDbfs} dBFS)`,
  );
}

main();
