import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, REEL_V2_LAYOUT, ReelStyleId } from './reelStyles';
import { ClipManifestEntry, WordTimestamp } from './springPresets';

export interface EditorialCaptionsProps {
  clips: ClipManifestEntry[];
  styleId: ReelStyleId;
  /** Words marked here render in italic Instrument Serif on `minimalistic` style */
  serifWords?: string[];
  /** Words per balanced upper-third phrase (4–5 keeps 1–2 crisp editorial lines) */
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

const MULTIWORD_DOMAIN_PREFIXES: Array<{ parts: string[]; joined: string }> = [
  { parts: ['safe', 'zone', 'crop'], joined: 'safezonecrop' },
  { parts: ['safe-zone', 'crop'], joined: 'safezonecrop' },
  { parts: ['split', 'hue'], joined: 'splithue' },
  { parts: ['split-hue'], joined: 'splithue' },
  { parts: ['clean', 'page'], joined: 'cleanpage' },
  { parts: ['clean-page'], joined: 'cleanpage' },
  { parts: ['zone', 'scrub'], joined: 'zonescrub' },
  { parts: ['zone-scrub'], joined: 'zonescrub' },
  { parts: ['frame', 'cut'], joined: 'framecut' },
  { parts: ['frame-cut'], joined: 'framecut' },
  { parts: ['reel', 'factory'], joined: 'reelfactory' },
  { parts: ['reel-factory'], joined: 'reelfactory' },
];

const MULTIWORD_NUMBER_MERGES: Array<{ parts: string[]; display: string }> = [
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
 * Normalizes spoken phonetic tokens into crisp editorial display typography without altering ElevenLabs audio:
 * - Merges spaced phonetic domains ("safe zone crop dot com" -> "safezonecrop.com") so TTS pronounces every syllable cleanly!
 * - Merges single-token domains ("<domain> dot com" -> "<domain>.com")
 * - Merges spoken numbers/percentages ("forty percent" -> "40%", "seventy four percent" -> "74%")
 */
function formatDisplayWords(rawWords: WordTimestamp[]): WordTimestamp[] {
  const out: WordTimestamp[] = [];
  let i = 0;
  while (i < rawWords.length) {
    const cur = rawWords[i]!;

    // 1. Check multi-word phonetic domain sequences: e.g. ["safe", "zone", "crop", "dot", "com."]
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

    // 2. Check multi-word spoken numbers/percentages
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

    // 3. Merge single-token "<domain>" + "dot" + "com[,.:]?" -> "<domain>.com[,.:]?"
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

/**
 * Splits a sentence's word timestamps into balanced 3–5 word editorial phrases,
 * avoiding 1-word comma orphans (e.g. pulling a trailing "box," into the phrase).
 */
function buildEditorialPhrases(words: WordTimestamp[], maxWords: number): WordTimestamp[][] {
  const phrases: WordTimestamp[][] = [];
  let buf: WordTimestamp[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    buf.push(w);
    const endsClause = /[,.;:?!—–]$/.test(w.word);
    const nextWordEndsClause = i + 1 < words.length && /[,.;:?!—–]$/.test(words[i + 1]!.word);
    const remaining = words.length - 1 - i;

    if (endsClause && buf.length >= 2 && remaining >= 2) {
      phrases.push(buf);
      buf = [];
    } else if (buf.length >= maxWords && !nextWordEndsClause && remaining >= 2) {
      phrases.push(buf);
      buf = [];
    }
  }
  if (buf.length > 0) {
    if (buf.length === 1 && phrases.length > 0) {
      phrases[phrases.length - 1]!.push(buf[0]!);
    } else {
      phrases.push(buf);
    }
  }
  return phrases;
}

export const EditorialCaptions: React.FC<EditorialCaptionsProps> = ({
  clips,
  styleId,
  serifWords = [],
  maxWordsPerPhrase = 4,
  hasChapterPill = false,
  topOverride,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const activeClipIndex = clips.findIndex((c, idx) => {
    const isLast = idx === clips.length - 1;
    const upperBound = isLast
      ? Number.POSITIVE_INFINITY
      : (clips[idx + 1]?.startFrame ?? c.startFrame + c.durationInFrames + 18);
    const lowerBound = idx === 0 ? 0 : c.startFrame;
    return frame >= lowerBound && frame < upperBound;
  });
  if (activeClipIndex === -1) return null;
  const activeClip = clips[activeClipIndex]!;

  const rawCleanWords = activeClip.words.filter((w) => !/^\[.*\]$/.test(w.word.trim()));
  if (rawCleanWords.length === 0) return null;
  const cleanWords = formatDisplayWords(rawCleanWords);

  // Include mapped numeral forms in highlight matching so e.g. "two-thousand-dollar" highlights "$2,000"
  const highlightTokens: string[] = [];
  for (const hw of activeClip.highlightWords ?? []) {
    highlightTokens.push(normalizeToken(hw));
    const mapped = PHONETIC_DISPLAY_MAP[hw.toLowerCase()];
    if (mapped) highlightTokens.push(normalizeToken(mapped));
    if (hw.toLowerCase() === 'safezonecrop') highlightTokens.push(normalizeToken('safezonecrop.com'));
  }
  const highlightSet = new Set(highlightTokens);
  const serifSet = new Set(serifWords.map(normalizeToken));

  const phrases = buildEditorialPhrases(cleanWords, maxWordsPerPhrase);
  let activePhrase = phrases[0]!;
  for (const p of phrases) {
    if (frame >= p[0]!.startFrame) {
      activePhrase = p;
    }
  }

  let primaryBoxIdx = -1;
  for (let i = 0; i < activePhrase.length; i++) {
    if (highlightSet.has(normalizeToken(activePhrase[i]!.word))) {
      primaryBoxIdx = i;
      break;
    }
  }
  if (primaryBoxIdx === -1) {
    let bestLen = 0;
    activePhrase.forEach((w, idx) => {
      const norm = normalizeToken(w.word);
      if (norm.length > bestLen) {
        bestLen = norm.length;
        primaryBoxIdx = idx;
      }
    });
  }

  const top =
    topOverride ?? (hasChapterPill ? REEL_V2_LAYOUT.captionTopWithPill : REEL_V2_LAYOUT.captionTopNoPill);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: REEL_V2_LAYOUT.captionSideMargin,
        right: REEL_V2_LAYOUT.captionSideMargin,
        minHeight: 136,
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
          columnGap: 15,
          rowGap: 8,
          maxWidth: 870,
        }}
      >
        {activePhrase.map((w, idx) => {
          const norm = normalizeToken(w.word);
          const isHighlight = highlightSet.has(norm) || idx === primaryBoxIdx;
          const isPrimaryBox = idx === primaryBoxIdx;
          const isSerif = serifSet.has(norm) && tokens.captionMode === 'accent-bold-serif';

          // Layout-locked optical focus-pull (DhSXCN0uq96 / RF-Library-motion-graphics exact mechanics):
          // Every word in activePhrase mounts from frame 0 of the phrase so flex layout NEVER jumps sideways!
          // Unspoken upcoming words sit softly optical-blurred (blur 6.5px, opacity 0.28) and snap into razor focus on speech.
          const isOpeningHookWord = activeClipIndex === 0 && activePhrase === phrases[0] && idx <= 1;
          const effectiveStartFrame = isOpeningHookWord ? Math.min(w.startFrame, 0) : w.startFrame;
          const localFrame = frame - effectiveStartFrame;

          const focusProgress = interpolate(localFrame, [-4, 3], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const blurPx = interpolate(focusProgress, [0, 1], [6.5, 0]);
          const opacity = interpolate(focusProgress, [0, 1], [0.28, 1]);
          const yOffset = interpolate(focusProgress, [0, 1], [2.5, 0]);

          const accentPop =
            localFrame >= 0
              ? spring({
                  frame: localFrame,
                  fps,
                  config: { damping: 18, stiffness: 250, mass: 0.5 },
                })
              : 0;

          let wordColor = tokens.mutedInk;
          let fontWeight = 500;
          if (isSerif) {
            fontWeight = 400;
            wordColor = tokens.accent;
          } else if (isHighlight) {
            fontWeight = 750;
            if (tokens.captionMode === 'accent-bold-serif') {
              wordColor = isPrimaryBox ? tokens.accent : tokens.ink;
            } else if (tokens.captionMode === 'blueprint-clean') {
              wordColor = isPrimaryBox ? tokens.accent : tokens.ink;
            } else if (tokens.captionMode === 'figma-selection-box') {
              wordColor = tokens.ink;
            } else if (tokens.captionMode === 'lime-underline') {
              wordColor = tokens.ink;
            }
          }

          const showFigmaBox =
            tokens.captionMode === 'figma-selection-box' && isPrimaryBox && localFrame >= -1;
          const showLimeUnderline =
            tokens.captionMode === 'lime-underline' && isPrimaryBox && localFrame >= -1;

          return (
            <span
              key={`${w.word}-${w.startFrame}-${idx}`}
              style={{
                position: 'relative',
                display: 'inline-block',
                padding: showFigmaBox ? '2px 13px 4px 13px' : '2px 1px',
                margin: showFigmaBox ? '0 3px' : '0',
                fontFamily: isSerif ? REEL_FONTS.serif : REEL_FONTS.sans,
                fontStyle: isSerif ? 'italic' : 'normal',
                fontWeight,
                fontSize: isSerif ? 64 : 54,
                lineHeight: 1.16,
                letterSpacing: isSerif ? '-0.01em' : '-0.03em',
                color: wordColor,
                opacity,
                filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                transform: `translateY(${yOffset.toFixed(2)}px)`,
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
          );
        })}
      </div>
    </div>
  );
};
