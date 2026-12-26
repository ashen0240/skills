import React from 'react';
import { Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './v4-02-blueprint-adcompare-audio-manifest.json';
import {
  ClipManifestEntry,
  CurvedVectorCursor,
  EditorialCaptions,
  GridCoverFrame,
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
  VectorIconKind,
  WordTimestamp,
} from '../../shared';

const BASE_STYLE: ReelStyleId = 'blueprint';
const PAYOFF_STYLE: ReelStyleId = 'blueprint-light-sheet';
const HERO_PHOTO_SRC = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg';

const manifest = manifestData as unknown as ReelAudioManifest;

function stripToken(word: string): string {
  return word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Resolves exact spoken word startFrame directly from the single-take audio manifest
 * so every visual state mutation fires within +-1 frame of speech.
 */
function findWordFrame(clipIndex: number, token: string, fallbackFrame: number): number {
  const clip = manifest.clips[clipIndex];
  if (!clip) return fallbackFrame;
  const target = token.toLowerCase();
  const found = clip.words.find((w) => stripToken(w.word) === target);
  return found ? found.startFrame : fallbackFrame;
}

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

    if (count > 0 && (estPx + wordPx > 740 || count >= 4) && remaining >= 2) {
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
 * Splits multi-clause manifest clips into balanced 2-4 word single-line editorial phrases
 * so EditorialCaptions stays layout-locked from frame 0 of each phrase with zero orphan wraps.
 */
function buildBalancedCaptionClips(clips: ClipManifestEntry[]): ClipManifestEntry[] {
  const sliceMap: Record<number, Array<[number, number]>> = {
    0: [
      [0, 4], // "We actually ran our"
      [4, 8], // "paid Reels ad twice,"
      [8, 11], // "and one change"
      [11, 13], // "doubled clicks."
    ],
    1: [
      [0, 3], // "On Ad A,"
      [3, 7], // "the bottom caption bar"
      [7, 11], // "plus like and share"
      [11, 15], // "icons cover Shop Now."
    ],
    2: [
      [0, 4], // "So viewers can't even"
      [4, 7], // "tap that button."
    ],
    3: [
      [0, 3], // "On Ad B,"
      [3, 7], // "our button and headline"
      [7, 11], // "glide above that bar"
      [11, 15], // "into the clear center."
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

// Frame-exact spoken word landmarks resolved directly from manifest
const TWICE_HOOK_FRAME = findWordFrame(0, 'twice', 64);
const CHANGE_HOOK_FRAME = findWordFrame(0, 'change', 99);
const DOUBLED_HOOK_FRAME = findWordFrame(0, 'doubled', 111);

const ADA_FOCUS_FRAME = manifest.clips[1]?.startFrame ?? 161;
const BOTTOM_BAR_FRAME = findWordFrame(1, 'bottom', 195);
const LIKE_ICON_FRAME = findWordFrame(1, 'like', 237);
const COVER_SHOP_FRAME = findWordFrame(1, 'cover', 276);

const TAP_BLOCKED_FRAME = findWordFrame(2, 'tap', 366);

const ADB_COMPARE_FRAME = manifest.clips[3]?.startFrame ?? 417;
// Trigger Ad B's physical upward safe-zone glide on "button" (~frame 453) so 410 -> 862 settles by ~frame 500 (>=75f calm hold!)
const ADB_GLIDE_START_FRAME = findWordFrame(3, 'button', 453);
const CLEAR_CENTER_FRAME = findWordFrame(3, 'clear', 528);

// Morph persistent Ad B phone onto REV B light-blueprint spec sheet right at Clip 5 ("Open safezonecrop.com", frame 576)
const OPEN_CTA_WORD_FRAME = manifest.clips[4]?.startFrame ?? 576;
const ACT3_LIGHT_FLIP_FRAME = OPEN_CTA_WORD_FRAME; // 576
const COM_END_FRAME =
  manifest.clips[4]?.words[manifest.clips[4].words.length - 1]?.endFrame ?? 636; // 636

/**
 * Max 5 ultra-soft studio foley accents (volume 0.11-0.12) placed strictly on major visual transitions
 * so Roger's continuous 1.0x studio voiceover flows effortlessly.
 */
const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: DOUBLED_HOOK_FRAME, sfx: 'tick', volume: 0.11 },
  { frame: ADA_FOCUS_FRAME, sfx: 'whoosh', volume: 0.12 },
  { frame: TAP_BLOCKED_FRAME, sfx: 'click', volume: 0.12 },
  { frame: ADB_GLIDE_START_FRAME, sfx: 'pop', volume: 0.12 },
  { frame: ACT3_LIGHT_FLIP_FRAME, sfx: 'shutter', volume: 0.12 },
];

interface PaidAdScreenViewportProps {
  variant: 'A' | 'B';
  width: number;
  height: number;
  /** 0 = headline & Shop Now trapped behind @brand bar and Like/Share rail; 1 = glided into Clear Center */
  fixProgress: number;
  /** 1 = Act 1 REEL B '[ ? · 1 CHANGE ]' blueprint mystery-slot mask hiding unrevealed CTA placement (frames 0..416) */
  mysteryMaskOpacity?: number;
  /** Pulse intensity on '[ ? · 1 CHANGE ]' badge when narrator says "one change doubled clicks" */
  mysteryHighlightPulse?: number;
  /** Crimson highlight intensity on bottom @brand caption bar */
  bottomDangerIntensity: number;
  /** Crimson highlight intensity on right-side Like/Comment/Share rail */
  railDangerIntensity: number;
  /** Crimson highlight on trapped Shop Now button */
  buttonCollisionPulse: number;
  /** Failed tap shake & '[× Button Blocked]' badge on Ad A */
  blockedTapProgress: number;
  /** CAD selection handles around Ad B's button & headline right before glide */
  selectionLockOpacity: number;
  /** Tactile click verification pulse on Ad B's unobstructed Shop Now button */
  verifiedTapPulse: number;
  /** Bezel stroke color override (e.g. #2563EB on REV B light blueprint sheet) */
  bezelBorderColor: string;
  /** Global video frame so live video Ken Burns motion stays 100% continuous across Acts 1-3 */
  globalFrame: number;
}

/**
 * Shared Literal 9:16 iPhone Paid Reels Video Ad Screen (`PaidAdScreenViewport`).
 * Preserves 1:1 visual object identity across Acts 1, 2, and the Act 3 REV B Spec Sheet:
 * - Plays synchronized 2x ceramic carafe footage (`atelier-carafe-35mm.jpg`).
 * - Act 1 Ad B (`mysteryMaskOpacity = 1`): follows `RF-Library-made-twice-navy`'s `[ ? ]` mystery-slot pattern
 *   with a crisp `#38BDF8` blueprint `[ ? · 1 CHANGE ]` safe-zone wireframe instead of cloning broken Ad A.
 * - Ad A (`blockedTapProgress > 0`): mounts `[× Button Blocked]` cleanly at `bottom: 210px` (+50px above
 *   `'Summer Drop · 30% Off'` in the open ceramic photo area with 28px clearance + left-gutter CAD leader line
 *   to `'Shop Now →'`, guaranteeing zero mid-character text slicing).
 */
const PaidAdScreenViewport: React.FC<PaidAdScreenViewportProps> = ({
  variant,
  width,
  height,
  fixProgress,
  mysteryMaskOpacity = 0,
  mysteryHighlightPulse = 0,
  bottomDangerIntensity,
  railDangerIntensity,
  buttonCollisionPulse,
  blockedTapProgress,
  selectionLockOpacity,
  verifiedTapPulse,
  bezelBorderColor,
  globalFrame,
}) => {
  const tokens = REEL_STYLES[BASE_STYLE];
  const scaleRatio = height / 644;

  const p = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isFixed = p >= 0.58;
  const isMysteryActive = mysteryMaskOpacity > 0.45;
  const contentRevealOpacity = Math.max(0, Math.min(1, 1 - mysteryMaskOpacity * 1.15));

  // Synchronized live video motion across Ad A, Ad B, and Act 3 hero phone
  const videoKenBurnsScale = 1.07 + 0.035 * Math.sin(globalFrame / 44);
  const videoPanX = Math.cos(globalFrame / 36) * 6.5;
  const videoPanY = Math.sin(globalFrame / 32) * 4.5;
  const videoScrubPct = 16 + ((globalFrame * 0.44) % 76);

  // Physical upward & leftward glide coordinates scaled proportionally to viewport height
  // At p=0 (644px height):
  //   - Bottom @brand bar: bottom 0..146
  //   - Shop Now CTA: bottom 74..124 (trapped inside upper veil of @brand bar & Share icon)
  //   - Summer Drop · 30% Off: bottom 138..182 (crowded by Comment icon, 14px clear above Shop Now)
  //   - [× Button Blocked] callout: bottom 210..254 (28px cleanly ABOVE Summer Drop in open ceramic photo!)
  // At p=1 (644px height):
  //   - Summer Drop · 30% Off: bottom 474 (top ~126 inside Clear Center)
  //   - Shop Now CTA: bottom 194 (48px cleanly above @brand bar & 20px left of Share rail!)
  const headlineBottom = interpolate(p, [0, 1], [138, 474]) * scaleRatio;
  const headlineRight = interpolate(p, [0, 1], [16, 78]) * scaleRatio;
  const headlineLeft = 30 * scaleRatio;
  const headlineHeight = 44 * scaleRatio;

  const ctaBottom = interpolate(p, [0, 1], [74, 194]) * scaleRatio;
  const ctaRight = interpolate(p, [0, 1], [14, 78]) * scaleRatio;
  const ctaLeft = interpolate(p, [0, 1], [44, 24]) * scaleRatio;
  const ctaHeight = 50 * scaleRatio;

  const bottomBarHeight = 146 * scaleRatio;
  const safeBoxOpacity = Math.min(1, p * 1.25);

  // Deterministic rejected-tap shake on Ad A when viewer tries to tap buried Shop Now button
  const tapElapsed = variant === 'A' && globalFrame >= TAP_BLOCKED_FRAME ? globalFrame - TAP_BLOCKED_FRAME : -1;
  const rejectedShakeX =
    tapElapsed >= 0 && tapElapsed <= 12
      ? Math.sin(tapElapsed * 2.2) * 7 * (1 - tapElapsed / 12)
      : 0;

  const ctaTapScale = 1 + 0.06 * verifiedTapPulse;
  const showNeutralChrome = isFixed || isMysteryActive;

  // Left-gutter CAD leader coordinates connecting [× Button Blocked] directly to 'Shop Now →' without crossing text
  const blockedPillBottom = 210 * scaleRatio;
  const blockedPillHeight = 44 * scaleRatio;
  const leaderStartY = height - (blockedPillBottom + blockedPillHeight * 0.5);
  const leaderEndY = height - (ctaBottom + ctaHeight * 0.5);
  const leaderGutterX = 14 * scaleRatio;
  const leaderPillLeftX = 32 * scaleRatio;
  const leaderCtaLeftX = 41 * scaleRatio;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: Math.round(42 * scaleRatio),
        backgroundColor: '#07152E',
        border: `3.5px solid ${bezelBorderColor}`,
        boxShadow: tokens.cardShadow,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Synchronized 2x Studio Product Video Footage */}
      <Img
        src={staticFile(HERO_PHOTO_SRC)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'brightness(0.84) contrast(1.04)',
          transform: `translate(${videoPanX.toFixed(2)}px, ${videoPanY.toFixed(2)}px) scale(${videoKenBurnsScale.toFixed(4)})`,
        }}
      />

      {/* Dynamic Island */}
      <div
        style={{
          position: 'absolute',
          top: Math.round(11 * scaleRatio),
          left: '50%',
          transform: 'translateX(-50%)',
          width: Math.round(96 * scaleRatio),
          height: Math.round(20 * scaleRatio),
          borderRadius: 999,
          backgroundColor: '#020617',
          zIndex: 22,
        }}
      />

      {/* Recognizable Instagram Reels Top Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: Math.round(78 * scaleRatio),
          padding: `${Math.round(35 * scaleRatio)}px ${Math.round(20 * scaleRatio)}px 0 ${Math.round(20 * scaleRatio)}px`,
          boxSizing: 'border-box',
          background: 'linear-gradient(180deg, rgba(6, 16, 34, 0.82) 0%, rgba(6, 16, 34, 0.0) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: Math.round(20 * scaleRatio),
              fontWeight: 850,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            Reels
          </span>
          <svg
            width={Math.round(15 * scaleRatio)}
            height={Math.round(15 * scaleRatio)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.6}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <svg
          width={Math.round(21 * scaleRatio)}
          height={Math.round(21 * scaleRatio)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2.2}
        >
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </div>

      {/* Act 1 REEL B Mystery Wireframe Slot (`[ ? · 1 CHANGE ]`, frames 0..416 matching made-twice-navy) */}
      {mysteryMaskOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: Math.round(96 * scaleRatio),
            left: Math.round(18 * scaleRatio),
            right: Math.round(72 * scaleRatio),
            bottom: Math.round(156 * scaleRatio),
            borderRadius: Math.round(20 * scaleRatio),
            border: '3px dashed #38BDF8',
            backgroundColor: 'rgba(8, 30, 63, 0.74)',
            backdropFilter: 'blur(3px)',
            opacity: mysteryMaskOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(14 * scaleRatio),
            zIndex: 16,
            pointerEvents: 'none',
          }}
        >
          {/* 4 Solid Blueprint CAD Vertex Handles */}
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
                width: 10,
                height: 10,
                backgroundColor: '#38BDF8',
                ...pos,
              }}
            />
          ))}

          {/* Blueprint `[ ? ]` Curiosity Emblem */}
          <div
            style={{
              width: Math.round(78 * scaleRatio),
              height: Math.round(78 * scaleRatio),
              borderRadius: '50%',
              backgroundColor: '#0C2852',
              border: '3px solid #38BDF8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: REEL_FONTS.mono,
              fontSize: Math.round(46 * scaleRatio),
              fontWeight: 900,
              color: '#38BDF8',
              transform: `scale(${(1 + 0.09 * mysteryHighlightPulse).toFixed(3)})`,
              boxShadow: '0 10px 24px rgba(2, 10, 24, 0.45)',
            }}
          >
            ?
          </div>

          <div
            style={{
              padding: `${Math.round(7 * scaleRatio)}px ${Math.round(18 * scaleRatio)}px`,
              borderRadius: 999,
              backgroundColor: mysteryHighlightPulse > 0.35 ? '#38BDF8' : 'rgba(12, 40, 82, 0.94)',
              border: '2px solid #38BDF8',
              fontFamily: REEL_FONTS.mono,
              fontSize: Math.round(19 * scaleRatio),
              fontWeight: 850,
              letterSpacing: '0.04em',
              color: mysteryHighlightPulse > 0.35 ? '#06152D' : '#BAE6FD',
              whiteSpace: 'nowrap',
              transform: `scale(${(1 + 0.06 * mysteryHighlightPulse).toFixed(3)})`,
            }}
          >
            ? · 1 CHANGE
          </div>
        </div>
      )}

      {/* Sky-Cyan Blueprint Clear-Center Safe Zone Guide Box (Ad B healed state) */}
      {safeBoxOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: Math.round(96 * scaleRatio),
            left: Math.round(18 * scaleRatio),
            right: Math.round(72 * scaleRatio),
            bottom: Math.round(162 * scaleRatio),
            borderRadius: Math.round(20 * scaleRatio),
            border: '3px dashed #38BDF8',
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            opacity: safeBoxOpacity * contentRevealOpacity,
            zIndex: 6,
            pointerEvents: 'none',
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
                width: 10,
                height: 10,
                backgroundColor: '#38BDF8',
                ...pos,
              }}
            />
          ))}
        </div>
      )}

      {/* Ad Video Headline Card ("Summer Drop · 30% Off") */}
      {contentRevealOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            bottom: headlineBottom,
            left: headlineLeft,
            right: headlineRight,
            height: headlineHeight,
            padding: `0 ${Math.round(12 * scaleRatio)}px`,
            boxSizing: 'border-box',
            borderRadius: Math.round(14 * scaleRatio),
            backgroundColor: isFixed ? '#FFFFFF' : '#FFE4E6',
            border: `2.5px solid ${isFixed ? '#2563EB' : '#E11D48'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
            opacity: contentRevealOpacity,
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: Math.round(19 * scaleRatio),
              fontWeight: 850,
              color: isFixed ? '#0A2246' : '#881337',
              letterSpacing: '-0.02em',
            }}
          >
            Summer Drop · 30% Off
          </span>

          {selectionLockOpacity > 0.05 && (
            <span
              style={{
                position: 'absolute',
                inset: -5,
                border: '2px solid #38BDF8',
                borderRadius: Math.round(17 * scaleRatio),
                opacity: selectionLockOpacity,
                pointerEvents: 'none',
              }}
            />
          )}
        </div>
      )}

      {/* Ad Video Primary CTA Button ("[ Shop Now → ]") */}
      {contentRevealOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            bottom: ctaBottom,
            left: ctaLeft,
            right: ctaRight,
            height: ctaHeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateX(${rejectedShakeX.toFixed(1)}px) scale(${ctaTapScale.toFixed(4)})`,
            opacity: contentRevealOpacity,
            zIndex: 7,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
              backgroundColor: isFixed ? '#2563EB' : '#E11D48',
              border: `3px solid ${buttonCollisionPulse > 0.2 && !isFixed ? '#FECDD3' : '#FFFFFF'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: isFixed ? '0 10px 24px rgba(37, 99, 235, 0.38)' : 'none',
              position: 'relative',
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: Math.round(21.5 * scaleRatio),
                fontWeight: 850,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              Shop Now →
            </span>

            {selectionLockOpacity > 0.05 && (
              <span
                style={{
                  position: 'absolute',
                  inset: -6,
                  border: '2.5px dashed #38BDF8',
                  borderRadius: 999,
                  opacity: selectionLockOpacity,
                  pointerEvents: 'none',
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Right-Side Like / Comment / Share App Icons */}
      <div
        style={{
          position: 'absolute',
          right: Math.round(10 * scaleRatio),
          bottom: Math.round(82 * scaleRatio),
          width: Math.round(54 * scaleRatio),
          padding: `${Math.round(12 * scaleRatio)}px 0`,
          borderRadius: Math.round(28 * scaleRatio),
          backgroundColor: showNeutralChrome
            ? 'rgba(8, 22, 46, 0.54)'
            : `rgba(190, 24, 93, ${(0.52 + 0.36 * railDangerIntensity).toFixed(2)})`,
          border: showNeutralChrome
            ? '1.5px solid rgba(255, 255, 255, 0.22)'
            : `2.5px solid ${railDangerIntensity > 0.25 ? '#FECDD3' : '#FDA4AF'}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: Math.round(15 * scaleRatio),
          zIndex: 14,
        }}
      >
        {/* Heart */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg width={Math.round(24 * scaleRatio)} height={Math.round(24 * scaleRatio)} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: Math.round(12 * scaleRatio), fontWeight: 700, color: '#FFFFFF' }}>
            18K
          </span>
        </div>
        {/* Comment */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg width={Math.round(22 * scaleRatio)} height={Math.round(22 * scaleRatio)} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: Math.round(12 * scaleRatio), fontWeight: 700, color: '#FFFFFF' }}>
            312
          </span>
        </div>
        {/* Share */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg
            width={Math.round(22 * scaleRatio)}
            height={Math.round(22 * scaleRatio)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.4}
          >
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: Math.round(12 * scaleRatio), fontWeight: 700, color: '#FFFFFF' }}>
            Share
          </span>
        </div>
      </div>

      {/* Bottom @brand + Sponsored Caption Bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: bottomBarHeight,
          padding: `${Math.round(12 * scaleRatio)}px ${Math.round(18 * scaleRatio)}px ${Math.round(14 * scaleRatio)}px ${Math.round(18 * scaleRatio)}px`,
          boxSizing: 'border-box',
          background: showNeutralChrome
            ? 'linear-gradient(0deg, rgba(6, 16, 34, 0.90) 0%, rgba(6, 16, 34, 0.34) 100%)'
            : `linear-gradient(0deg, rgba(12, 20, 38, 0.96) 0%, rgba(12, 20, 38, 0.88) 42%, rgba(225, 29, 72, ${(0.44 + 0.28 * bottomDangerIntensity).toFixed(2)}) 100%)`,
          borderTop: showNeutralChrome
            ? '1.5px solid rgba(255, 255, 255, 0.22)'
            : `2.5px solid ${bottomDangerIntensity > 0.25 ? '#FECDD3' : '#FB7185'}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: Math.round(5 * scaleRatio),
          zIndex: 15,
        }}
      >
        {!showNeutralChrome && (
          <svg
            width="100%"
            height={Math.round(74 * scaleRatio)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              opacity: 0.28 + 0.24 * bottomDangerIntensity,
              pointerEvents: 'none',
            }}
          >
            <defs>
              <pattern
                id={`rf-ad-hatch-${variant}-${width}`}
                width={14}
                height={14}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line x1={0} y1={0} x2={0} y2={14} stroke="#FECDD3" strokeWidth={2.2} />
              </pattern>
            </defs>
            <rect width="100%" height={Math.round(74 * scaleRatio)} fill={`url(#rf-ad-hatch-${variant}-${width})`} />
          </svg>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative', zIndex: 2 }}>
          <div
            style={{
              width: Math.round(23 * scaleRatio),
              height: Math.round(23 * scaleRatio),
              borderRadius: '50%',
              backgroundColor: '#F8FAFC',
              border: '1.5px solid #38BDF8',
            }}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: Math.round(17 * scaleRatio),
              fontWeight: 850,
              color: '#FFFFFF',
            }}
          >
            @brand
          </span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              fontFamily: REEL_FONTS.sans,
              fontSize: Math.round(12 * scaleRatio),
              fontWeight: 700,
              color: '#E2E8F0',
            }}
          >
            Sponsored
          </span>
        </div>
        <div
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: Math.round(14 * scaleRatio),
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.86)',
            whiteSpace: 'nowrap',
            position: 'relative',
            zIndex: 2,
          }}
        >
          Handcrafted ceramic collection drop...
        </div>

        {/* Live Video Scrub Bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 4,
            backgroundColor: 'rgba(255, 255, 255, 0.20)',
          }}
        >
          <div
            style={{
              width: `${videoScrubPct.toFixed(1)}%`,
              height: '100%',
              backgroundColor: showNeutralChrome ? '#38BDF8' : '#FB7185',
            }}
          />
        </div>
      </div>

      {/* Rejected Tap Callout Pill on Ad A — Positioned cleanly at bottom=210px (+50px above 'Summer Drop · 30% Off', zero overlap!) + Left-Gutter CAD Leader Line to 'Shop Now →' */}
      {blockedTapProgress > 0.04 && (
        <>
          <svg
            width={width}
            height={height}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: Math.min(1, blockedTapProgress * 1.25),
              zIndex: 18,
              pointerEvents: 'none',
            }}
          >
            <path
              d={`M ${leaderPillLeftX.toFixed(1)} ${leaderStartY.toFixed(1)} L ${leaderGutterX.toFixed(1)} ${leaderStartY.toFixed(1)} L ${leaderGutterX.toFixed(1)} ${leaderEndY.toFixed(1)} L ${leaderCtaLeftX.toFixed(1)} ${leaderEndY.toFixed(1)}`}
              fill="none"
              stroke="#FECDD3"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <circle cx={leaderCtaLeftX} cy={leaderEndY} r={4.5} fill="#FECDD3" />
          </svg>

          <div
            style={{
              position: 'absolute',
              bottom: blockedPillBottom,
              left: leaderPillLeftX,
              height: blockedPillHeight,
              display: 'flex',
              alignItems: 'center',
              transformOrigin: 'left center',
              transform: `scale(${(0.88 + 0.12 * blockedTapProgress).toFixed(3)})`,
              opacity: Math.min(1, blockedTapProgress * 1.25),
              zIndex: 19,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                height: '100%',
                padding: '0 18px',
                borderRadius: 999,
                backgroundColor: '#881337',
                border: '2.5px solid #FECDD3',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 12px 26px rgba(0, 0, 0, 0.48)',
              }}
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#FECDD3" strokeWidth={3}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: Math.round(19.5 * scaleRatio),
                  fontWeight: 850,
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                }}
              >
                Button Blocked
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

interface LiteralPaidAdPhoneProps {
  variant: 'A' | 'B';
  fixProgress: number;
  mysteryMaskOpacity: number;
  mysteryHighlightPulse: number;
  bottomDangerIntensity: number;
  railDangerIntensity: number;
  buttonCollisionPulse: number;
  blockedTapProgress: number;
  selectionLockOpacity: number;
  verifiedTapPulse: number;
  clickCount: number;
  statusBadgeText: string;
  statusVariant: 'neutral' | 'preview' | 'danger' | 'winner';
}

const LiteralPaidAdPhone: React.FC<LiteralPaidAdPhoneProps> = ({
  variant,
  fixProgress,
  mysteryMaskOpacity,
  mysteryHighlightPulse,
  bottomDangerIntensity,
  railDangerIntensity,
  buttonCollisionPulse,
  blockedTapProgress,
  selectionLockOpacity,
  verifiedTapPulse,
  clickCount,
  statusBadgeText,
  statusVariant,
}) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[BASE_STYLE];

  const isFixed = fixProgress >= 0.58;
  const isMystery = mysteryMaskOpacity > 0.45;

  const bezelBorderColor =
    isFixed || isMystery
      ? '#38BDF8'
      : statusVariant === 'danger' || bottomDangerIntensity > 0.35
        ? '#FB7185'
        : 'rgba(248, 250, 252, 0.86)';

  const headerSubLabel = isFixed
    ? '· Clear Center'
    : variant === 'A'
      ? '· Covered'
      : isMystery
        ? '· 1 Change'
        : '· Moving Up';

  return (
    <div
      style={{
        width: 408,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 13,
      }}
    >
      {/* Clean Blueprint Phone Identity Header Pill */}
      <div
        style={{
          height: 50,
          padding: '0 22px',
          borderRadius: 999,
          backgroundColor:
            isFixed || isMystery
              ? 'rgba(56, 189, 248, 0.20)'
              : statusVariant === 'danger'
                ? 'rgba(251, 113, 133, 0.18)'
                : tokens.surfaceBg,
          border: `2.5px solid ${
            isFixed || isMystery ? '#38BDF8' : statusVariant === 'danger' ? '#FB7185' : tokens.surfaceBorder
          }`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          boxShadow: tokens.cardShadow,
        }}
      >
        <ReelVectorIcon
          kind={isFixed ? 'check' : variant === 'A' ? 'alert' : 'crop'}
          size={22}
          color={isFixed || isMystery ? '#38BDF8' : variant === 'A' ? '#FB7185' : '#BAE6FD'}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 26,
            fontWeight: 850,
            color: '#F8FAFC',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {variant === 'A' ? 'Ad A' : 'Ad B'}
        </span>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 20,
            fontWeight: 700,
            color: isFixed || isMystery ? '#7DD3FC' : variant === 'A' ? '#FDA4AF' : '#93C5FD',
            whiteSpace: 'nowrap',
          }}
        >
          {headerSubLabel}
        </span>
      </div>

      {/* Literal 9:16 iPhone Video Ad Screen (408 x 644) */}
      <PaidAdScreenViewport
        variant={variant}
        width={408}
        height={644}
        fixProgress={fixProgress}
        mysteryMaskOpacity={mysteryMaskOpacity}
        mysteryHighlightPulse={mysteryHighlightPulse}
        bottomDangerIntensity={bottomDangerIntensity}
        railDangerIntensity={railDangerIntensity}
        buttonCollisionPulse={buttonCollisionPulse}
        blockedTapProgress={blockedTapProgress}
        selectionLockOpacity={selectionLockOpacity}
        verifiedTapPulse={verifiedTapPulse}
        bezelBorderColor={bezelBorderColor}
        globalFrame={frame}
      />

      {/* Monumental Blueprint Click Counter Card (made-twice-navy #02 signature tabular readout, clear of IG right rail) */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor:
            statusVariant === 'winner'
              ? 'rgba(37, 99, 235, 0.34)'
              : statusVariant === 'preview'
                ? 'rgba(14, 54, 108, 0.78)'
                : statusVariant === 'danger'
                  ? 'rgba(136, 19, 55, 0.30)'
                  : tokens.surfaceBg,
          border: `2.5px solid ${
            statusVariant === 'winner' || statusVariant === 'preview'
              ? '#38BDF8'
              : statusVariant === 'danger'
                ? '#FB7185'
                : tokens.surfaceBorder
          }`,
          padding: '15px 22px 17px 22px',
          boxSizing: 'border-box',
          boxShadow: tokens.cardShadow,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 21,
              fontWeight: 750,
              color: statusVariant === 'winner' || statusVariant === 'preview' ? '#BAE6FD' : '#93C5FD',
            }}
          >
            Ad Clicks
          </span>

          <span
            style={{
              padding: '5px 14px',
              borderRadius: 999,
              backgroundColor:
                statusVariant === 'winner'
                  ? '#38BDF8'
                  : statusVariant === 'danger'
                    ? 'rgba(251, 113, 133, 0.24)'
                    : statusVariant === 'preview'
                      ? 'rgba(56, 189, 248, 0.22)'
                      : 'rgba(147, 197, 253, 0.12)',
              border:
                statusVariant === 'preview'
                  ? '1.5px dashed #38BDF8'
                  : statusVariant === 'danger'
                    ? '1.5px solid #FB7185'
                    : 'none',
              fontFamily: REEL_FONTS.sans,
              fontSize: 19,
              fontWeight: 850,
              color:
                statusVariant === 'winner'
                  ? '#06152D'
                  : statusVariant === 'danger'
                    ? '#FECDD3'
                    : statusVariant === 'preview'
                      ? '#BAE6FD'
                      : '#CBD5E1',
              whiteSpace: 'nowrap',
            }}
          >
            {statusBadgeText}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: '-0.04em',
              color: statusVariant === 'winner' ? '#FFFFFF' : '#F8FAFC',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {clickCount.toLocaleString()}
          </span>

          {(statusVariant === 'winner' || (statusVariant === 'preview' && clickCount >= 800)) && (
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth={3}>
              <polyline points="7 17 17 7" />
              <polyline points="8 7 17 7 17 16" />
            </svg>
          )}
        </div>
      </div>

      {/* Phone-Local Tactile Cursor Interactions */}
      {variant === 'A' && (
        <CurvedVectorCursor
          fromX={334}
          fromY={448}
          toX={236}
          toY={608}
          moveStartFrame={TAP_BLOCKED_FRAME - 20}
          moveDurationFrames={20}
          clickFrame={TAP_BLOCKED_FRAME}
          accentColor="#FB7185"
          hideAfterFrame={ADB_COMPARE_FRAME - 6}
        />
      )}

      {variant === 'B' && (
        <>
          {/* Cursor approaches Ad B's covered Shop Now button right as "our button and headline" lands */}
          <CurvedVectorCursor
            fromX={324}
            fromY={464}
            toX={218}
            toY={608}
            moveStartFrame={ADB_GLIDE_START_FRAME - 14}
            moveDurationFrames={14}
            clickFrame={ADB_GLIDE_START_FRAME}
            accentColor="#38BDF8"
            hideAfterFrame={ADB_GLIDE_START_FRAME + 1}
          />
          {/* Cursor physically drags Shop Now & Headline upward into the Clear Center (frames 454..478) */}
          <CurvedVectorCursor
            fromX={218}
            fromY={608}
            toX={174}
            toY={488}
            moveStartFrame={ADB_GLIDE_START_FRAME + 1}
            moveDurationFrames={22}
            clickFrame={ADB_GLIDE_START_FRAME + 1}
            accentColor="#38BDF8"
            hideAfterFrame={CLEAR_CENTER_FRAME - 14}
          />
          {/* Verification tap on unobstructed Shop Now button inside Clear Center ("clear center") */}
          <CurvedVectorCursor
            fromX={268}
            fromY={556}
            toX={174}
            toY={488}
            moveStartFrame={CLEAR_CENTER_FRAME - 12}
            moveDurationFrames={12}
            clickFrame={CLEAR_CENTER_FRAME}
            accentColor="#38BDF8"
            hideAfterFrame={ACT3_LIGHT_FLIP_FRAME - 4}
          />
        </>
      )}
    </div>
  );
};

/**
 * Acts 1 & 2 (frames 0..575): Persistent Twin-Phone Blueprint A/B Test World.
 * - Act 1A (0..160): Side-by-side Ad A & Ad B running the exact same Reels ad;
 *   Ad B masks its placement slot with `[ ? · 1 CHANGE ]` and snaps clicks 410 -> 862 (2.1×) on frame 111 ("doubled").
 * - Act 1B (161..416): Smooth camera push-in onto Ad A while Ad B softly depth-blurs on the right;
 *   sequential crimson illumination of @brand caption bar, Like/Share icons, and `[× Button Blocked]` above Summer Drop.
 * - Act 2 (417..575): Camera pull-back unveiling Ad B's starting baseline at frame 417, then gliding upward at frame 453
 *   ("button") and locking 410 -> 862 (2.1× Clicks) by frame 500 for >=75 frames of calm before-vs-after settle!
 */
const PersistentBlueprintComparisonActs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const openingSettle = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 200, mass: 0.58 },
  });

  // Camera push-in onto Ad A during Clips c2..c3 (frames 161..416), releasing cleanly at frame 417
  const pushInAdA =
    frame >= ADA_FOCUS_FRAME
      ? spring({
          frame: frame - ADA_FOCUS_FRAME,
          fps,
          config: { damping: 21, stiffness: 155, mass: 0.72 },
        })
      : 0;
  const pullBackBoth =
    frame >= ADB_COMPARE_FRAME
      ? spring({
          frame: frame - ADB_COMPARE_FRAME,
          fps,
          config: { damping: 21, stiffness: 165, mass: 0.7 },
        })
      : 0;
  const adACloseup = Math.max(0, pushInAdA - pullBackBoth);
  const adBStageEmphasis = pullBackBoth;

  const camScale = (0.97 + 0.03 * openingSettle) * (1 + 0.105 * adACloseup);
  const camTx = 136 * adACloseup - 8 * adBStageEmphasis;
  const camTy = -4 * adACloseup;

  // Baseline click climb (120 -> 410) during initial hook ("ran our paid Reels ad")
  const baselineClicks = Math.round(
    interpolate(frame, [8, 56], [120, 410], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const twiceBadgePop =
    frame >= TWICE_HOOK_FRAME
      ? spring({
          frame: frame - TWICE_HOOK_FRAME,
          fps,
          config: { damping: 16, stiffness: 230, mass: 0.55 },
        })
      : 0;

  // REEL B '[ ? · 1 CHANGE ]' mystery mask active across frames 0..416, dissolving smoothly at frame 417..431
  const mysteryMaskOpacity = interpolate(frame, [ADB_COMPARE_FRAME, ADB_COMPARE_FRAME + 14], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const mysteryHighlightPulse =
    frame >= CHANGE_HOOK_FRAME && frame < ADA_FOCUS_FRAME
      ? spring({
          frame: frame - CHANGE_HOOK_FRAME,
          fps,
          config: { damping: 15, stiffness: 220 },
        })
      : 0;

  // Sequential word-locked obstruction highlights on Ad A
  const adABottomDanger =
    frame >= BOTTOM_BAR_FRAME
      ? spring({ frame: frame - BOTTOM_BAR_FRAME, fps, config: { damping: 18, stiffness: 210 } })
      : 0.3;
  const adARailDanger =
    frame >= LIKE_ICON_FRAME
      ? spring({ frame: frame - LIKE_ICON_FRAME, fps, config: { damping: 18, stiffness: 210 } })
      : 0.3;
  const adAButtonCollision =
    frame >= COVER_SHOP_FRAME
      ? spring({ frame: frame - COVER_SHOP_FRAME, fps, config: { damping: 16, stiffness: 220 } })
      : 0;
  const adABlockedTap =
    frame >= TAP_BLOCKED_FRAME
      ? spring({ frame: frame - TAP_BLOCKED_FRAME, fps, config: { damping: 16, stiffness: 230 } })
      : 0;

  // Ad B selection marquee (frames 424..453) -> physical upward glide starting at frame 453 ("button")!
  const adBSelectionRaw =
    frame >= ADB_COMPARE_FRAME + 7
      ? spring({ frame: frame - (ADB_COMPARE_FRAME + 7), fps, config: { damping: 18, stiffness: 220 } })
      : 0;
  const adBFixProgress =
    frame >= ADB_GLIDE_START_FRAME
      ? spring({
          frame: frame - ADB_GLIDE_START_FRAME,
          fps,
          config: { damping: 19, stiffness: 175, mass: 0.7 },
        })
      : 0;
  const adBSelectionLock = Math.max(0, adBSelectionRaw - adBFixProgress);

  const adBVerifiedTap =
    frame >= CLEAR_CENTER_FRAME && frame <= CLEAR_CENTER_FRAME + 20
      ? interpolate(frame - CLEAR_CENTER_FRAME, [0, 5, 20], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Act 1 hook snap on "doubled clicks" (frames 111..119): 410 -> 862 (2.1× Clicks) so frame 111..416 shows immediate 2.1× contrast!
  const hookDoubledProgress = interpolate(frame, [DOUBLED_HOOK_FRAME, DOUBLED_HOOK_FRAME + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hookAdBClicks =
    frame < DOUBLED_HOOK_FRAME ? baselineClicks : Math.round(410 + (862 - 410) * hookDoubledProgress);

  // Act 2 live demonstration climb (frames 453..500): climbs 410 -> 862 in lockstep with upward CTA glide, settling by frame 500!
  const act2ClimbProgress = interpolate(frame, [ADB_GLIDE_START_FRAME, 500], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const act2EasedClimb = 1 - Math.pow(1 - act2ClimbProgress, 2.3);
  const act2AdBClicks =
    frame < ADB_GLIDE_START_FRAME ? 410 : Math.round(410 + (862 - 410) * act2EasedClimb);
  const act2MultiplierVal = (1.0 + 1.1 * act2EasedClimb).toFixed(1);

  const isAct2 = frame >= ADB_COMPARE_FRAME;
  const adBClicks = isAct2 ? act2AdBClicks : hookAdBClicks;

  const adAStatusVariant: 'neutral' | 'danger' = frame >= ADA_FOCUS_FRAME ? 'danger' : 'neutral';
  const adAStatusText = frame >= TAP_BLOCKED_FRAME ? "Can't Tap" : frame >= COVER_SHOP_FRAME ? 'Covered' : '1.0×';

  const adBStatusVariant: 'neutral' | 'preview' | 'winner' = isAct2
    ? adBFixProgress >= 0.45
      ? 'winner'
      : 'preview'
    : frame >= DOUBLED_HOOK_FRAME
      ? 'winner'
      : frame >= CHANGE_HOOK_FRAME
        ? 'preview'
        : 'neutral';

  const adBStatusText = isAct2
    ? adBFixProgress >= 0.45
      ? `${act2MultiplierVal}× Clicks`
      : '410 → 862'
    : frame >= DOUBLED_HOOK_FRAME
      ? '2.1× Clicks'
      : frame >= CHANGE_HOOK_FRAME
        ? '? · 1 Change'
        : '1.0×';

  // Gentle out-of-phase studio breathing keeps every 0.5s audit window alive during the 76-frame settled comparison hold
  const leftFloatY = Math.sin(frame / 14) * 3.6;
  const rightFloatY = Math.cos(frame / 15) * 3.6;

  // Subtle 5-frame pre-handoff at frames 571..575 sliding Ad A left as Ad B prepares to anchor the REV B light sheet
  const handoffPre = interpolate(frame, [ACT3_LIGHT_FLIP_FRAME - 5, ACT3_LIGHT_FLIP_FRAME], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const centerBadgeLabel =
    adBFixProgress > 0.5 || (!isAct2 && frame >= DOUBLED_HOOK_FRAME) ? '2.1×' : '×2';
  const centerBadgeActive = adBFixProgress > 0.5 || (!isAct2 && frame >= DOUBLED_HOOK_FRAME);

  return (
    <div
      style={{
        position: 'absolute',
        top: 506,
        left: 0,
        width: REEL_V2_LAYOUT.width,
        height: 1020,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: REEL_V2_LAYOUT.stageTop - 506,
          left: REEL_V2_LAYOUT.stageLeft,
          width: REEL_V2_LAYOUT.stageWidth,
          height: REEL_V2_LAYOUT.stageHeight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Continuous Virtual Blueprint Camera Rig */}
        <div
          style={{
            width: 868,
            marginLeft: -22, // Keeps right phone numbers strictly <= x = 953px (100% clear of IG right rail!)
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transformOrigin: 'center center',
            transform: `translate(${camTx.toFixed(1)}px, ${camTy.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
          }}
        >
          {/* LEFT COLUMN: Ad A (Obstructed by @brand & Like/Share) */}
          <div
            style={{
              transform: `translate(${(-180 * handoffPre).toFixed(1)}px, ${leftFloatY.toFixed(2)}px) scale(${(
                1 -
                0.025 * adBStageEmphasis
              ).toFixed(4)})`,
              opacity: (1 - 0.08 * adBStageEmphasis) * (1 - 0.85 * handoffPre),
            }}
          >
            <LiteralPaidAdPhone
              variant="A"
              fixProgress={0}
              mysteryMaskOpacity={0}
              mysteryHighlightPulse={0}
              bottomDangerIntensity={adABottomDanger}
              railDangerIntensity={adARailDanger}
              buttonCollisionPulse={adAButtonCollision}
              blockedTapProgress={adABlockedTap}
              selectionLockOpacity={0}
              verifiedTapPulse={0}
              clickCount={baselineClicks}
              statusBadgeText={adAStatusText}
              statusVariant={adAStatusVariant}
            />
          </div>

          {/* CENTER BLUEPRINT CAD CONNECTOR (`×2` / `2.1×` Equivalence Bracket) */}
          <div
            style={{
              width: 52,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              opacity: (1 - 0.65 * adACloseup) * (1 - handoffPre),
            }}
          >
            <div style={{ width: 2, height: 84, backgroundColor: 'rgba(147, 197, 253, 0.34)' }} />
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: centerBadgeActive ? '#38BDF8' : '#0C2852',
                border: `2px solid ${centerBadgeActive ? '#38BDF8' : 'rgba(147, 197, 253, 0.55)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: REEL_FONTS.mono,
                fontSize: 17.5,
                fontWeight: 850,
                color: centerBadgeActive ? '#06152D' : '#BAE6FD',
                transform: `scale(${(0.92 + 0.14 * Math.min(1, twiceBadgePop)).toFixed(3)})`,
              }}
            >
              {centerBadgeLabel}
            </div>
            <div style={{ width: 2, height: 84, backgroundColor: 'rgba(147, 197, 253, 0.34)' }} />
          </div>

          {/* RIGHT COLUMN: Ad B (Act 1 `[ ? · 1 CHANGE ]` + 862 snap -> Act 2 physical upward glide -> Act 3 persistent anchor!) */}
          <div
            style={{
              transform: `translate(${(-85 * handoffPre).toFixed(1)}px, ${rightFloatY.toFixed(2)}px) scale(${(
                1 +
                0.025 * adBStageEmphasis
              ).toFixed(4)})`,
              filter: adACloseup > 0.06 ? `blur(${(adACloseup * 4.2).toFixed(2)}px)` : 'none',
              opacity: 1 - 0.62 * adACloseup,
            }}
          >
            <LiteralPaidAdPhone
              variant="B"
              fixProgress={adBFixProgress}
              mysteryMaskOpacity={mysteryMaskOpacity}
              mysteryHighlightPulse={mysteryHighlightPulse}
              bottomDangerIntensity={0.22}
              railDangerIntensity={0.22}
              buttonCollisionPulse={0}
              blockedTapProgress={0}
              selectionLockOpacity={adBSelectionLock}
              verifiedTapPulse={adBVerifiedTap}
              clickCount={adBClicks}
              statusBadgeText={adBStatusText}
              statusVariant={adBStatusVariant}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Deterministic 2-phase Vector Cursor for Act 3:
 * 1. Curves smoothly onto the right-side action pill of the URL bar and clicks on "com." (frame 634).
 * 2. Smoothly offsets lower-right onto the bottom-right input pill border (frames 636..648) so
 *    'safezonecrop.com' and all platform pills read 100% unobstructed throughout the 2.1s outro hold!
 */
const UnobstructedOutroCursor: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { fps } = useVideoConfig();
  const moveStart = 28;
  const moveDuration = 22;
  const clickLocalFrame = Math.max(48, COM_END_FRAME - ACT3_LIGHT_FLIP_FRAME - 2); // localFrame 58 -> global 634

  if (localFrame < moveStart) return null;

  const approachT = interpolate(localFrame, [moveStart, moveStart + moveDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easedApproach = 1 - Math.pow(1 - approachT, 3);

  // Phase 1 quadratic Bezier arc onto right-side 'Open →' pill (x=766, y=812 — 300px right of 'safezonecrop.com')
  const startX = 828;
  const startY = 928;
  const clickX = 766;
  const clickY = 812;
  const ctrlX = 842;
  const ctrlY = 852;

  const oneMinus = 1 - easedApproach;
  const arcX =
    oneMinus * oneMinus * startX + 2 * oneMinus * easedApproach * ctrlX + easedApproach * easedApproach * clickX;
  const arcY =
    oneMinus * oneMinus * startY + 2 * oneMinus * easedApproach * ctrlY + easedApproach * easedApproach * clickY;

  // Phase 2 post-click lower-right offset onto the bottom-right input pill border (x=836, y=858)
  const restOffsetP =
    localFrame > clickLocalFrame + 2
      ? spring({
          frame: localFrame - (clickLocalFrame + 2),
          fps,
          config: { damping: 20, stiffness: 185, mass: 0.6 },
        })
      : 0;

  const x = arcX + 70 * restOffsetP;
  const y = arcY + 46 * restOffsetP;

  const clickElapsed = localFrame - clickLocalFrame;
  const isClicking = clickElapsed >= 0 && clickElapsed <= 14;
  const pressScale = isClicking
    ? interpolate(clickElapsed, [0, 3, 10], [1, 0.84, 1], { extrapolateRight: 'clamp' })
    : 1;
  const rippleProgress = isClicking
    ? interpolate(clickElapsed, [0, 14], [0, 1], { extrapolateRight: 'clamp' })
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      {isClicking && (
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -26,
            width: 56,
            height: 56,
            borderRadius: '50%',
            border: '3px solid #2563EB',
            opacity: 1 - rippleProgress,
            transform: `scale(${(0.4 + rippleProgress * 1.15).toFixed(3)})`,
          }}
        />
      )}
      <svg
        width={42}
        height={48}
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${pressScale.toFixed(3)})`,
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
    </div>
  );
};

/**
 * Act 3 (frames 576..700): 1:1 `RF-Library-made-twice-navy` REV B Light-Blueprint Spec Sheet Finale (#EDF4FC).
 * - Preserves 3-act object continuity: the resolved Ad B hero phone glides smoothly into the left anchor slot of the
 *   4-handle `#2563EB` dashed CAD marquee (`(+)` top-left crosshair).
 * - Wires the Ad B phone via crisp `#2563EB` blueprint leader lines + junction dots to `'TOP SAFE'`,
 *   `'ICON RAIL CLEAR'`, `'CAPTION BAR CLEAR'`, and the `'862 · 2.1× Clicks'` verified card.
 * - Docks the compact `'safezonecrop.com'` URL command bar + platform pills cleanly beneath at `y = 1310..1484px`.
 */
const LightBlueprintSpecSheetAct: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = ACT3_LIGHT_FLIP_FRAME + localFrame;
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[PAYOFF_STYLE];

  // Persistent Ad B phone glides smoothly from its Act 2 right-column position into the left REV B spec-sheet anchor
  const phoneDockSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 21, stiffness: 215, mass: 0.58 },
  });
  const phoneSlideX = (1 - phoneDockSpring) * 196;
  const phoneScale = 1 + (1 - phoneDockSpring) * 0.05;

  const marqueeDraw = spring({
    frame: Math.max(0, localFrame - 2),
    fps,
    config: { damping: 19, stiffness: 205, mass: 0.58 },
  });

  // Gentle studio float keeps 0.5s pixel deltas alive throughout the 64-frame settled end hold
  const driftX = Math.cos(localFrame / 13) * 3.4;
  const driftY = Math.sin(localFrame / 10) * 4.2;

  const domain = 'safezonecrop.com';
  const typedChars = Math.min(
    domain.length,
    Math.max(
      4,
      Math.floor(
        interpolate(localFrame, [2, 50], [4, domain.length], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      ),
    ),
  );
  const caretOn = Math.floor(localFrame / 10) % 2 === 0;

  const clearanceCallouts: Array<{
    label: string;
    wireFromX: number;
    yCenter: number;
    delay: number;
  }> = [
    { label: 'TOP SAFE', wireFromX: 342, yCenter: 90, delay: 5 },
    { label: 'ICON RAIL CLEAR', wireFromX: 294, yCenter: 266, delay: 9 },
    { label: 'CAPTION BAR CLEAR', wireFromX: 294, yCenter: 422, delay: 13 },
  ];

  const chips: Array<{ icon: VectorIconKind; label: string }> = [
    { icon: 'reels', label: 'Instagram Reels' },
    { icon: 'tiktok', label: 'TikTok Ads' },
    { icon: 'shorts', label: 'YouTube Shorts' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        top: 544,
        left: 88, // Spans x = 88..952px — strictly left of x = 955px IG right rail!
        width: 864,
        height: 940, // Spans y = 544..1484px — URL bar & pills docked cleanly at y = 1310..1484px!
        transform: `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px)`,
        pointerEvents: 'none',
      }}
    >
      {/* UPPER SECTION (y = 544..1282px, height 738px): REV B 4-Handle #2563EB CAD Spec Sheet Marquee */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 738,
          padding: '22px 24px',
          boxSizing: 'border-box',
          border: `2.5px dashed rgba(37, 99, 235, ${(0.9 * marqueeDraw).toFixed(3)})`,
          backgroundColor: 'rgba(255, 255, 255, 0.56)',
        }}
      >
        {/* 4 Solid #2563EB Vertex Handles */}
        {[
          { top: -6, left: -6 },
          { top: -6, right: -6 },
          { bottom: -6, left: -6 },
          { bottom: -6, right: -6 },
        ].map((pos, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              width: 12,
              height: 12,
              backgroundColor: '#2563EB',
              opacity: marqueeDraw,
              ...pos,
            }}
          />
        ))}

        {/* Top-Left Architectural (+) Crosshair Registration Target (made-twice-navy REV B) */}
        <div
          style={{
            position: 'absolute',
            top: -20,
            left: -20,
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: '2.5px solid #0A2246',
            backgroundColor: '#EDF4FC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: REEL_FONTS.mono,
            fontSize: 20,
            fontWeight: 850,
            color: '#0A2246',
            opacity: marqueeDraw,
            zIndex: 25,
          }}
        >
          +
        </div>

        {/* Inner Spec Sheet Canvas (811 x 689) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
          }}
        >
          {/* LEFT ANCHOR: Persistent Resolved Ad B Hero Phone (364 x 634 + 44px identity pill) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 364,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              transform: `translateX(${phoneSlideX.toFixed(1)}px) scale(${phoneScale.toFixed(4)})`,
              transformOrigin: 'center center',
              zIndex: 10,
            }}
          >
            <div
              style={{
                height: 44,
                padding: '0 20px',
                borderRadius: 999,
                backgroundColor: '#DBEAFE',
                border: '2.5px solid #2563EB',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
              }}
            >
              <ReelVectorIcon kind="check" size={20} color="#2563EB" />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 850,
                  color: '#0A2246',
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                Ad B · Clear Center
              </span>
            </div>

            <PaidAdScreenViewport
              variant="B"
              width={364}
              height={634}
              fixProgress={1}
              mysteryMaskOpacity={0}
              bottomDangerIntensity={0}
              railDangerIntensity={0}
              buttonCollisionPulse={0}
              blockedTapProgress={0}
              selectionLockOpacity={0}
              verifiedTapPulse={0}
              bezelBorderColor="#2563EB"
              globalFrame={globalFrame}
            />
          </div>

          {/* BLUEPRINT CAD LEADER WIRES + JUNCTION DOTS connecting Ad B zones to Clearance Callouts */}
          <svg
            width={811}
            height={689}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 14,
              pointerEvents: 'none',
            }}
          >
            {clearanceCallouts.map((c) => {
              const wireP = spring({
                frame: Math.max(0, localFrame - c.delay),
                fps,
                config: { damping: 20, stiffness: 210 },
              });
              const targetX = 408;
              const currentEndX = c.wireFromX + (targetX - c.wireFromX) * wireP;

              return (
                <g key={c.label} opacity={wireP}>
                  <line
                    x1={c.wireFromX}
                    y1={c.yCenter}
                    x2={currentEndX}
                    y2={c.yCenter}
                    stroke="#2563EB"
                    strokeWidth={2.6}
                  />
                  <circle cx={c.wireFromX} cy={c.yCenter} r={5.5} fill="#38BDF8" stroke="#0A2246" strokeWidth={2} />
                  <circle cx={targetX} cy={c.yCenter} r={5} fill="#2563EB" />
                </g>
              );
            })}
          </svg>

          {/* RIGHT SPEC COLUMN (x_inner = 408..811, width = 403px): 3 Blueprint Clearance Callouts + 862 · 2.1× Clicks Card */}
          {clearanceCallouts.map((c) => {
            const cardPop = spring({
              frame: Math.max(0, localFrame - c.delay),
              fps,
              config: { damping: 19, stiffness: 215, mass: 0.55 },
            });
            return (
              <div
                key={c.label}
                style={{
                  position: 'absolute',
                  left: 408,
                  top: c.yCenter - 36,
                  width: 403,
                  height: 72,
                  borderRadius: 18,
                  backgroundColor: '#FFFFFF',
                  border: '2.5px solid #1E3A5F',
                  boxShadow: tokens.cardShadow,
                  padding: '0 20px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: cardPop,
                  transform: `translateX(${((1 - cardPop) * 18).toFixed(1)}px)`,
                  zIndex: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      backgroundColor: '#DBEAFE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ReelVectorIcon kind="check" size={20} color="#2563EB" strokeWidth={2.6} />
                  </div>
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 22,
                      fontWeight: 850,
                      color: '#0A2246',
                      letterSpacing: '-0.01em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.label}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Anchored Ad B Verified Clicks Card (y_inner = 516..688, flush with bottom of Ad B Phone!) */}
          <div
            style={{
              position: 'absolute',
              left: 408,
              top: 516,
              width: 403,
              height: 172,
              borderRadius: 24,
              backgroundColor: '#FFFFFF',
              border: '3px solid #2563EB',
              boxShadow: tokens.cardShadow,
              padding: '18px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: marqueeDraw,
              transform: `scale(${(0.95 + 0.05 * marqueeDraw).toFixed(3)})`,
              zIndex: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 750,
                  color: '#5E789B',
                }}
              >
                Ad B Clicks
              </span>
              <span
                style={{
                  padding: '6px 15px',
                  borderRadius: 999,
                  backgroundColor: '#2563EB',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 20,
                  fontWeight: 850,
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                }}
              >
                2.1× Clicks
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 66,
                  fontWeight: 900,
                  lineHeight: 1,
                  letterSpacing: '-0.04em',
                  color: '#0A2246',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                862
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 23,
                  fontWeight: 700,
                  color: '#5E789B',
                }}
              >
                vs 410
              </span>
              <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth={3}>
                <polyline points="7 17 17 7" />
                <polyline points="8 7 17 7 17 16" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION (y = 1310..1484px, local top = 766..940px): Compact safezonecrop.com URL Bar + Platform Pills */}
      <div
        style={{
          marginTop: 28,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        {/* Compact Architectural URL Command Bar (y = 1310..1414px, height 104px) */}
        <div
          style={{
            width: '100%',
            height: 104,
            borderRadius: 26,
            backgroundColor: '#FFFFFF',
            border: '3px solid #2563EB',
            boxShadow: tokens.cardShadow,
            padding: '0 24px 0 28px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ReelVectorIcon kind="crop" size={36} color="#2563EB" strokeWidth={2.5} />
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 46,
                fontWeight: 850,
                letterSpacing: '-0.032em',
                color: '#0A2246',
                whiteSpace: 'nowrap',
              }}
            >
              {domain.slice(0, typedChars)}
            </span>
            <span
              style={{
                width: 4,
                height: 46,
                backgroundColor: '#2563EB',
                opacity: caretOn ? 1 : 0.15,
              }}
            />
          </div>

          <div
            style={{
              height: 54,
              padding: '0 22px',
              borderRadius: 999,
              backgroundColor: '#DBEAFE',
              border: '2px solid #2563EB',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 22,
                fontWeight: 800,
                color: '#0A2246',
                whiteSpace: 'nowrap',
              }}
            >
              Open →
            </span>
          </div>
        </div>

        {/* Platform Capability Pills (y = 1432..1484px, height 52px) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          {chips.map((chip, idx) => {
            const chipPop = spring({
              frame: Math.max(0, localFrame - 6 - idx * 3),
              fps,
              config: { damping: 18, stiffness: 220, mass: 0.5 },
            });
            return (
              <div
                key={chip.label}
                style={{
                  height: 52,
                  padding: '0 22px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #1E3A5F',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  opacity: chipPop,
                  transform: `scale(${(0.88 + 0.12 * chipPop).toFixed(3)})`,
                }}
              >
                <ReelVectorIcon kind={chip.icon} size={21} color="#2563EB" />
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#0A2246',
                    letterSpacing: '-0.015em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {chip.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vector Cursor clicking right action area on 'com.' and resting unobstructed on lower-right pill border */}
      <UnobstructedOutroCursor localFrame={localFrame} />
    </div>
  );
};

export const RFV402Blueprint: React.FC = () => {
  const frame = useCurrentFrame();
  const isLightSheet = frame >= ACT3_LIGHT_FLIP_FRAME;
  const activeStyle: ReelStyleId = isLightSheet ? PAYOFF_STYLE : BASE_STYLE;

  const blueprintFigLabel =
    frame < ADB_COMPARE_FRAME
      ? 'FIG. 01 · PAID REELS A/B TEST'
      : !isLightSheet
        ? 'FIG. 02 · SAFE CENTER COMPARISON'
        : 'FIG. 03 · VERIFIED AD SAFE ZONE';

  const blueprintRevLabel = isLightSheet ? 'REV B · 2.1× CLICKS' : 'REV A · 1:1';

  return (
    <ReelFontLoader>
      <StudioGridCanvas
        styleId={activeStyle}
        blueprintFigLabel={blueprintFigLabel}
        blueprintRevLabel={blueprintRevLabel}
      >
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={SFX_EVENTS}
        />

        <EditorialCaptions
          clips={CAPTION_CLIPS}
          styleId={activeStyle}
          maxWordsPerPhrase={4}
          hasChapterPill={false}
        />

        <Sequence
          from={0}
          durationInFrames={ACT3_LIGHT_FLIP_FRAME}
          name="Act1And2-PersistentAdCompareStage"
        >
          <PersistentBlueprintComparisonActs />
        </Sequence>

        <Sequence
          from={ACT3_LIGHT_FLIP_FRAME}
          durationInFrames={Math.max(1, manifest.totalFrames - ACT3_LIGHT_FLIP_FRAME)}
          name="Act3-LightBlueprintSpecSheet"
        >
          <LightBlueprintSpecSheetAct />
        </Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/**
 * Self-Explanatory Side-by-Side Ad A vs Ad B Mini-Phones for the 3:4 & 1:1 Safe Profile-Grid Cover.
 * Fits 100% unclipped inside GridCoverFrame (y = 430..1490), safe for both 3:4 (y = 240..1680) and 1:1 (y = 420..1500).
 */
const CoverBlueprintAdPhone: React.FC<{ isFixed: boolean }> = ({ isFixed }) => {
  const tokens = REEL_STYLES[BASE_STYLE];

  return (
    <div style={{ width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      {/* Phone Header Pill */}
      <div
        style={{
          padding: '8px 20px',
          borderRadius: 999,
          backgroundColor: isFixed ? 'rgba(56, 189, 248, 0.20)' : 'rgba(251, 113, 133, 0.18)',
          border: `2.5px solid ${isFixed ? '#38BDF8' : '#FB7185'}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 9,
          whiteSpace: 'nowrap',
        }}
      >
        <ReelVectorIcon
          kind={isFixed ? 'check' : 'alert'}
          size={20}
          color={isFixed ? '#38BDF8' : '#FB7185'}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 23,
            fontWeight: 850,
            color: '#F8FAFC',
            letterSpacing: '-0.02em',
          }}
        >
          {isFixed ? 'Ad B · Clear' : 'Ad A · Covered'}
        </span>
      </div>

      {/* Mini iPhone Ad Screen (400 x 564) */}
      <div
        style={{
          width: 400,
          height: 564,
          borderRadius: 38,
          backgroundColor: '#07152E',
          border: `4px solid ${isFixed ? '#38BDF8' : '#FB7185'}`,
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
            filter: 'brightness(0.84)',
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 88,
            height: 18,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 20,
          }}
        />

        {/* Reels Header */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 68,
            padding: '32px 18px 0 18px',
            boxSizing: 'border-box',
            background: 'linear-gradient(180deg, rgba(6, 16, 34, 0.80) 0%, rgba(6, 16, 34, 0.0) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 12,
          }}
        >
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 18, fontWeight: 850, color: '#FFFFFF' }}>
            Reels
          </span>
          <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </div>

        {/* Clear Center Safe Box on Ad B */}
        {isFixed && (
          <div
            style={{
              position: 'absolute',
              top: 84,
              left: 16,
              right: 68,
              bottom: 142,
              borderRadius: 18,
              border: '3px dashed #38BDF8',
              backgroundColor: 'rgba(56, 189, 248, 0.16)',
              zIndex: 6,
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
                  width: 10,
                  height: 10,
                  backgroundColor: '#38BDF8',
                  ...pos,
                }}
              />
            ))}
          </div>
        )}

        {/* Headline Card */}
        <div
          style={{
            position: 'absolute',
            bottom: isFixed ? 412 : 122,
            left: 22,
            right: isFixed ? 76 : 16,
            height: 40,
            borderRadius: 12,
            backgroundColor: isFixed ? '#FFFFFF' : '#FFE4E6',
            border: `2.5px solid ${isFixed ? '#2563EB' : '#E11D48'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 18,
              fontWeight: 850,
              color: isFixed ? '#0A2246' : '#881337',
              letterSpacing: '-0.02em',
            }}
          >
            Summer Drop · 30% Off
          </span>
        </div>

        {/* Shop Now CTA Button */}
        <div
          style={{
            position: 'absolute',
            bottom: isFixed ? 166 : 66,
            left: isFixed ? 24 : 42,
            right: isFixed ? 76 : 14,
            height: 46,
            borderRadius: 999,
            backgroundColor: isFixed ? '#2563EB' : '#E11D48',
            border: '2.5px solid #FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 20,
              fontWeight: 850,
              color: '#FFFFFF',
              whiteSpace: 'nowrap',
            }}
          >
            Shop Now →
          </span>
        </div>

        {/* Right Like / Share Rail */}
        <div
          style={{
            position: 'absolute',
            right: 8,
            bottom: 74,
            width: 50,
            padding: '11px 0',
            borderRadius: 25,
            backgroundColor: isFixed ? 'rgba(8, 22, 46, 0.52)' : 'rgba(190, 24, 93, 0.84)',
            border: isFixed ? '1.5px solid rgba(255, 255, 255, 0.20)' : '2px solid #FECDD3',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 13,
            zIndex: 13,
          }}
        >
          <svg width={21} height={21} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <svg width={19} height={19} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
          <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </div>

        {/* Bottom @brand Caption Bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 128,
            padding: '10px 16px 12px 16px',
            boxSizing: 'border-box',
            background: isFixed
              ? 'linear-gradient(0deg, rgba(6, 16, 34, 0.90) 0%, rgba(6, 16, 34, 0.30) 100%)'
              : 'linear-gradient(0deg, rgba(12, 20, 38, 0.96) 0%, rgba(12, 20, 38, 0.86) 44%, rgba(225, 29, 72, 0.56) 100%)',
            borderTop: isFixed ? '1.5px solid rgba(255, 255, 255, 0.22)' : '2.5px solid #FB7185',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 4,
            zIndex: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: '#F8FAFC' }} />
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 16, fontWeight: 850, color: '#FFFFFF' }}>
              @brand
            </span>
          </div>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 13.5,
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.85)',
              whiteSpace: 'nowrap',
            }}
          >
            Handcrafted ceramic collection...
          </span>
        </div>
      </div>

      {/* Bottom Click Comparison Pill */}
      <div
        style={{
          width: '100%',
          padding: '12px 20px',
          boxSizing: 'border-box',
          borderRadius: 20,
          backgroundColor: isFixed ? 'rgba(37, 99, 235, 0.34)' : 'rgba(136, 19, 55, 0.30)',
          border: `2.5px solid ${isFixed ? '#38BDF8' : '#FB7185'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 34,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {isFixed ? '862' : '410'}
        </span>
        <span
          style={{
            padding: '5px 13px',
            borderRadius: 999,
            backgroundColor: isFixed ? '#38BDF8' : 'rgba(251, 113, 133, 0.24)',
            fontFamily: REEL_FONTS.sans,
            fontSize: 19,
            fontWeight: 850,
            color: isFixed ? '#06152D' : '#FECDD3',
            whiteSpace: 'nowrap',
          }}
        >
          {isFixed ? '2.1× Clicks' : "Can't Tap"}
        </span>
      </div>
    </div>
  );
};

export const RFV402BlueprintCover: React.FC = () => {
  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={BASE_STYLE} subtleGridDrift={false}>
        <GridCoverFrame
          kicker="SAFEZONECROP.COM"
          headline="Same Ad · 2.1× Clicks"
          accentWord="2.1×"
          styleId={BASE_STYLE}
          visualNode={
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
              <CoverBlueprintAdPhone isFixed={false} />
              <CoverBlueprintAdPhone isFixed={true} />
            </div>
          }
        />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
