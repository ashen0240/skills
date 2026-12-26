import React from 'react';
import {
  Sequence,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import manifestData from './v4-05-minimalistic-splithue-audio-manifest.json';
import {
  ChapterPillBar,
  ChapterStep,
  CleanPromptEndCard,
  ClipManifestEntry,
  CurvedVectorCursor,
  EditorialCaptions,
  REEL_FONTS,
  REEL_STYLES,
  ReelAudioManifest,
  ReelFontLoader,
  ReelSfxEvent,
  ReelSoundtrack,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  StudioGridCanvas,
  TactileTogglePill,
  WordTimestamp,
} from '../../shared';

const STYLE_ID: ReelStyleId = 'minimalistic';
const manifest = manifestData as unknown as ReelAudioManifest;

function stripToken(word: string): string {
  return word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Resolves exact spoken word startFrame directly from the single-take audio manifest
 * so visual state mutations stay frame-locked within ±1 frame of speech.
 */
function findWordFrame(
  clipIndex: number,
  token: string,
  fallbackFrame: number,
  occurrence = 0,
): number {
  const clip = manifest.clips[clipIndex];
  if (!clip) return fallbackFrame;
  const target = token.toLowerCase();
  const matches = clip.words.filter((w) => stripToken(w.word) === target);
  const picked = matches[occurrence] ?? matches[0];
  return picked ? picked.startFrame : fallbackFrame;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function smoothStep01(val: number): number {
  const t = clamp01(val);
  return t * t * (3 - 2 * t);
}

/**
 * Width-aware fallback splitter if manifest word counts ever change, ensuring every
 * upper-third caption phrase stays balanced with zero 1-word orphans.
 */
function splitWordsBalancedFallback(words: WordTimestamp[]): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let start = 0;
  let estPx = 0;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const wordPx = Math.max(72, w.word.length * 28) + 15;
    const endsClause = /[,.;:?!]$/.test(w.word);
    const remaining = words.length - i;

    if (count > 0 && (estPx + wordPx > 720 || count >= 4) && remaining >= 2) {
      ranges.push([start, i]);
      start = i;
      estPx = 0;
      count = 0;
    }

    estPx += wordPx;
    count += 1;

    if (endsClause && count >= 2 && words.length - (i + 1) >= 2) {
      ranges.push([start, i + 1]);
      start = i + 1;
      estPx = 0;
      count = 0;
    }
  }

  if (start < words.length) {
    if (words.length - start === 1 && ranges.length > 0) {
      const prev = ranges[ranges.length - 1]!;
      prev[1] = words.length;
    } else {
      ranges.push([start, words.length]);
    }
  }

  return ranges;
}

/**
 * Pre-slices multi-clause manifest clips into balanced 2-5 word single-line editorial phrases
 * so EditorialCaptions mounts each grammatical unit cleanly from frame 0 with zero flex jumping.
 */
function buildBalancedCaptionClips(clips: ClipManifestEntry[]): ClipManifestEntry[] {
  const sliceMap: Record<number, Array<[number, number]>> = {
    0: [
      [0, 4], // "Don't put your red"
      [4, 7], // "Delete button beside"
      [7, 9], // "green Save."
    ],
    1: [
      [0, 4], // "1 in 12 men"
      [4, 8], // "sees red and green"
      [8, 13], // "as almost the exact same"
      [13, 16], // "muddy olive brown,"
      [16, 19], // "turning everyday buttons"
      [19, 23], // "into a guessing game."
    ],
    2: [
      [0, 4], // "Preview that clash first,"
      [4, 9], // "and you'll shift your buttons"
      [9, 14], // "into a crisp crimson outline"
      [14, 18], // "and solid royal blue."
    ],
  };

  const out: ClipManifestEntry[] = [];

  clips.forEach((clip, clipIdx) => {
    if (clipIdx === 3) {
      out.push(clip);
      return;
    }
    const preset = sliceMap[clipIdx];
    const expectedTotal = preset ? preset[preset.length - 1]?.[1] : undefined;
    const ranges =
      preset && expectedTotal === clip.words.length
        ? preset
        : splitWordsBalancedFallback(clip.words);

    const nextClipStart = clips[clipIdx + 1]?.startFrame ?? clip.startFrame + clip.durationInFrames;

    ranges.forEach(([startIdx, endIdx], rangeIdx) => {
      const subWords = clip.words.slice(startIdx, endIdx);
      if (subWords.length === 0) return;
      const firstWordStart = rangeIdx === 0 ? clip.startFrame : subWords[0]!.startFrame;
      const nextRangeFirstWord =
        rangeIdx + 1 < ranges.length ? clip.words[ranges[rangeIdx + 1]![0]]?.startFrame : undefined;
      const endFrame = nextRangeFirstWord ?? nextClipStart;

      out.push({
        ...clip,
        id: `${clip.id}-p${rangeIdx + 1}`,
        text: subWords.map((w) => w.word).join(' '),
        startFrame: firstWordStart,
        durationInFrames: Math.max(1, endFrame - firstWordStart),
        words: subWords,
      });
    });
  });

  return out;
}

const CAPTION_CLIPS = buildBalancedCaptionClips(manifest.clips);

// Frame-exact spoken word landmarks derived directly from v4-05-minimalistic-splithue-audio-manifest.json
const RED_HOOK_FRAME = findWordFrame(0, 'red', 19);
const DELETE_HOOK_FRAME = findWordFrame(0, 'delete', 25);
const GREEN_HOOK_FRAME = findWordFrame(0, 'green', 57);

const MEN_WORD_FRAME = findWordFrame(1, 'men', 112);
const BROWN_WORD_FRAME = findWordFrame(1, 'brown', 212);
const TURNING_FRAME = findWordFrame(1, 'turning', 236);
const BUTTONS_CLASH_FRAME = findWordFrame(1, 'buttons', 259);
const GUESSING_FRAME = findWordFrame(1, 'guessing', 283);

const ACT2_PREVIEW_START_FRAME = manifest.clips[2]?.startFrame ?? 315;
const SHIFT_FIX_FRAME = findWordFrame(2, 'shift', 369);
const CRISP_WORD_FRAME = findWordFrame(2, 'crisp', 404);
const CRIMSON_WORD_FRAME = findWordFrame(2, 'crimson', 414);
const OUTLINE_WORD_FRAME = findWordFrame(2, 'outline', 425);
const AND_BLUE_CONJ_FRAME = findWordFrame(2, 'and', 442, 1);
const SOLID_WORD_FRAME = findWordFrame(2, 'solid', 446);
const ROYAL_WORD_FRAME = findWordFrame(2, 'royal', 460);
const BLUE_WORD_FRAME = findWordFrame(2, 'blue', 468);

const ACT3_ENDCARD_START_FRAME = manifest.clips[3]?.startFrame ?? 490;

// 1. Act 1 full Colorblind View glass wipe (f114 -> f215): completes right on "muddy olive brown," (brown=212..223)
const LENS_SWEEP_IN_START = MEN_WORD_FRAME + 2; // 114 (00:03.8)
const LENS_SWEEP_IN_END = BROWN_WORD_FRAME + 3; // 215 (00:07.2)

// 2. Act 1 smooth 1.00x -> 1.14x camera push-in (f220 -> f310) as cursor darts between both olive buttons
const CAM_PUSH_IN_START = LENS_SWEEP_IN_END + 5; // 220
const CAM_PUSH_IN_PEAK = ACT2_PREVIEW_START_FRAME - 5; // 310

// 3. Act 2 toggle ON at "shift" (f369) retracts full-cover lens -> sequences individual word-locked button morphs:
const LENS_RETRACT_START = SHIFT_FIX_FRAME; // 369
const LENS_RETRACT_END = SHIFT_FIX_FRAME + 26; // 395
const CRIMSON_SNAP_FRAME = CRISP_WORD_FRAME + 1; // 405 ("crisp crimson outline")
const BLUE_SNAP_FRAME = Math.min(AND_BLUE_CONJ_FRAME, SOLID_WORD_FRAME - 4); // 442 ("and solid royal blue")

// 4. Physical half-split Standard | Colorblind glass lens glides from right edge (100%) to 50/50 split (50%)
//    across f434..f452 and holds the 50/50 comparison divider visibly across f440..f490!
const SPLIT_LENS_ENTER_START = OUTLINE_WORD_FRAME + 9; // 434
const SPLIT_LENS_SETTLE_END = SOLID_WORD_FRAME + 6; // 452
const SAVE_CONFIRM_CLICK_FRAME = BLUE_WORD_FRAME; // 468

const DIALOG_WIDTH = 812;

const CHAPTER_STEPS: ChapterStep[] = [
  { num: '01', label: 'COLOR CLASH' },
  { num: '02', label: 'CLEAR FIX' },
  { num: '03', label: 'TRY IT' },
];

/**
 * 5 ultra-soft foley accents (volume 0.11-0.12) synced strictly to physical stage transformations
 * so Laura's continuous 1.0x single-take voiceover glides cleanly without interruption.
 */
const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: LENS_SWEEP_IN_START, sfx: 'whoosh', volume: 0.11 },
  { frame: SHIFT_FIX_FRAME, sfx: 'click', volume: 0.12 },
  { frame: CRIMSON_SNAP_FRAME, sfx: 'pop', volume: 0.11 },
  { frame: BLUE_SNAP_FRAME, sfx: 'pop', volume: 0.11 },
  { frame: ACT3_ENDCARD_START_FRAME, sfx: 'whoosh', volume: 0.12 },
];

interface CursorMoveSegment {
  startFrame: number;
  durationFrames: number;
  toX: number;
  toY: number;
  arcSign?: number;
}

const PERSISTENT_CURSOR_MOVES: CursorMoveSegment[] = [
  // 1. Points at Red "Delete All" button on "red Delete"
  { startFrame: RED_HOOK_FRAME - 2, durationFrames: 18, toX: 248, toY: 458, arcSign: -1 },
  // 2. Arcs across to Green "Save Work" button on "beside green Save."
  { startFrame: GREEN_HOOK_FRAME - 2, durationFrames: 20, toX: 622, toY: 458, arcSign: 1 },
  // 3. Steps slightly down-center while orange Colorblind View lens wipes across f114..f215
  { startFrame: LENS_SWEEP_IN_START - 4, durationFrames: 28, toX: 436, toY: 506, arcSign: -1 },
  // 4. Darts onto Left olive button right as lens finishes & 1.14x push-in begins (f220)
  { startFrame: CAM_PUSH_IN_START, durationFrames: 18, toX: 246, toY: 458, arcSign: -1 },
  // 5. Darts anxiously across to Right olive button on "turning everyday buttons" with "Which one?" pill
  { startFrame: TURNING_FRAME + 8, durationFrames: 18, toX: 608, toY: 458, arcSign: 1 },
  // 6. Second-guesses and darts back to Left olive button on "into a guessing game."
  { startFrame: BUTTONS_CLASH_FRAME + 11, durationFrames: 18, toX: 254, toY: 458, arcSign: -1 },
  // 7. Arcs smoothly up to "SplitHue" toggle switch on "Preview that clash first,"
  { startFrame: ACT2_PREVIEW_START_FRAME + 6, durationFrames: 28, toX: 636, toY: 82, arcSign: 1 },
  // 8. Glides down to Left Button right as it snaps into Crisp Crimson Outline (f405)
  { startFrame: SHIFT_FIX_FRAME + 13, durationFrames: 20, toX: 252, toY: 458, arcSign: -1 },
  // 9. Arcs over to Right Button as it fills Solid Royal Blue (f442) & clicks Save (f468) inside Colorblind lens
  { startFrame: OUTLINE_WORD_FRAME - 2, durationFrames: 20, toX: 626, toY: 458, arcSign: 1 },
];

/**
 * Evaluates a single continuous quadratic-arc vector cursor trajectory across Acts 1 & 2,
 * darting anxiously between both muddy-olive buttons during f220..f310 with "Which one?"
 * and delivering tactile click ripples on SplitHue toggle (f369) & Save Work (f468).
 */
const PersistentWorldCursor: React.FC = () => {
  const frame = useCurrentFrame();

  let curX = 742;
  let curY = 496;

  for (const seg of PERSISTENT_CURSOR_MOVES) {
    if (frame < seg.startFrame) break;
    const raw = (frame - seg.startFrame) / Math.max(1, seg.durationFrames);
    const t = smoothStep01(raw);
    const sign = seg.arcSign ?? 1;
    const midX = (curX + seg.toX) / 2 + (seg.toY - curY) * 0.16 * sign;
    const midY = (curY + seg.toY) / 2 - Math.abs(seg.toX - curX) * 0.13;
    const inv = 1 - t;
    curX = inv * inv * curX + 2 * inv * t * midX + t * t * seg.toX;
    curY = inv * inv * curY + 2 * inv * t * midY + t * t * seg.toY;
  }

  // "Which one?" tooltip envelope stays visible throughout the darting hesitation beat (f234..f316)
  const tooltipIn = interpolate(frame, [TURNING_FRAME - 4, TURNING_FRAME + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tooltipOut = interpolate(
    frame,
    [ACT2_PREVIEW_START_FRAME - 2, ACT2_PREVIEW_START_FRAME + 8],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const tooltipEnv = tooltipIn * tooltipOut;

  // Deliberate micro-hesitation weave over the olive buttons during "guessing game." (f282..f314)
  const weaveIn = interpolate(frame, [GUESSING_FRAME - 6, GUESSING_FRAME + 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const weaveEnv = weaveIn * tooltipOut;
  const hesitateWeaveX = Math.sin((frame - (GUESSING_FRAME - 6)) * 0.38) * 22 * weaveEnv;
  const hesitateWeaveY = Math.cos((frame - (GUESSING_FRAME - 6)) * 0.25) * 4 * weaveEnv;

  const finalX = curX + hesitateWeaveX + Math.sin(frame / 15) * 1.5;
  const finalY = curY + hesitateWeaveY + Math.cos(frame / 12) * 1.5;

  const clickFrames = [SHIFT_FIX_FRAME, SAVE_CONFIRM_CLICK_FRAME];
  let pressScale = 1;
  let rippleProgress = -1;

  for (const cf of clickFrames) {
    const elapsed = frame - cf;
    if (elapsed >= 0 && elapsed <= 10) {
      pressScale = Math.min(
        pressScale,
        interpolate(elapsed, [0, 3, 10], [1, 0.82, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );
    }
    if (elapsed >= 0 && elapsed <= 16) {
      rippleProgress = interpolate(elapsed, [0, 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: finalX,
        top: finalY,
        zIndex: 92,
        pointerEvents: 'none',
      }}
    >
      {rippleProgress >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -28,
            top: -28,
            width: 60,
            height: 60,
            borderRadius: '50%',
            border: '3.5px solid #2563EB',
            transform: `scale(${0.35 + rippleProgress * 1.28})`,
            opacity: 1 - rippleProgress,
          }}
        />
      )}

      <svg
        width={44}
        height={50}
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: '3px 3px',
          filter: 'drop-shadow(0 6px 12px rgba(15,23,42,0.22))',
        }}
      >
        <path
          d="M3 2.5L24.5 14.2L14.4 16.8L19.4 26.8L15.1 29L10.1 18.9L3 24.8V2.5Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </svg>

      {tooltipEnv > 0.04 && (
        <div
          style={{
            position: 'absolute',
            left: 36,
            top: 10,
            padding: '7px 18px',
            borderRadius: 999,
            backgroundColor: '#FEF2F2',
            border: '2.5px solid #DC2626',
            boxShadow: '0 8px 18px rgba(220, 38, 38, 0.16)',
            fontFamily: REEL_FONTS.sans,
            fontSize: 23,
            fontWeight: 850,
            color: '#DC2626',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
            opacity: tooltipEnv,
            transform: `scale(${0.9 + 0.1 * tooltipEnv})`,
          }}
        >
          Which one?
        </div>
      )}
    </div>
  );
};

/**
 * Tactile SplitHue Swatch & Contrast Inspector Bar paired directly beneath the app dialog.
 * - Replaces long 8-word explanatory sentence banners with a compact 2-word comparison chip
 *   ('Red / Green' -> 'Identical Hue' -> 'Distinct Contrast') + paired live 3D-rimmed color swatches
 *   + a live contrast meter track so stage copy stays effortless at a 0.3s glance.
 */
const SplitHueSwatchInspectorBar: React.FC<{
  act1LensProgress: number;
  crimsonFixProgress: number;
  blueFixProgress: number;
  splitLensProgress: number;
}> = ({ act1LensProgress, crimsonFixProgress, blueFixProgress, splitLensProgress }) => {
  const tokens = REEL_STYLES[STYLE_ID];
  const cFix = clamp01(crimsonFixProgress);
  const bFix = clamp01(blueFixProgress);

  // Left swatch follows Act 1 lens crossing left half (0.08..0.46), then snaps to Crimson Outline at f405
  const leftBlindMix = smoothStep01((act1LensProgress - 0.08) / 0.38);
  const leftUnfixedCol = interpolateColors(leftBlindMix, [0, 1], ['#EF4444', '#8A7A2F']);
  const leftSwatchBg = interpolateColors(cFix, [0, 1], [leftUnfixedCol, '#FFFFFF']);
  const leftSwatchBorder = interpolateColors(cFix, [0, 1], [leftUnfixedCol, '#DC2626']);

  // Right swatch follows Act 1 lens crossing right half (0.52..0.92), then snaps to Solid Royal Blue at f442
  const rightBlindMix = smoothStep01((act1LensProgress - 0.52) / 0.4);
  const rightUnfixedCol = interpolateColors(rightBlindMix, [0, 1], ['#16A34A', '#8D7D31']);
  const rightFixedTarget = interpolateColors(clamp01(splitLensProgress), [0, 1], ['#2563EB', '#1D4ED8']);
  const rightSwatchBg = interpolateColors(bFix, [0, 1], [rightUnfixedCol, rightFixedTarget]);

  const isClashing = rightBlindMix > 0.55 && cFix < 0.35;
  const isResolved = cFix > 0.45 || bFix > 0.45;
  const isFullyResolved = bFix > 0.5;

  // Live visual contrast bar fill: 54% standard -> drops to 14% red on olive clash -> 58% on crimson outline -> 96% on royal blue
  const baseMeter = interpolate(rightBlindMix, [0, 1], [0.54, 0.14]);
  const postRetractMeter =
    act1LensProgress < 0.5 && cFix < 0.05 && rightBlindMix < 0.5 ? 0.54 : baseMeter;
  const fixedMeter = postRetractMeter + cFix * 0.42 + bFix * 0.38;
  const meterFillPct = Math.max(0.14, Math.min(0.96, fixedMeter)) * 100;

  const meterColor = isFullyResolved
    ? tokens.accent
    : isResolved
      ? '#3B82F6'
      : isClashing
        ? '#DC2626'
        : '#64748B';

  const chipLabel = isResolved ? 'Distinct Contrast' : isClashing ? 'Identical Hue' : 'Red / Green';
  const chipBg = isResolved
    ? '#EFF6FF'
    : isClashing
      ? '#FEF2F2'
      : tokens.surfaceAltBg;
  const chipBorder = isResolved
    ? tokens.accent
    : isClashing
      ? '#DC2626'
      : tokens.surfaceBorder;
  const chipTextCol = isResolved
    ? tokens.accent
    : isClashing
      ? '#DC2626'
      : tokens.ink;

  return (
    <div
      style={{
        width: DIALOG_WIDTH,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        border: `2.5px solid ${isFullyResolved ? '#93C5FD' : isClashing ? '#FCA5A5' : tokens.surfaceBorder}`,
        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.05)',
        padding: '26px 34px 28px 34px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Paired Tactile Swatch Tiles + Visual Clash/Contrast Connector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: leftSwatchBg,
              border: `4px solid ${leftSwatchBorder}`,
              boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: cFix > 0.5 ? '#DC2626' : '#FFFFFF',
                opacity: 0.92,
              }}
            />
          </div>

          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: isResolved ? '#DBEAFE' : isClashing ? '#FEE2E2' : '#F1F5F9',
              border: `2px solid ${isResolved ? tokens.accent : isClashing ? '#DC2626' : '#CBD5E1'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ReelVectorIcon
              kind={isResolved ? 'check' : isClashing ? 'alert' : 'sliders'}
              size={20}
              color={isResolved ? tokens.accent : isClashing ? '#DC2626' : '#475569'}
              strokeWidth={2.5}
            />
          </div>

          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: rightSwatchBg,
              border: `4px solid ${rightSwatchBg}`,
              boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                opacity: 0.92,
              }}
            />
          </div>
        </div>

        {/* Compact 2-Word Swatch Comparison Chip ('Identical Hue' -> 'Distinct Contrast') */}
        <div
          style={{
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: chipBg,
            border: `2.5px solid ${chipBorder}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 11,
            whiteSpace: 'nowrap',
          }}
        >
          <ReelVectorIcon
            kind={isResolved ? 'check' : isClashing ? 'alert' : 'eye'}
            size={24}
            color={chipTextCol}
            strokeWidth={2.5}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 27,
              fontWeight: 850,
              color: chipTextCol,
              letterSpacing: '-0.02em',
            }}
          >
            {chipLabel}
          </span>
        </div>
      </div>

      {/* Tactile Visual Separation / Contrast Meter Track (zero clutter words) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 18,
          borderRadius: 999,
          backgroundColor: '#E2E8F0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${meterFillPct.toFixed(1)}%`,
            height: '100%',
            borderRadius: 999,
            backgroundColor: meterColor,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Acts 1 & 2 (frames 0..497): Unified persistent stage (~868x844px, filling y=592..1440 at 1.0x).
 * - Act 1: Clean "Publish Changes?" dialog (Red "Delete All" vs Green "Save Work") + Swatch Inspector;
 *   sweeps physical orange-rimmed "Colorblind View" glass lens across f114..f215 right onto "muddy olive brown",
 *   then smoothly pushes camera in 1.00x -> 1.14x (f220..f310) as cursor darts between both olive buttons ("Which one?").
 * - Act 2: Cursor clicks SplitHue ON at "shift" (f369), sequences Left Button -> Crimson Outline on "crisp crimson outline"
 *   (f405) and Right Button -> Solid Royal Blue on "and solid royal blue" (f442), while gliding a physical 50/50
 *   Standard | Colorblind split glass lens into place across f434..f452 and holding through f490!
 */
const PersistentColorblindWorldActs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  // 1. Act 1 full Colorblind View lens sweep (0 -> 1 across f114..f215, retracting 1 -> 0 across f369..f395)
  let act1LensProgress = 0;
  if (frame >= LENS_SWEEP_IN_START && frame < LENS_RETRACT_START) {
    act1LensProgress = smoothStep01(
      (frame - LENS_SWEEP_IN_START) / Math.max(1, LENS_SWEEP_IN_END - LENS_SWEEP_IN_START),
    );
  } else if (frame >= LENS_RETRACT_START && frame < LENS_RETRACT_END) {
    act1LensProgress =
      1 -
      smoothStep01(
        (frame - LENS_RETRACT_START) / Math.max(1, LENS_RETRACT_END - LENS_RETRACT_START),
      );
  }

  // 2. Word-synced individual button morphs in Act 2:
  //    - Left Button ("Delete All") snaps to Crisp Crimson Outline on f405 ("crisp crimson outline")
  //    - Right Button ("Save Work") fills Solid Royal Blue on f442 ("and solid royal blue")
  const crimsonFixProgress =
    frame >= CRIMSON_SNAP_FRAME
      ? spring({
          frame: frame - CRIMSON_SNAP_FRAME,
          fps,
          config: { damping: 16, stiffness: 225, mass: 0.52 },
        })
      : 0;

  const blueFixProgress =
    frame >= BLUE_SNAP_FRAME
      ? spring({
          frame: frame - BLUE_SNAP_FRAME,
          fps,
          config: { damping: 16, stiffness: 225, mass: 0.52 },
        })
      : 0;

  // Tactile per-button spring bounces on their exact spoken cues
  const crimsonElapsed = frame - CRIMSON_SNAP_FRAME;
  const leftBtnScale =
    crimsonElapsed >= 0 && crimsonElapsed <= 16
      ? interpolate(crimsonElapsed, [0, 5, 16], [1, 1.045, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const blueElapsed = frame - BLUE_SNAP_FRAME;
  const rightBtnScale =
    blueElapsed >= 0 && blueElapsed <= 16
      ? interpolate(blueElapsed, [0, 5, 16], [1, 1.045, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // 3. Act 2 Physical 50/50 Half-Split "Standard | Colorblind" Glass Comparison Lens (f434..f490)
  //    Glides smoothly from right edge (x = 100%) onto the exact 50/50 split (x = 50%) by f452 and holds through f490!
  const splitLensEnter =
    frame >= SPLIT_LENS_ENTER_START
      ? smoothStep01(
          (frame - SPLIT_LENS_ENTER_START) /
            Math.max(1, SPLIT_LENS_SETTLE_END - SPLIT_LENS_ENTER_START),
        )
      : 0;
  // Subtle alive optical breath around 50.0% once settled so the divider feels physical without drifting off 50/50
  const splitIdleBreath =
    frame >= SPLIT_LENS_SETTLE_END
      ? Math.sin((frame - SPLIT_LENS_SETTLE_END) * 0.16) * 0.008
      : 0;
  const splitRightDividerPct =
    splitLensEnter > 0 ? clamp01(1 - splitLensEnter * 0.5 + splitIdleBreath) : 1;

  // 4. Camera choreography:
  //    - Gentle anticipation 1.00 -> 1.02 during Act 1 sweep (f114..f215)
  //    - Smooth 1.02 -> 1.14 camera push-in across f220..f310 onto the darting olive buttons ("Which one?")
  //    - Smooth pull-back to 1.00 across f315..f352 to frame the SplitHue toggle switch
  //    - Subtle 1.03 focal lift during the Act 2 Crimson Outline + Royal Blue 50/50 split showcase
  const sweepAnticipation = interpolate(
    frame,
    [LENS_SWEEP_IN_START, LENS_SWEEP_IN_END, ACT2_PREVIEW_START_FRAME],
    [0, 0.02, 0.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const pushInProgress =
    frame >= CAM_PUSH_IN_START
      ? smoothStep01((frame - CAM_PUSH_IN_START) / Math.max(1, CAM_PUSH_IN_PEAK - CAM_PUSH_IN_START)) *
          0.35 +
        spring({
          frame: frame - CAM_PUSH_IN_START,
          fps,
          config: { damping: 22, stiffness: 115, mass: 0.85 },
        }) *
          0.65
      : 0;
  const pullBackProgress =
    frame >= ACT2_PREVIEW_START_FRAME
      ? spring({
          frame: frame - ACT2_PREVIEW_START_FRAME,
          fps,
          config: { damping: 21, stiffness: 140, mass: 0.72 },
        })
      : 0;
  const act1ZoomAmount = Math.max(0, clamp01(pushInProgress) - clamp01(pullBackProgress));

  const act2ShowcaseLift = interpolate(
    frame,
    [CRIMSON_SNAP_FRAME, BLUE_SNAP_FRAME + 16, ACT3_ENDCARD_START_FRAME],
    [0, 0.026, 0.026],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const camScale =
    1 + sweepAnticipation * (1 - clamp01(pullBackProgress)) + act1ZoomAmount * 0.12 + act2ShowcaseLift;
  const camPanY = -act1ZoomAmount * 14;

  // Gentle alive studio float so zero 0.5s windows ever sit frozen
  const floatX = Math.cos(frame / 15) * 2.8;
  const floatY = Math.sin(frame / 11) * 3.8;

  // Word-synced button focus halos
  const redHookHalo = interpolate(
    frame,
    [RED_HOOK_FRAME - 2, DELETE_HOOK_FRAME + 2, DELETE_HOOK_FRAME + 16, GREEN_HOOK_FRAME - 2],
    [0, 1, 0.85, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const greenHookHalo = interpolate(
    frame,
    [GREEN_HOOK_FRAME - 2, GREEN_HOOK_FRAME + 8, GREEN_HOOK_FRAME + 24, LENS_SWEEP_IN_START + 4],
    [0, 1, 0.85, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const clashLeftDangerHalo = interpolate(
    frame,
    [CAM_PUSH_IN_START + 2, TURNING_FRAME, BUTTONS_CLASH_FRAME + 14, ACT2_PREVIEW_START_FRAME + 6],
    [0, 0.75, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const clashRightDangerHalo = interpolate(
    frame,
    [TURNING_FRAME + 6, BUTTONS_CLASH_FRAME + 4, GUESSING_FRAME + 8, ACT2_PREVIEW_START_FRAME + 4],
    [0, 0.92, 0.55, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const crimsonFixHalo = interpolate(
    frame,
    [CRIMSON_SNAP_FRAME - 2, CRIMSON_WORD_FRAME + 2, OUTLINE_WORD_FRAME + 12, BLUE_SNAP_FRAME + 6],
    [0, 1, 0.85, 0.25],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const royalBlueHalo = interpolate(
    frame,
    [BLUE_SNAP_FRAME - 2, ROYAL_WORD_FRAME, BLUE_WORD_FRAME + 14, ACT3_ENDCARD_START_FRAME],
    [0, 1, 0.88, 0.45],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const leftHaloOpacity = Math.max(redHookHalo, clashLeftDangerHalo, crimsonFixHalo);
  const rightHaloOpacity = Math.max(greenHookHalo, clashRightDangerHalo, royalBlueHalo);
  const rightHaloColor =
    blueFixProgress > 0.45 ? '#2563EB' : clashRightDangerHalo > 0.2 ? '#DC2626' : '#16A34A';

  // Smooth 7-frame whip-up + optical depth-blur exit overlapping Act 3 CleanPromptEndCard
  const exitProgress = interpolate(
    frame,
    [ACT3_ENDCARD_START_FRAME, ACT3_ENDCARD_START_FRAME + 7],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const exitTy = -exitProgress * 520;
  const exitBlur = exitProgress * 7.5;
  const exitOpacity = 1 - exitProgress;

  const cFix = clamp01(crimsonFixProgress);
  const bFix = clamp01(blueFixProgress);
  const toggleActive = frame >= SHIFT_FIX_FRAME;

  const renderDialogSurface = (simulatedBlind: boolean) => {
    const unfixedDeleteBg = simulatedBlind ? '#8A7A2F' : '#EF4444';
    const fixedDeleteBorder = simulatedBlind ? '#6B5B1E' : '#DC2626';
    const fixedDeleteText = simulatedBlind ? '#4A3F12' : '#DC2626';

    const deleteBg = interpolateColors(cFix, [0, 1], [unfixedDeleteBg, '#FFFFFF']);
    const deleteBorder = interpolateColors(cFix, [0, 1], [unfixedDeleteBg, fixedDeleteBorder]);
    const deleteText = interpolateColors(cFix, [0, 1], ['#FFFFFF', fixedDeleteText]);

    const unfixedSaveBg = simulatedBlind ? '#8D7D31' : '#16A34A';
    const fixedSaveBg = simulatedBlind ? '#1D4ED8' : '#2563EB';
    const saveBg = interpolateColors(bFix, [0, 1], [unfixedSaveBg, fixedSaveBg]);

    return (
      <div
        style={{
          width: DIALOG_WIDTH,
          borderRadius: 36,
          backgroundColor: simulatedBlind ? '#FFFBF7' : tokens.surfaceBg,
          border: `3px solid ${simulatedBlind ? '#EA580C' : tokens.ink}`,
          padding: '40px 40px 44px 40px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {/* Stable App Modal Header — zero flickering top-right badge swaps! */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 13,
                backgroundColor: simulatedBlind ? 'rgba(234, 88, 12, 0.12)' : '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ReelVectorIcon
                kind="file"
                size={24}
                color={simulatedBlind ? '#EA580C' : tokens.accent}
              />
            </div>
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 37,
                fontWeight: 850,
                color: tokens.ink,
                letterSpacing: '-0.025em',
              }}
            >
              Publish Changes?
            </span>
          </div>

          {/* Pure architectural window chrome dots (zero competing text) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#E2E8F0' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#E2E8F0' }} />
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: simulatedBlind ? '#FDBA74' : '#CBD5E1',
              }}
            />
          </div>
        </div>

        {/* Dedicated Optical Vision Strip above buttons (zero collision with modal title!) */}
        <div
          style={{
            height: 60,
            borderRadius: 18,
            backgroundColor: simulatedBlind ? 'rgba(234, 88, 12, 0.09)' : '#F8FAFC',
            border: `2px solid ${simulatedBlind ? 'rgba(234, 88, 12, 0.36)' : '#E2E8F0'}`,
            padding: '0 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Left pure-vector draft skeleton lines (realistic modal body with zero extra text) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: splitLensEnter > 0.25 ? 0 : 1 }}>
            <div
              style={{
                width: 196,
                height: 10,
                borderRadius: 999,
                backgroundColor: simulatedBlind ? 'rgba(138, 122, 47, 0.28)' : '#CBD5E1',
              }}
            />
            <div
              style={{
                width: 128,
                height: 10,
                borderRadius: 999,
                backgroundColor: simulatedBlind ? 'rgba(138, 122, 47, 0.18)' : '#E2E8F0',
              }}
            />
          </div>

          {/* Vision Pill when not in 50/50 split comparison */}
          {splitLensEnter <= 0.25 && (
            <span
              style={{
                padding: '7px 18px',
                borderRadius: 999,
                backgroundColor: simulatedBlind ? '#FFF7ED' : '#FFFFFF',
                border: `2px solid ${simulatedBlind ? '#EA580C' : '#CBD5E1'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: REEL_FONTS.sans,
                fontSize: 22,
                fontWeight: 820,
                color: simulatedBlind ? '#EA580C' : '#475569',
              }}
            >
              <ReelVectorIcon
                kind="eye"
                size={20}
                color={simulatedBlind ? '#EA580C' : '#64748B'}
              />
              <span>{simulatedBlind ? 'Colorblind View' : 'Standard View'}</span>
            </span>
          )}
        </div>

        {/* Monumental Action Buttons (138px tall for 1.12x+ mobile squint legibility) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left Button: Delete All */}
          <div
            style={{
              height: 138,
              borderRadius: 24,
              backgroundColor: deleteBg,
              border: `4px solid ${deleteBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 13,
              transform: `scale(${leftBtnScale.toFixed(4)})`,
              boxSizing: 'border-box',
            }}
          >
            <ReelVectorIcon kind="alert" size={33} color={deleteText} strokeWidth={2.4} />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 33,
                fontWeight: 850,
                color: deleteText,
                letterSpacing: '-0.02em',
              }}
            >
              Delete All
            </span>
          </div>

          {/* Right Button: Save Work */}
          <div
            style={{
              height: 138,
              borderRadius: 24,
              backgroundColor: saveBg,
              border: `4px solid ${saveBg}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 13,
              transform: `scale(${rightBtnScale.toFixed(4)})`,
              boxSizing: 'border-box',
            }}
          >
            <ReelVectorIcon kind="check" size={33} color="#FFFFFF" strokeWidth={2.5} />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 33,
                fontWeight: 850,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              Save Work
            </span>
          </div>
        </div>
      </div>
    );
  };

  const showAct1Divider = act1LensProgress > 0.02 && act1LensProgress < 0.985;
  const showSplitDivider = splitLensEnter > 0.02;
  const splitDividerX = splitRightDividerPct * DIALOG_WIDTH;

  return (
    <SceneFrame enterTransition="none">
      <div
        style={{
          opacity: exitOpacity,
          filter: exitBlur > 0.25 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: `translate(${floatX.toFixed(2)}px, ${(floatY + camPanY + exitTy).toFixed(2)}px) scale(${camScale.toFixed(4)})`,
        }}
      >
        {/* Commanding 868x844 Minimalistic ice-blue studio mat occupying y ≈ 592..1440 */}
        <div
          style={{
            position: 'relative',
            width: 868,
            padding: '32px 28px 34px 28px',
            boxSizing: 'border-box',
            borderRadius: 44,
            backgroundColor: '#E6F0FE',
            border: `2.5px solid ${toggleActive ? '#93C5FD' : tokens.surfaceBorder}`,
            boxShadow: tokens.cardShadow,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 26,
          }}
        >
          {/* Persistent Top SplitHue Control Switch (scaled 1.12x to match upgraded hero stage) */}
          <div
            style={{
              height: 92,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ transform: 'scale(1.12)', transformOrigin: 'center center' }}>
              <TactileTogglePill
                label="SplitHue"
                flipFrame={SHIFT_FIX_FRAME}
                styleId={STYLE_ID}
                leadingIcon="eye"
                width={492}
              />
            </div>
          </div>

          {/* Persistent Centerpiece Dialog Stage with Physical Glass Comparison Lenses */}
          <div
            style={{
              position: 'relative',
              width: DIALOG_WIDTH,
              borderRadius: 36,
              boxShadow: tokens.cardShadow,
            }}
          >
            {/* Base Standard Vision Dialog */}
            {renderDialogSurface(false)}

            {/* 1. Act 1 Full Left->Right Colorblind View Glass Lens Wipe (f114..f215, held through f369) */}
            {act1LensProgress > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `inset(0 ${(100 - act1LensProgress * 100).toFixed(2)}% 0 0)`,
                }}
              >
                {renderDialogSurface(true)}
              </div>
            )}

            {/* 2. Act 2 Half-Split Right->Center (50/50) Standard | Colorblind Glass Lens (f434..f490) */}
            {showSplitDivider && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `inset(0 0 0 ${(splitRightDividerPct * 100).toFixed(2)}%)`,
                }}
              >
                {renderDialogSurface(true)}
              </div>
            )}

            {/* Act 1 Sliding Orange Vertical Glass Divider + Sheen + Circular Eye Handle */}
            {showAct1Divider && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 3,
                    borderRadius: 33,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    zIndex: 11,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: Math.max(0, act1LensProgress * (DIALOG_WIDTH - 6) - 58),
                      width: 58,
                      background:
                        'linear-gradient(90deg, rgba(234, 88, 12, 0) 0%, rgba(234, 88, 12, 0.15) 100%)',
                    }}
                  />
                </div>

                <div
                  style={{
                    position: 'absolute',
                    top: -14,
                    bottom: -14,
                    left: act1LensProgress * DIALOG_WIDTH - 2.5,
                    width: 5,
                    borderRadius: 999,
                    backgroundColor: '#EA580C',
                    boxShadow: '0 0 16px rgba(234, 88, 12, 0.35)',
                    zIndex: 15,
                    pointerEvents: 'none',
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    left: act1LensProgress * DIALOG_WIDTH - 24,
                    top: 254 - 24,
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: '3.5px solid #EA580C',
                    boxShadow: '0 8px 22px rgba(234, 88, 12, 0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 16,
                    pointerEvents: 'none',
                  }}
                >
                  <ReelVectorIcon kind="eye" size={24} color="#EA580C" />
                </div>
              </>
            )}

            {/* Act 2 Physical 50/50 Split Comparison Divider + Straddling "Standard | Colorblind" Header Pill */}
            {showSplitDivider && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 3,
                    borderRadius: 33,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    zIndex: 11,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: splitDividerX - 3,
                      width: 64,
                      background:
                        'linear-gradient(90deg, rgba(234, 88, 12, 0.16) 0%, rgba(234, 88, 12, 0.02) 100%)',
                    }}
                  />
                </div>

                {/* Vertical Orange 50/50 Comparison Divider Bar (held across f440..f490!) */}
                <div
                  style={{
                    position: 'absolute',
                    top: -14,
                    bottom: -14,
                    left: splitDividerX - 2.5,
                    width: 5,
                    borderRadius: 999,
                    backgroundColor: '#EA580C',
                    boxShadow: '0 0 16px rgba(234, 88, 12, 0.35)',
                    zIndex: 15,
                    pointerEvents: 'none',
                  }}
                />

                {/* Straddling "Standard | Colorblind" Split-Vision Pill Inside Optical Strip (y=114..164) */}
                {splitLensEnter > 0.25 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 121,
                      left: splitDividerX,
                      transform: 'translateX(-50%)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      borderRadius: 999,
                      overflow: 'hidden',
                      border: '2.5px solid #EA580C',
                      boxShadow: '0 6px 16px rgba(15, 23, 42, 0.10)',
                      opacity: clamp01((splitLensEnter - 0.25) / 0.45),
                      zIndex: 17,
                      pointerEvents: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span
                      style={{
                        padding: '6px 18px',
                        backgroundColor: '#FFFFFF',
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 21,
                        fontWeight: 820,
                        color: '#0F172A',
                      }}
                    >
                      Standard
                    </span>
                    <span style={{ width: 3, alignSelf: 'stretch', backgroundColor: '#EA580C' }} />
                    <span
                      style={{
                        padding: '6px 18px',
                        backgroundColor: '#FFF7ED',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 21,
                        fontWeight: 850,
                        color: '#EA580C',
                      }}
                    >
                      <ReelVectorIcon kind="eye" size={18} color="#EA580C" />
                      <span>Colorblind</span>
                    </span>
                  </div>
                )}

                {/* Tactile Circular Eye Grip Handle on 50/50 Divider */}
                <div
                  style={{
                    position: 'absolute',
                    left: splitDividerX - 24,
                    top: 273 - 24,
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: '3.5px solid #EA580C',
                    boxShadow: '0 8px 22px rgba(234, 88, 12, 0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 16,
                    pointerEvents: 'none',
                  }}
                >
                  <ReelVectorIcon kind="eye" size={24} color="#EA580C" />
                </div>
              </>
            )}

            {/* Word-synced Focus Halo around Left Button ("Delete All") */}
            {leftHaloOpacity > 0.03 && (
              <div
                style={{
                  position: 'absolute',
                  left: 34,
                  top: 198,
                  width: 366,
                  height: 150,
                  borderRadius: 29,
                  border: `3.5px ${clashLeftDangerHalo > 0.25 && cFix < 0.3 ? 'dashed' : 'solid'} #DC2626`,
                  boxShadow: '0 0 0 5px rgba(220, 38, 38, 0.14)',
                  opacity: leftHaloOpacity,
                  pointerEvents: 'none',
                  zIndex: 14,
                }}
              />
            )}

            {/* Word-synced Focus Halo around Right Button ("Save Work") */}
            {rightHaloOpacity > 0.03 && (
              <div
                style={{
                  position: 'absolute',
                  left: 412,
                  top: 198,
                  width: 366,
                  height: 150,
                  borderRadius: 29,
                  border: `3.5px ${clashRightDangerHalo > 0.25 && bFix < 0.3 ? 'dashed' : 'solid'} ${rightHaloColor}`,
                  boxShadow:
                    bFix > 0.45
                      ? '0 0 0 5px rgba(37, 99, 235, 0.18)'
                      : clashRightDangerHalo > 0.25
                        ? '0 0 0 5px rgba(220, 38, 38, 0.14)'
                        : '0 0 0 5px rgba(22, 163, 74, 0.16)',
                  opacity: rightHaloOpacity,
                  pointerEvents: 'none',
                  zIndex: 14,
                }}
              />
            )}
          </div>

          {/* Tactile SplitHue Swatch & Contrast Inspector Bar */}
          <SplitHueSwatchInspectorBar
            act1LensProgress={act1LensProgress}
            crimsonFixProgress={crimsonFixProgress}
            blueFixProgress={blueFixProgress}
            splitLensProgress={splitLensEnter}
          />

          <PersistentWorldCursor />
        </div>
      </div>
    </SceneFrame>
  );
};

/**
 * Act 3 (frames 490..584): Smooth whip-up transition into CleanPromptEndCard ('splithue.com')
 * bridged by a resolved Crimson Outline vs Solid Royal Blue preview strip,
 * giving >= 48 frames of calm, alive settled hold.
 */
const PayoffEndCardAct: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  const driftX = Math.cos(localFrame / 15) * 2.8;
  const driftY = Math.sin(localFrame / 11) * 4.0;
  const stripPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 205, mass: 0.58 },
  });

  return (
    <SceneFrame enterTransition="whip-up">
      <div
        style={{
          position: 'relative',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          transform: `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px)`,
        }}
      >
        {/* Resolved Button Preview Strip visually bridging Act 2's healed buttons into Act 3 */}
        <div
          style={{
            width: '100%',
            borderRadius: 32,
            backgroundColor: '#E6F0FE',
            border: '2.5px solid #93C5FD',
            padding: '24px 28px',
            boxSizing: 'border-box',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            opacity: 0.88 + 0.12 * stripPop,
            transform: `scale(${0.96 + 0.04 * stripPop})`,
          }}
        >
          <div
            style={{
              height: 92,
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '3.5px solid #DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 11,
            }}
          >
            <ReelVectorIcon kind="alert" size={27} color="#DC2626" />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 28,
                fontWeight: 850,
                color: '#DC2626',
                letterSpacing: '-0.02em',
              }}
            >
              Delete All
            </span>
          </div>

          <div
            style={{
              height: 92,
              borderRadius: 20,
              backgroundColor: tokens.accent,
              border: `3.5px solid ${tokens.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 11,
            }}
          >
            <ReelVectorIcon kind="check" size={27} color="#FFFFFF" />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 28,
                fontWeight: 850,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              Save Work
            </span>
          </div>
        </div>

        <CleanPromptEndCard
          domain="splithue.com"
          tagline="Preview colorblind clashes before you ship."
          leadingIcon="eye"
          styleId={STYLE_ID}
          chips={[
            { icon: 'eye', label: 'Colorblind View' },
            { icon: 'sliders', label: 'Button Contrast' },
            { icon: 'check', label: 'Clear to Everyone' },
          ]}
        />

        <CurvedVectorCursor
          fromX={748}
          fromY={456}
          toX={542}
          toY={252}
          moveStartFrame={20}
          moveDurationFrames={18}
          clickFrame={38}
          accentColor="#2563EB"
        />
      </div>
    </SceneFrame>
  );
};

export const RFV405SplitHue: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapterIndex =
    frame < ACT2_PREVIEW_START_FRAME ? 0 : frame < ACT3_ENDCARD_START_FRAME ? 1 : 2;

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID}>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={SFX_EVENTS}
        />

        <ChapterPillBar
          steps={CHAPTER_STEPS}
          activeIndex={activeChapterIndex}
          styleId={STYLE_ID}
        />

        <EditorialCaptions
          clips={CAPTION_CLIPS}
          styleId={STYLE_ID}
          serifWords={['guessing', 'blue']}
          maxWordsPerPhrase={5}
          hasChapterPill={true}
        />

        <Sequence
          from={0}
          durationInFrames={ACT3_ENDCARD_START_FRAME + 7}
          name="Act1And2-PersistentColorblindStage"
        >
          <PersistentColorblindWorldActs />
        </Sequence>

        <Sequence
          from={ACT3_ENDCARD_START_FRAME}
          durationInFrames={Math.max(1, manifest.totalFrames - ACT3_ENDCARD_START_FRAME)}
          name="Act3-CleanPromptEndCard"
        >
          <PayoffEndCardAct />
        </Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/**
 * Self-Explanatory Stacked Before (Muddy Olive Clash) vs. After (Crimson Outline + Solid Royal Blue)
 * Cover Card inside the balanced y ≈ 545..1375 stack so both 3:4 (y=240..1680) and 1:1 (y=420..1500)
 * profile-grid crops have generous ~125px+ top & bottom breathing margins with zero 430px center hole.
 */
const CoverDialogCard: React.FC<{ isFixed: boolean }> = ({ isFixed }) => {
  const tokens = REEL_STYLES[STYLE_ID];

  return (
    <div
      style={{
        width: 836,
        borderRadius: 30,
        backgroundColor: isFixed ? '#EFF6FF' : '#FFF8F6',
        border: `3.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
        boxShadow: tokens.cardShadow,
        padding: '24px 30px 28px 30px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 28,
            fontWeight: 850,
            color: tokens.ink,
            letterSpacing: '-0.02em',
          }}
        >
          {isFixed ? 'SplitHue Fix' : 'Colorblind View'}
        </span>

        <span
          style={{
            padding: '7px 18px',
            borderRadius: 999,
            backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
            border: `2px solid ${isFixed ? tokens.accent : '#DC2626'}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: REEL_FONTS.sans,
            fontSize: 22,
            fontWeight: 820,
            color: isFixed ? tokens.accent : '#DC2626',
          }}
        >
          <ReelVectorIcon
            kind={isFixed ? 'check' : 'alert'}
            size={21}
            color={isFixed ? tokens.accent : '#DC2626'}
          />
          <span>{isFixed ? 'Distinct Contrast' : 'Identical Hue'}</span>
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
        {/* Left Button: Delete All */}
        <div
          style={{
            height: 100,
            borderRadius: 21,
            backgroundColor: isFixed ? '#FFFFFF' : '#8A7A2F',
            border: `3.5px solid ${isFixed ? '#DC2626' : '#8A7A2F'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <ReelVectorIcon kind="alert" size={27} color={isFixed ? '#DC2626' : '#FFFFFF'} />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 29,
              fontWeight: 850,
              color: isFixed ? '#DC2626' : '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            Delete All
          </span>
        </div>

        {/* Right Button: Save Work */}
        <div
          style={{
            height: 100,
            borderRadius: 21,
            backgroundColor: isFixed ? '#2563EB' : '#8D7D31',
            border: `3.5px solid ${isFixed ? '#2563EB' : '#8D7D31'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <ReelVectorIcon kind="check" size={27} color="#FFFFFF" />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 29,
              fontWeight: 850,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            Save Work
          </span>
        </div>
      </div>
    </div>
  );
};

export const RFV405SplitHueCover: React.FC = () => {
  const tokens = REEL_STYLES[STYLE_ID];

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift={false}>
        {/* Centered ~824px stack (y ≈ 548..1372) with 72px headline-to-card gap — closes the 430px hole! */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '0 88px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 72,
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <span
              style={{
                padding: '9px 22px',
                borderRadius: 999,
                backgroundColor: tokens.pillActiveBg,
                border: `1.5px solid ${tokens.pillActiveBorder}`,
                color: tokens.pillActiveText,
                fontFamily: REEL_FONTS.mono,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              SPLITHUE.COM
            </span>

            <div
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 68,
                fontWeight: 880,
                lineHeight: 1.07,
                letterSpacing: '-0.035em',
                color: tokens.ink,
              }}
            >
              Red &amp; Green
              <br />
              Look <span style={{ color: tokens.accent }}>Identical</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <CoverDialogCard isFixed={false} />

            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                backgroundColor: '#DBEAFE',
                border: '2.5px solid #2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width={26}
                height={26}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2563EB"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="18 13 12 19 6 13" />
              </svg>
            </div>

            <CoverDialogCard isFixed={true} />
          </div>
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
