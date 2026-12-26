import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BigStatCounter,
  BlueprintPhoneFrame,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'blueprint';
const TOKENS = REEL_STYLES.blueprint;

const STAGE_ROW_WIDTH = 852;
const PHONE_WIDTH = 460;
const PHONE_HEIGHT = 690;
const BRIDGE_WIDTH = 28;
const RIGHT_COL_WIDTH = STAGE_ROW_WIDTH - PHONE_WIDTH - BRIDGE_WIDTH; // 364px (ends at x = 952 < 955 IG rail)

const CALIPER_SVG_WIDTH = 344;
const CALIPER_SVG_HEIGHT = 66;

interface CornerBracketSpec {
  key: string;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  borderTop?: boolean;
  borderBottom?: boolean;
  borderLeft?: boolean;
  borderRight?: boolean;
}

const CORNER_BRACKETS: readonly CornerBracketSpec[] = [
  { key: 'tl', top: -10, left: -10, borderTop: true, borderLeft: true },
  { key: 'tr', top: -10, right: -10, borderTop: true, borderRight: true },
  { key: 'bl', bottom: -10, left: -10, borderBottom: true, borderLeft: true },
  { key: 'br', bottom: -10, right: -10, borderBottom: true, borderRight: true },
];

interface PillVertexSpec {
  key: string;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

const PILL_VERTEX_POSITIONS: readonly PillVertexSpec[] = [
  { key: 'v-tl', top: -4, left: -4 },
  { key: 'v-tr', top: -4, right: -4 },
  { key: 'v-bl', bottom: -4, left: -4 },
  { key: 'v-br', bottom: -4, right: -4 },
];

export const Scene06: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Shutter clamp spring at local 6 (-2f before 'locked' at local 8)
  const shutterClamp =
    localFrame >= 6
      ? spring({
          frame: localFrame - 6,
          fps,
          config: { damping: 17, stiffness: 220, mass: 0.54 },
        })
      : 0;

  // 'locked' word hit at local 8 (matches global 470 'shutter' foley)
  const isLocked = localFrame >= 8;
  const lockSpring = isLocked
    ? spring({
        frame: localFrame - 8,
        fps,
        config: { damping: 15, stiffness: 235, mass: 0.52 },
      })
    : 0;

  const lockPulseProgress = isLocked
    ? interpolate(localFrame - 8, [0, 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // 'seven twenty pixel' tightening across local 22..52 (locks right before 'spec,' + 'ding' at 53)
  const tightenLinear = interpolate(localFrame, [22, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tightenEased =
    tightenLinear < 0.5
      ? 2 * tightenLinear * tightenLinear
      : 1 - Math.pow(-2 * tightenLinear + 2, 2) / 2;

  // 'spec,' completion settle pop at local 52..64 (18+ frames settled hold 52..70 before whip-up exit)
  const isSpecSettled = localFrame >= 52;
  const specCheckSpring = isSpecSettled
    ? spring({
        frame: localFrame - 52,
        fps,
        config: { damping: 15, stiffness: 245, mass: 0.48 },
      })
    : 0;

  const specSettlePop = isSpecSettled
    ? interpolate(localFrame - 52, [0, 4, 13], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // CAD caliper jaw positions: tightens from full 1080 span (16..328) down to 720 safe span (68..276)
  const fullLeftX = 16;
  const fullRightX = CALIPER_SVG_WIDTH - 16;
  const safeInsetPx = 52 * tightenEased;
  const jawBreathPx = isSpecSettled ? Math.sin((localFrame - 52) * 0.24) * 1.6 : 0;
  const activeLeftX = fullLeftX + safeInsetPx - jawBreathPx;
  const activeRightX = fullRightX - safeInsetPx + jawBreathPx;
  const caliperMidX = CALIPER_SVG_WIDTH / 2;
  const caliperMidY = CALIPER_SVG_HEIGHT / 2;

  // Ambient reticle pulse keeping settled pocket alive (frames 52..70)
  const reticleCycle = (localFrame % 26) / 25;
  const reticleRadius = interpolate(reticleCycle, [0, 1], [6, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const reticleOpacity = interpolate(reticleCycle, [0, 0.3, 1], [0.75, 0.5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Signal node sweeping across center CAD bridge from phone safe window to SAFE SPEC counter
  const bridgeDotProgress = interpolate((localFrame % 24) / 23, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bridgeDotX = interpolate(bridgeDotProgress, [0, 1], [2, BRIDGE_WIDTH - 2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bracketInset = shutterClamp * 6;
  const counterScale = 1 + specSettlePop * 0.032;
  const pillScale = isLocked ? 0.92 + 0.08 * lockSpring + specSettlePop * 0.022 : 0.94;

  return (
    <SceneFrame
      paddingRight={28}
      enterTransition="zoom-in"
      exitTransition="whip-up"
      sceneDurationInFrames={77}
    >
      <div
        style={{
          width: STAGE_ROW_WIDTH,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* LEFT COLUMN: Ad B 9:16 CAD Schematic clamping Top (250PX), Bottom (420PX) & Right Rail (140PX) */}
        <div
          style={{
            position: 'relative',
            width: PHONE_WIDTH,
            height: PHONE_HEIGHT,
            flexShrink: 0,
          }}
        >
          {/* Outer CAD L-registration brackets tightening inward as shutters clamp at frame 6 */}
          {CORNER_BRACKETS.map((corner) => (
            <div
              key={corner.key}
              style={{
                position: 'absolute',
                top: corner.top !== undefined ? corner.top + bracketInset : undefined,
                bottom: corner.bottom !== undefined ? corner.bottom + bracketInset : undefined,
                left: corner.left !== undefined ? corner.left + bracketInset : undefined,
                right: corner.right !== undefined ? corner.right + bracketInset : undefined,
                width: 22,
                height: 22,
                borderTop: corner.borderTop ? `3px solid ${TOKENS.accent}` : 'none',
                borderBottom: corner.borderBottom ? `3px solid ${TOKENS.accent}` : 'none',
                borderLeft: corner.borderLeft ? `3px solid ${TOKENS.accent}` : 'none',
                borderRight: corner.borderRight ? `3px solid ${TOKENS.accent}` : 'none',
                opacity: 0.55 + 0.45 * shutterClamp,
                pointerEvents: 'none',
                zIndex: 4,
              }}
            />
          ))}

          {/* Verification rim highlight pulse when 720px spec finishes locking at frame 52 */}
          {specSettlePop > 0.01 && (
            <div
              style={{
                position: 'absolute',
                inset: -6 - specSettlePop * 5,
                borderRadius: 40,
                border: `2.5px solid ${TOKENS.accent}`,
                opacity: specSettlePop * 0.72,
                pointerEvents: 'none',
                zIndex: 3,
              }}
            />
          )}

          <BlueprintPhoneFrame
            topObstructionLabel="250PX"
            bottomObstructionLabel="420PX"
            rightRailLabel="140PX"
            centerLabel="720PX SAFE"
            topShutterFrame={6}
            bottomShutterFrame={6}
            rightRailFrame={8}
            showExteriorDimensions={false}
            styleId={STYLE_ID}
          />
        </div>

        {/* CENTER CAD BRIDGE: Sightline coupling 720PX SAFE window directly to SAFE SPEC counter */}
        <svg
          width={BRIDGE_WIDTH}
          height={120}
          viewBox={`0 0 ${BRIDGE_WIDTH} 120`}
          style={{ flexShrink: 0, overflow: 'visible' }}
        >
          <line
            x1={0}
            y1={60}
            x2={BRIDGE_WIDTH}
            y2={60}
            stroke={TOKENS.surfaceBorder}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <circle cx={0} cy={60} r={4} fill={TOKENS.accent} />
          <circle cx={BRIDGE_WIDTH} cy={60} r={4} fill={TOKENS.accent} />
          <circle
            cx={bridgeDotX}
            cy={60}
            r={3.5}
            fill={TOKENS.ink}
            opacity={0.85}
          />
        </svg>

        {/* RIGHT COLUMN: Tightening CAD Width Caliper + BigStatCounter (1080px -> 720px) + 32px 'LOCKED' */}
        <div
          style={{
            width: RIGHT_COL_WIDTH,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
          }}
        >
          {/* 1. Pure Vector CAD Width-Clamp Caliper (visualizes 1080px tightening into 720px safe window) */}
          <svg
            width={CALIPER_SVG_WIDTH}
            height={CALIPER_SVG_HEIGHT}
            viewBox={`0 0 ${CALIPER_SVG_WIDTH} ${CALIPER_SVG_HEIGHT}`}
            style={{ display: 'block', overflow: 'visible' }}
          >
            {/* Outer 1080 reference boundary ticks & baseline */}
            <line
              x1={fullLeftX}
              y1={caliperMidY}
              x2={fullRightX}
              y2={caliperMidY}
              stroke={TOKENS.surfaceBorder}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
            <line
              x1={fullLeftX}
              y1={12}
              x2={fullLeftX}
              y2={CALIPER_SVG_HEIGHT - 12}
              stroke={TOKENS.surfaceBorder}
              strokeWidth={2}
            />
            <line
              x1={fullRightX}
              y1={12}
              x2={fullRightX}
              y2={CALIPER_SVG_HEIGHT - 12}
              stroke={TOKENS.surfaceBorder}
              strokeWidth={2}
            />

            {/* Clamped HUD exclusion margin shading on left & right */}
            {safeInsetPx > 1 && (
              <>
                <rect
                  x={fullLeftX}
                  y={16}
                  width={Math.max(0, activeLeftX - fullLeftX)}
                  height={CALIPER_SVG_HEIGHT - 32}
                  rx={4}
                  fill="rgba(135, 164, 196, 0.16)"
                />
                <rect
                  x={activeRightX}
                  y={16}
                  width={Math.max(0, fullRightX - activeRightX)}
                  height={CALIPER_SVG_HEIGHT - 32}
                  rx={4}
                  fill="rgba(135, 164, 196, 0.16)"
                />
              </>
            )}

            {/* Active 720px Safe Window highlight band & caliper jaws */}
            <rect
              x={activeLeftX}
              y={13}
              width={Math.max(24, activeRightX - activeLeftX)}
              height={CALIPER_SVG_HEIGHT - 26}
              rx={8}
              fill={TOKENS.accentSoft}
              stroke={TOKENS.accent}
              strokeWidth={2.5}
            />
            <line
              x1={activeLeftX}
              y1={6}
              x2={activeLeftX}
              y2={CALIPER_SVG_HEIGHT - 6}
              stroke={TOKENS.ink}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <line
              x1={activeRightX}
              y1={6}
              x2={activeRightX}
              y2={CALIPER_SVG_HEIGHT - 6}
              stroke={TOKENS.ink}
              strokeWidth={3.2}
              strokeLinecap="round"
            />

            {/* Center CAD crosshair & alive reticle pulse */}
            <circle
              cx={caliperMidX}
              cy={caliperMidY}
              r={reticleRadius}
              fill="none"
              stroke={TOKENS.accent}
              strokeWidth={2}
              opacity={reticleOpacity}
            />
            <circle cx={caliperMidX} cy={caliperMidY} r={5} fill={TOKENS.accent} />
          </svg>

          {/* 2. Monumental Tabular Counter tightening 1,080px -> 720px across 'seven twenty pixel' */}
          <div
            style={{
              width: CALIPER_SVG_WIDTH,
              transform: `scale(${counterScale.toFixed(4)})`,
              transformOrigin: 'left center',
            }}
          >
            <BigStatCounter
              label="SAFE SPEC"
              fromValue={1080}
              toValue={720}
              suffix="px"
              countStartFrame={22}
              countDurationFrames={30}
              useAccent
              styleId={STYLE_ID}
            />
          </div>

          {/* 3. Bold 32px 'LOCKED' CAD Seal snapping at local 8 ('locked') & checking at local 52 ('spec,') */}
          <div
            style={{
              position: 'relative',
              width: CALIPER_SVG_WIDTH,
              height: 86,
              borderRadius: 18,
              backgroundColor: isLocked ? TOKENS.pillActiveBg : TOKENS.surfaceBg,
              border: isLocked
                ? `2.6px solid ${TOKENS.accent}`
                : `2.2px dashed ${TOKENS.surfaceBorder}`,
              boxShadow: isLocked ? TOKENS.cardShadow : 'none',
              padding: '0 22px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: isLocked ? 1 : 0.58,
              transform: `scale(${pillScale.toFixed(4)})`,
              transformOrigin: 'left center',
            }}
          >
            {/* Expanding lock-engagement shockwave ring at local 8 */}
            {isLocked && lockPulseProgress < 1 && (
              <div
                style={{
                  position: 'absolute',
                  inset: -4 - lockPulseProgress * 12,
                  borderRadius: 22,
                  border: `2.2px solid ${TOKENS.accent}`,
                  opacity: (1 - lockPulseProgress) * 0.78,
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* 4 CAD selection vertex handles once locked */}
            {isLocked &&
              PILL_VERTEX_POSITIONS.map((v) => (
                <div
                  key={v.key}
                  style={{
                    position: 'absolute',
                    top: v.top,
                    bottom: v.bottom,
                    left: v.left,
                    right: v.right,
                    width: 8,
                    height: 8,
                    backgroundColor: TOKENS.ink,
                    border: `1.8px solid ${TOKENS.accent}`,
                    boxSizing: 'border-box',
                    transform: `scale(${Math.min(1, lockSpring).toFixed(3)})`,
                  }}
                />
              ))}

            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 13,
                  backgroundColor: isLocked ? TOKENS.accent : 'rgba(147, 197, 253, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ReelVectorIcon
                  kind="lock"
                  size={26}
                  color={isLocked ? TOKENS.accentInk : TOKENS.mutedInk}
                  strokeWidth={2.4}
                />
              </div>

              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: isLocked ? TOKENS.ink : TOKENS.mutedInk,
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                LOCKED
              </span>
            </div>

            {/* Verified vector checkmark snapping in when 720px spec locks at local 52 */}
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: isSpecSettled ? TOKENS.accentSoft : 'transparent',
                border: isSpecSettled
                  ? `2px solid ${TOKENS.accent}`
                  : `2px dashed ${TOKENS.surfaceBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transform: `scale(${(isSpecSettled ? 0.7 + 0.3 * specCheckSpring : 0.88).toFixed(3)})`,
              }}
            >
              {isSpecSettled ? (
                <ReelVectorIcon
                  kind="check"
                  size={22}
                  color={TOKENS.accent}
                  strokeWidth={2.8}
                />
              ) : (
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: isLocked ? TOKENS.accent : TOKENS.mutedInk,
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
