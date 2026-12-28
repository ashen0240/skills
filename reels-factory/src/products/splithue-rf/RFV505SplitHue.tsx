import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ChapterPillBar,
  EditorialCaptions,
  GridCoverFrame,
  MacroZoomCamera,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
} from '../../shared';
import rawManifest from './v5-05-minimalistic-splithue-audio-manifest.json';

const STYLE_ID = 'minimalistic' as const;
const CANONICAL_DOMAIN = 'splithue.com';
const INK = '#111111';
const PAPER = '#FFFFFF';
const SURFACE = '#F5F5F4';
const BORDER_MUTED = '#D4D4D8';
const EDITORIAL_GREEN = '#2E6F40';
const CRIMSON = '#C93B32';
const OLIVE_LEFT = '#847A42';
const OLIVE_RIGHT = '#817740';
const ROYAL_BLUE = '#2563EB';
const EMERALD_OK = '#15803D';

type WordTiming = { word: string; startFrame: number; endFrame: number };
type ManifestClip = {
  id: string;
  text: string;
  highlightWords: string[];
  audioFile: string;
  rawDurationSec: number;
  playbackRate: number;
  startFrame: number;
  durationInFrames: number;
  words: WordTiming[];
};

const manifest = rawManifest as {
  totalFrames: number;
  fullVoAudioFile: string;
  fullVoStartFrame: number;
  clips: ManifestClip[];
};

const TOTAL = manifest.totalFrames;

const wordFrame = (clipIdx: number, needle: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const clean = needle.toLowerCase();
  const match = clip.words.find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, '').includes(clean));
  return match ? match.startFrame : fallback;
};

// Manifest-anchored cue frames (582 total frames @ 30fps)
const C2_START = manifest.clips[1]?.startFrame ?? 86;
const C3_START = manifest.clips[2]?.startFrame ?? 162;
const C7_START = manifest.clips[6]?.startFrame ?? 484;

const F_DELETE_C1 = wordFrame(0, 'delete', 62);
const F_RED_C2 = wordFrame(1, 'red', 126);
const F_THROUGH_C3 = wordFrame(2, 'through', 211);
const F_ONE_C4 = wordFrame(3, 'one', 268);
const F_OLIVE_C4 = wordFrame(3, 'olive', 320);
const F_BLUE_C6 = wordFrame(5, 'blue', 401);
const F_BORDER_C6 = wordFrame(5, 'border', 421);
const F_NOBODY_C6 = wordFrame(5, 'nobody', 450);
const F_DOMAIN_C7 = wordFrame(6, 'split', 511);

// Bold spatial silhouette boundaries (manifest-synced, shifting every 1.3s–2.0s)
const ACT1B_START = Math.max(48, Math.min(C2_START - 12, F_DELETE_C1 + 8));
const ACT2_START = Math.max(ACT1B_START + 42, C3_START - 16);
const ACT3A_START = Math.max(ACT2_START + 54, F_ONE_C4 - 12);
const ACT3B_START = Math.max(ACT3A_START + 48, F_OLIVE_C4 + 8);
const ACT3C_START = Math.max(ACT3B_START + 44, F_BLUE_C6 - 6);
const ACT4_START = Math.max(ACT3C_START + 42, C7_START);

const WHIP_FRAMES = 9;
const WHIP_DIST = 1140;

const CHAPTER_STEPS = [
  { num: '01', label: 'TEST' },
  { num: '02', label: 'LENS' },
  { num: '03', label: 'FIX' },
  { num: '04', label: 'CHECK' },
];

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const mixHex = (a: string, b: string, t: number): string => {
  const k = clamp01(t);
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * k);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * k);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * k);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
};

const XMarkIcon: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 44,
  color = INK,
  strokeWidth = 3.4,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M6 6L18 18M18 6L6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

const PersonGlyph: React.FC<{ color: string; size?: number }> = ({ color, size = 68 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="7.5" r="3.6" fill={color} />
    <path
      d="M5.2 20.2C5.2 16.4 8.2 13.8 12 13.8C15.8 13.8 18.8 16.4 18.8 20.2"
      stroke={color}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

const VectorPointer: React.FC<{
  x: number;
  y: number;
  opacity?: number;
  clickProgress?: number;
  accent?: string;
}> = ({ x, y, opacity = 1, clickProgress = 0, accent = ROYAL_BLUE }) => {
  if (opacity <= 0.01) return null;
  const pressScale = 1 - Math.sin(clamp01(clickProgress) * Math.PI) * 0.2;
  const rippleScale = interpolate(clamp01(clickProgress), [0, 1], [0.4, 2.5]);
  const rippleOpacity = clickProgress > 0.02 && clickProgress < 0.98 ? (1 - clickProgress) * 0.8 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        pointerEvents: 'none',
        zIndex: 40,
        transform: `translate(-6px, -6px) scale(${pressScale})`,
      }}
    >
      {rippleOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -20,
            top: -20,
            width: 52,
            height: 52,
            borderRadius: 999,
            border: `4.5px solid ${accent}`,
            opacity: rippleOpacity,
            transform: `scale(${rippleScale})`,
          }}
        />
      )}
      <svg width={62} height={62} viewBox="0 0 36 36" fill="none" style={{ filter: 'drop-shadow(0 8px 10px rgba(17,17,17,0.24))' }}>
        <path
          d="M6 4L29 15.5L18.5 18.5L15.5 29L6 4Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const ChunkyButton: React.FC<{
  label: 'SAVE' | 'DELETE';
  bg: string;
  textColor?: string;
  borderWidth?: number;
  borderColor?: string;
  shadowOffset?: number;
  iconKind: 'check' | 'alert' | 'x';
  width?: number;
  height?: number;
  fontSize?: number;
  iconSize?: number;
  borderRadius?: number;
  scale?: number;
  translateY?: number;
  opacity?: number;
}> = ({
  label,
  bg,
  textColor = PAPER,
  borderWidth = 4,
  borderColor = INK,
  shadowOffset = 10,
  iconKind,
  width = 396,
  height = 164,
  fontSize = 50,
  iconSize = 44,
  borderRadius = 30,
  scale = 1,
  translateY = 0,
  opacity = 1,
}) => (
  <div
    style={{
      width,
      height,
      borderRadius,
      backgroundColor: bg,
      border: `${borderWidth}px solid ${borderColor}`,
      boxShadow: shadowOffset > 0 ? `0 ${shadowOffset}px 0 ${INK}` : 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      transform: `translateY(${translateY}px) scale(${scale})`,
      opacity,
      boxSizing: 'border-box',
    }}
  >
    {iconKind === 'x' ? (
      <XMarkIcon size={iconSize} color={textColor} strokeWidth={3.4} />
    ) : (
      <ReelVectorIcon kind={iconKind} size={iconSize} color={textColor} strokeWidth={3.0} />
    )}
    <span
      style={{
        fontFamily: 'Geist, sans-serif',
        fontSize,
        fontWeight: 700,
        letterSpacing: '-0.025em',
        color: textColor,
        lineHeight: 1,
      }}
    >
      {label}
    </span>
  </div>
);

/** Radial check burst rays + ring on tactile Act 3C click */
const RadialCheckBurst: React.FC<{ progress: number }> = ({ progress }) => {
  if (progress <= 0.01 || progress >= 0.99) return null;
  const p = clamp01(progress);
  const ringScale = interpolate(p, [0, 1], [0.55, 2.35]);
  const ringOpacity = (1 - p) * 0.85;

  return (
    <div
      style={{
        position: 'absolute',
        left: 198,
        top: 82,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -76,
          top: -76,
          width: 152,
          height: 152,
          borderRadius: 999,
          border: `5px solid ${ROYAL_BLUE}`,
          opacity: ringOpacity,
          transform: `scale(${ringScale})`,
        }}
      />
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180;
        const dist = interpolate(p, [0, 1], [48, 168]);
        const len = interpolate(p, [0, 0.4, 1], [14, 34, 6]);
        const rayOpacity = interpolate(p, [0, 0.25, 1], [0, 1, 0]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.cos(angle) * dist - 3,
              top: Math.sin(angle) * dist - len / 2,
              width: 6,
              height: len,
              borderRadius: 999,
              backgroundColor: i % 2 === 0 ? ROYAL_BLUE : EMERALD_OK,
              opacity: rayOpacity,
              transform: `rotate(${i * 45 + 90}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/** Full-canvas royal-blue pulse wave behind Act 3C stage (f395..484) */
const RoyalBluePulseWave: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < ACT3C_START - 1 || frame >= ACT4_START + WHIP_FRAMES) return null;

  const local = Math.max(0, frame - ACT3C_START);
  const ring1P = clamp01(local / 28);
  const ring2P = clamp01((local - 7) / 30);
  const flashOpacity = interpolate(local, [0, 5, 24], [0, 0.14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft full-canvas royal-blue flash */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: ROYAL_BLUE,
          opacity: flashOpacity,
        }}
      />
      {/* Expanding concentric royal-blue wave ring #1 */}
      {ring1P > 0 && ring1P < 1 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 420,
            height: 420,
            marginLeft: -210,
            marginTop: -210,
            borderRadius: 999,
            border: `10px solid ${ROYAL_BLUE}`,
            opacity: (1 - ring1P) * 0.65,
            transform: `scale(${interpolate(ring1P, [0, 1], [0.35, 3.6])})`,
          }}
        />
      )}
      {/* Expanding concentric royal-blue wave ring #2 */}
      {ring2P > 0 && ring2P < 1 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 420,
            height: 420,
            marginLeft: -210,
            marginTop: -210,
            borderRadius: 999,
            border: `6px solid ${ROYAL_BLUE}`,
            opacity: (1 - ring2P) * 0.42,
            transform: `scale(${interpolate(ring2P, [0, 1], [0.3, 3.2])})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** Act 2 (f145..255): Full-bleed edge-to-edge 1080x1920 optical colorblind lens wash + shutter beam */
const ColorblindLensOverlay: React.FC<{ layer: 'wash' | 'beam' }> = ({ layer }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shutterStart = Math.min(F_THROUGH_C3 - 18, 192);
  if (frame < shutterStart || frame >= ACT3A_START + WHIP_FRAMES) return null;

  const shutterP = clamp01(spring({ frame: frame - shutterStart, fps, config: { damping: 21, stiffness: 68 } }));
  if (shutterP <= 0.005) return null;

  const whipOutFade =
    frame >= ACT3A_START
      ? 1 -
        interpolate(frame, [ACT3A_START, ACT3A_START + WHIP_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  if (layer === 'wash') {
    return (
      <AbsoluteFill
        style={{
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          width: 1080,
          height: 1920,
          pointerEvents: 'none',
          zIndex: 4,
          opacity: whipOutFade,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            height: 1920,
            width: `${(shutterP * 100).toFixed(2)}%`,
            backgroundColor: 'rgba(132, 122, 66, 0.14)',
          }}
        />
      </AbsoluteFill>
    );
  }

  // Vertical shutter beam + handle spanning full 1920px height while actively sweeping
  if (frame >= ACT3A_START - 2 || shutterP >= 0.995) return null;

  return (
    <AbsoluteFill
      style={{
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        width: 1080,
        height: 1920,
        pointerEvents: 'none',
        zIndex: 35,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          height: 1920,
          left: `${(shutterP * 100).toFixed(2)}%`,
          width: 6,
          backgroundColor: INK,
          transform: 'translateX(-50%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 44,
            height: 76,
            borderRadius: 999,
            backgroundColor: PAPER,
            border: `4px solid ${INK}`,
            boxShadow: '0 8px 18px rgba(17,17,17,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 6, height: 28, borderRadius: 999, backgroundColor: INK }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Act 3A (f255..330): Full-Stage 850x680px 1-in-12 Person Icon Grid with horizontal whip-pan */
const FullStageOneInTwelve: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < ACT3A_START - 1 || frame > ACT3B_START + WHIP_FRAMES + 1) return null;

  // Motion-blurred horizontal whip-pan IN (f255..264) and OUT (f330..339)
  const whipInP = interpolate(frame, [ACT3A_START, ACT3A_START + WHIP_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const whipOutP = interpolate(frame, [ACT3B_START, ACT3B_START + WHIP_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const easeIn = 1 - Math.pow(1 - whipInP, 3);
  const easeOut = Math.pow(whipOutP, 3);
  const tx = (1 - easeIn) * WHIP_DIST - easeOut * WHIP_DIST;
  const blur = Math.max(Math.sin(whipInP * Math.PI), Math.sin(whipOutP * Math.PI)) * 8;

  // Live ticking hero counter (0 / 12 -> 1 / 12 as tile #1 locks olive)
  const lockFrame = Math.max(F_ONE_C4 + 4, ACT3A_START + 16);
  const counterTick = frame >= lockFrame ? 1 : 0;
  const counterPop =
    frame >= lockFrame
      ? spring({ frame: frame - lockFrame, fps, config: { damping: 11, stiffness: 240 } })
      : 0;
  const counterScale = 1 + Math.sin(clamp01(counterPop) * Math.PI) * 0.22;

  // Continuous 0.94x -> 1.08x camera push-in so outer silhouette never holds static
  const stageScale = interpolate(frame, [ACT3A_START, ACT3B_START], [0.94, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 470,
        width: 1080,
        height: 1020,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, 0, 0) scale(${stageScale})`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none',
      }}
    >
      <div
        style={{
          width: 850,
          height: 680,
          borderRadius: 38,
          backgroundColor: PAPER,
          border: `4px solid ${INK}`,
          boxShadow: '0 16px 0 rgba(17,17,17,0.12)',
          padding: '38px 42px 42px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header: 1 IN 12 MEN pill + live ticking 0 / 12 -> 1 / 12 hero counter */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: SURFACE,
              border: `3.5px solid ${INK}`,
              fontFamily: 'Geist Mono, monospace',
              fontSize: 32,
              fontWeight: 700,
              color: INK,
              letterSpacing: '0.03em',
            }}
          >
            1 IN 12 MEN
          </div>
          <div
            style={{
              fontFamily: 'Geist Mono, monospace',
              fontSize: 64,
              fontWeight: 700,
              color: counterTick === 1 ? OLIVE_LEFT : INK,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
              transform: `scale(${counterScale})`,
              transformOrigin: 'right center',
            }}
          >
            {counterTick} / 12
          </div>
        </div>

        {/* Full-Stage 4x3 Person Icon Grid with fast 3f per-tile staggered spring wave (0 -> 1.12 -> 1.0) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 20,
            flex: 1,
            marginTop: 28,
          }}
        >
          {Array.from({ length: 12 }).map((_, idx) => {
            const row = Math.floor(idx / 4);
            const col = idx % 4;
            const diag = row + col; // 0..5 diagonal wave index
            const tileDelay = ACT3A_START + 3 + idx * 3;
            const hasStarted = frame >= tileDelay;
            const pop = hasStarted
              ? spring({
                  frame: frame - tileDelay,
                  fps,
                  config: { damping: 16, stiffness: 260, mass: 0.8 },
                })
              : 0;
            const isAffected = idx === 0;
            const affectedLock = isAffected && frame >= lockFrame;
            const lockPunch = affectedLock
              ? Math.sin(
                  clamp01(spring({ frame: frame - lockFrame, fps, config: { damping: 12, stiffness: 240 } })) *
                    Math.PI,
                ) * 0.14
              : 0;

            // Staggered diagonal wave shimmer across tiles on F_OLIVE_C4
            const waveLocal = frame - (F_OLIVE_C4 - 12 + diag * 2.4);
            const diagWave =
              waveLocal > 0 && waveLocal < 14
                ? Math.sin((waveLocal / 14) * Math.PI) * (isAffected ? 0.14 : 0.06)
                : 0;

            const tileScale = hasStarted ? pop + lockPunch + diagWave : 0;

            return (
              <div
                key={idx}
                style={{
                  borderRadius: 26,
                  backgroundColor: affectedLock ? OLIVE_LEFT : SURFACE,
                  border: `${affectedLock ? 4 : 3}px solid ${affectedLock ? INK : BORDER_MUTED}`,
                  boxShadow: affectedLock ? `0 8px 0 ${INK}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${tileScale.toFixed(4)})`,
                  opacity: hasStarted ? clamp01(pop * 2.2) : 0,
                }}
              >
                <PersonGlyph color={affectedLock ? PAPER : INK} size={74} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Main Giant [SAVE | DELETE] Stage across Acts 1A, 1B, 2, 3B, 3C (zero outer box clutter!) */
const DynamicButtonsStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Hidden completely during Act 3A (after whip-out finishes) and Act 4 (after whip-out finishes)
  if (frame > ACT3A_START + WHIP_FRAMES + 1 && frame < ACT3B_START - 1) return null;
  if (frame > ACT4_START + WHIP_FRAMES + 1) return null;

  // Whip-pan transitions:
  // 1) Whip OUT at ACT3A_START (f255) -> Full-stage 1-in-12 grid
  const whipOut3A =
    frame >= ACT3A_START && frame < ACT3B_START
      ? interpolate(frame, [ACT3A_START, ACT3A_START + WHIP_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  // 2) Whip IN at ACT3B_START (f330) <- back from 1-in-12 grid
  const whipIn3B =
    frame >= ACT3B_START && frame <= ACT3B_START + WHIP_FRAMES
      ? interpolate(frame, [ACT3B_START, ACT3B_START + WHIP_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  // 3) Whip OUT at ACT4_START (f484) -> Clean splithue.com End Card
  const whipOut4 =
    frame >= ACT4_START
      ? interpolate(frame, [ACT4_START, ACT4_START + WHIP_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  let whipTx = 0;
  let whipBlur = 0;
  if (frame >= ACT3A_START && frame < ACT3B_START) {
    whipTx = -Math.pow(whipOut3A, 3) * WHIP_DIST;
    whipBlur = Math.sin(whipOut3A * Math.PI) * 8;
  } else if (frame >= ACT3B_START && frame <= ACT3B_START + WHIP_FRAMES) {
    const easeIn = 1 - Math.pow(1 - whipIn3B, 3);
    whipTx = (1 - easeIn) * WHIP_DIST;
    whipBlur = Math.sin(whipIn3B * Math.PI) * 8;
  } else if (frame >= ACT4_START) {
    whipTx = -Math.pow(whipOut4, 3) * WHIP_DIST;
    whipBlur = Math.sin(whipOut4 * Math.PI) * 8;
  }

  // Distinct spatial camera silhouette per act (shifting every 1.5s–2.2s)
  const enterP = spring({ frame, fps, config: { damping: 15, stiffness: 185 } });
  let camScale = interpolate(enterP, [0, 1], [1.08, 1.28]);
  let camX = 0;
  let camY = 0;
  let camRotate = 0;

  if (frame < ACT1B_START) {
    // Act 1A (f0..72): Tight macro 1.28x punch-in on giant edge-to-edge [SAVE | DELETE]
    const deletePanP =
      frame >= F_DELETE_C1 - 4
        ? spring({ frame: frame - (F_DELETE_C1 - 4), fps, config: { damping: 15, stiffness: 170 } })
        : 0;
    const shake = frame >= F_DELETE_C1 && frame < F_DELETE_C1 + 10 ? Math.sin((frame - F_DELETE_C1) * 2.1) * 7 : 0;
    camScale = interpolate(enterP, [0, 1], [1.1, 1.28]);
    camX = interpolate(deletePanP, [0, 1], [16, -24]) + shake;
  } else if (frame < ACT2_START) {
    // Act 1B (f72..145): Pull back to 0.94x with +1.5deg tilt as Green SAVE & Red DELETE pop in sequence
    const pullBackP = spring({ frame: frame - ACT1B_START, fps, config: { damping: 16, stiffness: 150 } });
    const redFlipP =
      frame >= F_RED_C2 - 3
        ? spring({ frame: frame - (F_RED_C2 - 3), fps, config: { damping: 15, stiffness: 165 } })
        : 0;
    camScale = interpolate(pullBackP, [0, 1], [1.28, 0.94]);
    camRotate = interpolate(pullBackP, [0, 1], [0, 1.5]) - interpolate(redFlipP, [0, 1], [0, 3.0]);
    camX = interpolate(pullBackP, [0, 1], [-24, 18]) - interpolate(redFlipP, [0, 1], [0, 36]);
  } else if (frame < ACT3A_START) {
    // Act 2 (f145..255): Full-bleed colorblind lens shutter sweeps across full 1920px viewport with bold 1.35x push-in
    const settleP = spring({ frame: frame - ACT2_START, fps, config: { damping: 17, stiffness: 135 } });
    const zoomThroughP = interpolate(frame, [ACT2_START, ACT3A_START - 6], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const easedZoom = 1 - Math.pow(1 - zoomThroughP, 2.2);
    camScale = interpolate(easedZoom, [0, 1], [0.94, 1.35]);
    camRotate = interpolate(settleP, [0, 1], [-1.5, 0]);
    camX = interpolate(settleP, [0, 1], [-18, 0]);
  } else if (frame >= ACT3B_START && frame < ACT3C_START) {
    // Act 3B (f330..395): Giant olive buttons physically teeter/flip like a 50/50 coin/scale (±6deg)
    camScale = 1.03;
    camRotate = 0;
  } else if (frame >= ACT3C_START) {
    // Act 3C (f395..484): 1.22x camera punch-in on Royal Blue pulse wave + tactile click
    const punchP = spring({ frame: frame - ACT3C_START, fps, config: { damping: 15, stiffness: 145 } });
    const clickBreathP =
      frame >= F_NOBODY_C6
        ? spring({ frame: frame - F_NOBODY_C6, fps, config: { damping: 14, stiffness: 170 } })
        : 0;
    camScale = interpolate(punchP, [0, 1], [1.03, 1.22]) - interpolate(clickBreathP, [0, 1], [0, 0.04]);
    camY = interpolate(punchP, [0, 1], [0, -8]);
  }

  // Act 2 full-stage optical shutter progress (sweeps smoothly across f186..246)
  const shutterStart = Math.min(F_THROUGH_C3 - 18, 192);
  const shutterP =
    frame < shutterStart
      ? 0
      : spring({ frame: frame - shutterStart, fps, config: { damping: 21, stiffness: 68 } });
  const isOliveLocked = frame >= ACT3A_START - 4;
  const showFullStageShutter = frame >= shutterStart && !isOliveLocked && shutterP > 0.005;

  // Act 3B physical coin-flip / scale teeter (±6deg oscillation)
  const teeterActive = frame >= ACT3B_START && frame < ACT3C_START;
  const teeterFadeOut =
    frame >= ACT3C_START
      ? spring({ frame: frame - ACT3C_START, fps, config: { damping: 16, stiffness: 190 } })
      : 0;
  const rawTeeterDeg = Math.sin((frame - ACT3B_START) * 0.23) * 6.0;
  const teeterDeg = teeterActive ? rawTeeterDeg : rawTeeterDeg * (1 - teeterFadeOut);

  // Act 3C live on-camera heal (SAVE -> Royal Blue + 5.5px border, DELETE -> crisp white outline + X)
  const blueP =
    frame < ACT3C_START + 2
      ? 0
      : spring({ frame: frame - (ACT3C_START + 2), fps, config: { damping: 14, stiffness: 155 } });
  const borderP =
    frame < F_BORDER_C6 - 4
      ? 0
      : spring({ frame: frame - (F_BORDER_C6 - 4), fps, config: { damping: 13, stiffness: 175 } });
  const clickProgress = frame >= F_NOBODY_C6 ? clamp01((frame - F_NOBODY_C6) / 16) : 0;
  const burstProgress = frame >= F_NOBODY_C6 + 2 ? clamp01((frame - (F_NOBODY_C6 + 2)) / 22) : 0;

  // Tactile spring-depressed click physics on SAVE button
  const saveClickDepress = Math.sin(clickProgress * Math.PI);
  const act1ClickProgress = frame >= 34 && frame < 52 ? clamp01((frame - 34) / 14) : 0;
  const act1SaveDepress = Math.sin(act1ClickProgress * Math.PI);

  // Sequential pop emphasis in Act 1B ("Green means Save, red means Delete.")
  const savePop1B =
    frame >= C2_START - 2 && frame < F_RED_C2 - 2
      ? spring({ frame: frame - (C2_START - 2), fps, config: { damping: 13, stiffness: 200 } })
      : 0;
  const deletePop1B =
    frame >= F_RED_C2 - 2 && frame < ACT2_START
      ? spring({ frame: frame - (F_RED_C2 - 2), fps, config: { damping: 13, stiffness: 200 } })
      : 0;

  const saveScale =
    frame >= C2_START - 2 && frame < F_RED_C2 - 2
      ? interpolate(savePop1B, [0, 1], [1, 1.1])
      : frame >= F_RED_C2 - 2 && frame < ACT2_START
        ? 0.92
        : frame >= ACT3C_START && frame < F_BORDER_C6
          ? 1 + Math.sin(clamp01(blueP) * Math.PI) * 0.06
          : 1 - saveClickDepress * 0.04;

  const deleteScale =
    frame >= F_RED_C2 - 2 && frame < ACT2_START
      ? interpolate(deletePop1B, [0, 1], [1, 1.1])
      : frame >= C2_START - 2 && frame < F_RED_C2 - 2
        ? 0.92
        : frame >= F_BORDER_C6 - 4 && frame < F_NOBODY_C6
          ? 1 + Math.sin(clamp01(borderP) * Math.PI) * 0.05
          : 1;

  const saveOpacity = frame >= F_RED_C2 - 2 && frame < ACT2_START ? 0.48 : 1;
  const deleteOpacity = frame >= C2_START - 2 && frame < F_RED_C2 - 2 ? 0.48 : 1;

  const saveTranslateY =
    (frame >= C2_START - 2 && frame < F_RED_C2 - 2 ? -10 * savePop1B : 0) +
    saveClickDepress * 8 +
    act1SaveDepress * 6;
  const deleteTranslateY = frame >= F_RED_C2 - 2 && frame < ACT2_START ? -10 * deletePop1B : 0;

  // Live button styling (Act 1 -> Olive -> Live On-Camera Heal)
  const liveSaveBg = isOliveLocked ? mixHex(OLIVE_LEFT, ROYAL_BLUE, blueP) : EDITORIAL_GREEN;
  const liveSaveBorderW = isOliveLocked ? 4 + borderP * 1.5 : 4;
  const liveSaveShadow = Math.max(2, Math.round(10 - saveClickDepress * 7 - act1SaveDepress * 5));

  const liveDeleteBg = isOliveLocked ? mixHex(OLIVE_RIGHT, PAPER, borderP) : CRIMSON;
  const liveDeleteText = isOliveLocked ? mixHex(PAPER, INK, borderP) : PAPER;
  const liveDeleteBorderW = isOliveLocked ? 4 + borderP * 1.5 : 4;
  const liveDeleteShadow = isOliveLocked ? Math.round(10 - borderP * 4) : 10;
  const liveDeleteIcon: 'alert' | 'x' = borderP > 0.35 ? 'x' : 'alert';

  // Floating top indicator directly on studio grid (zero outer white card!)
  const remainingSec = Math.max(0.2, 2.0 - (frame / 30) * 0.85).toFixed(1);
  const timerProgress = interpolate(frame, [0, ACT1B_START], [1, 0.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderFloatingTopIndicator = () => {
    if (frame < ACT1B_START) {
      // Act 1A: Live ticking 2.0s countdown + sleek bar floating directly above giant buttons
      return (
        <div style={{ width: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '10px 30px',
              borderRadius: 999,
              backgroundColor: PAPER,
              border: `3.5px solid ${INK}`,
              boxShadow: `0 6px 0 ${INK}`,
            }}
          >
            <ReelVectorIcon kind="clock" size={30} color={INK} strokeWidth={2.8} />
            <span
              style={{
                fontFamily: 'Geist Mono, monospace',
                fontSize: 40,
                fontWeight: 700,
                color: INK,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {remainingSec}s
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: 14,
              borderRadius: 999,
              backgroundColor: PAPER,
              border: `3px solid ${INK}`,
              overflow: 'hidden',
            }}
          >
            <div style={{ width: `${timerProgress * 100}%`, height: '100%', backgroundColor: INK }} />
          </div>
        </div>
      );
    }

    if (frame < ACT2_START) {
      // Act 1B: Crisp color-label pill syncing with Green Save / Red Delete
      const isRedPhase = frame >= F_RED_C2 - 2;
      return (
        <div
          style={{
            padding: '14px 36px',
            borderRadius: 999,
            backgroundColor: isRedPhase ? CRIMSON : EDITORIAL_GREEN,
            border: `3.5px solid ${INK}`,
            boxShadow: `0 6px 0 ${INK}`,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 32,
            fontWeight: 700,
            color: PAPER,
            letterSpacing: '0.04em',
          }}
        >
          {isRedPhase ? 'RED = DELETE' : 'GREEN = SAVE'}
        </div>
      );
    }

    if (frame < ACT3A_START) {
      // Act 2: Optical colorblind lens badge
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 34px',
            borderRadius: 999,
            backgroundColor: frame >= shutterStart ? INK : PAPER,
            border: `3.5px solid ${INK}`,
            boxShadow: `0 6px 0 ${INK}`,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 30,
            fontWeight: 700,
            color: frame >= shutterStart ? PAPER : INK,
            letterSpacing: '0.04em',
          }}
        >
          <ReelVectorIcon kind="eye" size={30} color={frame >= shutterStart ? PAPER : INK} strokeWidth={2.6} />
          <span>{frame >= shutterStart ? 'COLORBLIND LENS' : 'EASY?'}</span>
        </div>
      );
    }

    if (frame < ACT3C_START) {
      // Act 3B: 50 / 50 Coin Flip pill
      return (
        <div
          style={{
            padding: '14px 40px',
            borderRadius: 999,
            backgroundColor: INK,
            border: `3.5px solid ${INK}`,
            boxShadow: '0 6px 0 rgba(17,17,17,0.2)',
            fontFamily: 'Geist Mono, monospace',
            fontSize: 36,
            fontWeight: 700,
            color: PAPER,
            letterSpacing: '0.06em',
          }}
        >
          50 / 50 COIN FLIP
        </div>
      );
    }

    // Act 3C: Royal Blue -> Blue + Border -> Zero Guessing
    const verified = frame >= F_NOBODY_C6;
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '14px 36px',
          borderRadius: 999,
          backgroundColor: verified ? EMERALD_OK : ROYAL_BLUE,
          border: `3.5px solid ${INK}`,
          boxShadow: `0 6px 0 ${INK}`,
          fontFamily: 'Geist Mono, monospace',
          fontSize: 30,
          fontWeight: 700,
          color: PAPER,
          letterSpacing: '0.04em',
        }}
      >
        {verified && <ReelVectorIcon kind="check" size={30} color={PAPER} strokeWidth={3.2} />}
        <span>{verified ? 'ZERO GUESSING' : frame >= F_BORDER_C6 - 4 ? 'BLUE + BORDER' : 'ROYAL BLUE'}</span>
      </div>
    );
  };

  // Cursor choreography relative to the 814px wide button row
  let cursorX = 640;
  let cursorY = 120;
  let cursorOpacity = 0;
  let cursorClick = 0;

  if (frame >= 12 && frame < 54) {
    // Act 1A: fast reflex click on SAVE
    const p = spring({ frame: frame - 12, fps, config: { damping: 15, stiffness: 145 } });
    cursorX = interpolate(p, [0, 1], [660, 224]);
    cursorY = interpolate(p, [0, 1], [210, 108]) - Math.sin(clamp01(p) * Math.PI) * 30;
    cursorOpacity = interpolate(frame, [12, 18, 46, 54], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorClick = act1ClickProgress;
  } else if (frame >= ACT3B_START + 6 && frame < ACT3C_START - 4) {
    // Act 3B: hesitating cursor bouncing back and forth across the teetering olive pair
    const local = frame - (ACT3B_START + 6);
    const b1 = spring({ frame: Math.max(0, local), fps, config: { damping: 11, stiffness: 170 } });
    const b2 = spring({ frame: Math.max(0, local - 15), fps, config: { damping: 11, stiffness: 170 } });
    const b3 = spring({ frame: Math.max(0, local - 30), fps, config: { damping: 12, stiffness: 165 } });
    const b4 = spring({ frame: Math.max(0, local - 44), fps, config: { damping: 13, stiffness: 155 } });
    cursorX =
      407 +
      interpolate(b1, [0, 1], [0, -190]) +
      interpolate(b2, [0, 1], [0, 380]) +
      interpolate(b3, [0, 1], [0, -350]) +
      interpolate(b4, [0, 1], [0, 165]);
    cursorY = 92 + Math.sin(local * 0.36) * 14;
    cursorOpacity = interpolate(
      frame,
      [ACT3B_START + 6, ACT3B_START + 12, ACT3C_START - 12, ACT3C_START - 4],
      [0, 1, 1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
  } else if (frame >= F_NOBODY_C6 - 14 && frame < ACT4_START) {
    // Act 3C: confident tactile click on healed Royal Blue SAVE
    const p = spring({ frame: frame - (F_NOBODY_C6 - 14), fps, config: { damping: 14, stiffness: 170 } });
    cursorX = interpolate(p, [0, 1], [610, 218]);
    cursorY = interpolate(p, [0, 1], [195, 102]) - Math.sin(clamp01(p) * Math.PI) * 28;
    cursorOpacity = interpolate(frame, [F_NOBODY_C6 - 14, F_NOBODY_C6 - 8], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorClick = clickProgress;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 470,
        width: 1080,
        height: 1020,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 44,
        transform: `translate3d(${whipTx + camX}px, ${camY}px, 0) scale(${camScale}) rotate(${camRotate}deg)`,
        filter: whipBlur > 0.05 ? `blur(${whipBlur.toFixed(2)}px)` : 'none',
      }}
    >
      {/* Minimal Floating Top Indicator */}
      <div style={{ position: 'relative', zIndex: 15 }}>{renderFloatingTopIndicator()}</div>

      {/* Giant Edge-to-Edge [SAVE | DELETE] Pair (Zero Outer Card Clutter!) */}
      <div
        style={{
          position: 'relative',
          width: 814,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 20,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 814,
            display: 'flex',
            justifyContent: 'center',
            gap: 22,
            transform: `rotate(${teeterDeg.toFixed(2)}deg)`,
            transformOrigin: '50% 100%',
          }}
        >
          <ChunkyButton
            label="SAVE"
            bg={liveSaveBg}
            textColor={PAPER}
            borderWidth={liveSaveBorderW}
            shadowOffset={liveSaveShadow}
            iconKind="check"
            scale={saveScale}
            translateY={saveTranslateY}
            opacity={saveOpacity}
          />
          <ChunkyButton
            label="DELETE"
            bg={liveDeleteBg}
            textColor={liveDeleteText}
            borderWidth={liveDeleteBorderW}
            shadowOffset={liveDeleteShadow}
            iconKind={liveDeleteIcon}
            scale={deleteScale}
            translateY={deleteTranslateY}
            opacity={deleteOpacity}
          />

          {/* Act 2 Live Optical Shutter Melt Overlay directly over the giant buttons (synced to full-bleed shutter beam) */}
          {showFullStageShutter && (
            <div
              style={{
                position: 'absolute',
                inset: -14,
                padding: 14,
                display: 'flex',
                gap: 22,
                justifyContent: 'center',
                clipPath: `inset(0 ${((1 - clamp01((clamp01(shutterP) * 1080 - (540 + camX - (814 * camScale) / 2)) / (814 * camScale))) * 100).toFixed(2)}% 0 0)`,
                pointerEvents: 'none',
              }}
            >
              <ChunkyButton label="SAVE" bg={OLIVE_LEFT} textColor={PAPER} iconKind="check" />
              <ChunkyButton label="DELETE" bg={OLIVE_RIGHT} textColor={PAPER} iconKind="alert" />
            </div>
          )}

          {/* Act 3C Radial Check Burst */}
          <RadialCheckBurst progress={burstProgress} />
        </div>

        {/* Act 3B Mechanical Fulcrum Pivot under the teetering 50/50 olive buttons */}
        {(teeterActive || teeterFadeOut < 0.95) && frame >= ACT3B_START && (
          <div
            style={{
              marginTop: 18,
              opacity: teeterActive ? 1 : 1 - teeterFadeOut,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width={52} height={30} viewBox="0 0 52 30" fill="none">
              <path d="M26 2L48 28H4L26 2Z" fill={INK} />
            </svg>
          </div>
        )}

        <VectorPointer x={cursorX} y={cursorY} opacity={cursorOpacity} clickProgress={cursorClick} accent={ROYAL_BLUE} />
      </div>
    </div>
  );
};

/** Act 4 (f484..582): Simplified, Ultra-Clean splithue.com Lockup + Live Healed [SAVE | DELETE] Mini-Pair ONLY */
const Act4PayoffSlot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < ACT4_START - 1) return null;

  const enterP = interpolate(frame, [ACT4_START, ACT4_START + WHIP_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easeIn = 1 - Math.pow(1 - enterP, 3);
  const tx = (1 - easeIn) * WHIP_DIST;
  const blur = Math.sin(enterP * Math.PI) * 8;

  const pairPop = spring({
    frame: Math.max(0, frame - (ACT4_START + 6)),
    fps,
    config: { damping: 15, stiffness: 165 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 470,
        width: 1080,
        height: 1020,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, 0, 0)`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none',
      }}
    >
      <MacroZoomCamera zoomStartFrame={F_DOMAIN_C7} zoomEndFrame={TOTAL} targetScale={1.08} panX={0} panY={-6}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 52,
          }}
        >
          {/* Clean, Bold splithue.com Lockup ONLY */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              padding: '26px 54px',
              borderRadius: 34,
              backgroundColor: PAPER,
              border: `4.5px solid ${INK}`,
              boxShadow: `0 14px 0 ${INK}`,
            }}
          >
            <span
              style={{
                fontFamily: 'Geist, sans-serif',
                fontSize: 92,
                fontWeight: 800,
                letterSpacing: '-0.04em',
                color: INK,
                lineHeight: 1,
              }}
            >
              splithue
            </span>
            <span
              style={{
                fontFamily: 'Geist, sans-serif',
                fontSize: 92,
                fontWeight: 800,
                letterSpacing: '-0.04em',
                color: ROYAL_BLUE,
                lineHeight: 1,
              }}
            >
              .com
            </span>
          </div>

          {/* Live Healed [SAVE | DELETE] Mini-Pair ONLY */}
          <div
            style={{
              display: 'flex',
              gap: 20,
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${interpolate(pairPop, [0, 1], [0.88, 1])}) translateY(${interpolate(pairPop, [0, 1], [24, 0])}px)`,
              opacity: clamp01(pairPop * 1.4),
            }}
          >
            <ChunkyButton
              label="SAVE"
              bg={ROYAL_BLUE}
              textColor={PAPER}
              borderWidth={5.5}
              shadowOffset={8}
              iconKind="check"
              width={290}
              height={108}
              fontSize={36}
              iconSize={32}
              borderRadius={24}
            />
            <ChunkyButton
              label="DELETE"
              bg={PAPER}
              textColor={INK}
              borderWidth={5}
              shadowOffset={5}
              iconKind="x"
              width={290}
              height={108}
              fontSize={36}
              iconSize={32}
              borderRadius={24}
            />
          </div>
        </div>
      </MacroZoomCamera>
    </div>
  );
};

export const RFV505SplitHue: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapter = frame < ACT2_START ? 0 : frame < ACT3A_START ? 1 : frame < ACT4_START ? 2 : 3;

  const sfxEvents = [
    { frame: F_THROUGH_C3, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: ACT3A_START, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: ACT3B_START, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: ACT3C_START, sfx: 'pop' as const, volume: 0.14 },
    { frame: F_NOBODY_C6, sfx: 'click' as const, volume: 0.14 },
    { frame: ACT4_START, sfx: 'whoosh' as const, volume: 0.13 },
  ];

  return (
    <ReelFontLoader>
      <AbsoluteFill>
        <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
          <ColorblindLensOverlay layer="wash" />
          <RoyalBluePulseWave />
          <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE_ID} top={280} />
          <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={3} hasChapterPill />
          <DynamicButtonsStage />
          <ColorblindLensOverlay layer="beam" />
          <FullStageOneInTwelve />
          <Act4PayoffSlot />
        </StudioGridCanvas>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={sfxEvents}
        />
      </AbsoluteFill>
    </ReelFontLoader>
  );
};

export const RFV505SplitHueCover: React.FC = () => (
  <ReelFontLoader>
    <GridCoverFrame
      kicker="2-SECOND EYE TEST"
      headline="Save or Delete"
      accentWord="Without Guessing"
      styleId={STYLE_ID}
      visualNode={
        <div
          style={{
            width: 820,
            borderRadius: 36,
            backgroundColor: PAPER,
            border: `3.5px solid ${INK}`,
            boxShadow: '0 14px 0 rgba(17,17,17,0.1)',
            padding: '44px 40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
            marginTop: 18,
          }}
        >
          {/* Top pair: Identical olive colorblind trap */}
          <div style={{ display: 'flex', gap: 22 }}>
            <ChunkyButton
              label="SAVE"
              bg={OLIVE_LEFT}
              textColor={PAPER}
              iconKind="check"
              width={348}
              height={116}
              fontSize={42}
              iconSize={36}
              shadowOffset={6}
            />
            <ChunkyButton
              label="DELETE"
              bg={OLIVE_RIGHT}
              textColor={PAPER}
              iconKind="alert"
              width={348}
              height={116}
              fontSize={42}
              iconSize={36}
              shadowOffset={6}
            />
          </div>

          {/* Crisp divider pill */}
          <div
            style={{
              padding: '10px 30px',
              borderRadius: 999,
              backgroundColor: INK,
              fontFamily: 'Geist Mono, monospace',
              fontSize: 28,
              fontWeight: 700,
              color: PAPER,
              letterSpacing: '0.04em',
            }}
          >
            BLUE + BORDER FIX
          </div>

          {/* Bottom pair: Healed high-contrast pair */}
          <div style={{ display: 'flex', gap: 22 }}>
            <ChunkyButton
              label="SAVE"
              bg={ROYAL_BLUE}
              textColor={PAPER}
              borderWidth={5.5}
              iconKind="check"
              width={348}
              height={122}
              fontSize={42}
              iconSize={36}
              shadowOffset={8}
            />
            <ChunkyButton
              label="DELETE"
              bg={PAPER}
              textColor={INK}
              borderWidth={5}
              iconKind="x"
              width={348}
              height={122}
              fontSize={42}
              iconSize={36}
              shadowOffset={5}
            />
          </div>

          <div
            style={{
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: SURFACE,
              border: `2.5px solid ${BORDER_MUTED}`,
              fontFamily: 'Geist Mono, monospace',
              fontSize: 28,
              fontWeight: 700,
              color: INK,
            }}
          >
            {CANONICAL_DOMAIN}
          </div>
        </div>
      }
    />
  </ReelFontLoader>
);

export default RFV505SplitHue;
