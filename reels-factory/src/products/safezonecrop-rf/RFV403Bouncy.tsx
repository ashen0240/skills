import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './v4-03-bouncy-profilegrid-audio-manifest.json';
import {
  ChapterPillBar,
  ChapterStep,
  CleanPromptEndCard,
  ClipManifestEntry,
  CurvedVectorCursor,
  EditorialCaptions,
  REEL_FONTS,
  REEL_STYLES,
  REEL_V2_LAYOUT,
  ReelAudioManifest,
  ReelFontLoader,
  ReelSfxEvent,
  ReelSoundtrack,
  ReelStyleId,
  ReelVectorIcon,
  StudioGridCanvas,
  WordTimestamp,
} from '../../shared';

const STYLE_ID: ReelStyleId = 'bouncy';
const HERO_PHOTO_SRC = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg';

const manifest = manifestData as unknown as ReelAudioManifest;

function stripToken(word: string): string {
  return word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Resolves exact spoken word startFrame directly from the audio manifest (matching any candidate
 * token so visual triggers stay syllable-locked even if VO phrasing or timings are updated).
 */
function findWordFrameAny(clipIndex: number, tokens: string[], fallbackFrame: number): number {
  const clip = manifest.clips[clipIndex];
  if (!clip) return fallbackFrame;
  const targets = new Set(tokens.map((t) => t.toLowerCase()));
  const found = clip.words.find((w) => targets.has(stripToken(w.word)));
  return found ? found.startFrame : fallbackFrame;
}

/**
 * Width-aware single-line fallback phrase splitter when manifest word counts change.
 */
function splitWordsSingleLineFallback(words: WordTimestamp[]): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let start = 0;
  let estPx = 0;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const wordPx = Math.max(76, w.word.length * 29) + 16;
    const endsClause = /[,.;:?!]$/.test(w.word);
    const remaining = words.length - i;

    if (count > 0 && (estPx + wordPx > 730 || count >= 4) && remaining >= 2) {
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
 * Splits multi-clause manifest clips into balanced 2-5 word single-line caption phrases
 * so every phrase locks cleanly on 1 editorial line with the #EA580C 4-handle Figma
 * selection box highlighting the primary spoken keyword.
 */
function buildBalancedCaptionClips(clips: ClipManifestEntry[]): ClipManifestEntry[] {
  const sliceMap: Record<number, Array<[number, number]>> = {
    0: [
      [0, 3], // "Your Reel still"
      [3, 7], // "looks great in feeds,"
      [7, 10], // "until someone taps"
      [10, 13], // "your Instagram profile."
    ],
    1: [
      [0, 4], // "On your profile grid,"
      [4, 7], // "square borders slice"
      [7, 12], // "the top and bottom words"
      [12, 16], // "of every cover title"
      [16, 18], // "in half,"
    ],
    2: [
      [0, 3], // "so snap on"
      [3, 6], // "the crop guide"
      [6, 10], // "and center every square."
    ],
    3: [
      [0, 4], // "That way you'll keep"
      [4, 7], // "all your Reels"
      [7, 9], // "titles saved."
    ],
  };

  const out: ClipManifestEntry[] = [];
  const lastClipIdx = clips.length - 1;

  clips.forEach((clip, clipIdx) => {
    if (clipIdx === lastClipIdx) {
      out.push(clip);
      return;
    }
    const preset = sliceMap[clipIdx];
    const expectedTotal = preset ? preset[preset.length - 1]?.[1] : undefined;
    const ranges =
      preset && expectedTotal === clip.words.length ? preset : splitWordsSingleLineFallback(clip.words);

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

// Frame-exact spoken word landmarks derived dynamically from v4-03-bouncy-profilegrid-audio-manifest.json
const GREAT_FEED_FRAME = findWordFrameAny(0, ['great', 'clean', 'fine'], 34);
const TAPS_PROFILE_FRAME = findWordFrameAny(0, ['taps', 'opens', 'clicks'], 96);

const GRID_WORD_FRAME = findWordFrameAny(1, ['grid'], 176);
const SQUARE_WORD_FRAME = findWordFrameAny(1, ['square'], 201);
const SLICE_WORD_FRAME = findWordFrameAny(1, ['slice', 'chop', 'chops', 'cut'], 223);
const TOP_WORD_FRAME = findWordFrameAny(1, ['top'], 235);
const BOTTOM_WORD_FRAME = findWordFrameAny(1, ['bottom'], 250);
const EVERY_WORD_FRAME = findWordFrameAny(1, ['every', 'cover'], 276);
const HALF_WORD_FRAME = findWordFrameAny(1, ['half'], 304);

// Loupe inspection window over Tile #1 ("words [260] of every [276] cover [283] title [291] in half [304]")
const LOUPE_ENTER_FRAME = Math.max(BOTTOM_WORD_FRAME + 10, EVERY_WORD_FRAME - 14);
const ACT2_CROP_START_FRAME = manifest.clips[2]?.startFrame ?? 332;
const LOUPE_EXIT_FRAME = ACT2_CROP_START_FRAME - 7;

// Act 2A: Snap #EA580C 4-handle Figma crop guides right on "so [332] snap [336]" & center every square
const SNAP_RAW_FRAME = findWordFrameAny(2, ['snap', 'turn'], 336);
const SNAP_GUIDE_FRAME = Math.min(ACT2_CROP_START_FRAME + 1, SNAP_RAW_FRAME - 3);
const CROP_GLIDE_START_FRAME = Math.max(SNAP_GUIDE_FRAME + 14, findWordFrameAny(2, ['crop', 'guide'], 354) - 2);
const CENTER_WORD_FRAME = findWordFrameAny(2, ['center'], 375);
const EVERY_SQUARE_FRAME = findWordFrameAny(2, ['every', 'square'], 388);

// Act 2B: Persistent @yourstudio 3x2 grid Dual-Safe Verification Sweep (zero SplitFlapBoard modal!)
const ACT2B_PROOF_START_FRAME = manifest.clips[3]?.startFrame ?? 418;
const VERIFY_SWEEP_START_FRAME = ACT2B_PROOF_START_FRAME + 4;
const TITLES_VERIFIED_FRAME = findWordFrameAny(3, ['titles', 'readable', 'stays', 'saved'], ACT2B_PROOF_START_FRAME + 44);

// Act 3: Zero-overlap single-camera whip-up on the continuous drafting sheet to CleanPromptEndCard
const ACT3_ENDCARD_START_FRAME = manifest.clips[manifest.clips.length - 1]?.startFrame ?? 500;
const PAN_TO_ENDCARD_FRAME = ACT3_ENDCARD_START_FRAME - 7;
const CAMERA_PAN_DISTANCE_Y = 1040;

const CHAPTER_STEPS: ChapterStep[] = [
  { num: '01', label: 'PROFILE GRID' },
  { num: '02', label: 'CROP GUIDE' },
  { num: '03', label: 'TRY IT' },
];

/**
 * 5 ultra-subtle tactile foley accents (volume 0.11-0.12) locked to physical state mutations,
 * preserving Will's continuous single-take 1.0x studio voiceover with zero interruption.
 */
const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: TAPS_PROFILE_FRAME, sfx: 'click', volume: 0.12 },
  { frame: SLICE_WORD_FRAME, sfx: 'shutter', volume: 0.11 },
  { frame: SNAP_RAW_FRAME, sfx: 'pop', volume: 0.12 },
  { frame: TITLES_VERIFIED_FRAME, sfx: 'ding', volume: 0.11 },
  { frame: PAN_TO_ENDCARD_FRAME + 2, sfx: 'whoosh', volume: 0.12 },
];

interface StudioCoverSpec {
  topWord: string;
  bottomWord: string;
  objectPosition: string;
  baseScale: number;
  mirrorX?: boolean;
  photoFilter: string;
  tintOverlay: string;
}

/**
 * 6 realistic 35mm photography & editorial studio Reel covers for @yourstudio.
 * Tile #1 preserves the exact sunlit ceramic carafe & espresso cup photograph from Act 1's 9:16 Feed Reel;
 * Tiles #2-#6 use distinct architectural/macro studio photography crops + cohesive warm-editorial grades.
 */
const STUDIO_PROFILE_POSTS: readonly StudioCoverSpec[] = [
  {
    topWord: 'HOW TO',
    bottomWord: 'GROW FAST',
    objectPosition: '52% 58%',
    baseScale: 1.08,
    photoFilter: 'contrast(1.05) saturate(1.06)',
    tintOverlay:
      'linear-gradient(180deg, rgba(15,23,42,0.62) 0%, rgba(15,23,42,0.08) 34%, rgba(15,23,42,0.08) 66%, rgba(15,23,42,0.68) 100%)',
  },
  {
    topWord: '3 AD',
    bottomWord: 'MISTAKES',
    objectPosition: '64% 20%',
    baseScale: 1.92,
    mirrorX: true,
    photoFilter: 'sepia(0.32) hue-rotate(-14deg) saturate(1.48) brightness(0.84) contrast(1.14)',
    tintOverlay:
      'linear-gradient(180deg, rgba(67,20,7,0.68) 0%, rgba(124,45,18,0.14) 36%, rgba(124,45,18,0.14) 64%, rgba(67,20,7,0.72) 100%)',
  },
  {
    topWord: 'NEW AI',
    bottomWord: 'WORKFLOW',
    objectPosition: '72% 46%',
    baseScale: 2.18,
    photoFilter: 'hue-rotate(178deg) saturate(1.32) brightness(0.80) contrast(1.16)',
    tintOverlay:
      'linear-gradient(180deg, rgba(15,23,42,0.72) 0%, rgba(30,58,138,0.18) 36%, rgba(30,58,138,0.18) 64%, rgba(15,23,42,0.76) 100%)',
  },
  {
    topWord: 'STOP',
    bottomWord: 'GUESSING',
    objectPosition: '44% 72%',
    baseScale: 2.08,
    photoFilter: 'sepia(0.22) hue-rotate(-28deg) saturate(1.38) brightness(0.82) contrast(1.15)',
    tintOverlay:
      'linear-gradient(180deg, rgba(76,5,25,0.66) 0%, rgba(136,19,55,0.14) 36%, rgba(136,19,55,0.14) 64%, rgba(76,5,25,0.72) 100%)',
  },
  {
    topWord: '5 HOOKS',
    bottomWord: 'THAT WIN',
    objectPosition: '86% 54%',
    baseScale: 2.24,
    photoFilter: 'hue-rotate(62deg) saturate(1.22) brightness(0.82) contrast(1.14)',
    tintOverlay:
      'linear-gradient(180deg, rgba(20,46,31,0.70) 0%, rgba(22,101,52,0.15) 36%, rgba(22,101,52,0.15) 64%, rgba(20,46,31,0.74) 100%)',
  },
  {
    topWord: 'DESIGN',
    bottomWord: 'SYSTEMS',
    objectPosition: '28% 82%',
    baseScale: 1.86,
    mirrorX: true,
    photoFilter: 'saturate(0.82) brightness(0.78) contrast(1.20)',
    tintOverlay:
      'linear-gradient(180deg, rgba(24,24,27,0.72) 0%, rgba(39,39,42,0.16) 36%, rgba(39,39,42,0.16) 64%, rgba(24,24,27,0.76) 100%)',
  },
] as const;

// Exact geometry inside the 780x840 world coordinate box:
// Profile Card sits at top=24, left=0, width=780, border=3, padding="24px 26px 26px 26px".
// Inner content starts at left = 29, width = 722 (3 * 232 + 2 * 13 = 722).
// Profile Header height = 74, gap = 20 -> Grid Row 0 starts at top = 24 + 3 + 24 + 74 + 20 = 145px.
const CARD_TOP = 24;
const GRID_LEFT = 29;
const GRID_TOP = 145;
const TILE_WIDTH = 232;
const COL_GAP = 13;
const ROW_GAP = 14;
const TALL_TILE_HEIGHT = 268; // Unclipped vertical cover height (f96..f200)
const SQUARE_TILE_HEIGHT = 212; // Clamped 1:1 square height (f201..f499) — clamps 28px top + 28px bottom!

/**
 * Renders the shared photographic artwork + editorial cover typography layer (always 268px tall,
 * centered vertically inside each tile's overflow-hidden window).
 * - When tileHeight = 268 (clampProgress = 0): topWord (top=15) & bottomWord (bottom=15) are 100% unclipped!
 * - When tileHeight clamps to 212 (clampProgress = 1, fixProgress = 0): 28px is masked off top & bottom,
 *   physically slicing topWord and bottomWord right through the middle of the letters (-13px)!
 * - When fixProgress glides 0 -> 1: topWord & bottomWord glide smoothly inward to +50px (+22px inside the 1:1 square)!
 */
const PhotoCoverArtwork: React.FC<{
  spec: StudioCoverSpec;
  tileIndex: number;
  fixProgress: number;
  isVerified: boolean;
}> = ({ spec, tileIndex, fixProgress, isVerified }) => {
  const frame = useCurrentFrame();
  // Subtle deterministic Ken-Burns motion keeps all 6 photographic covers alive across every 0.5s check
  const phase = tileIndex * 1.35;
  const driftScale = spec.baseScale * (1 + 0.022 * Math.sin(frame / 17 + phase));
  const driftX = Math.sin(frame / 15 + phase) * 4.5;
  const driftY = Math.cos(frame / 18 + phase) * 3.5;
  const flipX = spec.mirrorX ? -1 : 1;

  const titleOffsetInArtwork = interpolate(fixProgress, [0, 1], [15, 50], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        height: TALL_TILE_HEIGHT,
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile(HERO_PHOTO_SRC)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: spec.objectPosition,
          filter: spec.photoFilter,
          transform: `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px) scale(${(driftScale * flipX).toFixed(4)}, ${driftScale.toFixed(4)})`,
        }}
      />

      {/* Studio editorial contrast vignette for instant mobile title legibility */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: spec.tintOverlay,
        }}
      />

      {/* Top Cover Title Line */}
      <div
        style={{
          position: 'absolute',
          top: titleOffsetInArtwork,
          left: 6,
          right: 6,
          textAlign: 'center',
          fontFamily: REEL_FONTS.sans,
          fontSize: 28,
          lineHeight: '30px',
          fontWeight: 900,
          letterSpacing: '-0.03em',
          color: '#FFFFFF',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
          whiteSpace: 'nowrap',
        }}
      >
        {spec.topWord}
      </div>

      {/* Subtle Center Glass Play / Verified Disc */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 44,
          height: 44,
          borderRadius: '50%',
          backgroundColor: isVerified ? 'rgba(22, 163, 74, 0.92)' : 'rgba(255, 255, 255, 0.88)',
          border: isVerified ? '2px solid #FFFFFF' : '1.5px solid rgba(24, 24, 27, 0.14)',
          boxShadow: '0 6px 16px rgba(0, 0, 0, 0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ReelVectorIcon
          kind={isVerified ? 'check' : 'reels'}
          size={22}
          color={isVerified ? '#FFFFFF' : '#0F172A'}
          strokeWidth={2.5}
        />
      </div>

      {/* Bottom Cover Title Line */}
      <div
        style={{
          position: 'absolute',
          bottom: titleOffsetInArtwork,
          left: 6,
          right: 6,
          textAlign: 'center',
          fontFamily: REEL_FONTS.sans,
          fontSize: 28,
          lineHeight: '30px',
          fontWeight: 900,
          letterSpacing: '-0.03em',
          color: '#FFFFFF',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
          whiteSpace: 'nowrap',
        }}
      >
        {spec.bottomWord}
      </div>
    </div>
  );
};

/**
 * Full-screen 9:16 Feed Reel ("HOW TO / GROW FAST") with the sunlit ceramic carafe photograph
 * that opens clean & unclipped in Act 1A (f0..f95), then physically shrinks and docks pixel-for-pixel
 * into Tile #1 (29, 145, 232x268) of @yourstudio's profile page at frame 96 ("taps") —
 * preserving 100% continuous photo permanence from Act 1 into Act 2!
 */
const ShrinkingFeedReelOverlay: React.FC<{ shrinkProgress: number }> = ({ shrinkProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  if (shrinkProgress >= 0.995) return null;

  const p = interpolate(shrinkProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Seamless handoff over the final 10% once locked pixel-for-pixel onto Tile #1's unclipped 232x268 photo frame
  const handoffOpacity = interpolate(p, [0.9, 0.995], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const feedChromeOpacity = interpolate(p, [0, 0.42], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Bouncy hook verification pop on "looks great [34] in feeds [47]"
  const feedVerifyPop =
    frame >= GREAT_FEED_FRAME
      ? spring({
          frame: frame - GREAT_FEED_FRAME,
          fps,
          config: { damping: 13, stiffness: 230, mass: 0.48 },
        })
      : 0;
  const titlePopScale = 1 + 0.045 * Math.sin(Math.min(1, feedVerifyPop) * Math.PI) * (1 - p);

  // Continuous Ken-Burns motion matching Tile #1's phase (tileIndex = 0) at p = 1
  const driftScale = 1.08 * (1 + 0.022 * Math.sin(frame / 17));
  const driftX = Math.sin(frame / 15) * interpolate(p, [0, 1], [10, 4.5]);
  const driftY = Math.cos(frame / 18) * interpolate(p, [0, 1], [8, 3.5]);
  const scrubPct = ((frame * 1.9) % 160) / 1.6;

  // Exact pixel interpolation from centered 9:16 Feed Phone (172, 34, 436x706) -> Tile #1 (29, 145, 232x268)
  const cardLeft = interpolate(p, [0, 1], [172, GRID_LEFT]);
  const cardTop = interpolate(p, [0, 1], [34, GRID_TOP]);
  const cardWidth = interpolate(p, [0, 1], [436, TILE_WIDTH]);
  const cardHeight = interpolate(p, [0, 1], [706, TALL_TILE_HEIGHT]);
  const cardRadius = interpolate(p, [0, 1], [46, 16]);
  const borderW = interpolate(p, [0, 1], [4.5, 2.5]);

  // Cover title lines remain unclipped inside 9:16 -> unclipped tall 3:4 Tile #1 (top=15, bottom=15)
  const topTitleOffset = interpolate(p, [0, 1], [106, 15]);
  const bottomTitleOffset = interpolate(p, [0, 1], [134, 15]);
  const titleFontSize = interpolate(p, [0, 1], [40, 28]);
  const pillAlpha = interpolate(p, [0, 0.55], [0.22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <>
      {/* Top Feed Status Pill Above 9:16 Phone */}
      {feedChromeOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: -36,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: feedChromeOpacity,
            transform: `translateY(${((1 - feedChromeOpacity) * -10).toFixed(1)}px)`,
            zIndex: 38,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '9px 24px',
              borderRadius: 999,
              backgroundColor: tokens.surfaceBg,
              border: `2.5px solid ${tokens.successAccent}`,
              boxShadow: tokens.cardShadow,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              whiteSpace: 'nowrap',
            }}
          >
            <ReelVectorIcon kind="reels" size={23} color={tokens.successAccent} />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 25,
                fontWeight: 820,
                color: tokens.ink,
                letterSpacing: '-0.02em',
              }}
            >
              Main Feed · Full 9:16
            </span>
          </div>
        </div>
      )}

      {/* Morphing 9:16 Photo Feed Reel -> Tile #1 of @yourstudio */}
      <div
        style={{
          position: 'absolute',
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          height: cardHeight,
          borderRadius: cardRadius,
          backgroundColor: '#18181B',
          border: `${borderW.toFixed(2)}px solid ${tokens.ink}`,
          boxShadow: p < 0.82 ? '0 24px 52px rgba(24, 24, 27, 0.22)' : 'none',
          overflow: 'hidden',
          boxSizing: 'border-box',
          opacity: handoffOpacity,
          zIndex: 34,
          pointerEvents: 'none',
        }}
      >
        {/* Full-Bleed Sunlit Ceramic Carafe Photograph (100% continuous object permanence!) */}
        <Img
          src={staticFile(HERO_PHOTO_SRC)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '52% 58%',
            filter: 'contrast(1.05) saturate(1.06)',
            transform: `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px) scale(${driftScale.toFixed(4)})`,
          }}
        />

        {/* Editorial Top & Bottom Contrast Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: STUDIO_PROFILE_POSTS[0]!.tintOverlay,
          }}
        />

        {/* Dynamic Island & Reels Feed Top Bar */}
        {feedChromeOpacity > 0.02 && (
          <div style={{ opacity: feedChromeOpacity }}>
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 100,
                height: 22,
                borderRadius: 999,
                backgroundColor: '#09090B',
                zIndex: 18,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 44,
                left: 22,
                right: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 16,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 850,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                  textShadow: '0 2px 8px rgba(0,0,0,0.45)',
                }}
              >
                Reels
              </span>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(22, 163, 74, 0.88)',
                  border: '1.5px solid #FFFFFF',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#FFFFFF',
                }}
              >
                9:16 FEED
              </span>
            </div>
          </div>
        )}

        {/* Right-Side Feed Engagement Icons */}
        {feedChromeOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              right: 16,
              top: 266,
              width: 44,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
              opacity: feedChromeOpacity,
              zIndex: 14,
            }}
          >
            <svg width={28} height={28} viewBox="0 0 24 24" fill="#EA580C" stroke="#FFFFFF" strokeWidth={1.4}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </div>
        )}

        {/* Center Reels Glass Disc (matches Tile #1's 44x44 disc at p = 1) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            border: '1.5px solid rgba(24, 24, 27, 0.14)',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: interpolate(p, [0.35, 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            zIndex: 9,
          }}
        >
          <ReelVectorIcon kind="reels" size={22} color="#0F172A" strokeWidth={2.5} />
        </div>

        {/* TOP COVER TITLE ("HOW TO") */}
        <div
          style={{
            position: 'absolute',
            top: topTitleOffset,
            left: 6,
            right: 6,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${titlePopScale.toFixed(4)})`,
            zIndex: 12,
          }}
        >
          <span
            style={{
              padding: pillAlpha > 0.03 ? '5px 18px' : '0',
              borderRadius: 12,
              backgroundColor: pillAlpha > 0.03 ? `rgba(15, 23, 42, ${pillAlpha.toFixed(2)})` : 'transparent',
              border:
                pillAlpha > 0.08 ? `2px solid rgba(34, 197, 94, ${(pillAlpha * 3.2).toFixed(2)})` : 'none',
              fontFamily: REEL_FONTS.sans,
              fontSize: titleFontSize,
              lineHeight: '30px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
              whiteSpace: 'nowrap',
            }}
          >
            HOW TO
          </span>
        </div>

        {/* BOTTOM COVER TITLE ("GROW FAST") */}
        <div
          style={{
            position: 'absolute',
            bottom: bottomTitleOffset,
            left: 6,
            right: 6,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${titlePopScale.toFixed(4)})`,
            zIndex: 12,
          }}
        >
          <span
            style={{
              padding: pillAlpha > 0.03 ? '5px 18px' : '0',
              borderRadius: 12,
              backgroundColor: pillAlpha > 0.03 ? `rgba(15, 23, 42, ${pillAlpha.toFixed(2)})` : 'transparent',
              border:
                pillAlpha > 0.08 ? `2px solid rgba(34, 197, 94, ${(pillAlpha * 3.2).toFixed(2)})` : 'none',
              fontFamily: REEL_FONTS.sans,
              fontSize: titleFontSize,
              lineHeight: '30px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
              whiteSpace: 'nowrap',
            }}
          >
            GROW FAST
          </span>
        </div>

        {/* Clickable Bottom @yourstudio Handle Pill (tapped by cursor at frame 96!) */}
        {feedChromeOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              bottom: 24,
              left: 22,
              right: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: feedChromeOpacity,
              zIndex: 16,
            }}
          >
            <div
              style={{
                padding: '9px 18px 9px 11px',
                borderRadius: 999,
                backgroundColor: '#18181B',
                border: `2px solid ${frame >= TAPS_PROFILE_FRAME - 4 ? '#EA580C' : '#FFFFFF'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #EA580C, #EC4899)',
                  padding: 2.5,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
              </div>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 20,
                  fontWeight: 820,
                  color: '#FFFFFF',
                  letterSpacing: '-0.015em',
                }}
              >
                @yourstudio
              </span>
            </div>

            <span
              style={{
                padding: '6px 13px',
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                border: '1.5px solid #DCD9D0',
                fontFamily: REEL_FONTS.sans,
                fontSize: 15,
                fontWeight: 800,
                color: '#EA580C',
              }}
            >
              Profile →
            </span>
          </div>
        )}

        {/* Live Video Playback Scrub Bar */}
        {feedChromeOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 5,
              backgroundColor: 'rgba(255, 255, 255, 0.24)',
              opacity: feedChromeOpacity,
              zIndex: 17,
            }}
          >
            <div
              style={{
                width: `${scrubPct.toFixed(1)}%`,
                height: '100%',
                backgroundColor: '#22C55E',
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Feed Verdict Pill Below 9:16 Phone */}
      {feedChromeOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 758,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: feedChromeOpacity,
            transform: `translateY(${((1 - feedChromeOpacity) * 10).toFixed(1)}px)`,
            zIndex: 38,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '13px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(22, 163, 74, 0.12)',
              border: '2.5px solid #16A34A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              whiteSpace: 'nowrap',
            }}
          >
            <ReelVectorIcon kind="check" size={25} color="#16A34A" />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 27,
                fontWeight: 820,
                color: '#15803D',
                letterSpacing: '-0.02em',
              }}
            >
              Full Cover Title Fits in Feed
            </span>
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Tactile 1.38x Optical Glass Magnifier Loupe popping over Tile #1 ("HOW TO / GROW FAST")
 * during "words of every cover title in half" (~f262..f326), macro-highlighting the crimson
 * 1:1 square borders slicing both cover title lines horizontally in half with zero text clutter.
 */
const Tile1MagnifierLoupe: React.FC<{ loupeProgress: number }> = ({ loupeProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (loupeProgress <= 0.02) return null;

  const halfPop =
    frame >= HALF_WORD_FRAME - 6
      ? spring({
          frame: frame - (HALF_WORD_FRAME - 6),
          fps,
          config: { damping: 14, stiffness: 240, mass: 0.48 },
        })
      : 0;

  const lensLiftY = (1 - loupeProgress) * 20;
  const lensScale = 0.8 + 0.2 * loupeProgress;
  const driftY = Math.sin(frame / 8.5) * 3.0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 8,
        top: 102,
        width: 316,
        height: 298,
        opacity: Math.min(1, loupeProgress * 1.25),
        transform: `translateY(${(lensLiftY + driftY).toFixed(1)}px) scale(${lensScale.toFixed(4)})`,
        transformOrigin: '136px 142px',
        zIndex: 42,
        pointerEvents: 'none',
      }}
    >
      {/* Tactile angled machined loupe handle */}
      <div
        style={{
          position: 'absolute',
          right: -24,
          bottom: -18,
          width: 66,
          height: 20,
          borderRadius: 999,
          backgroundColor: '#18181B',
          border: '3px solid #FFFFFF',
          boxShadow: '0 10px 22px rgba(24, 24, 27, 0.30)',
          transform: 'rotate(42deg)',
        }}
      />

      {/* Opaque 1.38x Magnified Inspection Lens over Tile #1 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 32,
          backgroundColor: '#18181B',
          border: '5px solid #DC2626',
          outline: '3.5px solid #FFFFFF',
          boxShadow: '0 26px 56px rgba(24, 24, 27, 0.34)',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Magnified Ceramic Carafe Photo */}
        <Img
          src={staticFile(HERO_PHOTO_SRC)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '52% 58%',
            transform: 'scale(1.42)',
            filter: 'contrast(1.06) brightness(0.88)',
          }}
        />

        {/* Top & Bottom Severed Outside-1:1 Danger Masks (y = 0..40 and y = 248..288) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 40,
            backgroundColor: 'rgba(127, 29, 29, 0.78)',
            borderBottom: '4px dashed #EF4444',
            zIndex: 5,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 40,
            backgroundColor: 'rgba(127, 29, 29, 0.78)',
            borderTop: '4px dashed #EF4444',
            zIndex: 5,
          }}
        />

        {/* Magnified TOP Word ("HOW TO") visibly sliced horizontally right across y = 40px! */}
        {/* Faded severed upper half above the red 1:1 cut line */}
        <div
          style={{
            position: 'absolute',
            top: 19,
            left: 0,
            right: 0,
            height: 21,
            overflow: 'hidden',
            zIndex: 7,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 40,
              lineHeight: '42px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: 'rgba(254, 202, 202, 0.36)',
            }}
          >
            HOW TO
          </div>
        </div>
        {/* Bright surviving lower half below the red 1:1 cut line */}
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 0,
            right: 0,
            height: 22,
            overflow: 'hidden',
            zIndex: 7,
          }}
        >
          <div
            style={{
              marginTop: -21,
              textAlign: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 40,
              lineHeight: '42px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0,0,0,0.65)',
            }}
          >
            HOW TO
          </div>
        </div>

        {/* Magnified BOTTOM Word ("GROW FAST") visibly sliced horizontally right across bottom = 40px! */}
        {/* Bright surviving upper half above bottom cut line */}
        <div
          style={{
            position: 'absolute',
            bottom: 40,
            left: 0,
            right: 0,
            height: 21,
            overflow: 'hidden',
            zIndex: 7,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 38,
              lineHeight: '42px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0,0,0,0.65)',
            }}
          >
            GROW FAST
          </div>
        </div>
        {/* Faded severed lower half below bottom cut line */}
        <div
          style={{
            position: 'absolute',
            bottom: 19,
            left: 0,
            right: 0,
            height: 21,
            overflow: 'hidden',
            zIndex: 7,
          }}
        >
          <div
            style={{
              marginTop: -21,
              textAlign: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 38,
              lineHeight: '42px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: 'rgba(254, 202, 202, 0.36)',
            }}
          >
            GROW FAST
          </div>
        </div>

        {/* Subtle Optical Glass Sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.02) 38%, transparent 60%)',
            zIndex: 8,
          }}
        />

        {/* Center Macro Callout Pill inside Loupe */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: '#DC2626',
              border: '2.5px solid #FFFFFF',
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              transform: `scale(${(1 + 0.06 * Math.sin(Math.min(1, halfPop) * Math.PI)).toFixed(4)})`,
            }}
          >
            <ReelVectorIcon kind="crop" size={19} color="#FFFFFF" strokeWidth={2.5} />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 17,
                fontWeight: 900,
                letterSpacing: '0.06em',
                color: '#FFFFFF',
              }}
            >
              1.4× · SLICED IN HALF
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Unified Single-Camera 3-Act Persistent Story World (frames 0..605):
 * Lives on ONE continuous warm-paper drafting canvas with zero overlapping modal cross-fades:
 * - Act 1A (f0..f95): Full 9:16 Feed Phone playing the real sunlit ceramic pitcher Reel ("HOW TO / GROW FAST").
 * - Act 1B-1 (f96..f200): Tapping @yourstudio shrinks the phone directly into Tile #1 of @yourstudio's profile,
 *   showing 6 tall unclipped 35mm photo/editorial covers.
 * - Act 1B-2 (f201..f261): On "square borders slice", red 1:1 square borders physically clamp down (268px -> 212px),
 *   slicing the top & bottom words of all 6 covers in half in real time.
 * - Act 1B-3 (f262..f331): Tactile 1.4x Glass Magnifier Loupe pops over Tile #1 highlighting the chopped halves.
 * - Act 2A (f332..f417): Snaps #EA580C 4-handle Figma crop guides onto all 6 tiles and centers every title.
 * - Act 2B (f418..f492): Persistent @yourstudio 3x2 grid stays sharp on stage as a Dual-Safe Verification Sweep
 *   locks staggered emerald checkmarks across all 6 centered tiles (zero SplitFlapBoard!).
 * - Act 3 (f493..f605): Single-camera vertical pan glides 1040px down the drafting sheet into CleanPromptEndCard
 *   ('safezonecrop.com') with 560px of clean paper separation so card text layers NEVER collide on any frame!
 */
const UnifiedDraftingSheetStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  // 1. Act 1A -> 1B-1: Morph 9:16 Feed Reel into Tile #1 at frame 96 ("taps")
  const shrinkProgress =
    frame >= TAPS_PROFILE_FRAME
      ? spring({
          frame: frame - TAPS_PROFILE_FRAME,
          fps,
          config: { damping: 17, stiffness: 165, mass: 0.7 },
        })
      : 0;

  // 2. Act 1B-2: Physical 3:4 -> 1:1 red square clamp starting on "square [201] borders [211] slice [223]"
  const squareClampProgress =
    frame >= SQUARE_WORD_FRAME
      ? spring({
          frame: frame - SQUARE_WORD_FRAME,
          fps,
          config: { damping: 15, stiffness: 185, mass: 0.66 },
        })
      : 0;

  // 3. Act 1B-3: Tactile 1.4x Magnifier Loupe over Tile #1 ("words of every cover title in half")
  const loupeIn =
    frame >= LOUPE_ENTER_FRAME
      ? spring({
          frame: frame - LOUPE_ENTER_FRAME,
          fps,
          config: { damping: 15, stiffness: 220, mass: 0.55 },
        })
      : 0;
  const loupeOut =
    frame >= LOUPE_EXIT_FRAME
      ? spring({
          frame: frame - LOUPE_EXIT_FRAME,
          fps,
          config: { damping: 18, stiffness: 250, mass: 0.5 },
        })
      : 0;
  const loupeProgress = Math.max(0, Math.min(1, loupeIn - loupeOut));

  // 4. Act 2A: #EA580C 4-handle Figma crop guides snap on ("so snap on") + smooth center glide ("crop guide and center")
  const cropGuideSnap =
    frame >= SNAP_GUIDE_FRAME
      ? spring({
          frame: frame - SNAP_GUIDE_FRAME,
          fps,
          config: { damping: 14, stiffness: 250, mass: 0.5 },
        })
      : 0;

  const gridFixProgress =
    frame >= CROP_GLIDE_START_FRAME
      ? spring({
          frame: frame - CROP_GLIDE_START_FRAME,
          fps,
          config: { damping: 15, stiffness: 150, mass: 0.76 },
        })
      : 0;

  // 5. Act 2B: Diegetic SafeZoneCrop left-to-right verification sweep across the persistent @yourstudio grid
  const verifySweepProgress = interpolate(
    frame,
    [VERIFY_SWEEP_START_FRAME, VERIFY_SWEEP_START_FRAME + 42],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const act2bZoom =
    frame >= ACT2B_PROOF_START_FRAME
      ? spring({
          frame: frame - ACT2B_PROOF_START_FRAME,
          fps,
          config: { damping: 20, stiffness: 160, mass: 0.7 },
        })
      : 0;

  // 6. Act 3: Single-camera vertical whip-up down the continuous drafting sheet (0px card overlap!)
  const cameraPanProgress =
    frame >= PAN_TO_ENDCARD_FRAME
      ? spring({
          frame: frame - PAN_TO_ENDCARD_FRAME,
          fps,
          config: { damping: 22, stiffness: 260, mass: 0.5 },
        })
      : 0;
  const cameraTranslateY = -cameraPanProgress * CAMERA_PAN_DISTANCE_Y;
  const cameraMotionBlur =
    cameraPanProgress > 0.03 && cameraPanProgress < 0.94
      ? Math.sin(cameraPanProgress * Math.PI) * 4.5
      : 0;

  // Profile card reveal around Tile #1 during shrink (zero blurred ghost behind Act 1A phone!)
  const profileCardReveal = interpolate(shrinkProgress, [0.1, 0.74], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const profileCardScale =
    interpolate(profileCardReveal, [0, 1], [0.95, 1]) * (1 + 0.025 * act2bZoom);

  // Dynamic tile height clamping physically from 268px (unclipped portrait) -> 212px (1:1 square)
  const currentTileHeight = interpolate(squareClampProgress, [0, 1], [TALL_TILE_HEIGHT, SQUARE_TILE_HEIGHT]);
  const isSlicedDanger = squareClampProgress > 0.48 && gridFixProgress < 0.62;
  const isGuideActive = cropGuideSnap > 0.25;
  const isCenteredFixed = gridFixProgress >= 0.62;
  const allSixVerified = verifySweepProgress >= 0.92;

  // Syllable-locked red dashed cut sweeps across Row 0 & Row 1 ("slice [223] the top [235] and bottom [250]")
  const showCutLines = frame >= SLICE_WORD_FRAME - 2 && frame < SNAP_GUIDE_FRAME && loupeProgress < 0.35;
  const topCutSweep = interpolate(frame, [SLICE_WORD_FRAME - 1, TOP_WORD_FRAME + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bottomCutSweep = interpolate(frame, [BOTTOM_WORD_FRAME - 2, BOTTOM_WORD_FRAME + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const row0Top = GRID_TOP;
  const row1Top = GRID_TOP + currentTileHeight + ROW_GAP;
  const statusPillTop = CARD_TOP + 3 + 24 + 74 + 20 + currentTileHeight * 2 + ROW_GAP + 26 + 3 + 18;

  // Alive studio float so settled holds pass every 0.5s dead-spot check cleanly
  const worldDriftX = Math.cos(frame / 14) * 3.5;
  const worldDriftY = Math.sin(frame / 10) * 4.8;

  // Header badge & bottom verdict pill copy evolving cleanly across the 5 sub-states
  let headerBadgeText = 'Reels Tab · 9:16';
  let headerBadgeColor = tokens.ink;
  let headerBadgeBg = tokens.surfaceAltBg;
  let headerBadgeBorder = tokens.surfaceBorder;

  if (allSixVerified) {
    headerBadgeText = '6 / 6 Safe ✓';
    headerBadgeColor = '#15803D';
    headerBadgeBg = 'rgba(22, 163, 74, 0.13)';
    headerBadgeBorder = '#16A34A';
  } else if (isCenteredFixed) {
    headerBadgeText = '1:1 Grid · Centered';
    headerBadgeColor = tokens.accent;
    headerBadgeBg = tokens.accentSoft;
    headerBadgeBorder = tokens.accent;
  } else if (isGuideActive) {
    headerBadgeText = '1:1 Crop Guide · ON';
    headerBadgeColor = tokens.accent;
    headerBadgeBg = tokens.accentSoft;
    headerBadgeBorder = tokens.accent;
  } else if (squareClampProgress > 0.48) {
    headerBadgeText = '1:1 Grid · Sliced';
    headerBadgeColor = '#DC2626';
    headerBadgeBg = 'rgba(220, 38, 38, 0.12)';
    headerBadgeBorder = '#DC2626';
  }

  let verdictText = 'Full Cover Titles Before Grid Crop';
  let verdictIcon: 'check' | 'alert' | 'crop' = 'check';
  let verdictColor = tokens.ink;
  let verdictBg = tokens.surfaceBg;
  let verdictBorder = tokens.surfaceBorder;

  if (allSixVerified) {
    verdictText = 'All 6 Cover Titles Readable';
    verdictIcon = 'check';
    verdictColor = '#15803D';
    verdictBg = 'rgba(22, 163, 74, 0.13)';
    verdictBorder = '#16A34A';
  } else if (isCenteredFixed) {
    verdictText = 'Every Square Cover Centered';
    verdictIcon = 'check';
    verdictColor = tokens.accent;
    verdictBg = tokens.accentSoft;
    verdictBorder = tokens.accent;
  } else if (isGuideActive) {
    verdictText = 'Snapping 1:1 Safe Crop Guides';
    verdictIcon = 'crop';
    verdictColor = tokens.accent;
    verdictBg = tokens.accentSoft;
    verdictBorder = tokens.accent;
  } else if (squareClampProgress > 0.48) {
    verdictText = '1:1 Borders Slice Titles in Half';
    verdictIcon = 'alert';
    verdictColor = '#DC2626';
    verdictBg = 'rgba(220, 38, 38, 0.12)';
    verdictBorder = '#DC2626';
  }

  // Active outro chip highlight pulse in Act 3 so frames 550..605 stay tactically alive
  const endCardLocalFrame = Math.max(0, frame - ACT3_ENDCARD_START_FRAME);
  const outroPulseY = frame >= ACT3_ENDCARD_START_FRAME + 45 ? Math.sin((frame - 545) / 6) * 3.2 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 512,
        left: 0,
        width: REEL_V2_LAYOUT.width,
        height: 1004,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Continuous Vertical Drafting Camera Sheet */}
      <div
        style={{
          position: 'absolute',
          top: REEL_V2_LAYOUT.stageTop - 512,
          left: REEL_V2_LAYOUT.stageLeft,
          width: REEL_V2_LAYOUT.stageWidth,
          height: REEL_V2_LAYOUT.stageHeight,
          transform: `translateY(${cameraTranslateY.toFixed(1)}px)`,
          filter: cameraMotionBlur > 0.25 ? `blur(${cameraMotionBlur.toFixed(2)}px)` : 'none',
        }}
      >
        {/* ===================================================================== */}
        {/* SURFACE 1 (y = 0..984): PERSISTENT @YOURSTUDIO FEED -> PROFILE WORLD  */}
        {/* ===================================================================== */}
        <div
          style={{
            position: 'absolute',
            left: (REEL_V2_LAYOUT.stageWidth - 780) / 2,
            top: 74,
            width: 780,
            height: 840,
            transform: `translate(${worldDriftX.toFixed(2)}px, ${worldDriftY.toFixed(2)}px)`,
          }}
        >
          {/* @yourstudio Profile Card (materializes cleanly as 9:16 Feed Phone docks into Tile #1) */}
          {profileCardReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: profileCardReveal,
                transform: `scale(${profileCardScale.toFixed(4)})`,
                transformOrigin: 'center 380px',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: CARD_TOP,
                  left: 0,
                  width: 780,
                  borderRadius: 34,
                  backgroundColor: tokens.surfaceBg,
                  border: `3px solid ${allSixVerified ? '#16A34A' : tokens.ink}`,
                  boxShadow: tokens.cardShadow,
                  padding: '24px 26px 26px 26px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Recognizable @yourstudio Instagram Profile Header */}
                <div
                  style={{
                    height: 58,
                    paddingBottom: 14,
                    borderBottom: `2px solid ${tokens.surfaceBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 20,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, ${tokens.accent}, #EC4899)`,
                        padding: 3,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: '2px solid #FFFFFF',
                          boxSizing: 'border-box',
                        }}
                      >
                        <Img
                          src={staticFile(HERO_PHOTO_SRC)}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 29,
                          fontWeight: 860,
                          color: tokens.ink,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        @yourstudio
                      </span>
                    </div>
                  </div>

                  {/* Diegetic Profile Crop Mode / SafeZoneCrop Guide Pill */}
                  <span
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: headerBadgeBg,
                      border: `2.2px solid ${headerBadgeBorder}`,
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 21,
                      fontWeight: 830,
                      color: headerBadgeColor,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {headerBadgeText}
                  </span>
                </div>

                {/* 3x2 Realistic Photo & Editorial Profile Thumbnail Grid */}
                <div
                  style={{
                    position: 'relative',
                    display: 'grid',
                    gridTemplateColumns: `${TILE_WIDTH}px ${TILE_WIDTH}px ${TILE_WIDTH}px`,
                    columnGap: COL_GAP,
                    rowGap: ROW_GAP,
                  }}
                >
                  {STUDIO_PROFILE_POSTS.map((post, idx) => {
                    const col = idx % 3;
                    const row = Math.floor(idx / 3);
                    const tileVerifyThreshold = col * 0.28 + row * 0.12 + 0.16;
                    const isTileVerified = verifySweepProgress >= tileVerifyThreshold;
                    const tileCheckPop =
                      isTileVerified && frame >= VERIFY_SWEEP_START_FRAME
                        ? spring({
                            frame: Math.max(0, (verifySweepProgress - tileVerifyThreshold) * 42),
                            fps,
                            config: { damping: 13, stiffness: 260, mass: 0.45 },
                          })
                        : 0;

                    // Tile #1 remains hidden until ShrinkingFeedReelOverlay reaches 88% dock alignment
                    const tile1DockReveal =
                      idx === 0
                        ? interpolate(shrinkProgress, [0.88, 0.99], [0, 1], {
                            extrapolateLeft: 'clamp',
                            extrapolateRight: 'clamp',
                          })
                        : 1;

                    // Gently dim Tiles #2-#6 while Tile #1 Magnifier Loupe is active for zero clutter
                    const neighborDim = idx > 0 ? 1 - 0.46 * loupeProgress : 1;

                    const tileBorderColor = isTileVerified
                      ? '#16A34A'
                      : isCenteredFixed || isGuideActive
                        ? tokens.accent
                        : isSlicedDanger
                          ? '#DC2626'
                          : tokens.ink;

                    const verifyWave =
                      frame >= EVERY_SQUARE_FRAME - 4 && frame < VERIFY_SWEEP_START_FRAME
                        ? Math.max(0, Math.sin(((frame - (EVERY_SQUARE_FRAME - 4 + idx * 4)) / 18) * Math.PI))
                        : 0;

                    return (
                      <div
                        key={`${post.topWord}-${idx}`}
                        style={{
                          width: TILE_WIDTH,
                          height: currentTileHeight,
                          borderRadius: 16,
                          backgroundColor: '#18181B',
                          border: `${isSlicedDanger || isTileVerified ? 3.2 : 2.6}px solid ${tileBorderColor}`,
                          position: 'relative',
                          overflow: 'hidden',
                          boxSizing: 'border-box',
                          opacity: tile1DockReveal * neighborDim,
                        }}
                      >
                        <PhotoCoverArtwork
                          spec={post}
                          tileIndex={idx}
                          fixProgress={gridFixProgress}
                          isVerified={isTileVerified}
                        />

                        {/* Red 1:1 Clamping Guillotine Cut Bars at Top & Bottom when Sliced */}
                        {isSlicedDanger && (
                          <>
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 6,
                                backgroundColor: '#DC2626',
                                zIndex: 12,
                              }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: 6,
                                backgroundColor: '#DC2626',
                                zIndex: 12,
                              }}
                            />
                          </>
                        )}

                        {/* Act 2A Bouncy Signature 4-Handle #EA580C Figma Safe-Zone Crop Guide */}
                        {cropGuideSnap > 0.02 && (
                          <div
                            style={{
                              position: 'absolute',
                              inset: '14px 10px',
                              borderRadius: 10,
                              border: `2.2px ${isTileVerified ? 'solid #22C55E' : 'dashed #EA580C'}`,
                              backgroundColor: isTileVerified
                                ? 'rgba(34, 197, 94, 0.08)'
                                : `rgba(234, 88, 12, ${(0.07 + 0.1 * verifyWave).toFixed(2)})`,
                              opacity: Math.min(1, cropGuideSnap * 1.25),
                              transform: `scale(${((0.88 + 0.12 * cropGuideSnap) * (1 + 0.025 * verifyWave)).toFixed(4)})`,
                              pointerEvents: 'none',
                              zIndex: 14,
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
                                  width: 7.5,
                                  height: 7.5,
                                  backgroundColor: isTileVerified ? '#22C55E' : '#EA580C',
                                  ...pos,
                                }}
                              />
                            ))}
                          </div>
                        )}

                        {/* Act 2B Staggered Top-Right Emerald Safe-Check Corner Badge */}
                        {isTileVerified && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              backgroundColor: '#16A34A',
                              border: '2px solid #FFFFFF',
                              boxShadow: '0 4px 10px rgba(0, 0, 0, 0.28)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transform: `scale(${(0.6 + 0.4 * tileCheckPop).toFixed(4)})`,
                              zIndex: 18,
                            }}
                          >
                            <ReelVectorIcon kind="check" size={16} color="#FFFFFF" strokeWidth={2.8} />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Act 2B Diegetic Left-to-Right SafeZoneCrop Verification Scan Beam */}
                  {verifySweepProgress > 0.01 && verifySweepProgress < 0.99 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: -8,
                        bottom: -8,
                        left: `${(verifySweepProgress * 100).toFixed(2)}%`,
                        width: 4,
                        backgroundColor: '#16A34A',
                        boxShadow: '-18px 0 28px rgba(22, 163, 74, 0.28)',
                        zIndex: 24,
                        pointerEvents: 'none',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: -18,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          padding: '3px 10px',
                          borderRadius: 999,
                          backgroundColor: '#16A34A',
                          border: '2px solid #FFFFFF',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 12,
                          fontWeight: 850,
                          color: '#FFFFFF',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        9:16 + 1:1 ✓
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Syllable-Locked Horizontal Crimson Cut Sweeps ("slice the top and bottom") */}
              {showCutLines && (
                <svg
                  width={780}
                  height={760}
                  viewBox="0 0 780 760"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: 'none',
                    zIndex: 25,
                  }}
                >
                  {topCutSweep > 0.01 &&
                    [row0Top + 2, row1Top + 2].map((yPos, rIdx) => (
                      <line
                        key={`top-cut-${rIdx}`}
                        x1={24}
                        y1={yPos}
                        x2={24 + 732 * topCutSweep}
                        y2={yPos}
                        stroke="#DC2626"
                        strokeWidth={4.2}
                        strokeDasharray="11 7"
                      />
                    ))}

                  {bottomCutSweep > 0.01 &&
                    [row0Top + currentTileHeight - 2, row1Top + currentTileHeight - 2].map((yPos, rIdx) => (
                      <line
                        key={`bot-cut-${rIdx}`}
                        x1={24}
                        y1={yPos}
                        x2={24 + 732 * bottomCutSweep}
                        y2={yPos}
                        stroke="#DC2626"
                        strokeWidth={4.2}
                        strokeDasharray="11 7"
                      />
                    ))}
                </svg>
              )}

              {/* Bottom Plain-English Verdict Pill Beneath @yourstudio Card */}
              <div
                style={{
                  position: 'absolute',
                  top: statusPillTop,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    padding: '13px 28px',
                    borderRadius: 999,
                    backgroundColor: verdictBg,
                    border: `2.5px solid ${verdictBorder}`,
                    boxShadow: tokens.cardShadow,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 11,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <ReelVectorIcon kind={verdictIcon} size={25} color={verdictColor} />
                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 27,
                      fontWeight: 820,
                      color: verdictColor,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {verdictText}
                  </span>
                </div>
              </div>

              {/* Act 1B-3 Tactile 1.4x Glass Magnifier Loupe over Tile #1 */}
              <Tile1MagnifierLoupe loupeProgress={loupeProgress} />

              {/* Cursor 2: Points at clamping 1:1 square border ("slice" @ 223) */}
              <CurvedVectorCursor
                fromX={646}
                fromY={260}
                toX={390}
                toY={row0Top + 8}
                moveStartFrame={SQUARE_WORD_FRAME - 4}
                moveDurationFrames={16}
                clickFrame={SLICE_WORD_FRAME}
                accentColor="#DC2626"
                hideAfterFrame={LOUPE_ENTER_FRAME + 2}
              />

              {/* Cursor 3: Arcs up to snap on the 1:1 Crop Guide pill ("snap" @ 336) */}
              <CurvedVectorCursor
                fromX={320}
                fromY={280}
                toX={632}
                toY={72}
                moveStartFrame={ACT2_CROP_START_FRAME - 6}
                moveDurationFrames={11}
                clickFrame={SNAP_RAW_FRAME}
                accentColor="#EA580C"
                hideAfterFrame={CROP_GLIDE_START_FRAME + 2}
              />

              {/* Cursor 4: Guides cover titles inward into the centered safe zone ("center" @ 375) */}
              <CurvedVectorCursor
                fromX={632}
                fromY={72}
                toX={390}
                toY={row0Top + 66}
                moveStartFrame={CROP_GLIDE_START_FRAME + 2}
                moveDurationFrames={18}
                clickFrame={CENTER_WORD_FRAME}
                accentColor="#EA580C"
                hideAfterFrame={EVERY_SQUARE_FRAME + 18}
              />
            </div>
          )}

          {/* Act 1A -> 1B-1 Morphing 9:16 Feed Phone Shrinking Seamless Into Tile #1 */}
          <ShrinkingFeedReelOverlay shrinkProgress={shrinkProgress} />

          {/* Cursor 1: Taps @yourstudio handle pill on the 9:16 Feed Phone ("taps" @ 96) */}
          <CurvedVectorCursor
            fromX={568}
            fromY={472}
            toX={298}
            toY={692}
            moveStartFrame={TAPS_PROFILE_FRAME - 18}
            moveDurationFrames={18}
            clickFrame={TAPS_PROFILE_FRAME}
            accentColor="#EA580C"
            hideAfterFrame={TAPS_PROFILE_FRAME + 14}
          />
        </div>

        {/* ===================================================================== */}
        {/* SURFACE 2 (y = 1040 + center): ZERO-OVERLAP SAFEZONECROP.COM PAYOFF   */}
        {/* Separated by >520px of clean paper so foreground text NEVER collides! */}
        {/* ===================================================================== */}
        <div
          style={{
            position: 'absolute',
            top: CAMERA_PAN_DISTANCE_Y,
            left: 0,
            width: REEL_V2_LAYOUT.stageWidth,
            height: REEL_V2_LAYOUT.stageHeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 804,
              transform: `translate(${(worldDriftX * 1.1).toFixed(2)}px, ${(worldDriftY + outroPulseY).toFixed(2)}px)`,
            }}
          >
            <CleanPromptEndCard
              domain="safezonecrop.com"
              tagline="Center every Reel cover before you post."
              leadingIcon="crop"
              styleId={STYLE_ID}
              enterFrame={ACT3_ENDCARD_START_FRAME - 2}
              chips={[
                { icon: 'layers', label: 'Profile Grid' },
                { icon: 'reels', label: 'Instagram Reels' },
                { icon: 'tiktok', label: 'TikTok' },
                { icon: 'shorts', label: 'YouTube Shorts' },
              ]}
            />

            {endCardLocalFrame >= 0 && (
              <CurvedVectorCursor
                fromX={698}
                fromY={310}
                toX={540}
                toY={90}
                moveStartFrame={ACT3_ENDCARD_START_FRAME + 18}
                moveDurationFrames={18}
                clickFrame={ACT3_ENDCARD_START_FRAME + 38}
                accentColor="#EA580C"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const RFV403Bouncy: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapterIndex =
    frame < ACT2_CROP_START_FRAME ? 0 : frame < PAN_TO_ENDCARD_FRAME + 4 ? 1 : 2;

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
          maxWordsPerPhrase={5}
          hasChapterPill={true}
        />

        <UnifiedDraftingSheetStage />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/**
 * Photo-backed Before vs. After @yourstudio Mini Profile Grids for RFV403BouncyCover.
 * Preserves the real sunlit ceramic carafe photograph in Tile #1 and realistic editorial photo
 * crops in Tiles #2-#4 so the Cover matches the Reel's visual world 100%.
 */
const CoverMiniProfileGrid: React.FC<{ isFixed: boolean }> = ({ isFixed }) => {
  const tokens = REEL_STYLES[STYLE_ID];
  const coverPosts: readonly StudioCoverSpec[] = [
    STUDIO_PROFILE_POSTS[0]!,
    STUDIO_PROFILE_POSTS[1]!,
    STUDIO_PROFILE_POSTS[3]!,
    STUDIO_PROFILE_POSTS[4]!,
  ];

  const edgeOffset = isFixed ? 20 : -12;

  return (
    <div style={{ width: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div
        style={{
          width: '100%',
          borderRadius: 28,
          backgroundColor: tokens.surfaceBg,
          border: `3px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          boxShadow: tokens.cardShadow,
          padding: '18px 18px 20px 18px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Mini @yourstudio IG Profile Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 11,
            borderBottom: `2px solid ${tokens.surfaceBorder}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${tokens.accent}, #EC4899)`,
                padding: 2.5,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '1.5px solid #FFFFFF',
                  boxSizing: 'border-box',
                }}
              >
                <Img
                  src={staticFile(HERO_PHOTO_SRC)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 21, fontWeight: 850, color: tokens.ink }}>
              @yourstudio
            </span>
          </div>

          <span
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
              border: `1.8px solid ${isFixed ? tokens.accent : '#DC2626'}`,
              fontFamily: REEL_FONTS.sans,
              fontSize: 15,
              fontWeight: 820,
              color: isFixed ? tokens.accent : '#DC2626',
            }}
          >
            {isFixed ? 'Safe Grid' : 'Sliced'}
          </span>
        </div>

        {/* 2x2 Photo-Backed Square Profile Thumbnail Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
          }}
        >
          {coverPosts.map((post, idx) => (
            <div
              key={idx}
              style={{
                height: 190,
                borderRadius: 14,
                backgroundColor: '#18181B',
                border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile(HERO_PHOTO_SRC)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: post.objectPosition,
                  filter: post.photoFilter,
                  transform: `scale(${((post.mirrorX ? -1 : 1) * post.baseScale).toFixed(2)}, ${post.baseScale.toFixed(2)})`,
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: post.tintOverlay }} />

              {isFixed && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '11px 8px',
                    borderRadius: 8,
                    border: '2px dashed #EA580C',
                    backgroundColor: 'rgba(234, 88, 12, 0.08)',
                    pointerEvents: 'none',
                    zIndex: 4,
                  }}
                >
                  {[
                    { top: -3.5, left: -3.5 },
                    { top: -3.5, right: -3.5 },
                    { bottom: -3.5, left: -3.5 },
                    { bottom: -3.5, right: -3.5 },
                  ].map((pos, hIdx) => (
                    <span
                      key={hIdx}
                      style={{
                        position: 'absolute',
                        width: 6,
                        height: 6,
                        backgroundColor: '#EA580C',
                        ...pos,
                      }}
                    />
                  ))}
                </div>
              )}

              <div
                style={{
                  position: 'absolute',
                  top: edgeOffset,
                  left: 5,
                  right: 5,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#FFFFFF',
                  textShadow: '0 2px 8px rgba(0,0,0,0.55)',
                  whiteSpace: 'nowrap',
                  zIndex: 5,
                }}
              >
                {post.topWord}
              </div>

              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: isFixed ? 'rgba(22, 163, 74, 0.92)' : 'rgba(255, 255, 255, 0.88)',
                  border: isFixed ? '1.8px solid #FFFFFF' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 5,
                }}
              >
                <ReelVectorIcon
                  kind={isFixed ? 'check' : 'reels'}
                  size={19}
                  color={isFixed ? '#FFFFFF' : '#0F172A'}
                  strokeWidth={2.5}
                />
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: edgeOffset,
                  left: 5,
                  right: 5,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#FFFFFF',
                  textShadow: '0 2px 8px rgba(0,0,0,0.55)',
                  whiteSpace: 'nowrap',
                  zIndex: 5,
                }}
              >
                {post.bottomWord}
              </div>

              {!isFixed && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 5,
                      backgroundColor: '#DC2626',
                      zIndex: 6,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: 5,
                      backgroundColor: '#DC2626',
                      zIndex: 6,
                    }}
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
          border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 9,
          whiteSpace: 'nowrap',
        }}
      >
        <ReelVectorIcon
          kind={isFixed ? 'check' : 'alert'}
          size={22}
          color={isFixed ? tokens.accent : '#DC2626'}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 24,
            fontWeight: 820,
            color: isFixed ? tokens.accent : '#DC2626',
            letterSpacing: '-0.02em',
          }}
        >
          {isFixed ? 'Centered Titles' : 'Sliced Titles'}
        </span>
      </div>
    </div>
  );
};

/**
 * Tightly centered 1080x1920 Cover composition (y = 552..1326px):
 * Eliminates the 350px middle void and provides >= 132px top & >= 174px bottom breathing room
 * inside BOTH 1:1 (y = 420..1500) and 3:4 (y = 240..1680) Instagram profile crops.
 */
export const RFV403BouncyCover: React.FC = () => {
  const tokens = REEL_STYLES[STYLE_ID];

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift={false}>
        <div
          style={{
            position: 'absolute',
            top: 552,
            left: 88,
            right: 88,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 46,
            textAlign: 'center',
          }}
        >
          {/* Kicker + Headline Stack (y ≈ 552..678px) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: tokens.pillActiveBg,
                border: `1.5px solid ${tokens.pillActiveBorder}`,
                color: tokens.pillActiveText,
                fontFamily: REEL_FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              SAFEZONECROP.COM
            </span>

            <div
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 68,
                fontWeight: 880,
                lineHeight: 1.06,
                letterSpacing: '-0.035em',
                color: tokens.ink,
              }}
            >
              Fix Your <span style={{ color: tokens.accent }}>Grid</span> Titles
            </div>
          </div>

          {/* Side-by-Side Photo-Backed Before/After Profile Grids (y ≈ 724..1326px) */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
            <CoverMiniProfileGrid isFixed={false} />
            <CoverMiniProfileGrid isFixed={true} />
          </div>
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
