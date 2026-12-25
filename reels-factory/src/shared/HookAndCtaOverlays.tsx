import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_SAFE_ZONE, SPRING_PRESETS } from './springPresets';

/**
 * 1. Crisp Retina Browser Window Wrapper for real live-app PNG captures.
 */
export const BrowserWindowFrame: React.FC<{
  domain: string;
  accentColor?: string;
  dark?: boolean;
  width?: number;
  children: React.ReactNode;
}> = ({ domain, accentColor = '#10B981', dark = true, width = 940, children }) => (
  <div
    style={{
      width,
      borderRadius: 28,
      overflow: 'hidden',
      background: dark ? '#0F172A' : '#FFFFFF',
      border: dark ? '2px solid rgba(255,255,255,0.16)' : '2px solid rgba(15,23,42,0.12)',
      boxShadow: '0 36px 90px rgba(0,0,0,0.62)',
    }}
  >
    <div
      style={{
        height: 54,
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: dark ? '#1E293B' : '#F1F5F9',
        borderBottom: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(15,23,42,0.08)',
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#EF4444' }} />
        <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#F59E0B' }} />
        <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#22C55E' }} />
      </div>
      <div
        style={{
          marginLeft: 16,
          padding: '6px 18px',
          borderRadius: 12,
          background: dark ? '#0F172A' : '#FFFFFF',
          border: `1.5px solid ${accentColor}66`,
          color: dark ? '#F8FAFC' : '#0F172A',
          fontFamily: 'Inter, -apple-system, sans-serif',
          fontSize: 21,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <span style={{ color: accentColor }}>●</span>
        <span>{domain}</span>
      </div>
    </div>
    <div style={{ position: 'relative' }}>{children}</div>
  </div>
);

/**
 * 2. iOS / Slack Urgent Notification Drop (Archetype 3: 8:58 AM Panic Story Hook).
 */
export const NotificationDrop: React.FC<{
  appLabel: 'Slack' | 'iMessage';
  sender: string;
  timeLabel?: string;
  message: string;
  atFrame?: number;
}> = ({ appLabel, sender, timeLabel = '8:58 AM', message, atFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const p = spring({
    frame: frame - atFrame,
    fps,
    config: SPRING_PRESETS.uiCard,
  });

  const translateY = interpolate(p, [0, 1], [-220, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: REEL_SAFE_ZONE.top,
        left: REEL_SAFE_ZONE.left,
        right: REEL_SAFE_ZONE.right,
        transform: `translateY(${translateY}px)`,
        padding: '22px 26px',
        borderRadius: 28,
        background: 'rgba(15, 23, 42, 0.96)',
        border: '2px solid rgba(255,255,255,0.18)',
        boxShadow: '0 26px 64px rgba(0,0,0,0.65)',
        fontFamily: 'Inter, -apple-system, sans-serif',
        color: '#F8FAFC',
        zIndex: 70,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 8,
              background: appLabel === 'Slack' ? '#611F69' : '#22C55E',
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.03em',
            }}
          >
            {appLabel.toUpperCase()}
          </span>
          <span style={{ fontSize: 24, fontWeight: 800 }}>{sender}</span>
        </div>
        <span style={{ fontSize: 20, fontWeight: 700, color: '#F87171' }}>{timeLabel}</span>
      </div>
      <div style={{ fontSize: 27, fontWeight: 600, lineHeight: 1.32, color: '#E2E8F0' }}>{message}</div>
    </div>
  );
};

/**
 * 3. Split-Screen Laser Scanner Wipe (Archetype 2: Visual Shock / Before vs. After).
 */
export const SplitScannerWipe: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  wipeProgress: number; // 0.0 -> 1.0
  /** When true, left side (0..splitPx) reveals `afterSrc` so sweeping 0->1 rescues the creative left-to-right! */
  revealAfterLeftToRight?: boolean;
  objectPosition?: string;
  accentColor?: string;
  width?: number;
  height?: number;
}> = ({
  beforeSrc,
  afterSrc,
  beforeLabel = 'BEFORE',
  afterLabel = 'FIXED IN 1 CLICK',
  wipeProgress,
  revealAfterLeftToRight = false,
  objectPosition = 'center center',
  accentColor = '#10B981',
  width = 876,
  height = 760,
}) => {
  const clamped = Math.max(0.03, Math.min(0.97, wipeProgress));
  const splitPx = clamped * width;
  const leftSrc = revealAfterLeftToRight ? afterSrc : beforeSrc;
  const rightSrc = revealAfterLeftToRight ? beforeSrc : afterSrc;
  const leftTag = revealAfterLeftToRight ? afterLabel : beforeLabel;
  const rightTag = revealAfterLeftToRight ? beforeLabel : afterLabel;
  const leftIsAfter = revealAfterLeftToRight;

  const objectFitMode = objectPosition === 'contain' ? 'contain' : 'cover';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 26,
        overflow: 'hidden',
        background: '#07090E',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        border: '2px solid rgba(255,255,255,0.18)',
      }}
    >
      <Img
        src={staticFile(rightSrc)}
        style={{ width: '100%', height: '100%', objectFit: objectFitMode, objectPosition: objectFitMode === 'contain' ? 'center center' : objectPosition }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: splitPx,
          overflow: 'hidden',
          background: '#07090E',
        }}
      >
        <Img
          src={staticFile(leftSrc)}
          style={{ width, height, objectFit: objectFitMode, objectPosition: objectFitMode === 'contain' ? 'center center' : objectPosition }}
        />
      </div>

      {/* Glowing Scanner Beam */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: splitPx - 3,
          width: 6,
          background: accentColor,
          boxShadow: `0 0 28px 6px ${accentColor}`,
        }}
      />

      {leftIsAfter ? (wipeProgress > 0.22 ? (
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '8px 16px',
            borderRadius: 12,
            background: accentColor,
            color: '#06130E',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 900,
            fontSize: 20,
          }}
        >
          {leftTag}
        </div>
      ) : null) : wipeProgress > 0.22 ? (
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '8px 16px',
            borderRadius: 12,
            background: 'rgba(220, 38, 38, 0.94)',
            color: '#FFFFFF',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 900,
            fontSize: 20,
          }}
        >
          {leftTag}
        </div>
      ) : null}
      {wipeProgress < 0.78 ? (
        <div
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            padding: '8px 16px',
            borderRadius: 12,
            background: leftIsAfter ? 'rgba(220, 38, 38, 0.94)' : accentColor,
            color: leftIsAfter ? '#FFFFFF' : '#06130E',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 900,
            fontSize: 20,
          }}
        >
          {rightTag}
        </div>
      ) : null}
    </div>
  );
};

/**
 * 4. 3-Second Interactive Spot-the-Flaw Countdown Header (Archetype 4: Quiz / Teardown).
 */
export const CountdownQuizBar: React.FC<{
  prompt: string;
  startFrame?: number;
  durationFrames?: number;
  accentColor?: string;
}> = ({ prompt, startFrame = 0, durationFrames = 90, accentColor = '#F59E0B' }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > startFrame + durationFrames) return null;

  const elapsed = frame - startFrame;
  const remainingRatio = Math.max(0, 1 - elapsed / durationFrames);
  const secondsLeft = Math.max(1, Math.ceil((durationFrames - elapsed) / 30));

  return (
    <div
      style={{
        position: 'absolute',
        top: REEL_SAFE_ZONE.top,
        left: REEL_SAFE_ZONE.left,
        right: REEL_SAFE_ZONE.right,
        padding: '20px 26px',
        borderRadius: 24,
        background: 'rgba(15, 23, 42, 0.94)',
        border: `2px solid ${accentColor}`,
        fontFamily: 'Inter, sans-serif',
        color: '#FFFFFF',
        zIndex: 70,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 27, fontWeight: 900 }}>{prompt}</span>
        <span
          style={{
            padding: '6px 16px',
            borderRadius: 14,
            background: accentColor,
            color: '#0F172A',
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          {secondsLeft}s
        </span>
      </div>
      <div style={{ height: 10, borderRadius: 8, background: 'rgba(255,255,255,0.16)', overflow: 'hidden' }}>
        <div style={{ width: `${remainingRatio * 100}%`, height: '100%', background: accentColor }} />
      </div>
    </div>
  );
};

/**
 * 5. Decisive Red X Reject Stamp (Archetype 5: Greedy Paywall / 2008 Incumbent Call-Out).
 */
export const RedXStamp: React.FC<{
  label?: string;
  atFrame: number;
  left?: string;
  top?: string;
  fontSize?: number;
}> = ({
  label = 'PAYWALL TRAP',
  atFrame,
  left = '50%',
  top = '36%',
  fontSize = 46,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const p = spring({ frame: frame - atFrame, fps, config: SPRING_PRESETS.stampSlam });
  const scale = interpolate(p, [0, 1], [2.2, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        transform: `translate(-50%, -50%) rotate(-11deg) scale(${scale})`,
        padding: '16px 32px',
        borderRadius: 20,
        border: '7px solid #EF4444',
        background: 'rgba(127, 29, 29, 0.94)',
        color: '#FECACA',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 900,
        fontSize,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
        boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        zIndex: 72,
      }}
    >
      ✕ {label}
    </div>
  );
};

/**
 * 6. High-Converting Direct-Response End Card CTA (Final 2.2–2.8 seconds of EVERY Reel).
 * Solves TikTok/IG's non-clickable caption problem by showing an unforgettable searchable .com pill,
 * 3 zero-friction trust chips, and an algorithmic Save prompt.
 */
export const EndCardCTA: React.FC<{
  domain: string;
  tagline: string;
  badges?: [string, string, string];
  savePrompt?: string;
  accentColor?: string;
  atFrame: number;
}> = ({
  domain,
  tagline,
  badges = ['No Account Needed', 'Instant in Browser', 'Export Ready'],
  savePrompt = 'Bookmark & save this for the next time you need it',
  accentColor = '#10B981',
  atFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const p = spring({ frame: frame - atFrame, fps, config: SPRING_PRESETS.uiCard });
  const opacity = interpolate(frame - atFrame, [0, 7], [0, 1], { extrapolateRight: 'clamp' });
  const dt = frame - atFrame;
  // Continuous subtle spotlight & pill pulse so EndCardCTA always clears 2.5% 1.5s pixel-delta stimulation
  const spotX = 50 + Math.sin(dt / 7) * 14;
  const spotY = 38 + Math.cos(dt / 9) * 10;
  const barPulse = 1 + Math.sin(dt / 6) * 0.022;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${spotX}% ${spotY}%, #1A3354 0%, #070A11 72%)`,
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: REEL_SAFE_ZONE.left,
        paddingRight: REEL_SAFE_ZONE.right - 20,
        paddingBottom: 180,
        opacity,
        zIndex: 85,
        fontFamily: 'Inter, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          transform: `scale(${(0.9 + p * 0.1) * barPulse})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          width: '100%',
        }}
      >
        <div
          style={{
            fontSize: 32,
            fontWeight: 700,
            color: '#94A3B8',
            textAlign: 'center',
            letterSpacing: '-0.01em',
          }}
        >
          {tagline}
        </div>

        {/* Giant Searchable .com Address Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '26px 42px',
            borderRadius: 28,
            background: '#0F172A',
            border: `3.5px solid ${accentColor}`,
            boxShadow: `0 0 60px ${accentColor}40, 0 28px 60px rgba(0,0,0,0.65)`,
          }}
        >
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke={accentColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="7.2" />
            <line x1="16.5" y1="16.5" x2="21.5" y2="21.5" />
          </svg>
          <span
            style={{
              fontSize: 54,
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '-0.03em',
            }}
          >
            {domain}
          </span>
        </div>

        {/* 3 Zero-Friction Value Chips */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {badges.map((b) => (
            <span
              key={b}
              style={{
                padding: '10px 22px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                border: '1.5px solid rgba(255,255,255,0.18)',
                color: '#F8FAFC',
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              ✓ {b}
            </span>
          ))}
        </div>

        {/* Algorithmic Save Trigger */}
        <div
          style={{
            marginTop: 12,
            padding: '12px 26px',
            borderRadius: 16,
            background: `${accentColor}22`,
            color: accentColor,
            fontSize: 24,
            fontWeight: 800,
          }}
        >
          ★ {savePrompt}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 7. Mobile Finger Touch-Tap Indicator (Use on Mobile / iPhone Story Reels instead of a Desktop Mouse Arrow!).
 */
export const TouchTapIndicator: React.FC<{
  taps: { atFrame: number; x: number; y: number }[];
  accentColor?: string;
}> = ({ taps, accentColor = '#10B981' }) => {
  const frame = useCurrentFrame();
  const active = taps.find((t) => frame >= t.atFrame && frame <= t.atFrame + 24);
  if (!active) return null;

  const dt = frame - active.atFrame;
  const progress = interpolate(dt, [0, 24], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        left: active.x - 48,
        top: active.y - 48,
        width: 96,
        height: 96,
        pointerEvents: 'none',
        zIndex: 92,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: `5px solid ${accentColor}`,
          transform: `scale(${0.35 + progress * 1.25})`,
          opacity: 1 - progress,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 22,
          borderRadius: '50%',
          background: `${accentColor}88`,
          border: '3px solid #FFFFFF',
          transform: `scale(${dt < 6 ? 0.82 : 1})`,
          opacity: 1 - progress * 0.85,
          boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
        }}
      />
    </div>
  );
};

/**
 * 8. Split-Deck Stage (Anchors Top HUD Header OUTSIDE `<CameraRig>` so 200% camera zooms never slice HUD words!).
 */
export const SplitDeckStage: React.FC<{
  hudBadge?: string;
  hudHeadline?: string;
  accentColor?: string;
  children: React.ReactNode;
}> = ({ hudBadge, hudHeadline, accentColor = '#10B981', children }) => (
  <AbsoluteFill>
    {children}
    {hudBadge || hudHeadline ? (
      <div
        style={{
          position: 'absolute',
          top: REEL_SAFE_ZONE.top,
          left: REEL_SAFE_ZONE.left,
          right: REEL_SAFE_ZONE.right - 16,
          padding: '16px 24px',
          borderRadius: 22,
          background: 'rgba(9, 13, 22, 0.9)',
          border: `2px solid ${accentColor}66`,
          boxShadow: '0 18px 44px rgba(0,0,0,0.55)',
          zIndex: 74,
          fontFamily: 'Inter, -apple-system, sans-serif',
          pointerEvents: 'none',
        }}
      >
        {hudBadge ? (
          <div style={{ fontSize: 18, fontWeight: 900, color: accentColor, letterSpacing: '0.06em', marginBottom: 4 }}>
            {hudBadge.toUpperCase()}
          </div>
        ) : null}
        {hudHeadline ? (
          <div style={{ fontSize: 28, fontWeight: 900, color: '#F8FAFC', lineHeight: 1.2 }}>{hudHeadline}</div>
        ) : null}
      </div>
    ) : null}
  </AbsoluteFill>
);
