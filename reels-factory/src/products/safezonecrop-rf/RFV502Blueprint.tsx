import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ChapterPillBar,
  EditorialCaptions,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
  TactileStampBadge,
} from '../../shared';
import manifest from './v5-02-blueprint-adcompare-audio-manifest.json';

const TOTAL = manifest.totalFrames; // 628
const DOMAIN = 'safezonecrop.com';

const BG_NAVY = '#081E3F';
const PHONE_BG = '#0D254A';
const COBALT = '#2563EB';
const SKY = '#38BDF8';
const SKY_SOFT = '#93C5FD';
const CORAL = '#F97316';
const CORAL_DARK = '#C2410C';
const PAPER = '#FFFFFF';

const wordFrame = (clipIdx: number, token: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const hit = clip.words.find((w) => w.word.toLowerCase().includes(token.toLowerCase()));
  return hit ? hit.startFrame : fallback;
};

// Manifest-anchored choreography beats (every framing shift 43..64f)
const F_PAID = wordFrame(0, 'paid', 6);
const F_NOBODY = wordFrame(0, 'nobody', 55);
const F_THOUSAND = wordFrame(1, 'thousand', 117);
const F_SO_BROKE = manifest.clips[2]?.startFrame ?? 180;
const F_BROKE_WORD = wordFrame(2, 'broke', 207);
const F_EDITOR = wordFrame(3, 'editor', 240);
const F_LIVE_IG = manifest.clips[4]?.startFrame ?? 293;
const F_SWALLOW = wordFrame(4, 'swallowed', 342);
const F_PULLBACK = manifest.clips[5]?.startFrame ?? 402;
const F_HEAL_START = wordFrame(5, 'nobody', 460) + 14; // 474: live on-camera CTA glide
const F_CHECK = manifest.clips[6]?.startFrame ?? 498;
const F_DOMAIN_START = wordFrame(6, 'safe', 537); // MEDIUM_SELL: domain revealed ONLY in final sentence

// Act 1 outer-framing beat anchors (breaks 00:00-00:07 into 4 crisp framing shifts, every hold <= 2.0s)
const F_BEAT_1B = 68;
const F_BEAT_1C = 128;
const F_BEAT_1D = 165;
const F_BROKE_FOCAL = Math.min(F_BROKE_WORD - 26, F_SO_BROKE - 8, 174);
const F_WHIP_START = F_EDITOR - 16;
const F_SWALLOWED_PUSH = 438;
const F_CLEAR_LOCK = F_HEAL_START + 12;

const CHAPTERS = [
  {num: '01', label: '$200 AD'},
  {num: '02', label: 'WHAT BROKE'},
  {num: '03', label: 'SWALLOWED'},
  {num: '04', label: 'FIXED'},
];

const SneakerVector: React.FC<{size?: number; stroke?: string}> = ({
  size = 200,
  stroke = PAPER,
}) => (
  <svg width={size} height={Math.round(size * 0.62)} viewBox="0 0 220 136" fill="none">
    <path
      d="M24 94 C26 68 46 56 68 42 L84 26 C94 46 118 54 146 58 L186 70 C198 74 204 84 202 96 L24 96 Z"
      fill="rgba(56,189,248,0.22)"
      stroke={stroke}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    <path
      d="M20 96 H204 C206 108 198 116 186 116 H34 C24 116 18 108 20 96 Z"
      fill={PAPER}
      stroke={stroke}
      strokeWidth={4}
    />
    <path d="M96 44 L118 56 M106 34 L128 46" stroke={SKY} strokeWidth={4.5} strokeLinecap="round" />
    <circle cx={60} cy={78} r={7.5} fill={SKY} />
  </svg>
);

const HATCH_BG =
  'repeating-linear-gradient(-45deg, rgba(249,115,22,0.92), rgba(249,115,22,0.92) 14px, rgba(194,65,12,0.95) 14px, rgba(194,65,12,0.95) 28px)';

const HeroAdPhone: React.FC<{
  label?: string;
  width?: number;
  height?: number;
  captionProgress: number;
  fixProgress: number;
  clearPulse?: number;
  buriedPulse?: number;
  borderColor?: string;
  badgeText?: string;
  badgeColor?: string;
}> = ({
  label,
  width = 430,
  height = 760,
  captionProgress,
  fixProgress,
  clearPulse = 0,
  buriedPulse = 0,
  borderColor = SKY,
  badgeText,
  badgeColor = COBALT,
}) => {
  // Staggered secondary physics: sneaker lifts slightly ahead of CTA
  const sneakerLift = interpolate(fixProgress, [0, 1], [0, -54]);
  const ctaBottom = interpolate(fixProgress, [0, 1], [62, 268]);
  const captionH = interpolate(captionProgress, [0, 1], [0, 204]);
  const swallowedAmt = captionProgress * (1 - fixProgress);
  const ctaOpacity = interpolate(swallowedAmt, [0.35, 0.92], [1, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const recoil =
    swallowedAmt > 0.5 ? Math.sin((swallowedAmt - 0.5) * Math.PI * 3) * 7 : 0;

  // Snappy dashed-border & CLEAR badge pulse when CLEAR locks in
  const pulseWave = Math.sin(Math.min(1, Math.max(0, clearPulse)) * Math.PI);
  const safeZoneScale = 1 + pulseWave * 0.045;
  const safeZoneGlow = pulseWave * 28;
  const safeZoneFlashAlpha = pulseWave * 0.16;
  const badgeLockScale = badgeText === 'CLEAR' ? 1 + pulseWave * 0.14 : 1;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 44,
        backgroundColor: PHONE_BG,
        border: `4px solid ${borderColor}`,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 26px 64px rgba(2, 8, 23, 0.6)',
      }}
    >
      {/* Top label or clean single status badge (never duplicate pills) */}
      {(label || badgeText) && (
        <div
          style={{
            marginTop: 28,
            padding: '8px 26px',
            borderRadius: 999,
            backgroundColor: badgeText ? badgeColor : 'rgba(8, 30, 63, 0.9)',
            border: `2.5px solid ${badgeText ? PAPER : borderColor}`,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '0.06em',
            color: PAPER,
            transform: `scale(${badgeLockScale.toFixed(3)})`,
            boxShadow:
              badgeText === 'CLEAR' && pulseWave > 0.01
                ? `0 0 ${Math.round(pulseWave * 24)}px rgba(56, 189, 248, 0.85)`
                : undefined,
          }}
        >
          {badgeText ?? label}
        </div>
      )}

      {/* Dotted Safe-Zone clearance frame illuminating live with snappy pulse on CLEAR lock */}
      {fixProgress > 0.04 && (
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            top: 108,
            bottom: 228,
            border: `${(3.5 + pulseWave * 2.5).toFixed(1)}px dashed ${pulseWave > 0.25 ? PAPER : SKY}`,
            borderRadius: 24,
            opacity: fixProgress,
            transform: `scale(${safeZoneScale.toFixed(3)})`,
            backgroundColor: `rgba(56, 189, 248, ${safeZoneFlashAlpha.toFixed(3)})`,
            boxShadow:
              safeZoneGlow > 0.5
                ? `0 0 ${Math.round(safeZoneGlow)}px rgba(56, 189, 248, 0.72), inset 0 0 ${Math.round(safeZoneGlow * 0.7)}px rgba(56, 189, 248, 0.4)`
                : undefined,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Hero Sneaker Visual */}
      <div
        style={{
          marginTop: 88,
          transform: `translateY(${sneakerLift}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <SneakerVector size={Math.round(width * 0.58)} />
        <div
          style={{
            fontFamily: 'Geist, sans-serif',
            fontSize: 38,
            fontWeight: 900,
            color: PAPER,
            letterSpacing: '-0.02em',
          }}
        >
          DROP 04
        </div>
      </div>

      {/* SHOP NOW CTA Button */}
      <div
        style={{
          position: 'absolute',
          bottom: ctaBottom + recoil,
          left: 32,
          right: 32,
          height: 84,
          borderRadius: 22,
          backgroundColor: COBALT,
          border: `3px solid ${SKY_SOFT}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: ctaOpacity,
        }}
      >
        <span
          style={{
            fontFamily: 'Geist, sans-serif',
            fontSize: 32,
            fontWeight: 900,
            color: PAPER,
            letterSpacing: '0.02em',
          }}
        >
          SHOP NOW
        </span>
        <ReelVectorIcon kind="arrow-right" size={28} color={PAPER} strokeWidth={2.8} />
      </div>

      {/* Coral-Hatched Instagram Caption Overlay */}
      {captionH > 2 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: captionH,
            backgroundImage: HATCH_BG,
            borderTop: `4px solid ${PAPER}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 30px',
            gap: 14,
          }}
        >
          <div
            style={{
              fontFamily: 'Geist Mono, monospace',
              fontSize: 28,
              fontWeight: 900,
              color: PAPER,
              textShadow: '0 2px 8px rgba(0,0,0,0.45)',
            }}
          >
            IG CAPTION
          </div>
          <div style={{width: '84%', height: 14, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.9)'}} />
          <div style={{width: '56%', height: 14, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.62)'}} />
        </div>
      )}

      {/* Subtle red pulse on buried SHOP NOW -> outline beneath coral-hatched IG CAPTION hazard */}
      {buriedPulse > 0.01 && captionH > 40 && fixProgress < 0.35 && (
        <div
          style={{
            position: 'absolute',
            bottom: ctaBottom + recoil,
            left: 32,
            right: 32,
            height: 84,
            borderRadius: 22,
            border: `3.5px dashed rgba(254, 202, 202, ${(0.45 + buriedPulse * 0.5).toFixed(3)})`,
            backgroundColor: `rgba(220, 38, 38, ${(0.14 + buriedPulse * 0.24).toFixed(3)})`,
            boxShadow: `0 0 ${Math.round(12 + buriedPulse * 24)}px rgba(239, 68, 68, ${(0.45 + buriedPulse * 0.45).toFixed(3)}), inset 0 0 ${Math.round(8 + buriedPulse * 14)}px rgba(239, 68, 68, ${(0.25 + buriedPulse * 0.3).toFixed(3)})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            opacity: (1 - fixProgress / 0.35) * (0.4 + buriedPulse * 0.55),
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'Geist, sans-serif',
              fontSize: 32,
              fontWeight: 900,
              color: '#FEE2E2',
              letterSpacing: '0.02em',
              textShadow: '0 0 10px rgba(220, 38, 38, 0.85)',
            }}
          >
            SHOP NOW
          </span>
          <ReelVectorIcon kind="arrow-right" size={28} color="#FEE2E2" strokeWidth={2.8} />
        </div>
      )}
    </div>
  );
};

export const RFV502Blueprint: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const activeChapter =
    frame < F_SO_BROKE ? 0 : frame < F_LIVE_IG ? 1 : frame < F_CHECK ? 2 : 3;

  // Act 1 four-beat choreography springs (Beat 1A f0..68 -> 1B f68..128 -> 1C f128..165 -> 1D f165..224 -> whip-pan)
  const beat1AIn = spring({
    frame,
    fps,
    config: {damping: 14, stiffness: 190, mass: 0.8},
  });
  const beat1BIn = spring({
    frame: Math.max(0, frame - F_BEAT_1B),
    fps,
    config: {damping: 15, stiffness: 175, mass: 0.85},
  });
  const beat1CIn = spring({
    frame: Math.max(0, frame - F_BEAT_1C),
    fps,
    config: {damping: 14, stiffness: 195, mass: 0.8},
  });
  const beat1DIn = spring({
    frame: Math.max(0, frame - F_BEAT_1D),
    fps,
    config: {damping: 13, stiffness: 215, mass: 0.78},
  });
  const whipOut = spring({
    frame: Math.max(0, frame - F_WHIP_START),
    fps,
    config: {damping: 18, stiffness: 260, mass: 0.7},
  });
  const swallowPush = spring({
    frame: Math.max(0, frame - F_SWALLOWED_PUSH),
    fps,
    config: {damping: 14, stiffness: 210, mass: 0.78},
  });

  // Act transitions (smooth springs, zero abrupt teleports)
  const splitProgress = spring({
    frame: Math.max(0, frame - (F_EDITOR - 10)),
    fps,
    config: {damping: 16, stiffness: 190, mass: 0.8},
  });
  const liveFocus = spring({
    frame: Math.max(0, frame - F_LIVE_IG),
    fps,
    config: {damping: 16, stiffness: 185, mass: 0.8},
  });
  const loupeIn = spring({
    frame: Math.max(0, frame - (F_SWALLOW - 4)),
    fps,
    config: {damping: 16, stiffness: 190, mass: 0.8},
  });
  const loupeOut = spring({
    frame: Math.max(0, frame - F_PULLBACK),
    fps,
    config: {damping: 16, stiffness: 190, mass: 0.8},
  });
  const loupeActive = Math.max(0, Math.min(1, loupeIn - loupeOut));

  // Physical caption swallowing inside macro loupe + tactile spring card recoil (~f340)
  const swallowSpring = spring({
    frame: Math.max(0, frame - (F_SWALLOW + 4)),
    fps,
    config: {damping: 12, stiffness: 210, mass: 0.75},
  });
  const impactStart = F_SWALLOW + 6;
  const impactSpring = spring({
    frame: Math.max(0, frame - impactStart),
    fps,
    config: {damping: 9, stiffness: 320, mass: 0.65},
  });
  const impactDecay = Math.exp(-Math.max(0, frame - impactStart) * 0.13);
  const loupeCardRecoilY =
    frame >= impactStart
      ? -Math.sin(impactSpring * Math.PI * 2.2) * 18 * impactDecay
      : 0;
  const loupeCardRecoilScale =
    frame >= impactStart
      ? 1 + Math.sin(impactSpring * Math.PI * 1.5) * 0.032 * impactDecay
      : 1;
  const loupeCardRecoilRot =
    frame >= impactStart
      ? Math.sin(impactSpring * Math.PI * 2) * -1.4 * impactDecay
      : 0;

  // Live on-camera CTA healing (glides out of coral caption into clear safe zone)
  const fixProgress = spring({
    frame: Math.max(0, frame - F_HEAL_START),
    fps,
    config: {damping: 14, stiffness: 155, mass: 0.88},
  });

  // Subtle red warning pulse on buried SHOP NOW -> outline during f438..474 SWALLOWED tension push-in
  const buriedCtaPulse =
    frame >= F_SWALLOWED_PUSH && frame < F_HEAL_START + 8
      ? swallowPush *
        (0.35 + 0.65 * Math.pow(Math.sin(((frame - F_SWALLOWED_PUSH) / 14) * Math.PI), 2))
      : 0;

  // Snappy dashed-border & badge pulse when CLEAR locks in
  const clearLockPulse = spring({
    frame: Math.max(0, frame - F_CLEAR_LOCK),
    fps,
    config: {damping: 10, stiffness: 280, mass: 0.6},
  });

  // Final blueprint payoff (MEDIUM_SELL: domain revealed ONLY in final sentence)
  const payoffProgress = spring({
    frame: Math.max(0, frame - F_DOMAIN_START),
    fps,
    config: {damping: 16, stiffness: 175, mass: 0.85},
  });

  // Counters for Act 1
  const spendVal = Math.round(
    interpolate(frame, [F_PAID, F_PAID + 30], [0, 200], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  // Live ticking view counter active throughout Beat 1B (f68..128) hitting 10,000 on "thousand"
  const viewsVal = Math.round(
    interpolate(frame, [F_BEAT_1B + 2, Math.min(F_BEAT_1C - 4, F_THOUSAND + 8)], [0, 10000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const zeroTapSlam = spring({
    frame: Math.max(0, frame - F_NOBODY),
    fps,
    config: {damping: 11, stiffness: 260, mass: 0.7},
  });

  // Beat 1A Macro Hero Card transforms (f0..68, scale 1.18, tilted -1.8deg)
  const beat1AVisible = frame < F_BEAT_1B + 14;
  const beat1AOpacity =
    frame < F_BEAT_1B
      ? 1
      : interpolate(beat1BIn, [0, 0.65], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const beat1ASlamBump =
    frame >= F_NOBODY ? Math.sin(Math.min(1, zeroTapSlam) * Math.PI) * 0.045 : 0;
  const beat1AScale =
    interpolate(beat1AIn, [0, 1], [1.06, 1.18]) *
      interpolate(beat1BIn, [0, 1], [1, 0.84]) +
    beat1ASlamBump;
  const beat1ARotate = interpolate(beat1BIn, [0, 1], [-1.8, -5.2]);

  // Continuous camera choreography for Hero Phone (Beat 1B -> 1C -> 1D Push-In -> Whip-Pan -> Post-Loupe Tension Push-In -> Heal -> Payoff)
  let heroScale = 0.96;
  let heroY = 0;
  let heroRotate = 0;
  let heroX = 0;
  let heroSkewX = 0;
  let heroBlur = 0;

  if (frame < F_BEAT_1C) {
    // Beat 1B (f68..128): Pull back (scale 0.96 -> 1.04) into full live sneaker ad phone
    const b1bDrift = interpolate(frame, [F_BEAT_1B, F_BEAT_1C], [0.96, 1.04], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    heroScale = interpolate(beat1BIn, [0, 1], [0.84, b1bDrift]);
    heroY = 32;
    heroRotate = 0;
  } else if (frame < F_EDITOR - 6) {
    // Beat 1C (f128..165): Tilted phone (1.04 -> 1.12, +1.5deg) -> Beat 1D (f165+): Crisp mid-beat push-in (1.12 -> 1.28, +3.0deg) -> whip-pan
    const cScale = interpolate(beat1CIn, [0, 1], [1.04, 1.12]);
    const cY = interpolate(beat1CIn, [0, 1], [32, 4]);
    const cRot = interpolate(beat1CIn, [0, 1], [0, 1.5]);
    heroScale =
      interpolate(beat1DIn, [0, 1], [cScale, 1.28]) * interpolate(whipOut, [0, 1], [1, 1.06]);
    heroY = interpolate(beat1DIn, [0, 1], [cY, -16]);
    heroRotate = interpolate(beat1DIn, [0, 1], [cRot, 3.0]);
    if (frame >= F_WHIP_START) {
      heroX = interpolate(whipOut, [0, 1], [0, -780]);
      heroSkewX = interpolate(whipOut, [0, 0.5, 1], [0, -8, -11]);
      heroBlur = Math.sin(Math.min(1, whipOut) * Math.PI) * 14;
    }
  } else if (frame >= F_PULLBACK && frame < F_HEAL_START - 4) {
    // Post-loupe pullback (f402..438: 1.14 -> 0.98) -> f438 kinetic push-in (0.98 -> 1.12, -1.4deg tension tilt)
    const p = spring({frame: frame - F_PULLBACK, fps, config: {damping: 16, stiffness: 180}});
    const baseScale = interpolate(p, [0, 1], [1.14, 0.98]);
    const baseY = interpolate(p, [0, 1], [-10, 24]);
    heroScale = interpolate(swallowPush, [0, 1], [baseScale, 1.12]);
    heroY = interpolate(swallowPush, [0, 1], [baseY, -26]);
    heroRotate = interpolate(swallowPush, [0, 1], [0, -1.4]);
  } else if (frame >= F_HEAL_START - 4 && frame < F_DOMAIN_START) {
    // Crisp 1.15x camera punch-in & tension-tilt unwind during f474 live on-camera CTA glide heal
    const healPunch = spring({
      frame: frame - (F_HEAL_START - 4),
      fps,
      config: {damping: 13, stiffness: 220, mass: 0.75},
    });
    heroScale = interpolate(healPunch, [0, 1], [1.12, 1.15]);
    heroY = interpolate(healPunch, [0, 1], [-26, -20]);
    heroRotate = interpolate(healPunch, [0, 1], [-1.4, 0]);
  } else if (frame >= F_DOMAIN_START) {
    heroScale = interpolate(payoffProgress, [0, 1], [1.15, 0.72]);
    heroY = interpolate(payoffProgress, [0, 1], [-20, -98]);
  }

  // Directional whip-pan motion blur on incoming twin EDITOR vs LIVE IG split
  const splitWhipBlur = Math.max(0, 1 - splitProgress) * 12;
  const splitWhipSkew = interpolate(splitProgress, [0, 1], [7, 0]);
  const splitWhipX = interpolate(splitProgress, [0, 1], [520, 0]);

  // Subtle tactile recoil on LIVE IG right phone as caption hits SHOP NOW (~f332..342)
  const splitImpactStart = F_SWALLOW - 8;
  const splitImpactSpring = spring({
    frame: Math.max(0, frame - splitImpactStart),
    fps,
    config: {damping: 10, stiffness: 300, mass: 0.65},
  });
  const splitImpactDecay = Math.exp(-Math.max(0, frame - splitImpactStart) * 0.16);
  const livePhoneRecoilY =
    frame >= splitImpactStart && frame < F_PULLBACK
      ? -Math.sin(splitImpactSpring * Math.PI * 2) * 11 * splitImpactDecay
      : 0;

  // Domain typing: completes at f = F_DOMAIN_START + 36 (573), holding 100% complete for 55 frames (573..628 >= 35f!)
  const typedChars = Math.min(
    DOMAIN.length,
    Math.max(0, Math.floor(interpolate(frame, [F_DOMAIN_START + 4, F_DOMAIN_START + 36], [0, DOMAIN.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })))
  );
  const typedDomain = DOMAIN.slice(0, typedChars);
  const caretOn = frame >= F_DOMAIN_START + 4 && (typedChars < DOMAIN.length || Math.floor(frame / 14) % 2 === 0);

  const isSplitScene = frame >= F_EDITOR - 10 && frame < F_PULLBACK && loupeActive < 0.98;
  const isPostLoupe = frame >= F_PULLBACK;
  const showHeroPhone =
    ((frame >= F_BEAT_1B && frame < F_EDITOR - 6) || isPostLoupe) && loupeActive < 0.96;
  const heroPhoneOpacity = isPostLoupe
    ? 1 - loupeActive
    : interpolate(beat1BIn, [0, 0.45], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) *
      (frame >= F_WHIP_START
        ? interpolate(whipOut, [0.45, 0.95], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1);

  // Macro loupe internal button/caption physics (zoomed into actual sneaker ad bottom)
  const loupeBtnOpacity = interpolate(swallowSpring, [0.25, 0.95], [1, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const loupeBtnRecoil = Math.sin(swallowSpring * Math.PI * 2.5) * 10 * (1 - swallowSpring * 0.5);
  const loupeCaptionH = interpolate(swallowSpring, [0, 1], [34, 344]);

  const showBeat1BBadges = frame >= F_BEAT_1B && frame < F_BEAT_1C + 12;
  const beat1BBadgesOpacity =
    interpolate(beat1BIn, [0, 0.5], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    (frame >= F_BEAT_1C
      ? interpolate(beat1CIn, [0, 0.55], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1);

  return (
    <ReelFontLoader>
      <StudioGridCanvas
        styleId="blueprint"
        blueprintFigLabel="FIG. 02"
        blueprintRevLabel="9:16 AD"
        subtleGridDrift
      >
        <ChapterPillBar steps={CHAPTERS} activeIndex={activeChapter} styleId="blueprint" />

        {/* Unclipped Center Stage (y = 510..1510, never slices rounded phone bezels!) */}
        <div
          style={{
            position: 'absolute',
            left: 84,
            top: 510,
            width: 912,
            height: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* ACT 1A (f0..68): Tight Bold Macro Hero Card ($200 spend -> 0 TAPS slam, scale 1.18, tilted -1.8deg) */}
          {beat1AVisible && (
            <div
              style={{
                position: 'absolute',
                width: 720,
                padding: '44px 48px',
                borderRadius: 36,
                backgroundColor: PHONE_BG,
                border: `4.5px solid ${frame >= F_NOBODY ? CORAL : SKY}`,
                boxShadow: '0 30px 72px rgba(2, 8, 23, 0.72)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 28,
                opacity: beat1AOpacity,
                transform: `scale(${beat1AScale.toFixed(3)}) rotate(${beat1ARotate.toFixed(2)}deg)`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <SneakerVector size={112} />
                <div
                  style={{
                    padding: '8px 22px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(8, 30, 63, 0.9)',
                    border: `2.5px solid ${SKY}`,
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: 26,
                    fontWeight: 800,
                    letterSpacing: '0.07em',
                    color: SKY_SOFT,
                  }}
                >
                  DROP 04 · AD SPEND
                </div>
              </div>

              <div
                style={{
                  fontFamily: 'Geist Mono, monospace',
                  fontSize: 132,
                  fontWeight: 900,
                  lineHeight: 0.96,
                  color: PAPER,
                  letterSpacing: '-0.03em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                ${spendVal}
              </div>

              <div
                style={{
                  height: 92,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {frame >= F_NOBODY ? (
                  <div
                    style={{
                      padding: '14px 42px',
                      borderRadius: 22,
                      backgroundColor: CORAL_DARK,
                      border: `4px solid ${PAPER}`,
                      fontFamily: 'Geist Mono, monospace',
                      fontSize: 54,
                      fontWeight: 900,
                      color: PAPER,
                      letterSpacing: '0.03em',
                      boxShadow: '0 14px 34px rgba(194, 65, 12, 0.55)',
                      transform: `scale(${interpolate(zeroTapSlam, [0, 1], [1.34, 1]).toFixed(3)})`,
                    }}
                  >
                    0 TAPS
                  </div>
                ) : (
                  <div
                    style={{
                      fontFamily: 'Geist Mono, monospace',
                      fontSize: 28,
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      color: SKY_SOFT,
                      opacity: 0.78,
                    }}
                  >
                    BOOSTED REEL · LIVE
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACT 1B/1C (f68..F_EDITOR-6) + ACT 3B/3C/4 (F_PULLBACK..TOTAL): Single Hero Sneaker Phone */}
          {showHeroPhone && (
            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: heroPhoneOpacity,
              }}
            >
              {/* Beat 1B Stat Badges Row: Guaranteed 49px..79px vertical gap above top border of phone card, zero unmount shift */}
              {showBeat1BBadges && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    marginBottom: 32,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    zIndex: 5,
                    whiteSpace: 'nowrap',
                    opacity: beat1BBadgesOpacity,
                    transform: `translateY(${frame >= F_BEAT_1C ? interpolate(beat1CIn, [0, 1], [0, -28]) : 0}px)`,
                  }}
                >
                  <div
                    style={{
                      padding: '12px 28px',
                      borderRadius: 20,
                      backgroundColor: PHONE_BG,
                      border: `3.5px solid ${SKY}`,
                      fontFamily: 'Geist Mono, monospace',
                      fontSize: 40,
                      fontWeight: 900,
                      color: PAPER,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {frame < 90 ? `$${spendVal}` : `${viewsVal.toLocaleString()} VIEWS`}
                  </div>
                  <div
                    style={{
                      padding: '12px 28px',
                      borderRadius: 20,
                      backgroundColor: CORAL_DARK,
                      border: `3.5px solid ${PAPER}`,
                      fontFamily: 'Geist Mono, monospace',
                      fontSize: 40,
                      fontWeight: 900,
                      color: PAPER,
                    }}
                  >
                    0 TAPS
                  </div>
                </div>
              )}

              {/* Single Continuous Hero Sneaker Phone */}
              <div
                style={{
                  transformOrigin: 'center center',
                  transform: `translate(${heroX.toFixed(1)}px, ${heroY.toFixed(1)}px) scale(${heroScale.toFixed(3)}) rotate(${heroRotate.toFixed(2)}deg) skewX(${heroSkewX.toFixed(2)}deg)`,
                  filter: heroBlur > 0.4 ? `blur(${heroBlur.toFixed(1)}px)` : undefined,
                }}
              >
                <HeroAdPhone
                  label={
                    isPostLoupe
                      ? undefined
                      : frame < 90
                        ? 'SNEAKER AD'
                        : 'LIVE AD'
                  }
                  badgeText={
                    isPostLoupe
                      ? fixProgress > 0.55
                        ? 'CLEAR'
                        : 'SWALLOWED'
                      : undefined
                  }
                  badgeColor={fixProgress > 0.55 ? COBALT : CORAL_DARK}
                  captionProgress={isPostLoupe ? 1 : 0}
                  fixProgress={isPostLoupe ? fixProgress : 0}
                  clearPulse={isPostLoupe && frame >= F_CLEAR_LOCK ? clearLockPulse : 0}
                  buriedPulse={isPostLoupe ? buriedCtaPulse : 0}
                  borderColor={
                    isPostLoupe ? (fixProgress > 0.55 ? SKY : CORAL) : SKY
                  }
                />
              </div>

              {/* Act 1D / 2A Slam Stamp: "WHAT BROKE?" triggered earlier to break Act 1 hold */}
              {frame >= F_BROKE_FOCAL && frame < F_EDITOR - 6 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 130,
                    zIndex: 10,
                    transform: `translateX(${heroX.toFixed(1)}px)`,
                    filter: heroBlur > 0.4 ? `blur(${heroBlur.toFixed(1)}px)` : undefined,
                  }}
                >
                  <TactileStampBadge
                    text="WHAT BROKE?"
                    variant="danger"
                    angleDeg={-4}
                    slamFrame={F_BROKE_FOCAL + 4}
                    styleId="blueprint"
                  />
                </div>
              )}

              {/* Act 3B Wasted Spend Callout ($200 -> 0 TAPS) cleanly above phone frame before healing */}
              {isPostLoupe && frame < F_HEAL_START && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    marginBottom: 24,
                    padding: '12px 34px',
                    borderRadius: 18,
                    backgroundColor: CORAL_DARK,
                    border: `3px solid ${PAPER}`,
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: 34,
                    fontWeight: 900,
                    color: PAPER,
                    whiteSpace: 'nowrap',
                    zIndex: 5,
                    transform: `translateY(${Math.min(0, heroY - (heroScale - 1) * 380 - Math.abs(heroRotate) * 4.5).toFixed(1)}px)`,
                  }}
                >
                  $200 · 0 TAPS
                </div>
              )}

              {/* Act 4 Clean Closing Blueprint Hero: safezonecrop.com (MEDIUM_SELL payoff) */}
              {frame >= F_DOMAIN_START && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 28,
                    width: 820,
                    padding: '28px 40px',
                    borderRadius: 28,
                    backgroundColor: PHONE_BG,
                    border: `4px solid ${SKY}`,
                    boxShadow: '0 22px 54px rgba(2, 8, 23, 0.65)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                    opacity: payoffProgress,
                    transform: `translateY(${interpolate(payoffProgress, [0, 1], [48, 0])}px)`,
                  }}
                >
                  <ReelVectorIcon kind="crop" size={40} color={SKY} strokeWidth={2.6} />
                  <div
                    style={{
                      fontFamily: 'Geist Mono, monospace',
                      fontSize: 52,
                      fontWeight: 900,
                      color: PAPER,
                      letterSpacing: '-0.01em',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <span>{typedDomain}</span>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 6,
                        height: 48,
                        marginLeft: 6,
                        borderRadius: 3,
                        backgroundColor: SKY,
                        opacity: caretOn ? 1 : 0,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACT 2B & 2C (F_EDITOR-10..F_SWALLOW): Twin 9:16 Split — EDITOR vs LIVE IG (whip-pan entry) */}
          {isSplitScene && (
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 36,
                opacity: (1 - loupeActive) * interpolate(splitProgress, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'}),
                transform: `translateX(${splitWhipX.toFixed(1)}px) skewX(${splitWhipSkew.toFixed(2)}deg) scale(${interpolate(loupeActive, [0, 1], [1, 1.18]).toFixed(3)})`,
                filter: splitWhipBlur > 0.4 ? `blur(${splitWhipBlur.toFixed(1)}px)` : undefined,
              }}
            >
              {/* Left Phone: EDITOR (Spotless) */}
              <div
                style={{
                  transform: `scale(${interpolate(liveFocus, [0, 1], [1.02, 0.9]).toFixed(3)})`,
                  opacity: interpolate(liveFocus, [0, 1], [1, 0.45]),
                  filter: liveFocus > 0.25 ? `blur(${(liveFocus * 3.5).toFixed(1)}px)` : undefined,
                }}
              >
                <HeroAdPhone
                  label="EDITOR"
                  width={420}
                  height={760}
                  captionProgress={0}
                  fixProgress={0}
                  borderColor={SKY}
                />
              </div>

              {/* Right Phone: LIVE IG (Caption Box Rising + Tactile Recoil) */}
              <div
                style={{
                  transform: `translateY(${livePhoneRecoilY.toFixed(1)}px) scale(${interpolate(liveFocus, [0, 1], [0.9, 1.04]).toFixed(3)})`,
                  opacity: interpolate(liveFocus, [0, 1], [0.55, 1]),
                }}
              >
                <HeroAdPhone
                  label="LIVE IG"
                  width={420}
                  height={760}
                  captionProgress={interpolate(frame, [F_LIVE_IG + 8, F_SWALLOW + 6], [0, 0.85], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                  fixProgress={0}
                  borderColor={liveFocus > 0.35 ? CORAL : SKY}
                />
              </div>
            </div>
          )}

          {/* ACT 3A (F_SWALLOW..F_PULLBACK): Macro Loupe Zoom into ACTUAL Sneaker Ad SHOP NOW Button with Spring Card Recoil */}
          {loupeActive > 0.02 && (
            <div
              style={{
                position: 'absolute',
                width: 840,
                height: 780,
                borderRadius: 38,
                border: `4.5px solid ${CORAL}`,
                backgroundColor: PHONE_BG,
                overflow: 'hidden',
                boxShadow: '0 30px 80px rgba(2, 8, 23, 0.78)',
                opacity: loupeActive,
                transform: `translateY(${loupeCardRecoilY.toFixed(1)}px) scale(${(interpolate(loupeActive, [0, 1], [0.84, 1]) * loupeCardRecoilScale).toFixed(3)}) rotate(${loupeCardRecoilRot.toFixed(2)}deg)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Actual Sneaker Ad Bottom Context (1.65x scale — sole + DROP 04 peeking at top) */}
              <div
                style={{
                  marginTop: -62,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  opacity: 0.9,
                }}
              >
                <SneakerVector size={380} />
                <div
                  style={{
                    fontFamily: 'Geist, sans-serif',
                    fontSize: 58,
                    fontWeight: 900,
                    color: PAPER,
                    letterSpacing: '-0.02em',
                  }}
                >
                  DROP 04
                </div>
              </div>

              {/* Enlarged Actual SHOP NOW Button Physically Swallowed On-Camera */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 126 + loupeBtnRecoil,
                  width: 680,
                  height: 132,
                  borderRadius: 28,
                  backgroundColor: COBALT,
                  border: `4px solid ${SKY_SOFT}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 20,
                  opacity: loupeBtnOpacity,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Geist, sans-serif',
                    fontSize: 52,
                    fontWeight: 900,
                    color: PAPER,
                    letterSpacing: '0.02em',
                  }}
                >
                  SHOP NOW
                </span>
                <ReelVectorIcon kind="arrow-right" size={44} color={PAPER} strokeWidth={3} />
              </div>

              {/* Coral-Hatched IG Caption Sliding Up Over SHOP NOW */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: loupeCaptionH,
                  backgroundImage: HATCH_BG,
                  borderTop: `5px solid ${PAPER}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  padding: '0 56px',
                  gap: 22,
                }}
              >
                <div
                  style={{
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: 42,
                    fontWeight: 900,
                    color: PAPER,
                    textShadow: '0 2px 10px rgba(0,0,0,0.45)',
                  }}
                >
                  IG CAPTION
                </div>
                <div style={{width: '86%', height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.92)'}} />
                <div style={{width: '58%', height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.64)'}} />
              </div>
            </div>
          )}
        </div>

        <EditorialCaptions
          clips={manifest.clips}
          styleId="blueprint"
          maxWordsPerPhrase={3}
          hasChapterPill
        />
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
        />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

// High-contrast dark blueprint navy (#081E3F) cover strictly inside 1:1 & 3:4 IG grid crops
export const RFV502BlueprintCover: React.FC = () => (
  <ReelFontLoader>
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: BG_NAVY,
        backgroundImage:
          'linear-gradient(rgba(147,197,253,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(147,197,253,0.12) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Strictly inside 1:1 (1080x1080, y=420..1500) Instagram profile grid crop */}
      <div
        style={{
          width: 920,
          height: 980,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
        }}
      >
        <div
          style={{
            padding: '10px 28px',
            borderRadius: 999,
            border: `2.5px solid ${SKY}`,
            backgroundColor: PHONE_BG,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: SKY_SOFT,
          }}
        >
          $200 AD AUTOPSY
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            lineHeight: 1.02,
            letterSpacing: '-0.03em',
          }}
        >
          <span
            style={{
              fontFamily: 'Geist, sans-serif',
              fontSize: 96,
              fontWeight: 900,
              color: PAPER,
            }}
          >
            10,000 VIEWS.
          </span>
          <span
            style={{
              fontFamily: 'Geist, sans-serif',
              fontSize: 104,
              fontWeight: 900,
              color: SKY,
            }}
          >
            0 TAPS.
          </span>
        </div>

        {/* Visual Hero: Sneaker Ad with Coral Caption Swallowing SHOP NOW */}
        <div
          style={{
            width: 780,
            height: 410,
            borderRadius: 36,
            backgroundColor: PHONE_BG,
            border: `4px solid ${SKY}`,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 34,
            boxShadow: '0 24px 64px rgba(2, 8, 23, 0.65)',
          }}
        >
          <SneakerVector size={230} />
          <div
            style={{
              position: 'absolute',
              bottom: 118,
              width: 540,
              height: 88,
              borderRadius: 22,
              backgroundColor: COBALT,
              border: `3.5px solid ${SKY_SOFT}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: 0.36,
            }}
          >
            <span
              style={{
                fontFamily: 'Geist, sans-serif',
                fontSize: 38,
                fontWeight: 900,
                color: PAPER,
              }}
            >
              SHOP NOW
            </span>
            <ReelVectorIcon kind="arrow-right" size={32} color={PAPER} strokeWidth={3} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 164,
              backgroundImage: HATCH_BG,
              borderTop: `4.5px solid ${PAPER}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Geist Mono, monospace',
              fontSize: 40,
              fontWeight: 900,
              color: PAPER,
              textShadow: '0 2px 10px rgba(0,0,0,0.45)',
            }}
          >
            IG CAPTION
          </div>
        </div>

        <div
          style={{
            fontFamily: 'Geist Mono, monospace',
            fontSize: 38,
            fontWeight: 800,
            color: SKY,
            letterSpacing: '0.02em',
          }}
        >
          {DOMAIN}
        </div>
      </div>
    </div>
  </ReelFontLoader>
);

export const RFV502_TOTAL_FRAMES = TOTAL;
export default RFV502Blueprint;
