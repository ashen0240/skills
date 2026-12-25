import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  REEL_FONTS,
  REEL_STYLES,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

const TOTAL_VIEWERS = 20;
const HATCH_COUNT = 42;
const HATCH_SPACING = 18;
const VIEWPORT_HEIGHT = 144;

const SolidViewerSilhouette: React.FC<{
  isStaying: boolean;
  dropPop: number;
  highlightPulse: number;
}> = ({ isStaying, dropPop, highlightPulse }) => {
  const fillCol = isStaying
    ? highlightPulse > 0.5
      ? '#1D4ED8'
      : '#2563EB'
    : 'rgba(220, 38, 38, 0.24)';

  const slashLength = 52;
  const slashDraw = 0.72 + 0.28 * Math.min(1, Math.max(0, dropPop));

  return (
    <svg
      width={68}
      height={68}
      viewBox="0 0 64 64"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Solid geometric head (DhSXCN0uq96 #11 bold silhouette proportion) */}
      <circle cx="32" cy="17.5" r="11.5" fill={fillCol} />

      {/* Solid rounded-shoulder torso bust */}
      <path
        d="M11 54.5C11 41.2 19.8 33.5 32 33.5C44.2 33.5 53 41.2 53 54.5C53 56.9 51.1 58.8 48.7 58.8H15.3C12.9 58.8 11 56.9 11 54.5Z"
        fill={fillCol}
      />

      {isStaying ? (
        /* Crisp chest checkmark matching DhSXCN0uq96 #11 active audience silhouettes */
        <path
          d="M26.2 47.2L30.2 51.2L38.4 43.0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        /* High-contrast knockout + danger-red diagonal slash across dropped viewer */
        <g>
          <line
            x1={14}
            y1={52}
            x2={14 + 36 * slashDraw}
            y2={52 - 40 * slashDraw}
            stroke="#FEF2F2"
            strokeWidth={7.2}
            strokeLinecap="round"
          />
          <line
            x1={14}
            y1={52}
            x2={14 + 36 * slashDraw}
            y2={52 - 40 * slashDraw}
            stroke="#DC2626"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={slashLength}
            strokeDashoffset={0}
          />
        </g>
      )}
    </svg>
  );
};

export const Scene02: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES.minimalistic;

  // 3:4 top & bottom red hatched crop curtains slide inward across localFrame 52..90 (global 190..228)
  // reaching 42px by global 216 (localFrame 78) and 48px by global 228 (localFrame 90),
  // slicing directly across the 50% vertical midpoints of both lines of "7 HOOKS FOR / VERTICAL VIDEO"
  const cropMaskHeight = interpolate(localFrame, [52, 78, 90], [0, 42, 48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Status badge flips to "3:4 HEADLINE CHOPPED" at localFrame 75 (global 213) right as the 35px crop boundary slices into the headline glyphs
  const isChopped = localFrame >= 75;
  const chopPillPop = isChopped
    ? spring({
        frame: localFrame - 75,
        fps,
        config: { damping: 16, stiffness: 235, mass: 0.55 },
      })
    : 0;

  // Strictly monotonic active viewer count from localFrame 0..141 (global 138..279):
  // All 20/20 tiles start active & royal-blue from localFrame 0, then 8 viewers drop off monotonically 20 -> 12 across localFrame 80..112
  const activeStay = Math.round(
    interpolate(localFrame, [80, 112], [TOTAL_VIEWERS, 12], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const droppedCount = TOTAL_VIEWERS - activeStay;

  // Dynamic header pill never contradicts activeStay or bottom counter mid-transition
  const crowdBadgeLabel =
    droppedCount === 0
      ? '20 REELS VIEWERS \u00b7 INITIAL IMPRESSIONS'
      : `IG 3:4 CROP \u00b7 ${droppedCount} ${droppedCount === 1 ? 'VIEWER' : 'VIEWERS'} DROPPED OFF`;

  // Slim 10px bottom retention bar interpolates 100% -> 60% across localFrame 80..136
  const retentionWidthPct = interpolate(localFrame, [80, 136], [100, 60], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle pre-crop scan sweep across localFrame 26..52 keeps early stage purposeful before curtains clamp in
  const scanLineProgress = interpolate(localFrame, [26, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showPreScan = localFrame >= 26 && localFrame < 54;

  // Deterministic CAD hatch drift inside active 3:4 crop masks keeps micro-motion alive through localFrame 141
  const hatchOffset = (localFrame * 0.6) % HATCH_SPACING;
  const showCropBorder = cropMaskHeight > 0.5;

  // Active spotlight row sweep across localFrame 18..56 ("Watch twenty viewers scroll past")
  const sweepIndex = interpolate(localFrame, [16, 54], [0, 19], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderCropHatch = () => (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 640 48"
      preserveAspectRatio="none"
      style={{ display: 'block', pointerEvents: 'none' }}
    >
      {Array.from({ length: HATCH_COUNT }).map((_, idx) => {
        const x = idx * HATCH_SPACING - 36 + hatchOffset;
        return (
          <line
            key={idx}
            x1={x}
            y1={48}
            x2={x + 28}
            y2={0}
            stroke={tokens.dangerAccent}
            strokeWidth={1.75}
            strokeOpacity={0.26}
          />
        );
      })}
    </svg>
  );

  const renderHeadlineLines = (color: string, opacity: number, shiftY = 0) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        transform: shiftY !== 0 ? `translateY(${shiftY}px)` : undefined,
      }}
    >
      {/* Line 1: cap ink spans y = 34.9..60.8px (exact 50% vertical midpoint at y = 48px) */}
      <div
        style={{
          position: 'absolute',
          top: 32,
          left: 24,
          fontFamily: REEL_FONTS.sans,
          fontSize: 36,
          fontWeight: 900,
          color,
          letterSpacing: '-0.028em',
          lineHeight: '36px',
          whiteSpace: 'nowrap',
        }}
      >
        7 HOOKS FOR
      </div>

      {/* Line 2: cap ink spans y = 82.9..108.8px (exact 50% vertical midpoint at y = 96px = 144 - 48) */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 24,
          fontFamily: REEL_FONTS.sans,
          fontSize: 36,
          fontWeight: 900,
          color,
          letterSpacing: '-0.028em',
          lineHeight: '36px',
          whiteSpace: 'nowrap',
        }}
      >
        VERTICAL VIDEO
      </div>
    </div>
  );

  return (
    <SceneFrame align="stretch" paddingRight={42}>
      {/* Width = 912 - 42 = 870px (x = 84..954px) -> every right label & counter stays strictly left of x = 955px */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* 1) Top Headline-Crop Preview Card (158px tall: 144px viewport + 10px retention bar + 4px border) */}
        <div
          style={{
            width: '100%',
            height: VIEWPORT_HEIGHT + 14,
            backgroundColor: '#FFFFFF',
            border: `2px solid ${isChopped ? '#FCA5A5' : '#CBD5E1'}`,
            borderRadius: 24,
            boxShadow: tokens.cardShadow,
            overflow: 'hidden',
            position: 'relative',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Main 144px preview row above the 10px retention bar */}
          <div
            style={{
              height: VIEWPORT_HEIGHT,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'stretch',
              justifyContent: 'space-between',
            }}
          >
            {/* Left Headline Viewport with top & bottom 3:4 red hatched curtains slicing through the headline */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                height: VIEWPORT_HEIGHT,
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: '#FFFFFF',
              }}
            >
              {/* Subtle pre-crop vertical guide sweep (localFrame 26..52) */}
              {showPreScan && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${scanLineProgress * 100}%`,
                    width: 2,
                    backgroundColor: 'rgba(37, 99, 235, 0.22)',
                    pointerEvents: 'none',
                    zIndex: 1,
                  }}
                />
              )}

              {/* Clipped & dimmed upper overflow of "7 HOOKS FOR" inside the top 3:4 red crop zone */}
              {cropMaskHeight > 0.5 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: `inset(0px 0px ${VIEWPORT_HEIGHT - cropMaskHeight}px 0px)`,
                    zIndex: 1,
                  }}
                >
                  {renderHeadlineLines('#DC2626', 0.2, isChopped ? -1.5 : 0)}
                </div>
              )}

              {/* Clipped & dimmed lower overflow of "VERTICAL VIDEO" inside the bottom 3:4 red crop zone */}
              {cropMaskHeight > 0.5 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: `inset(${VIEWPORT_HEIGHT - cropMaskHeight}px 0px 0px 0px)`,
                    zIndex: 1,
                  }}
                >
                  {renderHeadlineLines('#DC2626', 0.2, isChopped ? 1.5 : 0)}
                </div>
              )}

              {/* Surviving uncropped center strip — strictly clipped between top and bottom 3:4 crop boundaries */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `inset(${cropMaskHeight}px 0px ${cropMaskHeight}px 0px)`,
                  zIndex: 2,
                }}
              >
                {renderHeadlineLines('#0F172A', 1, 0)}
              </div>

              {/* Top 3:4 dashed #DC2626 hatched crop curtain slicing dead across "7 HOOKS FOR" midpoint */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: cropMaskHeight,
                  backgroundColor: 'rgba(220, 38, 38, 0.11)',
                  borderBottom: showCropBorder ? '2.5px dashed #DC2626' : 'none',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  zIndex: 3,
                }}
              >
                {showCropBorder && renderCropHatch()}
              </div>

              {/* Bottom 3:4 dashed #DC2626 hatched crop curtain slicing dead across "VERTICAL VIDEO" midpoint */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: cropMaskHeight,
                  backgroundColor: 'rgba(220, 38, 38, 0.11)',
                  borderTop: showCropBorder ? '2.5px dashed #DC2626' : 'none',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  zIndex: 3,
                }}
              >
                {showCropBorder && renderCropHatch()}
              </div>
            </div>

            {/* Right Status Pill Bay (strictly left of x = 955px IG action rail) */}
            <div
              style={{
                flexShrink: 0,
                padding: '0 18px',
                borderLeft: '1.5px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4,
              }}
            >
              <div
                style={{
                  padding: '9px 14px',
                  borderRadius: 999,
                  backgroundColor: isChopped ? '#FEE2E2' : tokens.accentSoft,
                  border: `2px solid ${isChopped ? '#DC2626' : tokens.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transform: isChopped ? `scale(${0.93 + 0.07 * chopPillPop})` : 'scale(1)',
                }}
              >
                <ReelVectorIcon
                  kind="crop"
                  size={18}
                  color={isChopped ? '#DC2626' : tokens.accent}
                />
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    color: isChopped ? '#DC2626' : tokens.accent,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isChopped ? '3:4 HEADLINE CHOPPED' : '9:16 FULL HEADLINE'}
                </span>
              </div>
            </div>
          </div>

          {/* Slim 10px animated retention bar at the bottom of the top preview card (100% -> 60% across 80..136) */}
          <div
            style={{
              width: '100%',
              height: 10,
              flexShrink: 0,
              backgroundColor: droppedCount > 0 ? '#FEE2E2' : '#EFF6FF',
              borderTop: '1px solid #E2E8F0',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${retentionWidthPct}%`,
                height: '100%',
                backgroundColor: tokens.accent,
                borderRight: droppedCount > 0 ? '4px solid #DC2626' : 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* 2) Hero Stage Component: Bold DhSXCN0uq96 #11 Solid 4x5 Audience Crowd Matrix (20 -> 12 STAY monotonically) */}
        <div
          style={{
            width: '100%',
            borderRadius: 28,
            backgroundColor: tokens.surfaceBg,
            border: `2px solid ${tokens.surfaceBorder}`,
            boxShadow: tokens.cardShadow,
            padding: '26px 28px 24px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          {/* Synchronized Dynamic Header Pill */}
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: droppedCount > 0 ? '#FEE2E2' : tokens.accent,
              border: `2px solid ${droppedCount > 0 ? '#DC2626' : tokens.accent}`,
              color: droppedCount > 0 ? '#DC2626' : tokens.accentInk,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 850,
              letterSpacing: '0.07em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <ReelVectorIcon
              kind={droppedCount > 0 ? 'alert' : 'users'}
              size={18}
              color={droppedCount > 0 ? '#DC2626' : tokens.accentInk}
            />
            <span>{crowdBadgeLabel}</span>
          </div>

          {/* 4x5 Bold Solid Viewer Silhouette Grid */}
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 16,
            }}
          >
            {Array.from({ length: TOTAL_VIEWERS }).map((_, idx) => {
              const isStaying = idx < activeStay;

              // All 20 tiles are already lit royal-blue at localFrame 0, with a brisk staggered entrance scale 0.84 -> 1.0
              const enterSpring = spring({
                frame: Math.max(0, localFrame - idx * 0.8),
                fps,
                config: { damping: 16, stiffness: 240, mass: 0.5 },
              });

              // Exact frame when tile idx (19 down to 12) crosses below activeStay
              const tileDropFrame = 80 + ((19.5 - idx) / 8) * 32;
              const dropPop = !isStaying
                ? spring({
                    frame: Math.max(0, localFrame - tileDropFrame),
                    fps,
                    config: { damping: 15, stiffness: 250, mass: 0.5 },
                  })
                : 0;

              // Gentle attention wave across localFrame 16..54 before crop drop-off begins
              const distToSweep = Math.abs(sweepIndex - idx);
              const highlightPulse =
                localFrame >= 16 && localFrame < 56 && distToSweep < 1.8
                  ? 1 - distToSweep / 1.8
                  : 0;

              const tileScale = isStaying
                ? (0.94 + 0.06 * enterSpring) * (1 + 0.025 * highlightPulse)
                : 0.97 - 0.03 * dropPop;
              const iconScale = isStaying ? 0.84 + 0.16 * enterSpring : 0.95;

              return (
                <div
                  key={idx}
                  style={{
                    height: 94,
                    borderRadius: 20,
                    backgroundColor: isStaying
                      ? highlightPulse > 0.35
                        ? '#DBEAFE'
                        : '#EFF6FF'
                      : '#FEF2F2',
                    border: isStaying
                      ? `2.2px solid ${highlightPulse > 0.35 ? '#1D4ED8' : tokens.accent}`
                      : '2px dashed #F87171',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    transform: `scale(${tileScale})`,
                  }}
                >
                  <div style={{ transform: `scale(${iconScale})`, display: 'flex' }}>
                    <SolidViewerSilhouette
                      isStaying={isStaying}
                      dropPop={dropPop}
                      highlightPulse={highlightPulse}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Synchronized Bottom Stay Counter */}
          <div
            style={{
              width: '100%',
              borderTop: `1.5px solid ${tokens.surfaceBorder}`,
              paddingTop: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: tokens.mutedInk,
              }}
            >
              ACTIVE VIEWERS STAYING
            </span>
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: '-0.02em',
                color: tokens.accent,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {`${activeStay} / ${TOTAL_VIEWERS} STAY`}
            </span>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
