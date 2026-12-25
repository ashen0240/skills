import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, ReelStyleId } from './reelStyles';

export type VectorIconKind =
  | 'tiktok'
  | 'reels'
  | 'shorts'
  | 'shield'
  | 'crop'
  | 'check'
  | 'alert'
  | 'code'
  | 'sliders'
  | 'spark'
  | 'eye'
  | 'download'
  | 'layers'
  | 'mute'
  | 'calendar'
  | 'mic'
  | 'users'
  | 'magnet'
  | 'clock'
  | 'terminal'
  | 'arrow-right'
  | 'globe'
  | 'file'
  | 'bolt'
  | 'chart'
  | 'lock';

/**
 * Clean 2.2px architectural SVG vector icons (zero emoji icons!).
 */
export const ReelVectorIcon: React.FC<{
  kind: VectorIconKind;
  size?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ kind, size = 26, color = '#2563EB', strokeWidth = 2.2 }) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (kind) {
    case 'tiktok':
      return (
        <svg {...common}>
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case 'reels':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.3" cy="6.7" r="0.9" fill={color} />
        </svg>
      );
    case 'shorts':
      return (
        <svg {...common}>
          <rect x="5" y="2.5" width="14" height="19" rx="4" />
          <polygon points="10,8.5 15.5,12 10,15.5" fill={color} stroke="none" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 2.8 19 5.8v5.8c0 4.6-3 8.1-7 9.6-4-1.5-7-5-7-9.6V5.8l7-3Z" />
          <path d="m8.8 12.1 2.2 2.2 4.4-4.5" />
        </svg>
      );
    case 'crop':
      return (
        <svg {...common}>
          <path d="M6 2v14a2 2 0 0 0 2 2h14" />
          <path d="M18 22V8a2 2 0 0 0-2-2H2" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...common}>
          <path d="M12 3.2 21.2 19a1.4 1.4 0 0 1-1.2 2.1H4a1.4 1.4 0 0 1-1.2-2.1L12 3.2Z" />
          <line x1="12" y1="9.5" x2="12" y2="13.8" />
          <circle cx="12" cy="17.2" r="0.9" fill={color} />
        </svg>
      );
    case 'code':
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...common}>
          <line x1="4" y1="6" x2="20" y2="6" />
          <circle cx="9" cy="6" r="2.3" fill={color} />
          <line x1="4" y1="12" x2="20" y2="12" />
          <circle cx="15" cy="12" r="2.3" fill={color} />
          <line x1="4" y1="18" x2="20" y2="18" />
          <circle cx="10" cy="18" r="2.3" fill={color} />
        </svg>
      );
    case 'spark':
      return (
        <svg {...common}>
          <line x1="12" y1="2.5" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="21.5" y2="12" />
          <line x1="5.2" y1="5.2" x2="18.8" y2="18.8" />
          <line x1="18.8" y1="5.2" x2="5.2" y2="18.8" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
          <circle cx="12" cy="12" r="2.8" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M4 19h16" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...common}>
          <polygon points="12 3 21 8 12 13 3 8 12 3" />
          <polyline points="3 13 12 18 21 13" />
          <polyline points="3 17.5 12 22.5 21 17.5" />
        </svg>
      );
    case 'mute':
      return (
        <svg {...common}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" />
          <line x1="12" y1="17" x2="12" y2="22" />
          <line x1="8" y1="22" x2="16" y2="22" />
        </svg>
      );
    case 'users':
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'magnet':
      return (
        <svg {...common}>
          <path d="M6 3v7a6 6 0 0 0 12 0V3" />
          <line x1="4" y1="7" x2="8" y2="7" />
          <line x1="16" y1="7" x2="20" y2="7" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      );
    case 'terminal':
      return (
        <svg {...common}>
          <rect x="2.5" y="4" width="19" height="16" rx="3" />
          <polyline points="7 9 10.5 12 7 15" />
          <line x1="13" y1="15" x2="17" y2="15" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg {...common}>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );
    case 'globe':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <path d="M12 3a14 14 0 0 1 4 9 14 14 0 0 1-4 9 14 14 0 0 1-4-9 14 14 0 0 1 4-9Z" />
        </svg>
      );
    case 'file':
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...common}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2.5" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
  }
};

/**
 * Wide pill toggle header reverse-engineered from DhSXCN0uq96 (#01 -> #02):
 * Flips smoothly from OFF -> ON at `flipFrame`.
 */
export const TactileTogglePill: React.FC<{
  label: string;
  subBadge?: string;
  flipFrame: number;
  styleId: ReelStyleId;
  leadingIcon?: VectorIconKind;
  width?: number;
}> = ({ label, subBadge, flipFrame, styleId, leadingIcon = 'shield', width = 620 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const onProgress =
    frame >= flipFrame
      ? spring({
          frame: frame - flipFrame,
          fps,
          config: { damping: 16, stiffness: 220, mass: 0.55 },
        })
      : 0;

  return (
    <div
      style={{
        width,
        height: 82,
        borderRadius: 999,
        backgroundColor: tokens.surfaceBg,
        border: `2.5px solid ${onProgress > 0.35 ? tokens.accent : tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px 0 24px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <ReelVectorIcon
          kind={leadingIcon}
          size={30}
          color={onProgress > 0.35 ? tokens.accent : tokens.secondaryAccent}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 34,
            fontWeight: 750,
            letterSpacing: '-0.03em',
            color: tokens.ink,
          }}
        >
          {label}
        </span>
        {subBadge && (
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: onProgress > 0.35 ? tokens.accentSoft : tokens.pillInactiveBg,
              color: onProgress > 0.35 ? tokens.accent : tokens.mutedInk,
              fontFamily: REEL_FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            {subBadge}
          </span>
        )}
      </div>

      {/* Tactile Switch Track */}
      <div
        style={{
          width: 102,
          height: 52,
          borderRadius: 999,
          backgroundColor: onProgress > 0.4 ? tokens.accent : tokens.pillInactiveBg,
          border: `2px solid ${onProgress > 0.4 ? tokens.accent : tokens.surfaceBorder}`,
          padding: 4,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 3px 10px rgba(15,23,42,0.18)',
            transform: `translateX(${onProgress * 50}px)`,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Bento Sparkline Metric Card reverse-engineered from DhSXCN0uq96 (#01..#03):
 * Self-drawing SVG sparkline + tabular counting number + active blue state or dark zero-contrast card.
 */
export const BentoSparklineCard: React.FC<{
  icon: VectorIconKind;
  title: string;
  metricValue: number;
  metricSuffix?: string;
  metricPrefix?: string;
  points?: number[];
  activeProgress: number;
  isDarkAnomaly?: boolean;
  styleId: ReelStyleId;
  enterFrame?: number;
}> = ({
  icon,
  title,
  metricValue,
  metricSuffix = '',
  metricPrefix = '',
  points = [0.22, 0.36, 0.31, 0.58, 0.52, 0.88],
  activeProgress,
  isDarkAnomaly = false,
  styleId,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const enter = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 19, stiffness: 200, mass: 0.6 },
  });

  const drawProgress = interpolate(frame - enterFrame, [0, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isBlueActive = !isDarkAnomaly && activeProgress > 0.5;
  const bg = isDarkAnomaly
    ? '#111318'
    : isBlueActive
      ? tokens.accent
      : tokens.isDark
        ? tokens.surfaceBg
        : '#EFF6FF';
  const borderColor = isDarkAnomaly
    ? '#272B36'
    : isBlueActive
      ? tokens.accent
      : tokens.isDark
        ? tokens.surfaceBorder
        : '#BFDBFE';
  const fg = isDarkAnomaly ? '#FFFFFF' : isBlueActive ? '#FFFFFF' : tokens.ink;
  const subFg = isDarkAnomaly
    ? '#94A3B8'
    : isBlueActive
      ? 'rgba(255,255,255,0.82)'
      : tokens.mutedInk;

  // Build SVG sparkline polyline in 200x84 box + endpoint dot
  const ptPairs = points.map((p, i) => {
    const x = 8 + (i / Math.max(1, points.length - 1)) * 184;
    const y = 74 - p * 58;
    return { x, y };
  });
  const coords = ptPairs.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  const lastPt = ptPairs[ptPairs.length - 1] ?? { x: 192, y: 24 };
  const pathLength = 280;
  const currentNum = Math.round(metricValue * Math.min(1, 0.35 + 0.65 * Math.max(drawProgress, activeProgress)));

  return (
    <div
      style={{
        borderRadius: 26,
        backgroundColor: bg,
        border: `2.5px solid ${borderColor}`,
        padding: '22px 22px 20px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: 278,
        boxSizing: 'border-box',
        opacity: 0.88 + 0.12 * enter,
        transform: `scale(${0.94 + 0.06 * enter})`,
        boxShadow: isDarkAnomaly ? '0 18px 40px rgba(15,23,42,0.25)' : tokens.cardShadow,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            backgroundColor: isDarkAnomaly
              ? 'rgba(239,68,68,0.20)'
              : isBlueActive
                ? 'rgba(255,255,255,0.24)'
                : tokens.surfaceBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ReelVectorIcon
            kind={icon}
            size={28}
            strokeWidth={2.4}
            color={isDarkAnomaly ? '#F87171' : isBlueActive ? '#FFFFFF' : tokens.accent}
          />
        </div>
        <span
          style={{
            fontFamily: REEL_FONTS.mono,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: subFg,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </span>
      </div>

      <svg width="100%" height={86} viewBox="0 0 200 84" style={{ overflow: 'visible' }}>
        <polyline
          points={coords.join(' ')}
          fill="none"
          stroke={isDarkAnomaly ? '#EF4444' : isBlueActive ? '#FFFFFF' : tokens.accent}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={pathLength * (1 - drawProgress)}
        />
        {drawProgress > 0.82 && (
          <circle
            cx={lastPt.x}
            cy={lastPt.y}
            r={5.5}
            fill={isDarkAnomaly ? '#EF4444' : isBlueActive ? '#FFFFFF' : tokens.accent}
          />
        )}
      </svg>

      <div
        style={{
          fontFamily: REEL_FONTS.sans,
          fontSize: 38,
          fontWeight: 820,
          letterSpacing: '-0.035em',
          color: fg,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {metricPrefix}
        {currentNum.toLocaleString()}
        {metricSuffix}
      </div>
    </div>
  );
};

/**
 * Crisp Browser / App Surface Card (zero muddy glow, 2px hairline precision, optional depth-of-field blur).
 */
export const CrispBrowserCard: React.FC<{
  url: string;
  title?: string;
  styleId: ReelStyleId;
  darkChrome?: boolean;
  blurPx?: number;
  dimOpacity?: number;
  width?: number | string;
  children: React.ReactNode;
}> = ({
  url,
  title,
  styleId,
  darkChrome = false,
  blurPx = 0,
  dimOpacity = 1,
  width = '100%',
  children,
}) => {
  const tokens = REEL_STYLES[styleId];
  const useDark = darkChrome || tokens.isDark;
  const chromeBg = useDark ? '#141720' : '#F8FAFC';
  const bodyBg = useDark ? '#0D1017' : '#FFFFFF';
  const borderCol = useDark ? 'rgba(255,255,255,0.16)' : '#CBD5E1';

  return (
    <div
      style={{
        width,
        borderRadius: 24,
        backgroundColor: bodyBg,
        border: `2px solid ${borderCol}`,
        boxShadow: useDark ? '0 22px 48px rgba(0,0,0,0.48)' : '0 18px 42px rgba(15,23,42,0.10)',
        overflow: 'hidden',
        opacity: dimOpacity,
        filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
      }}
    >
      {/* Top window bar */}
      <div
        style={{
          height: 50,
          backgroundColor: chromeBg,
          borderBottom: `1.5px solid ${borderCol}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 18px',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 7 }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#EF4444' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#22C55E' }} />
        </div>

        <div
          style={{
            flex: 1,
            height: 30,
            borderRadius: 8,
            backgroundColor: useDark ? 'rgba(255,255,255,0.06)' : '#EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 12px',
            fontFamily: REEL_FONTS.mono,
            fontSize: 15,
            fontWeight: 600,
            color: useDark ? '#CBD5E1' : '#334155',
          }}
        >
          <span>{url}</span>
          {title && <span style={{ opacity: 0.6 }}>{title}</span>}
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
};

/**
 * Curved-arc vector pointer cursor with tactile click-depression & vector ripple ring.
 * Never travels in robotic straight lines: adds quadratic perpendicular arc lift automatically.
 */
export const CurvedVectorCursor: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame: number;
  moveDurationFrames?: number;
  clickFrame?: number;
  accentColor?: string;
  hideAfterFrame?: number;
}> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStartFrame,
  moveDurationFrames = 18,
  clickFrame,
  accentColor = '#2563EB',
  hideAfterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < moveStartFrame - 4) return null;
  if (hideAfterFrame !== undefined && frame >= hideAfterFrame) return null;

  const t = spring({
    frame: Math.max(0, frame - moveStartFrame),
    fps,
    durationInFrames: moveDurationFrames,
    config: { damping: 19, stiffness: 185, mass: 0.55 },
  });

  // Quadratic arc midpoint offset perpendicular to motion vector
  const midX = (fromX + toX) / 2 + (toY - fromY) * 0.16;
  const midY = (fromY + toY) / 2 - Math.abs(toX - fromX) * 0.14;
  const inv = 1 - t;
  const x = inv * inv * fromX + 2 * inv * t * midX + t * t * toX;
  const y = inv * inv * fromY + 2 * inv * t * midY + t * t * toY;

  const clickElapsed = clickFrame !== undefined ? frame - clickFrame : -1;
  const pressScale =
    clickElapsed >= 0 && clickElapsed <= 10
      ? interpolate(clickElapsed, [0, 3, 10], [1, 0.82, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const rippleProgress =
    clickElapsed >= 0 && clickElapsed <= 16
      ? interpolate(clickElapsed, [0, 16], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : -1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 92,
        pointerEvents: 'none',
      }}
    >
      {rippleProgress >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -26,
            width: 56,
            height: 56,
            borderRadius: '50%',
            border: `3px solid ${accentColor}`,
            transform: `scale(${0.35 + rippleProgress * 1.25})`,
            opacity: 1 - rippleProgress,
          }}
        />
      )}
      <svg
        width={42}
        height={48}
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: '3px 3px',
          filter: 'drop-shadow(0 6px 12px rgba(15,23,42,0.22))',
        }}
      >
        <path
          d="M3 2.5L24.5 14.2L14.4 16.8L19.4 26.8L15.1 29L10.1 18.9L3 24.8V2.5Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Style-matched minimal URL / Command End-Card reverse-engineered from DhSXCN0uq96 (#15..#16):
 * Zero gaudy radial-glow dark-blue SaaS banners — renders a clean architectural command/URL bar
 * typing `<domain>` with a blinking caret + crisp vector capability chips.
 */
export const CleanPromptEndCard: React.FC<{
  domain: string;
  tagline: string;
  chips: Array<{ icon: VectorIconKind; label: string }>;
  styleId: ReelStyleId;
  enterFrame?: number;
}> = ({ domain, tagline, chips, styleId, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const localFrame = Math.max(0, frame - enterFrame);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 200, mass: 0.6 },
  });

  const typedChars = Math.min(
    domain.length,
    Math.max(1, Math.floor(interpolate(localFrame, [2, 20], [1, domain.length], { extrapolateRight: 'clamp' }))),
  );
  const caretOn = Math.floor(localFrame / 10) % 2 === 0;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 26,
        opacity: 0.86 + 0.14 * enter,
        transform: `translateY(${(1 - enter) * 18}px) scale(${0.96 + 0.04 * enter})`,
      }}
    >
      {/* Hero URL / Command Box */}
      <div
        style={{
          width: '100%',
          borderRadius: 28,
          backgroundColor: tokens.surfaceBg,
          border: `3px solid ${tokens.accent}`,
          boxShadow: tokens.cardShadow,
          padding: '32px 34px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: tokens.mutedInk,
            }}
          >
            OPEN IN BROWSER
          </span>
          <span
            style={{
              padding: '5px 14px',
              borderRadius: 999,
              backgroundColor: tokens.accentSoft,
              color: tokens.isDark && styleId === 'tech' ? tokens.accent : tokens.accent,
              fontFamily: REEL_FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            9:16 + 16:9 READY
          </span>
        </div>

        <div
          style={{
            height: 92,
            borderRadius: 20,
            backgroundColor: tokens.isDark ? 'rgba(255,255,255,0.05)' : tokens.surfaceAltBg,
            border: `2px solid ${tokens.surfaceBorder}`,
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            gap: 16,
          }}
        >
          <ReelVectorIcon kind="crop" size={34} color={tokens.accent} strokeWidth={2.5} />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 46,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: tokens.ink,
            }}
          >
            {domain.slice(0, typedChars)}
          </span>
          <span
            style={{
              width: 4,
              height: 48,
              backgroundColor: tokens.accent,
              opacity: caretOn ? 1 : 0.15,
            }}
          />
        </div>

        <div
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 27,
            fontWeight: 550,
            color: tokens.mutedInk,
            letterSpacing: '-0.015em',
          }}
        >
          {tagline}
        </div>
      </div>

      {/* Crisp surrounding vector capability chips */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        {chips.map((chip, idx) => {
          const chipPop = spring({
            frame: Math.max(0, localFrame - 8 - idx * 3),
            fps,
            config: { damping: 18, stiffness: 220, mass: 0.5 },
          });
          return (
            <div
              key={chip.label}
              style={{
                height: 54,
                padding: '0 22px',
                borderRadius: 999,
                backgroundColor: tokens.surfaceBg,
                border: `2px solid ${tokens.surfaceBorder}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 11,
                opacity: chipPop,
                transform: `scale(${0.88 + 0.12 * chipPop})`,
              }}
            >
              <ReelVectorIcon kind={chip.icon} size={22} color={tokens.accent} />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 23,
                  fontWeight: 680,
                  color: tokens.ink,
                  letterSpacing: '-0.015em',
                }}
              >
                {chip.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
