import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
  VectorIconKind,
} from '../../../../shared';

interface MaskSheetConfig {
  id: 'tiktok' | 'shorts' | 'grid34';
  label: string;
  iconKind: VectorIconKind;
  accentColor: string;
  fanOffsetX: number;
  fanTiltDeg: number;
  stackOffsetX: number;
  pulseFrame: number;
}

const MASK_SHEETS: MaskSheetConfig[] = [
  {
    id: 'tiktok',
    label: 'TikTok',
    iconKind: 'tiktok',
    accentColor: '#2563EB',
    fanOffsetX: -236,
    fanTiltDeg: -6,
    stackOffsetX: -14,
    pulseFrame: 90,
  },
  {
    id: 'shorts',
    label: 'Shorts',
    iconKind: 'shorts',
    accentColor: '#D97757',
    fanOffsetX: 0,
    fanTiltDeg: 0,
    stackOffsetX: 0,
    pulseFrame: 94,
  },
  {
    id: 'grid34',
    label: '3:4',
    iconKind: 'crop',
    accentColor: '#334155',
    fanOffsetX: 236,
    fanTiltDeg: 6,
    stackOffsetX: 14,
    pulseFrame: 98,
  },
];

const SHEET_WIDTH = 320;
const SHEET_HEIGHT = 544;
const SHEET_RADIUS = 34;

// Composite safe center window free of all 3 masks (top 88px 3:4 band, bottom 124px Shorts HUD, right 48px TikTok rail)
const SAFE_WIN_TOP = 88;
const SAFE_WIN_LEFT = 18;
const SAFE_WIN_WIDTH = 254;
const SAFE_WIN_HEIGHT = 332;

export const Scene07: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isStackPhase = localFrame >= 38;
  const isSnapped = localFrame >= 57;

  const stackSpring = isStackPhase
    ? spring({
        frame: Math.max(0, localFrame - 38),
        fps,
        config: { damping: 17, stiffness: 195 },
      })
    : 0;

  const snapSpring = isSnapped
    ? spring({
        frame: Math.max(0, localFrame - 57),
        fps,
        config: { damping: 14, stiffness: 260 },
      })
    : 0;

  const clampedStack = interpolate(stackSpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clampedSnap = interpolate(snapSpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Top State Pill copy & tactile spring impulse on state transitions (frames 38 & 57)
  const topPillText =
    localFrame < 38 ? 'The Fix' : localFrame < 57 ? 'Stack Masks' : '3 Masks Snapped';

  const stackFlipBump =
    localFrame >= 38 && localFrame <= 48
      ? Math.sin(
          interpolate(localFrame - 38, [0, 10], [0, Math.PI], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        ) * 0.038
      : 0;

  const snapFlipBump =
    localFrame >= 57 && localFrame <= 69
      ? Math.sin(
          interpolate(localFrame - 57, [0, 12], [0, Math.PI], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        ) * 0.055
      : 0;

  const topPillScale = 1 + stackFlipBump + snapFlipBump;

  // Expanding #2563EB snap pulse rings firing at localFrame 57
  const snapRingProgress = isSnapped
    ? interpolate(localFrame - 57, [0, 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : -1;

  const snapRingSecondary =
    localFrame >= 60
      ? interpolate(localFrame - 60, [0, 20], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : -1;

  // Unified gentle studio micro-motion after snap so settled hold stays alive
  const unifiedBreathY = Math.sin(localFrame * 0.12) * 2.2;

  // Fade individual per-sheet center badges as sheets stack so composite window stays crystal clean
  const individualBadgeOpacity = interpolate(clampedStack, [0, 0.55], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Transition individual sheet white backing to crystal translucency as unified white phone chassis locks underneath
  const sheetGlassAlpha = interpolate(clampedStack, [0, 1], [0.9, 0.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle deterministic verification scanline inside the surviving #FFFFFF safe window after snap
  const safeScanY = ((localFrame * 2.8) % (SAFE_WIN_HEIGHT - 28)) + 14;

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="whip-up"
      exitTransition="zoom-in"
      sceneDurationInFrames={117}
    >
      <div
        style={{
          width: 860,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26,
        }}
      >
        {/* 1) Top State Pill */}
        <div
          style={{
            height: 76,
            borderRadius: 999,
            padding: '0 32px',
            backgroundColor: isSnapped ? '#2563EB' : '#FFFFFF',
            border: '2.5px solid #2563EB',
            boxShadow: isSnapped
              ? '0 12px 30px rgba(37, 99, 235, 0.20)'
              : '0 10px 28px rgba(15,23,42,0.06)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            transform: `scale(${topPillScale.toFixed(4)})`,
            boxSizing: 'border-box',
          }}
        >
          <ReelVectorIcon
            kind={isSnapped ? 'lock' : 'layers'}
            size={30}
            color={isSnapped ? '#FFFFFF' : '#2563EB'}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 34,
              fontWeight: 850,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: isSnapped ? '#FFFFFF' : '#0F172A',
              whiteSpace: 'nowrap',
            }}
          >
            {topPillText}
          </span>
        </div>

        {/* 2) Hero 2-Phase Physical Stack & Magnetic Snap Stage */}
        <div
          style={{
            width: 840,
            height: 610,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Unified crisp #FFFFFF phone chassis backplate emerging under stacked translucent HUD sheets */}
          <div
            style={{
              position: 'absolute',
              width: SHEET_WIDTH,
              height: SHEET_HEIGHT,
              borderRadius: SHEET_RADIUS,
              backgroundColor: '#FFFFFF',
              border: isSnapped ? '3.5px solid #2563EB' : '2px solid #CBD5E1',
              boxShadow: isSnapped
                ? '0 22px 48px rgba(37, 99, 235, 0.14)'
                : '0 18px 40px rgba(15, 23, 42, 0.08)',
              opacity: clampedStack,
              transform: `translateY(${(unifiedBreathY * clampedSnap).toFixed(2)}px)`,
              boxSizing: 'border-box',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />

          {/* Expanding #2563EB snap pulse rings at localFrame 57 */}
          {snapRingProgress >= 0 && snapRingProgress < 1 && (
            <div
              style={{
                position: 'absolute',
                width: SHEET_WIDTH,
                height: SHEET_HEIGHT,
                borderRadius: SHEET_RADIUS + 4,
                border: '3.5px solid #2563EB',
                transform: `translateY(${(unifiedBreathY * clampedSnap).toFixed(2)}px) scale(${(
                  0.98 +
                  snapRingProgress * 0.28
                ).toFixed(4)})`,
                opacity: (1 - snapRingProgress) * 0.88,
                pointerEvents: 'none',
                boxSizing: 'border-box',
                zIndex: 14,
              }}
            />
          )}

          {snapRingSecondary >= 0 && snapRingSecondary < 1 && (
            <div
              style={{
                position: 'absolute',
                width: SHEET_WIDTH,
                height: SHEET_HEIGHT,
                borderRadius: SHEET_RADIUS + 4,
                border: '2px solid #2563EB',
                transform: `translateY(${(unifiedBreathY * clampedSnap).toFixed(2)}px) scale(${(
                  1.0 +
                  snapRingSecondary * 0.18
                ).toFixed(4)})`,
                opacity: (1 - snapRingSecondary) * 0.52,
                pointerEvents: 'none',
                boxSizing: 'border-box',
                zIndex: 13,
              }}
            />
          )}

          {/* 3 Translucent 9:16 Mini-Phone Shaded HUD Mask Sheets */}
          {MASK_SHEETS.map((sheet, idx) => {
            const floatY = Math.sin((localFrame + idx * 9) * 0.14) * 5;
            const fanY = floatY + (idx === 1 ? -6 : 4);
            const stackY = (idx - 1) * 7 + floatY * 0.22;

            const preSnapX = sheet.fanOffsetX + (sheet.stackOffsetX - sheet.fanOffsetX) * stackSpring;
            const currentX = preSnapX * (1 - snapSpring);

            const preSnapY = fanY + (stackY - fanY) * stackSpring;
            const currentY = preSnapY * (1 - snapSpring) + unifiedBreathY * snapSpring;

            const currentTiltDeg = sheet.fanTiltDeg * (1 - stackSpring) * (1 - snapSpring);

            // Brief highlight pulse on the corresponding mask layer when its bottom pill pulses (90, 94, 98)
            const layerPulseElapsed = localFrame - sheet.pulseFrame;
            const layerHighlight =
              layerPulseElapsed >= 0 && layerPulseElapsed <= 12
                ? Math.sin(
                    interpolate(layerPulseElapsed, [0, 12], [0, Math.PI], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  )
                : 0;

            const outerBorderColor = isSnapped ? '#2563EB' : sheet.accentColor;

            return (
              <div
                key={sheet.id}
                style={{
                  position: 'absolute',
                  width: SHEET_WIDTH,
                  height: SHEET_HEIGHT,
                  borderRadius: SHEET_RADIUS,
                  backgroundColor: `rgba(255, 255, 255, ${sheetGlassAlpha.toFixed(3)})`,
                  border: `${isSnapped ? 3 : 2.5}px solid ${outerBorderColor}`,
                  boxShadow:
                    clampedStack < 0.85
                      ? '0 14px 32px rgba(15, 23, 42, 0.08)'
                      : 'none',
                  transform: `translate(${currentX.toFixed(2)}px, ${currentY.toFixed(
                    2
                  )}px) rotate(${currentTiltDeg.toFixed(2)}deg)`,
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                  zIndex: 3 + idx,
                }}
              >
                {/* TIKTOK HUD MASK: Royal-Blue #2563EB Shaded Top / Right / Bottom HUD */}
                {sheet.id === 'tiktok' && (
                  <>
                    {/* Top Search / For You HUD */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 72,
                        backgroundColor: `rgba(37, 99, 235, ${(0.18 + layerHighlight * 0.12).toFixed(3)})`,
                        borderBottom: '2.5px solid rgba(37, 99, 235, 0.72)',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: 18,
                          left: 20,
                          right: 20,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 12,
                            borderRadius: 999,
                            backgroundColor: 'rgba(255,255,255,0.82)',
                            border: '2px solid #2563EB',
                          }}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <div
                            style={{
                              width: 26,
                              height: 5,
                              borderRadius: 999,
                              backgroundColor: '#2563EB',
                              opacity: 0.45,
                            }}
                          />
                          <div
                            style={{
                              width: 34,
                              height: 5,
                              borderRadius: 999,
                              backgroundColor: '#2563EB',
                            }}
                          />
                        </div>
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            border: '2px solid #2563EB',
                          }}
                        />
                      </div>
                    </div>

                    {/* Right Like / Comment / Share Rail */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 142,
                        right: 0,
                        width: 48,
                        height: 256,
                        borderTopLeftRadius: 20,
                        borderBottomLeftRadius: 20,
                        backgroundColor: `rgba(37, 99, 235, ${(0.17 + layerHighlight * 0.12).toFixed(3)})`,
                        borderLeft: '2.5px solid rgba(37, 99, 235, 0.72)',
                        borderTop: '2px solid rgba(37, 99, 235, 0.62)',
                        borderBottom: '2px solid rgba(37, 99, 235, 0.62)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 16,
                        boxSizing: 'border-box',
                      }}
                    >
                      {[0, 1, 2].map((dotIdx) => (
                        <div
                          key={dotIdx}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255,255,255,0.78)',
                            border: '2px solid #2563EB',
                            boxSizing: 'border-box',
                          }}
                        />
                      ))}
                    </div>

                    {/* Bottom Handle / Caption / Audio Marquee HUD */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 110,
                        backgroundColor: `rgba(37, 99, 235, ${(0.18 + layerHighlight * 0.12).toFixed(3)})`,
                        borderTop: '2.5px solid rgba(37, 99, 235, 0.72)',
                        padding: '18px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        gap: 10,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: 96,
                          height: 10,
                          borderRadius: 999,
                          backgroundColor: 'rgba(37, 99, 235, 0.62)',
                        }}
                      />
                      <div
                        style={{
                          width: 176,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(37, 99, 235, 0.38)',
                        }}
                      />
                      <div
                        style={{
                          width: 132,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(37, 99, 235, 0.28)',
                        }}
                      />
                    </div>
                  </>
                )}

                {/* SHORTS HUD MASK: Terracotta #D97757 Shaded Top / Right / Bottom HUD */}
                {sheet.id === 'shorts' && (
                  <>
                    {/* Top Shorts Header HUD */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 60,
                        backgroundColor: `rgba(217, 119, 87, ${(0.18 + layerHighlight * 0.12).toFixed(3)})`,
                        borderBottom: '2.5px solid rgba(217, 119, 87, 0.74)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 22px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: 48,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(217, 119, 87, 0.68)',
                        }}
                      />
                      <div style={{ display: 'flex', gap: 10 }}>
                        <div
                          style={{
                            width: 13,
                            height: 13,
                            borderRadius: '50%',
                            border: '2px solid #D97757',
                          }}
                        />
                        <div
                          style={{
                            width: 13,
                            height: 13,
                            borderRadius: '50%',
                            border: '2px solid #D97757',
                          }}
                        />
                      </div>
                    </div>

                    {/* Right Action Rail */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 158,
                        right: 0,
                        width: 42,
                        height: 228,
                        borderTopLeftRadius: 18,
                        borderBottomLeftRadius: 18,
                        backgroundColor: `rgba(217, 119, 87, ${(0.17 + layerHighlight * 0.12).toFixed(3)})`,
                        borderLeft: '2.5px solid rgba(217, 119, 87, 0.74)',
                        borderTop: '2px solid rgba(217, 119, 87, 0.62)',
                        borderBottom: '2px solid rgba(217, 119, 87, 0.62)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 15,
                        boxSizing: 'border-box',
                      }}
                    >
                      {[0, 1, 2].map((dotIdx) => (
                        <div
                          key={dotIdx}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255,255,255,0.78)',
                            border: '2px solid #D97757',
                            boxSizing: 'border-box',
                          }}
                        />
                      ))}
                    </div>

                    {/* Bottom Channel + Subscribe Pill + Title HUD */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 124,
                        backgroundColor: `rgba(217, 119, 87, ${(0.18 + layerHighlight * 0.12).toFixed(3)})`,
                        borderTop: '2.5px solid rgba(217, 119, 87, 0.74)',
                        padding: '18px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        gap: 12,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(217, 119, 87, 0.55)',
                          }}
                        />
                        <div
                          style={{
                            width: 68,
                            height: 16,
                            borderRadius: 999,
                            backgroundColor: 'rgba(217, 119, 87, 0.68)',
                          }}
                        />
                      </div>
                      <div
                        style={{
                          width: 190,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: 'rgba(217, 119, 87, 0.40)',
                        }}
                      />
                    </div>
                  </>
                )}

                {/* 3:4 PROFILE-GRID MASK: Slate/Blue Shaded Top & Bottom Crop Bands */}
                {sheet.id === 'grid34' && (
                  <>
                    {/* Top 3:4 Crop Band */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: SAFE_WIN_TOP,
                        background: `repeating-linear-gradient(-45deg, rgba(37, 99, 235, ${(
                          0.14 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 0px, rgba(37, 99, 235, ${(
                          0.14 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 7px, rgba(51, 65, 85, ${(
                          0.18 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 7px, rgba(51, 65, 85, ${(
                          0.18 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 14px)`,
                        borderBottom: '2.5px dashed #334155',
                        boxSizing: 'border-box',
                      }}
                    />

                    {/* Bottom 3:4 Crop Band */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: SAFE_WIN_TOP,
                        background: `repeating-linear-gradient(-45deg, rgba(37, 99, 235, ${(
                          0.14 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 0px, rgba(37, 99, 235, ${(
                          0.14 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 7px, rgba(51, 65, 85, ${(
                          0.18 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 7px, rgba(51, 65, 85, ${(
                          0.18 +
                          layerHighlight * 0.1
                        ).toFixed(3)}) 14px)`,
                        borderTop: '2.5px dashed #334155',
                        boxSizing: 'border-box',
                      }}
                    />
                  </>
                )}

                {/* Phase A Fanned Identity Icon Badge (crossfades out cleanly as sheets stack) */}
                {individualBadgeOpacity > 0.02 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: SAFE_WIN_TOP,
                      left: SAFE_WIN_LEFT,
                      width: SAFE_WIN_WIDTH,
                      height: SAFE_WIN_HEIGHT,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: individualBadgeOpacity,
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: 22,
                        backgroundColor: '#FFFFFF',
                        border: `2.5px solid ${sheet.accentColor}`,
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ReelVectorIcon
                        kind={sheet.iconKind}
                        size={38}
                        color={sheet.accentColor}
                        strokeWidth={2.3}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Phase C: Surviving Bright #FFFFFF Safe Center Window + Four Solid 14x14px #2563EB Corner Lock Squares */}
          {isSnapped && (
            <div
              style={{
                position: 'absolute',
                width: SHEET_WIDTH,
                height: SHEET_HEIGHT,
                transform: `translateY(${(unifiedBreathY * clampedSnap).toFixed(2)}px)`,
                pointerEvents: 'none',
                zIndex: 12,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: SAFE_WIN_TOP,
                  left: SAFE_WIN_LEFT,
                  width: SAFE_WIN_WIDTH,
                  height: SAFE_WIN_HEIGHT,
                  borderRadius: 8,
                  backgroundColor: '#FFFFFF',
                  border: '3px solid #2563EB',
                  boxShadow: '0 10px 26px rgba(37, 99, 235, 0.16)',
                  opacity: interpolate(clampedSnap, [0, 0.35, 1], [0, 0.94, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  transform: `scale(${(0.92 + 0.08 * snapSpring).toFixed(4)})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                }}
              >
                {/* Subtle architectural center crosshair lines */}
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    top: '50%',
                    borderTop: '1.5px dashed rgba(37, 99, 235, 0.18)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    bottom: 16,
                    left: '50%',
                    borderLeft: '1.5px dashed rgba(37, 99, 235, 0.18)',
                  }}
                />

                {/* Subtle alive verification scanline inside safe window */}
                <div
                  style={{
                    position: 'absolute',
                    left: 10,
                    right: 10,
                    top: safeScanY,
                    height: 2,
                    backgroundColor: '#2563EB',
                    opacity: 0.18 * clampedSnap,
                  }}
                />

                {/* Center Verified Safe Shield Emblem */}
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 24,
                    backgroundColor: '#EFF6FF',
                    border: '2.5px solid #2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 2,
                    boxShadow: '0 8px 20px rgba(37, 99, 235, 0.12)',
                  }}
                >
                  <ReelVectorIcon kind="shield" size={42} color="#2563EB" strokeWidth={2.4} />
                </div>

                {/* Four Solid 14x14px #2563EB Corner Lock Squares */}
                {[
                  { top: -8, left: -8 },
                  { top: -8, right: -8 },
                  { bottom: -8, left: -8 },
                  { bottom: -8, right: -8 },
                ].map((pos, cornerIdx) => (
                  <div
                    key={cornerIdx}
                    style={{
                      position: 'absolute',
                      ...pos,
                      width: 14,
                      height: 14,
                      borderRadius: 2.5,
                      backgroundColor: '#2563EB',
                      boxShadow: '0 0 0 2.5px #FFFFFF',
                      zIndex: 4,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Sequential Royal-Blue Mask Pills ('TikTok', 'Shorts', '3:4') */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          {MASK_SHEETS.map((sheet, idx) => {
            const isActiveBlue = localFrame >= sheet.pulseFrame;
            const pulseElapsed = localFrame - sheet.pulseFrame;

            const pulseScaleBump =
              pulseElapsed >= 0 && pulseElapsed <= 14
                ? Math.sin(
                    interpolate(pulseElapsed, [0, 14], [0, Math.PI], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  ) * 0.088
                : 0;

            const haloProgress =
              pulseElapsed >= 0 && pulseElapsed <= 14
                ? interpolate(pulseElapsed, [0, 14], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : -1;

            // Fanned spread in Phase A smoothly converges with the 3 sheets during Phase B
            const pillSpreadX = (idx - 1) * 38 * (1 - clampedStack);

            return (
              <div
                key={sheet.id}
                style={{
                  position: 'relative',
                  height: 60,
                  padding: '0 26px',
                  borderRadius: 999,
                  backgroundColor: isActiveBlue ? '#2563EB' : '#FFFFFF',
                  border: `2.5px solid ${
                    isActiveBlue ? '#2563EB' : isSnapped ? '#93C5FD' : '#CBD5E1'
                  }`,
                  boxShadow: isActiveBlue
                    ? '0 10px 24px rgba(37, 99, 235, 0.22)'
                    : '0 6px 16px rgba(15, 23, 42, 0.05)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 11,
                  transform: `translateX(${pillSpreadX.toFixed(2)}px) scale(${(
                    1 + pulseScaleBump
                  ).toFixed(4)})`,
                  boxSizing: 'border-box',
                }}
              >
                {haloProgress >= 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -3,
                      borderRadius: 999,
                      border: '2.5px solid #2563EB',
                      transform: `scale(${(1 + haloProgress * 0.18).toFixed(4)})`,
                      opacity: (1 - haloProgress) * 0.78,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <ReelVectorIcon
                  kind={sheet.iconKind}
                  size={23}
                  color={isActiveBlue ? '#FFFFFF' : sheet.accentColor}
                  strokeWidth={2.3}
                />
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 28,
                    fontWeight: 820,
                    letterSpacing: '-0.025em',
                    lineHeight: 1,
                    color: isActiveBlue ? '#FFFFFF' : '#0F172A',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sheet.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3) Curved Vector Cursor arcing into stacked phone and clicking on 'snap' (localFrame 57) */}
      <CurvedVectorCursor
        fromX={720}
        fromY={560}
        toX={456}
        toY={430}
        moveStartFrame={36}
        moveDurationFrames={19}
        clickFrame={57}
        accentColor="#2563EB"
        hideAfterFrame={103}
      />
    </SceneFrame>
  );
};
