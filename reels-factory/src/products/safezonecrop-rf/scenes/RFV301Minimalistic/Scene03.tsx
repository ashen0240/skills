import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
  TactileTogglePill,
  VectorIconKind,
} from '../../../../shared';

interface MaskPhoneCardSpec {
  title: string;
  icon: VectorIconKind;
  activateFrame: number;
  topMaskPx: number;
  bottomMaskPx: number;
  rightRailPx: number;
}

const MASK_CARDS: readonly MaskPhoneCardSpec[] = [
  {
    title: 'TikTok',
    icon: 'tiktok',
    activateFrame: 24,
    topMaskPx: 82,
    bottomMaskPx: 126,
    rightRailPx: 52,
  },
  {
    title: 'Shorts',
    icon: 'shorts',
    activateFrame: 31,
    topMaskPx: 82,
    bottomMaskPx: 126,
    rightRailPx: 52,
  },
  {
    title: '3:4 Grid',
    icon: 'crop',
    activateFrame: 38,
    topMaskPx: 88,
    bottomMaskPx: 88,
    rightRailPx: 0,
  },
];

const CARD_HEIGHT = 492;
const HUD_FILL = 'rgba(37, 99, 235, 0.22)';
const HUD_CUT_BORDER = '2.5px solid #2563EB';

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle physical click-recoil when cursor clicks the master toggle at localFrame 11
  const toggleClickElapsed = frame - 11;
  const togglePressScale =
    toggleClickElapsed >= 0 && toggleClickElapsed <= 9
      ? interpolate(toggleClickElapsed, [0, 2.5, 9], [1, 0.982, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="whip-left"
      exitTransition="whip-left"
      sceneDurationInFrames={69}
    >
      <div
        style={{
          width: 860,
          alignSelf: 'flex-start',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        {/* 1) Top Master Toggle (subBadge intentionally omitted so zero 15px text renders) */}
        <div
          style={{
            transform: `scale(${togglePressScale.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <TactileTogglePill
            label="3 App Masks"
            flipFrame={11}
            styleId="minimalistic"
            leadingIcon="layers"
            width={720}
          />
        </div>

        {/* 2) Hero Stage Trio — 3 Side-by-Side Mini-Phone Shaded HUD Mask Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 22,
            width: 860,
          }}
        >
          {MASK_CARDS.map((card, idx) => {
            const maskSpring =
              frame >= card.activateFrame
                ? spring({
                    frame: frame - card.activateFrame,
                    fps,
                    config: { damping: 16, stiffness: 225, mass: 0.55 },
                  })
                : 0;

            const clampedProgress = interpolate(maskSpring, [0, 1], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const isActive = maskSpring > 0.25;

            const activateElapsed = frame - card.activateFrame;
            const popBoost =
              activateElapsed >= 0 && activateElapsed <= 12
                ? interpolate(activateElapsed, [0, 4, 12], [0, 0.024, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : 0;

            const topH = Math.max(0, card.topMaskPx * maskSpring);
            const bottomH = Math.max(0, card.bottomMaskPx * maskSpring);
            const rightW = Math.max(0, card.rightRailPx * maskSpring);

            // Re-center icon + label cleanly inside the surviving safe aperture
            const centerOffsetX = card.rightRailPx > 0 ? -22 * clampedProgress : 0;
            const centerOffsetY =
              ((card.topMaskPx - card.bottomMaskPx) / 2) * 0.78 * clampedProgress;

            // Deterministic safe-window verification scanline keeping settled hold visually alive
            const safeWindowHeight = Math.max(120, CARD_HEIGHT - card.topMaskPx - card.bottomMaskPx);
            const scanY =
              card.topMaskPx + 14 + ((Math.max(0, frame - card.activateFrame) * 4.2 + idx * 34) % (safeWindowHeight - 28));

            return (
              <div
                key={card.title}
                style={{
                  height: CARD_HEIGHT,
                  borderRadius: 30,
                  backgroundColor: '#FFFFFF',
                  border: isActive ? '3px solid #2563EB' : '2.5px solid #CBD5E1',
                  boxShadow: isActive
                    ? '0 14px 32px rgba(37, 99, 235, 0.11)'
                    : '0 10px 28px rgba(15,23,42,0.06)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  boxSizing: 'border-box',
                  transform: `scale(${(1 + popBoost).toFixed(4)})`,
                }}
              >
                {/* Top Shaded Royal-Blue HUD / 3:4 Crop Band */}
                {maskSpring > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: topH,
                      backgroundColor: HUD_FILL,
                      borderBottom: HUD_CUT_BORDER,
                      backgroundImage:
                        card.rightRailPx === 0
                          ? 'repeating-linear-gradient(-45deg, rgba(37,99,235,0.11) 0px, rgba(37,99,235,0.11) 6px, transparent 6px, transparent 14px)'
                          : undefined,
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 12,
                      zIndex: 2,
                    }}
                  >
                    {/* Minimal geometric speaker notch & top HUD bar silhouettes (zero text) */}
                    <div
                      style={{
                        width: 62,
                        height: 7,
                        borderRadius: 999,
                        backgroundColor: 'rgba(37, 99, 235, 0.34)',
                      }}
                    />
                    {card.rightRailPx > 0 && (
                      <div style={{ display: 'flex', gap: 10 }}>
                        <div
                          style={{
                            width: 44,
                            height: 10,
                            borderRadius: 999,
                            backgroundColor: 'rgba(37, 99, 235, 0.24)',
                          }}
                        />
                        <div
                          style={{
                            width: 44,
                            height: 10,
                            borderRadius: 999,
                            backgroundColor: 'rgba(37, 99, 235, 0.36)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Right Button Rail Shaded HUD Zone (TikTok & Shorts only) */}
                {card.rightRailPx > 0 && maskSpring > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: topH,
                      bottom: bottomH,
                      right: 0,
                      width: rightW,
                      backgroundColor: HUD_FILL,
                      borderLeft: HUD_CUT_BORDER,
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 16,
                      zIndex: 2,
                    }}
                  >
                    {[0, 1, 2].map((discIdx) => (
                      <div
                        key={discIdx}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(255, 255, 255, 0.62)',
                          border: '2px solid rgba(37, 99, 235, 0.55)',
                          boxSizing: 'border-box',
                          flexShrink: 0,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Bottom Shaded Royal-Blue HUD / 3:4 Crop Band */}
                {maskSpring > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: bottomH,
                      backgroundColor: HUD_FILL,
                      borderTop: HUD_CUT_BORDER,
                      backgroundImage:
                        card.rightRailPx === 0
                          ? 'repeating-linear-gradient(-45deg, rgba(37,99,235,0.11) 0px, rgba(37,99,235,0.11) 6px, transparent 6px, transparent 14px)'
                          : undefined,
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 20px',
                      zIndex: 2,
                    }}
                  >
                    {card.rightRailPx > 0 ? (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                          <div
                            style={{
                              width: 112,
                              height: 11,
                              borderRadius: 999,
                              backgroundColor: 'rgba(37, 99, 235, 0.34)',
                            }}
                          />
                          <div
                            style={{
                              width: 154,
                              height: 10,
                              borderRadius: 999,
                              backgroundColor: 'rgba(37, 99, 235, 0.24)',
                            }}
                          />
                        </div>
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255, 255, 255, 0.62)',
                            border: '2px solid rgba(37, 99, 235, 0.55)',
                            boxSizing: 'border-box',
                            flexShrink: 0,
                          }}
                        />
                      </>
                    ) : (
                      <div
                        style={{
                          width: 76,
                          height: 7,
                          borderRadius: 999,
                          backgroundColor: 'rgba(37, 99, 235, 0.32)',
                          margin: '0 auto',
                        }}
                      />
                    )}
                  </div>
                )}

                {/* Crisp CAD Safe-Zone Corner Vertex Locks + Subtle Verification Scanline */}
                {clampedProgress > 0.65 && (
                  <>
                    <div
                      style={{
                        position: 'absolute',
                        left: 10,
                        right: card.rightRailPx + 10,
                        top: scanY,
                        height: 2,
                        borderRadius: 999,
                        backgroundColor: 'rgba(37, 99, 235, 0.26)',
                        opacity: interpolate(clampedProgress, [0.65, 1], [0, 1], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        }),
                        zIndex: 1,
                      }}
                    />
                    {card.rightRailPx > 0 && (
                      <>
                        <div
                          style={{
                            position: 'absolute',
                            top: topH - 4,
                            right: rightW - 4,
                            width: 8,
                            height: 8,
                            backgroundColor: '#2563EB',
                            borderRadius: 2,
                            zIndex: 3,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            bottom: bottomH - 4,
                            right: rightW - 4,
                            width: 8,
                            height: 8,
                            backgroundColor: '#2563EB',
                            borderRadius: 2,
                            zIndex: 3,
                          }}
                        />
                      </>
                    )}
                  </>
                )}

                {/* Center Framed Platform Icon + Bold 32px Geist Title */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 14,
                    transform: `translate(${centerOffsetX.toFixed(1)}px, ${centerOffsetY.toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 20,
                      backgroundColor: isActive ? '#EFF6FF' : '#F1F5F9',
                      border: isActive ? '2.5px solid #2563EB' : '2px solid #CBD5E1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxSizing: 'border-box',
                    }}
                  >
                    <ReelVectorIcon
                      kind={card.icon}
                      size={32}
                      color={isActive ? '#2563EB' : '#64748B'}
                      strokeWidth={2.4}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 32,
                      fontWeight: 850,
                      letterSpacing: '-0.03em',
                      lineHeight: 1.05,
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {card.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3) Curved-Arc Vector Cursor Clicking Master Toggle at localFrame 11 */}
      <CurvedVectorCursor
        fromX={560}
        fromY={470}
        toX={635}
        toY={195}
        moveStartFrame={0}
        moveDurationFrames={11}
        clickFrame={11}
        accentColor="#2563EB"
        hideAfterFrame={57}
      />
    </SceneFrame>
  );
};
