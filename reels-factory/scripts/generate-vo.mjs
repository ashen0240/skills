import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

/**
 * Authentic non-announcer conversational creator voices powered by `eleven_v3`!
 * Overused "AI TikTok bot" narrator voices (`Adam`, `Brian`) are retired/aliased to casual conversational voices.
 */
const VOICE_PRESETS = {
  laura: 'FGY2WhTYpPnrIDTdsKH5',   // Sassy, quirky attitude (Forensic Roasts & Callouts)
  chris: 'iP95p4xoKVk53GoZ742B',   // Casual, down-to-earth guy-next-door (Visual Experiments & Lore)
  will: 'bIHbv24MWmeRgasZH58o',    // Chill, dry indie builder (8:58 AM Chaotic Stories)
  charlie: 'IKne3meq5aSn9XLyUdCD', // Fast, energetic Australian creator (3-Second Eye-Test Challenges)
  roger: 'CwhRBWXzGAHq8TQ4Fs17',   // Laid-back, deadpan commentator (Subscription Fatigue Rants)
  jessica: 'cgSgspJ2msm6clMCkdW9', // Playful, warm conversational creator
  river: 'SAz9YHcvj6GT2YYXdXww',   // Calm, neutral documentary observer
  liam: 'TX3LPaxmHKxFdv7VOQHJ',    // Young social creator
  brian: 'iP95p4xoKVk53GoZ742B',   // Legacy alias -> Chris (retires overused Brian narrator voice)
};

function loadEnv() {
  const envPath = resolve(rootDir, '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

function stripPerformanceTags(text) {
  return text.replace(/\[[^\]]+\]/g, ' ').replace(/\s+/g, ' ').trim();
}

function computeClipHash({ modelId, voiceId, stability, text }) {
  return createHash('sha256')
    .update(
      JSON.stringify({
        model: modelId,
        voiceId,
        stability,
        text,
      }),
    )
    .digest('hex');
}

function probeDurationSec(filePath) {
  const out = execFileSync('/usr/bin/afinfo', [filePath], { encoding: 'utf8' });
  const match = out.match(/estimated duration:\s*([0-9.]+)\s*sec/i);
  if (!match) throw new Error(`Could not parse audio duration from afinfo for ${filePath}`);
  return parseFloat(match[1]);
}

/**
 * Extracts frame-exact spoken word timestamps while:
 *  1. Skipping `eleven_v3` inline performance cues like `[sighs]`, `[chuckles]`, `[deadpan]` so they play
 *     audibly in the audio track without ever rendering `[SIGHS]` inside `<KineticCaptions />`!
 *  2. Splitting cleanly across em-dashes (`Wait—who` -> `Wait—`, `who`) so captions stay crisp!
 */
function wordsFromAlignment(alignment, clipStartFrame, fps, playbackRate) {
  const chars = alignment?.characters ?? [];
  const starts = alignment?.character_start_times_seconds ?? [];
  const ends = alignment?.character_end_times_seconds ?? [];
  const words = [];
  let curWord = '';
  let wordStart = null;
  let wordEnd = null;
  let insideBracketTag = false;

  const flushWord = () => {
    const cleaned = curWord.trim();
    if (cleaned && wordStart !== null) {
      words.push({
        word: cleaned,
        startFrame: clipStartFrame + Math.round((wordStart / playbackRate) * fps),
        endFrame: clipStartFrame + Math.max(1, Math.round(((wordEnd ?? wordStart + 0.14) / playbackRate) * fps)),
      });
    }
    curWord = '';
    wordStart = null;
    wordEnd = null;
  };

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '[') {
      flushWord();
      insideBracketTag = true;
      continue;
    }
    if (insideBracketTag) {
      if (ch === ']') insideBracketTag = false;
      continue;
    }
    if (/\s/.test(ch)) {
      flushWord();
    } else if (ch === '—' || ch === '–') {
      if (curWord) {
        curWord += ch;
        wordEnd = ends[i] ?? wordEnd;
        flushWord();
      }
    } else {
      if (wordStart === null) wordStart = starts[i] ?? 0;
      wordEnd = ends[i] ?? wordStart + 0.12;
      curWord += ch;
    }
  }
  flushWord();
  return words;
}

function wordsProportionalFallback(text, clipStartFrame, durationInFrames) {
  const cleanText = stripPerformanceTags(text).replace(/—/g, '— ');
  const tokens = cleanText.split(/\s+/).filter(Boolean);
  const totalChars = Math.max(1, tokens.reduce((acc, w) => acc + w.length + 1, 0));
  let cursor = clipStartFrame;
  return tokens.map((word, idx) => {
    const share = Math.max(3, Math.round(((word.length + 1) / totalChars) * durationInFrames));
    const startFrame = cursor;
    const endFrame =
      idx === tokens.length - 1
        ? clipStartFrame + durationInFrames - 1
        : Math.min(clipStartFrame + durationInFrames - 1, cursor + share);
    cursor = endFrame;
    return { word, startFrame, endFrame };
  });
}

async function generateClipWithTimestamps(apiKey, modelId, voiceId, stability, text, outPath) {
  const body = {
    text,
    model_id: modelId,
    voice_settings: {
      stability, // eleven_v3 discrete values: 0.0 (Creative) or 0.5 (Natural)
      similarity_boost: 0.78,
    },
  };

  const tsRes = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );

  if (tsRes.ok) {
    const payload = await tsRes.json();
    writeFileSync(outPath, Buffer.from(payload.audio_base64, 'base64'));
    return payload.alignment ?? null;
  }

  // Fallback to eleven_multilingual_v2 with stripped performance tags only if v3 errors
  const fallbackBody = {
    text: stripPerformanceTags(text),
    model_id: 'eleven_multilingual_v2',
    voice_settings: {
      stability: 0.28,
      similarity_boost: 0.78,
      style: 0.24,
      use_speaker_boost: true,
    },
  };
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(fallbackBody),
    },
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs error (${res.status}): ${await res.text()}`);
  }
  const payload = await res.json();
  writeFileSync(outPath, Buffer.from(payload.audio_base64, 'base64'));
  return payload.alignment ?? null;
}

async function main() {
  loadEnv();
  const sfxProbe = resolve(rootDir, 'public', 'audio', 'beds', 'lofi-groove-bed.wav');
  if (!existsSync(sfxProbe)) {
    execFileSync(process.execPath, [resolve(__dirname, 'generate-sfx.mjs')], { stdio: 'inherit' });
  }

  const scriptRelPath = process.argv[2];
  const forceRegen = process.argv.includes('--force');
  if (!scriptRelPath) {
    console.error('Usage: node scripts/generate-vo.mjs <src/products/<product>/<style>-script.json> [--force]');
    process.exit(1);
  }

  const scriptPath = resolve(rootDir, scriptRelPath);
  const spec = JSON.parse(readFileSync(scriptPath, 'utf8'));
  const voiceKey = (spec.voice || 'chris').toLowerCase();
  const voiceId = VOICE_PRESETS[voiceKey] || spec.voiceId || VOICE_PRESETS.chris;
  const modelId = spec.modelId || 'eleven_v3';
  const stability = spec.stability ?? 0.5;

  const fps = spec.fps || 30;
  const playbackRate = spec.playbackRate ?? 1.1;
  // Rapid short-form creator J-cut cadence: 0 frames dead silence between sentences!
  const gapFrames = spec.gapFrames ?? 0;
  const outroTailFrames = spec.outroTailFrames ?? 60;

  const outDir = resolve(rootDir, 'public', 'audio', spec.product);
  mkdirSync(outDir, { recursive: true });

  let cursorFrame = spec.startOffsetFrames ?? 2;
  const manifestClips = [];

  for (let i = 0; i < spec.clips.length; i++) {
    const clip = spec.clips[i];
    const outFile = resolve(outDir, `${clip.id}.mp3`);
    const cacheFile = resolve(outDir, `${clip.id}.cache.json`);
    const expectedHash = computeClipHash({ modelId, voiceId, stability, text: clip.text });

    let alignment = null;
    let cacheHit = false;

    if (!forceRegen && existsSync(outFile) && existsSync(cacheFile)) {
      try {
        const cached = JSON.parse(readFileSync(cacheFile, 'utf8'));
        if (cached.hash === expectedHash) {
          alignment = cached.alignment ?? null;
          cacheHit = true;
          console.log(`[${voiceKey}:${modelId}] [CACHE HIT — $0] Reusing ${clip.id}.mp3`);
        }
      } catch {
        cacheHit = false;
      }
    }

    if (!cacheHit) {
      const apiKey = process.env.ELEVENLABS_API_KEY;
      if (!apiKey) {
        console.error('Missing ELEVENLABS_API_KEY in ~/repos/reels-factory/.env');
        process.exit(1);
      }
      console.log(`[${voiceKey}:${modelId}] Generating ${clip.id}.mp3 ...`);
      alignment = await generateClipWithTimestamps(apiKey, modelId, voiceId, stability, clip.text, outFile);
      writeFileSync(cacheFile, JSON.stringify({ hash: expectedHash, alignment }, null, 2));
    }

    const rawDurationSec = probeDurationSec(outFile);
    const durationInFrames = Math.max(10, Math.ceil((rawDurationSec / playbackRate) * fps));
    const startFrame = cursorFrame;

    const words = alignment
      ? wordsFromAlignment(alignment, startFrame, fps, playbackRate)
      : wordsProportionalFallback(clip.text, startFrame, durationInFrames);

    manifestClips.push({
      id: clip.id,
      text: stripPerformanceTags(clip.text),
      highlightWords: clip.highlightWords ?? [],
      audioFile: `audio/${spec.product}/${clip.id}.mp3`,
      rawDurationSec: Number(rawDurationSec.toFixed(3)),
      playbackRate,
      startFrame,
      durationInFrames,
      words,
    });

    cursorFrame = Math.max(startFrame + 8, cursorFrame + durationInFrames + gapFrames);
  }

  const manifest = {
    product: spec.product,
    styleId: spec.styleId || scriptRelPath.replace(/.*\/|-script\.json$/g, ''),
    modelId,
    voice: voiceKey,
    voiceId,
    musicBed: spec.musicBed || 'lofi-groove-bed',
    fps,
    playbackRate,
    gapFrames,
    outroTailFrames,
    totalFrames: cursorFrame + outroTailFrames,
    clips: manifestClips,
  };

  const manifestPath = scriptPath.replace(/(-script)?\.json$/, '-audio-manifest.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`\nDone! Wrote frame-exact manifest (${manifest.totalFrames} frames @ ${fps}fps) -> ${manifestPath}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
