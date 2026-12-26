import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  MonumentalNumberStage,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  VectorIconKind,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'minimalistic';

interface ChannelMaskCardSpec {
  id: 'paid' | 'organic';
  label: string;
  icon: VectorIconKind;
  spawnFrame: number;
  activateFrame: number;
}

const CHANNEL_CARDS: readonly ChannelMaskCardSpec[] = [
  {
    id: 'paid',
    label: 'Paid',
    icon: 'bolt',
    spawnFrame: 4,
    activateFrame: 58, // 2f before 'Paid' (60..69)
  },
  {
    id: 'organic',
    label: 'Organic',
    icon: 'reels',
    spawnFrame: 8,
    activateFrame: 76, // 2f before 'organic.' (78..93)
  },
];

export const Scene02: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  // Subtle HUD clamp on 'Reels.' (localFrame 33..49, firing -2f at 31)
  const reelsHudClamp = spring({
    frame: Math.max(0, localFrame - 31),
    fps,
    config: { damping: 16, stiffness: 215, mass: 0.56 },
  });
  const clampFactor = interpolate(reelsHudClamp, [0, 1], [0.68, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const topMaskHeight = Math.round(26 * clampFactor);
  const rightRailWidth = Math.round(18 * clampFactor);
  const bottomMaskHeight = Math.round(38 * clampFactor);

  // Continuous vertical #2563EB scanline drifting down the 74x132 mini-phone
  const scanY = (localFrame * 3.5) % 126;

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="zoom-in"
      exitTransition="whip-left"
      sceneDurationInFrames={100}
    >
      <div
        style={{
          width: 856,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        {/* 1) Hero Top Monumental Borderless Numeral */}
        <MonumentalNumberStage
          numeral="40%"
          caption="Covered by Buttons"
          useAccentNumeral={true}
          enterFrame={0}
          badges={[]}
          styleId={STYLE_ID}
        />

        {/* 2) Bottom 2-Card Mini-Phone Shaded HUD Mask Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 26,
            width: 820,
          }}
        >
          {CHANNEL_CARDS.map((card, idx) => {
            const spawnSpring = spring({
              frame: Math.max(0, localFrame - card.spawnFrame),
              fps,
              config: { damping: 18, stiffness: 210, mass: 0.58 },
            });
            const spawnClamped = interpolate(spawnSpring, [0, 1], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            const isActive = localFrame >= card.activateFrame;
            const activeSpring = isActive
              ? spring({
                  frame: localFrame - card.activateFrame,
                  fps,
                  config: { damping: 16, stiffness: 225, mass: 0.56 },
                })
              : 0;
            const activeClamped = interpolate(activeSpring, [0, 1], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            const previewOpacity = 0.48 * (0.72 + 0.28 * spawnClamped);
            const cardOpacity = previewOpacity + (1 - previewOpacity) * activeClamped;

            const previewScale = 0.9 + 0.04 * spawnSpring;
            const cardScale = previewScale + 0.06 * activeSpring;

            // Gentle deterministic float while in muted preview; settles rock-solid on activation
            const idleFloatY =
              Math.sin((localFrame + idx * 13) * 0.15) * 2.2 * (1 - activeClamped);

            return (
              <div
                key={card.id}
                style={{
                  width: 392,
                  height: 184,
                  borderRadius: 26,
                  padding: '18px 24px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  backgroundColor: isActive ? '#EFF6FF' : '#FFFFFF',
                  border: isActive ? '3px solid #2563EB' : '3px solid #CBD5E1',
                  boxShadow: '0 10px 28px rgba(15,23,42,0.06)',
                  opacity: cardOpacity,
                  transform: `translateY(${idleFloatY.toFixed(2)}px) scale(${cardScale.toFixed(4)})`,
                }}
              >
                {/* Sharp 74x132px 9:16 Mini-Phone Vector Glyph with Shaded Royal-Blue HUD Masks */}
                <div
                  style={{
                    width: 74,
                    height: 132,
                    flexShrink: 0,
                    borderRadius: 14,
                    border: '2.5px solid #0F172A',
                    backgroundColor: '#FFFFFF',
                    position: 'relative',
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Geometric center content bars inside clear viewport (zero tiny text) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 38,
                      left: 10,
                      width: 34,
                      height: 7,
                      borderRadius: 999,
                      backgroundColor: '#CBD5E1',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 51,
                      left: 10,
                      width: 24,
                      height: 7,
                      borderRadius: 999,
                      backgroundColor: '#E2E8F0',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 46,
                      left: 10,
                      width: 32,
                      height: 11,
                      borderRadius: 999,
                      backgroundColor: isActive ? '#DBEAFE' : '#F1F5F9',
                      border: `1.5px solid ${isActive ? '#2563EB' : '#94A3B8'}`,
                      boxSizing: 'border-box',
                    }}
                  />

                  {/* Shaded Royal-Blue Top HUD Mask (26px) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: topMaskHeight,
                      backgroundColor: 'rgba(37,99,235,0.26)',
                      borderBottom: '2px solid #2563EB',
                      boxSizing: 'border-box',
                    }}
                  />

                  {/* Shaded Royal-Blue Right-Rail HUD Mask (18px) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: topMaskHeight,
                      right: 0,
                      bottom: bottomMaskHeight,
                      width: rightRailWidth,
                      backgroundColor: 'rgba(37,99,235,0.26)',
                      borderLeft: '2px solid #2563EB',
                      boxSizing: 'border-box',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    {[0, 1, 2].map((dotIdx) => (
                      <span
                        key={dotIdx}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(37,99,235,0.55)',
                        }}
                      />
                    ))}
                  </div>

                  {/* Shaded Royal-Blue Bottom HUD Mask (38px) */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: bottomMaskHeight,
                      backgroundColor: 'rgba(37,99,235,0.26)',
                      borderTop: '2px solid #2563EB',
                      boxSizing: 'border-box',
                    }}
                  />

                  {/* Drifting Vertical #2563EB Scanline + Soft Trailing Sweep */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: scanY - 14,
                      height: 14,
                      background:
                        'linear-gradient(180deg, rgba(37,99,235,0) 0%, rgba(37,99,235,0.18) 100%)',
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
                      backgroundColor: '#2563EB',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                {/* Right Channel Icon + Oversized 36px Label */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    gap: 12,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      backgroundColor: isActive ? '#DBEAFE' : '#F1F5F9',
                      border: `2px solid ${isActive ? '#2563EB' : '#CBD5E1'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxSizing: 'border-box',
                      transform: `scale(${(0.92 + 0.08 * activeSpring).toFixed(4)})`,
                    }}
                  >
                    <ReelVectorIcon kind={card.icon} size={30} color={tokens.accent} />
                  </div>

                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 36,
                      fontWeight: 850,
                      lineHeight: 1.05,
                      letterSpacing: '-0.028em',
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {card.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
};
