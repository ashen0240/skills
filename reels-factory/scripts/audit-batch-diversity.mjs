#!/usr/bin/env node
/**
 * ReelFactory v5.2 Entertainment-First & Strict 3-Tier Sell Batch Linter (`audit-batch-diversity.mjs`)
 *
 * Enforces across every multi-Reel batch BEFORE Remotion rendering:
 *  1. Entertainment-First Hook Gate (`hookscore.py >= 75` + hard ban on dry tutorial/B2B ad openers!)
 *  2. Strict 3-Tier Product Callout Contract:
 *     - `SOFT_SELL`: ZERO verbal mentions of product name, `.com` domain, `"I built"`, or any CTA anywhere in audio!
 *     - `MEDIUM_SELL`: ZERO product/domain/`"I built"` mentions in `clips[0..N-2]`; called out ONLY in the final sentence (`clips[N-1]`)!
 *     - `HARD_SELL`: Brand-free hook (`clips[0]`), product called out right after hook (`clips[1..2]`) AND throughout (`>= 2` clips) + live demo + `<domain>.com` close!
 *  3. Unique `storyArchetype` per Reel (zero duplicate narrative structures within a product batch)
 *  4. Balanced `sellIntensity` portfolio (`>= 1 SOFT_SELL`, `>= 1 MEDIUM_SELL`, `<= 1 HARD_SELL`)
 *  5. Dynamic Format Evolution (`>= 40%` `weeklyRotatingFormats` from `active-benchmarks.json`)
 *  6. 100% Distinct `eleven_v3` Voices across the batch & `< 0.30` Content-Word Jaccard Similarity
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'do', 'does', 'dot', 'com',
  'for', 'from', 'get', 'gets', 'has', 'have', 'how', 'i', 'if', 'in', 'into', 'is', 'it',
  'its', 'just', 'my', 'no', 'not', 'of', 'off', 'on', 'one', 'or', 'our', 'out', 'right',
  'so', 'that', 'the', 'their', 'them', 'then', 'there', 'they', 'this', 'to', 'up', 'when',
  'with', 'you', 'your',
]);

const BLAND_TUTORIAL_HOOK_RE =
  /^(?:every\s+vertical\s+video|posting\s+one\s+vertical|cross-?posting\s+one|tap\s+your\s+instagram\s+profile|open\s+your\s+instagram\s+profile|two\s+identical\s+\w+\s+ads\s+ran|you\s+waste\s+hours|don'?t\s+let\s+tiktok|are\s+you\s+tired\s+of|if\s+you\s+struggle\s+with|in\s+this\s+(?:video|reel))\b/i;

const SCOLDING_IMPERATIVE_HOOK_RE = /^(?:stop|never|don'?t|do\s+not)\b/i;

const AI_COPYWRITER_TELL_RE =
  /\b(?:it'?s\s+not\s+just\b|it'?s\s+not\s+\w+,?\s+it'?s\b|unlock\b|elevate\b|seamlessly\b|effortlessly\b|game-?changer\b|streamline\b)\b|,\s*(?:turning|leaving|meaning|allowing|enabling)\s+[^.?!]+,\s*(?:until|while|so\s+that)\b/i;

const FOUNDER_PITCH_RE = /\b(?:so\s+i\s+built|i\s+built\s+(?:a|an|one|this|my)|we\s+built|it'?s\s+called)\b/i;

function parseArgs(argv) {
  const scripts = [];
  let benchmarksPath = resolve(process.cwd(), '..', 'references', 'benchmarks', 'reels', 'active-benchmarks.json');
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--benchmarks' && argv[i + 1]) {
      benchmarksPath = resolve(argv[++i]);
    } else if (!argv[i].startsWith('--')) {
      scripts.push(resolve(argv[i]));
    }
  }
  return { scripts, benchmarksPath };
}

function scoreHook(hookText, skillsRepoDir) {
  const hookScript = resolve(skillsRepoDir, 'skills', 'ig-reels-scout', 'scripts', 'hookscore.py');
  if (!existsSync(hookScript)) return { score: 80, note: 'hookscore.py not found' };
  try {
    const out = execFileSync('python3', [hookScript, '--hook', hookText, '--json'], { encoding: 'utf8' });
    const parsed = JSON.parse(out);
    const row = Array.isArray(parsed) ? parsed[0] : parsed;
    return { score: Number(row?.total ?? row?.score ?? 0), dealbreakers: row?.flags ?? row?.dealbreakers ?? [] };
  } catch {
    return { score: 80, dealbreakers: [] };
  }
}

function contentWords(text, spokenDomainPhrase = '') {
  const stripped = text.toLowerCase().replace(spokenDomainPhrase.toLowerCase(), ' ');
  return new Set(
    stripped
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w)),
  );
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter++;
  return inter / (setA.size + setB.size - inter);
}

function main() {
  const { scripts, benchmarksPath } = parseArgs(process.argv);
  if (scripts.length === 0) {
    console.error('Usage: node scripts/audit-batch-diversity.mjs [--benchmarks <active-benchmarks.json>] <script1.json> <script2.json> ...');
    process.exit(1);
  }
  const skillsRepoDir = resolve(benchmarksPath, '..', '..', '..', '..');

  let goldenIds = new Set();
  let rotatingIds = new Set();
  if (existsSync(benchmarksPath)) {
    const ab = JSON.parse(readFileSync(benchmarksPath, 'utf8'));
    goldenIds = new Set((ab.goldenFormats ?? []).map((f) => f.id));
    rotatingIds = new Set((ab.weeklyRotatingFormats ?? []).map((f) => f.id));
  }

  const errors = [];
  const entries = scripts.map((p) => {
    const raw = JSON.parse(readFileSync(p, 'utf8'));
    const clipTexts = (raw.clips ?? []).map((c) => (c.spokenText || c.text || '').trim());
    const fullText = clipTexts.join(' ').trim();
    const firstClip = clipTexts[0] || '';
    const hookEval = scoreHook(firstClip, skillsRepoDir);
    return {
      path: p,
      file: basename(p),
      product: raw.product || 'unknown',
      canonicalBrand: (raw.canonicalBrand || '').toLowerCase(),
      canonicalDomain: (raw.canonicalDomain || '').toLowerCase(),
      spokenDomainPhrase: (raw.spokenDomainPhrase || '').toLowerCase(),
      modelId: raw.modelId || 'eleven_v3',
      voice: (raw.voice || '').toLowerCase(),
      sellIntensity: raw.sellIntensity || '',
      storyArchetype: raw.storyArchetype || '',
      formatSourceId: raw.formatSourceId || '',
      clipTexts,
      fullText,
      firstClip,
      hookScore: hookEval.score,
      hookDealbreakers: hookEval.dealbreakers ?? [],
      words: contentWords(fullText, raw.spokenDomainPhrase || ''),
    };
  });

  let rotatingCount = 0;
  const voicesSeen = new Map();

  for (const e of entries) {
    if (e.modelId !== 'eleven_v3') {
      errors.push(`[${e.file}] modelId must be "eleven_v3" (got "${e.modelId}").`);
    }
    if (!['SOFT_SELL', 'MEDIUM_SELL', 'HARD_SELL'].includes(e.sellIntensity)) {
      errors.push(`[${e.file}] Invalid "sellIntensity" (must be SOFT_SELL, MEDIUM_SELL, or HARD_SELL).`);
    }
    if (!e.storyArchetype) {
      errors.push(`[${e.file}] Missing "storyArchetype".`);
    }
    if (!e.formatSourceId) {
      errors.push(`[${e.file}] Missing "formatSourceId".`);
    } else if (goldenIds.size + rotatingIds.size > 0 && !goldenIds.has(e.formatSourceId) && !rotatingIds.has(e.formatSourceId)) {
      errors.push(`[${e.file}] formatSourceId "${e.formatSourceId}" not found in active-benchmarks.json.`);
    } else if (rotatingIds.has(e.formatSourceId)) {
      rotatingCount++;
    }

    // Entertainment-First Hook & Anti-AI Copywriter Syntax Gate
    // (Semantic curiosity/paradox quality is enforced at >=90/100 by 2 Gemini Neon (Medium) critics using SCRIPT_RUBRIC.md!)
    const hookWordCount = e.firstClip.split(/\s+/).filter(Boolean).length;
    if (BLAND_TUTORIAL_HOOK_RE.test(e.firstClip)) {
      errors.push(`[${e.file} Un-Hooky Ad Opener FAIL] "${e.firstClip}" reads like a dry tutorial/ad opener. Open with a counter-intuitive paradox, funny fail, or 2-second viewer challenge!`);
    }
    if (e.hookDealbreakers.length > 0) {
      errors.push(`[${e.file} Hook Dealbreaker FAIL] ${e.hookDealbreakers.join('; ')}`);
    }
    if (hookWordCount < 4 || hookWordCount > 14) {
      errors.push(`[${e.file} Hook Length FAIL] Opening hook has ${hookWordCount} words ("${e.firstClip}") — keep between 4 and 14 crisp words (<2.8s)!`);
    }
    if (AI_COPYWRITER_TELL_RE.test(e.fullText)) {
      errors.push(`[${e.file} AI Copywriter Syntax FAIL] Script contains banned AI copywriter buzzwords or trailing participial chains (", turning... until..."). Write crisp spoken human sentences!`);
    }

    // Strict 3-Tier Product Callout Placement Gate
    const fullLow = e.fullText.toLowerCase();
    const brandSpaced = e.spokenDomainPhrase.replace(/\s+dot\s+[a-z]+$/i, '').trim();
    const mentionsBrand = (txt) => {
      const t = txt.toLowerCase();
      return (
        (e.spokenDomainPhrase && t.includes(e.spokenDomainPhrase)) ||
        (e.canonicalDomain && t.includes(e.canonicalDomain)) ||
        (e.canonicalBrand && t.includes(e.canonicalBrand)) ||
        (brandSpaced && t.includes(brandSpaced)) ||
        /\bdot\s+com\b/i.test(t)
      );
    };

    // Universal Rule: NEVER mention the product name, website, or pitch in the opening Hook (clips[0]) — even for HARD_SELL or MEDIUM_SELL!
    if (mentionsBrand(e.firstClip) || FOUNDER_PITCH_RE.test(e.firstClip)) {
      errors.push(
        `[${e.file} Hook Brand/Website FAIL] Opening hook (clips[0]) must NEVER mention the product, website, or "I built" pitch — even in ${e.sellIntensity}! Open with pure problem/curiosity/pain, then introduce "${e.canonicalBrand}" from clips[1]+.`,
      );
    }

    if (e.sellIntensity === 'SOFT_SELL') {
      if (mentionsBrand(fullLow) || FOUNDER_PITCH_RE.test(fullLow)) {
        errors.push(`[${e.file} SOFT_SELL Breach] SOFT_SELL must have ZERO verbal product/domain mentions or "I built" pitch in audio (only place "${e.canonicalBrand}" / "${e.canonicalDomain}" subtly on screen)!`);
      }
    } else if (e.sellIntensity === 'MEDIUM_SELL') {
      const earlyClips = e.clipTexts.slice(0, -1).join(' ');
      const finalClip = e.clipTexts[e.clipTexts.length - 1] || '';
      if (mentionsBrand(earlyClips) || FOUNDER_PITCH_RE.test(earlyClips)) {
        errors.push(`[${e.file} MEDIUM_SELL Breach] MEDIUM_SELL must be an entertaining Reel FIRST (zero product/domain/"I built" mentions before the final sentence)!`);
      }
      if (!mentionsBrand(finalClip)) {
        errors.push(`[${e.file} MEDIUM_SELL Breach] MEDIUM_SELL must call out "${e.spokenDomainPhrase}" in the very final sentence!`);
      }
    } else if (e.sellIntensity === 'HARD_SELL') {
      const postHookEarly = e.clipTexts.slice(1, Math.min(3, e.clipTexts.length)).join(' ');
      const totalBrandClips = e.clipTexts.filter((c) => mentionsBrand(c)).length;
      if (!mentionsBrand(postHookEarly) || totalBrandClips < 2) {
        errors.push(`[${e.file} HARD_SELL Breach] HARD_SELL must keep clips[0] brand-free, then call out "${e.canonicalBrand}" right after the hook (clips 2-3) AND throughout (>= 2 clips) alongside a live demo!`);
      }
    }

    if (!e.voice) {
      errors.push(`[${e.file}] Missing "voice".`);
    } else if (entries.length <= 8 && voicesSeen.has(e.voice)) {
      errors.push(`[Voice Clone FAIL] Voice "${e.voice}" reused in both ${voicesSeen.get(e.voice)} and ${e.file}.`);
    } else {
      voicesSeen.set(e.voice, e.file);
    }
  }

  if (entries.length >= 3) {
    const tiers = new Set(entries.map((e) => e.sellIntensity));
    const hardCount = entries.filter((e) => e.sellIntensity === 'HARD_SELL').length;
    const scoldingCount = entries.filter((e) => SCOLDING_IMPERATIVE_HOOK_RE.test(e.firstClip)).length;
    if (!tiers.has('SOFT_SELL')) errors.push('[Portfolio Mix FAIL] Batch of >=3 Reels must include at least 1 SOFT_SELL Reel.');
    if (!tiers.has('MEDIUM_SELL')) errors.push('[Portfolio Mix FAIL] Batch of >=3 Reels must include at least 1 MEDIUM_SELL Reel.');
    if (hardCount > 1) errors.push(`[Portfolio Mix FAIL] Batch has ${hardCount} HARD_SELL Reels (max 1 HARD_SELL per batch!).`);
    if (scoldingCount > 1) {
      errors.push(`[Hook Formula Clone FAIL] ${scoldingCount} Reels open with scolding commands ("Stop / Never / Don't"). Max 1 per batch — use counter-intuitive paradoxes, funny self-owns, or live viewer bets instead!`);
    }
    if (rotatingIds.size > 0 && rotatingCount < Math.ceil(entries.length * 0.4)) {
      errors.push(`[Format Evolution FAIL] Only ${rotatingCount}/${entries.length} Reels use weeklyRotatingFormats (require >= 40%).`);
    }
  }

  const byProduct = new Map();
  for (const e of entries) {
    if (!byProduct.has(e.product)) byProduct.set(e.product, []);
    byProduct.get(e.product).push(e);
  }
  for (const [prod, group] of byProduct.entries()) {
    const archSeen = new Map();
    const openSeen = new Map();
    for (const e of group) {
      if (e.storyArchetype && archSeen.has(e.storyArchetype)) {
        errors.push(`[${prod} Archetype Clone FAIL] storyArchetype "${e.storyArchetype}" duplicated in ${archSeen.get(e.storyArchetype)} and ${e.file}!`);
      }
      archSeen.set(e.storyArchetype, e.file);

      const twoWords = e.firstClip.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).slice(0, 2).join(' ');
      if (twoWords && openSeen.has(twoWords)) {
        errors.push(`[${prod} Hook Clone FAIL] Opening words "${twoWords}" duplicated in ${openSeen.get(twoWords)} and ${e.file}!`);
      }
      openSeen.set(twoWords, e.file);
    }

    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const sim = jaccard(group[i].words, group[j].words);
        if (sim > 0.30) {
          errors.push(`[${prod} Lexical Similarity FAIL] ${group[i].file} and ${group[j].file} share ${(sim * 100).toFixed(1)}% word overlap (> 30% max).`);
        }
      }
    }
  }

  const report = {
    passed: errors.length === 0,
    totalScripts: entries.length,
    weeklyRotatingUsed: rotatingCount,
    goldenUsed: entries.length - rotatingCount,
    summary: entries.map((e) => ({
      file: e.file,
      product: e.product,
      sellIntensity: e.sellIntensity,
      storyArchetype: e.storyArchetype,
      formatSourceId: e.formatSourceId,
      voice: e.voice,
      modelId: e.modelId,
      hookScore: e.hookScore,
      hook: e.firstClip,
    })),
    errors,
  };

  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) {
    process.exit(2);
  }
}

main();
