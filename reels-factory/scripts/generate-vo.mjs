import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findFfmpegRunner } from '../../scripts/lib/runtime-bins.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const registryPath = resolve(rootDir, 'src', 'products', 'product-registry.json');

const VOICE_PRESETS = {
  liam: 'TX3LPaxmHKxFdv7VOQHJ',    // Punchy, natural social creator — closest match to DhSXCN0uq96 (Flagship)
  eric: 'cjVigY5qzO86Huf0OWal',    // Silky-smooth, warm, classy conversational storyteller
  chris: 'iP95p4xoKVk53GoZ742B',   // Warm, down-to-earth conversational builder
  will: 'bIHbv24MWmeRgasZH58o',    // Relaxed, chill indie optimist
  bella: 'hpp4J3VqNfWAUOO0d1Us',   // Bright, warm, clear creator
  jessica: 'cgSgspJ2msm6clMCkdW9', // Playful, warm conversational creator
  charlie: 'IKne3meq5aSn9XLyUdCD', // Brisk, energetic Australian creator
  laura: 'FGY2WhTYpPnrIDTdsKH5',   // Expressive, sharp creator
  roger: 'CwhRBWXzGAHq8TQ4Fs17',   // Laid-back, resonant editorial commentator
  river: 'SAz9YHcvj6GT2YYXdXww',   // Calm documentary observer
  brian: 'iP95p4xoKVk53GoZ742B',   // Legacy alias -> Chris
};

/**
 * Space-separated phonetic compound brand/domain expansion (NEVER hyphens — hyphens make TTS say "dash"!).
 * `<EditorialCaptions />` merges `["safe", "zone", "crop", "dot", "com"]` back into `"safezonecrop.com"`.
 */
const COMPOUND_PHONETIC_FIXES = [
  [/\$200\b/g, 'two hundred dollars'],
  [/\bsafe[-,\s]*zone[-,\s]*crop\.com\b/gi, 'Safe Zone Crop dot com'],
  [/\bsafezonecrop\.com\b/gi, 'Safe Zone Crop dot com'],
  [/\bsafe[-,\s]*zone[-,\s]*crop\b/gi, 'Safe Zone Crop'],
  [/\bsafezonecrop\b/gi, 'Safe Zone Crop'],
  [/\bsplit[-,\s]*hue\.com\b/gi, 'Split Hue dot com'],
  [/\bsplithue\.com\b/gi, 'Split Hue dot com'],
  [/\bsplit[-,\s]*hue\b/gi, 'Split Hue'],
  [/\bsplithue\b/gi, 'Split Hue'],
  [/\bclean[-,\s]*page\.com\b/gi, 'clean page dot com'],
  [/\bcleanpage\.com\b/gi, 'clean page dot com'],
  [/\bclean[-,\s]*page\b/gi, 'clean page'],
  [/\bcleanpage\b/gi, 'clean page'],
  [/\btime[-,\s]*zone[-,\s]*bar\.com\b/gi, 'time zone bar dot com'],
  [/\btimezonebar\.com\b/gi, 'time zone bar dot com'],
  [/\btime[-,\s]*zone[-,\s]*bar\b/gi, 'time zone bar'],
  [/\btimezonebar\b/gi, 'time zone bar'],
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
    const dotIdx = seq.indexOf('dot');
    const brandWords = dotIdx > 0 ? seq.slice(0, dotIdx) : seq.filter((w) => w !== 'dot' && w !== tld);
    const rev = brandWords.length >= 2 ? [...brandWords].reverse().join('') : '';
    const autoForbidden = rev && rev !== brandWords.join('') ? [rev, `${rev}.${tld}`] : [];
    reg[productKey] = {
      canonicalBrand: spec.canonicalBrand || productKey,
      canonicalDomain: dom,
      spokenDomainPhrase: spoken,
      spokenWordSequence: seq.includes('dot') ? seq : [...seq, 'dot', tld],
      compactDomainToken: dom,
      forbiddenTokens: autoForbidden,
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
  if (existsSync('/usr/bin/afinfo')) {
    const out = execFileSync('/usr/bin/afinfo', [filePath], { encoding: 'utf8' });
    const match = out.match(/estimated duration:\s*([0-9.]+)\s*sec/i);
    if (match) return parseFloat(match[1]);
  }
  const ff = findFfmpegRunner(rootDir);
  if (ff?.bin) {
    const ffprobeBin = ff.bin.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1');
    if (ffprobeBin !== ff.bin && existsSync(ffprobeBin)) {
      const pr = spawnSync(
        ffprobeBin,
        ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
        { encoding: 'utf8', env: ff.env },
      );
      const val = parseFloat(String(pr.stdout || '').trim());
      if (Number.isFinite(val) && val > 0) return val;
    }
    const res = spawnSync(ff.bin, ['-hide_banner', '-i', filePath], { encoding: 'utf8', env: ff.env });
    const m = String(res.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseFloat(m[3]);
  }
  throw new Error(`Could not probe audio duration (afinfo/ffprobe/ffmpeg unavailable) for ${filePath}`);
}

function validateScriptBreathAndBrand(fullText, clips, productSpec, sellIntensity = 'MEDIUM_SELL') {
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
    const domLower = productSpec.canonicalDomain.toLowerCase();
    const brandWords = expectedSpoken.replace(/\s+dot\s+[a-z]+$/i, '').trim();

    // Universal Rule: NEVER mention product name, domain, or website in the opening Hook (clips[0]) — even in HARD_SELL or MEDIUM_SELL!
    const hookText = (clips[0]?.spokenText || '').toLowerCase();
    if (
      hookText.includes(expectedSpoken) ||
      hookText.includes(domLower) ||
      (brandWords && hookText.includes(brandWords)) ||
      /\bdot\s+com\b/i.test(hookText) ||
      /\b(?:so\s+i\s+built|i\s+built\s+(?:a|one|this))\b/i.test(hookText)
    ) {
      throw new Error(
        `[Hook Brand/Website FAIL] Opening hook (clips[0]) must NEVER mention the product, website, or "I built" pitch — even in ${sellIntensity}! Open with pure problem/curiosity/pain, then introduce "${productSpec.canonicalBrand}" from clips[1]+.`,
      );
    }

    if (sellIntensity === 'SOFT_SELL') {
      if (
        lower.includes(expectedSpoken) ||
        lower.includes(domLower) ||
        (brandWords && lower.includes(brandWords)) ||
        /\bdot\s+com\b/i.test(lower) ||
        /\b(?:so\s+i\s+built|i\s+built|check\s+out|try\s+yours|open\s+[a-z]+\s+dot)\b/i.test(lower)
      ) {
        throw new Error(
          `[SOFT_SELL Contract FAIL] SOFT_SELL voiceover must NOT call out the product/domain or pitch ("${productSpec.spokenDomainPhrase}") out loud! Tell a 100% entertaining story and only place "${productSpec.canonicalBrand}" / "${productSpec.canonicalDomain}" subtly on screen.`,
        );
      }
    } else if (sellIntensity === 'MEDIUM_SELL') {
      const earlyText = clips.slice(0, -1).map((c) => c.spokenText).join(' ').toLowerCase();
      const lastText = (clips[clips.length - 1]?.spokenText || '').toLowerCase();
      if (
        earlyText.includes(expectedSpoken) ||
        earlyText.includes(domLower) ||
        (brandWords && earlyText.includes(brandWords)) ||
        /\bdot\s+com\b/i.test(earlyText) ||
        /\b(?:so\s+i\s+built|i\s+built\s+(?:a|one|this))\b/i.test(earlyText)
      ) {
        throw new Error(
          `[MEDIUM_SELL Contract FAIL] MEDIUM_SELL must be an entertaining Reel FIRST and only call out "${productSpec.spokenDomainPhrase}" in the VERY FINAL sentence (found early product/pitch mention in clips 1..N-1)!`,
        );
      }
      if (!lastText.includes(expectedSpoken)) {
        throw new Error(
          `[MEDIUM_SELL Contract FAIL] Final sentence of MEDIUM_SELL must call out "${productSpec.spokenDomainPhrase}". Got: "${clips[clips.length - 1]?.spokenText}"`,
        );
      }
    } else if (sellIntensity === 'HARD_SELL') {
      const postHookEarly = clips.slice(1, Math.min(3, clips.length)).map((c) => c.spokenText).join(' ').toLowerCase();
      const clipsWithBrand = clips.filter((c) => {
        const t = c.spokenText.toLowerCase();
        return t.includes(expectedSpoken) || t.includes(domLower) || (brandWords && t.includes(brandWords));
      }).length;
      if ((!brandWords || !postHookEarly.includes(brandWords)) && !postHookEarly.includes(expectedSpoken)) {
        throw new Error(
          `[HARD_SELL Contract FAIL] HARD_SELL must keep clips[0] brand-free, then call out "${productSpec.canonicalBrand}" right after the hook (clips 2-3) and demo it throughout!`,
        );
      }
      if (clipsWithBrand < 2 || !lower.includes(expectedSpoken)) {
        throw new Error(
          `[HARD_SELL Contract FAIL] HARD_SELL must call out "${productSpec.canonicalBrand}" throughout (>= 2 clips) and include exact "${productSpec.spokenDomainPhrase}"!`,
        );
      }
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
async function synthesizeElevenLabsOnly(apiKey, modelId, voiceId, stability, text, outPath, voiceSpeed = 1.07) {
  if (!apiKey) {
    throw new Error(
      '[ELEVENLABS_REQUIRED] ELEVENLABS_API_KEY is missing in ~/repos/reels-factory/.env! Non-ElevenLabs TTS fallbacks are permanently disabled.',
    );
  }

  const snappedV3Stability = stability <= 0.25 ? 0.0 : stability >= 0.75 ? 1.0 : 0.5;
  const clampedSpeed = Math.min(1.15, Math.max(0.95, Number(voiceSpeed) || 1.07));
  const cleanText = modelId === 'eleven_v3' ? text : stripPerformanceTags(text);
  const voiceSettings =
    modelId === 'eleven_v3'
      ? { stability: snappedV3Stability, similarity_boost: 0.80, speed: clampedSpeed }
      : { stability: Math.max(0.48, stability), similarity_boost: 0.80, style: 0.04, speed: clampedSpeed, use_speaker_boost: true };

  const candidateAttempts = [
    {
      model: modelId,
      format: 'mp3_44100_192',
      body: {
        text: cleanText,
        model_id: modelId,
        voice_settings: voiceSettings,
      },
    },
    {
      model: modelId,
      format: 'mp3_44100_128',
      body: {
        text: cleanText,
        model_id: modelId,
        voice_settings: voiceSettings,
      },
    },
  ];
  // Graceful fallback if eleven_v3 endpoint rejects `speed` in voice_settings
  if (modelId === 'eleven_v3') {
    candidateAttempts.push({
      model: modelId,
      format: 'mp3_44100_128',
      body: {
        text: cleanText,
        model_id: modelId,
        voice_settings: { stability: snappedV3Stability, similarity_boost: 0.80 },
      },
    });
  }
  if (modelId !== 'eleven_multilingual_v2') {
    candidateAttempts.push({
      model: 'eleven_multilingual_v2',
      format: 'mp3_44100_128',
      body: {
        text: stripPerformanceTags(text),
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.44,
          similarity_boost: 0.82,
          style: 0.15,
          speed: clampedSpeed,
          use_speaker_boost: true,
        },
      },
    });
  }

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
async function verifyPronunciationWithScribe(apiKey, mp3Path, expectedFullText, productSpec, mustHearWords = [], sellIntensity = 'MEDIUM_SELL') {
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

    const brandCompact = seq.filter((w) => w !== 'dot' && w !== 'com').join('');
    if (sellIntensity === 'SOFT_SELL') {
      if (exactOrderHeard || (brandCompact.length >= 6 && compactHeard.includes(brandCompact))) {
        issues.push(
          `SOFT_SELL_SPOKE_PRODUCT_ALOUD(heard="${transcript}" — SOFT_SELL must have ZERO verbal product/domain callout!)`,
        );
      }
    } else if (!exactOrderHeard) {
      issues.push(
        `CANONICAL_VERBAL_DOMAIN_ORDER_MISMATCH(expected="${productSpec.spokenDomainPhrase}" / "${productSpec.canonicalDomain}", heard="${transcript}")`,
      );
    }
  }

  const NUM_SYNONYMS = {
    one: '1', two: '2', three: '3', four: '4', five: '5', six: '6',
    seven: '7', eight: '8', nine: '9', ten: '10', twelve: '12',
    forty: '40', hundred: '100', 'two hundred': '200',
  };
  for (const rawWord of mustHearWords) {
    const tok = rawWord.toLowerCase().trim();
    const numAlt = NUM_SYNONYMS[tok] || Object.entries(NUM_SYNONYMS).find(([, v]) => v === tok)?.[0] || '';
    if (
      tok &&
      !heardNorm.includes(tok) &&
      !compactHeard.includes(tok.replace(/[\s.-]+/g, '')) &&
      !(numAlt && heardNorm.includes(numAlt))
    ) {
      issues.push(`MISSING_TOKEN:${tok}`);
    }
  }

  return {
    transcript,
    verified: issues.length === 0,
    missingTokens: issues,
  };
}

function resolveFfmpegRunner() {
  return findFfmpegRunner(rootDir);
}

/**
 * Smooth Cross-Sentence Breath Tightener (`tightenInterSentencePauses`):
 * Compresses awkward >255ms TTS full-stop dead-air holes down to a natural 165ms human breath
 * via 16ms cosine crossfades purely inside silence margins (75ms away from speech edges, ZERO `atempo` warble)
 * while shifting character alignment timestamps to sub-millisecond accuracy.
 */
function tightenInterSentencePauses(mp3Path, alignment, targetGapSec = 0.165, maxAllowedGapSec = 0.255) {
  const chars = alignment?.characters ?? [];
  const starts = [...(alignment?.character_start_times_seconds ?? [])];
  const ends = [...(alignment?.character_end_times_seconds ?? [])];
  if (chars.length < 4 || starts.length !== chars.length || ends.length !== chars.length) {
    return { alignment, tightenedCount: 0, savedSec: 0, maxGapMs: 0 };
  }

  const totalDur = probeDurationSec(mp3Path);
  const xfade = 0.016;
  const marginAfter = 0.090;
  const marginBefore = targetGapSec + xfade - marginAfter;
  const isSpokenChar = (ch) => /[a-z0-9']/i.test(ch || '');
  const cuts = [];

  let i = 0;
  while (i < chars.length) {
    if (isSpokenChar(chars[i])) {
      i++;
      continue;
    }
    const pauseStart = i;
    while (i < chars.length && !isSpokenChar(chars[i])) i++;
    const pauseEnd = i - 1;
    if (pauseStart > 0 && pauseEnd + 1 < chars.length) {
      const prevEnd = ends[pauseStart - 1];
      const nextStart = starts[pauseEnd + 1];
      const gap = nextStart - prevEnd;
      if (Number.isFinite(gap) && gap > maxAllowedGapSec) {
        const cutStart = prevEnd + marginAfter;
        const cutEnd = nextStart - marginBefore;
        if (cutEnd - cutStart >= 0.055 && cutEnd < totalDur - 0.05) {
          cuts.push({
            pauseStartIdx: pauseStart,
            charIdxAfter: pauseEnd + 1,
            prevSpokenEndOrig: prevEnd,
            cutStart,
            cutEnd,
            removedSec: (cutEnd - cutStart) + xfade,
          });
        }
      }
    }
  }

  if (cuts.length === 0) {
    let maxGap = 0;
    for (let k = 1; k < chars.length; k++) {
      if (/\s/.test(chars[k - 1]) && !/\s/.test(chars[k])) {
        let p = k - 1;
        while (p > 0 && /\s/.test(chars[p])) p--;
        maxGap = Math.max(maxGap, (starts[k] - ends[p]) * 1000);
      }
    }
    return { alignment, tightenedCount: 0, savedSec: 0, maxGapMs: Math.round(maxGap) };
  }

  const segments = [];
  let cursor = 0;
  for (const c of cuts) {
    segments.push({ start: cursor, end: c.cutStart });
    cursor = c.cutEnd;
  }
  segments.push({ start: cursor, end: totalDur });

  const { bin: ffBin, prefix: ffPrefix, env: ffEnv } = resolveFfmpegRunner();

  const SR = 44100;
  const wavInPath = `${mp3Path}.in.wav`;
  const wavOutPath = `${mp3Path}.out.wav`;
  const tmpOut = `${mp3Path}.tight.mp3`;
  execFileSync(ffBin, [...ffPrefix, '-y', '-i', mp3Path, '-f', 'wav', '-c:a', 'pcm_s16le', '-ac', '1', '-ar', String(SR), wavInPath], { env: ffEnv, stdio: 'pipe' });
  const wavBuf = readFileSync(wavInPath);
  let dataOffset = 44;
  for (let p = 12; p < Math.min(wavBuf.length - 8, 512); p++) {
    if (wavBuf[p] === 0x64 && wavBuf[p + 1] === 0x61 && wavBuf[p + 2] === 0x74 && wavBuf[p + 3] === 0x61) {
      dataOffset = p + 8;
      break;
    }
  }
  const pcmSlice = wavBuf.subarray(dataOffset);
  const alignedBuf = Buffer.from(pcmSlice);
  const inSamples = new Int16Array(alignedBuf.buffer, alignedBuf.byteOffset, Math.floor(alignedBuf.byteLength / 2));
  const xfadeSamples = Math.round(xfade * SR);

  const segArrays = segments.map((seg) => {
    const s0 = Math.max(0, Math.min(inSamples.length, Math.round(seg.start * SR)));
    const s1 = Math.max(s0, Math.min(inSamples.length, Math.round(seg.end * SR)));
    return inSamples.subarray(s0, s1);
  });

  let outLen = segArrays[0].length;
  for (let idx = 1; idx < segArrays.length; idx++) {
    outLen += Math.max(0, segArrays[idx].length - xfadeSamples);
  }
  const outSamples = new Int16Array(outLen);
  outSamples.set(segArrays[0], 0);
  let writePos = segArrays[0].length;

  for (let idx = 1; idx < segArrays.length; idx++) {
    const nextSeg = segArrays[idx];
    const ov = Math.min(xfadeSamples, writePos, nextSeg.length);
    const ovStart = writePos - ov;
    for (let k = 0; k < ov; k++) {
      const w = 0.5 * (1 - Math.cos((Math.PI * k) / Math.max(1, ov)));
      outSamples[ovStart + k] = Math.round(outSamples[ovStart + k] * (1 - w) + nextSeg[k] * w);
    }
    if (nextSeg.length > ov) {
      outSamples.set(nextSeg.subarray(ov), writePos);
      writePos += nextSeg.length - ov;
    }
  }

  const pcmByteLen = writePos * 2;
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + pcmByteLen, 4);
  hdr.write('WAVEfmt ', 8);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(1, 22);
  hdr.writeUInt32LE(SR, 24);
  hdr.writeUInt32LE(SR * 2, 28);
  hdr.writeUInt16LE(2, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(pcmByteLen, 40);
  writeFileSync(wavOutPath, Buffer.concat([hdr, Buffer.from(outSamples.buffer, outSamples.byteOffset, pcmByteLen)]));
  execFileSync(
    ffBin,
    [...ffPrefix, '-y', '-i', wavOutPath, '-c:a', 'libmp3lame', '-b:a', '192k', tmpOut],
    { env: ffEnv, stdio: 'pipe' },
  );
  writeFileSync(mp3Path, readFileSync(tmpOut));
  execFileSync('/bin/rm', ['-f', wavInPath, wavOutPath, tmpOut]);

  let cumulativeShift = 0;
  let cutPtr = 0;
  for (let idx = 0; idx < chars.length; idx++) {
    while (cutPtr < cuts.length && idx >= cuts[cutPtr].charIdxAfter) {
      cumulativeShift += cuts[cutPtr].removedSec;
      cutPtr++;
    }
    const activeCut = cutPtr < cuts.length && idx >= cuts[cutPtr].pauseStartIdx && idx < cuts[cutPtr].charIdxAfter ? cuts[cutPtr] : null;
    if (activeCut) {
      const pStart = Math.max(0, activeCut.prevSpokenEndOrig - cumulativeShift);
      starts[idx] = Number(pStart.toFixed(4));
      ends[idx] = Number((pStart + 0.03).toFixed(4));
    } else {
      starts[idx] = Number(Math.max(0, starts[idx] - cumulativeShift).toFixed(4));
      ends[idx] = Number(Math.max(starts[idx], ends[idx] - cumulativeShift).toFixed(4));
    }
  }

  return {
    alignment: { characters: chars, character_start_times_seconds: starts, character_end_times_seconds: ends },
    tightenedCount: cuts.length,
    savedSec: Number(cumulativeShift.toFixed(3)),
    maxGapMs: Math.round(targetGapSec * 1000),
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
  const voiceKey = (spec.voice || 'liam').toLowerCase();
  const voiceId = VOICE_PRESETS[voiceKey] || spec.voiceId || VOICE_PRESETS.liam;
  const modelId = spec.modelId || 'eleven_v3';
  const stability = spec.stability ?? 0.50;
  const voiceSpeed = spec.voiceSpeed ?? 1.07;
  const targetBreathGapSec = spec.targetBreathGapSec ?? 0.135;
  const fps = spec.fps || 30;
  const playbackRate = spec.playbackRate ?? 1.0;
  if (Math.abs(playbackRate - 1.0) > 0.001) {
    throw new Error(`[PlaybackRate Gate FAIL] playbackRate must be native 1.0 (got ${playbackRate}).`);
  }
  const startOffsetFrames = spec.startOffsetFrames ?? 2;
  const outroTailFrames = spec.outroTailFrames ?? 28;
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

  const sellIntensity = spec.sellIntensity || 'MEDIUM_SELL';
  validateScriptBreathAndBrand(fullText, normalizedClips, productSpec, sellIntensity);

  const fullMp3Name = `${slugBase}-full-vo.mp3`;
  const fullMp3Path = resolve(outDir, fullMp3Name);
  const fullCachePath = resolve(outDir, `${slugBase}-full-vo.cache.json`);
  const expectedHash = computeHash({
    v: 'v5.3-elevenlabs-v3-pacing-hook',
    modelId,
    voiceId,
    stability,
    voiceSpeed,
    targetBreathGapSec,
    sellIntensity,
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
    const maxAsrAttempts = 3;
    for (let attemptIdx = 1; attemptIdx <= maxAsrAttempts; attemptIdx++) {
      console.log(`[${voiceKey}:${modelId}] Synthesizing ElevenLabs single-take studio VO (take ${attemptIdx}/${maxAsrAttempts}, speed=${voiceSpeed}) -> ${fullMp3Name} ...`);
      if (attemptIdx === 1) console.log(`  Spoken script: "${fullText}"`);
      const synth = await synthesizeElevenLabsOnly(apiKey, modelId, voiceId, stability, fullText, fullMp3Path, voiceSpeed);
      const tightened = tightenInterSentencePauses(fullMp3Path, synth.alignment, targetBreathGapSec);
      if (tightened.tightenedCount > 0) {
        console.log(
          `  [Smooth Breath Tightener] Trimmed ${tightened.tightenedCount} dead-air sentence gap(s) -> ~${Math.round(targetBreathGapSec * 1000)}ms natural breaths (saved ${tightened.savedSec}s).`,
        );
      }
      // Verify residual internal silence gaps via ffmpeg silencedetect (<= 280ms target to prevent D1 cue-card pauses)
      try {
        const ff = findFfmpegRunner([rootDir]);
        const probeRes = spawnSync(
          ff.bin,
          ['-hide_banner', '-i', fullMp3Path, '-af', 'silencedetect=noise=-38dB:d=0.28', '-f', 'null', '-'],
          { encoding: 'utf8', env: ff.env, stdio: ['ignore', 'pipe', 'pipe'] },
        );
        const stderrTxt = String(probeRes.stderr || '');
        const longGaps = [...stderrTxt.matchAll(/silence_duration:\s*([0-9.]+)/g)]
          .map((m) => Number(m[1]))
          .filter((d) => Number.isFinite(d) && d > 0.28);
        if (longGaps.length > 0) {
          console.warn(
            `  [Silence Gate WARN] Detected ${longGaps.length} internal pause(s) > 280ms (max ${Math.round(Math.max(...longGaps) * 1000)}ms) in ${fullMp3Name}. Lower targetBreathGapSec or re-roll with --force if D1 flags cue-card pacing.`,
          );
        }
      } catch {
        // Non-fatal if ffprobe/ffmpeg unavailable
      }
      alignment = tightened.alignment;
      resolvedModelId = synth.resolvedModelId;
      outputFormat = synth.outputFormat;
      asrResult = await verifyPronunciationWithScribe(
        apiKey,
        fullMp3Path,
        fullText,
        productSpec,
        spec.mustHearWords ?? [],
        sellIntensity,
      );
      if (asrResult.verified) break;
      console.warn(`  [scribe_v1 re-roll ${attemptIdx}/${maxAsrAttempts}] Heard "${asrResult.transcript}" (${asrResult.missingTokens.join(', ')})`);
    }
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
    sellIntensity: spec.sellIntensity || null,
    storyArchetype: spec.storyArchetype || null,
    formatSourceId: spec.formatSourceId || null,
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
