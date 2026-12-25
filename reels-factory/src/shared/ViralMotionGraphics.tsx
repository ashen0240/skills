import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SPRING_PRESETS } from './springPresets';

export type MusicBedName = 'lofi-groove-bed' | 'tense-tick-bed' | 'upbeat-synth-bed';

/**
 * Layer 0 Audio: Continuous rhythmic background music/beat bed with smooth fade-in & fade-out.
 * Completely eliminates the "dry AI TTS floating in sterile digital silence" tell.
 */
export const MusicBedTrack: React.FC<{
  bed?: MusicBedName;
  baseVolume?: number;
}> = ({ bed = 'lofi-groove-bed', baseVolume = 0.14 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 12], [0.02, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [Math.max(13, durationInFrames - 22), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return <Audio src={staticFile(`audio/beds/${bed}.wav`)} volume={baseVolume * fadeIn * fadeOut} />;
};

/**
 * Layer 1 Visual: Full-bleed kinetic drafting/studio backdrop so 1080x1920 NEVER looks like
 * a small floating rectangle inside a 50% empty black void.
 */
export const KineticBackdrop: React.FC<{
  primaryGlow: string;
  secondaryGlow?: string;
  baseBg?: string;
  gridOpacity?: number;
}> = ({
  primaryGlow,
  secondaryGlow = '#38BDF8',
  baseBg = '#0C0C0F',
  gridOpacity = 0.14,
}) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 1.35) % 48;
  const driftY = (frame * 0.95) % 48;
  const orb1X = 26 + Math.sin(frame / 19) * 18;
  const orb1Y = 24 + Math.cos(frame / 23) * 12;
  const orb2X = 76 + Math.cos(frame / 17) * 16;
  const orb2Y = 72 + Math.sin(frame / 21) * 14;

  return (
    <AbsoluteFill style={{ backgroundColor: baseBg, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* Dynamic dual color-mood ambient glow */}
      <div
        style={{
          position: 'absolute',
          inset: -120,
          background: `radial-gradient(circle at ${orb1X}% ${orb1Y}%, ${primaryGlow}36 0%, transparent 48%), radial-gradient(circle at ${orb2X}% ${orb2Y}%, ${secondaryGlow}26 0%, transparent 50%)`,
        }}
      />
      {/* Drifting 48px architectural dot-and-crosshair drafting matrix */}
      <div
        style={{
          position: 'absolute',
          inset: -96,
          transform: `translate3d(${driftX}px, ${driftY}px, 0)`,
          backgroundImage: `radial-gradient(rgba(255,255,255,${gridOpacity}) 1.6px, transparent 1.6px), linear-gradient(to right, rgba(255,255,255,${gridOpacity * 0.35}) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,${gridOpacity * 0.35}) 1px, transparent 1px)`,
          backgroundSize: '24px 24px, 96px 96px, 96px 96px',
        }}
      />
      {/* Subtle framing vignette to push focus inward */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 46%, transparent 52%, rgba(0,0,0,0.58) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Layer 3a Visual: Deterministic stroke-draw hand-sketched SVG circle callout
 * (inspired by `@remotion/rough-notation` — circles design fails, buried CTAs, or hidden fees live!).
 */
export const RoughCircle: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  atFrame: number;
  untilFrame?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ x, y, width, height, atFrame, untilFrame = 9999, color = '#FF4D4F', strokeWidth = 6 }) => {
  const frame = useCurrentFrame();
  if (frame < atFrame || frame > untilFrame) return null;

  const progress = interpolate(frame - atFrame, [0, 11], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const fadeOut =
    untilFrame < 9000
      ? interpolate(frame, [untilFrame - 6, untilFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const rx = width / 2;
  const ry = height / 2;
  const perim = Math.round(2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.15);

  return (
    <svg
      width={width + 24}
      height={height + 24}
      viewBox={`0 0 ${width + 24} ${height + 24}`}
      style={{
        position: 'absolute',
        left: x - 12,
        top: y - 12,
        pointerEvents: 'none',
        zIndex: 78,
        opacity: fadeOut,
        filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.55))',
      }}
    >
      <ellipse
        cx={rx + 12}
        cy={ry + 12}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={perim}
        strokeDashoffset={perim * (1 - progress)}
        transform={`rotate(-2.5 ${rx + 12} ${ry + 12})`}
      />
      <ellipse
        cx={rx + 12}
        cy={ry + 12}
        rx={Math.max(4, rx - 4)}
        ry={Math.max(4, ry - 3)}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth * 0.55}
        strokeOpacity={0.68}
        strokeLinecap="round"
        strokeDasharray={perim}
        strokeDashoffset={perim * (1 - Math.max(0, (progress - 0.18) / 0.82))}
        transform={`rotate(1.8 ${rx + 12} ${ry + 12})`}
      />
    </svg>
  );
};

/**
 * Layer 3b Visual: Deterministic curved SVG pointer arrow drawing from a callout chip to a target point.
 */
export const RoughArrow: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  atFrame: number;
  untilFrame?: number;
  color?: string;
}> = ({ fromX, fromY, toX, toY, atFrame, untilFrame = 9999, color = '#FACC15' }) => {
  const frame = useCurrentFrame();
  if (frame < atFrame || frame > untilFrame) return null;

  const p = interpolate(frame - atFrame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const midX = (fromX + toX) / 2 + (toY - fromY) * 0.18;
  const midY = (fromY + toY) / 2 - (toX - fromX) * 0.14;
  const angle = Math.atan2(toY - midY, toX - midX);
  const headLen = 20;
  const hx1 = toX - headLen * Math.cos(angle - 0.48);
  const hy1 = toY - headLen * Math.sin(angle - 0.48);
  const hx2 = toX - headLen * Math.cos(angle + 0.48);
  const hy2 = toY - headLen * Math.sin(angle + 0.48);

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 79,
        filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))',
      }}
    >
      <path
        d={`M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={700}
        strokeDashoffset={700 * (1 - p)}
      />
      {p > 0.72 ? (
        <path
          d={`M ${hx1} ${hy1} L ${toX} ${toY} L ${hx2} ${hy2}`}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};

/**
 * Layer 3c Visual: Staggered Floating Callout Chip (adds punchy multi-layer visual energy every 0.8-1.1s).
 */
export const FloatingCalloutChip: React.FC<{
  text: string;
  subtext?: string;
  x: number;
  y: number;
  atFrame: number;
  untilFrame?: number;
  accentColor?: string;
  tiltDeg?: number;
}> = ({
  text,
  subtext,
  x,
  y,
  atFrame,
  untilFrame = 9999,
  accentColor = '#EF4444',
  tiltDeg = -2.5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame || frame > untilFrame) return null;

  const pop = spring({
    frame: frame - atFrame,
    fps,
    config: SPRING_PRESETS.wordBounce,
  });
  const fadeOut =
    untilFrame < 9000
      ? interpolate(frame, [untilFrame - 5, untilFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${tiltDeg}deg) scale(${0.76 + pop * 0.24})`,
        transformOrigin: 'left center',
        opacity: Math.min(1, pop * 1.4) * fadeOut,
        padding: '12px 20px',
        borderRadius: 16,
        background: 'rgba(18, 18, 22, 0.95)',
        border: `2.5px solid ${accentColor}`,
        boxShadow: '0 18px 40px rgba(0,0,0,0.6)',
        fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, sans-serif',
        color: '#FAFAFA',
        zIndex: 80,
        pointerEvents: 'none',
      }}
    >
      <div style={{ fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
        {text}
      </div>
      {subtext ? (
        <div
          style={{
            marginTop: 4,
            fontSize: 17,
            fontWeight: 700,
            color: accentColor,
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Layer 3d Visual: Live Ticking Metric Counter Pill (e.g. "0.0% -> 38.4% SCREEN COVERED").
 */
export const LiveMetricTicker: React.FC<{
  label: string;
  fromValue: number;
  toValue: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  atFrame: number;
  durationFrames?: number;
  untilFrame?: number;
  x: number;
  y: number;
  accentColor?: string;
}> = ({
  label,
  fromValue,
  toValue,
  suffix = '%',
  prefix = '',
  decimals = 1,
  atFrame,
  durationFrames = 24,
  untilFrame = 9999,
  x,
  y,
  accentColor = '#F97316',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame || frame > untilFrame) return null;

  const enter = spring({ frame: frame - atFrame, fps, config: SPRING_PRESETS.uiCard });
  const val = interpolate(frame - atFrame, [0, durationFrames], [fromValue, toValue], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateY(${(1 - enter) * 18}px) scale(${0.92 + enter * 0.08})`,
        opacity: Math.min(1, enter * 1.4),
        padding: '12px 20px',
        borderRadius: 18,
        background: 'rgba(15, 15, 18, 0.95)',
        border: `2px solid ${accentColor}`,
        boxShadow: '0 18px 42px rgba(0,0,0,0.62)',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        zIndex: 79,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 32,
          fontWeight: 800,
          color: accentColor,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {prefix}
        {val.toFixed(decimals)}
        {suffix}
      </div>
      <div
        style={{
          fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, sans-serif',
          fontSize: 19,
          fontWeight: 700,
          color: '#E4E4E7',
          lineHeight: 1.2,
          maxWidth: 220,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/**
 * Layer 5 Visual: Crisp 5-frame optical whip-cut flash on fast scene transitions.
 */
export const WhipCutFlash: React.FC<{
  cutFrames: readonly number[];
  accentColor?: string;
}> = ({ cutFrames, accentColor = '#FFFFFF' }) => {
  const frame = useCurrentFrame();
  let flashOpacity = 0;
  for (const cf of cutFrames) {
    const dt = frame - cf;
    if (dt >= -1 && dt <= 4) {
      const local = dt < 0 ? 0.14 : interpolate(dt, [0, 4], [0.28, 0], { extrapolateRight: 'clamp' });
      flashOpacity = Math.max(flashOpacity, local);
    }
  }
  if (flashOpacity <= 0.005) return null;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${accentColor}, #FFFFFF)`,
        opacity: flashOpacity,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
        zIndex: 88,
      }}
    />
  );
};
