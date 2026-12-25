import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const sfxDir = resolve(__dirname, '..', 'public', 'audio', 'sfx');
const bedsDir = resolve(__dirname, '..', 'public', 'audio', 'beds');
mkdirSync(sfxDir, { recursive: true });
mkdirSync(bedsDir, { recursive: true });

const SAMPLE_RATE = 44100;

function seededNoise(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  writeFileSync(filePath, buf);
}

// 1. pop.wav — Soft UI card pop (100ms pitch-sweep sine)
{
  const dur = 0.1;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 260 + 420 * Math.exp(-t * 38);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.sin(Math.min(1, t / 0.008) * (Math.PI / 2)) * Math.exp(-t * 36);
    out[i] = Math.sin(phase) * env * 0.7;
  }
  writeWav(resolve(sfxDir, 'pop.wav'), out);
}

// 2. whoosh.wav — Smooth camera/whip-pan whoosh (380ms filtered swell)
{
  const dur = 0.38;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const u = t / dur;
    const noise = seededNoise(i + 101);
    const alpha = 0.035 + 0.17 * Math.sin(u * Math.PI);
    lp += alpha * (noise - lp);
    const env = Math.sin(u * Math.PI) ** 1.6;
    out[i] = lp * env * 0.82;
  }
  writeWav(resolve(sfxDir, 'whoosh.wav'), out);
}

// 3. click.wav — Crisp tactile pointer click (50ms transient)
{
  const dur = 0.05;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 115);
    out[i] = (Math.sin(2 * Math.PI * 1450 * t) * 0.62 + seededNoise(i + 503) * 0.38) * env * 0.82;
  }
  writeWav(resolve(sfxDir, 'click.wav'), out);
}

// 4. ding.wav — Warm major-fifth success chime (550ms)
{
  const dur = 0.55;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.006) * Math.exp(-t * 6.5);
    const tone =
      Math.sin(2 * Math.PI * 587.33 * t) * 0.55 +
      Math.sin(2 * Math.PI * 880.0 * t) * 0.35 +
      Math.sin(2 * Math.PI * 1174.66 * t) * 0.15;
    out[i] = tone * env * 0.65;
  }
  writeWav(resolve(sfxDir, 'ding.wav'), out);
}

// 5. notification.wav — Crisp two-note iMessage / Slack DM ping (340ms)
{
  const dur = 0.34;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const note1 = t < 0.14 ? Math.sin(2 * Math.PI * 783.99 * t) * Math.exp(-t * 16) : 0;
    const t2 = Math.max(0, t - 0.11);
    const note2 = t >= 0.11 ? Math.sin(2 * Math.PI * 1046.5 * t2) * Math.exp(-t2 * 11) : 0;
    out[i] = (note1 + note2) * 0.58;
  }
  writeWav(resolve(sfxDir, 'notification.wav'), out);
}

// 6. tick.wav — Sharp clock / 3-2-1 countdown tick (40ms)
{
  const dur = 0.04;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 160);
    out[i] = Math.sin(2 * Math.PI * 2200 * t) * env * 0.65;
  }
  writeWav(resolve(sfxDir, 'tick.wav'), out);
}

// 7. buzzer.wav — Low punchy reject / paywall-trap thud (280ms)
{
  const dur = 0.28;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 9.5);
    const saw = 2 * ((115 * t) % 1) - 1;
    const sub = Math.sin(2 * Math.PI * 82 * t);
    out[i] = (saw * 0.35 + sub * 0.65) * env * 0.62;
  }
  writeWav(resolve(sfxDir, 'buzzer.wav'), out);
}

// 8. riser.wav — 360ms anticipation swell before reveal
{
  const dur = 0.36;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const u = t / dur;
    const freq = 220 + 680 * (u * u);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = u ** 2.1 * (1 - Math.max(0, (u - 0.92) / 0.08));
    out[i] = (Math.sin(phase) * 0.55 + seededNoise(i + 907) * 0.25) * env * 0.6;
  }
  writeWav(resolve(sfxDir, 'riser.wav'), out);
}

// 9. shutter.wav — Crisp stamp / screenshot snap (85ms)
{
  const dur = 0.085;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const burst1 = Math.exp(-t * 95) * seededNoise(i + 1301);
    const t2 = Math.max(0, t - 0.032);
    const burst2 = t >= 0.032 ? Math.exp(-t2 * 110) * seededNoise(i + 2401) : 0;
    out[i] = (burst1 * 0.7 + burst2 * 0.55) * 0.75;
  }
  writeWav(resolve(sfxDir, 'shutter.wav'), out);
}

// ============================================================================
// CONTINUOUS RHYTHMIC BACKGROUND MUSIC BEDS (28s @ 44.1kHz)
// Eliminates sterile 0.00 digital silence underneath TTS voiceovers!
// ============================================================================

function softKick(beatAge) {
  if (beatAge < 0 || beatAge > 0.18) return 0;
  const freq = 54 + 110 * Math.exp(-beatAge * 36);
  return Math.sin(2 * Math.PI * freq * beatAge) * Math.exp(-beatAge * 18) * 0.48;
}

function crispHat(stepAge, seedBase, idx) {
  if (stepAge < 0 || stepAge > 0.045) return 0;
  return seededNoise(seedBase + idx) * Math.exp(-stepAge * 90) * 0.16;
}

function rimSnap(beatAge, idx) {
  if (beatAge < 0 || beatAge > 0.055) return 0;
  const tone = Math.sin(2 * Math.PI * 820 * beatAge) * 0.45 + seededNoise(9900 + idx) * 0.55;
  return tone * Math.exp(-beatAge * 72) * 0.24;
}

// Bed 1: lofi-groove-bed.wav — 94 BPM warm Rhodes 7th chords + soft kick/rim + subtle vinyl warmth
{
  const dur = 28.0;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const bpm = 94;
  const beatSec = 60 / bpm;
  // Dm7 -> G7 -> Cmaj7 -> Am7 warm jazz-hop progression (low-mid frequencies stay under vocal clarity band!)
  const chords = [
    [146.83, 174.61, 220.0, 261.63],
    [130.81, 164.81, 196.0, 246.94],
    [130.81, 164.81, 196.0, 246.94],
    [110.0, 164.81, 196.0, 220.0],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatSec;
    const beatIdx = Math.floor(beatFloat);
    const beatAge = (beatFloat - beatIdx) * beatSec;
    const barIdx = Math.floor(beatIdx / 4) % chords.length;
    const chord = chords[barIdx];

    // Sidechain duck on kick beats (0 and 2)
    const isKick = beatIdx % 2 === 0;
    const isSnare = beatIdx % 2 === 1;
    const sidechain = isKick ? 0.55 + 0.45 * Math.min(1, beatAge / 0.16) : 1.0;

    let pad = 0;
    for (const f of chord) {
      pad += Math.sin(2 * Math.PI * f * t + 0.25 * Math.sin(2 * Math.PI * 3.2 * t)) * 0.12;
    }
    const bass = Math.sin(2 * Math.PI * (chord[0] * 0.5) * t) * 0.22 * sidechain;

    const subStep = (beatFloat * 2) % 1;
    const stepAge = subStep * (beatSec / 2);
    const hat = crispHat(stepAge, 3000, i);
    const kick = isKick ? softKick(beatAge) : 0;
    const rim = isSnare ? rimSnap(beatAge, i) : 0;
    const vinyl = seededNoise(i * 3 + 7) * 0.012;

    out[i] = (pad * sidechain + bass + kick + rim + hat + vinyl) * 0.72;
  }
  writeWav(resolve(bedsDir, 'lofi-groove-bed.wav'), out);
}

// Bed 2: tense-tick-bed.wav — 118 BPM modern documentary / experiment pulse (sub-bass + muted pluck arp + 16th hats)
{
  const dur = 28.0;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const bpm = 118;
  const beatSec = 60 / bpm;
  const arpNotes = [110.0, 130.81, 164.81, 196.0, 164.81, 130.81, 146.83, 164.81];
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatSec;
    const beatIdx = Math.floor(beatFloat);
    const beatAge = (beatFloat - beatIdx) * beatSec;

    const eighthFloat = beatFloat * 2;
    const eighthIdx = Math.floor(eighthFloat);
    const eighthAge = (eighthFloat - eighthIdx) * (beatSec / 2);
    const noteFreq = arpNotes[eighthIdx % arpNotes.length];

    const pluckEnv = Math.min(1, eighthAge / 0.005) * Math.exp(-eighthAge * 13);
    const pluck =
      (Math.sin(2 * Math.PI * noteFreq * t) * 0.7 + Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.2) *
      pluckEnv *
      0.28;

    const sub = Math.sin(2 * Math.PI * 55 * t) * (0.18 + 0.08 * Math.sin(2 * Math.PI * 0.5 * t));
    const kick = softKick(beatAge) * 0.85;
    const sixteenthAge = ((beatFloat * 4) % 1) * (beatSec / 4);
    const hat = crispHat(sixteenthAge, 7100, i) * 0.85;

    out[i] = (pluck + sub + kick + hat) * 0.74;
  }
  writeWav(resolve(bedsDir, 'tense-tick-bed.wav'), out);
}

// Bed 3: upbeat-synth-bed.wav — 112 BPM crisp indie creator groove
{
  const dur = 28.0;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const bpm = 112;
  const beatSec = 60 / bpm;
  const roots = [130.81, 98.0, 110.0, 87.31]; // C -> G -> Am -> F
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatSec;
    const beatIdx = Math.floor(beatFloat);
    const beatAge = (beatFloat - beatIdx) * beatSec;
    const barRoot = roots[Math.floor(beatIdx / 4) % roots.length];

    const offBeatAge = ((beatFloat + 0.5) % 1) * beatSec;
    const stabEnv = Math.min(1, offBeatAge / 0.006) * Math.exp(-offBeatAge * 10);
    const chordStab =
      (Math.sin(2 * Math.PI * barRoot * 2 * t) +
        Math.sin(2 * Math.PI * barRoot * 2.5 * t) * 0.8 +
        Math.sin(2 * Math.PI * barRoot * 3 * t) * 0.7) *
      stabEnv *
      0.13;

    const bassEnv = Math.exp(-beatAge * 7);
    const bass = Math.sin(2 * Math.PI * barRoot * t) * bassEnv * 0.28;
    const kick = beatIdx % 2 === 0 ? softKick(beatAge) : 0;
    const rim = beatIdx % 2 === 1 ? rimSnap(beatAge, i) : 0;
    const hat = crispHat(((beatFloat * 2) % 1) * (beatSec / 2), 5200, i);

    out[i] = (chordStab + bass + kick + rim + hat) * 0.74;
  }
  writeWav(resolve(bedsDir, 'upbeat-synth-bed.wav'), out);
}

console.log(`Generated 9 studio WAV SFX in ${sfxDir} and 3 continuous music beds in ${bedsDir}`);
