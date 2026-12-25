import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

/**
 * Parses a 48kHz stereo 16-bit PCM WAV buffer into normalized Float32Array [-1, 1] + data chunk offset.
 */
export function parseWavS16Stereo(wavBuf) {
  let offset = 12;
  let dataStart = 44;
  let dataLen = Math.max(0, wavBuf.length - 44);
  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      dataStart = offset + 8;
      dataLen = Math.min(chunkSize, wavBuf.length - dataStart);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  const numSamples = Math.floor(dataLen / 2);
  const floats = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    floats[i] = wavBuf.readInt16LE(dataStart + i * 2) / 32768.0;
  }
  return { floats, headerBuf: wavBuf.subarray(0, dataStart), numSamples };
}

export function encodeWavS16Stereo(headerBuf, floats) {
  const out = Buffer.allocUnsafe(headerBuf.length + floats.length * 2);
  headerBuf.copy(out, 0);
  for (let i = 0; i < floats.length; i++) {
    const clamped = Math.max(-1, Math.min(0.999969, floats[i]));
    out.writeInt16LE(Math.round(clamped * 32767), headerBuf.length + i * 2);
  }
  return out;
}

/**
 * Exact ITU-R BS.1770-4 K-Weighted Integrated Loudness (LUFS) & Peak Analyzer @ 48 kHz Stereo.
 */
export function measureItu1770LufsFromFloatsStereo(samples) {
  const numFrames = Math.floor(samples.length / 2);
  if (numFrames < 4800) {
    return { integratedLufs: -70, peakDbfs: -90, numFrames };
  }

  // ITU-R BS.1770-4 standardized biquad coefficients for Fs = 48000 Hz
  const s1_b0 = 1.53512485958697;
  const s1_b1 = -2.69169618940638;
  const s1_b2 = 1.19839281085285;
  const s1_a1 = -1.69065929318241;
  const s1_a2 = 0.73248077421585;

  const s2_b0 = 1.0;
  const s2_b1 = -2.0;
  const s2_b2 = 1.0;
  const s2_a1 = -1.99004745483398;
  const s2_a2 = 0.99007225036621;

  const kwSqSum = new Float32Array(numFrames);
  let maxAbs = 1e-9;

  for (let ch = 0; ch < 2; ch++) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    let u1 = 0, u2 = 0, v1 = 0, v2 = 0;
    for (let n = 0; n < numFrames; n++) {
      const x0 = samples[n * 2 + ch];
      const ax = Math.abs(x0);
      if (ax > maxAbs) maxAbs = ax;

      const y0 = s1_b0 * x0 + s1_b1 * x1 + s1_b2 * x2 - s1_a1 * y1 - s1_a2 * y2;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = y0;

      const v0 = s2_b0 * y0 + s2_b1 * u1 + s2_b2 * u2 - s2_a1 * v1 - s2_a2 * v2;
      u2 = u1;
      u1 = y0;
      v2 = v1;
      v1 = v0;

      kwSqSum[n] += v0 * v0;
    }
  }

  const blockSize = 19200; // 400ms @ 48kHz
  const stepSize = 4800; // 100ms step (75% overlap)
  const blockEnergies = [];

  if (numFrames <= blockSize) {
    let s = 0;
    for (let i = 0; i < numFrames; i++) s += kwSqSum[i];
    blockEnergies.push(s / numFrames);
  } else {
    for (let start = 0; start + blockSize <= numFrames; start += stepSize) {
      let s = 0;
      const end = start + blockSize;
      for (let i = start; i < end; i++) s += kwSqSum[i];
      blockEnergies.push(s / blockSize);
    }
  }

  const absThresh = Math.pow(10, (-70.0 + 0.691) / 10);
  const absGated = blockEnergies.filter((e) => e > absThresh);
  if (absGated.length === 0) {
    return {
      integratedLufs: -70,
      peakDbfs: Number((20 * Math.log10(maxAbs)).toFixed(2)),
      numFrames,
    };
  }

  const absMean = absGated.reduce((a, b) => a + b, 0) / absGated.length;
  const relThresh = absMean * 0.1;
  const relGated = absGated.filter((e) => e > relThresh);
  const chosen = relGated.length > 0 ? relGated : absGated;
  const finalMean = chosen.reduce((a, b) => a + b, 0) / chosen.length;

  const integratedLufs = Number((-0.691 + 10 * Math.log10(Math.max(1e-12, finalMean))).toFixed(2));
  const peakDbfs = Number((20 * Math.log10(maxAbs)).toFixed(2));

  return { integratedLufs, peakDbfs, numFrames };
}

export function decodeMp4AudioToWavFloats(bin, prefix, env, cwd, mp4Path) {
  const tmpWav = resolve(tmpdir(), `rf_lufs_${process.pid}_${Date.now()}.wav`);
  const res = spawnSync(
    bin,
    [...prefix, '-y', '-hide_banner', '-i', mp4Path, '-vn', '-ac', '2', '-ar', '48000', tmpWav],
    { cwd, env, encoding: 'utf8' },
  );
  const stderrText = `${res.stdout || ''}\n${res.stderr || ''}`;
  const hasAudioStream = /Stream #\d+:\d+.*Audio:/i.test(stderrText) && existsSync(tmpWav);
  if (!hasAudioStream) {
    if (existsSync(tmpWav)) rmSync(tmpWav, { force: true });
    return { hasAudioStream: false, floats: new Float32Array(0), headerBuf: Buffer.alloc(0), stderrText };
  }
  const wavBuf = readFileSync(tmpWav);
  rmSync(tmpWav, { force: true });
  const parsed = parseWavS16Stereo(wavBuf);
  return { hasAudioStream: true, ...parsed, stderrText };
}

export { writeFileSync };
