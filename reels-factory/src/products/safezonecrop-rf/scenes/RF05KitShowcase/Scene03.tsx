import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  AudioWaveformBar,
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
  SpotlightOverlay,
} from '../../../../shared';

const HATCH_COUNT = 44;
const HATCH_SPACING = 18;

const VIEWPORT_HEIGHT = 252;
const CTA_TOP = 82;
const CTA_HEIGHT = 76;
const CTA_BOTTOM = CTA_TOP + CTA_HEIGHT; // 158px

const HUD_START_TOP = 210; // 42px docked strip at bottom (52px clear below PROOF CTA)
const HUD_END_TOP = 95; // Covers y=95..158 of PROOF CTA (63/76 = 82.9% physical occlusion)
const HUD_HEIGHT = VIEWPORT_HEIGHT - HUD_END_TOP; // 157px

const computeHudTop = (frame: number): number => {
  const t = interpolate(frame, [48, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = 1 - Math.pow(1 - t, 2.35);
  return HUD_START_TOP - eased * (HUD_START_TOP - HUD_END_TOP);
};

const computeOverlapRatio = (hudTop: number): number => {
  const coveredPx = Math.max(0, Math.min(CTA_BOTTOM, VIEWPORT_HEIGHT) - Math.max(CTA_TOP, hudTop));
  return Math.max(0, Math.min(1, coveredPx / CTA_HEIGHT));
};

// Precompute exact localFrame where physical overlap crosses 75% (localFrame 71 / global 351)
const HIDDEN_FLIP_FRAME = (() => {
  for (let f = 0; f <= 128; f++) {
    if (computeOverlapRatio(computeHudTop(f)) >= 0.75) {
      return f;
    }
  }
  return 71;
})();

export const Scene03: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Across localFrame 50..82 (global 330..362), full-width IG 390px Bottom HUD slides upward over PROOF CTA
  const hudTop = computeHudTop(localFrame);
  const overlapRatio = computeOverlapRatio(hudTop);
  const overlapPct = Math.round(overlapRatio * 100);

  const isColliding = overlapRatio > 0.04;
  const isHidden = overlapRatio >= 0.75;

  // PROOF CTA stays locked in x/y and dims smoothly from 1.0 -> 0.25 with a red warning border as HUD occludes it
  const ctaOpacity = interpolate(overlapRatio, [0.06, 0.75], [1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const statusFlipPop = isHidden
    ? spring({
        frame: Math.max(0, localFrame - HIDDEN_FLIP_FRAME),
        fps,
        config: { damping: 16, stiffness: 240, mass: 0.55 },
      })
    : 1;

  // Deterministic CAD collision hatch drift keeps subtle micro-motion alive across the hold
  const hatchOffset = (localFrame * 0.45) % HATCH_SPACING;

  return (
    <SceneFrame align="center">
      <SpotlightOverlay accentColor="rgba(59, 130, 246, 0.24)" diameter={860}>
        <div
          style={{
            width: 700,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <AudioWaveformBar
            label="Voice Hook · 0.0s–3.0s"
            sublabel="CLEAN AUDIO LANDING · LOCKED"
            barCount={32}
            styleId="minimalistic-dark-spotlight"
          />

          {/* High-Contrast IG 390px Bottom HUD Collision Modal */}
          <div
            style={{
              width: 700,
              borderRadius: 30,
              backgroundColor: '#131722',
              border: `2.5px solid ${isHidden ? '#EF4444' : '#3B82F6'}`,
              padding: '30px 36px',
              boxSizing: 'border-box',
              boxShadow: '0 24px 56px rgba(0, 0, 0, 0.6)',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {/* Header Row */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  color: '#F87171',
                }}
              >
                IG BOTTOM BAR COLLISION · 390PX
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    backgroundColor: isColliding
                      ? 'rgba(220, 38, 38, 0.22)'
                      : 'rgba(148, 163, 184, 0.12)',
                    border: `1.5px solid ${
                      isColliding ? 'rgba(248, 113, 113, 0.6)' : 'rgba(148, 163, 184, 0.28)'
                    }`,
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    color: isColliding ? '#FECACA' : '#94A3B8',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {overlapPct > 0 ? `${overlapPct}% CTA OCCLUDED` : 'Y = 1530–1920PX'}
                </span>
                <ReelVectorIcon kind="alert" size={26} color="#F87171" />
              </div>
            </div>

            {/* Inner 9:16 Bottom-Zone Collision Viewport */}
            <div
              style={{
                width: '100%',
                height: VIEWPORT_HEIGHT,
                borderRadius: 22,
                backgroundColor: '#0B0D13',
                border: `2px solid ${isColliding ? 'rgba(239, 68, 68, 0.55)' : '#262E42'}`,
                boxSizing: 'border-box',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top Safe-Limit Reference Strip */}
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 20,
                  right: 20,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  pointerEvents: 'none',
                  zIndex: 1,
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: '#64748B',
                  }}
                >
                  REEL LOWER STAGE · 9:16
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: isHidden ? '#F87171' : '#94A3B8',
                  }}
                >
                  390PX HUD CEILING · Y = 1530PX
                </span>
              </div>

              {/* Dashed 390px Safe Ceiling Datum Line at y = 100px */}
              <div
                style={{
                  position: 'absolute',
                  top: HUD_END_TOP,
                  left: 0,
                  right: 0,
                  borderTop: '1.5px dashed rgba(248, 113, 113, 0.28)',
                  pointerEvents: 'none',
                  zIndex: 1,
                }}
              />

              {/* Layer 1: Target PROOF CTA Pill (100% locked x/y position; fill & label dim to 0.25 with crisp red warning border) */}
              <div
                style={{
                  position: 'absolute',
                  top: CTA_TOP,
                  left: 148,
                  width: 316,
                  height: CTA_HEIGHT,
                  borderRadius: 16,
                  border: `3px solid ${
                    isColliding ? 'rgba(239, 68, 68, 0.82)' : '#2563EB'
                  }`,
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor: isColliding ? '#FEE2E2' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    opacity: ctaOpacity,
                  }}
                >
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 32,
                      fontWeight: 850,
                      letterSpacing: '-0.01em',
                      color: isColliding ? '#7F1D1D' : '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    PROOF CTA
                  </span>
                  <ReelVectorIcon
                    kind={isColliding ? 'alert' : 'arrow-right'}
                    size={24}
                    color={isColliding ? '#DC2626' : '#2563EB'}
                    strokeWidth={2.5}
                  />
                </div>
              </div>

              {/* Layer 2: Rising Full-Width Instagram Reels 390px Bottom HUD Overlay Bar */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: hudTop,
                  height: HUD_HEIGHT,
                  backgroundColor: 'rgba(22, 11, 16, 0.72)',
                  borderTop: '3px solid #EF4444',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  zIndex: 3,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Diagonal Red Collision Hatch Overlay */}
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 628 152"
                  preserveAspectRatio="none"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                  }}
                >
                  {Array.from({ length: HATCH_COUNT }).map((_, idx) => {
                    const x = idx * HATCH_SPACING - 48 + hatchOffset;
                    return (
                      <line
                        key={idx}
                        x1={x}
                        y1={152}
                        x2={x + 68}
                        y2={0}
                        stroke="#EF4444"
                        strokeWidth={1.6}
                        strokeOpacity={0.16}
                      />
                    );
                  })}
                </svg>

                {/* HUD Top Collision Header Bar (visible while docked at frame 0..49 and as ceiling banner when raised) */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    height: 38,
                    flexShrink: 0,
                    padding: '0 18px',
                    backgroundColor: 'rgba(220, 38, 38, 0.24)',
                    borderBottom: '1px solid rgba(248, 113, 113, 0.32)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ReelVectorIcon kind="layers" size={16} color="#FCA5A5" strokeWidth={2.4} />
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 13,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        color: '#FECACA',
                      }}
                    >
                      IG REELS BOTTOM BAR · 390PX HUD
                    </span>
                  </div>

                  <span
                    style={{
                      padding: '2px 9px',
                      borderRadius: 999,
                      backgroundColor: isHidden ? '#DC2626' : 'rgba(239, 68, 68, 0.28)',
                      border: '1px solid rgba(252, 165, 165, 0.5)',
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      color: '#FFFFFF',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {isHidden ? 'CTA BURIED' : isColliding ? 'COLLIDING' : '390PX OVERLAY'}
                  </span>
                </div>

                {/* HUD Wireframe Chrome: Handle + Caption Lines + Audio Ticker + Right Action Rail */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    flex: 1,
                    padding: '10px 18px 12px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'stretch',
                    justifyContent: 'space-between',
                    gap: 18,
                  }}
                >
                  {/* Left Column: IG Account Handle + Wireframe Caption Lines + Audio Ticker */}
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    {/* Creator Avatar + Wireframe Handle + Follow Chip */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(248, 113, 113, 0.26)',
                          border: '1.8px solid #F87171',
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{
                          width: 118,
                          height: 9,
                          borderRadius: 999,
                          backgroundColor: 'rgba(248, 250, 252, 0.82)',
                        }}
                      />
                      <span
                        style={{
                          padding: '2px 7px',
                          borderRadius: 5,
                          border: '1.4px solid rgba(248, 113, 113, 0.65)',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          color: '#FECACA',
                        }}
                      >
                        FOLLOW
                      </span>
                    </div>

                    {/* Two Wireframe IG Caption Lines */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div
                        style={{
                          width: '84%',
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(248, 250, 252, 0.52)',
                        }}
                      />
                      <div
                        style={{
                          width: '58%',
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(248, 250, 252, 0.34)',
                        }}
                      />
                    </div>

                    {/* IG Audio Marquee Ticker Pill */}
                    <div
                      style={{
                        alignSelf: 'flex-start',
                        height: 26,
                        padding: '0 12px',
                        borderRadius: 999,
                        backgroundColor: 'rgba(11, 13, 19, 0.84)',
                        border: '1.5px solid rgba(248, 113, 113, 0.55)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <svg
                        width={13}
                        height={13}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FCA5A5"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#E2E8F0',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Original Audio · Voice Hook
                      </span>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2.5,
                          height: 14,
                        }}
                      >
                        {[0, 1, 2, 3].map((barIdx) => {
                          const eqH = Math.round(
                            5 + 7 * (0.5 + 0.5 * Math.sin(localFrame * 0.34 + barIdx * 1.15)),
                          );
                          return (
                            <span
                              key={barIdx}
                              style={{
                                width: 2.5,
                                height: eqH,
                                borderRadius: 99,
                                backgroundColor: '#F87171',
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: IG Action Rail (Heart / Comment / Audio Reel Wireframe Tokens) */}
                  <div
                    style={{
                      width: 36,
                      flexShrink: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    {/* Like Heart */}
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        backgroundColor: 'rgba(239, 68, 68, 0.22)',
                        border: '1.5px solid rgba(248, 113, 113, 0.72)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width={14}
                        height={14}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FECACA"
                        strokeWidth={2.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </div>

                    {/* Comment Bubble */}
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        backgroundColor: 'rgba(239, 68, 68, 0.22)',
                        border: '1.5px solid rgba(248, 113, 113, 0.72)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width={14}
                        height={14}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FECACA"
                        strokeWidth={2.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                      </svg>
                    </div>

                    {/* Share / Audio Disc */}
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: 'rgba(239, 68, 68, 0.22)',
                        border: '1.5px solid rgba(248, 113, 113, 0.72)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width={14}
                        height={14}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FECACA"
                        strokeWidth={2.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="8" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Visibility Readout */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 25, fontWeight: 600, color: '#94A3B8' }}>
                Bottom Proof Visibility
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 44,
                  fontWeight: 850,
                  color: isHidden ? '#F87171' : '#FBBF24',
                  fontVariantNumeric: 'tabular-nums',
                  display: 'inline-block',
                  transform: `scale(${0.9 + 0.1 * statusFlipPop})`,
                  transformOrigin: 'right baseline',
                }}
              >
                {isHidden ? 'HIDDEN' : 'AT RISK'}
              </span>
            </div>
          </div>
        </div>
      </SpotlightOverlay>
    </SceneFrame>
  );
};
