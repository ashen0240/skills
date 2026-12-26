import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const registryPath = resolve(rootDir, 'src', 'products', 'product-registry.json');

const VOICE_PRESETS = {
  chris: 'iP95p4xoKVk53GoZ742B',   // Warm, natural conversational creator storyteller (Flagship)
  liam: 'TX3LPaxmHKxFdv7VOQHJ',    // Punchy, expressive social creator (ReelFactory launch vibe)
  will: 'bIHbv24MWmeRgasZH58o',    // Relaxed, dry indie builder
  jessica: 'cgSgspJ2msm6clMCkdW9', // Warm conversational creator
  charlie: 'IKne3meq5aSn9XLyUdCD', // Brisk, energetic Australian creator
  laura: 'FGY2WhTYpPnrIDTdsKH5',   // Expressive, sharp creator
  roger: 'CwhRBWXzGAHq8TQ4Fs17',   // Calm, authoritative editorial commentator
  river: 'SAz9YHcvj6GT2YYXdXww',   // Clean documentary observer
  brian: 'iP95p4xoKVk53GoZ742B',   // Legacy alias -> Chris
};

/**
 * Space-separated phonetic compound brand/domain expansion (NEVER hyphens — hyphens make TTS say "dash"!).
 * `<EditorialCaptions />` merges `["safe", "zone", "crop", "dot", "com"]` back into `"safezonecrop.com"`.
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

function loadOrUpsertProductRegistry(productKey, spec) {
  const reg = existsSync(registryPath) ? JSON.parse(readFileSync(registryPath, 'utf8')) : {};
  if (!reg[productKey] && spec.canonicalDomain) {
    const dom = String(spec.canonicalDomain).trim().toLowerCase();
    const tld = dom.split('.').pop() || 'com';
    const spoken = String(
      spec.spokenDomainPhrase || dom.replace(/\.([a-z]+)$/i, ' dot $1').replace(/[-_]+/g, ' '),
    )
      .trim()
      .toLowerCase();
    const seq = spoken.split(/\s+/).filter(Boolean);
    reg[productKey] = {
      canonicalBrand: spec.canonicalBrand || productKey,
      canonicalDomain: dom,
      spokenDomainPhrase: spoken,
      spokenWordSequence: seq.includes('dot') ? seq : [...seq, 'dot', tld],
      compactDomainToken: dom,
      forbiddenTokens: [],
    };
    writeFileSync(registryPath, JSON.stringify(reg, null, 2) + '\n');
  }
  return reg[productKey] ?? null;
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

function validateScriptBreathAndBrand(fullText, clips, productSpec) {
  const lower = fullText.toLowerCase();
  if (productSpec) {
    for (const bad of productSpec.forbiddenTokens ?? []) {
      const badSpaced = bad.replace(/\.com$/i, ' dot com');
      if (lower.includes(bad.toLowerCase()) || lower.includes(badSpaced.toLowerCase())) {
        throw new Error(
          `[Canonical Brand Gate FAIL] Script contains wrong/transposed brand or domain "${bad}"! Expected canonical "${productSpec.canonicalBrand}" ("${productSpec.canonicalDomain}" / "${productSpec.spokenDomainPhrase}").`,
        );
      }
    }
    const expectedSpoken = productSpec.spokenDomainPhrase.toLowerCase();
    if (!lower.includes(expectedSpoken)) {
      throw new Error(
        `[Canonical Brand Gate FAIL] Script must speak exact canonical domain "${productSpec.spokenDomainPhrase}" (for ${productSpec.canonicalDomain}). Got: "${fullText}"`,
      );
    }
  }

  // Enforce conversational breath rhythm (DhSXCN0uq96 standard: no >18-word breathless run-on clauses!)
  for (const clip of clips) {
    const clauses = clip.spokenText
      .split(/[.?!;—–]+|,\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const cl of clauses) {
      const wc = cl.split(/\s+/).filter(Boolean).length;
      if (wc > 18) {
        throw new Error(
          `[Breath Rhythm Gate FAIL] Clip "${clip.id}" has a ${wc}-word breathless run-on clause ("${cl}"). Break into crisp 7-15 word conversational beats with natural punctuation pauses!`,
        );
      }
    }
  }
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

/**
 * STRICT ELEVENLABS-ONLY SYNTHESIS (ZERO edge-tts fallback!).
 * Automatically negotiates `mp3_44100_192` on Creator+ tiers and `mp3_44100_128` on Starter tiers.
 * Fails loudly if ELEVENLABS_API_KEY is missing or out of credits so flat synthetic TTS never enters a Reel.
 */
async function synthesizeElevenLabsOnly(apiKey, modelId, voiceId, stability, text, outPath) {
  if (!apiKey) {
    throw new Error(
      '[ELEVENLABS_REQUIRED] ELEVENLABS_API_KEY is missing in ~/repos/reels-factory/.env! Non-ElevenLabs TTS fallbacks are permanently disabled.',
    );
  }

  const candidateAttempts = [
    {
      model: modelId,
      format: 'mp3_44100_192',
      body: {
        text,
        model_id: modelId,
        voice_settings:
          modelId === 'eleven_v3'
            ? { stability, similarity_boost: 0.82 }
            : { stability: 0.36, similarity_boost: 0.82, style: 0.22, use_speaker_boost: true },
      },
    },
    {
      model: modelId,
      format: 'mp3_44100_128',
      body: {
        text,
        model_id: modelId,
        voice_settings:
          modelId === 'eleven_v3'
            ? { stability, similarity_boost: 0.82 }
            : { stability: 0.36, similarity_boost: 0.82, style: 0.22, use_speaker_boost: true },
      },
    },
    {
      model: 'eleven_multilingual_v2',
      format: 'mp3_44100_128',
      body: {
        text: stripPerformanceTags(text),
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.36,
          similarity_boost: 0.82,
          style: 0.22,
          use_speaker_boost: true,
        },
      },
    },
  ];

  let lastStatus = 0;
  let lastErrText = '';

  for (const attempt of candidateAttempts) {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=${attempt.format}`,
      {
        method: 'POST',
        headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(attempt.body),
      },
    );

    if (res.ok) {
      const payload = await res.json();
      if (!payload.alignment || !payload.audio_base64) {
        throw new Error('[ElevenLabs Error] Response missing audio_base64 or character alignment!');
      }
      writeFileSync(outPath, Buffer.from(payload.audio_base64, 'base64'));
      return {
        provider: 'elevenlabs',
        resolvedModelId: attempt.model,
        outputFormat: attempt.format,
        alignment: payload.alignment,
      };
    }

    lastStatus = res.status;
    lastErrText = await res.text();

    // If 192kbps isn't allowed on Starter tier (403 output_format_not_allowed), immediately try 128kbps on same model
    if (/output_format_not_allowed/i.test(lastErrText)) {
      continue;
    }

    // Hard stop immediately on quota_exceeded / auth / billing — NEVER fall back to non-ElevenLabs!
    if (/quota_exceeded|insufficient|credit|401|402/i.test(`${lastStatus} ${lastErrText}`)) {
      throw new Error(
        `[ELEVENLABS_QUOTA_OR_AUTH_ERROR] HTTP ${lastStatus}: ${lastErrText}\n` +
          `-> Non-ElevenLabs fallback is disabled by policy. Top up credits or upgrade at https://elevenlabs.io/app/subscription and re-run.`,
      );
    }
  }

  throw new Error(`[ELEVENLABS_SYNTHESIS_FAILED] HTTP ${lastStatus}: ${lastErrText}`);
}

/**
 * Verifies spoken audio via ElevenLabs `scribe_v1` ASR against:
 * 1. Exact ordered spoken word sequence of the canonical product/domain (e.g. ["safe", "zone", "crop", "dot", "com"] OR "safezonecrop.com")
 * 2. Zero forbidden/transposed names (e.g. "safecropzone", "safe dash zone")
 * 3. Zero unwanted spoken "dash" / "hyphen"
 */
async function verifyPronunciationWithScribe(apiKey, mp3Path, expectedFullText, productSpec, mustHearWords = []) {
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
    const errBody = await res.text();
    throw new Error(`[scribe_v1 ASR Error] HTTP ${res.status}: ${errBody}`);
  }

  const data = await res.json();
  const transcript = (data.text || '').trim();
  const heardLower = transcript.toLowerCase();
  const heardNorm = heardLower.replace(/[^a-z0-9.\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const compactHeard = heardNorm.replace(/[\s.-]+/g, '');

  const issues = [];

  if (!expectedFullText.toLowerCase().includes('dash') && /\bdash\b/i.test(transcript)) {
    issues.push('UNWANTED_SPOKEN_DASH');
  }
  if (!expectedFullText.toLowerCase().includes('hyphen') && /\bhyphen\b/i.test(transcript)) {
    issues.push('UNWANTED_SPOKEN_HYPHEN');
  }
  if (/[a-z]-[a-z]+\.(com|dev|io|ai)/i.test(transcript)) {
    issues.push('HYPHENATED_DOMAIN_HEARD');
  }

  if (productSpec) {
    for (const bad of productSpec.forbiddenTokens ?? []) {
      const badCompact = bad.toLowerCase().replace(/[\s.-]+/g, '');
      if (badCompact.length >= 6 && compactHeard.includes(badCompact)) {
        issues.push(`FORBIDDEN_OR_TRANSPOSED_BRAND_HEARD:${bad}`);
      }
    }

    // Strict IN-ORDER syllable sequence verification:
    // Either scribe_v1 formatted it directly as "safezonecrop.com" OR heard ["safe", "zone", "crop"] followed by ["dot"|".", "com"] in exact order!
    const seq = (productSpec.spokenWordSequence ?? []).map((s) => s.toLowerCase());
    const expectedCompact = seq.join(''); // e.g. "safezonecropdotcom"
    const expectedDotCompact = productSpec.canonicalDomain.toLowerCase().replace(/[\s-]+/g, ''); // "safezonecrop.com"
    const expectedNoDotCompact = expectedDotCompact.replace(/\./g, ''); // "safezonecropcom"

    const orderedRegex = new RegExp(
      seq
        .map((tok) => (tok === 'dot' ? '(?:dot|\\.)' : tok))
        .join('[\\s.-]*'),
      'i',
    );

    const exactOrderHeard =
      orderedRegex.test(heardNorm) ||
      compactHeard.includes(expectedCompact) ||
      heardLower.includes(expectedDotCompact) ||
      compactHeard.includes(expectedNoDotCompact);

    if (!exactOrderHeard) {
      issues.push(
        `CANONICAL_VERBAL_DOMAIN_ORDER_MISMATCH(expected="${productSpec.spokenDomainPhrase}" / "${productSpec.canonicalDomain}", heard="${transcript}")`,
      );
    }
  }

  for (const rawWord of mustHearWords) {
    const tok = rawWord.toLowerCase().trim();
    if (tok && !heardNorm.includes(tok) && !compactHeard.includes(tok.replace(/[\s.-]+/g, ''))) {
      issues.push(`MISSING_TOKEN:${tok}`);
    }
  }

  return {
    transcript,
    verified: issues.length === 0,
    missingTokens: issues,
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
  const strictAsr = !process.argv.includes('--no-strict-asr'); // STRICT BY DEFAULT in v5.0!
  if (!scriptRelPath) {
    console.error('Usage: node scripts/generate-vo.mjs <src/products/<product>/<slug>-script.json> [--force]');
    process.exit(1);
  }

  const scriptPath = resolve(rootDir, scriptRelPath);
  const spec = JSON.parse(readFileSync(scriptPath, 'utf8'));
  const productSpec = loadOrUpsertProductRegistry(spec.product, spec);
  const voiceKey = (spec.voice || 'chris').toLowerCase();
  const voiceId = VOICE_PRESETS[voiceKey] || spec.voiceId || VOICE_PRESETS.chris;
  const modelId = spec.modelId || 'eleven_v3';
  const stability = spec.stability ?? 0.42;
  const fps = spec.fps || 30;
  const playbackRate = spec.playbackRate ?? 1.0;
  if (Math.abs(playbackRate - 1.0) > 0.001) {
    throw new Error(`[PlaybackRate Gate FAIL] playbackRate must be native 1.0 (got ${playbackRate}).`);
  }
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

  validateScriptBreathAndBrand(fullText, normalizedClips, productSpec);

  const fullMp3Name = `${slugBase}-full-vo.mp3`;
  const fullMp3Path = resolve(outDir, fullMp3Name);
  const fullCachePath = resolve(outDir, `${slugBase}-full-vo.cache.json`);
  const expectedHash = computeHash({
    v: 'v5.0-elevenlabs-only',
    modelId,
    voiceId,
    stability,
    fullText,
  });

  let alignment = null;
  let resolvedModelId = modelId;
  let outputFormat = 'mp3_44100_128';
  let asrResult = null;
  let cacheHit = false;

  if (!forceRegen && existsSync(fullMp3Path) && existsSync(fullCachePath)) {
    try {
      const cached = JSON.parse(readFileSync(fullCachePath, 'utf8'));
      if (
        cached.hash === expectedHash &&
        cached.provider === 'elevenlabs' &&
        cached.alignment &&
        cached.asrResult?.verified
      ) {
        alignment = cached.alignment;
        resolvedModelId = cached.resolvedModelId || modelId;
        outputFormat = cached.outputFormat || 'mp3_44100_128';
        asrResult = cached.asrResult;
        cacheHit = true;
        console.log(`[${voiceKey}:${resolvedModelId}] [ELEVENLABS CACHE HIT — $0] Reusing ${fullMp3Name}`);
      }
    } catch {
      cacheHit = false;
    }
  }

  if (!cacheHit) {
    const apiKey = process.env.ELEVENLABS_API_KEY || '';
    console.log(`[${voiceKey}:${modelId}] Synthesizing ElevenLabs single-take studio VO -> ${fullMp3Name} ...`);
    console.log(`  Spoken script: "${fullText}"`);
    const synth = await synthesizeElevenLabsOnly(apiKey, modelId, voiceId, stability, fullText, fullMp3Path);
    alignment = synth.alignment;
    resolvedModelId = synth.resolvedModelId;
    outputFormat = synth.outputFormat;
    asrResult = await verifyPronunciationWithScribe(
      apiKey,
      fullMp3Path,
      fullText,
      productSpec,
      spec.mustHearWords ?? [],
    );
    writeFileSync(
      fullCachePath,
      JSON.stringify(
        {
          hash: expectedHash,
          provider: 'elevenlabs',
          resolvedModelId,
          outputFormat,
          fullText,
          alignment,
          asrResult,
        },
        null,
        2,
      ),
    );
  }

  if (asrResult) {
    console.log(`[scribe_v1 ASR Gate] Heard: "${asrResult.transcript}"`);
    if (!asrResult.verified) {
      const msg = `[scribe_v1 ASR PRONUNCIATION / BRAND FAIL] Issues: ${asrResult.missingTokens.join(', ')}`;
      if (strictAsr) {
        console.error(msg);
        process.exit(2);
      } else {
        console.warn(msg);
      }
    } else {
      console.log('[scribe_v1 ASR Gate] PASS — Exact ElevenLabs brand & domain word order verified.');
    }
  }

  const rawFullDurationSec = probeDurationSec(fullMp3Path);
  const fullSpeechFrames = Math.max(30, Math.ceil((rawFullDurationSec / playbackRate) * fps));
  const totalFrames = startOffsetFrames + fullSpeechFrames + outroTailFrames;
  const fullVoRelPath = `audio/${spec.product}/${fullMp3Name}`;

  const rawClipWords = normalizedClips.map((_, idx) =>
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
    canonicalBrand: productSpec?.canonicalBrand ?? null,
    canonicalDomain: productSpec?.canonicalDomain ?? null,
    styleId: spec.styleId || slugBase,
    ttsProvider: 'elevenlabs',
    modelId: resolvedModelId,
    outputFormat,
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
    asrVerified: asrResult?.verified ?? false,
    clips: manifestClips,
  };

  const manifestPath = scriptPath.replace(/(-script)?\.json$/, '-audio-manifest.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(
    `\nDone! Wrote ElevenLabs single-take manifest (${manifest.totalFrames} frames @ ${fps}fps, provider=${manifest.ttsProvider}, format=${outputFormat}, ASR=${manifest.asrVerified}) -> ${manifestPath}`,
  );
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
