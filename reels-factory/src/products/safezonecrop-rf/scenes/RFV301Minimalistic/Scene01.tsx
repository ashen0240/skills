import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

const TOKENS = REEL_STYLES.minimalistic;
const RAIL_DISC_INDICES = [0, 1, 2] as const;

export const Scene01: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCut = localFrame >= 54;

  // Frame 4 ('Platform') crisp tactile micro-pop on already-mounted stage elements
  const platformBeat =
    localFrame >= 4
      ? interpolate(localFrame - 4, [0, 4, 12], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Across localFrame 16..50 ('buttons quietly'), royal-blue HUD masks creep inward smoothly
  const creepLinear = interpolate(localFrame, [16, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const creepEase = creepLinear * creepLinear * (3 - 2 * creepLinear);

  const maskVisibleOpacity = interpolate(localFrame, [16, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // At localFrame 54 (2f before 'cut' at 56), clamp all three HUD masks hard via spring
  const clampSpring = isCut
    ? spring({
        frame: localFrame - 54,
        fps,
        config: { damping: 14, stiffness: 280, mass: 0.55 },
      })
    : 0;

  const tagPop = isCut
    ? spring({
        frame: localFrame - 54,
        fps,
        config: { damping: 13, stiffness: 300, mass: 0.5 },
      })
    : 0;

  const pillPunch = isCut
    ? interpolate(localFrame - 54, [0, 3, 10], [1, 1.055, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1 + platformBeat * 0.02;

  const playDiscScale = isCut
    ? interpolate(localFrame - 54, [0, 3, 11], [1, 0.92, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1 + platformBeat * 0.065;

  const topMaskHeight = 64 * creepEase + 44 * clampSpring; // 0 -> 64px -> 108px
  const bottomMaskHeight = 96 * creepEase + 72 * clampSpring; // 0 -> 96px -> 168px
  const rightRailTranslateX = (1 - creepEase) * 88; // 88px -> 0px
  const rightRailWidth = 86 + 6 * clampSpring; // 86px -> 92px clamp

  const maskFill = isCut ? 'rgba(220, 38, 38, 0.18)' : 'rgba(37, 99, 235, 0.16)';
  const maskCutBorder = isCut ? '3.5px solid #DC2626' : '2.5px solid #2563EB';
  const maskHatchStroke = isCut ? 'rgba(220, 38, 38, 0.16)' : 'rgba(37, 99, 235, 0.14)';

  const discFill = isCut ? 'rgba(220, 38, 38, 0.22)' : 'rgba(37, 99, 235, 0.20)';
  const discBorder = isCut ? '2.5px solid #DC2626' : '2.5px solid #2563EB';

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="soft-rise"
      exitTransition="zoom-in"
      sceneDurationInFrames={69}
    >
      <div
        style={{
          width: 852,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* 1) Top Grid-Native Pill (active from localFrame 0) */}
        <div
          style={{
            height: 74,
            padding: '0 30px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: isCut ? '3px solid #DC2626' : '2.5px solid #2563EB',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            boxSizing: 'border-box',
            transform: `scale(${pillPunch.toFixed(4)})`,
          }}
        >
          <ReelVectorIcon
            kind={isCut ? 'crop' : 'reels'}
            size={30}
            color={isCut ? '#DC2626' : '#2563EB'}
            strokeWidth={2.4}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 34,
              fontWeight: 820,
              letterSpacing: '-0.03em',
              color: '#0F172A',
              lineHeight: 1,
            }}
          >
            {isCut ? 'HUD Cut' : 'Your Reel'}
          </span>
        </div>

        {/* 2) Hero Stage Visual — Tall 9:16 Mini-Phone Shaded HUD Mask Card */}
        <div
          style={{
            width: 392,
            height: 660,
            borderRadius: 38,
            backgroundColor: '#FFFFFF',
            border: '3px solid #0F172A',
            boxShadow: '0 14px 34px rgba(15, 23, 42, 0.08)',
            position: 'relative',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* SVG Hatch Pattern Definition for Shaded HUD Obstruction Masks */}
          <svg width={0} height={0} style={{ position: 'absolute' }}>
            <defs>
              <pattern
                id="scene01-hud-hatch"
                width={14}
                height={14}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={14}
                  stroke={maskHatchStroke}
                  strokeWidth={2}
                />
              </pattern>
            </defs>
          </svg>

          {/* Soft #EFF6FF Inner Frame */}
          <div
            style={{
              position: 'absolute',
              inset: 14,
              borderRadius: 26,
              backgroundColor: '#EFF6FF',
              border: '1.5px solid #DBEAFE',
              boxSizing: 'border-box',
            }}
          />

          {/* Top Phone Speaker Capsule (pure vector cue, zero text) */}
          <div
            style={{
              position: 'absolute',
              top: 22,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 64,
              height: 6,
              borderRadius: 999,
              backgroundColor: '#CBD5E1',
            }}
          />

          {/* Top Bar 'HEADLINE' (top: 52px, visibly shaded over when top mask clamps to 108px) */}
          <div
            style={{
              position: 'absolute',
              top: 52,
              left: 36,
              right: 36,
              height: 52,
              borderRadius: 14,
              backgroundColor: '#FFFFFF',
              border: `2px solid ${isCut ? '#FECACA' : '#BFDBFE'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 34,
                fontWeight: 850,
                letterSpacing: '-0.03em',
                color: TOKENS.ink,
                lineHeight: 1,
              }}
            >
              HEADLINE
            </span>
          </div>

          {/* Centered 96px #DBEAFE Play Disc */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 96,
              height: 96,
              borderRadius: '50%',
              backgroundColor: '#DBEAFE',
              border: '2.5px solid #2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              transform: `translate(-50%, -50%) scale(${playDiscScale.toFixed(4)})`,
              boxShadow: '0 8px 22px rgba(37, 99, 235, 0.12)',
            }}
          >
            <ReelVectorIcon kind="reels" size={44} color="#2563EB" strokeWidth={2.3} />
          </div>

          {/* Bottom #2563EB Pill 'CTA' (bottom: 52px, visibly shaded over when bottom mask clamps to 168px) */}
          <div
            style={{
              position: 'absolute',
              bottom: 52,
              left: '50%',
              transform: 'translateX(-50%)',
              height: 60,
              padding: '0 46px',
              borderRadius: 999,
              backgroundColor: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(37, 99, 235, 0.20)',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 32,
                fontWeight: 850,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
                lineHeight: 1,
              }}
            >
              CTA
            </span>
          </div>

          {/* Shaded Top HUD Obstruction Mask (0 -> 64px across 16..50, clamps -> 108px at 54) */}
          {maskVisibleOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: topMaskHeight,
                backgroundColor: maskFill,
                borderBottom: maskCutBorder,
                opacity: maskVisibleOpacity,
                boxSizing: 'border-box',
                overflow: 'hidden',
                zIndex: 6,
              }}
            >
              <svg width="100%" height="100%" style={{ display: 'block' }}>
                <rect width="100%" height="100%" fill="url(#scene01-hud-hatch)" />
              </svg>
            </div>
          )}

          {/* Shaded Right 3-Disc Button Rail Mask (translateX 88px -> 0px, width 86px -> 92px, 3 geometric 40px circles) */}
          {maskVisibleOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 196,
                right: 0,
                width: rightRailWidth,
                height: 268,
                borderTopLeftRadius: 24,
                borderBottomLeftRadius: 24,
                backgroundColor: maskFill,
                borderLeft: maskCutBorder,
                borderTop: maskCutBorder,
                borderBottom: maskCutBorder,
                transform: `translateX(${rightRailTranslateX.toFixed(2)}px)`,
                opacity: maskVisibleOpacity,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 22,
                boxSizing: 'border-box',
                overflow: 'hidden',
                zIndex: 7,
              }}
            >
              <svg
                width="100%"
                height="100%"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                <rect width="100%" height="100%" fill="url(#scene01-hud-hatch)" />
              </svg>
              {RAIL_DISC_INDICES.map((discIdx) => {
                const discPop = isCut
                  ? spring({
                      frame: Math.max(0, localFrame - 54 - discIdx),
                      fps,
                      config: { damping: 14, stiffness: 280 },
                    })
                  : 0;
                return (
                  <div
                    key={discIdx}
                    style={{
                      position: 'relative',
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: discFill,
                      border: discBorder,
                      boxSizing: 'border-box',
                      transform: `scale(${(1 + discPop * 0.08).toFixed(4)})`,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Shaded Bottom Drawer HUD Obstruction Mask (0 -> 96px across 16..50, clamps -> 168px at 54) */}
          {maskVisibleOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: bottomMaskHeight,
                backgroundColor: maskFill,
                borderTop: maskCutBorder,
                opacity: maskVisibleOpacity,
                boxSizing: 'border-box',
                overflow: 'hidden',
                zIndex: 6,
              }}
            >
              <svg width="100%" height="100%" style={{ display: 'block' }}>
                <rect width="100%" height="100%" fill="url(#scene01-hud-hatch)" />
              </svg>
            </div>
          )}

          {/* Clamped '-40%' Loss Tag popping at localFrame 54 */}
          {isCut && (
            <div
              style={{
                position: 'absolute',
                top: 156,
                left: '50%',
                transform: `translateX(-50%) scale(${(0.72 + 0.28 * tagPop).toFixed(4)})`,
                opacity: Math.min(1, tagPop * 1.35),
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: '3px solid #DC2626',
                boxShadow: '0 10px 24px rgba(220, 38, 38, 0.20)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 12,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#DC2626',
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                -40%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 3) Curved Vector Cursor arcing onto right button mask and clicking at localFrame 54 */}
      <CurvedVectorCursor
        fromX={720}
        fromY={620}
        toX={545}
        toY={535}
        moveStartFrame={18}
        moveDurationFrames={28}
        clickFrame={54}
        accentColor="#2563EB"
        hideAfterFrame={64}
      />
    </SceneFrame>
  );
};
