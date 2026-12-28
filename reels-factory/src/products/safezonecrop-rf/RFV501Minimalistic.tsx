import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  EditorialCaptions,
  GridCoverFrame,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
} from '../../shared';
import manifest from './v5-01-minimalistic-safezone-audio-manifest.json';

const STYLE_ID = 'minimalistic' as const;
const INK = '#0F172A';
const SLATE = '#475569';
const HAIRLINE = '#CBD5E1';
const SURFACE = '#FFFFFF';
const CANVAS_BG = '#F8FAFC';
const BLUE = '#2563EB';
const BLUE_TINT = '#DBEAFE';
const RED = '#DC2626';
const RED_TINT = 'rgba(220, 38, 38, 0.16)';
const FONT_SANS = 'Geist, Inter, sans-serif';
const FONT_MONO = 'Geist Mono, monospace';

const PHONE_W = 464;
const PHONE_H = 824;

// Surviving safe postcard geometry inside the 464x824 phone
const SAFE_LEFT = 26;
const SAFE_TOP = 160;
const SAFE_W = 298;
const SAFE_H = 388;
// Center of safe postcard relative to phone center (232, 412)
const SAFE_CX = SAFE_LEFT + SAFE_W / 2 - PHONE_W / 2; // -57
const SAFE_CY = SAFE_TOP + SAFE_H / 2 - PHONE_H / 2; // -58

const findWordFrame = (clipIdx: number, match: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const hit = clip.words.find((w) => w.word.toLowerCase().replace(/[^a-z]/g, '') === match.toLowerCase());
  return hit ? hit.startFrame : fallback;
};

const ActionGlyph: React.FC<{ kind: 'heart' | 'comment' | 'share' | 'save'; size?: number }> = ({ kind, size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={SURFACE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'heart' && (
      <path d="M12 20.5s-7-4.5-9-8.8C1.5 8.5 3.6 5 7 5c2 0 3.6 1.1 5 2.8C13.4 6.1 15 5 17 5c3.4 0 5.5 3.5 4 6.7-2 4.3-9 8.8-9 8.8Z" fill={SURFACE} />
    )}
    {kind === 'comment' && <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-4.8A8.5 8.5 0 1 1 21 11.5Z" />}
    {kind === 'share' && <path d="M22 3 11 14M22 3l-7 19-4-8-8-4 19-7Z" />}
    {kind === 'save' && <path d="M6 4h12v17l-6-4.2L6 21V4Z" />}
  </svg>
);

interface CameraShot {
  frame: number;
  focusX: number;
  focusY: number;
  scale: number;
  rotate?: number;
  damping?: number;
  stiffness?: number;
}

const useContinuousCamera = (frame: number, fps: number, shots: CameraShot[]) => {
  let focusX = shots[0].focusX;
  let focusY = shots[0].focusY;
  let scale = shots[0].scale;
  let rotate = shots[0].rotate ?? 0;

  for (let i = 1; i < shots.length; i++) {
    const prev = shots[i - 1];
    const curr = shots[i];
    const p = spring({
      frame: frame - curr.frame,
      fps,
      config: { damping: curr.damping ?? 18, stiffness: curr.stiffness ?? 110, mass: 0.9 },
    });
    focusX += (curr.focusX - prev.focusX) * p;
    focusY += (curr.focusY - prev.focusY) * p;
    scale += (curr.scale - prev.scale) * p;
    rotate += ((curr.rotate ?? 0) - (prev.rotate ?? 0)) * p;
  }

  return { focusX, focusY, scale, rotate };
};

interface ReelPhoneProps {
  frame: number;
  fps: number;
  scanProgress: number;
  perimeterPulse: number;
  rightButtonsPop: number[];
  rightEatProgress: number;
  bottomCaptionsProgress: number;
  bottomSwallowProgress: number;
  discRotation: number;
  topSafeGlow: number;
  topChopProgress: number;
  postcardOutlineProgress: number;
  healHeadline: number;
  healHero: number;
  healCta: number;
  solidSnap: number;
  peelProgress: number;
}

const ReelPhoneWorld: React.FC<ReelPhoneProps> = ({
  scanProgress,
  perimeterPulse,
  rightButtonsPop,
  rightEatProgress,
  bottomCaptionsProgress,
  bottomSwallowProgress,
  discRotation,
  topSafeGlow,
  topChopProgress,
  postcardOutlineProgress,
  healHeadline,
  healHero,
  healCta,
  solidSnap,
  peelProgress,
}) => {
  const outerOpacity = interpolate(peelProgress, [0.25, 0.85], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dangerZoneOpacity = interpolate(peelProgress, [0.55, 0.98], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rightPeelX = peelProgress * 460;
  const bottomPeelY = peelProgress * 480;
  const topPeelY = -peelProgress * 460;

  // Live on-camera staggered spring glide & compression from full-bleed -> inside SAFE_CORE postcard
  const headlineTop = interpolate(healHeadline, [0, 1], [104, SAFE_TOP + 92]);
  const headlineLeft = interpolate(healHeadline, [0, 1], [32, SAFE_LEFT + 18]);
  const headlineWidth = interpolate(healHeadline, [0, 1], [400, SAFE_W - 36]);
  const headlineScale = interpolate(healHeadline, [0, 1], [1, 0.74]);

  const heroTop = interpolate(healHero, [0, 1], [238, SAFE_TOP + 170]);
  const heroLeft = interpolate(healHero, [0, 1], [28, SAFE_LEFT + 24]);
  const heroWidth = interpolate(healHero, [0, 1], [408, SAFE_W - 48]);
  const heroHeight = interpolate(healHero, [0, 1], [344, 114]);

  const ctaTop = interpolate(healCta, [0, 1], [634, SAFE_TOP + 306]);
  const ctaLeft = interpolate(healCta, [0, 1], [48, SAFE_LEFT + 34]);
  const ctaWidth = interpolate(healCta, [0, 1], [368, SAFE_W - 68]);
  const ctaHeight = interpolate(healCta, [0, 1], [72, 54]);

  // Crisp solid royal-blue state switch (no lingering translucent cross-fade or double borders)
  const isSolidHealed = solidSnap >= 0.5;
  const badgePop = interpolate(solidSnap, [0.35, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ width: PHONE_W, height: PHONE_H, position: 'relative' }}>
      {/* Beat 7 "TOP SAFE?" callout pill positioned strictly ABOVE the phone header (>= 34px clearance, zero collision with BIG IDEA) */}
      {topSafeGlow > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: -88,
            left: '50%',
            transform: `translateX(-50%) translateY(${((1 - topSafeGlow) * 14).toFixed(1)}px) scale(${(0.92 + topSafeGlow * 0.08).toFixed(3)})`,
            height: 54,
            padding: '0 24px',
            borderRadius: 999,
            backgroundColor: SURFACE,
            border: `3.5px solid ${BLUE}`,
            boxShadow: '0 10px 26px rgba(37, 99, 235, 0.18)',
            opacity: topSafeGlow,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            whiteSpace: 'nowrap',
            zIndex: 18,
          }}
        >
          <ReelVectorIcon kind="shield" size={28} color={BLUE} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 800, color: BLUE, letterSpacing: '-0.02em' }}>
            TOP SAFE?
          </span>
        </div>
      )}

      {/* Outer 9:16 Phone Chassis (dissolves cleanly on Beat 11) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 48,
          backgroundColor: SURFACE,
          border: `5px solid ${INK}`,
          boxShadow: '0 26px 64px rgba(15, 23, 42, 0.14)',
          overflow: 'hidden',
          opacity: outerOpacity,
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 112,
            height: 24,
            borderRadius: 999,
            backgroundColor: INK,
            zIndex: 12,
          }}
        />

        {/* Subtle inner architectural grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(15,23,42,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.045) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
          }}
        />

        {/* Beat 1 horizontal hairline scan pulse */}
        {scanProgress > 0.01 && scanProgress < 0.99 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${(scanProgress * 100).toFixed(1)}%`,
              height: 4,
              backgroundColor: BLUE,
              boxShadow: '0 0 18px rgba(37, 99, 235, 0.45)',
              zIndex: 10,
            }}
          />
        )}

        {/* Beat 2 crimson perimeter trap warning */}
        {perimeterPulse > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 43,
              border: `${(18 * perimeterPulse).toFixed(1)}px solid rgba(220, 38, 38, ${(0.24 * perimeterPulse).toFixed(3)})`,
              pointerEvents: 'none',
              zIndex: 7,
            }}
          />
        )}

        {/* Beat 7 optimistic blue top-zone highlight (text-free so BIG IDEA is never overlapped) */}
        {topSafeGlow > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 92,
              backgroundColor: 'rgba(37, 99, 235, 0.12)',
              borderBottom: `4px dashed ${BLUE}`,
              opacity: topSafeGlow,
              zIndex: 8,
            }}
          />
        )}
      </div>

      {/* Red Danger Zones Layer (clips neatly to phone radius until peel begins, then flies outward off-screen) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 48,
          overflow: peelProgress > 0.02 ? 'visible' : 'hidden',
          pointerEvents: 'none',
          zIndex: 9,
        }}
      >
        {/* TOP CHOP (3:4 Profile Grid Crop) */}
        {topChopProgress > 0.01 && dangerZoneOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 150 * topChopProgress,
              backgroundColor: 'rgba(220, 38, 38, 0.22)',
              borderBottom: `4.5px solid ${RED}`,
              borderTopLeftRadius: 44,
              borderTopRightRadius: 44,
              opacity: dangerZoneOpacity,
              transform: `translateY(${topPeelY.toFixed(1)}px) rotate(${(-peelProgress * 6).toFixed(1)}deg)`,
            }}
          />
        )}

        {/* RIGHT RAIL (4 chunky buttons eating the right edge) */}
        {(rightEatProgress > 0.01 || rightButtonsPop[0] > 0.01) && dangerZoneOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 152,
              bottom: 266,
              right: 0,
              width: 126 * Math.max(rightEatProgress, rightButtonsPop[0] * 0.72),
              backgroundColor: rightEatProgress > 0.05 ? 'rgba(220, 38, 38, 0.22)' : RED_TINT,
              borderLeft: `4.5px solid ${RED}`,
              opacity: dangerZoneOpacity,
              transform: `translateX(${rightPeelX.toFixed(1)}px) rotate(${(peelProgress * 7).toFixed(1)}deg)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
            }}
          >
            {(['heart', 'comment', 'share', 'save'] as const).map((kind, i) => {
              const s = rightButtonsPop[i] ?? 0;
              return (
                <div
                  key={kind}
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: 999,
                    backgroundColor: RED,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${s.toFixed(3)})`,
                    boxShadow: '0 8px 20px rgba(220, 38, 38, 0.28)',
                  }}
                >
                  <ActionGlyph kind={kind} size={30} />
                </div>
              );
            })}
          </div>
        )}

        {/* BOTTOM THIRD (Captions + Spinning Audio Disc swallowing bottom) */}
        {(bottomCaptionsProgress > 0.01 || bottomSwallowProgress > 0.01) && dangerZoneOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 156 * bottomCaptionsProgress + 114 * bottomSwallowProgress,
              backgroundColor: bottomSwallowProgress > 0.05 ? 'rgba(220, 38, 38, 0.24)' : RED_TINT,
              borderTop: `4.5px solid ${RED}`,
              borderBottomLeftRadius: 44,
              borderBottomRightRadius: 44,
              opacity: dangerZoneOpacity,
              transform: `translateY(${bottomPeelY.toFixed(1)}px) rotate(${(peelProgress * 5).toFixed(1)}deg)`,
              padding: '26px 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '66%' }}>
              <div
                style={{
                  height: 24,
                  width: '100%',
                  borderRadius: 999,
                  backgroundColor: RED,
                  transform: `translateY(${((1 - bottomCaptionsProgress) * 24).toFixed(1)}px)`,
                }}
              />
              <div
                style={{
                  height: 24,
                  width: '78%',
                  borderRadius: 999,
                  backgroundColor: RED,
                  opacity: 0.78,
                  transform: `translateY(${((1 - bottomCaptionsProgress) * 32).toFixed(1)}px)`,
                }}
              />
              <div
                style={{
                  height: 18,
                  width: '54%',
                  borderRadius: 999,
                  backgroundColor: INK,
                  opacity: 0.5,
                  transform: `translateY(${((1 - bottomCaptionsProgress) * 40).toFixed(1)}px)`,
                }}
              />
            </div>

            {/* Spinning Audio Disc */}
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                backgroundColor: INK,
                border: `6px solid ${RED}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `rotate(${discRotation.toFixed(1)}deg) scale(${bottomCaptionsProgress.toFixed(3)})`,
                position: 'relative',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 64,
                  height: 64,
                  borderRadius: 999,
                  border: '3px dashed rgba(255,255,255,0.55)',
                }}
              />
              <div style={{ width: 24, height: 24, borderRadius: 999, backgroundColor: SURFACE }} />
            </div>
          </div>
        )}
      </div>

      {/* Surviving Royal-Blue SAFE CORE Postcard Container (crisp dashed target -> snaps to solid #2563EB with zero double borders) */}
      {postcardOutlineProgress > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: SAFE_TOP,
            left: SAFE_LEFT,
            width: SAFE_W,
            height: SAFE_H,
            borderRadius: 28,
            backgroundColor: isSolidHealed ? BLUE : 'transparent',
            border: isSolidHealed ? 'none' : `4px dashed ${BLUE}`,
            boxShadow: isSolidHealed
              ? `0 28px 68px rgba(37, 99, 235, ${(0.34 * solidSnap).toFixed(3)})`
              : 'none',
            opacity: postcardOutlineProgress,
            transform: isSolidHealed ? `scale(${(0.97 + solidSnap * 0.03).toFixed(3)})` : undefined,
            zIndex: isSolidHealed ? 11 : 4,
          }}
        />
      )}

      {/* Checkmark + SAFE CORE title emerging cleanly inside the solid royal-blue postcard */}
      {badgePop > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: SAFE_TOP + 24,
            left: SAFE_LEFT + 22,
            width: SAFE_W - 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            opacity: badgePop,
            transform: `scale(${(0.8 + badgePop * 0.2).toFixed(3)})`,
            zIndex: 14,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: SURFACE,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ReelVectorIcon kind="check" size={24} color={BLUE} />
          </div>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 800,
              color: SURFACE,
              letterSpacing: '-0.02em',
            }}
          >
            SAFE CORE
          </span>
        </div>
      )}

      {/* LIVE FULL-BLEED REEL CONTENT -> PHYSICALLY GLIDES & COMPRESSES INTO SAFE CORE, THEN SNAPS CRISP ON SOLID BLUE! */}
      {/* 1. Headline Block */}
      <div
        style={{
          position: 'absolute',
          top: headlineTop,
          left: headlineLeft,
          width: headlineWidth,
          padding: isSolidHealed ? '6px 12px' : '16px 22px',
          borderRadius: 20,
          backgroundColor: isSolidHealed ? 'transparent' : BLUE_TINT,
          border: isSolidHealed ? 'none' : `3px solid ${BLUE}`,
          transform: `scale(${headlineScale.toFixed(3)})`,
          transformOrigin: 'center center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: isSolidHealed ? 13 : 5,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 44,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: isSolidHealed ? SURFACE : INK,
            lineHeight: 1.05,
            whiteSpace: 'nowrap',
          }}
        >
          BIG IDEA
        </span>
      </div>

      {/* 2. Hero Focal Graphic Block */}
      <div
        style={{
          position: 'absolute',
          top: heroTop,
          left: heroLeft,
          width: heroWidth,
          height: heroHeight,
          borderRadius: 24,
          backgroundColor: isSolidHealed ? 'transparent' : '#EFF6FF',
          border: isSolidHealed ? 'none' : `3.5px solid ${BLUE}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isSolidHealed ? 14 : 20,
          overflow: 'hidden',
          zIndex: isSolidHealed ? 13 : 5,
        }}
      >
        <div
          style={{
            width: interpolate(healHero, [0, 1], [108, 56]),
            height: interpolate(healHero, [0, 1], [108, 56]),
            borderRadius: 999,
            backgroundColor: isSolidHealed ? SURFACE : BLUE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width={interpolate(healHero, [0, 1], [44, 24])}
            height={interpolate(healHero, [0, 1], [44, 24])}
            viewBox="0 0 24 24"
            fill={isSolidHealed ? BLUE : SURFACE}
          >
            <path d="M7 4.5v15l13-7.5-13-7.5Z" />
          </svg>
        </div>
        <div
          style={{
            width: '66%',
            height: interpolate(healHero, [0, 1], [16, 10]),
            borderRadius: 999,
            backgroundColor: isSolidHealed ? SURFACE : BLUE,
            opacity: isSolidHealed ? 0.92 : 0.85,
          }}
        />
      </div>

      {/* 3. Bottom CTA Pill */}
      <div
        style={{
          position: 'absolute',
          top: ctaTop,
          left: ctaLeft,
          width: ctaWidth,
          height: ctaHeight,
          borderRadius: 999,
          backgroundColor: isSolidHealed ? SURFACE : INK,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: isSolidHealed ? 13 : 5,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: interpolate(healCta, [0, 1], [32, 26]),
            fontWeight: 800,
            letterSpacing: '0.02em',
            color: isSolidHealed ? BLUE : SURFACE,
            whiteSpace: 'nowrap',
          }}
        >
          WATCH NOW
        </span>
      </div>
    </div>
  );
};

export const RFV501Minimalistic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const c2Start = manifest.clips[1].startFrame; // 102
  const c3Start = manifest.clips[2].startFrame; // 201
  const c4Start = manifest.clips[3].startFrame; // 296
  const c5Start = manifest.clips[4].startFrame; // 340
  const c6Start = manifest.clips[5].startFrame; // 436

  const fHalf = findWordFrame(0, 'half', 13);
  const fLie = findWordFrame(0, 'lie', 88);
  const fFour = findWordFrame(1, 'four', 133);
  const fButtons = findWordFrame(1, 'buttons', 152);
  const fEat = findWordFrame(1, 'eat', 164);
  const fSpinning = findWordFrame(2, 'spinning', 223);
  const fSwallow = findWordFrame(2, 'swallow', 248);
  const fTop = findWordFrame(3, 'top', 315);
  const fChops = findWordFrame(4, 'chops', 399);
  const fPostcard = findWordFrame(5, 'postcard', 476);
  const fMiddle = findWordFrame(5, 'middle', 497);
  const fSurvives = findWordFrame(5, 'survives', 510);

  const sfxEvents = [
    { frame: fHalf, sfx: 'pop' as const, volume: 0.12 },
    { frame: c2Start, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: c3Start, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: fChops, sfx: 'click' as const, volume: 0.13 },
    { frame: fSurvives, sfx: 'pop' as const, volume: 0.13 },
  ];

  // ONE continuous spatial camera across 12 rhythmic beats on the open studio grid (every hold 1.47s..1.87s, changing outer silhouette, scale & tilt)
  const camera = useContinuousCamera(frame, fps, [
    { frame: 0, focusX: 0, focusY: 0, scale: 0.86, rotate: 0 },
    { frame: 4, focusX: 0, focusY: 0, scale: 0.94, rotate: 0, damping: 16, stiffness: 140 },
    { frame: 52, focusX: 0, focusY: 8, scale: 1.08, rotate: 1.8, damping: 17, stiffness: 115 },
    { frame: c2Start, focusX: 86, focusY: -6, scale: 1.24, rotate: -3.4, damping: 16, stiffness: 120 },
    { frame: fButtons, focusX: 32, focusY: 0, scale: 0.98, rotate: -1.2, damping: 17, stiffness: 115 },
    { frame: c3Start, focusX: -14, focusY: 50, scale: 1.2, rotate: 2.6, damping: 16, stiffness: 120 },
    { frame: fSwallow, focusX: 0, focusY: 16, scale: 0.96, rotate: 0.8, damping: 17, stiffness: 115 },
    { frame: c4Start, focusX: 0, focusY: -56, scale: 1.16, rotate: -2.2, damping: 16, stiffness: 125 },
    { frame: c5Start, focusX: 0, focusY: 0, scale: 1.02, rotate: 0, damping: 16, stiffness: 115 },
    { frame: 392, focusX: 0, focusY: -105, scale: 1.24, rotate: 1.2, damping: 16, stiffness: 120 },
    { frame: c6Start, focusX: 0, focusY: 0, scale: 0.96, rotate: 0, damping: 16, stiffness: 115 },
    { frame: fMiddle - 5, focusX: SAFE_CX, focusY: SAFE_CY, scale: 1.38, rotate: 0, damping: 15, stiffness: 120 },
    { frame: 540, focusX: SAFE_CX, focusY: SAFE_CY, scale: 1.58, rotate: 0, damping: 16, stiffness: 105 },
  ]);

  // Beat-anchored kinetic animation drivers
  const scanProgress = interpolate(frame, [fHalf, fHalf + 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const perimeterPulse =
    spring({ frame: frame - fLie, fps, config: { damping: 14, stiffness: 170 } }) *
    (1 - spring({ frame: frame - c2Start, fps, config: { damping: 18, stiffness: 140 } }));

  const rightButtonsPop = [0, 1, 2, 3].map((i) =>
    spring({ frame: frame - (fFour + i * 4), fps, config: { damping: 12, stiffness: 210 } }),
  );
  const rightEatProgress = spring({ frame: frame - fEat, fps, config: { damping: 15, stiffness: 155 } });

  const bottomCaptionsProgress = spring({ frame: frame - c3Start, fps, config: { damping: 15, stiffness: 160 } });
  const bottomSwallowProgress = spring({ frame: frame - fSwallow, fps, config: { damping: 15, stiffness: 150 } });
  const discRotation = interpolate(frame, [fSpinning - 12, c6Start], [0, 960], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const topSafeGlow =
    spring({ frame: frame - fTop, fps, config: { damping: 14, stiffness: 175 } }) *
    (1 - spring({ frame: frame - c5Start, fps, config: { damping: 18, stiffness: 160 } }));

  // 3x2 Instagram Profile Grid morph + directional motion-blurred whip-pan
  const gridEnter = spring({ frame: frame - c5Start, fps, config: { damping: 16, stiffness: 125 } });
  const gridExit = spring({ frame: frame - c6Start, fps, config: { damping: 16, stiffness: 130 } });
  const gridActive = Math.max(0, gridEnter * (1 - gridExit));

  const whipInImpulse = interpolate(frame, [c5Start - 2, c5Start + 2, c5Start + 10], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const whipOutImpulse = interpolate(frame, [c6Start - 2, c6Start + 2, c6Start + 10], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const whipPanX = whipInImpulse * -120 + whipOutImpulse * 110;
  const whipBlurPx = Math.max(whipInImpulse, whipOutImpulse) * 5.5;

  const topChopProgress = spring({ frame: frame - fChops, fps, config: { damping: 14, stiffness: 185 } });

  // Act 4: Dashed postcard target -> red danger zones peel outward as elements glide in -> crisp solid royal-blue snap
  const postcardOutlineProgress = spring({ frame: frame - fPostcard, fps, config: { damping: 15, stiffness: 160 } });
  const healHeadline = spring({ frame: frame - fMiddle, fps, config: { damping: 14, stiffness: 175 } });
  const healHero = spring({ frame: frame - (fMiddle + 4), fps, config: { damping: 14, stiffness: 170 } });
  const healCta = spring({ frame: frame - (fMiddle + 8), fps, config: { damping: 14, stiffness: 165 } });
  const peelProgress = spring({ frame: frame - (fMiddle - 2), fps, config: { damping: 16, stiffness: 130 } });
  const solidSnap = interpolate(frame, [fSurvives, fSurvives + 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // SOFT_SELL subtle ~1.5s (45f: frames 388..433) domain cameo pill
  const cameoVisible = frame >= 388 && frame <= 433;
  const cameoP = spring({ frame: frame - 388, fps, config: { damping: 16, stiffness: 185 } });

  // Phone morph transform into slot 1 (top-center) of the 3x2 Profile Grid
  const phoneGridY = gridActive * -178;
  const phoneGridScale = 1 - gridActive * 0.455;

  const siblingSlots = [
    { idx: 0, x: -272, y: -178 },
    { idx: 2, x: 272, y: -178 },
    { idx: 3, x: -272, y: 178 },
    { idx: 4, x: 0, y: 178 },
    { idx: 5, x: 272, y: 178 },
  ];

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={sfxEvents}
        />

        {/* Open Studio Grid Spatial Stage (y = 510..1510, zero static clipping box) */}
        <AbsoluteFill style={{ left: 0, top: 510, width: 1080, height: 1000, overflow: 'visible' }}>
          {/* Unified Open-Canvas World Camera */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translate3d(${whipPanX.toFixed(1)}px, 0px, 0) scale(${camera.scale.toFixed(4)}) rotate(${camera.rotate.toFixed(2)}deg) translate3d(${(-camera.focusX).toFixed(1)}px, ${(-camera.focusY).toFixed(1)}px, 0)`,
              transformOrigin: 'center center',
              filter: whipBlurPx > 0.15 ? `blur(${whipBlurPx.toFixed(1)}px)` : undefined,
            }}
          >
            {/* Surrounding 5 tiles of the 3x2 Instagram Profile Grid (materialize seamlessly around the phone) */}
            {gridActive > 0.01 &&
              siblingSlots.map(({ idx, x, y }) => {
                const tileChop = spring({ frame: frame - (fChops + idx * 3), fps, config: { damping: 14, stiffness: 190 } });
                const tileScale = 0.82 + gridActive * 0.18;
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      width: 248,
                      height: 332,
                      borderRadius: 24,
                      border: `3.5px solid ${INK}`,
                      backgroundColor: CANVAS_BG,
                      overflow: 'hidden',
                      opacity: gridActive,
                      transform: `translate3d(${x}px, ${y}px, 0) scale(${tileScale.toFixed(3)})`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '22px 20px',
                    }}
                  >
                    <div style={{ width: '80%', height: 20, borderRadius: 999, backgroundColor: INK }} />
                    <div style={{ width: '76%', height: 112, borderRadius: 16, backgroundColor: '#E2E8F0' }} />
                    <div style={{ width: '68%', height: 22, borderRadius: 999, backgroundColor: SLATE, opacity: 0.65 }} />
                    {/* 3:4 top & bottom crop shutters */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 70 * tileChop,
                        backgroundColor: 'rgba(220, 38, 38, 0.84)',
                        borderBottom: tileChop > 0.05 ? `4px solid ${RED}` : 'none',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 64 * tileChop,
                        backgroundColor: 'rgba(220, 38, 38, 0.84)',
                        borderTop: tileChop > 0.05 ? `4px solid ${RED}` : 'none',
                      }}
                    />
                  </div>
                );
              })}

            {/* Persistent Hero Phone (also serves as Center-Top tile of 3x2 Grid!) */}
            <div
              style={{
                transform: `translate3d(0px, ${phoneGridY.toFixed(1)}px, 0) scale(${phoneGridScale.toFixed(4)})`,
                transformOrigin: 'center center',
                zIndex: 6,
              }}
            >
              <ReelPhoneWorld
                frame={frame}
                fps={fps}
                scanProgress={scanProgress}
                perimeterPulse={perimeterPulse}
                rightButtonsPop={rightButtonsPop}
                rightEatProgress={rightEatProgress}
                bottomCaptionsProgress={bottomCaptionsProgress}
                bottomSwallowProgress={bottomSwallowProgress}
                discRotation={discRotation}
                topSafeGlow={topSafeGlow}
                topChopProgress={topChopProgress}
                postcardOutlineProgress={postcardOutlineProgress}
                healHeadline={healHeadline}
                healHero={healHero}
                healCta={healCta}
                solidSnap={solidSnap}
                peelProgress={peelProgress}
              />
            </div>
          </div>

          {/* SOFT_SELL subtle ~1.5s (45f: frames 388..433) domain cameo pill */}
          {cameoVisible && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 22,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 20,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 28px',
                  borderRadius: 999,
                  backgroundColor: SURFACE,
                  border: `3.5px solid ${INK}`,
                  transform: `translateY(${((1 - cameoP) * 20).toFixed(1)}px)`,
                  boxShadow: '0 12px 28px rgba(15, 23, 42, 0.12)',
                }}
              >
                <ReelVectorIcon kind="crop" size={26} color={BLUE} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: INK, letterSpacing: '-0.01em' }}>
                  safezonecrop.com
                </span>
              </div>
            </div>
          )}
        </AbsoluteFill>

        <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={3} />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

export const RFV501MinimalisticCover: React.FC = () => (
  <GridCoverFrame
    styleId={STYLE_ID}
    kicker="9:16 SCREEN PARADOX"
    headline="HALF YOUR SCREEN IS A LIE"
    accentWord="LIE"
    visualNode={
      <div style={{ transform: 'scale(0.68)', transformOrigin: 'center center' }}>
        <ReelPhoneWorld
          frame={520}
          fps={30}
          scanProgress={0}
          perimeterPulse={0}
          rightButtonsPop={[1, 1, 1, 1]}
          rightEatProgress={1}
          bottomCaptionsProgress={1}
          bottomSwallowProgress={1}
          discRotation={35}
          topSafeGlow={0}
          topChopProgress={1}
          postcardOutlineProgress={1}
          healHeadline={1}
          healHero={1}
          healCta={1}
          solidSnap={1}
          peelProgress={0}
        />
      </div>
    }
  />
);
