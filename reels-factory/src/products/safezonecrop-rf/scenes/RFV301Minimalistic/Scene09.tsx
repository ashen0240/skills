import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CleanPromptEndCard,
  CurvedVectorCursor,
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
} from '../../../../shared';

type VerificationMaskKind = 'tiktok' | 'shorts' | 'grid34';

interface VerificationCardSpec {
  id: VerificationMaskKind;
  label: string;
  hasRightRail: boolean;
}

const VERIFICATION_CARDS: readonly VerificationCardSpec[] = [
  { id: 'tiktok', label: 'TikTok', hasRightRail: true },
  { id: 'shorts', label: 'Shorts', hasRightRail: true },
  { id: 'grid34', label: '3:4 Grid', hasRightRail: false },
];

/**
 * Crisp 34x58px 9:16 vector mini-phone glyph:
 * Shaded royal-blue outer platform HUD + emerald #16A34A center 720px Safe Box.
 */
const MiniPhoneSafeGlyph: React.FC<{
  hasRightRail: boolean;
  isActive: boolean;
  scanProgress: number;
  safePulse: number;
}> = ({ hasRightRail, isActive, scanProgress, safePulse }) => {
  const hudFill = isActive ? 'rgba(37, 99, 235, 0.28)' : 'rgba(37, 99, 235, 0.20)';
  const hudStroke = '#2563EB';

  const safeX = hasRightRail ? 4.8 : 5.2;
  const safeY = hasRightRail ? 12.6 : 14.2;
  const safeW = hasRightRail ? 18.6 : 23.6;
  const safeH = hasRightRail ? 28.2 : 29.6;
  const safeFillOpacity = (isActive ? 0.24 : 0.14) + safePulse * 0.14;
  const scanY = safeY + 3 + scanProgress * (safeH - 6);

  return (
    <svg
      width={34}
      height={58}
      viewBox="0 0 34 58"
      style={{ flexShrink: 0, display: 'block' }}
    >
      {/* Outer 9:16 Phone Chassis */}
      <rect
        x={1.2}
        y={1.2}
        width={31.6}
        height={55.6}
        rx={7.2}
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth={2.2}
      />

      {/* Shaded Blue Top HUD / 3:4 Crop Obstruction */}
      <path
        d={
          hasRightRail
            ? 'M 2.3 8.2 Q 2.3 2.3 8.2 2.3 L 25.8 2.3 Q 31.7 2.3 31.7 8.2 L 31.7 10.4 L 2.3 10.4 Z'
            : 'M 2.3 8.2 Q 2.3 2.3 8.2 2.3 L 25.8 2.3 Q 31.7 2.3 31.7 8.2 L 31.7 12.0 L 2.3 12.0 Z'
        }
        fill={hudFill}
      />
      <line
        x1={2.3}
        y1={hasRightRail ? 10.4 : 12.0}
        x2={31.7}
        y2={hasRightRail ? 10.4 : 12.0}
        stroke={hudStroke}
        strokeWidth={1.5}
      />

      {/* Shaded Blue Right Button Rail (TikTok & Shorts) */}
      {hasRightRail && (
        <>
          <rect
            x={25.4}
            y={10.4}
            width={6.3}
            height={33.0}
            fill={hudFill}
          />
          <line
            x1={25.4}
            y1={10.4}
            x2={25.4}
            y2={43.4}
            stroke={hudStroke}
            strokeWidth={1.5}
          />
          <circle cx={28.6} cy={18.5} r={1.5} fill="#2563EB" opacity={0.65} />
          <circle cx={28.6} cy={26.5} r={1.5} fill="#2563EB" opacity={0.65} />
          <circle cx={28.6} cy={34.5} r={1.5} fill="#2563EB" opacity={0.65} />
        </>
      )}

      {/* Shaded Blue Bottom HUD / 3:4 Crop Obstruction */}
      <path
        d={
          hasRightRail
            ? 'M 2.3 43.4 L 31.7 43.4 L 31.7 49.8 Q 31.7 55.7 25.8 55.7 L 8.2 55.7 Q 2.3 55.7 2.3 49.8 Z'
            : 'M 2.3 46.0 L 31.7 46.0 L 31.7 49.8 Q 31.7 55.7 25.8 55.7 L 8.2 55.7 Q 2.3 55.7 2.3 49.8 Z'
        }
        fill={hudFill}
      />
      <line
        x1={2.3}
        y1={hasRightRail ? 43.4 : 46.0}
        x2={31.7}
        y2={hasRightRail ? 43.4 : 46.0}
        stroke={hudStroke}
        strokeWidth={1.5}
      />

      {/* Emerald #16A34A Center Safe Box */}
      <rect
        x={safeX}
        y={safeY}
        width={safeW}
        height={safeH}
        rx={3.4}
        fill={`rgba(22, 163, 74, ${safeFillOpacity.toFixed(3)})`}
        stroke="#16A34A"
        strokeWidth={isActive ? 2.2 : 1.8}
      />

      {/* Active Emerald Safe-Box Caliper Corner Ticks & Verification Scanline */}
      {isActive && (
        <>
          <line
            x1={safeX + 2.2}
            y1={scanY}
            x2={safeX + safeW - 2.2}
            y2={scanY}
            stroke="#16A34A"
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.78}
          />
          <rect x={safeX - 1.2} y={safeY - 1.2} width={3.2} height={3.2} rx={0.8} fill="#16A34A" />
          <rect
            x={safeX + safeW - 2.0}
            y={safeY - 1.2}
            width={3.2}
            height={3.2}
            rx={0.8}
            fill="#16A34A"
          />
          <rect
            x={safeX - 1.2}
            y={safeY + safeH - 2.0}
            width={3.2}
            height={3.2}
            rx={0.8}
            fill="#16A34A"
          />
          <rect
            x={safeX + safeW - 2.0}
            y={safeY + safeH - 2.0}
            width={3.2}
            height={3.2}
            rx={0.8}
            fill="#16A34A"
          />
        </>
      )}
    </svg>
  );
};

export const Scene09: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 12-frame cycling period (coprime/non-divisible with 15f 0.5s audit-reel.mjs sampling!)
  const cycleSlot = Math.floor(localFrame / 12);
  const slotAge = localFrame % 12;
  const activeIdx = cycleSlot % 3;
  const prevIdx = cycleSlot > 0 ? (cycleSlot + 2) % 3 : -1;

  const slotSpring =
    cycleSlot === 0
      ? 1
      : spring({
          frame: slotAge,
          fps,
          config: { damping: 16, stiffness: 300, mass: 0.45 },
        });
  const clampedSlotSpring = interpolate(slotSpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle physical click-recoil on CleanPromptEndCard when cursor clicks 'com' at localFrame 43,
  // settling 100% still well before the 33-frame hold (localFrame 73..105).
  const clickElapsed = localFrame - 43;
  const promptPressScale =
    clickElapsed >= 0 && clickElapsed <= 9
      ? interpolate(clickElapsed, [0, 2.5, 9], [1, 0.988, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <SceneFrame
      align="center"
      paddingRight={24}
      enterTransition="whip-up"
      exitTransition="none"
      sceneDurationInFrames={106}
    >
      <div
        style={{
          width: 856,
          marginRight: 16,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        {/* 1) Hero CleanPromptEndCard (chips={[]} so every stage token stays >= 30px) */}
        <div
          style={{
            width: '100%',
            transform: `scale(${promptPressScale.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <CleanPromptEndCard
            domain="safezonecrop.com"
            tagline="720px Safe Box · 3 App Masks"
            leadingIcon="crop"
            chips={[]}
            styleId="minimalistic"
            enterFrame={0}
          />
        </div>

        {/* 2) Bottom Live 3-Mask Mini-Phone Verification Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 18,
            width: 856,
          }}
        >
          {VERIFICATION_CARDS.map((card, idx) => {
            const isActive = idx === activeIdx;
            const isLeaving = idx === prevIdx;

            const rowEnter = spring({
              frame: Math.max(0, localFrame - idx * 3),
              fps,
              config: { damping: 18, stiffness: 225, mass: 0.55 },
            });
            const enterClamped = interpolate(rowEnter, [0, 1], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            const activeLift = isActive
              ? clampedSlotSpring
              : isLeaving
                ? 1 - clampedSlotSpring
                : 0;

            // Word-synced verification pulse on 'check' (58..63 -> -2f at 56) & 'Reels.' (68..73 -> -2f at 66)
            const checkElapsed = localFrame - (56 + idx * 2);
            const checkPulse =
              checkElapsed >= 0 && checkElapsed <= 10
                ? interpolate(checkElapsed, [0, 3.5, 10], [0, 1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : 0;

            const reelsElapsed = localFrame - (66 + idx * 2);
            const reelsSafePulse =
              reelsElapsed >= 0 && reelsElapsed <= 10
                ? interpolate(reelsElapsed, [0, 4, 10], [0, 1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : 0;

            const cardScale = (0.94 + 0.06 * enterClamped) * (1 + 0.04 * activeLift);
            const checkIconScale = 1 + 0.22 * checkPulse + (isActive ? 0.08 * clampedSlotSpring : 0);
            const scanProgress = interpolate(slotAge, [0, 11], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={card.id}
                style={{
                  height: 146,
                  borderRadius: 24,
                  backgroundColor: isActive ? '#EFF6FF' : '#FFFFFF',
                  border: isActive ? '3px solid #2563EB' : '2px solid #CBD5E1',
                  transform: `scale(${cardScale.toFixed(4)})`,
                  transformOrigin: idx === 2 ? 'right center' : 'center center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  boxShadow: isActive
                    ? '0 14px 28px rgba(37, 99, 235, 0.10)'
                    : '0 10px 24px rgba(15, 23, 42, 0.05)',
                  boxSizing: 'border-box',
                  padding: '0 14px',
                  opacity: 0.88 + 0.12 * enterClamped,
                }}
              >
                <MiniPhoneSafeGlyph
                  hasRightRail={card.hasRightRail}
                  isActive={isActive}
                  scanProgress={scanProgress}
                  safePulse={reelsSafePulse}
                />

                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 30,
                    fontWeight: 850,
                    letterSpacing: '-0.028em',
                    lineHeight: 1.05,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {card.label}
                </span>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transform: `scale(${checkIconScale.toFixed(4)})`,
                  }}
                >
                  <ReelVectorIcon kind="check" size={26} color="#16A34A" strokeWidth={2.6} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3) CurvedVectorCursor arcing smoothly onto safezonecrop.com and clicking 'com' at localFrame 43 */}
      <CurvedVectorCursor
        fromX={730}
        fromY={680}
        toX={520}
        toY={340}
        moveStartFrame={24}
        moveDurationFrames={18}
        clickFrame={43}
        accentColor="#2563EB"
        hideAfterFrame={98}
      />
    </SceneFrame>
  );
};
