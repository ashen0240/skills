import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  MonumentalNumberStage,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'blueprint';
const TOKENS = REEL_STYLES.blueprint;

const CALIPER_WIDTH = 732;
const CALIPER_HEIGHT = 86;
const CALIPER_CENTER_X = CALIPER_WIDTH / 2; // 366
const LEFT_JAW_X = 174; // Center of left 348px pill
const RIGHT_JAW_X = CALIPER_WIDTH - 174; // 558 — center of right 348px pill
const BEAM_Y = 38;
const RULER_TICK_COUNT = 25;

interface CadPillSpec {
  id: 'ad-a' | 'ad-b';
  label: string;
  spawnFrame: number;
}

const CAD_PILLS: readonly CadPillSpec[] = [
  {
    id: 'ad-a',
    label: 'AD A',
    spawnFrame: 32, // -2f before 'paid' (34)
  },
  {
    id: 'ad-b',
    label: 'AD B',
    spawnFrame: 57, // -2f before 'twice' (59)
  },
];

const CORNER_POSITIONS = [
  { top: -4, left: -4 },
  { top: -4, right: -4 },
  { bottom: -4, left: -4 },
  { bottom: -4, right: -4 },
] as const;

export const Scene01: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Caliper horizontal beam draws open from Frame 0 so Frame 0 is immediately alive
  const caliperOpen = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 195, mass: 0.58 },
  });

  // Word-exact micro-accents: 'paid' (34 -> 32), 'Reel' (43 -> 41), 'twice' (59 -> 57)
  const reelWordPulse =
    localFrame >= 41
      ? interpolate(localFrame - 41, [0, 4, 12], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const twiceWordPulse =
    localFrame >= 57
      ? interpolate(localFrame - 57, [0, 4, 13], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const adALocked = localFrame >= 32;
  const adBLocked = localFrame >= 57;

  const adABeamSpring = adALocked
    ? spring({
        frame: localFrame - 32,
        fps,
        config: { damping: 16, stiffness: 230, mass: 0.52 },
      })
    : 0;

  const adBBeamSpring = adBLocked
    ? spring({
        frame: localFrame - 57,
        fps,
        config: { damping: 16, stiffness: 235, mass: 0.52 },
      })
    : 0;

  // Alive #38BDF8 CAD caliper pulse: deterministic jaw breathing, laser vernier sweep & center reticle ring
  const jawBreathPx = Math.sin(localFrame * 0.2) * 5.5;
  const outerLeftX = interpolate(caliperOpen, [0, 1], [CALIPER_CENTER_X - 48, 22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) - jawBreathPx;
  const outerRightX = interpolate(caliperOpen, [0, 1], [CALIPER_CENTER_X + 48, CALIPER_WIDTH - 22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) + jawBreathPx;

  // Continuous caliper vernier scanner oscillating smoothly between left and right jaws
  const scannerWave = (Math.sin(localFrame * 0.14 - Math.PI / 2) + 1) / 2;
  const scannerX = interpolate(scannerWave, [0, 1], [outerLeftX + 18, outerRightX - 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Repeating 28-frame CAD reticle pulse ring on center splitter node
  const pulseCycle = (localFrame % 28) / 27;
  const reticlePulseRadius = interpolate(pulseCycle, [0, 1], [11, 32], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const reticlePulseOpacity = interpolate(pulseCycle, [0, 0.25, 1], [0.85, 0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const heroNumeralScale = 1 + reelWordPulse * 0.022 + twiceWordPulse * 0.034;

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="soft-rise"
      exitTransition="whip-left"
      sceneDurationInFrames={104}
    >
      <div
        style={{
          width: CALIPER_WIDTH,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        {/* 1) Monumental 360px Sky-Cyan '2×' Hero Numeral + 'Paid Reel Ad' Caption */}
        <div
          style={{
            width: '100%',
            transform: `scale(${heroNumeralScale.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <MonumentalNumberStage
            numeral="2×"
            caption="Paid Reel Ad"
            useAccentNumeral
            badges={[]}
            enterFrame={0}
            styleId={STYLE_ID}
          />
        </div>

        {/* 2) Alive #38BDF8 CAD Caliper & A/B Splitter Harness (pure architectural SVG, zero tiny text) */}
        <svg
          width={CALIPER_WIDTH}
          height={CALIPER_HEIGHT}
          viewBox={`0 0 ${CALIPER_WIDTH} ${CALIPER_HEIGHT}`}
          style={{ display: 'block', overflow: 'visible' }}
        >
          {/* Baseline blueprint guide rail between outer Vernier caliper jaws */}
          <line
            x1={outerLeftX}
            y1={BEAM_Y}
            x2={outerRightX}
            y2={BEAM_Y}
            stroke="rgba(147, 197, 253, 0.30)"
            strokeWidth={2}
            strokeDasharray="6 6"
          />

          {/* Outer Left & Right Breathing Vernier Caliper Brackets */}
          <path
            d={`M ${outerLeftX + 12} ${BEAM_Y - 18} L ${outerLeftX} ${BEAM_Y - 18} L ${outerLeftX} ${BEAM_Y + 18} L ${outerLeftX + 12} ${BEAM_Y + 18}`}
            fill="none"
            stroke={TOKENS.accent}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${outerRightX - 12} ${BEAM_Y - 18} L ${outerRightX} ${BEAM_Y - 18} L ${outerRightX} ${BEAM_Y + 18} L ${outerRightX - 12} ${BEAM_Y + 18}`}
            fill="none"
            stroke={TOKENS.accent}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Graduated CAD Ruler Ticks Illuminating with Scanner Pulse */}
          {Array.from({ length: RULER_TICK_COUNT }).map((_, idx) => {
            const ratio = idx / (RULER_TICK_COUNT - 1);
            const tickX = 54 + ratio * (CALIPER_WIDTH - 108);
            if (tickX <= outerLeftX + 8 || tickX >= outerRightX - 8) {
              return null;
            }
            const dist = Math.abs(tickX - scannerX);
            const proximity = interpolate(dist, [0, 72], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const isMajor = idx % 4 === 0;
            const halfLen = (isMajor ? 10 : 5.5) + proximity * 4.5;
            return (
              <line
                key={idx}
                x1={tickX}
                y1={BEAM_Y - halfLen}
                x2={tickX}
                y2={BEAM_Y + halfLen}
                stroke={proximity > 0.35 ? TOKENS.accent : 'rgba(147, 197, 253, 0.34)'}
                strokeWidth={isMajor || proximity > 0.45 ? 2.2 : 1.4}
                opacity={0.45 + 0.55 * proximity}
              />
            );
          })}

          {/* Active Left Branch: Center Splitter -> AD A (springs solid #38BDF8 at localFrame 32) */}
          {adABeamSpring > 0.01 && (
            <g>
              <line
                x1={CALIPER_CENTER_X}
                y1={BEAM_Y}
                x2={
                  CALIPER_CENTER_X -
                  (CALIPER_CENTER_X - LEFT_JAW_X) * Math.min(1, adABeamSpring)
                }
                y2={BEAM_Y}
                stroke={TOKENS.accent}
                strokeWidth={3}
              />
              <line
                x1={LEFT_JAW_X}
                y1={BEAM_Y}
                x2={LEFT_JAW_X}
                y2={BEAM_Y + 42 * Math.min(1, adABeamSpring)}
                stroke={TOKENS.accent}
                strokeWidth={2.8}
              />
              <circle
                cx={LEFT_JAW_X}
                cy={BEAM_Y + 42 * Math.min(1, adABeamSpring)}
                r={5.5}
                fill={TOKENS.accent}
              />
            </g>
          )}

          {/* Active Right Branch: Center Splitter -> AD B (springs solid #38BDF8 at localFrame 57) */}
          {adBBeamSpring > 0.01 && (
            <g>
              <line
                x1={CALIPER_CENTER_X}
                y1={BEAM_Y}
                x2={
                  CALIPER_CENTER_X +
                  (RIGHT_JAW_X - CALIPER_CENTER_X) * Math.min(1, adBBeamSpring)
                }
                y2={BEAM_Y}
                stroke={TOKENS.accent}
                strokeWidth={3}
              />
              <line
                x1={RIGHT_JAW_X}
                y1={BEAM_Y}
                x2={RIGHT_JAW_X}
                y2={BEAM_Y + 42 * Math.min(1, adBBeamSpring)}
                stroke={TOKENS.accent}
                strokeWidth={2.8}
              />
              <circle
                cx={RIGHT_JAW_X}
                cy={BEAM_Y + 42 * Math.min(1, adBBeamSpring)}
                r={5.5}
                fill={TOKENS.accent}
              />
            </g>
          )}

          {/* Sliding Caliper Vernier Diamond Cursor */}
          <polygon
            points={`${scannerX},${BEAM_Y - 11} ${scannerX + 8},${BEAM_Y} ${scannerX},${BEAM_Y + 11} ${scannerX - 8},${BEAM_Y}`}
            fill={TOKENS.surfaceBg}
            stroke={TOKENS.accent}
            strokeWidth={2.4}
          />

          {/* Top Stem + Center CAD Reticle (+) + Alive #38BDF8 Pulse Ring */}
          <line
            x1={CALIPER_CENTER_X}
            y1={2}
            x2={CALIPER_CENTER_X}
            y2={BEAM_Y - 12}
            stroke={TOKENS.accent}
            strokeWidth={2.6}
          />
          <circle
            cx={CALIPER_CENTER_X}
            cy={BEAM_Y}
            r={reticlePulseRadius}
            fill="none"
            stroke={TOKENS.accent}
            strokeWidth={2.2}
            opacity={reticlePulseOpacity}
          />
          <circle
            cx={CALIPER_CENTER_X}
            cy={BEAM_Y}
            r={12}
            fill={TOKENS.surfaceBg}
            stroke={TOKENS.accent}
            strokeWidth={2.6}
          />
          <line
            x1={CALIPER_CENTER_X - 6}
            y1={BEAM_Y}
            x2={CALIPER_CENTER_X + 6}
            y2={BEAM_Y}
            stroke={TOKENS.ink}
            strokeWidth={2}
          />
          <line
            x1={CALIPER_CENTER_X}
            y1={BEAM_Y - 6}
            x2={CALIPER_CENTER_X}
            y2={BEAM_Y + 6}
            stroke={TOKENS.ink}
            strokeWidth={2}
          />
        </svg>

        {/* 3) Twin 34px Geist Mono CAD Pills ('AD A' @ local 32, 'AD B' @ local 57) */}
        <div
          style={{
            width: CALIPER_WIDTH,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 36,
          }}
        >
          {CAD_PILLS.map((pill, idx) => {
            const spawned = localFrame >= pill.spawnFrame;
            const pillSpring = spawned
              ? spring({
                  frame: localFrame - pill.spawnFrame,
                  fps,
                  config: { damping: 15, stiffness: 238, mass: 0.54 },
                })
              : 0;
            const pillOpacity = interpolate(pillSpring, [0, 0.55, 1], [0, 0.92, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            // Tactile word-sync pulses + subtle deterministic CAD laser sweep inside mounted pill
            const extraBounce =
              pill.id === 'ad-a'
                ? reelWordPulse * 0.042 + twiceWordPulse * 0.024
                : 0;
            const pillScale = 0.84 + 0.16 * pillSpring + extraBounce;
            const pillTranslateY = (1 - Math.min(1, pillSpring)) * 16;

            // Crisp vector lock-ring expanding once on spawn (zero CSS neon box-shadow)
            const lockRingProgress = spawned
              ? interpolate(localFrame - pill.spawnFrame, [0, 16], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 0;
            const lockRingOpacity = spawned
              ? interpolate(localFrame - pill.spawnFrame, [0, 4, 16], [0.85, 0.65, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 0;

            // Interior blueprint vertical scanline keeping settled hold tactile & alive
            const innerScanX = ((localFrame * 4.4 + idx * 140) % 380) - 24;

            return (
              <div
                key={pill.id}
                style={{
                  position: 'relative',
                  height: 112,
                  borderRadius: 22,
                  border: '2px dashed rgba(147, 197, 253, 0.28)',
                  backgroundColor: 'rgba(12, 40, 82, 0.34)',
                  boxSizing: 'border-box',
                }}
              >
                {/* Expanding CAD Vector Lock Frame on Spawn */}
                {lockRingOpacity > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -2,
                      borderRadius: 24,
                      border: `2.2px solid ${TOKENS.accent}`,
                      opacity: lockRingOpacity,
                      transform: `scale(${(1 + lockRingProgress * 0.1).toFixed(4)})`,
                      pointerEvents: 'none',
                    }}
                  />
                )}

                {/* Active Bold 34px Geist Mono CAD Pill */}
                {spawned && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -2,
                      borderRadius: 22,
                      backgroundColor: TOKENS.surfaceBg,
                      border: `2.8px solid ${TOKENS.accent}`,
                      boxShadow: TOKENS.cardShadow,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 18,
                      boxSizing: 'border-box',
                      opacity: pillOpacity,
                      transform: `translateY(${pillTranslateY.toFixed(2)}px) scale(${pillScale.toFixed(4)})`,
                    }}
                  >
                    {/* clipped interior CAD scan sweep */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 19,
                        overflow: 'hidden',
                        pointerEvents: 'none',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          left: innerScanX,
                          width: 34,
                          background:
                            'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.16) 75%, rgba(56,189,248,0.34) 100%)',
                        }}
                      />
                    </div>

                    {/* 4 Crisp 8x8px #38BDF8 CAD Selection Vertex Handles */}
                    {CORNER_POSITIONS.map((pos, cIdx) => (
                      <span
                        key={cIdx}
                        style={{
                          position: 'absolute',
                          width: 8,
                          height: 8,
                          backgroundColor: TOKENS.accent,
                          ...pos,
                        }}
                      />
                    ))}

                    {/* Architectural Reels Vector Icon Badge */}
                    <div
                      style={{
                        position: 'relative',
                        width: 54,
                        height: 54,
                        borderRadius: 14,
                        backgroundColor: TOKENS.surfaceAltBg,
                        border: '1.8px solid rgba(56, 189, 248, 0.58)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transform:
                          pill.id === 'ad-a'
                            ? `scale(${(1 + reelWordPulse * 0.12).toFixed(4)})`
                            : 'none',
                      }}
                    >
                      <ReelVectorIcon kind="reels" size={28} color="#38BDF8" />
                    </div>

                    {/* Bold 34px Geist Mono Specimen Label */}
                    <span
                      style={{
                        position: 'relative',
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 34,
                        fontWeight: 850,
                        letterSpacing: '0.04em',
                        color: TOKENS.ink,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {pill.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
};
