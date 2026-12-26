import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BigStatCounter,
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  TactileStampBadge,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'blueprint';
const TOKENS = REEL_STYLES[STYLE_ID];
const DANGER_ROSE = '#FB7185';
const SKY_CYAN = '#38BDF8';

const DOCK_WIDTH = 840;
const VIEWPORT_HEIGHT = 388;
const BURN_SEGMENT_COUNT = 22;

const CORNER_TICKS = [
  { top: 14, left: 14, borderTop: true, borderLeft: true },
  { top: 14, right: 14, borderTop: true, borderRight: true },
  { bottom: 14, left: 14, borderBottom: true, borderLeft: true },
  { bottom: 14, right: 14, borderBottom: true, borderRight: true },
] as const;

export const Scene04: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Word-synced local triggers (Sequence starts at global frame 299 -> localFrame 0..95):
  // - 'tap' = 27 -> cursor clicks buried 'CTA' at local 25, popping alert + '0 TAPS'
  // - 'wasting' = 45 -> BigStatCounter counts -$0 -> -$2,000 over 28f (45..73)
  // - '$2K' ('two thousand dollars') = 58..89 -> 'WASTED' stamp slams at local 58, 22f+ settled hold 73..95
  const hasTapped = localFrame >= 25;

  const tapFailSpring = hasTapped
    ? spring({
        frame: localFrame - 25,
        fps,
        config: { damping: 15, stiffness: 248, mass: 0.52 },
      })
    : 0;

  // Deterministic horizontal rejection recoil when cursor clicks buried 'CTA' at frame 25
  const tapElapsed = Math.max(0, localFrame - 25);
  const ctaRejectShakeX =
    hasTapped && tapElapsed <= 16
      ? Math.sin(tapElapsed * 1.55) *
        interpolate(tapElapsed, [0, 16], [11, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const ctaPressScale =
    hasTapped && tapElapsed <= 10
      ? interpolate(tapElapsed, [0, 3, 10], [1, 0.94, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Expanding vector rejection ring around buried 'CTA' on failed tap (frames 25..41)
  const rejectRingProgress = hasTapped
    ? interpolate(localFrame - 25, [0, 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const rejectRingOpacity = hasTapped
    ? interpolate(localFrame - 25, [0, 4, 16], [0.9, 0.65, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Spend burn progress synced 1:1 with BigStatCounter (45..73)
  const spendProgress = interpolate(localFrame, [45, 73], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle physical dock jolt + crisp vector impact frame when 'WASTED' stamp slams at frame 58
  const hasSlammed = localFrame >= 58;
  const dockSlamJoltY = hasSlammed
    ? interpolate(localFrame - 58, [0, 2, 10], [0, 4.5, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const stampRingProgress = hasSlammed
    ? interpolate(localFrame - 58, [0, 15], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const stampRingOpacity = hasSlammed
    ? interpolate(localFrame - 58, [0, 4, 15], [0.88, 0.58, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Continuous CAD hazard scanline & micro-telemetry wave keeping settled hold (73..95) alive
  const scanCycle = (localFrame % 48) / 47;
  const scanY = interpolate(scanCycle, [0, 1], [16, VIEWPORT_HEIGHT - 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const alertBreathScale = hasTapped ? 1 + Math.sin((localFrame - 25) * 0.22) * 0.035 : 1;
  const hudDiscAngle = (localFrame * 3.2) % 360;
  const burnWaveIndex = ((localFrame - 45) * 0.65) % BURN_SEGMENT_COUNT;

  return (
    <SceneFrame
      paddingRight={28}
      enterTransition="zoom-in"
      exitTransition="whip-left"
      sceneDurationInFrames={102}
    >
      {/* Unified 840px #0C2852 Blocked Bottom Dock CAD Module */}
      <div
        style={{
          position: 'relative',
          width: DOCK_WIDTH,
          borderRadius: 34,
          backgroundColor: '#0C2852',
          border: `2.5px solid ${DANGER_ROSE}`,
          boxShadow: TOKENS.cardShadow,
          padding: '32px 34px 34px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          transform: `translateY(${dockSlamJoltY.toFixed(2)}px)`,
        }}
      >
        {/* Four Architectural CAD Corner L-Ticks */}
        {CORNER_TICKS.map((tick, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: 18,
              height: 18,
              top: 'top' in tick ? tick.top : undefined,
              bottom: 'bottom' in tick ? tick.bottom : undefined,
              left: 'left' in tick ? tick.left : undefined,
              right: 'right' in tick ? tick.right : undefined,
              borderTop: 'borderTop' in tick ? `2.5px solid ${DANGER_ROSE}` : undefined,
              borderBottom: 'borderBottom' in tick ? `2.5px solid ${DANGER_ROSE}` : undefined,
              borderLeft: 'borderLeft' in tick ? `2.5px solid ${DANGER_ROSE}` : undefined,
              borderRight: 'borderRight' in tick ? `2.5px solid ${DANGER_ROSE}` : undefined,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* 1) Macro Close-Up of Scene03's Buried 420px Bottom Dock Viewport */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: VIEWPORT_HEIGHT,
            borderRadius: '20px 20px 30px 30px',
            backgroundColor: '#081E3F',
            border: '2.5px dashed rgba(251, 113, 133, 0.72)',
            boxSizing: 'border-box',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '24px 34px 20px',
          }}
        >
          {/* Rose-Hatched 420px Bottom HUD Obstruction Field */}
          <svg
            width="100%"
            height="100%"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          >
            <defs>
              <pattern
                id="scene04-blocked-dock-hatch"
                width={20}
                height={20}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={20}
                  stroke="rgba(251, 113, 133, 0.16)"
                  strokeWidth={2.5}
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#scene04-blocked-dock-hatch)" />
          </svg>

          {/* Left CAD Caliper Bracket Spanning the Buried Bottom Dock */}
          <svg
            width={22}
            height={VIEWPORT_HEIGHT - 56}
            viewBox={`0 0 22 ${VIEWPORT_HEIGHT - 56}`}
            style={{
              position: 'absolute',
              left: 10,
              top: 28,
              pointerEvents: 'none',
            }}
          >
            <path
              d={`M 16 4 L 6 4 L 6 ${VIEWPORT_HEIGHT - 60} L 16 ${VIEWPORT_HEIGHT - 60}`}
              fill="none"
              stroke="rgba(251, 113, 133, 0.62)"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[0.25, 0.5, 0.75].map((ratio, idx) => {
              const ty = 4 + ratio * (VIEWPORT_HEIGHT - 64);
              return (
                <line
                  key={idx}
                  x1={6}
                  y1={ty}
                  x2={13}
                  y2={ty}
                  stroke="rgba(251, 113, 133, 0.5)"
                  strokeWidth={2}
                />
              );
            })}
          </svg>

          {/* Pure Vector IG Bottom HUD Chrome Silhouette Blocking the Dock (zero tiny text) */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              height: 92,
              borderRadius: 20,
              backgroundColor: 'rgba(12, 40, 82, 0.86)',
              border: '2px solid rgba(251, 113, 133, 0.48)',
              padding: '0 24px',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {/* Profile Avatar Wireframe Circle */}
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(251, 113, 133, 0.18)',
                  border: `2.2px solid ${DANGER_ROSE}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ReelVectorIcon kind="lock" size={22} color={DANGER_ROSE} strokeWidth={2.3} />
              </div>

              {/* Caption & Handle Obstruction Skeleton Bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                <div
                  style={{
                    width: 224,
                    height: 13,
                    borderRadius: 999,
                    backgroundColor: 'rgba(248, 250, 252, 0.34)',
                  }}
                />
                <div
                  style={{
                    width: 328,
                    height: 11,
                    borderRadius: 999,
                    backgroundColor: 'rgba(251, 113, 133, 0.36)',
                  }}
                />
              </div>
            </div>

            {/* Rotating Reels Audio Marquee Disc Silhouette */}
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 14,
                backgroundColor: 'rgba(251, 113, 133, 0.14)',
                border: '2px solid rgba(251, 113, 133, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg
                width={28}
                height={28}
                viewBox="0 0 28 28"
                style={{ transform: `rotate(${hudDiscAngle.toFixed(1)}deg)` }}
              >
                <circle
                  cx={14}
                  cy={14}
                  r={10.5}
                  fill="none"
                  stroke={DANGER_ROSE}
                  strokeWidth={2.2}
                  strokeDasharray="12 6"
                />
                <circle cx={14} cy={14} r={3.5} fill={DANGER_ROSE} />
              </svg>
            </div>
          </div>

          {/* Interactive Dock Row: Trapped 'CTA' Button (Left) + '0 TAPS' Alert Readout (Right) */}
          <div
            style={{
              position: 'relative',
              zIndex: 3,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 28,
              alignItems: 'center',
              margin: '6px 0',
            }}
          >
            {/* Left Slot: Buried 'CTA' Button Clicked by CurvedVectorCursor at localFrame 25 */}
            <div style={{ position: 'relative', height: 108 }}>
              {rejectRingOpacity > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: -4,
                    borderRadius: 999,
                    border: `2.8px solid ${DANGER_ROSE}`,
                    opacity: rejectRingOpacity,
                    transform: `scale(${(1 + rejectRingProgress * 0.12).toFixed(4)})`,
                    pointerEvents: 'none',
                  }}
                />
              )}

              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: hasTapped ? '#141E3B' : '#0C2852',
                  border: `2.8px ${hasTapped ? 'solid' : 'dashed'} ${
                    hasTapped ? DANGER_ROSE : SKY_CYAN
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 16,
                  boxSizing: 'border-box',
                  transform: `translateX(${ctaRejectShakeX.toFixed(2)}px) scale(${ctaPressScale.toFixed(4)})`,
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 36,
                    fontWeight: 850,
                    letterSpacing: '0.04em',
                    lineHeight: 1,
                    color: hasTapped ? 'rgba(248, 250, 252, 0.56)' : TOKENS.ink,
                    whiteSpace: 'nowrap',
                  }}
                >
                  CTA
                </span>

                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    backgroundColor: hasTapped
                      ? 'rgba(251, 113, 133, 0.18)'
                      : 'rgba(56, 189, 248, 0.18)',
                    border: `2px solid ${hasTapped ? DANGER_ROSE : SKY_CYAN}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ReelVectorIcon
                    kind={hasTapped ? 'lock' : 'arrow-right'}
                    size={24}
                    color={hasTapped ? DANGER_ROSE : SKY_CYAN}
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>

            {/* Right Slot: Pre-Allocated CAD Target -> Pops Alert Icon + 34px '0 TAPS' at localFrame 25 */}
            <div
              style={{
                position: 'relative',
                height: 108,
                borderRadius: 26,
                border: '2px dashed rgba(147, 197, 253, 0.28)',
                backgroundColor: 'rgba(12, 40, 82, 0.42)',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Subtle CAD Crosshair Reticle Before Tap Failure (frames 0..24) */}
              {!hasTapped && (
                <svg width={44} height={44} viewBox="0 0 44 44">
                  <circle
                    cx={22}
                    cy={22}
                    r={14}
                    fill="none"
                    stroke="rgba(147, 197, 253, 0.42)"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                  <line
                    x1={22}
                    y1={4}
                    x2={22}
                    y2={40}
                    stroke="rgba(147, 197, 253, 0.46)"
                    strokeWidth={2}
                  />
                  <line
                    x1={4}
                    y1={22}
                    x2={40}
                    y2={22}
                    stroke="rgba(147, 197, 253, 0.46)"
                    strokeWidth={2}
                  />
                </svg>
              )}

              {/* Popped 34px '0 TAPS' Danger Readout (frames 25..102) */}
              {hasTapped && (
                <div
                  style={{
                    position: 'absolute',
                    inset: -2,
                    borderRadius: 26,
                    backgroundColor: '#0C2852',
                    border: `2.8px solid ${DANGER_ROSE}`,
                    boxShadow: TOKENS.cardShadow,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 14,
                    padding: '0 22px',
                    boxSizing: 'border-box',
                    opacity: Math.min(1, tapFailSpring * 1.35),
                    transform: `scale(${(0.84 + 0.16 * tapFailSpring).toFixed(4)})`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transform: `scale(${alertBreathScale.toFixed(4)})`,
                    }}
                  >
                    <ReelVectorIcon kind="alert" size={34} color="#FB7185" strokeWidth={2.5} />
                  </div>
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 34,
                      fontWeight: 850,
                      letterSpacing: '0.03em',
                      lineHeight: 1,
                      color: DANGER_ROSE,
                      fontVariantNumeric: 'tabular-nums',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    0 TAPS
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Phone Bezel Home-Bar Capsule Anchoring Macro Zoom */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              paddingTop: 4,
            }}
          >
            <div
              style={{
                width: 184,
                height: 7,
                borderRadius: 999,
                backgroundColor: 'rgba(248, 250, 252, 0.30)',
              }}
            />
          </div>

          {/* Sweeping CAD Hazard Laser Scanline */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanY - 18,
              height: 18,
              background:
                'linear-gradient(180deg, rgba(251, 113, 133, 0) 0%, rgba(251, 113, 133, 0.22) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanY,
              height: 2.5,
              backgroundColor: DANGER_ROSE,
              opacity: 0.85,
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* 2) Synchronized 22-Segment CAD Spend-Burn Telemetry Bar (drains on frames 45..73) */}
        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: `repeat(${BURN_SEGMENT_COUNT}, 1fr)`,
            gap: 6,
            height: 18,
          }}
        >
          {Array.from({ length: BURN_SEGMENT_COUNT }).map((_, idx) => {
            const threshold = (idx + 1) / BURN_SEGMENT_COUNT;
            const lit = spendProgress >= threshold - 0.02;
            const waveDist = Math.abs(idx - burnWaveIndex);
            const waveBoost =
              localFrame >= 73
                ? interpolate(waveDist, [0, 3], [1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : 0;

            return (
              <div
                key={idx}
                style={{
                  borderRadius: 4,
                  backgroundColor: lit
                    ? waveBoost > 0.45
                      ? '#FDA4AF'
                      : DANGER_ROSE
                    : 'rgba(147, 197, 253, 0.14)',
                  border: lit
                    ? '1px solid rgba(255, 228, 230, 0.45)'
                    : '1px solid rgba(147, 197, 253, 0.18)',
                  opacity: lit ? 0.88 + 0.12 * waveBoost : 1,
                }}
              />
            );
          })}
        </div>

        {/* 3) Monumental Spend-Lost Counter (-$0 -> -$2,000) + Reel's Single 'WASTED' Rubber Stamp */}
        <div
          style={{
            position: 'relative',
            width: '100%',
          }}
        >
          <BigStatCounter
            label="SPEND LOST"
            toValue={2000}
            prefix="-$"
            countStartFrame={45}
            countDurationFrames={28}
            styleId="blueprint"
          />

          {/* Pre-Allocated Right Stamp Anchor (Zero Flex Reflow on Slam at Frame 58, Safely Left of x=955) */}
          <div
            style={{
              position: 'absolute',
              right: 8,
              bottom: 6,
              minWidth: 204,
              minHeight: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {!hasSlammed && (
              <div
                style={{
                  width: 192,
                  height: 58,
                  borderRadius: 14,
                  border: '2px dashed rgba(251, 113, 133, 0.32)',
                  backgroundColor: 'rgba(251, 113, 133, 0.06)',
                  transform: 'rotate(-4deg)',
                }}
              />
            )}

            {stampRingOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  width: 206,
                  height: 66,
                  borderRadius: 16,
                  border: `2.5px solid ${DANGER_ROSE}`,
                  opacity: stampRingOpacity,
                  transform: `rotate(-4deg) scale(${(1 + stampRingProgress * 0.18).toFixed(4)})`,
                  pointerEvents: 'none',
                }}
              />
            )}

            <TactileStampBadge
              text="WASTED"
              variant="danger"
              slamFrame={58}
              styleId="blueprint"
            />
          </div>
        </div>

        {/* Curved-Arc Vector Pointer Cursor Failing to Tap Buried 'CTA' at localFrame 25 */}
        <CurvedVectorCursor
          fromX={624}
          fromY={74}
          toX={236}
          toY={248}
          moveStartFrame={4}
          moveDurationFrames={20}
          clickFrame={25}
          accentColor="#FB7185"
          hideAfterFrame={46}
        />
      </div>
    </SceneFrame>
  );
};
