import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import productRegistry from '../products/product-registry.json';
import { REEL_FONTS, REEL_STYLES, REEL_V2_LAYOUT, ReelStyleId } from './reelStyles';
import { ClipManifestEntry, WordTimestamp } from './springPresets';

export interface EditorialCaptionsProps {
  clips: ClipManifestEntry[];
  styleId: ReelStyleId;
  /** Kept for backwards compatibility; v5.0 enforces pure geometric Geist sans matching DhSXCN0uq96 */
  serifWords?: string[];
  /** Compact words per upper-third beat (default 4 keeps natural 3-4 word 1-line DhSXCN0uq96 phrase cadence) */
  maxWordsPerPhrase?: number;
  hasChapterPill?: boolean;
  topOverride?: number;
}

function normalizeToken(w: string): string {
  return w
    .replace(/[^a-z0-9.%$×+-]/gi, '')
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase();
}

const PHONETIC_DISPLAY_MAP: Record<string, string> = {
  'forty': '40%',
  'six-hundred-seventy': '670',
  'nineteen-twenty': '1920',
  'two-fifty': '250px',
  'four-twenty': '420px',
  'hundred-forty': '140px',
  'seven-twenty': '720',
  'seven-twenty-pixel': '720px',
  'nine-forty': '940px',
  'two-thousand-dollar': '$2,000',
  'four-twenty-pixel': '420px',
  'point-eight-two': '0.82×',
};

const STATIC_DOMAIN_PREFIXES: Array<{ parts: string[]; joined: string }> = [
  { parts: ['safe', 'zone', 'crop'], joined: 'safezonecrop' },
  { parts: ['safe-zone', 'crop'], joined: 'safezonecrop' },
  { parts: ['split', 'hue'], joined: 'splithue' },
  { parts: ['split-hue'], joined: 'splithue' },
  { parts: ['clean', 'page'], joined: 'cleanpage' },
  { parts: ['clean-page'], joined: 'cleanpage' },
  { parts: ['time', 'zone', 'bar'], joined: 'timezonebar' },
  { parts: ['timezone', 'bar'], joined: 'timezonebar' },
  { parts: ['frame', 'cut'], joined: 'framecut' },
  { parts: ['frame-cut'], joined: 'framecut' },
  { parts: ['reel', 'factory'], joined: 'ReelFactory' },
  { parts: ['reel-factory'], joined: 'ReelFactory' },
];

const REGISTRY_DOMAIN_PREFIXES: Array<{ parts: string[]; joined: string }> = Object.values(
  productRegistry as Record<string, { canonicalDomain?: string; spokenWordSequence?: string[] }>,
).flatMap((entry) => {
  const seq = (entry.spokenWordSequence ?? []).map((s) => s.toLowerCase());
  const dotIdx = seq.indexOf('dot');
  const parts = dotIdx > 0 ? seq.slice(0, dotIdx) : [];
  const joined = (entry.canonicalDomain ?? '').split('.')[0] || '';
  return parts.length >= 2 && joined ? [{ parts, joined }] : [];
});

const MULTIWORD_DOMAIN_PREFIXES: Array<{ parts: string[]; joined: string }> = [
  ...REGISTRY_DOMAIN_PREFIXES,
  ...STATIC_DOMAIN_PREFIXES,
];

const MULTIWORD_NUMBER_MERGES: Array<{ parts: string[]; display: string }> = [
  { parts: ['safe', 'zone', "crop's"], display: "SafeZoneCrop's" },
  { parts: ['safe', 'zone', 'crop'], display: 'SafeZoneCrop' },
  { parts: ['split', "hue's"], display: "SplitHue's" },
  { parts: ['split', 'hue'], display: 'SplitHue' },
  { parts: ['two', 'hundred', 'dollars'], display: '$200' },
  { parts: ['two', 'hundred', 'bucks'], display: '$200' },
  { parts: ['seven', 'twenty', 'pixel'], display: '720px' },
  { parts: ['seven', 'twenty', 'pixels'], display: '720px' },
  { parts: ['four', 'twenty', 'pixel'], display: '420px' },
  { parts: ['two', 'fifty', 'pixel'], display: '250px' },
  { parts: ['seventy', 'four', 'percent'], display: '74%' },
  { parts: ['one', 'hundred', 'percent'], display: '100%' },
  { parts: ['ninety', 'six', 'percent'], display: '96%' },
  { parts: ['ninety', 'percent'], display: '90%' },
  { parts: ['eighty', 'percent'], display: '80%' },
  { parts: ['fifty', 'percent'], display: '50%' },
  { parts: ['forty', 'percent'], display: '40%' },
  { parts: ['thirty', 'percent'], display: '30%' },
  { parts: ['eight', 'percent'], display: '8%' },
  { parts: ['three', 'point', 'two', 'x'], display: '3.2×' },
  { parts: ['two', 'thousand'], display: '2,000' },
  { parts: ['one', 'eighty'], display: '180' },
  { parts: ['three', 'by', 'four'], display: '3:4' },
  { parts: ['one', 'by', 'one'], display: '1:1' },
  { parts: ['four', 'k'], display: '4K' },
];

function stripPunctLower(w: string): string {
  return w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Merges spaced phonetic tokens ("safe zone crop dot com" -> "safezonecrop.com")
 * and spoken percentages/numbers into crisp display tokens.
 */
function formatDisplayWords(rawWords: WordTimestamp[]): WordTimestamp[] {
  const out: WordTimestamp[] = [];
  let i = 0;
  while (i < rawWords.length) {
    const cur = rawWords[i]!;

    let matchedMultiDomain = false;
    for (const rule of MULTIWORD_DOMAIN_PREFIXES) {
      const len = rule.parts.length;
      const dotWord = rawWords[i + len];
      const tldWord = rawWords[i + len + 1];
      if (
        dotWord &&
        tldWord &&
        stripPunctLower(dotWord.word) === 'dot' &&
        /^(com|dev|io|ai|app)([,.;:?!])?$/i.test(tldWord.word)
      ) {
        const allMatch = rule.parts.every(
          (part, offset) => rawWords[i + offset] && stripPunctLower(rawWords[i + offset]!.word) === part,
        );
        if (allMatch) {
          const tldClean = stripPunctLower(tldWord.word);
          const punct = tldWord.word.match(/([,.;:?!])$/)?.[1] ?? '';
          out.push({
            word: `${rule.joined}.${tldClean}${punct}`,
            startFrame: cur.startFrame,
            endFrame: tldWord.endFrame,
          });
          i += len + 2;
          matchedMultiDomain = true;
          break;
        }
      }
    }
    if (matchedMultiDomain) continue;

    let matchedMultiNum = false;
    for (const rule of MULTIWORD_NUMBER_MERGES) {
      const len = rule.parts.length;
      const lastWord = rawWords[i + len - 1];
      if (!lastWord) continue;
      const allMatch = rule.parts.every(
        (part, offset) => rawWords[i + offset] && stripPunctLower(rawWords[i + offset]!.word) === part,
      );
      if (allMatch) {
        const punct = lastWord.word.match(/([,.;:?!])$/)?.[1] ?? '';
        out.push({
          word: `${rule.display}${punct}`,
          startFrame: cur.startFrame,
          endFrame: lastWord.endFrame,
        });
        i += len;
        matchedMultiNum = true;
        break;
      }
    }
    if (matchedMultiNum) continue;

    const next1 = rawWords[i + 1];
    const next2 = rawWords[i + 2];

    if (
      next1 &&
      next2 &&
      stripPunctLower(next1.word) === 'dot' &&
      /^(com|dev|io|ai|app)([,.;:?!])?$/i.test(next2.word)
    ) {
      const tldClean = stripPunctLower(next2.word);
      const punct = next2.word.match(/([,.;:?!])$/)?.[1] ?? '';
      out.push({
        word: `${stripPunctLower(cur.word)}.${tldClean}${punct}`,
        startFrame: cur.startFrame,
        endFrame: next2.endFrame,
      });
      i += 3;
      continue;
    }

    const trailPunct = cur.word.match(/([,.;:?!])$/)?.[1] ?? '';
    const bare = cur.word.replace(/[,.;:?!]+$/, '').toLowerCase();
    const mapped = PHONETIC_DISPLAY_MAP[bare];
    if (mapped) {
      out.push({
        word: `${mapped}${trailPunct}`,
        startFrame: cur.startFrame,
        endFrame: cur.endFrame,
      });
    } else {
      out.push(cur);
    }
    i += 1;
  }
  return out;
}

const SOLO_PIVOT_OPENERS = new Set(['but', 'so', 'wait', 'now']);
const WEAK_PHRASE_OPENERS = new Set(['the', 'a', 'an']);
const WEAK_PREPOSITION_OPENERS = new Set(['of', 'to', 'in', 'on', 'at', 'by']);
const DANGLING_PHRASE_ENDERS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'by',
  'your', 'my', 'our', 'their', 'its',
]);

function partitionClauseBalanced(clause: WordTimestamp[], effectiveMax: number): WordTimestamp[][] {
  const n = clause.length;
  if (n === 0) return [];
  if (n <= effectiveMax) {
    const joinedLen = clause.reduce((acc, w, idx) => acc + w.word.length + (idx > 0 ? 1 : 0), 0);
    if (joinedLen <= 29) return [clause];
  }
  // Allow 5 short words on one single line if <= 23 chars (e.g. "So drop your frame in,")
  if (n === 5) {
    const joinedLen = clause.reduce((acc, w, idx) => acc + w.word.length + (idx > 0 ? 1 : 0), 0);
    if (joinedLen <= 23) return [clause];
  }

  const dpCost = new Array<number>(n + 1).fill(Number.POSITIVE_INFINITY);
  const dpNext = new Array<number>(n + 1).fill(n);
  dpCost[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    let chars = 0;
    for (let j = i; j < Math.min(n, i + Math.max(effectiveMax, 4)); j++) {
      const w = clause[j]!;
      chars += w.word.length + (j > i ? 1 : 0);
      const count = j - i + 1;
      if (count > effectiveMax && !(count === 5 && chars <= 22)) break;
      if (count >= 2 && chars > 29) break;

      let cost = 0;
      const firstBare = stripPunctLower(clause[i]!.word);
      const lastBare = stripPunctLower(clause[j]!.word);
      const isLastChunk = j === n - 1;

      if (count === 1 && n > 1) cost += 52;
      else if (count === 2 && n > 2) cost += 6;
      else if (count === 4 && chars > 26) cost += 4;

      if (i > 0 && WEAK_PHRASE_OPENERS.has(firstBare)) cost += 62;
      if (i > 0 && WEAK_PREPOSITION_OPENERS.has(firstBare)) cost += 18;
      if (!isLastChunk && DANGLING_PHRASE_ENDERS.has(lastBare)) cost += 58;

      const cand = cost + dpCost[j + 1]!;
      if (cand < dpCost[i]!) {
        dpCost[i] = cand;
        dpNext[i] = j + 1;
      }
    }
  }

  const out: WordTimestamp[][] = [];
  let cur = 0;
  while (cur < n) {
    const nxt = dpNext[cur] ?? Math.min(n, cur + effectiveMax);
    out.push(clause.slice(cur, Math.max(cur + 1, nxt)));
    cur = Math.max(cur + 1, nxt);
  }
  return out;
}

/**
 * Splits spoken words into natural DhSXCN0uq96-style 3–4 word single-line phrase beats (<= 29 chars),
 * preventing orphan function words ("the", "and") from stranding at phrase boundaries.
 */
function buildEditorialPhrases(words: WordTimestamp[], maxWords: number): WordTimestamp[][] {
  const effectiveMax = Math.min(Math.max(2, maxWords), 4);
  const phrases: WordTimestamp[][] = [];
  let clauseBuf: WordTimestamp[] = [];

  const flushClause = () => {
    if (clauseBuf.length === 0) return;
    phrases.push(...partitionClauseBalanced(clauseBuf, effectiveMax));
    clauseBuf = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const next = words[i + 1];
    const bare = stripPunctLower(w.word);
    const endsClause = /[,.;:?!—–]$/.test(w.word);
    const pauseBeforeNext = next ? next.startFrame - w.endFrame : 99;

    // Dramatic punctuated or >=8f-paused solo pivot opener ("But,", "So,")
    if (clauseBuf.length === 0 && SOLO_PIVOT_OPENERS.has(bare) && (endsClause || pauseBeforeNext >= 8)) {
      phrases.push([w]);
      continue;
    }

    clauseBuf.push(w);
    if (endsClause || pauseBeforeNext >= 9) {
      flushClause();
    }
  }
  flushClause();
  return phrases;
}

const STOP_CONTEXT_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'so', 'to', 'of', 'in', 'on', 'at', 'for', 'with',
  'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'it', 'its', "it's", 'that', 'this',
  'your', 'my', 'our', 'their', 'you', 'we', 'they', 'into', 'across', 'until', 'when', 'while',
]);

export const EditorialCaptions: React.FC<EditorialCaptionsProps> = ({
  clips,
  styleId,
  maxWordsPerPhrase = 4,
  hasChapterPill = false,
  topOverride,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const activeClipIndex = clips.findIndex((c, idx) => {
    const isLast = idx === clips.length - 1;
    const nextStart = clips[idx + 1]?.startFrame ?? c.startFrame + c.durationInFrames + 18;
    const lastWordEnd =
      c.words.length > 0 ? c.words[c.words.length - 1]!.endFrame : c.startFrame + c.durationInFrames;
    const upperBound = isLast
      ? Number.POSITIVE_INFINITY
      : nextStart - lastWordEnd > 10
        ? Math.min(nextStart - 2, lastWordEnd + 8)
        : nextStart;
    const lowerBound = idx === 0 ? 0 : Math.max(0, c.startFrame - 4);
    return frame >= lowerBound && frame < upperBound;
  });
  if (activeClipIndex === -1) return null;
  const activeClip = clips[activeClipIndex]!;

  const rawCleanWords = activeClip.words.filter((w) => !/^\[.*\]$/.test(w.word.trim()));
  if (rawCleanWords.length === 0) return null;
  const cleanWords = formatDisplayWords(rawCleanWords);

  const highlightTokens: string[] = [];
  for (const hw of activeClip.highlightWords ?? []) {
    highlightTokens.push(normalizeToken(hw));
    const mapped = PHONETIC_DISPLAY_MAP[hw.toLowerCase()];
    if (mapped) highlightTokens.push(normalizeToken(mapped));
    if (hw.toLowerCase() === 'safezonecrop') highlightTokens.push(normalizeToken('safezonecrop.com'));
    if (hw.toLowerCase() === 'splithue') highlightTokens.push(normalizeToken('splithue.com'));
  }
  const highlightSet = new Set(highlightTokens);

  const phrases = buildEditorialPhrases(cleanWords, maxWordsPerPhrase);
  let activePhrase = phrases[0]!;
  for (const p of phrases) {
    if (frame >= p[0]!.startFrame - 3) {
      activePhrase = p;
    }
  }

  // Pick at most ONE primary accent word: prioritize canonical domain tokens (.com/.dev/.io/.ai/.app)
  // before numbers or explicit highlight words so a generic word never steals the accent slot from the domain.
  let primaryAccentIdx = -1;
  for (let i = 0; i < activePhrase.length; i++) {
    const norm = normalizeToken(activePhrase[i]!.word);
    if (/\.(com|dev|io|ai|app)$/i.test(norm)) {
      primaryAccentIdx = i;
      break;
    }
  }
  if (primaryAccentIdx === -1) {
    for (let i = 0; i < activePhrase.length; i++) {
      const norm = normalizeToken(activePhrase[i]!.word);
      if (/[0-9%$×]/.test(norm) || highlightSet.has(norm)) {
        primaryAccentIdx = i;
        break;
      }
    }
  }
  let boldInkIdx = -1;
  if (primaryAccentIdx === -1) {
    let bestLen = 0;
    activePhrase.forEach((w, idx) => {
      const norm = normalizeToken(w.word);
      if (!STOP_CONTEXT_WORDS.has(norm) && norm.length >= bestLen) {
        bestLen = norm.length;
        boldInkIdx = idx;
      }
    });
    if (boldInkIdx === -1) boldInkIdx = activePhrase.length - 1;
  } else {
    // Allow one crisp dark-ink noun alongside the blue accent word (just like DhSXCN0uq96 #05 "It [makes:blue] my [reels,:ink]")
    activePhrase.forEach((w, idx) => {
      const norm = normalizeToken(w.word);
      if (idx !== primaryAccentIdx && !STOP_CONTEXT_WORDS.has(norm) && norm.length >= 4) {
        boldInkIdx = idx;
      }
    });
  }

  const top =
    topOverride ?? (hasChapterPill ? REEL_V2_LAYOUT.captionTopWithPill : REEL_V2_LAYOUT.captionTopNoPill);

  const easeOutCubic = Easing.out(Easing.cubic);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: REEL_V2_LAYOUT.captionSideMargin,
        right: REEL_V2_LAYOUT.captionSideMargin,
        minHeight: 132,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        zIndex: 80,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          rowGap: 8,
          maxWidth: 900,
        }}
      >
        {activePhrase.map((w, idx) => {
          const isOpeningHookFirstWord = activeClipIndex === 0 && activePhrase === phrases[0] && idx === 0;
          const effectiveStartFrame = isOpeningHookFirstWord ? Math.min(w.startFrame, 0) : w.startFrame;
          const localFrame = frame - effectiveStartFrame;

          // Progressive word-by-word arrival (DhSXCN0uq96 exact mechanic):
          // Unspoken future words stay completely unmounted (ZERO pre-parked blurry ghost haze!).
          // Right as each word is about to be spoken (localFrame -5 .. +2), it smoothly expands its slot
          // and snaps from Gaussian blur (9.5px -> 0px) and opacity (0 -> 1) into sharp geometric sans.
          if (localFrame < -5) {
            return null;
          }

          const rawEnter = interpolate(localFrame, [-5, 2], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const enterProgress = easeOutCubic(rawEnter);

          const rawSlot = interpolate(localFrame, [-5, 1], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const slotExpand = easeOutCubic(rawSlot);

          const blurPx = interpolate(enterProgress, [0, 1], [9.5, 0]);
          const opacity = interpolate(enterProgress, [0, 0.35, 1], [0, 0.55, 1]);
          const yOffset = interpolate(enterProgress, [0, 1], [5, 0]);
          const wordScale = interpolate(enterProgress, [0, 1], [0.96, 1]);

          // Generous deterministic slot width so already-visible words glide left smoothly over 6 frames (zero 1-frame jump, zero clipping!)
          const estimatedNaturalPx = Math.max(72, w.word.length * 38 + 44);
          const animatedMaxWidth = slotExpand >= 0.995 ? 920 : Math.max(2, Math.round(estimatedNaturalPx * slotExpand));
          const gapLeft = idx === 0 ? 0 : Number((14.5 * slotExpand).toFixed(2));

          const norm = normalizeToken(w.word);
          const isPrimaryAccent = idx === primaryAccentIdx;
          const isBoldInk = idx === boldInkIdx || highlightSet.has(norm);

          const accentPop =
            localFrame >= 0
              ? spring({
                  frame: localFrame,
                  fps,
                  config: { damping: 18, stiffness: 250, mass: 0.5 },
                })
              : 0;

          let wordColor = tokens.mutedInk;
          let fontWeight = 560;
          if (isPrimaryAccent) {
            fontWeight = 780;
            if (tokens.captionMode === 'figma-selection-box' || tokens.captionMode === 'lime-underline') {
              wordColor = tokens.ink;
            } else {
              wordColor = tokens.accent;
            }
          } else if (isBoldInk) {
            fontWeight = 750;
            wordColor = tokens.ink;
          }

          const showFigmaBox =
            tokens.captionMode === 'figma-selection-box' && isPrimaryAccent && localFrame >= -1;
          const showLimeUnderline =
            tokens.captionMode === 'lime-underline' && isPrimaryAccent && localFrame >= -1;

          return (
            <span
              key={`${w.word}-${w.startFrame}-${idx}`}
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                maxWidth: animatedMaxWidth,
                marginLeft: gapLeft,
                overflow: 'visible',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  padding: showFigmaBox ? '2px 13px 4px 13px' : '2px 1px',
                  fontFamily: REEL_FONTS.sans,
                  fontStyle: 'normal',
                  fontWeight,
                  fontSize: 55,
                  lineHeight: 1.15,
                  letterSpacing: '-0.034em',
                  color: wordColor,
                  opacity,
                  filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  transform: `translateY(${yOffset.toFixed(2)}px) scale(${wordScale.toFixed(3)})`,
                  transformOrigin: 'center baseline',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {showFigmaBox && (
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: tokens.accentSoft,
                      border: `1.8px solid ${tokens.accent}`,
                      transform: `scale(${0.92 + 0.08 * accentPop})`,
                      opacity: Math.min(1, accentPop * 1.25),
                      pointerEvents: 'none',
                    }}
                  >
                    {[
                      { top: -4, left: -4 },
                      { top: -4, right: -4 },
                      { bottom: -4, left: -4 },
                      { bottom: -4, right: -4 },
                    ].map((pos, hIdx) => (
                      <span
                        key={hIdx}
                        style={{
                          position: 'absolute',
                          width: 6.5,
                          height: 6.5,
                          backgroundColor: tokens.accent,
                          ...pos,
                        }}
                      />
                    ))}
                  </span>
                )}

                <span style={{ position: 'relative', zIndex: 2 }}>{w.word}</span>

                {showLimeUnderline && (
                  <span
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: tokens.accent,
                      transformOrigin: 'left center',
                      transform: `scaleX(${Math.max(0.08, Math.min(1, accentPop))})`,
                    }}
                  />
                )}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
