import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  REEL_FONTS,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  SpotlightOverlay,
  TactileStampBadge,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'minimalistic-dark-spotlight';
const PLATFORM_BUTTON_ICONS = ['users', 'mute', 'layers'] as const;

export const Scene06: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle card entrance polish syncing with SceneFrame zoom-in
  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 210, mass: 0.58 },
  });

  // Pre-collision downward hazard caliper sweep ("Down below," = localFrame 3..27)
  const preScanY = interpolate(localFrame, [2, 26], [124, 322], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const preScanOpacity = interpolate(localFrame, [0, 4, 24, 28], [0, 0.72, 0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tactile CTA arrow nudge while CTA is visible before being swallowed
  const ctaArrowNudgeX = Math.sin(localFrame * 0.32) * 4;

  // Opaque Rising Platform Button HUD Mask:
  // Springs upward translateY(210px) -> translateY(0px) at localFrame 26 so it clamps
  // 100% opaque over 'Shop Now · CTA' right on 'swallow' at localFrame 30.
  const isDrawerTriggered = localFrame >= 26;
  const drawerSpring = isDrawerTriggered
    ? spring({
        frame: localFrame - 26,
        fps,
        config: { damping: 16, stiffness: 220 },
      })
    : 0;
  const drawerTranslateY = (1 - drawerSpring) * 210;
  const isClamped = localFrame >= 30;

  // Alive pulsing crimson collision rings inside the opaque drawer (22f cycle, coprime with 15f QA)
  const ringElapsed = Math.max(0, localFrame - 28);
  const ringPhaseA = (ringElapsed % 22) / 22;
  const ringPhaseB = ((ringElapsed + 11) % 22) / 22;

  // Crisp vector impact shockwave when 'SWALLOWED' stamp slams at localFrame 40 ('call')
  const stampShockProgress =
    localFrame >= 40
      ? interpolate(localFrame, [40, 56], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : -1;

  const bracketColor = isClamped ? 'rgba(239, 68, 68, 0.55)' : 'rgba(59, 130, 246, 0.42)';

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="zoom-in"
      exitTransition="whip-up"
      sceneDurationInFrames={78}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <SpotlightOverlay accentColor="rgba(59, 130, 246, 0.24)" diameter={820}>
          {/* Macro Bottom-of-Phone Collision Card */}
          <div
            style={{
              width: 820,
              height: 540,
              borderRadius: '30px 30px 48px 48px',
              backgroundColor: '#131722',
              border: '3px solid #2D3648',
              boxShadow: '0 28px 64px rgba(0,0,0,0.65)',
              position: 'relative',
              overflow: 'hidden',
              padding: '36px 40px',
              boxSizing: 'border-box',
              transform: `scale(${(0.97 + 0.03 * cardEnter).toFixed(4)})`,
            }}
          >
            {/* 1) Top Header Row: Alert Icon + 'Bottom 420px' */}
            <div
              style={{
                position: 'relative',
                zIndex: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <ReelVectorIcon kind="alert" size={34} color="#F87171" strokeWidth={2.4} />
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 34,
                    fontWeight: 820,
                    letterSpacing: '-0.025em',
                    lineHeight: 1.1,
                    color: '#F8FAFC',
                  }}
                >
                  Bottom 420px
                </span>
              </div>

              {/* Pure geometric danger status beacon (zero extra text) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    border: `2px solid ${isClamped ? '#EF4444' : '#3B82F6'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: isClamped ? '#EF4444' : '#3B82F6',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Crisp architectural header rule */}
            <div
              style={{
                position: 'absolute',
                top: 98,
                left: 40,
                right: 40,
                height: 1.5,
                backgroundColor: 'rgba(148, 163, 184, 0.16)',
                zIndex: 1,
              }}
            />

            {/* Corner L-crop danger zone brackets framing the bottom 420px viewport */}
            <div
              style={{
                position: 'absolute',
                top: 118,
                left: 40,
                width: 18,
                height: 18,
                borderTop: `2.5px solid ${bracketColor}`,
                borderLeft: `2.5px solid ${bracketColor}`,
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 118,
                right: 40,
                width: 18,
                height: 18,
                borderTop: `2.5px solid ${bracketColor}`,
                borderRight: `2.5px solid ${bracketColor}`,
                zIndex: 1,
              }}
            />

            {/* Pre-rise downward scanbar guiding eye to the lower dock ("Down below,") */}
            {preScanOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: preScanY,
                  left: 56,
                  right: 56,
                  height: 2.5,
                  borderRadius: 999,
                  backgroundColor: '#3B82F6',
                  opacity: preScanOpacity,
                  zIndex: 3,
                }}
              />
            )}

            {/* Dashed HUD obstruction ceiling marker at 210px from bottom */}
            <div
              style={{
                position: 'absolute',
                left: 40,
                right: 40,
                bottom: 210,
                borderTop: '2px dashed rgba(248, 113, 113, 0.30)',
                zIndex: 1,
              }}
            />

            {/* 2) Target CTA Button (mounted in lower dock, swallowed cleanly at localFrame 30) */}
            <div
              style={{
                position: 'absolute',
                left: 150,
                right: 150,
                bottom: 74,
                height: 108,
                borderRadius: 24,
                backgroundColor: '#FFFFFF',
                border: '3.5px solid #3B82F6',
                boxShadow: '0 14px 28px rgba(0, 0, 0, 0.38)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                boxSizing: 'border-box',
                zIndex: 2,
              }}
            >
              <div style={{ display: 'flex', transform: `translateX(${ctaArrowNudgeX.toFixed(2)}px)` }}>
                <ReelVectorIcon kind="arrow-right" size={36} color="#2563EB" strokeWidth={2.6} />
              </div>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 42,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#0F172A',
                  whiteSpace: 'nowrap',
                }}
              >
                Shop Now · CTA
              </span>
            </div>

            {/* Macro phone bottom home-bar indicator */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 24,
                width: 176,
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(148, 163, 184, 0.28)',
                transform: 'translateX(-50%)',
                zIndex: 1,
              }}
            />

            {/* 3) Opaque Rising Platform Button HUD Mask (100% opaque #1C1217, ZERO glyph bleed) */}
            {isDrawerTriggered && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -36,
                  height: 246,
                  paddingBottom: 36,
                  boxSizing: 'border-box',
                  backgroundColor: '#1C1217',
                  borderTop: '4px solid #EF4444',
                  transform: `translateY(${drawerTranslateY.toFixed(2)}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 5,
                }}
              >
                {/* Alive pulsing crimson collision rings */}
                {localFrame >= 28 && (
                  <>
                    <div
                      style={{
                        position: 'absolute',
                        width: 324,
                        height: 102,
                        borderRadius: 999,
                        border: '2.5px solid #EF4444',
                        transform: `scale(${(1 + ringPhaseA * 0.24).toFixed(3)}, ${(1 + ringPhaseA * 0.42).toFixed(3)})`,
                        opacity: Number(((1 - ringPhaseA) * 0.78).toFixed(3)),
                        pointerEvents: 'none',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        width: 324,
                        height: 102,
                        borderRadius: 999,
                        border: '2px solid #F87171',
                        transform: `scale(${(1 + ringPhaseB * 0.24).toFixed(3)}, ${(1 + ringPhaseB * 0.42).toFixed(3)})`,
                        opacity: Number(((1 - ringPhaseB) * 0.56).toFixed(3)),
                        pointerEvents: 'none',
                      }}
                    />
                  </>
                )}

                {/* 3 Bold Crimson-Outlined Geometric Platform Button Discs (68px diameter) */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 36,
                  }}
                >
                  {PLATFORM_BUTTON_ICONS.map((iconKind, idx) => {
                    const discSpring = spring({
                      frame: Math.max(0, localFrame - (28 + idx * 2)),
                      fps,
                      config: { damping: 14, stiffness: 250 },
                    });
                    const alivePulse =
                      localFrame >= 34
                        ? 1 + 0.045 * Math.sin((localFrame - 34) * 0.28 - idx * 1.1)
                        : 1;
                    const discScale = (0.82 + 0.18 * discSpring) * alivePulse;

                    return (
                      <div
                        key={iconKind}
                        style={{
                          width: 68,
                          height: 68,
                          borderRadius: '50%',
                          backgroundColor: '#26141B',
                          border: '3px solid #EF4444',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxSizing: 'border-box',
                          transform: `scale(${discScale.toFixed(4)})`,
                        }}
                      >
                        <ReelVectorIcon kind={iconKind} size={30} color="#EF4444" strokeWidth={2.4} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4) THE REEL'S ONLY STAMP: Centered above the swallowed dock at localFrame 40 ('call') */}
            <div
              style={{
                position: 'absolute',
                top: 98,
                left: 0,
                right: 0,
                height: 228,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 8,
                pointerEvents: 'none',
              }}
            >
              {stampShockProgress >= 0 && stampShockProgress < 1 && (
                <div
                  style={{
                    position: 'absolute',
                    width: 268,
                    height: 76,
                    borderRadius: 18,
                    border: '2.5px solid #EF4444',
                    transform: `rotate(-5deg) scale(${(0.92 + stampShockProgress * 0.42).toFixed(3)})`,
                    opacity: Number(((1 - stampShockProgress) * 0.82).toFixed(3)),
                  }}
                />
              )}
              <TactileStampBadge
                text="SWALLOWED"
                angleDeg={-5}
                variant="danger"
                slamFrame={40}
                styleId={STYLE_ID}
              />
            </div>
          </div>
        </SpotlightOverlay>
      </div>
    </SceneFrame>
  );
};
