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

const PHONE_WIDTH = 400;
const PHONE_HEIGHT = 640;
const BEZEL_INSET = 3;
const DOCK_HEIGHT = 168;
const SHUTTER_REST_HEIGHT = 56;
const CTA_TOP_IN_DOCK = 10;
const CTA_HEIGHT = 64;

// Scene-local word triggers (Scene03 global startFrame = 199, duration = 100, Sequence overlap = 106):
// 'four twenty pixel' = 26..54 | 'bottom bar' = 54..72 | 'buried' = 72..80 (-2f impact = 70)
const COUNT_START_FRAME = 26;
const COUNT_DURATION_FRAMES = 28;
const SHUTTER_CLAMP_FRAME = 54;
const BURIED_IMPACT_FRAME = 70;

export const Scene03: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  const isCounting = localFrame >= COUNT_START_FRAME;
  const isBuried = localFrame >= BURIED_IMPACT_FRAME;

  // 1) Monotonic -420px measurement progress (localFrame 26..54 on "four twenty pixel")
  const countProgress = interpolate(
    localFrame - COUNT_START_FRAME,
    [0, COUNT_DURATION_FRAMES],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  // 2) Bottom 420px HUD shutter clamp upward over CTA (localFrame 54..70 on "bottom bar")
  const clampSpring =
    localFrame >= SHUTTER_CLAMP_FRAME
      ? spring({
          frame: localFrame - SHUTTER_CLAMP_FRAME,
          fps,
          config: { damping: 19, stiffness: 138, mass: 0.76 },
        })
      : 0;
  const clampProgress = interpolate(clampSpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shutterHeight =
    SHUTTER_REST_HEIGHT + (DOCK_HEIGHT - SHUTTER_REST_HEIGHT) * clampProgress;
  const bladeYInDock = DOCK_HEIGHT - shutterHeight;

  // Exact pixel split where the rising shutter blade slices across the 64px CTA button
  const cutWithinCta = interpolate(
    bladeYInDock - CTA_TOP_IN_DOCK,
    [0, CTA_HEIGHT],
    [0, CTA_HEIGHT],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  // 3) Burial lock & rose-danger impact at localFrame 70 (-2f before "buried" at 72)
  const burySpring = isBuried
    ? spring({
        frame: localFrame - BURIED_IMPACT_FRAME,
        fps,
        config: { damping: 15, stiffness: 235, mass: 0.54 },
      })
    : 0;
  const buryClamped = interpolate(burySpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const strikeWidthPct = interpolate(
    localFrame - BURIED_IMPACT_FRAME,
    [0, 8],
    [0, 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  // Tactile mechanical clamp recoil when the shutter slams shut at localFrame 70
  const impactElapsed = localFrame - BURIED_IMPACT_FRAME;
  const phoneClampThudY =
    impactElapsed >= 0 && impactElapsed <= 9
      ? interpolate(impactElapsed, [0, 2.5, 9], [0, -4.5, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Deterministic micro-motion keeping pre-clamp & post-burial hold frames (70..99) alive
  const ctaIdlePulse =
    1 + 0.012 * Math.sin(localFrame * 0.2) * (1 - clampProgress);
  const dangerPulse = isBuried
    ? 0.5 + 0.5 * Math.sin((localFrame - BURIED_IMPACT_FRAME) * 0.24)
    : 0;
  const scanY = interpolate(localFrame % 88, [0, 87], [16, PHONE_HEIGHT - 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const activeStatusColor = isBuried ? tokens.dangerAccent : tokens.accent;

  return (
    <SceneFrame
      align="center"
      paddingRight={28}
      enterTransition="zoom-in"
      exitTransition="zoom-in"
      sceneDurationInFrames={106}
    >
      <div
        style={{
          width: 852,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        {/* LEFT COLUMN: 400x640 AD A Blueprint Schematic + Clamping 420PX BAR Shutter Burying 32px CTA */}
        <div
          style={{
            width: PHONE_WIDTH,
            height: PHONE_HEIGHT,
            position: 'relative',
            flexShrink: 0,
            transform: `translateY(${phoneClampThudY.toFixed(2)}px)`,
          }}
        >
          <BlueprintPhoneFrame
            topObstructionLabel="AD A"
            bottomObstructionLabel="420PX BAR"
            centerLabel="CTA"
            bottomShutterFrame={SHUTTER_CLAMP_FRAME}
            showExteriorDimensions={false}
            width={PHONE_WIDTH}
            height={PHONE_HEIGHT}
            styleId={STYLE_ID}
          />

          {/* Seamless interior CAD overlay aligned inside the 2.8px #F8FAFC phone bezel */}
          <div
            style={{
              position: 'absolute',
              inset: BEZEL_INSET,
              borderRadius: 31,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {/* Bold 28px 'AD A' Top Schematic Header (upgrades 16px default label for 0.5s squint clarity & Scene02 baton) */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 99,
                backgroundColor: '#103366',
                borderBottom: `2.5px solid ${isBuried ? tokens.dangerAccent : tokens.accent}`,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                zIndex: 3,
              }}
            >
              <ReelVectorIcon
                kind="reels"
                size={26}
                color={isBuried ? tokens.dangerAccent : tokens.accent}
              />
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: tokens.ink,
                  lineHeight: 1,
                }}
              >
                AD A
              </span>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: tokens.dangerAccent,
                  opacity: isBuried ? 0.75 + 0.25 * dangerPulse : 0.85,
                }}
              />
            </div>

            {/* Clean geometric CAD framing bars over centerLabel span so 'CTA' renders only once at 32px in the dock */}
            <div
              style={{
                position: 'absolute',
                top: 300,
                left: 56,
                right: 56,
                height: 46,
                backgroundColor: tokens.surfaceBg,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                zIndex: 2,
              }}
            >
              <div
                style={{
                  width: 124,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: 'rgba(147, 197, 253, 0.26)',
                }}
              />
              <div
                style={{
                  width: 78,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: 'rgba(56, 189, 248, 0.22)',
                }}
              />
            </div>

            {/* Lower 168px Dock Viewport: 32px 'CTA' Button Physically Clamped & Buried by '420PX BAR' */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: DOCK_HEIGHT,
                backgroundColor: tokens.surfaceBg,
                overflow: 'hidden',
                zIndex: 4,
              }}
            >
              {/* Unburied portion of 32px 'CTA' button (above the rising shutter blade) */}
              {cutWithinCta > 0.5 && (
                <div
                  style={{
                    position: 'absolute',
                    top: CTA_TOP_IN_DOCK,
                    left: 34,
                    right: 34,
                    height: CTA_HEIGHT,
                    borderRadius: 18,
                    backgroundColor: 'rgba(56, 189, 248, 0.18)',
                    border: `2.5px solid ${tokens.accent}`,
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    clipPath: `inset(0px 0px ${(CTA_HEIGHT - cutWithinCta).toFixed(1)}px 0px)`,
                    transform: `scale(${ctaIdlePulse.toFixed(4)})`,
                    zIndex: 2,
                  }}
                >
                  <ReelVectorIcon kind="arrow-right" size={26} color={tokens.accent} />
                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 32,
                      fontWeight: 850,
                      letterSpacing: '-0.02em',
                      color: tokens.ink,
                      lineHeight: 1,
                    }}
                  >
                    CTA
                  </span>
                </div>
              )}

              {/* Clamping -420px Bottom HUD Shutter Curtain */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: shutterHeight,
                  backgroundColor: isBuried
                    ? 'rgba(16, 32, 66, 0.94)'
                    : 'rgba(16, 51, 102, 0.92)',
                  backgroundImage: isBuried
                    ? 'repeating-linear-gradient(-45deg, rgba(251, 113, 133, 0.16) 0px, rgba(251, 113, 133, 0.16) 8px, transparent 8px, transparent 18px)'
                    : 'repeating-linear-gradient(-45deg, rgba(56, 189, 248, 0.12) 0px, rgba(56, 189, 248, 0.12) 8px, transparent 8px, transparent 18px)',
                  borderTop: `3px solid ${activeStatusColor}`,
                  boxSizing: 'border-box',
                  zIndex: 3,
                }}
              >
                {/* CAD Clamp Corner Lock Squares on the Top Shutter Blade */}
                <span
                  style={{
                    position: 'absolute',
                    top: -5,
                    left: 14,
                    width: 9,
                    height: 9,
                    backgroundColor: activeStatusColor,
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: 14,
                    width: 9,
                    height: 9,
                    backgroundColor: activeStatusColor,
                  }}
                />
              </div>

              {/* Buried ghost portion of 32px 'CTA' button (underneath the shutter blade, 38px clear above '420PX BAR') */}
              {CTA_HEIGHT - cutWithinCta > 0.5 && (
                <div
                  style={{
                    position: 'absolute',
                    top: CTA_TOP_IN_DOCK,
                    left: 34,
                    right: 34,
                    height: CTA_HEIGHT,
                    borderRadius: 18,
                    backgroundColor: 'rgba(8, 30, 63, 0.66)',
                    border: `2.5px dashed ${
                      isBuried ? 'rgba(251, 113, 133, 0.72)' : 'rgba(56, 189, 248, 0.45)'
                    }`,
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    opacity: isBuried ? 0.56 : 0.48,
                    clipPath: `inset(${cutWithinCta.toFixed(1)}px 0px 0px 0px)`,
                    zIndex: 4,
                  }}
                >
                  <ReelVectorIcon
                    kind={isBuried ? 'lock' : 'arrow-right'}
                    size={25}
                    color={isBuried ? tokens.dangerAccent : tokens.mutedInk}
                  />
                  <span
                    style={{
                      position: 'relative',
                      display: 'inline-block',
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 32,
                      fontWeight: 850,
                      letterSpacing: '-0.02em',
                      color: isBuried ? '#FDA4AF' : tokens.mutedInk,
                      lineHeight: 1,
                    }}
                  >
                    CTA
                    {isBuried && (
                      <span
                        style={{
                          position: 'absolute',
                          left: -4,
                          top: '50%',
                          width: `${strikeWidthPct.toFixed(1)}%`,
                          height: 3.5,
                          borderRadius: 999,
                          backgroundColor: tokens.dangerAccent,
                          transform: 'translateY(-50%)',
                        }}
                      />
                    )}
                  </span>
                </div>
              )}

              {/* Bottom Bar Label Band (y = 112..168 in dock — strictly 38px below CTA, zero glyph overlap) */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: SHUTTER_REST_HEIGHT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  zIndex: 5,
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: isBuried
                      ? 'rgba(251, 113, 133, 0.45)'
                      : 'rgba(56, 189, 248, 0.38)',
                  }}
                />
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 28,
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    color: isBuried ? '#FFE4E6' : tokens.ink,
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  420PX BAR
                </span>
                <span
                  style={{
                    width: 26,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: isBuried
                      ? 'rgba(251, 113, 133, 0.45)'
                      : 'rgba(56, 189, 248, 0.38)',
                  }}
                />
              </div>
            </div>

            {/* Synchronized Full-Height Blueprint Laser Scanline */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: scanY - 14,
                height: 14,
                background:
                  'linear-gradient(180deg, rgba(56, 189, 248, 0) 0%, rgba(56, 189, 248, 0.16) 100%)',
                zIndex: 8,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: scanY - BEZEL_INSET,
                height: 2.5,
                backgroundColor: tokens.accent,
                opacity: 0.78,
                zIndex: 8,
              }}
            />
          </div>
        </div>

        {/* CENTER CAD CALIPER BRACKET: Live vertical gauge tracking the rising 420px bottom shutter */}
        <svg
          width={36}
          height={PHONE_HEIGHT}
          viewBox={`0 0 36 ${PHONE_HEIGHT}`}
          style={{ flexShrink: 0, overflow: 'visible' }}
        >
          {/* Reference dashed guide across full 168px danger dock */}
          <line
            x1={14}
            y1={PHONE_HEIGHT - BEZEL_INSET - DOCK_HEIGHT}
            x2={14}
            y2={PHONE_HEIGHT - BEZEL_INSET}
            stroke="rgba(147, 197, 253, 0.25)"
            strokeWidth={1.8}
            strokeDasharray="5 5"
          />

          {/* Live active caliper span matching current shutterHeight */}
          <line
            x1={14}
            y1={PHONE_HEIGHT - BEZEL_INSET - shutterHeight}
            x2={14}
            y2={PHONE_HEIGHT - BEZEL_INSET}
            stroke={activeStatusColor}
            strokeWidth={2.8}
          />
          {/* Top & Bottom Caliper Ticks */}
          <line
            x1={5}
            y1={PHONE_HEIGHT - BEZEL_INSET - shutterHeight}
            x2={23}
            y2={PHONE_HEIGHT - BEZEL_INSET - shutterHeight}
            stroke={activeStatusColor}
            strokeWidth={2.8}
          />
          <line
            x1={5}
            y1={PHONE_HEIGHT - BEZEL_INSET}
            x2={23}
            y2={PHONE_HEIGHT - BEZEL_INSET}
            stroke={activeStatusColor}
            strokeWidth={2.8}
          />

          {/* Horizontal leader line feeding into BigStatCounter */}
          <line
            x1={14}
            y1={PHONE_HEIGHT - BEZEL_INSET - shutterHeight / 2}
            x2={36}
            y2={316}
            stroke={activeStatusColor}
            strokeWidth={2}
            strokeDasharray="6 5"
            opacity={isCounting ? 0.85 : 0.35}
          />
          <circle
            cx={14}
            cy={PHONE_HEIGHT - BEZEL_INSET - shutterHeight / 2}
            r={4.5}
            fill={activeStatusColor}
          />
        </svg>

        {/* RIGHT COLUMN: Monumental -420px BigStatCounter + 32px #FB7185 'BURIED' Verdict Badge */}
        <div
          style={{
            width: 392,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          {/* Architectural CAD Status Icon Tile (zero extra words) */}
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 18,
              backgroundColor: isBuried
                ? 'rgba(251, 113, 133, 0.14)'
                : tokens.surfaceBg,
              border: `2.5px solid ${activeStatusColor}`,
              boxShadow: tokens.cardShadow,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${(1 + 0.06 * buryClamped).toFixed(4)})`,
            }}
          >
            <ReelVectorIcon
              kind={isBuried ? 'alert' : 'crop'}
              size={30}
              color={activeStatusColor}
            />
          </div>

          <BigStatCounter
            label="BOTTOM BAR"
            toValue={420}
            prefix="-"
            suffix="px"
            countStartFrame={COUNT_START_FRAME}
            countDurationFrames={COUNT_DURATION_FRAMES}
            useAccent
            styleId={STYLE_ID}
          />

          {/* Tactile CAD Obstruction Gauge Bar (tracks -420px count, turns #FB7185 on burial) */}
          <div
            style={{
              width: '100%',
              height: 12,
              borderRadius: 999,
              backgroundColor: tokens.surfaceBg,
              border: `1.8px solid ${tokens.surfaceBorder}`,
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: `${Math.max(8, countProgress * 100).toFixed(1)}%`,
                height: '100%',
                borderRadius: 999,
                backgroundColor: activeStatusColor,
              }}
            />
          </div>

          {/* 32px #FB7185 'BURIED' Callout Badge (locks on localFrame 70 -> 30f settled hold) */}
          <div
            style={{
              position: 'relative',
              padding: '16px 24px',
              borderRadius: 18,
              backgroundColor: 'rgba(251, 113, 133, 0.14)',
              border: `2.5px solid ${tokens.dangerAccent}`,
              boxShadow: tokens.cardShadow,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              opacity: buryClamped,
              transform: `translateY(${((1 - burySpring) * 18).toFixed(1)}px) scale(${(
                0.9 +
                0.1 * burySpring +
                0.012 * dangerPulse
              ).toFixed(4)})`,
            }}
          >
            {/* 4 Blueprint CAD Selection Corner Vertex Handles */}
            {[
              { top: -4, left: -4 },
              { top: -4, right: -4 },
              { bottom: -4, left: -4 },
              { bottom: -4, right: -4 },
            ].map((pos, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 8,
                  height: 8,
                  backgroundColor: tokens.dangerAccent,
                  ...pos,
                }}
              />
            ))}

            <ReelVectorIcon kind="alert" size={30} color={tokens.dangerAccent} />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 32,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#FB7185',
                lineHeight: 1,
                whiteSpace: 'nowrap',
              }}
            >
              BURIED
            </span>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
