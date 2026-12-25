import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

const DOMAIN = 'safezonecrop.com';
const CLICK_FRAME = 72;

const HANDLE_CORNERS: Array<React.CSSProperties> = [
  { top: -5, left: -5 },
  { top: -5, right: -5 },
  { bottom: -5, left: -5 },
  { bottom: -5, right: -5 },
];

const renderCornerHandles = (color: string, size = 9) =>
  HANDLE_CORNERS.map((pos, idx) => (
    <span
      key={idx}
      style={{
        position: 'absolute',
        width: size,
        height: size,
        backgroundColor: color,
        pointerEvents: 'none',
        ...pos,
      }}
    />
  ));

export const Scene05: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES.minimalistic;

  // 0 = 9:16 outer ring, 1 = 3:4 middle ring, 2 = 1:1 inner safe core (period 11 guarantees active visual delta across every 0.5s sample)
  const activeZoneIndex = Math.floor(localFrame / 11) % 3;
  const isSubmitted = localFrame >= CLICK_FRAME;

  const enterCard1 = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 205, mass: 0.58 },
  });

  const enterCard2 = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 18, stiffness: 200, mass: 0.6 },
  });

  const submitPop = isSubmitted
    ? spring({
        frame: localFrame - CLICK_FRAME,
        fps,
        config: { damping: 15, stiffness: 240, mass: 0.52 },
      })
    : 0;

  const typedChars = Math.min(
    DOMAIN.length,
    Math.max(
      1,
      Math.floor(
        interpolate(localFrame, [2, 20], [1, DOMAIN.length], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      ),
    ),
  );
  const caretOn = Math.floor(localFrame / 10) % 2 === 0;

  const ctaPressScale =
    localFrame >= CLICK_FRAME && localFrame <= CLICK_FRAME + 10
      ? interpolate(
          localFrame,
          [CLICK_FRAME, CLICK_FRAME + 3, CLICK_FRAME + 7, CLICK_FRAME + 10],
          [1, 0.94, 1.02, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          },
        )
      : 1;

  const ctaDepressed = localFrame >= CLICK_FRAME && localFrame <= CLICK_FRAME + 5;

  const outerActive = activeZoneIndex === 0;
  const midActive = activeZoneIndex === 1;
  const innerActive = activeZoneIndex === 2;

  return (
    <SceneFrame align="stretch" paddingRight={40}>
      <div
        style={{
          width: 872,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        {/* 1) Hero Architectural URL Bar Card with Right-Side Royal-Blue 'Preview ->' CTA Button */}
        <div
          style={{
            width: '100%',
            borderRadius: 28,
            backgroundColor: tokens.surfaceBg,
            border: `3px solid ${tokens.accent}`,
            boxShadow: tokens.cardShadow,
            padding: '24px 28px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            opacity: 0.88 + 0.12 * enterCard1,
            transform: `translateY(${(1 - enterCard1) * 14}px)`,
          }}
        >
          {/* Left-grouped overline keeps top-right lane 100% open for cursor approach */}
          <div
            style={{
              height: 28,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <ReelVectorIcon kind="globe" size={18} color={tokens.accent} strokeWidth={2.4} />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '0.11em',
                textTransform: 'uppercase',
                color: tokens.mutedInk,
              }}
            >
              OPEN IN BROWSER
            </span>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                backgroundColor: tokens.accentSoft,
                color: tokens.accent,
                fontFamily: REEL_FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              SAFE-CUT PREVIEW
            </span>
          </div>

          {/* URL Input Field + Right-Side Royal-Blue 'Preview ->' Action Button */}
          <div
            style={{
              height: 90,
              borderRadius: 20,
              backgroundColor: tokens.surfaceAltBg,
              border: `2px solid ${isSubmitted ? tokens.accent : tokens.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 12px 0 22px',
              boxSizing: 'border-box',
              gap: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 13,
                minWidth: 0,
              }}
            >
              <ReelVectorIcon kind="crop" size={30} color={tokens.accent} strokeWidth={2.5} />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 40,
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: tokens.ink,
                  whiteSpace: 'nowrap',
                }}
              >
                {DOMAIN.slice(0, typedChars)}
              </span>
              <span
                style={{
                  width: 3.5,
                  height: 42,
                  borderRadius: 2,
                  backgroundColor: tokens.accent,
                  opacity: caretOn ? 1 : 0.16,
                  flexShrink: 0,
                }}
              />
            </div>

            {/* Crisp Royal-Blue 'Preview ->' Submit CTA Button */}
            <div
              style={{
                width: 192,
                height: 66,
                borderRadius: 14,
                backgroundColor: ctaDepressed ? '#1D4ED8' : tokens.accent,
                border: '2px solid #1E40AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                flexShrink: 0,
                boxSizing: 'border-box',
                transform: `scale(${ctaPressScale})`,
                transformOrigin: 'center center',
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 24,
                  fontWeight: 760,
                  letterSpacing: '-0.018em',
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                }}
              >
                Preview
              </span>
              <ReelVectorIcon kind="arrow-right" size={20} color="#FFFFFF" strokeWidth={2.6} />
            </div>
          </div>

          {/* Unobstructed left-aligned tagline (ends well left of x=670px cursor lane) */}
          <div
            style={{
              height: 30,
              display: 'flex',
              alignItems: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 25,
              fontWeight: 560,
              color: tokens.mutedInk,
              letterSpacing: '-0.015em',
            }}
          >
            Preview 9:16, 3:4 &amp; 1:1 safe zones before posting
          </div>
        </div>

        {/* 2) Consolidated Non-Redundant Nested 9:16 / 3:4 / 1:1 Crop-Frame Preview Stage */}
        <div
          style={{
            width: '100%',
            borderRadius: 28,
            backgroundColor: tokens.surfaceBg,
            border: `2.5px solid ${isSubmitted ? tokens.accent : tokens.surfaceBorder}`,
            boxShadow: tokens.cardShadow,
            padding: '22px 28px 24px 28px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            opacity: 0.88 + 0.12 * enterCard2,
            transform: `translateY(${(1 - enterCard2) * 16}px)`,
          }}
        >
          {/* Card Header (all right labels strictly <= x=928px, clear of x=955px IG rail) */}
          <div
            style={{
              height: 44,
              paddingBottom: 14,
              borderBottom: '1.5px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  backgroundColor: '#EFF6FF',
                  border: '1.5px solid #BFDBFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ReelVectorIcon kind="layers" size={20} color={tokens.accent} strokeWidth={2.3} />
              </div>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 23,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: tokens.ink,
                }}
              >
                Nested Crop-Frame Stage
              </span>
            </div>

            <div
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                backgroundColor: isSubmitted ? '#DCFCE7' : '#EFF6FF',
                border: `1.8px solid ${isSubmitted ? '#16A34A' : '#93C5FD'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                transform: isSubmitted ? `scale(${0.94 + 0.06 * submitPop})` : 'scale(1)',
              }}
            >
              <ReelVectorIcon
                kind={isSubmitted ? 'check' : 'eye'}
                size={16}
                color={isSubmitted ? '#15803D' : tokens.accent}
                strokeWidth={2.6}
              />
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                  color: isSubmitted ? '#15803D' : tokens.accent,
                  whiteSpace: 'nowrap',
                }}
              >
                {isSubmitted ? 'SAFE CUT VERIFIED' : 'LIVE BOUNDARY SCAN'}
              </span>
            </div>
          </div>

          {/* Concentric 9:16 -> 3:4 -> 1:1 CAD Safe-Zone Viewport */}
          <div
            style={{
              width: '100%',
              height: 396,
              borderRadius: 22,
              backgroundColor: '#F8FAFC',
              border: '1.5px solid #E2E8F0',
              position: 'relative',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            {/* Outer Frame: 9:16 Reels HUD */}
            <div
              style={{
                position: 'absolute',
                left: 22,
                right: 22,
                top: 16,
                bottom: 16,
                borderRadius: 4,
                backgroundColor: outerActive ? '#DBEAFE' : '#FFFFFF',
                border: outerActive
                  ? `2.5px solid ${tokens.accent}`
                  : isSubmitted
                    ? '2px solid #93C5FD'
                    : '2px dashed #94A3B8',
                boxSizing: 'border-box',
              }}
            >
              {(outerActive || isSubmitted) && renderCornerHandles(tokens.accent, 9)}

              <div
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 16,
                  right: 16,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    padding: '4px 11px',
                    borderRadius: 8,
                    backgroundColor: outerActive ? tokens.accent : '#EFF6FF',
                    color: outerActive ? '#FFFFFF' : '#1E40AF',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                  }}
                >
                  9:16 REELS HUD
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: outerActive ? '#1E40AF' : '#64748B',
                  }}
                >
                  TOP 245 · BOT 390 CLEAR
                </span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 0,
                  right: 0,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: outerActive ? '#1E40AF' : '#94A3B8',
                }}
              >
                1080 × 1920 VERTICAL MASTER
              </div>
            </div>

            {/* Middle Frame: 3:4 Profile Grid */}
            <div
              style={{
                position: 'absolute',
                left: 62,
                right: 62,
                top: 64,
                bottom: 48,
                borderRadius: 4,
                backgroundColor: midActive ? '#DBEAFE' : '#F8FAFC',
                border: midActive
                  ? `2.5px solid ${tokens.accent}`
                  : isSubmitted
                    ? '2px solid #60A5FA'
                    : '2px dashed #64748B',
                boxSizing: 'border-box',
              }}
            >
              {(midActive || isSubmitted) && renderCornerHandles(tokens.accent, 9)}

              <div
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 16,
                  right: 16,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    padding: '4px 11px',
                    borderRadius: 8,
                    backgroundColor: midActive ? tokens.accent : '#EFF6FF',
                    color: midActive ? '#FFFFFF' : '#1E40AF',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                  }}
                >
                  3:4 PROFILE GRID
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: midActive ? '#1E40AF' : '#64748B',
                  }}
                >
                  240PX GRID CROP SAFE
                </span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 0,
                  right: 0,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: midActive ? '#1E40AF' : '#94A3B8',
                }}
              >
                1080 × 1440 COVER BOUNDS
              </div>
            </div>

            {/* Inner Safe Core: 1:1 Square Feed + Centered Safe Headline Preview */}
            <div
              style={{
                position: 'absolute',
                left: 104,
                right: 104,
                top: 114,
                bottom: 82,
                borderRadius: 4,
                backgroundColor: innerActive ? '#DBEAFE' : '#FFFFFF',
                border: `2.5px solid ${tokens.accent}`,
                boxSizing: 'border-box',
                padding: '14px 22px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {renderCornerHandles(tokens.accent, 10)}

              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    padding: '4px 11px',
                    borderRadius: 8,
                    backgroundColor: innerActive ? tokens.accent : '#EFF6FF',
                    color: innerActive ? '#FFFFFF' : '#1E40AF',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                  }}
                >
                  1:1 SQUARE SAFE
                </span>

                <div
                  style={{
                    padding: '4px 11px',
                    borderRadius: 999,
                    backgroundColor: isSubmitted ? '#DCFCE7' : '#EFF6FF',
                    border: `1.5px solid ${isSubmitted ? '#16A34A' : '#93C5FD'}`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ReelVectorIcon
                    kind="check"
                    size={14}
                    color={isSubmitted ? '#15803D' : tokens.accent}
                    strokeWidth={2.7}
                  />
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                      color: isSubmitted ? '#15803D' : tokens.accent,
                    }}
                  >
                    {isSubmitted ? '0 PX CLIPPED' : 'CENTER LOCKED'}
                  </span>
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 33,
                    fontWeight: 850,
                    letterSpacing: '-0.028em',
                    lineHeight: 1.08,
                    color: tokens.ink,
                  }}
                >
                  14 / 14 Reels Titles Clear
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 19,
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    color: '#475569',
                  }}
                >
                  Centered headline &amp; proof survive every feed crop
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Arcs cleanly from open upper-right grid onto the royal-blue 'Preview ->' CTA button (never crossing subtitle or caret) */}
      <CurvedVectorCursor
        fromX={842}
        fromY={34}
        toX={796}
        toY={224}
        moveStartFrame={48}
        moveDurationFrames={20}
        clickFrame={CLICK_FRAME}
        accentColor="#2563EB"
        hideAfterFrame={106}
      />
    </SceneFrame>
  );
};
