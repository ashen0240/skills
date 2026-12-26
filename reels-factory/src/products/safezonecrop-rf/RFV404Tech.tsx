import React from 'react';
import { Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './v4-04-tech-multiapp-audio-manifest.json';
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
  SpatialCameraShot,
  SpatialWorldCamera,
  SpatialWorldSurface,
  StudioGridCanvas,
  VectorIconKind,
  WordTimestamp,
} from '../../shared';

const STYLE_ID: ReelStyleId = 'tech';
const HERO_PHOTO_SRC = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg';

const manifest = manifestData as unknown as ReelAudioManifest;

type MultiAppId = 'tiktok' | 'reels' | 'shorts';

/**
 * Full-bleed vertical feather mask for the 1080x1920 2D spatial camera canvas (matches RF-Library-passwords-tech.mp4):
 * Dissolves out-of-focus neighboring phones smoothly into the dark carbon grid above y=475->340 and below y=1500->1590
 * (clearing Instagram's bottom 330-380px HUD safe margin) with ZERO hard rectangular overflow:hidden clipping lines.
 */
const STAGE_VERTICAL_FEATHER_MASK =
  'linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 340px, rgba(0,0,0,1) 475px, rgba(0,0,0,1) 1500px, rgba(0,0,0,0) 1590px, rgba(0,0,0,0) 1920px)';

function stripToken(word: string): string {
  return word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Resolves exact spoken word startFrame directly from the audio manifest so visual triggers
 * land within +/-2 frames of Charlie's continuous 1.0x studio voiceover.
 */
function findWordFrame(clipIndex: number, token: string, fallbackFrame: number): number {
  const clip = manifest.clips[clipIndex];
  if (!clip) return fallbackFrame;
  const target = token.toLowerCase();
  const found = clip.words.find((w) => stripToken(w.word) === target);
  return found ? found.startFrame : fallbackFrame;
}

/**
 * Fallback width-aware phrase splitter if manifest word counts ever change, keeping phrases
 * balanced at 2-4 words on a single crisp upper-third line.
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
 * Splits multi-clause manifest clips into balanced 2-4 word single-line caption sub-clips
 * so EditorialCaptions never wraps 1-word orphans and every phrase draws a crisp #BEF264 lime underline.
 */
function buildBalancedCaptionClips(clips: ClipManifestEntry[]): ClipManifestEntry[] {
  const sliceMap: Record<number, Array<[number, number]>> = {
    0: [
      [0, 4], // "Three apps still cut"
      [4, 7], // "three different spots"
      [7, 10], // "off your video."
    ],
    1: [
      [0, 3], // "TikTok's side icons"
      [3, 6], // "cover your text,"
      [6, 8], // "Instagram Reels"
      [8, 11], // "buries your button"
      [11, 15], // "under the caption bar,"
    ],
    2: [
      [0, 3], // "and YouTube Shorts"
      [3, 7], // "drops its subscribe bar"
      [7, 10], // "over your subtitle."
    ],
    3: [
      [0, 4], // "Lock one shared guide"
      [4, 8], // "over all three phones,"
      [8, 12], // "and your text slides"
      [12, 16], // "into the clear center."
    ],
  };

  const out: ClipManifestEntry[] = [];

  clips.forEach((clip, clipIdx) => {
    if (clipIdx === 4) {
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

// Frame-exact spoken landmarks from v4-04-tech-multiapp-audio-manifest.json
const HOOK_APPS_FRAME = findWordFrame(0, 'apps', 15);
const HOOK_THREE_FRAME = findWordFrame(0, 'three', 38);
const HOOK_SPOTS_FRAME = findWordFrame(0, 'spots', 55);

const TIKTOK_WORD_FRAME = findWordFrame(1, 'tiktoks', 97);
const TIKTOK_FOCUS_FRAME = Math.max(76, TIKTOK_WORD_FRAME - 2); // 95
const TIKTOK_ICONS_FRAME = findWordFrame(1, 'icons', 117);
const TIKTOK_COVER_FRAME = findWordFrame(1, 'cover', 129);

const REELS_INSTAGRAM_FRAME = findWordFrame(1, 'instagram', 160);
const REELS_PAN_FRAME = Math.max(TIKTOK_COVER_FRAME + 20, REELS_INSTAGRAM_FRAME - 2); // 158
const REELS_BURIES_FRAME = findWordFrame(1, 'buries', 186);
const REELS_BUTTON_FRAME = findWordFrame(1, 'button', 199);

const SHORTS_AND_FRAME = manifest.clips[2]?.startFrame ?? 245;
const SHORTS_PAN_FRAME = Math.max(REELS_BUTTON_FRAME + 26, SHORTS_AND_FRAME - 2); // 243
const SHORTS_DROPS_FRAME = findWordFrame(2, 'drops', 274);
const SHORTS_SUBSCRIBE_FRAME = findWordFrame(2, 'subscribe', 285);

const LOCK_WORD_FRAME = manifest.clips[3]?.startFrame ?? 347;
const PULLBACK_ALL_FRAME = Math.max(SHORTS_SUBSCRIBE_FRAME + 36, LOCK_WORD_FRAME - 2); // 345
const SHARED_WORD_FRAME = findWordFrame(3, 'shared', 364);
const GUIDE_WORD_FRAME = findWordFrame(3, 'guide', 372);
const GUIDE_LOCK_FRAME = Math.round((SHARED_WORD_FRAME + GUIDE_WORD_FRAME) / 2); // 368

// Start sliding all 3 pills ~16 frames earlier (frame 425 as "and your text slides" begins) so the green
// resolved 3-phone state settles by frame 442 and holds at full overview clarity through frame 486 (~1.45s / 44 frames)!
const SLIDES_AND_WORD_FRAME = findWordFrame(3, 'and', 427);
const SLIDES_WORD_FRAME = findWordFrame(3, 'slides', 443);
const SLIDES_FIX_FRAME = Math.max(
  GUIDE_LOCK_FRAME + 38,
  Math.min(SLIDES_AND_WORD_FRAME - 2, SLIDES_WORD_FRAME - 18),
); // 425

const ACT3_VO_START_FRAME = manifest.clips[4]?.startFrame ?? 492;
// At frame 486 (after 44 frames of full-stage green resolved 3-phone hold), pan/scale the live green 3-phone cluster
// into the upper-center stage (y: 478..1130) while docking safezonecrop.com directly beneath it (y: 1172..1402).
const ACT3_DOCK_FRAME = Math.max(SLIDES_FIX_FRAME + 58, ACT3_VO_START_FRAME - 6); // 486

const CHAPTER_STEPS: ChapterStep[] = [
  { num: '01', label: '3 APPS' },
  { num: '02', label: '1 GUIDE' },
  { num: '03', label: 'TRY IT' },
];

/**
 * Exactly 4 ultra-soft foley events (volume 0.11-0.12) placed strictly on major physical
 * camera/guide transitions so Charlie's native 1.0x single-take voice flows completely uninterrupted.
 */
const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: TIKTOK_FOCUS_FRAME, sfx: 'whoosh', volume: 0.11 },
  { frame: PULLBACK_ALL_FRAME, sfx: 'whoosh', volume: 0.12 },
  { frame: SLIDES_FIX_FRAME, sfx: 'pop', volume: 0.12 },
  { frame: ACT3_VO_START_FRAME, sfx: 'click', volume: 0.12 },
];

const APP_META: Record<
  MultiAppId,
  {
    label: string;
    icon: VectorIconKind;
    brokenBadge: string;
  }
> = {
  tiktok: {
    label: 'TikTok',
    icon: 'tiktok',
    brokenBadge: 'COVERED',
  },
  reels: {
    label: 'Reels',
    icon: 'reels',
    brokenBadge: 'BURIED',
  },
  shorts: {
    label: 'Shorts',
    icon: 'shorts',
    brokenBadge: 'BLOCKED',
  },
};

/**
 * Literal Recognizable Smartphone Surface (276 x 464 total unit: 38px app header pill + 8px gap + 276 x 418 phone).
 * All 3 phones display the exact same vertical post photo (atelier-carafe-35mm.jpg) with high-contrast bright white
 * creator pills physically occluded behind each app's unique HUD layer on mute, then gliding into the #BEF264 safe center.
 */
const MultiAppPhoneSurface: React.FC<{
  appId: MultiAppId;
  /** 0..1 illumination of the crimson danger zone on this app */
  dangerHighlight: number;
  /** 0..1 lock-in of the shared #BEF264 dashed safe-zone guide across all 3 phones */
  guideProgress: number;
  /** 0..1 physical glide of the post's text/CTA/subtitle out from behind the app UI into the clear center */
  fixProgress: number;
  /** Extra tactile pulse on the active app's obstruction when Charlie names it */
  actionPulse: number;
}> = ({ appId, dangerHighlight, guideProgress, fixProgress, actionPulse }) => {
  const tokens = REEL_STYLES[STYLE_ID];
  const meta = APP_META[appId];

  const pFix = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pGuide = interpolate(guideProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isFixed = pFix > 0.62;
  const showDanger = !isFixed && dangerHighlight > 0.25;

  const bezelColor = isFixed
    ? tokens.accent
    : showDanger
      ? tokens.dangerAccent
      : 'rgba(255, 255, 255, 0.22)';

  // TikTok post pill ("30% Off Today") starts pushed right (left=84) behind the tall right-side icon rail ("30% Off Tod|"), then slides left to left=18!
  const tiktokCardLeft = interpolate(pFix, [0, 1], [84, 18]);
  const tiktokCardTop = interpolate(pFix, [0, 1], [166, 162]);

  // Reels bright white CTA pill ("Shop Now ->") starts partially occluded (bottom=74..120) behind the frosted 98px @studiocraft HUD bar, then glides up to bottom=168!
  const reelsCtaBottom = interpolate(pFix, [0, 1], [74, 168]);
  const reelsCtaLeft = interpolate(pFix, [0, 1], [34, 22]);

  // Shorts bright white subtitle pill ("Ships in 24 Hours") starts shifted right (left=74, bottom=68..112) so "Ships in " pops cleanly on the left
  // while "24 Hours" collides directly behind the white [Subscribe] button (zero baseline clash with @studiocraft!), then glides to (left=18, bottom=168)!
  const shortsSubBottom = interpolate(pFix, [0, 1], [68, 168]);
  const shortsSubLeft = interpolate(pFix, [0, 1], [74, 18]);

  return (
    <div
      style={{
        width: 276,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {/* App Header Pill Above Phone */}
      <div
        style={{
          width: '100%',
          height: 38,
          borderRadius: 999,
          backgroundColor: '#12151E',
          border: `2px solid ${bezelColor}`,
          padding: '0 12px 0 14px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 10px 24px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ReelVectorIcon
            kind={meta.icon}
            size={18}
            color={isFixed ? tokens.accent : showDanger ? '#FDA4AF' : '#F8FAFC'}
            strokeWidth={2.4}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 19,
              fontWeight: 820,
              letterSpacing: '-0.02em',
              color: '#F8FAFC',
            }}
          >
            {meta.label}
          </span>
        </div>

        <span
          style={{
            height: 24,
            padding: '0 9px',
            borderRadius: 999,
            backgroundColor: isFixed ? 'rgba(190, 242, 100, 0.18)' : 'rgba(244, 63, 94, 0.20)',
            border: `1.5px solid ${isFixed ? tokens.accent : 'rgba(253, 164, 175, 0.55)'}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontFamily: REEL_FONTS.mono,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.05em',
            color: isFixed ? tokens.accent : '#FDA4AF',
          }}
        >
          {isFixed && <ReelVectorIcon kind="check" size={12} color={tokens.accent} strokeWidth={2.8} />}
          <span>{isFixed ? 'CLEAR' : meta.brokenBadge}</span>
        </span>
      </div>

      {/* Recognizable Vertical Smartphone Screen (276 x 418) */}
      <div
        style={{
          width: 276,
          height: 418,
          borderRadius: 34,
          backgroundColor: '#0B0E14',
          border: `3.5px solid ${bezelColor}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Identical Vertical Video Frame Across All 3 Apps */}
        <Img
          src={staticFile(HERO_PHOTO_SRC)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.78)',
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 9,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 74,
            height: 15,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 22,
          }}
        />

        {/* SHARED #BEF264 SAFE-ZONE CENTER GUIDE (Identical Clear Intersection Across All 3 Phones!) */}
        {pGuide > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 74,
              left: 14,
              right: 60,
              bottom: 118,
              borderRadius: 16,
              border: `2.5px dashed ${tokens.accent}`,
              backgroundColor: isFixed ? 'rgba(190, 242, 100, 0.14)' : 'rgba(190, 242, 100, 0.07)',
              opacity: pGuide,
              transform: `scale(${(1.08 - 0.08 * pGuide).toFixed(4)})`,
              zIndex: 6,
              pointerEvents: 'none',
            }}
          >
            {[
              { top: -4.5, left: -4.5 },
              { top: -4.5, right: -4.5 },
              { bottom: -4.5, left: -4.5 },
              { bottom: -4.5, right: -4.5 },
            ].map((pos, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 8.5,
                  height: 8.5,
                  backgroundColor: tokens.accent,
                  ...pos,
                }}
              />
            ))}
          </div>
        )}

        {/* ==================== PHONE 1: TIKTOK ==================== */}
        {appId === 'tiktok' && (
          <>
            {/* Top TikTok Following | For You Bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 62,
                paddingTop: 28,
                boxSizing: 'border-box',
                background: 'linear-gradient(180deg, rgba(9,10,14,0.82) 0%, rgba(9,10,14,0.0) 100%)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 14,
                zIndex: 11,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.68)',
                }}
              >
                Following
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 13.5,
                  fontWeight: 850,
                  color: '#FFFFFF',
                  borderBottom: '2px solid #FFFFFF',
                  paddingBottom: 2,
                }}
              >
                For You
              </span>
            </div>

            {/* Creator's High-Contrast White Pill ("30% Off Today") — Right Side Covered by TikTok Icons When pFix=0 */}
            <div
              style={{
                position: 'absolute',
                top: tiktokCardTop,
                left: tiktokCardLeft,
                width: 176,
                height: 46,
                borderRadius: 13,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${isFixed ? tokens.accent : tokens.dangerAccent}`,
                boxShadow: '0 8px 20px rgba(0,0,0,0.38)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                whiteSpace: 'nowrap',
                zIndex: 9,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 19,
                  fontWeight: 880,
                  letterSpacing: '-0.025em',
                  color: '#090A0E',
                }}
              >
                30% Off Today
              </span>
            </div>

            {/* TALL RIGHT-SIDE TIKTOK BUTTON STACK (Obstruction #1) */}
            <div
              style={{
                position: 'absolute',
                right: 7,
                top: 80,
                width: 48,
                height: 244,
                borderRadius: 24,
                backgroundColor: isFixed
                  ? 'rgba(9, 10, 14, 0.56)'
                  : showDanger
                    ? 'rgba(190, 18, 60, 0.92)'
                    : 'rgba(136, 19, 55, 0.82)',
                border: isFixed
                  ? '1.5px solid rgba(255,255,255,0.18)'
                  : `2px solid ${showDanger ? '#FDA4AF' : 'rgba(253,164,175,0.55)'}`,
                transform: `scale(${(1 + (!isFixed ? actionPulse * 0.05 : 0)).toFixed(4)})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-evenly',
                padding: '8px 0',
                boxSizing: 'border-box',
                zIndex: 14,
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  backgroundColor: '#F8FAFC',
                  border: '2px solid #FFFFFF',
                  position: 'relative',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="#FFFFFF">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 10, fontWeight: 750, color: '#FFFFFF' }}>
                  48K
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <svg width={18} height={18} viewBox="0 0 24 24" fill="#FFFFFF">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                </svg>
                <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 10, fontWeight: 750, color: '#FFFFFF' }}>
                  612
                </span>
              </div>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </div>

            {/* Subtle Bottom TikTok Handle Strip */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 76,
                padding: '10px 14px 12px 14px',
                boxSizing: 'border-box',
                background: 'linear-gradient(0deg, rgba(9,10,14,0.88) 0%, rgba(9,10,14,0.0) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                gap: 3,
                zIndex: 11,
              }}
            >
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 800, color: '#FFFFFF' }}>
                @studiocraft
              </span>
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 11.5, color: 'rgba(255,255,255,0.75)' }}>
                Studio glass drop
              </span>
            </div>
          </>
        )}

        {/* ==================== PHONE 2: INSTAGRAM REELS ==================== */}
        {appId === 'reels' && (
          <>
            {/* Top Reels Header */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 58,
                padding: '26px 16px 0 16px',
                boxSizing: 'border-box',
                background: 'linear-gradient(180deg, rgba(9,10,14,0.80) 0%, rgba(9,10,14,0.0) 100%)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 11,
              }}
            >
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 15, fontWeight: 850, color: '#FFFFFF' }}>
                Reels
              </span>
              <ReelVectorIcon kind="reels" size={16} color="#FFFFFF" />
            </div>

            {/* Compact Reels Right Rail */}
            <div
              style={{
                position: 'absolute',
                right: 8,
                bottom: 120,
                width: 38,
                padding: '10px 0',
                borderRadius: 19,
                backgroundColor: 'rgba(9, 10, 14, 0.48)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                zIndex: 11,
              }}
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
                <circle cx="12" cy="12" r="9" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </div>

            {/* Creator's Crisp Bright White CTA Button ("Shop Now ->") — Top Half Visible, Bottom Half Physically Occluded Behind Frosted @studiocraft HUD Bar When pFix=0 */}
            <div
              style={{
                position: 'absolute',
                bottom: reelsCtaBottom,
                left: reelsCtaLeft,
                width: 172,
                height: 46,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${isFixed ? tokens.accent : tokens.dangerAccent}`,
                boxShadow: '0 10px 22px rgba(0,0,0,0.44)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                whiteSpace: 'nowrap',
                zIndex: 9,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 19,
                  fontWeight: 880,
                  letterSpacing: '-0.02em',
                  color: '#090A0E',
                }}
              >
                Shop Now
              </span>
              <ReelVectorIcon kind="arrow-right" size={17} color="#090A0E" strokeWidth={2.7} />
            </div>

            {/* SEMI-TRANSPARENT FROSTED / RED-HIGHLIGHTED REELS @studiocraft HUD BAR (Obstruction #2 — True Z-Depth Layering) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: isFixed ? 88 : 97 + Math.round(actionPulse * 5),
                padding: '10px 14px 11px 14px',
                boxSizing: 'border-box',
                background: isFixed
                  ? 'linear-gradient(0deg, rgba(9,10,14,0.88) 0%, rgba(9,10,14,0.24) 100%)'
                  : showDanger
                    ? 'linear-gradient(0deg, rgba(12,10,16,0.92) 0%, rgba(159,18,57,0.68) 58%, rgba(225,29,72,0.52) 100%)'
                    : 'linear-gradient(0deg, rgba(12,10,16,0.90) 0%, rgba(159,18,57,0.52) 100%)',
                backdropFilter: isFixed ? 'none' : 'blur(4px)',
                WebkitBackdropFilter: isFixed ? 'none' : 'blur(4px)',
                borderTop: isFixed
                  ? '1.5px solid rgba(255,255,255,0.18)'
                  : `2.5px solid ${showDanger ? '#FDA4AF' : '#F43F5E'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                gap: 3,
                zIndex: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #F59E0B, #EC4899)',
                  }}
                />
                <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13.5, fontWeight: 820, color: '#FFFFFF' }}>
                  @studiocraft
                </span>
              </div>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 11.5,
                  color: 'rgba(255,255,255,0.86)',
                  whiteSpace: 'nowrap',
                }}
              >
                Hand-poured carafe drop...
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 10.5,
                  color: 'rgba(255,255,255,0.68)',
                  whiteSpace: 'nowrap',
                }}
              >
                Original audio · studiocraft
              </span>
            </div>
          </>
        )}

        {/* ==================== PHONE 3: YOUTUBE SHORTS ==================== */}
        {appId === 'shorts' && (
          <>
            {/* Top Shorts Header */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 56,
                padding: '26px 15px 0 15px',
                boxSizing: 'border-box',
                background: 'linear-gradient(180deg, rgba(9,10,14,0.78) 0%, rgba(9,10,14,0.0) 100%)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 11,
              }}
            >
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 14.5, fontWeight: 850, color: '#FFFFFF' }}>
                Shorts
              </span>
              <ReelVectorIcon kind="shorts" size={16} color="#FFFFFF" />
            </div>

            {/* Right Shorts Action Rail */}
            <div
              style={{
                position: 'absolute',
                right: 8,
                bottom: 120,
                width: 38,
                padding: '10px 0',
                borderRadius: 19,
                backgroundColor: 'rgba(9, 10, 14, 0.48)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                zIndex: 11,
              }}
            >
              <svg width={17} height={17} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M2 20h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1H2v11zm19.83-7.12c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66-.23-.45-.52-.86-.88-1.22L14 2 7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.84C7 18.95 8.05 20 9.34 20h8.11c.7 0 1.36-.37 1.72-.97l2.66-6.15z" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </div>

            {/* Creator's High-Contrast White Subtitle Pill ("Ships in 24 Hours") — Shifted Right so "Ships in " Pops Cleanly
                While "24 Hours" Is Physically Occluded Behind the White [Subscribe] Button (Zero Baseline Overlap With @studiocraft!) */}
            <div
              style={{
                position: 'absolute',
                bottom: shortsSubBottom,
                left: shortsSubLeft,
                width: 178,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${isFixed ? tokens.accent : tokens.dangerAccent}`,
                boxShadow: '0 10px 22px rgba(0,0,0,0.42)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                whiteSpace: 'nowrap',
                zIndex: 9,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 18,
                  fontWeight: 880,
                  letterSpacing: '-0.025em',
                  color: '#090A0E',
                }}
              >
                Ships in 24 Hours
              </span>
            </div>

            {/* YOUTUBE SHORTS '@studiocraft [ Subscribe ]' FROSTED HUD BAR (Obstruction #3 — Anchored Flush to Bottom Bezel) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: isFixed ? 88 : Math.round(98 - actionPulse * 14),
                padding: '9px 11px 11px 12px',
                boxSizing: 'border-box',
                background: isFixed
                  ? 'linear-gradient(0deg, rgba(9,10,14,0.88) 0%, rgba(9,10,14,0.28) 100%)'
                  : showDanger
                    ? 'linear-gradient(0deg, rgba(12,10,16,0.93) 0%, rgba(159,18,57,0.70) 58%, rgba(225,29,72,0.54) 100%)'
                    : 'linear-gradient(0deg, rgba(12,10,16,0.90) 0%, rgba(159,18,57,0.56) 100%)',
                backdropFilter: isFixed ? 'none' : 'blur(3.5px)',
                WebkitBackdropFilter: isFixed ? 'none' : 'blur(3.5px)',
                borderTop: isFixed
                  ? '1.5px solid rgba(255,255,255,0.18)'
                  : `2.5px solid ${showDanger ? '#FDA4AF' : '#F43F5E'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                zIndex: 14,
              }}
            >
              {/* White [Subscribe] Pill Anchored Upper-Right of HUD Bar so it Slices Directly Across "24 Hours" */}
              <span
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 10,
                  height: 32,
                  padding: '0 14px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: isFixed ? '1.5px solid rgba(255,255,255,0.4)' : '2.5px solid #E11D48',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 13.5,
                  fontWeight: 880,
                  color: '#090A0E',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.52)',
                }}
              >
                Subscribe
              </span>

              {/* Left Handle & Caption Seated Below Subtitle Pill Baseline (Zero Baseline-on-Baseline Text Clash!) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 148 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 17, height: 17, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                  <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 820, color: '#FFFFFF' }}>
                    @studiocraft
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 11.5,
                    color: 'rgba(255,255,255,0.82)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Studio carafe #shorts
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * Central Shared Safe-Guide Junction Node + T-Junction Connector Wires (cx=456, cy=262).
 * Mounted inside the `'hub'` surface of SpatialWorldCamera so whenever the camera zooms onto an individual
 * phone (`tiktok`, `reels`, `shorts`), BOTH the hub card AND its connector wires/dots automatically receive
 * the inactive-layer `blur(5px)` and `0.34` opacity fade at `zIndex: 2` behind the active phone!
 */
const SharedGuideHubSurface: React.FC<{
  guideProgress: number;
  fixProgress: number;
  shortsCy: number;
  macroWireRetract: number;
}> = ({ guideProgress, fixProgress, shortsCy, macroWireRetract }) => {
  const tokens = REEL_STYLES[STYLE_ID];
  const locked = guideProgress > 0.35;
  const fixed = fixProgress > 0.6;

  // Local coordinates relative to hub wrapper (width 144, height 54; top-left is x = 456 - 72 = 384, y = 262 - 27 = 235)
  // During individual phone macro zooms, retract outer wire tips slightly & fade outer endpoint dots so zero dot pokes an active phone bezel.
  const leftTipX = -22 + macroWireRetract * 12; // stage x = 362 (overview) -> 374 (macro)
  const rightTipX = 166 - macroWireRetract * 12; // stage x = 550 (overview) -> 538 (macro)
  const bottomTipY = shortsCy - 232 - 235 - macroWireRetract * 12; // stage y = shorts top header pill
  const wireStrokeColor = locked ? tokens.accent : 'rgba(203, 213, 225, 0.45)';
  const outerDotOpacity = Math.max(0, 1 - macroWireRetract * 1.15);

  return (
    <div style={{ position: 'relative', width: 144, height: 54, overflow: 'visible' }}>
      {/* Depth-Aware T-Junction Wires (Inherits Hub Surface blur(5px) & opacity 0.34 During Individual Phone Zooms!) */}
      <svg
        width={144}
        height={54}
        viewBox="0 0 144 54"
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <line
          x1={leftTipX}
          y1={27}
          x2={0}
          y2={27}
          stroke={wireStrokeColor}
          strokeWidth={2.8}
          strokeDasharray={locked ? undefined : '6 6'}
        />
        <line
          x1={144}
          y1={27}
          x2={rightTipX}
          y2={27}
          stroke={wireStrokeColor}
          strokeWidth={2.8}
          strokeDasharray={locked ? undefined : '6 6'}
        />
        <line
          x1={72}
          y1={54}
          x2={72}
          y2={bottomTipY}
          stroke={wireStrokeColor}
          strokeWidth={2.8}
          strokeDasharray={locked ? undefined : '7 7'}
        />
        {outerDotOpacity > 0.02 && (
          <g opacity={outerDotOpacity}>
            <circle cx={leftTipX} cy={27} r={4.5} fill={wireStrokeColor} />
            <circle cx={rightTipX} cy={27} r={4.5} fill={wireStrokeColor} />
            <circle cx={72} cy={bottomTipY} r={4.5} fill={wireStrokeColor} />
          </g>
        )}
      </svg>

      {/* Central Hub Pill */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: 144,
          height: 54,
          borderRadius: 16,
          backgroundColor: locked ? '#141B14' : '#12151E',
          border: `2.5px solid ${locked ? tokens.accent : 'rgba(255,255,255,0.18)'}`,
          boxShadow: tokens.cardShadow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transform: `scale(${(0.96 + 0.08 * guideProgress - 0.04 * fixProgress).toFixed(4)})`,
        }}
      >
        <ReelVectorIcon
          kind={fixed ? 'check' : locked ? 'lock' : 'crop'}
          size={19}
          color={locked ? tokens.accent : tokens.mutedInk}
          strokeWidth={2.5}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.mono,
            fontSize: 15,
            fontWeight: 850,
            letterSpacing: '0.06em',
            color: locked ? tokens.accent : '#CBD5E1',
            whiteSpace: 'nowrap',
          }}
        >
          {locked ? '1 GUIDE' : '3 APPS'}
        </span>
      </div>
    </div>
  );
};

/**
 * Acts 1, 2 & 3 (frames 0..595 — 100% persistent across the entire Reel!):
 * Full-bleed 1080x1920 feathered 2D spatial camera canvas holding all 3 literal smartphones.
 * Scales smoothly into the upper-center stage (y: 478..1130, scale 0.72) in Act 3 so the resolved
 * green 3-phone world stays alive right above the docked safezonecrop.com input card.
 */
const PersistentMultiAppWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  // Subtle alive motion across all 3 surfaces so settled holds feel tactile and never freeze on 0.5s QA
  const driftAx = Math.cos(frame / 13) * 3.6;
  const driftAy = Math.sin(frame / 10) * 4.2;
  const driftBx = Math.sin(frame / 14) * 3.6;
  const driftBy = Math.cos(frame / 11) * 4.2;
  const driftCx = Math.cos((frame + 9) / 12) * 3.8;
  const driftCy = Math.sin((frame + 6) / 9.5) * 4.4;

  // Sequential 1-2-3 danger spot illumination during the opening hook (0..95)
  const tiktokDanger =
    frame >= HOOK_APPS_FRAME
      ? spring({ frame: frame - HOOK_APPS_FRAME, fps, config: { damping: 18, stiffness: 210 } })
      : 0.45;
  const reelsDanger =
    frame >= HOOK_THREE_FRAME
      ? spring({ frame: frame - HOOK_THREE_FRAME, fps, config: { damping: 18, stiffness: 210 } })
      : 0.2;
  const shortsDanger =
    frame >= HOOK_SPOTS_FRAME
      ? spring({ frame: frame - HOOK_SPOTS_FRAME, fps, config: { damping: 18, stiffness: 210 } })
      : 0.2;

  // Tactile per-app obstruction action pulses synced to Charlie's exact verbs
  const tiktokIconPulse = interpolate(
    frame,
    [TIKTOK_ICONS_FRAME - 2, TIKTOK_ICONS_FRAME + 6, TIKTOK_COVER_FRAME + 12],
    [0, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const reelsCaptionPulse = interpolate(
    frame,
    [REELS_BURIES_FRAME - 2, REELS_BURIES_FRAME + 8, REELS_BURIES_FRAME + 42],
    [0, 1, 0.35],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  // Shorts Subscribe bar breathes down 14px as camera arrives (248..272) then slams up over "24 Hours" on "drops" (274)!
  const shortsRecoilBeforeDrop =
    frame >= SHORTS_PAN_FRAME + 5 && frame < SHORTS_DROPS_FRAME - 1
      ? interpolate(frame, [SHORTS_PAN_FRAME + 5, SHORTS_PAN_FRAME + 15], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= SHORTS_DROPS_FRAME - 1
        ? 1 -
          Math.min(
            1,
            spring({
              frame: frame - (SHORTS_DROPS_FRAME - 1),
              fps,
              config: { damping: 14, stiffness: 290, mass: 0.48 },
            }),
          )
        : 0;

  // Shared #BEF264 Safe-Zone Guide locks across ALL 3 phones at GUIDE_LOCK_FRAME (368: "shared guide")
  const guideProgress =
    frame >= GUIDE_LOCK_FRAME
      ? spring({
          frame: frame - GUIDE_LOCK_FRAME,
          fps,
          config: { damping: 17, stiffness: 215, mass: 0.58 },
        })
      : 0;

  // All 3 creator pills glide into the clear center starting at SLIDES_FIX_FRAME (425), settling green by frame 442!
  const fixProgress =
    frame >= SLIDES_FIX_FRAME
      ? spring({
          frame: frame - SLIDES_FIX_FRAME,
          fps,
          config: { damping: 19, stiffness: 220, mass: 0.56 },
        })
      : 0;

  // Smoothly retract wire outer endpoints during individual phone macro shots (95..344)
  const macroEnter =
    frame >= TIKTOK_FOCUS_FRAME
      ? spring({ frame: frame - TIKTOK_FOCUS_FRAME, fps, config: { damping: 20, stiffness: 210 } })
      : 0;
  const macroExit =
    frame >= PULLBACK_ALL_FRAME
      ? spring({ frame: frame - PULLBACK_ALL_FRAME, fps, config: { damping: 20, stiffness: 210 } })
      : 0;
  const macroWireRetract = Math.max(0, Math.min(1, macroEnter - macroExit));

  // In Act 3 (frame 486..595), gently compact Shorts cy (730 -> 686) so the 3-phone triangle docks at y: 478..1130 above safezonecrop.com
  const act3DockProgress =
    frame >= ACT3_DOCK_FRAME
      ? spring({
          frame: frame - ACT3_DOCK_FRAME,
          fps,
          config: { damping: 21, stiffness: 165, mass: 0.68 },
        })
      : 0;
  const shortsCy = interpolate(act3DockProgress, [0, 1], [730, 686]);

  const isAllFixed = fixProgress > 0.62;
  const isGuideLocked = guideProgress > 0.45;

  // Hub is placed FIRST in surfaces[] so its wires always stack cleanly behind the 3 phone bezels when focusId='all',
  // and receive SpatialWorldCamera's automatic blur(5px) + 0.34 opacity fade whenever focusId is 'tiktok', 'reels', or 'shorts'.
  const surfaces: SpatialWorldSurface[] = [
    {
      id: 'hub',
      cx: 456,
      cy: 262,
      width: 144,
      content: (
        <div style={{ position: 'relative', width: 144, overflow: 'visible' }}>
          <SharedGuideHubSurface
            guideProgress={guideProgress}
            fixProgress={fixProgress}
            shortsCy={shortsCy}
            macroWireRetract={macroWireRetract}
          />
          <CurvedVectorCursor
            fromX={134}
            fromY={122}
            toX={72}
            toY={28}
            moveStartFrame={GUIDE_LOCK_FRAME - 14}
            moveDurationFrames={14}
            clickFrame={GUIDE_LOCK_FRAME}
            accentColor={tokens.accent}
            hideAfterFrame={SLIDES_FIX_FRAME - 4}
          />
        </div>
      ),
    },
    {
      id: 'tiktok',
      cx: 224,
      cy: 240,
      width: 276,
      content: (
        <div
          style={{
            position: 'relative',
            width: 276,
            transform: `translate(${driftAx.toFixed(2)}px, ${driftAy.toFixed(2)}px)`,
          }}
        >
          <MultiAppPhoneSurface
            appId="tiktok"
            dangerHighlight={tiktokDanger}
            guideProgress={guideProgress}
            fixProgress={fixProgress}
            actionPulse={tiktokIconPulse}
          />
          <CurvedVectorCursor
            fromX={138}
            fromY={316}
            toX={232}
            toY={232}
            moveStartFrame={TIKTOK_ICONS_FRAME - 9}
            moveDurationFrames={18}
            clickFrame={TIKTOK_COVER_FRAME}
            accentColor="#F43F5E"
            hideAfterFrame={REELS_PAN_FRAME - 3}
          />
        </div>
      ),
    },
    {
      id: 'reels',
      cx: 688,
      cy: 240,
      width: 276,
      content: (
        <div
          style={{
            position: 'relative',
            width: 276,
            transform: `translate(${driftBx.toFixed(2)}px, ${driftBy.toFixed(2)}px)`,
          }}
        >
          <MultiAppPhoneSurface
            appId="reels"
            dangerHighlight={reelsDanger}
            guideProgress={guideProgress}
            fixProgress={fixProgress}
            actionPulse={reelsCaptionPulse}
          />
          <CurvedVectorCursor
            fromX={208}
            fromY={256}
            toX={134}
            toY={370}
            moveStartFrame={REELS_BURIES_FRAME - 4}
            moveDurationFrames={17}
            clickFrame={REELS_BUTTON_FRAME + 1}
            accentColor="#F43F5E"
            hideAfterFrame={SHORTS_PAN_FRAME - 3}
          />
        </div>
      ),
    },
    {
      id: 'shorts',
      cx: 456,
      cy: shortsCy,
      width: 276,
      content: (
        <div
          style={{
            position: 'relative',
            width: 276,
            transform: `translate(${driftCx.toFixed(2)}px, ${driftCy.toFixed(2)}px)`,
          }}
        >
          <MultiAppPhoneSurface
            appId="shorts"
            dangerHighlight={shortsDanger}
            guideProgress={guideProgress}
            fixProgress={fixProgress}
            actionPulse={shortsRecoilBeforeDrop}
          />
          <CurvedVectorCursor
            fromX={112}
            fromY={262}
            toX={206}
            toY={346}
            moveStartFrame={SHORTS_DROPS_FRAME}
            moveDurationFrames={15}
            clickFrame={SHORTS_SUBSCRIBE_FRAME + 4}
            accentColor="#F43F5E"
            hideAfterFrame={PULLBACK_ALL_FRAME - 4}
          />
        </div>
      ),
    },
  ];

  const shots: SpatialCameraShot[] = [
    // Opening Hook (0..94): All 3 phones visible on dark carbon grid as 3 danger spots light up
    { startFrame: 0, focusId: 'all', scale: 0.9, offsetX: 0, offsetY: -28 },
    // Tour 1 (95..157): Push in onto TikTok phone (tall right-side button stack slicing bright white "30% Off Tod")
    { startFrame: TIKTOK_FOCUS_FRAME, focusId: 'tiktok', scale: 1.52, offsetX: -14, offsetY: -12 },
    // Tour 2 (158..242): Smooth horizontal pan to Instagram Reels phone (frosted @studiocraft bar occluding white "Shop Now ->")
    { startFrame: REELS_PAN_FRAME, focusId: 'reels', scale: 1.52, offsetX: 14, offsetY: -12 },
    // Tour 3 (243..344): Smooth diagonal pan to YouTube Shorts phone (white [Subscribe] colliding over white "Ships in 24 Hours")
    { startFrame: SHORTS_PAN_FRAME, focusId: 'shorts', scale: 1.52, offsetX: 0, offsetY: 16 },
    // Payoff Climax (345..485): Pull back to focusId='all' — guide locks (368), pills slide (425->442), holds green 44f (442..486)!
    { startFrame: PULLBACK_ALL_FRAME, focusId: 'all', scale: 0.9, offsetX: 0, offsetY: -28 },
    // Act 3 Persistent Dock (486..595): Scale/pan live green 3-phone cluster cleanly into upper-center stage (y: 478..1130, scale 0.72)!
    { startFrame: ACT3_DOCK_FRAME, focusId: 'all', scale: 0.72, offsetX: 0, offsetY: -190 },
  ];

  // Overview Verdict Pill appears below Shorts during overview beats (0..94 and 349..486), handing off cleanly to the docked URL card at 486
  const overviewFadeOutMacro =
    frame >= TIKTOK_FOCUS_FRAME
      ? spring({ frame: frame - TIKTOK_FOCUS_FRAME, fps, config: { damping: 20, stiffness: 220 } })
      : 0;
  const overviewFadeInClimax =
    frame >= PULLBACK_ALL_FRAME + 4
      ? spring({ frame: frame - (PULLBACK_ALL_FRAME + 4), fps, config: { damping: 19, stiffness: 200 } })
      : 0;
  const overviewFadeOutAct3 =
    frame >= ACT3_DOCK_FRAME
      ? spring({ frame: frame - ACT3_DOCK_FRAME, fps, config: { damping: 20, stiffness: 230 } })
      : 0;
  const overviewPillOpacity = Math.max(
    0,
    Math.min(1, 1 - overviewFadeOutMacro + overviewFadeInClimax - overviewFadeOutAct3),
  );

  const verdictColor = isAllFixed || isGuideLocked ? tokens.accent : tokens.dangerAccent;
  const verdictIcon: VectorIconKind = isAllFixed ? 'check' : isGuideLocked ? 'crop' : 'alert';
  const verdictText = isAllFixed
    ? 'All 3 Apps · Clear Center'
    : isGuideLocked
      ? 'Shared Safe Guide Locked'
      : '3 Apps · 3 Different Spots Covered';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: 1080,
        height: 1920,
        pointerEvents: 'none',
        maskImage: STAGE_VERTICAL_FEATHER_MASK,
        WebkitMaskImage: STAGE_VERTICAL_FEATHER_MASK,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        zIndex: 12,
      }}
    >
      <SpatialWorldCamera surfaces={surfaces} shots={shots} wires={[]} styleId={STYLE_ID} />

      {/* Self-Explanatory Overview Verdict Pill Below All 3 Phones (y = 1432..1490 during Act 1 & Act 2 Climax) */}
      {overviewPillOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 1432,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: overviewPillOpacity,
            transform: `translateY(${((1 - overviewPillOpacity) * 18).toFixed(1)}px)`,
            zIndex: 40,
          }}
        >
          <div
            style={{
              height: 58,
              padding: '0 28px',
              borderRadius: 999,
              backgroundColor: '#12151E',
              border: `2.5px solid ${verdictColor}`,
              boxShadow: tokens.cardShadow,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              whiteSpace: 'nowrap',
            }}
          >
            <ReelVectorIcon kind={verdictIcon} size={24} color={verdictColor} strokeWidth={2.5} />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 27,
                fontWeight: 820,
                letterSpacing: '-0.02em',
                color: isAllFixed || isGuideLocked ? tokens.ink : '#FDA4AF',
              }}
            >
              {verdictText}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Act 3 Docked URL Payoff Card (frames 486..595):
 * Docks directly beneath the live, unblurred green 3-phone spatial world at y = 1172..1402
 * with zero duplicate stacked rows of TikTok / Reels / Shorts badges.
 */
const DockedPayoffPromptCard: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 185, mass: 0.62 },
  });

  const driftX = Math.cos(localFrame / 13) * 3.4;
  const driftY = Math.sin(localFrame / 10) * 4.0;
  const riseY = (1 - enter) * 86;

  return (
    <div
      style={{
        position: 'absolute',
        top: 1172,
        left: 84,
        width: 912,
        opacity: Math.min(1, enter * 1.18),
        transform: `translate(${driftX.toFixed(2)}px, ${(riseY + driftY).toFixed(2)}px)`,
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <CleanPromptEndCard
        domain="safezonecrop.com"
        tagline="Preview all 3 safe zones before you post."
        leadingIcon="crop"
        styleId={STYLE_ID}
        enterFrame={4}
        chips={[]}
      />

      <CurvedVectorCursor
        fromX={748}
        fromY={238}
        toX={594}
        toY={90}
        moveStartFrame={18}
        moveDurationFrames={18}
        clickFrame={37}
        accentColor={tokens.accent}
      />
    </div>
  );
};

export const RFV404Tech: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapterIndex =
    frame < PULLBACK_ALL_FRAME ? 0 : frame < ACT3_VO_START_FRAME ? 1 : 2;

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

        <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapterIndex} styleId={STYLE_ID} />

        <EditorialCaptions
          clips={CAPTION_CLIPS}
          styleId={STYLE_ID}
          maxWordsPerPhrase={4}
          hasChapterPill={true}
        />

        {/* Persistent 3-Phone Spatial World Stays Alive Across All 3 Acts (Frames 0..595) */}
        <PersistentMultiAppWorld />

        {/* Act 3 URL Payoff Card Docks Beneath the Resolved Green 3-Phone Cluster */}
        <Sequence
          from={ACT3_DOCK_FRAME}
          durationInFrames={Math.max(1, manifest.totalFrames - ACT3_DOCK_FRAME)}
          name="Act3-DockedSafeZoneCropPrompt"
        >
          <DockedPayoffPromptCard />
        </Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/**
 * Compact 3-App Cover Phone Column for RFV404TechCover (272 x 486 total height).
 * Highlights each app's unique crimson UI danger zone with realistic creator micro-copy while a unified
 * #BEF264 Shared Safe-Zone Guide keeps every post's text centered & clear inside 3:4 & 1:1 grid crops.
 */
const CoverAppPhoneCard: React.FC<{
  appId: MultiAppId;
  centerLabel: string;
}> = ({ appId, centerLabel }) => {
  const tokens = REEL_STYLES[STYLE_ID];
  const meta = APP_META[appId];

  return (
    <div style={{ width: 272, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          width: '100%',
          height: 40,
          borderRadius: 999,
          backgroundColor: '#12151E',
          border: `2px solid ${tokens.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <ReelVectorIcon kind={meta.icon} size={19} color={tokens.accent} strokeWidth={2.4} />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 21,
            fontWeight: 840,
            color: '#F8FAFC',
            letterSpacing: '-0.02em',
          }}
        >
          {meta.label}
        </span>
      </div>

      <div
        style={{
          width: 272,
          height: 436,
          borderRadius: 34,
          backgroundColor: '#0B0E14',
          border: `3.5px solid ${tokens.accent}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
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
            filter: 'brightness(0.78)',
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 9,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 72,
            height: 15,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 20,
          }}
        />

        {/* Shared #BEF264 Safe-Zone Center Guide Box */}
        <div
          style={{
            position: 'absolute',
            top: 74,
            left: 14,
            right: 58,
            bottom: 118,
            borderRadius: 16,
            border: `3px dashed ${tokens.accent}`,
            backgroundColor: 'rgba(190, 242, 100, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 8,
          }}
        >
          {[
            { top: -5, left: -5 },
            { top: -5, right: -5 },
            { bottom: -5, left: -5 },
            { bottom: -5, right: -5 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                width: 9,
                height: 9,
                backgroundColor: tokens.accent,
                ...pos,
              }}
            />
          ))}

          <div
            style={{
              padding: '9px 14px',
              borderRadius: 12,
              backgroundColor: '#FFFFFF',
              border: `2.5px solid ${tokens.accent}`,
              fontFamily: REEL_FONTS.sans,
              fontSize: 19,
              fontWeight: 880,
              letterSpacing: '-0.025em',
              color: '#090A0E',
              whiteSpace: 'nowrap',
            }}
          >
            {centerLabel}
          </div>
        </div>

        {/* Distinct Crimson Danger Zone Per App With Realistic Creator Micro-Copy */}
        {appId === 'tiktok' && (
          <>
            <div
              style={{
                position: 'absolute',
                right: 7,
                top: 80,
                width: 44,
                height: 238,
                borderRadius: 22,
                backgroundColor: 'rgba(190, 18, 60, 0.90)',
                border: '2px solid #FDA4AF',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-evenly',
                zIndex: 12,
              }}
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 70,
                padding: '8px 14px 11px 14px',
                boxSizing: 'border-box',
                background: 'linear-gradient(0deg, rgba(9,10,14,0.88) 0%, rgba(9,10,14,0.0) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                gap: 2,
                zIndex: 11,
              }}
            >
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 820, color: '#FFFFFF' }}>
                @studiocraft
              </span>
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 11.5, color: 'rgba(255,255,255,0.78)' }}>
                Studio glass drop
              </span>
            </div>
          </>
        )}

        {appId === 'reels' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 104,
              padding: '10px 14px 12px 14px',
              boxSizing: 'border-box',
              background: 'linear-gradient(0deg, rgba(159,18,57,0.92) 0%, rgba(190,18,60,0.68) 100%)',
              borderTop: '2.5px solid #FDA4AF',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              gap: 3,
              zIndex: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #F59E0B, #EC4899)',
                }}
              />
              <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13.5, fontWeight: 850, color: '#FFFFFF' }}>
                @studiocraft
              </span>
            </div>
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 11.5,
                color: 'rgba(255,255,255,0.90)',
                whiteSpace: 'nowrap',
              }}
            >
              Hand-poured carafe drop...
            </span>
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 10,
                color: 'rgba(255,255,255,0.72)',
                whiteSpace: 'nowrap',
              }}
            >
              Original audio · studiocraft
            </span>
          </div>
        )}

        {appId === 'shorts' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 104,
              padding: '10px 11px 12px 12px',
              boxSizing: 'border-box',
              background: 'linear-gradient(0deg, rgba(159,18,57,0.92) 0%, rgba(190,18,60,0.70) 100%)',
              borderTop: '2.5px solid #FDA4AF',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              zIndex: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 15, height: 15, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12.5, fontWeight: 840, color: '#FFFFFF' }}>
                  @studiocraft
                </span>
              </div>
              <span
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 12.5,
                  fontWeight: 880,
                  color: '#090A0E',
                }}
              >
                Subscribe
              </span>
            </div>
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 11.5,
                color: 'rgba(255,255,255,0.88)',
                whiteSpace: 'nowrap',
              }}
            >
              Studio carafe #shorts
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Tight, vertically centered editorial Cover lockup (y ≈ 586..1333px, gap = 62px):
 * Sits comfortably inside BOTH 1:1 (y = 420..1500) and 3:4 (y = 240..1680) profile-grid crops
 * with zero 350px center void and zero placeholder text.
 */
export const RFV404TechCover: React.FC = () => {
  const tokens = REEL_STYLES[STYLE_ID];

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift={false}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '0 84px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 62,
            textAlign: 'center',
          }}
        >
          {/* Editorial Kicker + Headline Group */}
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
                lineHeight: 1.08,
                letterSpacing: '-0.035em',
                color: tokens.ink,
              }}
            >
              <span style={{ color: tokens.accent }}>Clear</span>
              <span> on All 3 Apps</span>
            </div>
          </div>

          {/* 3-Phone Safe-Zone Trio + Bottom Proof Pill */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap: 22 }}>
              <CoverAppPhoneCard appId="tiktok" centerLabel="30% Off" />
              <CoverAppPhoneCard appId="reels" centerLabel="Shop Now" />
              <CoverAppPhoneCard appId="shorts" centerLabel="Ships Fast" />
            </div>

            <div
              style={{
                height: 54,
                padding: '0 28px',
                borderRadius: 999,
                backgroundColor: '#12151E',
                border: `2.5px solid ${tokens.accent}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <ReelVectorIcon kind="check" size={22} color={tokens.accent} strokeWidth={2.6} />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 25,
                  fontWeight: 820,
                  color: tokens.ink,
                  letterSpacing: '-0.02em',
                }}
              >
                1 Shared Safe Guide · Zero Cutoffs
              </span>
            </div>
          </div>
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
