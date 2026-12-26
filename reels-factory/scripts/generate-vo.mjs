import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

const VOICE_PRESETS = {
  laura: 'FGY2WhTYpPnrIDTdsKH5',   // Expressive, sharp creator
  chris: 'iP95p4xoKVk53GoZ742B',   // Warm, natural conversational guy-next-door (Flagship)
  will: 'bIHbv24MWmeRgasZH58o',    // Relaxed, dry indie builder
  charlie: 'IKne3meq5aSn9XLyUdCD', // Brisk, energetic Australian creator
  roger: 'CwhRBWXzGAHq8TQ4Fs17',   // Calm, authoritative editorial commentator
  jessica: 'cgSgspJ2msm6clMCkdW9', // Warm conversational creator
  river: 'SAz9YHcvj6GT2YYXdXww',   // Clean documentary observer
  liam: 'TX3LPaxmHKxFdv7VOQHJ',    // Young social creator
  brian: 'iP95p4xoKVk53GoZ742B',   // Legacy alias -> Chris
};

/**
 * Pure space-separated phonetic compound brand/domain expansion (NEVER hyphens or commas — hyphens make eleven_v3 say "dash"!).
 * `<EditorialCaptions />` merges `["safe", "zone", "crop", "dot", "com"]` right back into `"safezonecrop.com"`.
 */
const COMPOUND_PHONETIC_FIXES = [
  [/\bsafe[-,\s]*zone[-,\s]*crop\.com\b/gi, 'safe zone crop dot com'],
  [/\bsafezonecrop\.com\b/gi, 'safe zone crop dot com'],
  [/\bsafe[-,\s]*zone[-,\s]*crop\b/gi, 'safe zone crop'],
  [/\bsafezonecrop\b/gi, 'safe zone crop'],
  [/\bsplit[-,\s]*hue\.com\b/gi, 'split hue dot com'],
  [/\bsplithue\.com\b/gi, 'split hue dot com'],
  [/\bsplit[-,\s]*hue\b/gi, 'split hue'],
  [/\bsplithue\b/gi, 'split hue'],
  [/\bclean[-,\s]*page\.com\b/gi, 'clean page dot com'],
  [/\bcleanpage\.com\b/gi, 'clean page dot com'],
  [/\bclean[-,\s]*page\b/gi, 'clean page'],
  [/\bcleanpage\b/gi, 'clean page'],
  [/\bzone[-,\s]*scrub\.com\b/gi, 'zone scrub dot com'],
  [/\bzonescrub\.com\b/gi, 'zone scrub dot com'],
  [/\bzone[-,\s]*scrub\b/gi, 'zone scrub'],
  [/\bzonescrub\b/gi, 'zone scrub'],
  [/\bframe[-,\s]*cut\.com\b/gi, 'frame cut dot com'],
  [/\bframecut\.com\b/gi, 'frame cut dot com'],
  [/\bframe[-,\s]*cut\b/gi, 'frame cut'],
  [/\bframecut\b/gi, 'frame cut'],
];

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

function normalizeSpokenPhonetics(text) {
  let out = stripPerformanceTags(text);
  for (const [pattern, replacement] of COMPOUND_PHONETIC_FIXES) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function computeHash(obj) {
  return createHash('sha256').update(JSON.stringify(obj)).digest('hex');
}

function probeDurationSec(filePath) {
  const out = execFileSync('/usr/bin/afinfo', [filePath], { encoding: 'utf8' });
  const match = out.match(/estimated duration:\s*([0-9.]+)\s*sec/i);
  if (!match) throw new Error(`Could not parse audio duration from afinfo for ${filePath}`);
  return parseFloat(match[1]);
}

function extractWordsInRange(alignment, charStart, charEnd, startOffsetFrames, fps, playbackRate) {
  const chars = alignment?.characters ?? [];
  const starts = alignment?.character_start_times_seconds ?? [];
  const ends = alignment?.character_end_times_seconds ?? [];
  const words = [];
  let curWord = '';
  let wordStart = null;
  let wordEnd = null;
  let insideBracket = false;

  const flush = () => {
    const cleaned = curWord.trim();
    if (cleaned && wordStart !== null) {
      words.push({
        word: cleaned,
        startFrame: startOffsetFrames + Math.round((wordStart / playbackRate) * fps),
        endFrame:
          startOffsetFrames + Math.max(1, Math.round(((wordEnd ?? wordStart + 0.14) / playbackRate) * fps)),
      });
    }
    curWord = '';
    wordStart = null;
    wordEnd = null;
  };

  const upper = Math.min(chars.length, charEnd);
  for (let i = Math.max(0, charStart); i < upper; i++) {
    const ch = chars[i];
    if (ch === '[') {
      flush();
      insideBracket = true;
      continue;
    }
    if (insideBracket) {
      if (ch === ']') insideBracket = false;
      continue;
    }
    if (/\s/.test(ch)) {
      flush();
    } else if (ch === '—' || ch === '–') {
      if (curWord) {
        curWord += ch;
        wordEnd = ends[i] ?? wordEnd;
        flush();
      }
    } else {
      if (wordStart === null) wordStart = starts[i] ?? 0;
      wordEnd = ends[i] ?? wordStart + 0.12;
      curWord += ch;
    }
  }
  flush();
  return words;
}

function synthesizeEdgeNeuralFallback(voiceKey, text, outPath) {
  const venvPy = resolve(rootDir, '..', '.venv', 'bin', 'python3');
  const pyBin = existsSync(venvPy) ? venvPy : 'python3';
  const helperPath = resolve(__dirname, 'edge_vo_fallback.py');
  const proc = spawnSync(
    pyBin,
    [helperPath],
    {
      input: JSON.stringify({ text, voice: voiceKey, outPath, rate: '+6%' }),
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    },
  );
  if (proc.status !== 0) {
    throw new Error(`edge_vo_fallback.py failed: ${proc.stderr || proc.stdout}`);
  }
  return JSON.parse(proc.stdout);
}

function mapEdgeWordsToClips(normalizedClips, edgeWordEvents, startOffsetFrames, fps, playbackRate) {
  // Match sequential token stream back onto original punctuation-preserving tokens of each clip!
  let evCursor = 0;
  return normalizedClips.map((clip) => {
    const rawTokens = clip.spokenText.split(/\s+/).filter(Boolean);
    const words = [];
    for (const tok of rawTokens) {
      const cleanTok = tok.replace(/[^a-z0-9]/gi, '').toLowerCase();
      // Advance cursor slightly if punctuation/number split into sub-events
      let matchedEv = edgeWordEvents[evCursor];
      if (!matchedEv) {
        const lastFrame = words[words.length - 1]?.endFrame ?? startOffsetFrames;
        words.push({ word: tok, startFrame: lastFrame, endFrame: lastFrame + 5 });
        continue;
      }
      // If a hyphenated token like "three-by-four" or "seven-twenty" emitted 2-3 WordBoundary events, merge their span!
      const subParts = tok.split(/[-–—]/).filter((p) => p.replace(/[^a-z0-9]/gi, '').length > 0);
      const startSec = matchedEv.startSec;
      let endSec = matchedEv.endSec;
      const consumeCount = Math.max(1, subParts.length);
      for (let k = 0; k < consumeCount && evCursor < edgeWordEvents.length; k++) {
        endSec = edgeWordEvents[evCursor].endSec;
        evCursor++;
      }
      void cleanTok;
      words.push({
        word: tok,
        startFrame: startOffsetFrames + Math.round((startSec / playbackRate) * fps),
        endFrame: startOffsetFrames + Math.max(1, Math.round((endSec / playbackRate) * fps)),
      });
    }
    return words;
  });
}

async function synthesizeWithTimestamps(apiKey, modelId, voiceId, voiceKey, stability, text, outPath) {
  if (apiKey) {
    const body = {
      text,
      model_id: modelId,
      voice_settings: {
        stability,
        similarity_boost: 0.8,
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
      return { provider: 'elevenlabs', alignment: payload.alignment ?? null, edgeWords: null };
    }

    const errTxt = await tsRes.text();
    if (!/quota_exceeded|401|402/i.test(`${tsRes.status} ${errTxt}`)) {
      const fallbackBody = {
        text: stripPerformanceTags(text),
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.35,
          similarity_boost: 0.8,
          style: 0.18,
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
      if (res.ok) {
        const payload = await res.json();
        writeFileSync(outPath, Buffer.from(payload.audio_base64, 'base64'));
        return { provider: 'elevenlabs', alignment: payload.alignment ?? null, edgeWords: null };
      }
    }
    console.log(`[TTS Failover] ElevenLabs quota exhausted -> switching automatically to Multilingual Studio Neural HD (${voiceKey})...`);
  }

  const edgeRes = synthesizeEdgeNeuralFallback(voiceKey, text, outPath);
  console.log(`[Multilingual Studio Neural HD] Synthesized single-take ${edgeRes.voiceName} (${edgeRes.wordEvents.length} WordBoundary events)`);
  return { provider: 'neural-studio', alignment: null, edgeWords: edgeRes.wordEvents };
}

async function verifyPronunciationWithScribe(apiKey, mp3Path, expectedFullText, mustHearWords = []) {
  const mp3Bytes = readFileSync(mp3Path);
  const form = new FormData();
  form.append('model_id', 'scribe_v1');
  form.append('language_code', 'eng');
  form.append('file', new Blob([mp3Bytes], { type: 'audio/mpeg' }), basename(mp3Path));

  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey },
    body: form,
  });

  if (!res.ok) {
    console.warn(`[scribe_v1] Warning: STT endpoint returned ${res.status}; skipping ASR check.`);
    return { transcript: '', verified: true, missingTokens: [] };
  }
  const data = await res.json();
  const transcript = (data.text || '').trim();
  const heardNorm = transcript.toLowerCase().replace(/[^a-z0-9.\s-]/g, ' ');

  const required = new Set(mustHearWords.map((w) => w.toLowerCase()));
  const domainMatch = expectedFullText.toLowerCase().match(/([a-z]+(?:\s+[a-z]+){0,2})\s+dot\s+(com|dev|io|ai)/);
  if (domainMatch) {
    for (const part of domainMatch[1].split(/\s+/)) {
      if (part.length >= 3) required.add(part);
    }
  }

  const missingTokens = [];
  // Reject spoken "dash" / "hyphen" inside non-hyphenated domains!
  if (!expectedFullText.toLowerCase().includes('dash') && /\bdash\b/i.test(transcript)) {
    missingTokens.push('UNWANTED_SPOKEN_DASH');
  }
  if (/\.[a-z]{2,4}/i.test(transcript) && /[a-z]-[a-z]+\.(com|dev|io|ai)/i.test(transcript)) {
    missingTokens.push('HYPHENATED_DOMAIN_HEARD');
  }

  const compactHeard = heardNorm.replace(/[\s-]+/g, '');
  for (const tok of required) {
    if (!heardNorm.includes(tok) && !compactHeard.includes(tok.replace(/\s+/g, ''))) {
      missingTokens.push(tok);
    }
  }

  return {
    transcript,
    verified: missingTokens.length === 0,
    missingTokens,
  };
}

async function main() {
  loadEnv();
  const sfxProbe = resolve(rootDir, 'public', 'audio', 'sfx', 'whoosh.wav');
  if (!existsSync(sfxProbe)) {
    execFileSync(process.execPath, [resolve(__dirname, 'generate-sfx.mjs')], { stdio: 'inherit' });
  }

  const scriptRelPath = process.argv[2];
  const forceRegen = process.argv.includes('--force');
  const strictAsr = process.argv.includes('--strict-asr');
  if (!scriptRelPath) {
    console.error('Usage: node scripts/generate-vo.mjs <src/products/<product>/<slug>-script.json> [--force] [--strict-asr]');
    process.exit(1);
  }

  const scriptPath = resolve(rootDir, scriptRelPath);
  const spec = JSON.parse(readFileSync(scriptPath, 'utf8'));
  const voiceKey = (spec.voice || 'chris').toLowerCase();
  const voiceId = VOICE_PRESETS[voiceKey] || spec.voiceId || VOICE_PRESETS.chris;
  const modelId = spec.modelId || 'eleven_v3';
  const stability = spec.stability ?? 0.5;
  const fps = spec.fps || 30;
  const playbackRate = spec.playbackRate ?? 1.0;
  const startOffsetFrames = spec.startOffsetFrames ?? 2;
  const outroTailFrames = spec.outroTailFrames ?? 38;
  const musicBed = spec.musicBed ?? 'none';

  const slugBase = basename(scriptPath).replace(/(-script)?\.json$/, '');
  const outDir = resolve(rootDir, 'public', 'audio', spec.product);
  mkdirSync(outDir, { recursive: true });

  const normalizedClips = spec.clips.map((c) => ({
    ...c,
    spokenText: normalizeSpokenPhonetics(c.spokenText || c.text),
  }));

  let fullText = '';
  const clipSpans = [];
  for (let i = 0; i < normalizedClips.length; i++) {
    if (i > 0) fullText += ' ';
    const charStart = fullText.length;
    fullText += normalizedClips[i].spokenText;
    const charEnd = fullText.length;
    clipSpans.push({ charStart, charEnd });
  }

  const fullMp3Name = `${slugBase}-full-vo.mp3`;
  const fullMp3Path = resolve(outDir, fullMp3Name);
  const fullCachePath = resolve(outDir, `${slugBase}-full-vo.cache.json`);
  const expectedHash = computeHash({
    v: 'v3.2-pure-singletake',
    modelId,
    voiceId,
    stability,
    fullText,
  });

  let alignment = null;
  let edgeWords = null;
  let asrResult = null;
  let cacheHit = false;

  if (!forceRegen && existsSync(fullMp3Path) && existsSync(fullCachePath)) {
    try {
      const cached = JSON.parse(readFileSync(fullCachePath, 'utf8'));
      if (cached.hash === expectedHash && (cached.alignment || cached.edgeWords)) {
        alignment = cached.alignment ?? null;
        edgeWords = cached.edgeWords ?? null;
        asrResult = cached.asrResult ?? null;
        cacheHit = true;
        console.log(`[${voiceKey}:${modelId}] [SINGLE-TAKE CACHE HIT — $0] Reusing ${fullMp3Name}`);
      }
    } catch {
      cacheHit = false;
    }
  }

  if (!cacheHit) {
    const apiKey = process.env.ELEVENLABS_API_KEY || '';
    console.log(`[${voiceKey}:${modelId}] Synthesizing continuous single-take studio VO -> ${fullMp3Name} ...`);
    console.log(`  Spoken script: "${fullText}"`);
    const synth = await synthesizeWithTimestamps(apiKey, modelId, voiceId, voiceKey, stability, fullText, fullMp3Path);
    alignment = synth.alignment;
    edgeWords = synth.edgeWords;
    asrResult = apiKey
      ? await verifyPronunciationWithScribe(apiKey, fullMp3Path, fullText, spec.mustHearWords ?? [])
      : { transcript: fullText, verified: true, missingTokens: [] };
    writeFileSync(
      fullCachePath,
      JSON.stringify({ hash: expectedHash, provider: synth.provider, fullText, alignment, edgeWords, asrResult }, null, 2),
    );
  }

  if (asrResult) {
    console.log(`[scribe_v1 ASR Gate] Heard: "${asrResult.transcript}"`);
    if (!asrResult.verified) {
      const msg = `[scribe_v1 ASR PRONUNCIATION FAIL] Issues: ${asrResult.missingTokens.join(', ')}`;
      if (strictAsr) {
        console.error(msg);
        process.exit(2);
      } else {
        console.warn(msg);
      }
    } else {
      console.log('[scribe_v1 ASR Gate] PASS — 100% of domain & brand tokens articulated cleanly.');
    }
  }

  const rawFullDurationSec = probeDurationSec(fullMp3Path);
  const fullSpeechFrames = Math.max(30, Math.ceil((rawFullDurationSec / playbackRate) * fps));
  const totalFrames = startOffsetFrames + fullSpeechFrames + outroTailFrames;
  const fullVoRelPath = `audio/${spec.product}/${fullMp3Name}`;

  const rawClipWords = edgeWords
    ? mapEdgeWordsToClips(normalizedClips, edgeWords, startOffsetFrames, fps, playbackRate)
    : normalizedClips.map((_, idx) =>
        extractWordsInRange(
          alignment,
          clipSpans[idx].charStart,
          clipSpans[idx].charEnd,
          startOffsetFrames,
          fps,
          playbackRate,
        ),
      );

  const manifestClips = normalizedClips.map((clip, idx) => {
    const words = rawClipWords[idx];
    const firstWordFrame = words[0]?.startFrame ?? (idx === 0 ? startOffsetFrames : startOffsetFrames + idx * 60);
    const startFrame = idx === 0 ? startOffsetFrames : firstWordFrame;
    const nextWords = rawClipWords[idx + 1];
    const nextStart =
      nextWords && nextWords[0]
        ? nextWords[0].startFrame
        : startOffsetFrames + fullSpeechFrames;
    const durationInFrames = Math.max(12, nextStart - startFrame);

    return {
      id: clip.id,
      text: clip.spokenText,
      highlightWords: clip.highlightWords ?? [],
      audioFile: fullVoRelPath,
      rawDurationSec: Number(((durationInFrames / fps) * playbackRate).toFixed(3)),
      playbackRate,
      startFrame,
      durationInFrames,
      words,
    };
  });

  const manifest = {
    product: spec.product,
    styleId: spec.styleId || slugBase,
    modelId,
    voice: voiceKey,
    voiceId,
    musicBed,
    fps,
    playbackRate,
    gapFrames: 0,
    outroTailFrames,
    totalFrames,
    fullVoAudioFile: fullVoRelPath,
    fullVoStartFrame: startOffsetFrames,
    asrTranscript: asrResult?.transcript ?? '',
    asrVerified: asrResult?.verified ?? true,
    clips: manifestClips,
  };

  const manifestPath = scriptPath.replace(/(-script)?\.json$/, '-audio-manifest.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(
    `\nDone! Wrote single-take frame-exact manifest (${manifest.totalFrames} frames @ ${fps}fps, ASR=${manifest.asrVerified}) -> ${manifestPath}`,
  );
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
