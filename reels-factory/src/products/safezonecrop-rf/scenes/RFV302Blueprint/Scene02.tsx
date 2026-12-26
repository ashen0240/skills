import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  SplitCompareStage,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'blueprint';
const TOKENS = REEL_STYLES[STYLE_ID];

const CREATIVE_BAR_HEIGHTS = [62, 106, 148, 94] as const;

interface TwinCadCardProps {
  adLabel: 'AD A' | 'AD B';
  statusText: 'SAME CUT' | 'UNCROPPED';
  isFlaggedDanger: boolean;
  dangerSpring: number;
  cutLockPulse: number;
  focusScale: number;
  focusOpacity: number;
  focusBlurPx: number;
  isFocusedLeft: boolean;
  scanProgress: number;
}

const TwinCadWireframeCard: React.FC<TwinCadCardProps> = ({
  adLabel,
  statusText,
  isFlaggedDanger,
  dangerSpring,
  cutLockPulse,
  focusScale,
  focusOpacity,
  focusBlurPx,
  isFocusedLeft,
  scanProgress,
}) => {
  const activeColor = isFlaggedDanger
    ? '#FB7185'
    : isFocusedLeft
      ? '#38BDF8'
      : 'rgba(147, 197, 253, 0.58)';

  const pillBorderColor = isFlaggedDanger ? '#FB7185' : '#38BDF8';
  const pillBgColor = isFlaggedDanger
    ? 'rgba(251, 113, 133, 0.20)'
    : 'rgba(56, 189, 248, 0.16)';
  const pillTextColor = isFlaggedDanger ? '#FB7185' : '#F8FAFC';

  const pillPunchScale = isFlaggedDanger
    ? 1 + interpolate(dangerSpring, [0, 0.45, 1], [0, 0.065, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1 + cutLockPulse * 0.045;

  // Viewport height is 486px; sweep scanline smoothly top-to-bottom
  const viewportHeight = 486;
  const scanY = interpolate(scanProgress, [0, 1], [14, viewportHeight - 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Rose danger bottom HUD shutter clamping over AD A's low CTA bar on 'uncropped'
  const bottomDangerHeight = Math.round(128 * dangerSpring);

  return (
    <div
      style={{
        width: '100%',
        height: 696,
        borderRadius: 34,
        backgroundColor: '#0C2852',
        border: `3px solid ${activeColor}`,
        boxShadow: TOKENS.cardShadow,
        padding: '22px 22px 24px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        opacity: focusOpacity,
        filter: focusBlurPx > 0.15 ? `blur(${focusBlurPx.toFixed(2)}px)` : 'none',
        transform: `scale(${focusScale.toFixed(4)})`,
      }}
    >
      {/* Four Architectural CAD Corner L-Ticks */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          width: 16,
          height: 16,
          borderTop: `2.5px solid ${pillBorderColor}`,
          borderLeft: `2.5px solid ${pillBorderColor}`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          width: 16,
          height: 16,
          borderTop: `2.5px solid ${pillBorderColor}`,
          borderRight: `2.5px solid ${pillBorderColor}`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          width: 16,
          height: 16,
          borderBottom: `2.5px solid ${pillBorderColor}`,
          borderLeft: `2.5px solid ${pillBorderColor}`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          width: 16,
          height: 16,
          borderBottom: `2.5px solid ${pillBorderColor}`,
          borderRight: `2.5px solid ${pillBorderColor}`,
          pointerEvents: 'none',
        }}
      />

      {/* 1) Bold 36px CAD Card Header ('AD A' / 'AD B') */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ReelVectorIcon
            kind="reels"
            size={32}
            color={isFlaggedDanger ? '#FB7185' : '#38BDF8'}
            strokeWidth={2.4}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.mono,
              fontSize: 36,
              fontWeight: 850,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
            }}
          >
            {adLabel}
          </span>
        </div>

        {/* Geometric 9:16 Aspect Ratio Glyph (pure vector, zero tiny text) */}
        <div
          style={{
            width: 24,
            height: 38,
            borderRadius: 6,
            border: `2.2px solid ${isFlaggedDanger ? '#FB7185' : 'rgba(147, 197, 253, 0.65)'}`,
            backgroundColor: isFlaggedDanger
              ? 'rgba(251, 113, 133, 0.14)'
              : 'rgba(56, 189, 248, 0.12)',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* 2) Inner 9:16 Identical Creative Wireframe Viewport + Sweeping Laser Scanline */}
      <div
        style={{
          width: '100%',
          height: viewportHeight,
          borderRadius: 24,
          backgroundColor: '#081E3F',
          border: `2.2px dashed ${
            isFlaggedDanger ? 'rgba(251, 113, 133, 0.72)' : 'rgba(147, 197, 253, 0.44)'
          }`,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Top Phone Speaker Capsule */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 62,
            height: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(147, 197, 253, 0.36)',
          }}
        />

        {/* Identical Geometric Creative Frame Bars (proving 'SAME CUT' visually in 0.2s) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            marginBottom: 46,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 14,
              height: 152,
              padding: '0 18px',
            }}
          >
            {CREATIVE_BAR_HEIGHTS.map((barH, idx) => {
              const isHeroBar = idx === 2;
              const barColor = isFlaggedDanger
                ? isHeroBar
                  ? '#FB7185'
                  : 'rgba(251, 113, 133, 0.38)'
                : isHeroBar
                  ? '#38BDF8'
                  : 'rgba(147, 197, 253, 0.38)';
              return (
                <div
                  key={idx}
                  style={{
                    width: 34,
                    height: barH,
                    borderRadius: 8,
                    backgroundColor: barColor,
                    border: isHeroBar
                      ? `2px solid ${isFlaggedDanger ? '#FFE4E6' : '#BAE6FD'}`
                      : 'none',
                    boxSizing: 'border-box',
                  }}
                />
              );
            })}
          </div>

          {/* Identical Creative Timeline Scrubber Vector */}
          <div
            style={{
              width: 196,
              height: 10,
              borderRadius: 999,
              backgroundColor: 'rgba(147, 197, 253, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '68%',
                height: '100%',
                borderRadius: 999,
                backgroundColor: isFlaggedDanger ? '#FB7185' : '#38BDF8',
              }}
            />
          </div>
        </div>

        {/* Low-Positioned Bottom CTA Button Vector (exposed at bottom of uncropped frame, handing off to Scene03 zoom-in) */}
        <div
          style={{
            position: 'absolute',
            bottom: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 224,
            height: 54,
            borderRadius: 999,
            backgroundColor: isFlaggedDanger
              ? 'rgba(251, 113, 133, 0.20)'
              : 'rgba(37, 99, 235, 0.34)',
            border: `2.5px solid ${isFlaggedDanger ? '#FB7185' : '#38BDF8'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: 96,
              height: 10,
              borderRadius: 999,
              backgroundColor: isFlaggedDanger ? '#FFE4E6' : '#F8FAFC',
            }}
          />
          <ReelVectorIcon
            kind="arrow-right"
            size={24}
            color={isFlaggedDanger ? '#FB7185' : '#38BDF8'}
            strokeWidth={2.5}
          />
        </div>

        {/* Rose-Hatched Uncropped Bottom HUD Danger Zone clamping over AD A's bottom CTA at local 78 */}
        {bottomDangerHeight > 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: bottomDangerHeight,
              backgroundColor: 'rgba(251, 113, 133, 0.24)',
              borderTop: '3px dashed #FB7185',
              boxSizing: 'border-box',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <svg width="100%" height="100%" style={{ display: 'block' }}>
              <defs>
                <pattern
                  id={`scene02-uncropped-hatch-${adLabel === 'AD A' ? 'a' : 'b'}`}
                  width={16}
                  height={16}
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line
                    x1={0}
                    y1={0}
                    x2={0}
                    y2={16}
                    stroke="rgba(251, 113, 133, 0.34)"
                    strokeWidth={2.5}
                  />
                </pattern>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill={`url(#scene02-uncropped-hatch-${adLabel === 'AD A' ? 'a' : 'b'})`}
              />
            </svg>
          </div>
        )}

        {/* Sweeping CAD Laser Scanline (#38BDF8 -> flips #FB7185 on AD A when uncropped) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY - 18,
            height: 18,
            background: isFlaggedDanger
              ? 'linear-gradient(180deg, rgba(251, 113, 133, 0) 0%, rgba(251, 113, 133, 0.24) 100%)'
              : 'linear-gradient(180deg, rgba(56, 189, 248, 0) 0%, rgba(56, 189, 248, 0.24) 100%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY,
            height: 2.8,
            backgroundColor: isFlaggedDanger ? '#FB7185' : '#38BDF8',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 3) Bold 30px Status Pill ('SAME CUT' -> flips to #FB7185 'UNCROPPED' on AD A at local 78) */}
      <div
        style={{
          width: '100%',
          height: 70,
          borderRadius: 999,
          backgroundColor: pillBgColor,
          border: `2.8px solid ${pillBorderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          boxSizing: 'border-box',
          transform: `scale(${pillPunchScale.toFixed(4)})`,
        }}
      >
        <ReelVectorIcon
          kind={isFlaggedDanger ? 'alert' : 'crop'}
          size={28}
          color={isFlaggedDanger ? '#FB7185' : '#38BDF8'}
          strokeWidth={2.5}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.mono,
            fontSize: 30,
            fontWeight: 850,
            letterSpacing: '-0.025em',
            lineHeight: 1,
            color: pillTextColor,
            whiteSpace: 'nowrap',
          }}
        >
          {statusText}
        </span>
      </div>
    </div>
  );
};

export const Scene02: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Synchronized #38BDF8 CAD scanline sweeping continuously across both twin frames
  const scanProgress = (localFrame % 54) / 53;

  // Tactile equivalence lock pulse at local 24 (-2f before 'cut.' at local 26)
  const cutLockPulse =
    localFrame >= 24
      ? interpolate(localFrame - 24, [0, 4, 14], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Focus shifts left onto AD A at local 59 (-2f before 'Ad A' at local 61)
  const leftFocusShift =
    localFrame >= 59
      ? spring({
          frame: localFrame - 59,
          fps,
          config: { damping: 18, stiffness: 205, mass: 0.58 },
        })
      : 0;

  // Cursor clicks AD A at local 78 (-2f before 'uncropped' at local 80), flipping border & 30px pill to #FB7185 'UNCROPPED'
  const isUncropped = localFrame >= 78;
  const dangerSpring = isUncropped
    ? spring({
        frame: localFrame - 78,
        fps,
        config: { damping: 15, stiffness: 245, mass: 0.54 },
      })
    : 0;

  const leftCardScale = interpolate(leftFocusShift, [0, 1], [1, 1.025], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rightCardScale = interpolate(leftFocusShift, [0, 1], [1, 0.925], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rightCardOpacity = interpolate(leftFocusShift, [0, 1], [1, 0.44], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rightCardBlurPx = interpolate(leftFocusShift, [0, 1], [0, 2.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="whip-left"
      exitTransition="zoom-in"
      sceneDurationInFrames={107}
    >
      <div style={{ width: 836 }}>
        <SplitCompareStage
          initialFocus="both"
          switchFocusFrame={59}
          gap={26}
          left={
            <TwinCadWireframeCard
              adLabel="AD A"
              statusText={isUncropped ? 'UNCROPPED' : 'SAME CUT'}
              isFlaggedDanger={isUncropped}
              dangerSpring={dangerSpring}
              cutLockPulse={cutLockPulse}
              focusScale={leftCardScale}
              focusOpacity={1}
              focusBlurPx={0}
              isFocusedLeft={localFrame >= 59}
              scanProgress={scanProgress}
            />
          }
          right={
            <TwinCadWireframeCard
              adLabel="AD B"
              statusText="SAME CUT"
              isFlaggedDanger={false}
              dangerSpring={0}
              cutLockPulse={cutLockPulse}
              focusScale={rightCardScale}
              focusOpacity={rightCardOpacity}
              focusBlurPx={rightCardBlurPx}
              isFocusedLeft={false}
              scanProgress={scanProgress}
            />
          }
        />
      </div>

      {/* Curved-arc vector pointer cursor clicking AD A at local 78 */}
      <CurvedVectorCursor
        fromX={612}
        fromY={814}
        toX={252}
        toY={776}
        moveStartFrame={59}
        moveDurationFrames={18}
        clickFrame={78}
        accentColor="#FB7185"
        hideAfterFrame={98}
      />
    </SceneFrame>
  );
};
