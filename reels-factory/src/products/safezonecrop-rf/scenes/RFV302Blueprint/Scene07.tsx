import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_STYLES,
  ReelStyleId,
  SceneFrame,
  SpecSheetMarquee,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'blueprint-light-sheet';
const TOKENS = REEL_STYLES['blueprint-light-sheet'];

const STAGE_INNER_WIDTH = 888; // 912 stageWidth - 24 paddingRight
const SHEET_STACK_HEIGHT = 712;

// Exact column centers inside SpecSheetMarquee's 2x2 grid (padding 22 + border 2 = 24px inset, 16px gap)
const LEFT_COL_CENTER_X = 230;
const RIGHT_COL_CENTER_X = 658;
const CENTER_AXIS_X = STAGE_INNER_WIDTH / 2; // 444

const BRIDGE_TOP = 390;
const BRIDGE_HEIGHT = 172;
const BEAM_Y = 86;
const CALIPER_TICK_COUNT = 29;

export const Scene07: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Word-exact local triggers (Scene07 starts at global 533):
  // 'blocked' = 19 (-> marqueeStartFrame = 17), 'clicks' = 45, 'doubled' = 55 (-> click/highlight = 53)
  const isBlockedLocked = localFrame >= 17;
  const isDoubled = localFrame >= 53;

  // Bridge entrance draws cleanly from frame 0 so frame 0 is active immediately upon whip-up
  const bridgeEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 195, mass: 0.56 },
  });

  const blockedSpring = isBlockedLocked
    ? spring({
        frame: localFrame - 17,
        fps,
        config: { damping: 17, stiffness: 220, mass: 0.54 },
      })
    : 0;

  const doubledSpring = isDoubled
    ? spring({
        frame: localFrame - 53,
        fps,
        config: { damping: 16, stiffness: 230, mass: 0.52 },
      })
    : 0;

  // Tactile micro-scale punch on 'blocked' (17) and 'doubled' (53), settling cleanly within 12 frames
  const blockedPunch = isBlockedLocked
    ? interpolate(localFrame - 17, [0, 4, 12], [0, 0.014, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const doubledPunch = isDoubled
    ? interpolate(localFrame - 53, [0, 4, 13], [0, 0.022, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const sheetScale = 1 + blockedPunch + doubledPunch;

  // Continuous architectural CAD laser sweep inside the 2x2 marquee area (keeps settled 39f hold alive)
  const marqueeScanY = interpolate(localFrame % 64, [0, 63], [14, 354], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Expanding vector verification reticle burst on '0 PX' at local 17 and on '2.0x' at local 53
  const blockedRingProgress = isBlockedLocked
    ? interpolate(localFrame - 17, [0, 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const blockedRingOpacity = isBlockedLocked
    ? interpolate(localFrame - 17, [0, 4, 16], [0.85, 0.6, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const doubledRingProgress = isDoubled
    ? interpolate(localFrame - 53, [0, 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const doubledRingOpacity = isDoubled
    ? interpolate(localFrame - 53, [0, 5, 18], [0.92, 0.68, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Architectural Vernier caliper jaws & diamond carriage shifting from 1.0x/0-BLOCKED (left) -> 2.0x (right)
  const jawBreathPx = Math.sin(localFrame * 0.18) * 4.5;
  const outerLeftX =
    interpolate(bridgeEnter, [0, 1], [CENTER_AXIS_X - 90, 88], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) - jawBreathPx;
  const outerRightX =
    interpolate(bridgeEnter, [0, 1], [CENTER_AXIS_X + 90, STAGE_INNER_WIDTH - 88], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) + jawBreathPx;

  const subtleCarriageDrift = Math.sin(localFrame * 0.16) * 3.5;
  const carriageX =
    interpolate(doubledSpring, [0, 1], [LEFT_COL_CENTER_X, RIGHT_COL_CENTER_X], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) + subtleCarriageDrift;

  // Vernier scanner wave illuminating graduated ruler ticks
  const scannerWave = (Math.sin(localFrame * 0.15 - Math.PI / 2) + 1) / 2;
  const scannerX = interpolate(scannerWave, [0, 1], [outerLeftX + 24, outerRightX - 24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Repeating 26-frame CAD reticle pulse ring on center summation node
  const pulseCycle = (localFrame % 26) / 25;
  const centerPulseRadius = interpolate(pulseCycle, [0, 1], [13, 34], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const centerPulseOpacity = interpolate(pulseCycle, [0, 0.25, 1], [0.78, 0.52, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Footer framing L-brackets expand crisply when '2x CLICKS' locks at local 53
  const footerBracketOffset = interpolate(doubledSpring, [0, 1], [76, 48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const footerBracketColor = isDoubled ? TOKENS.accent : TOKENS.surfaceBorder;

  return (
    <SceneFrame
      align="stretch"
      paddingRight={24}
      enterTransition="whip-up"
      exitTransition="whip-up"
      sceneDurationInFrames={99}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: SHEET_STACK_HEIGHT,
          boxSizing: 'border-box',
          transform: `scale(${sheetScale.toFixed(4)})`,
          transformOrigin: 'center center',
        }}
      >
        {/* 1) REV B Light Architectural Spec Sheet Marquee (1:1 made-twice-navy parity) */}
        <SpecSheetMarquee
          marqueeStartFrame={17}
          styleId={STYLE_ID}
          specs={[
            { key: 'BLOCKED', value: '0 PX', note: 'Clear' },
            { key: 'SPEC', value: '720 PX', note: 'Ad B' },
            { key: 'AD A', value: '1.0×', note: 'Cut' },
            { key: 'AD B', value: '2.0×', note: 'Clicks', highlight: isDoubled },
          ]}
          footerOverline="REV B"
          footerTitle={isDoubled ? '2× CLICKS' : '0 BLOCKED'}
        />

        {/* Subtle Clipped Blueprint Laser Scanline across the 2x2 Spec Sheet */}
        <div
          style={{
            position: 'absolute',
            top: 4,
            left: 4,
            right: 4,
            height: 360,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: marqueeScanY - 22,
              left: 0,
              right: 0,
              height: 24,
              background:
                'linear-gradient(180deg, rgba(37, 99, 235, 0) 0%, rgba(37, 99, 235, 0.09) 85%, rgba(37, 99, 235, 0.32) 100%)',
              borderBottom: `1.8px solid rgba(37, 99, 235, 0.48)`,
            }}
          />
        </div>

        {/* Word-Synced Vector CAD Lock Pulse over 'BLOCKED: 0 PX' at localFrame 17 */}
        {blockedRingOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 24,
              width: 412,
              height: 152,
              borderRadius: 20,
              border: `2.5px solid ${TOKENS.accent}`,
              opacity: blockedRingOpacity,
              transform: `scale(${(1 + blockedRingProgress * 0.07).toFixed(4)})`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Word-Synced Vector CAD Lock Pulse over 'AD B: 2.0x' at localFrame 53 */}
        {doubledRingOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 452,
              top: 192,
              width: 412,
              height: 154,
              borderRadius: 20,
              border: `3px solid ${TOKENS.accent}`,
              opacity: doubledRingOpacity,
              transform: `scale(${(1 + doubledRingProgress * 0.085).toFixed(4)})`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* 2) Pure-SVG Architectural CAD Vernier & Multiplier Bridge (zero extra words, bridges marquee -> footer) */}
        <svg
          width={STAGE_INNER_WIDTH}
          height={BRIDGE_HEIGHT}
          viewBox={`0 0 ${STAGE_INNER_WIDTH} ${BRIDGE_HEIGHT}`}
          style={{
            position: 'absolute',
            top: BRIDGE_TOP,
            left: 0,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          {/* Baseline dashed drafting rail between caliper jaws */}
          <line
            x1={outerLeftX}
            y1={BEAM_Y}
            x2={outerRightX}
            y2={BEAM_Y}
            stroke="rgba(30, 58, 95, 0.26)"
            strokeWidth={2}
            strokeDasharray="6 6"
          />

          {/* Outer Left & Right Breathing Vernier Caliper Brackets */}
          <path
            d={`M ${outerLeftX + 14} ${BEAM_Y - 20} L ${outerLeftX} ${BEAM_Y - 20} L ${outerLeftX} ${BEAM_Y + 20} L ${outerLeftX + 14} ${BEAM_Y + 20}`}
            fill="none"
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${outerRightX - 14} ${BEAM_Y - 20} L ${outerRightX} ${BEAM_Y - 20} L ${outerRightX} ${BEAM_Y + 20} L ${outerRightX - 14} ${BEAM_Y + 20}`}
            fill="none"
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Graduated Architectural CAD Ruler Ticks */}
          {Array.from({ length: CALIPER_TICK_COUNT }).map((_, idx) => {
            const ratio = idx / (CALIPER_TICK_COUNT - 1);
            const tickX = 124 + ratio * (STAGE_INNER_WIDTH - 248);
            if (tickX <= outerLeftX + 10 || tickX >= outerRightX - 10) {
              return null;
            }
            const distScanner = Math.abs(tickX - scannerX);
            const distCarriage = Math.abs(tickX - carriageX);
            const proximity = interpolate(
              Math.min(distScanner, distCarriage),
              [0, 68],
              [1, 0],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              },
            );
            const isMajor = idx % 4 === 0;
            const halfLen = (isMajor ? 11 : 5.5) + proximity * 4.5;
            return (
              <line
                key={idx}
                x1={tickX}
                y1={BEAM_Y - halfLen}
                x2={tickX}
                y2={BEAM_Y + halfLen}
                stroke={proximity > 0.35 ? TOKENS.accent : 'rgba(10, 34, 70, 0.28)'}
                strokeWidth={isMajor || proximity > 0.45 ? 2.2 : 1.5}
                opacity={0.45 + 0.55 * proximity}
              />
            );
          })}

          {/* Left Column Feed (under 'BLOCKED: 0 PX' / 'AD A: 1.0x') -> Center Summation Node */}
          <line
            x1={LEFT_COL_CENTER_X}
            y1={6}
            x2={LEFT_COL_CENTER_X}
            y2={BEAM_Y}
            stroke={isBlockedLocked ? TOKENS.ink : 'rgba(30, 58, 95, 0.32)'}
            strokeWidth={2.4}
            opacity={0.4 + 0.6 * Math.min(1, blockedSpring)}
          />
          <line
            x1={LEFT_COL_CENTER_X}
            y1={BEAM_Y}
            x2={
              LEFT_COL_CENTER_X +
              (CENTER_AXIS_X - LEFT_COL_CENTER_X) * Math.min(1, blockedSpring)
            }
            y2={BEAM_Y}
            stroke={isDoubled ? 'rgba(37, 99, 235, 0.42)' : TOKENS.accent}
            strokeWidth={2.6}
          />
          <circle
            cx={LEFT_COL_CENTER_X}
            cy={6}
            r={5}
            fill={isBlockedLocked ? TOKENS.ink : TOKENS.mutedInk}
          />

          {/* Right Column Inactive Guide + Active #2563EB Multiplier Feed at localFrame 53 (under 'AD B: 2.0x') */}
          <line
            x1={RIGHT_COL_CENTER_X}
            y1={6}
            x2={RIGHT_COL_CENTER_X}
            y2={BEAM_Y}
            stroke="rgba(30, 58, 95, 0.30)"
            strokeWidth={2}
            strokeDasharray="5 5"
          />
          {doubledSpring > 0.01 && (
            <g>
              <line
                x1={RIGHT_COL_CENTER_X}
                y1={6}
                x2={RIGHT_COL_CENTER_X}
                y2={6 + (BEAM_Y - 6) * Math.min(1, doubledSpring)}
                stroke={TOKENS.accent}
                strokeWidth={3.2}
              />
              <line
                x1={RIGHT_COL_CENTER_X}
                y1={BEAM_Y}
                x2={
                  RIGHT_COL_CENTER_X -
                  (RIGHT_COL_CENTER_X - CENTER_AXIS_X) * Math.min(1, doubledSpring)
                }
                y2={BEAM_Y}
                stroke={TOKENS.accent}
                strokeWidth={3.2}
              />
            </g>
          )}
          <circle
            cx={RIGHT_COL_CENTER_X}
            cy={6}
            r={isDoubled ? 6.5 : 5}
            fill={isDoubled ? TOKENS.accent : TOKENS.mutedInk}
          />

          {/* Sliding Vernier Diamond Indicator (snaps from Left 1.0x/0-BLOCKED -> Right 2.0x on 'doubled') */}
          <polygon
            points={`${carriageX},${BEAM_Y - 13} ${carriageX + 10},${BEAM_Y} ${carriageX},${BEAM_Y + 13} ${carriageX - 10},${BEAM_Y}`}
            fill={isDoubled ? TOKENS.accent : TOKENS.surfaceBg}
            stroke={isDoubled ? TOKENS.ink : TOKENS.accent}
            strokeWidth={2.4}
          />

          {/* Center Summation Reticle (+) & Vertical Verdict Feed down to Monumental Footer */}
          <line
            x1={CENTER_AXIS_X}
            y1={BEAM_Y + 14}
            x2={CENTER_AXIS_X}
            y2={BRIDGE_HEIGHT - 12}
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={isDoubled ? 3.2 : 2.5}
          />
          <polyline
            points={`${CENTER_AXIS_X - 7},${BRIDGE_HEIGHT - 18} ${CENTER_AXIS_X},${BRIDGE_HEIGHT - 10} ${CENTER_AXIS_X + 7},${BRIDGE_HEIGHT - 18}`}
            fill="none"
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle
            cx={CENTER_AXIS_X}
            cy={BEAM_Y}
            r={centerPulseRadius}
            fill="none"
            stroke={TOKENS.accent}
            strokeWidth={2.2}
            opacity={centerPulseOpacity}
          />
          <circle
            cx={CENTER_AXIS_X}
            cy={BEAM_Y}
            r={14}
            fill={TOKENS.surfaceBg}
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.8}
          />
          <line
            x1={CENTER_AXIS_X - 6.5}
            y1={BEAM_Y}
            x2={CENTER_AXIS_X + 6.5}
            y2={BEAM_Y}
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.2}
          />
          <line
            x1={CENTER_AXIS_X}
            y1={BEAM_Y - 6.5}
            x2={CENTER_AXIS_X}
            y2={BEAM_Y + 6.5}
            stroke={isDoubled ? TOKENS.accent : TOKENS.ink}
            strokeWidth={2.2}
          />
        </svg>

        {/* Architectural CAD Corner Registration L-Ticks Framing the Monumental Verdict Footer */}
        {[
          { bottom: 92, left: footerBracketOffset, topB: true, leftB: true },
          { bottom: 92, right: footerBracketOffset, topB: true, leftB: false },
          { bottom: 8, left: footerBracketOffset, topB: false, leftB: true },
          { bottom: 8, right: footerBracketOffset, topB: false, leftB: false },
        ].map((corner, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: 18,
              height: 18,
              bottom: corner.bottom,
              ...(corner.left !== undefined ? { left: corner.left } : { right: corner.right }),
              borderTop: corner.topB ? `2.6px solid ${footerBracketColor}` : 'none',
              borderBottom: !corner.topB ? `2.6px solid ${footerBracketColor}` : 'none',
              borderLeft: corner.leftB ? `2.6px solid ${footerBracketColor}` : 'none',
              borderRight: !corner.leftB ? `2.6px solid ${footerBracketColor}` : 'none',
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* 3) Curved-Arc Vector Pointer Cursor Clicking '2.0x' at localFrame 53 (-2f before 'doubled' at 55) */}
        <CurvedVectorCursor
          fromX={224}
          fromY={104}
          toX={586}
          toY={270}
          moveStartFrame={35}
          moveDurationFrames={18}
          clickFrame={53}
          accentColor={TOKENS.accent}
          hideAfterFrame={86}
        />
      </div>
    </SceneFrame>
  );
};
