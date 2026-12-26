import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BigStatCounter,
  MacroZoomCamera,
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

export const Scene08: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 1 ("nothing's blocked" = 11..26, peak trigger at localFrame 22):
  // Spring-pop emerald check badges on HEADLINE + CTA and '0 Blocked' shield pill on right card
  const headlineCheckPop =
    localFrame >= 20
      ? spring({
          frame: localFrame - 20,
          fps,
          config: { damping: 13, stiffness: 265, mass: 0.44 },
        })
      : 0;
  const headlineCheckOpacity = interpolate(localFrame, [20, 23], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headlineRippleScale = interpolate(localFrame, [21, 31], [0.9, 1.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headlineRippleOpacity = interpolate(localFrame, [21, 23, 31], [0, 0.55, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const zeroBlockedPop =
    localFrame >= 20
      ? spring({
          frame: localFrame - 20,
          fps,
          config: { damping: 14, stiffness: 255, mass: 0.46 },
        })
      : 0;
  const zeroBlockedOpacity = interpolate(localFrame, [20, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ctaCheckPop =
    localFrame >= 22
      ? spring({
          frame: localFrame - 22,
          fps,
          config: { damping: 13, stiffness: 265, mass: 0.44 },
        })
      : 0;
  const ctaCheckOpacity = interpolate(localFrame, [22, 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaRippleScale = interpolate(localFrame, [23, 33], [0.9, 1.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaRippleOpacity = interpolate(localFrame, [23, 25, 33], [0, 0.55, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaPillLift = interpolate(localFrame, [22, 25, 30], [1, 1.045, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Ambient royal-blue pre-caliper scanline across frames 4..47 ("inside your" = 26..48)
  const preScanX = interpolate(localFrame, [4, 47], [22, 288], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const preScanOpacity = interpolate(localFrame, [4, 9, 44, 48], [0, 0.72, 0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 2 ("seven-twenty" = 48..69, trigger localFrame 48):
  // Snap Safe Box border to '3.5px solid #16A34A' + 4 corner caliper handles + 720px caliper readout + sweeping laser caliper bar
  const isLocked720 = localFrame >= 48;
  const lockSpring = isLocked720
    ? spring({
        frame: localFrame - 48,
        fps,
        config: { damping: 15, stiffness: 250, mass: 0.48 },
      })
    : 0;
  const safeBoxPulse = isLocked720
    ? interpolate(localFrame, [48, 51, 57], [1, 1.018, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  // Synchronized integer readout matching BigStatCounter (480 -> 720 over 22 frames starting at 48)
  const caliperVal = Math.round(
    interpolate(localFrame - 48, [0, 22], [480, 720], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const caliperSpineReach = interpolate(localFrame, [48, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Alive sweeping laser caliper bar inside the 404px-tall Safe Box across localFrame 48..108
  const laserY = interpolate(localFrame, [48, 78, 108], [22, 378, 58], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const laserMovingDown = localFrame <= 78;
  const laserOpacity = interpolate(localFrame, [48, 52], [0, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle counter lock recoil at localFrame 70 when 720px finishes counting
  const counterLockScale = interpolate(localFrame, [69, 72, 77], [1, 1.028, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3 ("pixel safe box." = 81..102, bottom row springing in at localFrame 85)
  const clearRowPop =
    localFrame >= 83
      ? spring({
          frame: localFrame - 83,
          fps,
          config: { damping: 15, stiffness: 245, mass: 0.48 },
        })
      : 0;
  const clearRowOpacity = interpolate(localFrame, [83, 87], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneFrame
      align="center"
      paddingRight={30}
      enterTransition="zoom-in"
      exitTransition="whip-up"
      sceneDurationInFrames={108}
    >
      <MacroZoomCamera zoomStartFrame={46} targetScale={1.06} panY={-8}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '420px 396px',
            gap: 32,
            alignItems: 'center',
            width: 848,
            margin: '0 auto',
          }}
        >
          {/* 1) Left Column — Snapped 3-Mask Phone with 720px Safe Box */}
          <div
            style={{
              width: 420,
              height: 684,
              borderRadius: 36,
              backgroundColor: '#FFFFFF',
              backgroundImage:
                'linear-gradient(to right, rgba(15, 23, 42, 0.038) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.038) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
              border: '3px solid #0F172A',
              boxSizing: 'border-box',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 14px 34px rgba(15,23,42,0.08)',
            }}
          >
            {/* Outer Perimeter Composite HUD Mask — Top (96px) */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 96,
                backgroundColor: '#EFF6FF',
                borderBottom: '1.5px dashed #93C5FD',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
              }}
            >
              {/* Pure geometric Dynamic Island / top HUD silhouette (zero text clutter) */}
              <div
                style={{
                  width: 108,
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: '#DBEAFE',
                  border: '1.5px solid #BFDBFE',
                }}
              />
            </div>

            {/* Outer Perimeter Composite HUD Mask — Right Rail (62px) */}
            <div
              style={{
                position: 'absolute',
                top: 96,
                bottom: 154,
                right: 0,
                width: 62,
                backgroundColor: '#EFF6FF',
                borderLeft: '1.5px dashed #93C5FD',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 26,
                gap: 18,
                zIndex: 1,
              }}
            >
              {[0, 1, 2].map((dotIdx) => (
                <div
                  key={dotIdx}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    backgroundColor: '#DBEAFE',
                    border: '1.5px solid #BFDBFE',
                  }}
                />
              ))}
            </div>

            {/* Outer Perimeter Composite HUD Mask — Bottom (154px) */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 154,
                backgroundColor: '#EFF6FF',
                borderTop: '1.5px dashed #93C5FD',
                boxSizing: 'border-box',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 12,
                zIndex: 1,
              }}
            >
              <div
                style={{
                  width: 148,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: '#DBEAFE',
                }}
              />
              <div
                style={{
                  width: 236,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: '#DBEAFE',
                  opacity: 0.78,
                }}
              />
              <div
                style={{
                  width: 188,
                  height: 26,
                  borderRadius: 999,
                  backgroundColor: '#DBEAFE',
                  border: '1.5px solid #BFDBFE',
                  marginTop: 4,
                }}
              />
            </div>

            {/* Unobstructed 720px Safe Box */}
            <div
              style={{
                position: 'absolute',
                top: 108,
                left: 26,
                right: 74,
                bottom: 166,
                borderRadius: 22,
                border: isLocked720 ? '3.5px solid #16A34A' : '2.5px dashed #2563EB',
                backgroundColor: isLocked720
                  ? 'rgba(22,163,74,0.08)'
                  : 'rgba(37, 99, 235, 0.045)',
                boxSizing: 'border-box',
                transform: `scale(${safeBoxPulse.toFixed(4)})`,
                zIndex: 3,
              }}
            >
              {/* Pre-lock royal-blue alignment scanline (frames 4..47) */}
              {preScanOpacity > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    bottom: 12,
                    left: preScanX,
                    width: 2,
                    backgroundColor: '#2563EB',
                    opacity: preScanOpacity,
                    zIndex: 2,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      right: 2,
                      width: 24,
                      background:
                        'linear-gradient(90deg, rgba(37,99,235,0) 0%, rgba(37,99,235,0.14) 100%)',
                    }}
                  />
                </div>
              )}

              {/* Four solid 14x14px #16A34A corner caliper handles snapping at localFrame 48 */}
              {isLocked720 &&
                [
                  { top: -3, left: -3 },
                  { top: -3, right: -3 },
                  { bottom: -3, left: -3 },
                  { bottom: -3, right: -3 },
                ].map((corner, idx) => (
                  <span
                    key={idx}
                    style={{
                      position: 'absolute',
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      backgroundColor: '#16A34A',
                      transform: `scale(${lockSpring.toFixed(4)})`,
                      zIndex: 9,
                      ...corner,
                    }}
                  />
                ))}

              {/* Alive sweeping emerald laser caliper bar (localFrame 48..108) */}
              {isLocked720 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 4,
                    right: 4,
                    top: laserY,
                    height: 3,
                    backgroundColor: '#16A34A',
                    opacity: laserOpacity,
                    zIndex: 4,
                  }}
                >
                  {/* Soft optical laser trail */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      ...(laserMovingDown ? { bottom: 3 } : { top: 3 }),
                      height: 26,
                      background: laserMovingDown
                        ? 'linear-gradient(180deg, rgba(22,163,74,0) 0%, rgba(22,163,74,0.18) 100%)'
                        : 'linear-gradient(0deg, rgba(22,163,74,0) 0%, rgba(22,163,74,0.18) 100%)',
                    }}
                  />
                  {/* Left & right caliper rider ticks */}
                  <span
                    style={{
                      position: 'absolute',
                      left: -4,
                      top: -3,
                      width: 9,
                      height: 9,
                      borderRadius: 2,
                      backgroundColor: '#16A34A',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      right: -4,
                      top: -3,
                      width: 9,
                      height: 9,
                      borderRadius: 2,
                      backgroundColor: '#16A34A',
                    }}
                  />
                </div>
              )}

              {/* Top Safe Item: Bold 32px weight 900 '#0F172A' 'HEADLINE' + spring-popped #16A34A check badge */}
              <div
                style={{
                  position: 'absolute',
                  top: 22,
                  left: 12,
                  right: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  zIndex: 7,
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 32,
                    fontWeight: 900,
                    letterSpacing: '-0.03em',
                    lineHeight: 1,
                    color: '#0F172A',
                  }}
                >
                  HEADLINE
                </span>

                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    border: '1.5px dashed rgba(37, 99, 235, 0.26)',
                    boxSizing: 'border-box',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {headlineRippleOpacity > 0.01 && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: -2,
                        borderRadius: 999,
                        border: '2px solid #16A34A',
                        opacity: headlineRippleOpacity,
                        transform: `scale(${headlineRippleScale.toFixed(4)})`,
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      inset: -1,
                      borderRadius: 999,
                      backgroundColor: '#DCFCE7',
                      border: '2px solid #16A34A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: headlineCheckOpacity,
                      transform: `scale(${(0.45 + 0.55 * headlineCheckPop).toFixed(4)})`,
                    }}
                  >
                    <ReelVectorIcon kind="check" size={28} color="#16A34A" strokeWidth={2.6} />
                  </div>
                </div>
              </div>

              {/* Center Safe Box 720px Caliper Spine & Readout (snaps at localFrame 48) */}
              {isLocked720 ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 76,
                    bottom: 88,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 6,
                  }}
                >
                  {/* Vertical caliper dimension spine + T-end ticks */}
                  <div
                    style={{
                      position: 'absolute',
                      top: `${((1 - caliperSpineReach) * 44).toFixed(1)}%`,
                      bottom: `${((1 - caliperSpineReach) * 44).toFixed(1)}%`,
                      left: '50%',
                      width: 2.5,
                      backgroundColor: '#16A34A',
                      transform: 'translateX(-50%)',
                      opacity: 0.78,
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: -8,
                        width: 18.5,
                        height: 2.5,
                        backgroundColor: '#16A34A',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: -8,
                        width: 18.5,
                        height: 2.5,
                        backgroundColor: '#16A34A',
                      }}
                    />
                  </div>

                  {/* Centered 38px weight 900 Geist Mono '#0F172A' caliper readout '720px' */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '2.5px solid #16A34A',
                      borderRadius: 14,
                      padding: '8px 20px',
                      boxShadow: '0 8px 20px rgba(22, 163, 74, 0.14)',
                      transform: `scale(${(0.76 + 0.24 * lockSpring).toFixed(4)})`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 38,
                        fontWeight: 900,
                        letterSpacing: '-0.03em',
                        lineHeight: 1,
                        color: '#0F172A',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {caliperVal}px
                    </span>
                  </div>
                </div>
              ) : (
                /* Subtle royal-blue center crosshair reticle prior to localFrame 48 */
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: 28,
                    height: 28,
                    transform: 'translate(-50%, -50%)',
                    opacity: 0.34,
                    zIndex: 5,
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: 0,
                      right: 0,
                      height: 2,
                      backgroundColor: '#2563EB',
                      transform: 'translateY(-50%)',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: 0,
                      bottom: 0,
                      width: 2,
                      backgroundColor: '#2563EB',
                      transform: 'translateX(-50%)',
                    }}
                  />
                </div>
              )}

              {/* Bottom Safe Item: 30px weight 850 '#FFFFFF' on '#2563EB' pill 'CTA' + spring-popped #16A34A check badge */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 22,
                  left: 12,
                  right: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  zIndex: 7,
                }}
              >
                <div
                  style={{
                    backgroundColor: '#2563EB',
                    borderRadius: 999,
                    padding: '10px 26px',
                    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.22)',
                    transform: `scale(${ctaPillLift.toFixed(4)})`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 30,
                      fontWeight: 850,
                      letterSpacing: '-0.02em',
                      lineHeight: 1,
                      color: '#FFFFFF',
                      display: 'block',
                    }}
                  >
                    CTA
                  </span>
                </div>

                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    border: '1.5px dashed rgba(37, 99, 235, 0.26)',
                    boxSizing: 'border-box',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {ctaRippleOpacity > 0.01 && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: -2,
                        borderRadius: 999,
                        border: '2px solid #16A34A',
                        opacity: ctaRippleOpacity,
                        transform: `scale(${ctaRippleScale.toFixed(4)})`,
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      inset: -1,
                      borderRadius: 999,
                      backgroundColor: '#DCFCE7',
                      border: '2px solid #16A34A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: ctaCheckOpacity,
                      transform: `scale(${(0.45 + 0.55 * ctaCheckPop).toFixed(4)})`,
                    }}
                  >
                    <ReelVectorIcon kind="check" size={28} color="#16A34A" strokeWidth={2.6} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2) Right Column — Clean White Verdict Card */}
          <div
            style={{
              width: '100%',
              boxSizing: 'border-box',
              borderRadius: 28,
              backgroundColor: '#FFFFFF',
              border: '2.5px solid #2563EB',
              boxShadow: '0 10px 28px rgba(15,23,42,0.06)',
              padding: '32px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              alignItems: 'flex-start',
            }}
          >
            {/* Top Emerald Pill: shield icon + 32px weight 850 '#15803D' '0 Blocked' popping at localFrame 22 */}
            <div
              style={{
                backgroundColor: '#DCFCE7',
                border: '2px solid #16A34A',
                padding: '10px 22px',
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                opacity: zeroBlockedOpacity,
                transform: `translateY(${((1 - zeroBlockedPop) * 8).toFixed(2)}px) scale(${(
                  0.84 +
                  0.16 * zeroBlockedPop
                ).toFixed(4)})`,
                transformOrigin: 'left center',
              }}
            >
              <ReelVectorIcon kind="shield" size={30} color="#16A34A" strokeWidth={2.4} />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 32,
                  fontWeight: 850,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.05,
                  color: '#15803D',
                  whiteSpace: 'nowrap',
                }}
              >
                0 Blocked
              </span>
            </div>

            {/* Middle Monumental Stat Counter counting cleanly from 480px to 720px at localFrame 48..70 */}
            <div
              style={{
                width: '100%',
                transform: `scale(${counterLockScale.toFixed(4)})`,
                transformOrigin: 'left center',
              }}
            >
              <BigStatCounter
                label="SAFE BOX"
                fromValue={480}
                toValue={720}
                suffix="px"
                countStartFrame={48}
                countDurationFrames={22}
                useAccent={true}
                styleId="minimalistic"
              />
            </div>

            {/* Bottom Row springing in at localFrame 85 ('safe box.'): check icon + 32px weight 820 '#0F172A' 'All 3 Clear' */}
            <div
              style={{
                width: '100%',
                borderTop: '2px solid #EEF2F6',
                paddingTop: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: clearRowOpacity,
                transform: `translateY(${((1 - clearRowPop) * 14).toFixed(2)}px) scale(${(
                  0.9 +
                  0.1 * clearRowPop
                ).toFixed(4)})`,
                transformOrigin: 'left center',
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 999,
                  backgroundColor: '#DCFCE7',
                  border: '2px solid #16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ReelVectorIcon kind="check" size={28} color="#16A34A" strokeWidth={2.6} />
              </div>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 32,
                  fontWeight: 820,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.05,
                  color: '#0F172A',
                  whiteSpace: 'nowrap',
                }}
              >
                All 3 Clear
              </span>
            </div>
          </div>
        </div>
      </MacroZoomCamera>
    </SceneFrame>
  );
};
