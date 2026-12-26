import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  REEL_FONTS,
  ReelVectorIcon,
  SceneFrame,
  SplitCompareStage,
  VectorIconKind,
} from '../../../../shared';

interface ShadedHudPhoneCardProps {
  platformLabel: string;
  iconKind: VectorIconKind;
  accentColor: string;
  shutterFill: string;
  railFill: string;
  iconBadgeBg: string;
  iconBadgeBorder: string;
  shutterHeight: number;
  clampStartFrame: number;
}

const ShadedHudPhoneCard: React.FC<ShadedHudPhoneCardProps> = ({
  platformLabel,
  iconKind,
  accentColor,
  shutterFill,
  railFill,
  iconBadgeBg,
  iconBadgeBorder,
  shutterHeight,
  clampStartFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shutterSpring =
    frame >= clampStartFrame
      ? spring({
          frame: frame - clampStartFrame,
          fps,
          config: { damping: 16, stiffness: 225, mass: 0.62 },
        })
      : 0;

  const railSpring =
    frame >= clampStartFrame + 1
      ? spring({
          frame: frame - (clampStartFrame + 1),
          fps,
          config: { damping: 17, stiffness: 215, mass: 0.64 },
        })
      : 0;

  const clampedClamped = interpolate(shutterSpring, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shutterTranslateY = interpolate(shutterSpring, [0, 1], [-shutterHeight - 6, 0]);
  const railTranslateX = interpolate(railSpring, [0, 1], [78, 0]);

  const iconImpactScale =
    frame >= clampStartFrame
      ? 1 +
        0.07 *
          Math.sin(
            interpolate(frame - clampStartFrame, [0, 12], [0, Math.PI], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          )
      : 1;

  // Subtle deterministic alive scanline inside active HUD shutter during settled hold
  const scanOffset = ((frame * 2.6) % (shutterHeight - 16)) + 8;
  const topTextDim = interpolate(clampedClamped, [0, 0.75, 1], [1, 0.72, 0.56], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        height: 648,
        borderRadius: 36,
        backgroundColor: '#FFFFFF',
        border: '3px solid #2563EB',
        boxShadow: '0 14px 32px rgba(15,23,42,0.08)',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Soft inner phone viewport frame */}
      <div
        style={{
          position: 'absolute',
          inset: 14,
          borderRadius: 24,
          backgroundColor: '#F8FAFC',
          border: '1.5px solid #E2E8F0',
          pointerEvents: 'none',
        }}
      />

      {/* Top creator headline bar ('TOP TEXT') positioned at top: 48px inside shutter zone */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 28,
          right: 28,
          height: 50,
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
          border: `2px solid ${clampedClamped > 0.6 ? accentColor : '#CBD5E1'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
          opacity: topTextDim,
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 32,
            fontWeight: 850,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: '#0F172A',
            whiteSpace: 'nowrap',
          }}
        >
          TOP TEXT
        </span>
      </div>

      {/* Shaded Top Search / LIVE HUD Shutter clamping directly over 'TOP TEXT' */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: shutterHeight,
          backgroundColor: shutterFill,
          borderBottom: `3.5px solid ${accentColor}`,
          transform: `translateY(${shutterTranslateY.toFixed(2)}px)`,
          zIndex: 5,
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        {/* Pure geometric Search / LIVE top bar indicators above y=42px (zero text, zero glyph overlap with 'TOP TEXT') */}
        <div
          style={{
            position: 'absolute',
            top: 15,
            left: 24,
            right: 24,
            height: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Geometric LIVE pill indicator */}
          <div
            style={{
              width: 44,
              height: 18,
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.78)',
              border: `2px solid ${accentColor}`,
              display: 'flex',
              alignItems: 'center',
              paddingLeft: 6,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: accentColor,
              }}
            />
          </div>

          {/* Geometric feed tab bars */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 5,
                borderRadius: 999,
                backgroundColor: accentColor,
                opacity: 0.45,
              }}
            />
            <div
              style={{
                width: 42,
                height: 5,
                borderRadius: 999,
                backgroundColor: accentColor,
              }}
            />
          </div>

          {/* Minimal vector search lens glyph */}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="8.5" cy="8.5" r="5.5" stroke={accentColor} strokeWidth="2.2" />
            <line
              x1="12.8"
              y1="12.8"
              x2="17"
              y2="17"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Subtle alive HUD scanline */}
        {clampedClamped > 0.2 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanOffset,
              height: 2,
              backgroundColor: accentColor,
              opacity: 0.26 * clampedClamped,
            }}
          />
        )}
      </div>

      {/* Right 3-Circle Icon Rail (width: 70px) */}
      <div
        style={{
          position: 'absolute',
          top: 192,
          right: 0,
          width: 70,
          height: 252,
          borderTopLeftRadius: 24,
          borderBottomLeftRadius: 24,
          backgroundColor: railFill,
          borderLeft: `3px solid ${accentColor}`,
          borderTop: `2.5px solid ${accentColor}`,
          borderBottom: `2.5px solid ${accentColor}`,
          transform: `translateX(${railTranslateX.toFixed(2)}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          zIndex: 5,
          boxSizing: 'border-box',
        }}
      >
        {[0, 1, 2].map((circleIdx) => {
          const pulse =
            0.94 + 0.06 * Math.sin((frame + circleIdx * 7) * 0.18);
          return (
            <div
              key={circleIdx}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.82)',
                border: `2.5px solid ${accentColor}`,
                transform: `scale(${pulse.toFixed(3)})`,
                boxSizing: 'border-box',
              }}
            />
          );
        })}
      </div>

      {/* Center Platform Icon + Bold 40px Platform Title */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          bottom: 24,
          left: 20,
          right: 52,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          zIndex: 3,
        }}
      >
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: 26,
            backgroundColor: iconBadgeBg,
            border: `2.5px solid ${iconBadgeBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${iconImpactScale.toFixed(4)})`,
            boxShadow: '0 8px 20px rgba(15,23,42,0.05)',
          }}
        >
          <ReelVectorIcon kind={iconKind} size={44} color={accentColor} />
        </div>

        <div
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 40,
            fontWeight: 900,
            letterSpacing: '-0.032em',
            lineHeight: 1.05,
            color: '#0F172A',
            whiteSpace: 'nowrap',
          }}
        >
          {platformLabel}
        </div>
      </div>
    </div>
  );
};

export const Scene04: React.FC = () => {
  return (
    <SceneFrame
      align="center"
      paddingRight={28}
      enterTransition="whip-left"
      exitTransition="whip-left"
      sceneDurationInFrames={60}
    >
      <div
        style={{
          width: 856,
          alignSelf: 'flex-start',
        }}
      >
        <SplitCompareStage
          initialFocus="left"
          switchFocusFrame={34}
          gap={26}
          left={
            <ShadedHudPhoneCard
              platformLabel="TikTok"
              iconKind="tiktok"
              accentColor="#2563EB"
              shutterFill="rgba(37,99,235,0.24)"
              railFill="rgba(37,99,235,0.20)"
              iconBadgeBg="#EFF6FF"
              iconBadgeBorder="#93C5FD"
              shutterHeight={118}
              clampStartFrame={12}
            />
          }
          right={
            <ShadedHudPhoneCard
              platformLabel="Shorts"
              iconKind="shorts"
              accentColor="#D97757"
              shutterFill="rgba(217,119,87,0.24)"
              railFill="rgba(217,119,87,0.20)"
              iconBadgeBg="rgba(217,119,87,0.12)"
              iconBadgeBorder="rgba(217,119,87,0.48)"
              shutterHeight={120}
              clampStartFrame={35}
            />
          }
        />
      </div>
    </SceneFrame>
  );
};
