import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ChapterPillBar,
  CurvedVectorCursor,
  EditorialCaptions,
  GridCoverFrame,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
  TactileStampBadge,
} from '../../shared';
import manifest from './v5-03-bouncy-profilegrid-audio-manifest.json';

const STYLE_ID = 'bouncy' as const;
const TOTAL = manifest.totalFrames; // 649
const INK = '#18181B';
const PAPER = '#FAF5EC';
const CARD = '#FFFFFF';
const CREAM = '#F3EAE0';
const ACCENT = '#EA580C';
const DANGER = '#DC2626';
const MUTED = '#52525B';

const wordFrame = (clipIdx: number, prefix: string, fallback: number): number => {
  const words = manifest.clips[clipIdx]?.words ?? [];
  const lower = prefix.toLowerCase();
  const hit = words.find((w) => w.word.toLowerCase().startsWith(lower));
  return hit ? hit.startFrame : fallback;
};

// Manifest-anchored word triggers & continuous 4-Act beats (every beat <= 69f / 2.3s)
const W = {
  stole: wordFrame(0, 'stole', 23),
  full: wordFrame(1, 'Full', 82),
  until: wordFrame(2, 'until', 150),
  taps: wordFrame(2, 'taps', 185),
  profile: wordFrame(2, 'profile', 199),
  grid: wordFrame(3, 'grid', 234),
  crops: wordFrame(3, 'crops', 246),
  square: wordFrame(3, 'square', 263),
  slices: wordFrame(3, 'slices', 287),
  six: wordFrame(4, 'six', 344),
  typos: wordFrame(4, 'typos', 387),
  smart: wordFrame(5, 'smart', 439),
  hug: wordFrame(5, 'hug', 467),
  preview: wordFrame(6, 'Preview', 512),
  safe: wordFrame(6, 'Safe', 555),
};

const ACT = {
  tap: W.until, // 150
  guillotine: manifest.clips[3].startFrame, // 219
  morphStart: 310, // continuous 1:1 square -> Tile #1 zoom-out morph (f310..340)
  gridZoomOut: manifest.clips[4].startFrame, // 338
  endReveal: 530, // immediate zoom-whip after 6/6 SAFE lift (MEDIUM_SELL: final sentence only)
  endStamp: W.safe + 47, // 602
};

const CHAPTER_STEPS = [
  { num: '01', label: 'COVER' },
  { num: '02', label: 'CROP' },
  { num: '03', label: 'CENTER' },
  { num: '04', label: 'SAFE' },
];

// Diagonal wave cascade offsets (3-4f stagger across 3x2 grid: (0,0)->(0,1)->(1,0)->(0,2)->(1,1)->(1,2))
const WAVE_DELAY = [0, 4, 11, 7, 14, 18];

// D4: Tile #1 (Hero) & Tile #2 bold readable text; 4 background tiles simplified to chunky clean skeleton headline bars
const GRID_TILES = [
  { top: 'HOW TO SCALE', bot: 'FULL GUIDE', isHero: true, hasText: true, topBarW: 78, botBarW: 60 },
  { top: '5 HOOK RULES', bot: 'WATCH NOW', isHero: false, hasText: true, topBarW: 76, botBarW: 58 },
  { top: '', bot: '', isHero: false, hasText: false, topBarW: 78, botBarW: 56 },
  { top: '', bot: '', isHero: false, hasText: false, topBarW: 72, botBarW: 62 },
  { top: '', bot: '', isHero: false, hasText: false, topBarW: 80, botBarW: 54 },
  { top: '', bot: '', isHero: false, hasText: false, topBarW: 74, botBarW: 60 },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const spr = (frame: number, fps: number, start: number, damping = 13, stiffness = 190, mass = 0.85) =>
  frame < start ? 0 : spring({ frame: frame - start, fps, config: { damping, stiffness, mass } });

const zoomWhip = (frame: number, fps: number, triggerFrame: number, direction: 'in' | 'out') => {
  const p = spr(frame, fps, triggerFrame, 14, 215, 0.68);
  const c = clamp01(p);
  const pulse = 4 * c * (1 - c);
  if (direction === 'out') {
    return {
      x: -p * 420,
      scale: 1 + p * 0.62,
      scaleX: 1 + pulse * 0.08,
      blur: Math.min(10, pulse * 10.5),
      opacity: interpolate(c, [0.18, 0.72], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    };
  }
  return {
    x: (1 - p) * 380,
    scale: interpolate(p, [0, 1], [0.64, 1]),
    scaleX: 1 + pulse * 0.08,
    blur: Math.min(9, pulse * 9.5),
    opacity: interpolate(c, [0, 0.32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  };
};

const FigmaHandles: React.FC<{ color?: string }> = ({ color = ACCENT }) => (
  <>
    {(
      [
        { top: -9, left: -9 },
        { top: -9, right: -9 },
        { bottom: -9, left: -9 },
        { bottom: -9, right: -9 },
      ] as React.CSSProperties[]
    ).map((p, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          width: 18,
          height: 18,
          background: CARD,
          border: `4px solid ${color}`,
          borderRadius: 4,
          ...p,
        }}
      />
    ))}
  </>
);

// ACT 1 & ACT 2 (0..344): Continuous Single Hero Cover ("HOW TO SCALE" / "FULL GUIDE")
// Bold 1.5-2.2s camera beats -> Profile tap -> 1:1 guillotine -> Physically sheared/dropping strips -> Continuous morph into Grid Tile #1
const Acts1And2HeroCover: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const introP = spr(frame, fps, 0, 12, 180);
  const teaseP = spr(frame, fps, W.stole, 11, 210);
  const retractP = spr(frame, fps, W.full, 13, 175);
  const stampBeatP = spr(frame, fps, W.full + 16, 12, 190);
  const tapModeP = spr(frame, fps, ACT.tap, 14, 180);
  const tapClickP = spr(frame, fps, W.taps, 10, 240);
  const guilModeP = spr(frame, fps, ACT.guillotine, 13, 190);
  const cropLockP = spr(frame, fps, W.crops, 11, 215);
  const crackP = spr(frame, fps, W.square, 11, 225);
  const sliceP = spr(frame, fps, W.slices - 8, 12, 180);
  const morphOutP = spr(frame, fps, ACT.morphStart, 15, 135, 1.0);

  const tapWhipOut = spr(frame, fps, ACT.tap - 5, 16, 260, 0.62);
  const tapWhipIn = spr(frame, fps, ACT.tap, 15, 225, 0.66);
  const tapWhipX = frame < ACT.tap ? -tapWhipOut * 960 : (1 - tapWhipIn) * 960;
  const tapWhipC = frame < ACT.tap ? clamp01(tapWhipOut) : clamp01(tapWhipIn);
  const tapWhipPulse = 4 * tapWhipC * (1 - tapWhipC);
  const tapWhipBlur = Math.min(8.5, tapWhipPulse * 9.0);
  const tapWhipScaleX = 1 + tapWhipPulse * 0.085;

  // D5 & D6: Bold camera scale, off-center pan & tilt shifts (breaks centered phone hold)
  // f0..23: 0.94x -> f23..85 (f30..90): 1.38x (-3.0deg, off-center cover edge focus) -> f85..145: 0.96x (+2.0deg) -> whip-pan @ f150 -> 0.86x -> f219..275: 1.28x (-1.5deg) -> recoil 1.14x
  let scale = 0.86 + introP * 0.08;
  scale += teaseP * 0.44; // deeper 1.38x macro punch-in on top/bottom cover edges
  scale -= retractP * 0.42; // pull-back full magazine hero to 0.96x on "like a magazine"
  scale += Math.sin(clamp01(stampBeatP) * Math.PI) * 0.04; // subtle celebratory pulse on SPOTLESS stamp
  scale -= tapModeP * 0.1; // pull-back to 0.86x for PROFILE GRID toggle beat
  scale += guilModeP * 0.42; // assertive 1.28x crop-blade zoom at f219..275
  scale += Math.sin(clamp01(cropLockP) * Math.PI) * 0.05; // blade lock punch
  scale -= sliceP * 0.14; // gravity recoil to 1.14x as sliced ends detach

  let tiltDeg = 0;
  tiltDeg += teaseP * -3.0; // -3.0deg dramatic macro punch-in
  tiltDeg += retractP * 5.0; // swings to +2.0deg full magazine hero
  tiltDeg -= tapModeP * 2.0; // straightens to 0deg after whip-pan into profile tap
  tiltDeg += Math.sin(clamp01(tapClickP) * Math.PI) * -1.2; // tactile tap nudge
  tiltDeg += guilModeP * -1.5; // -1.5deg crop-blade zoom angle
  tiltDeg += cropLockP * 1.5; // locks straight at 0deg when 1:1 blade clamps
  tiltDeg += Math.sin(clamp01(sliceP) * Math.PI) * 1.4; // physical recoil jolt on slice

  // Off-center silhouette shift during f30..90 cover-edge punch-in, then crisp whip-pan into f150 toggle beat
  const edgeFocusPanX = teaseP * (1 - retractP) * -38;
  const edgeFocusPanY = teaseP * (1 - retractP) * 62;
  const baseX = edgeFocusPanX + tapWhipX;
  const baseY = edgeFocusPanY + tapModeP * (1 - guilModeP) * -76;

  // D5: Continuous scale-out morph directly into Tile #1 (top-left of 3x2 grid) across f310..340
  const finalScale = interpolate(morphOutP, [0, 1], [scale, 0.61]);
  const finalTilt = interpolate(morphOutP, [0, 1], [tiltDeg, 0]);
  const morphX = interpolate(morphOutP, [0, 1], [baseX, -273]);
  const morphY = interpolate(morphOutP, [0, 1], [baseY, -129]);
  const morphOpacity = interpolate(morphOutP, [0.58, 0.96], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Tease crop-danger tint (f23..82) vs guillotine blade lock (f246+)
  const teaseTint = clamp01(teaseP) * (1 - clamp01(retractP));
  const bladeActive = clamp01(cropLockP);

  // D7: Physical shearing, tilting (±6.5deg+), and gravity dropping of top & bottom cover strips (f263..312)
  const dropT = Math.max(0, (frame - (W.slices - 8)) / 25);
  const gravity = dropT * dropT;
  const topStripX = -crackP * 14 - sliceP * 42 - gravity * 24;
  const topStripY = -crackP * 24 - sliceP * 18 + gravity * 110;
  const topStripRot = -crackP * 2.5 - sliceP * 4.5 - dropT * 2.0; // -6.5deg+ tilt
  const botStripX = crackP * 12 + sliceP * 34 + gravity * 18;
  const botStripY = crackP * 24 + sliceP * 32 + gravity * 185;
  const botStripRot = crackP * 2.5 + sliceP * 4.5 + dropT * 2.0; // +6.5deg+ tilt
  const stripOpacity = interpolate(dropT, [0.45, 1.25], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const centerRecoilY = Math.sin(clamp01(sliceP) * Math.PI) * -10;

  const showHandles = retractP > 0.15 && cropLockP < 0.2;
  const showSquareFrame = cropLockP > 0.05;
  const detached = crackP > 0.04;
  const tapBarY = interpolate(tapModeP * (1 - guilModeP), [0, 1], [180, 0]);
  const tapBarOpacity = clamp01(tapModeP) * (1 - clamp01(guilModeP * 1.4));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: morphOpacity,
        filter: tapWhipBlur > 0.15 ? `blur(${tapWhipBlur.toFixed(2)}px)` : undefined,
      }}
    >
      {/* Persistent 9:16 Hero Reel Cover Phone (410x720 -> 3 physical pieces so top/bottom strips detach & fall freely) */}
      <div
        style={{
          width: 410,
          height: 720,
          position: 'relative',
          overflow: 'visible',
          transform: `translate3d(${morphX}px, ${morphY}px, 0) scale(${finalScale}) scaleX(${tapWhipScaleX}) rotate(${finalTilt}deg)`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* TOP SLICED COVER STRIP — physically detaches, tilts -6.5deg, and drops away with gravity */}
        {stripOpacity > 0.01 && (
          <div
            style={{
              height: 164,
              borderRadius: detached ? '38px 38px 16px 16px' : '38px 38px 0 0',
              borderTop: `5px solid ${INK}`,
              borderLeft: `5px solid ${INK}`,
              borderRight: `5px solid ${INK}`,
              borderBottom: detached || bladeActive > 0.1 ? `4px dashed ${DANGER}` : 'none',
              background: CARD,
              padding: '22px 24px 14px',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: detached ? '0 14px 20px rgba(24,24,27,0.16)' : '0 18px 0 rgba(24,24,27,0.06)',
              transform: `translate3d(${topStripX}px, ${topStripY}px, 0) rotate(${topStripRot}deg)`,
              transformOrigin: 'center bottom',
              opacity: stripOpacity,
              zIndex: detached ? 1 : 2,
            }}
          >
            <div
              style={{
                width: '100%',
                position: 'relative',
                border: `3.5px ${detached ? 'dashed' : 'solid'} ${detached || teaseTint > 0.2 ? DANGER : ACCENT}`,
                borderRadius: 16,
                padding: '16px 14px',
                background: teaseTint > 0.2 ? 'rgba(220,38,38,0.10)' : PAPER,
                textAlign: 'center',
              }}
            >
              {showHandles && <FigmaHandles />}
              <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.04, letterSpacing: '-0.02em' }}>
                HOW TO SCALE
              </div>
            </div>
            {(teaseTint > 0.15 || bladeActive > 0.15) && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 6,
                  right: 18,
                  padding: '3px 10px',
                  borderRadius: 8,
                  background: detached ? DANGER : ACCENT,
                  color: CARD,
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: '0.04em',
                  opacity: Math.max(teaseTint, bladeActive),
                }}
              >
                {detached ? 'SLICED OFF' : 'CUT OFF'}
              </div>
            )}
          </div>
        )}

        {/* CENTER 1:1 SQUARE BODY — survives the slice cleanly and morphs into Tile #1 */}
        <div
          style={{
            flex: 1,
            background: CARD,
            borderLeft: `5px solid ${detached ? ACCENT : INK}`,
            borderRight: `5px solid ${detached ? ACCENT : INK}`,
            borderTop: detached ? `5px solid ${ACCENT}` : bladeActive > 0.1 ? `4px dashed ${ACCENT}` : 'none',
            borderBottom: detached ? `5px solid ${ACCENT}` : bladeActive > 0.1 ? `4px dashed ${ACCENT}` : 'none',
            borderRadius: detached ? 28 : 0,
            padding: '16px 24px',
            position: 'relative',
            display: 'flex',
            boxShadow: detached ? '0 18px 0 rgba(24,24,27,0.12)' : undefined,
            transform: `translateY(${centerRecoilY}px)`,
            zIndex: 4,
          }}
        >
          <div
            style={{
              flex: 1,
              borderRadius: 22,
              background: showSquareFrame ? PAPER : CREAM,
              border: `${showSquareFrame ? 5.5 : 3}px solid ${showSquareFrame ? ACCENT : INK}`,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            {showSquareFrame && <FigmaHandles color={ACCENT} />}
            <div
              style={{
                width: 104,
                height: 104,
                borderRadius: 26,
                background: ACCENT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${1 + Math.sin(clamp01(cropLockP) * Math.PI) * 0.14})`,
              }}
            >
              <ReelVectorIcon kind={showSquareFrame ? 'crop' : 'spark'} size={52} color={CARD} strokeWidth={2.6} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: showSquareFrame ? ACCENT : INK, letterSpacing: '-0.01em' }}>
              {showSquareFrame ? '1:1 SQUARE' : '9:16 COVER'}
            </div>
            {crackP > 0.25 && (
              <div style={{ fontSize: 26, fontWeight: 900, color: DANGER, letterSpacing: '0.02em' }}>
                ENDS SLICED
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SLICED COVER STRIP — physically detaches, tilts +6.5deg, and drops away with gravity */}
        {stripOpacity > 0.01 && (
          <div
            style={{
              height: 164,
              borderRadius: detached ? '16px 16px 38px 38px' : '0 0 38px 38px',
              borderBottom: `5px solid ${INK}`,
              borderLeft: `5px solid ${INK}`,
              borderRight: `5px solid ${INK}`,
              borderTop: detached || bladeActive > 0.1 ? `4px dashed ${DANGER}` : 'none',
              background: CARD,
              padding: '14px 24px 22px',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 18px 0 rgba(24,24,27,0.12)',
              transform: `translate3d(${botStripX}px, ${botStripY}px, 0) rotate(${botStripRot}deg)`,
              transformOrigin: 'center top',
              opacity: stripOpacity,
              zIndex: detached ? 1 : 2,
            }}
          >
            <div
              style={{
                width: '100%',
                background: detached || teaseTint > 0.2 ? DANGER : INK,
                borderRadius: 16,
                padding: '16px 14px',
                textAlign: 'center',
                fontSize: 36,
                fontWeight: 900,
                color: CARD,
                letterSpacing: '-0.01em',
              }}
            >
              FULL GUIDE
            </div>
            {(teaseTint > 0.15 || bladeActive > 0.15) && (
              <div
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 18,
                  padding: '3px 10px',
                  borderRadius: 8,
                  background: detached ? DANGER : ACCENT,
                  color: CARD,
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: '0.04em',
                  opacity: Math.max(teaseTint, bladeActive),
                }}
              >
                {detached ? 'SLICED OFF' : 'CUT OFF'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Magazine celebratory stamp on Beat 1C */}
      {frame >= W.full + 16 && frame < ACT.tap + 6 && (
        <div
          style={{
            position: 'absolute',
            right: 64,
            bottom: 112,
            opacity: 1 - clamp01(tapModeP * 2),
          }}
        >
          <TactileStampBadge text="SPOTLESS" angleDeg={-5} variant="accent" slamFrame={W.full + 16} styleId={STYLE_ID} />
        </div>
      )}

      {/* Floating Profile Tap Bar on Beat 2A (slides up at bottom of center stage, never near upper third) */}
      {tapBarOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            width: 740,
            borderRadius: 28,
            border: `4px solid ${INK}`,
            background: CARD,
            padding: 16,
            boxShadow: '0 14px 0 rgba(24,24,27,0.12)',
            display: 'flex',
            gap: 16,
            transform: `translate3d(${frame >= ACT.tap ? tapWhipX : 0}px, ${tapBarY}px, 0) scaleX(${tapWhipScaleX})`,
            opacity: tapBarOpacity,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 78,
              borderRadius: 18,
              background: CREAM,
              border: `3px solid ${INK}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              opacity: 0.65,
            }}
          >
            <ReelVectorIcon kind="reels" size={34} color={INK} />
            <span style={{ fontSize: 28, fontWeight: 800, color: INK }}>REELS</span>
          </div>
          <div
            style={{
              flex: 1,
              height: 78,
              borderRadius: 18,
              background: tapClickP > 0.15 ? ACCENT : PAPER,
              border: `3.5px solid ${INK}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              transform: `scale(${1 - Math.sin(clamp01(tapClickP) * Math.PI) * 0.08})`,
            }}
          >
            <ReelVectorIcon kind="layers" size={34} color={tapClickP > 0.15 ? CARD : INK} />
            <span style={{ fontSize: 28, fontWeight: 900, color: tapClickP > 0.15 ? CARD : INK }}>PROFILE GRID</span>
          </div>
        </div>
      )}

      {/* D4: Curved Vector Cursor offset to right edge of PROFILE GRID so tip never covers text */}
      {frame >= ACT.tap && frame < ACT.guillotine && (
        <CurvedVectorCursor
          fromX={220}
          fromY={760}
          toX={784}
          toY={916}
          moveStartFrame={ACT.tap + 10}
          moveDurationFrames={22}
          clickFrame={W.taps}
          accentColor={ACCENT}
          hideAfterFrame={ACT.guillotine - 4}
        />
      )}
    </div>
  );
};

// ACT 3 (310..554): Persistent Framed Profile Grid Viewport
// Continuous zoom-out morph from Hero Tile #1 (f310..340) -> Zooms into Tile #1 ("TYPO!") -> Pulls back -> Diagonal Wave Cascade Healing (0/6 -> 6/6 SAFE) -> Celebratory 1.06x lift -> Zoom-whip @ f530
const Act3ProfileGridWorld: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whipOut = zoomWhip(frame, fps, ACT.endReveal, 'out');
  const gridInP = spr(frame, fps, ACT.morphStart + 4, 15, 130, 1.0);
  const typoZoomP = spr(frame, fps, W.typos, 13, 170);
  const pullBackP = spr(frame, fps, W.smart, 14, 175);

  // D5 & D6: Smooth continuous camera pull-back during f450..500 tile healing cascade + celebratory 1.06x lift as 0/6 -> 6/6 SAFE locks in
  const healPullBack = interpolate(frame, [450, 496], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const celebrateLiftP = spr(frame, fps, 492, 12, 165);

  // Inner camera zoom inside the rounded viewport card (zero mid-air bezel chopping!)
  const zoomToTile1 = clamp01(typoZoomP) * (1 - clamp01(pullBackP));
  const innerScale = 1 + zoomToTile1 * 0.42 + celebrateLiftP * 0.03;
  const innerPanX = zoomToTile1 * 165;
  const innerPanY = zoomToTile1 * 112;
  const shakeX = frame >= W.typos && frame < W.typos + 12 ? Math.sin((frame - W.typos) * 1.9) * 8 : 0;

  // Staggered diagonal wave cascade + live ticking counter (0/6 -> 1/6 -> 2/6 -> 3/6 -> 4/6 -> 5/6 -> 6/6)
  const tileFix = WAVE_DELAY.map((delay) => {
    const start = W.hug + delay;
    return frame < start ? 0 : spring({ frame: frame - start, fps, config: { damping: 8.5, stiffness: 240, mass: 0.75 } });
  });
  const fixedCount = tileFix.filter((v) => v > 0.45).length;

  // Subtle counter pop whenever a new tile locks in
  const latestPop = WAVE_DELAY.reduce((acc, delay) => {
    const t = frame - (W.hug + delay + 3);
    if (t >= 0 && t < 10) return Math.max(acc, Math.sin((t / 10) * Math.PI));
    return acc;
  }, 0);

  // D5: Continuous zoom-out morph from Tile #1 (f310..340) -> continuous heal pull-back (0.94x) -> celebratory 1.06x lift -> zoom-whip out @ f530
  const baseOuterScale = interpolate(gridInP, [0, 1], [1.42, 1]) - healPullBack * 0.06 + celebrateLiftP * 0.12;
  const outerScale = baseOuterScale * whipOut.scale;
  const outerPanX = interpolate(gridInP, [0, 1], [160, 0]);
  const outerPanY = interpolate(gridInP, [0, 1], [86, 0]) - celebrateLiftP * 12;
  const outerOpacity =
    interpolate(gridInP, [0.12, 0.52], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * whipOut.opacity;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${whipOut.x + outerPanX + shakeX}px, ${outerPanY}px, 0) scale(${outerScale}) scaleX(${whipOut.scaleX})`,
        opacity: outerOpacity,
        filter: whipOut.blur > 0.15 ? `blur(${whipOut.blur.toFixed(2)}px)` : undefined,
      }}
    >
      {/* Intentional Rounded Studio Viewport Card — all 4 rounded corners 100% unclipped */}
      <div
        style={{
          width: 860,
          height: 760,
          borderRadius: 38,
          border: `5px solid ${INK}`,
          background: CARD,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 18px 0 rgba(24,24,27,0.12)',
          padding: 32,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {/* Header Bar with Live Ticking Counter */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 5 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: INK, letterSpacing: '-0.02em' }}>PROFILE GRID</div>
          <div
            style={{
              padding: '10px 26px',
              borderRadius: 999,
              background: fixedCount === 6 ? ACCENT : fixedCount > 0 ? INK : DANGER,
              color: CARD,
              fontSize: 32,
              fontWeight: 900,
              fontVariantNumeric: 'tabular-nums',
              transform: `scale(${1 + latestPop * 0.14})`,
            }}
          >
            {fixedCount}/6 SAFE
          </div>
        </div>

        {/* Zoomable 3x2 Profile Grid inside the Viewport (+6px gap = 24px so spring overshoot never touches neighbor borders) */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
            transform: `translate3d(${innerPanX}px, ${innerPanY}px, 0) scale(${innerScale})`,
            transformOrigin: 'center center',
          }}
        >
          {GRID_TILES.map((tile, i) => {
            const rawFix = tileFix[i];
            const fix = clamp01(rawFix);
            const overshoot = Math.max(0, rawFix - 1);
            const tilePop = 1 + Math.sin(fix * Math.PI) * 0.06 + overshoot * 0.09;
            const healed = fix > 0.45;
            const tileAppear = i === 0 ? 1 : spr(frame, fps, ACT.morphStart + 10 + i * 3, 14, 200);

            // Top & bottom headlines physically glide from sliced edges (-18px / 238px) cleanly into the 1:1 center safe box
            const topY = interpolate(rawFix, [0, 1], [-18, 94]);
            const botY = interpolate(rawFix, [0, 1], [238, 146]);

            return (
              <div
                key={i}
                style={{
                  height: 274,
                  borderRadius: 22,
                  border: `4px solid ${healed ? ACCENT : tile.isHero ? DANGER : INK}`,
                  background: healed ? PAPER : CREAM,
                  position: 'relative',
                  overflow: 'hidden',
                  transform: `scale(${tileAppear * tilePop})`,
                }}
              >
                {/* Center 1:1 Safe Square Frame snapping in */}
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    right: 14,
                    top: 48,
                    bottom: 44,
                    borderRadius: 14,
                    border: `4px solid ${ACCENT}`,
                    background: 'rgba(234,88,12,0.10)',
                    opacity: fix,
                    transform: `scale(${0.7 + rawFix * 0.3})`,
                  }}
                />

                {/* D4: Clean top-right corner orange checkmark badge (top: 10, right: 10, 28x28) — zero overlap with tile headlines */}
                {fix > 0.05 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: ACCENT,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: fix,
                      transform: `scale(${0.5 + rawFix * 0.5})`,
                      zIndex: 5,
                    }}
                  >
                    <ReelVectorIcon kind="check" size={16} color={CARD} strokeWidth={3.0} />
                  </div>
                )}

                {/* Unhealed Center Spark Pill — fades out smoothly as headlines glide into the center safe box */}
                {fix < 0.92 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      transform: `translate(-50%, -50%) scale(${1 - fix * 0.45})`,
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: INK,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: (1 - fix) * 0.75,
                    }}
                  >
                    <ReelVectorIcon kind="spark" size={24} color={CARD} strokeWidth={2.8} />
                  </div>
                )}

                {/* D4: Tile #1 & Tile #2 bold readable headlines; 4 background tiles simplified to chunky clean skeleton headline bars */}
                {tile.hasText ? (
                  <>
                    {/* Top Headline Line (sliced off edge when broken -> glides into center square) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 10,
                        right: 10,
                        top: topY,
                        textAlign: 'center',
                        fontSize: tile.isHero ? 25 : 23,
                        fontWeight: 900,
                        color: healed ? INK : DANGER,
                        lineHeight: 1.05,
                        whiteSpace: 'nowrap',
                        zIndex: 3,
                      }}
                    >
                      {tile.top}
                    </div>

                    {/* Bottom Headline Line (sliced off bottom edge when broken -> glides into center square) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 10,
                        right: 10,
                        top: botY,
                        textAlign: 'center',
                        fontSize: tile.isHero ? 24 : 22,
                        fontWeight: 900,
                        color: healed ? ACCENT : DANGER,
                        lineHeight: 1.05,
                        whiteSpace: 'nowrap',
                        zIndex: 3,
                      }}
                    >
                      {tile.bot}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Chunky Top Skeleton Headline Bar (sliced off top edge -> glides into center safe box) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: interpolate(rawFix, [0, 1], [-10, 102]),
                        transform: 'translateX(-50%)',
                        width: `${tile.topBarW}%`,
                        height: 22,
                        borderRadius: 8,
                        background: healed ? INK : DANGER,
                        zIndex: 3,
                      }}
                    />

                    {/* Chunky Bottom Skeleton Headline Bar (sliced off bottom edge -> glides into center safe box) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: interpolate(rawFix, [0, 1], [260, 142]),
                        transform: 'translateX(-50%)',
                        width: `${tile.botBarW}%`,
                        height: 20,
                        borderRadius: 8,
                        background: healed ? ACCENT : DANGER,
                        zIndex: 3,
                      }}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* TYPO! stamp during zoomed-in Tile #1 beat */}
        {frame >= W.typos + 6 && frame < W.smart + 8 && (
          <div
            style={{
              position: 'absolute',
              right: 54,
              bottom: 54,
              zIndex: 10,
              opacity: 1 - clamp01(pullBackP * 2),
            }}
          >
            <TactileStampBadge text="TYPO!" angleDeg={-6} variant="danger" slamFrame={W.typos + 6} styleId={STYLE_ID} />
          </div>
        )}
      </div>
    </div>
  );
};

// ACT 4 (530..649): Ultra-Clean MEDIUM_SELL End Card — Motion-blurred zoom-whip into bold safezonecrop.com bar + ONE chunky badge
const Act4EndReveal: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whip = zoomWhip(frame, fps, ACT.endReveal, 'in');
  const punchP = spr(frame, fps, ACT.endStamp, 13, 175);
  const domain = 'safezonecrop.com';
  const chars = Math.min(domain.length, Math.max(0, Math.floor((frame - (ACT.endReveal + 6)) * 0.75)));
  const typed = domain.slice(0, chars);
  const caretOn = Math.floor(frame / 8) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        transform: `translate3d(${whip.x}px, 0, 0) scale(${whip.scale * (1 + punchP * 0.06)}) scaleX(${whip.scaleX})`,
        opacity: whip.opacity,
        filter: whip.blur > 0.15 ? `blur(${whip.blur.toFixed(2)}px)` : undefined,
      }}
    >
      {/* Single Bold Prompt URL Bar — zero stacked small chrome pills */}
      <div
        style={{
          width: 820,
          borderRadius: 34,
          border: `5px solid ${INK}`,
          background: CARD,
          padding: '30px 36px',
          boxShadow: '0 18px 0 rgba(24,24,27,0.12)',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: 22,
            background: ACCENT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ReelVectorIcon kind="crop" size={42} color={CARD} strokeWidth={2.6} />
        </div>
        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: INK,
            letterSpacing: '-0.025em',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span>{typed}</span>
          <span
            style={{
              display: 'inline-block',
              width: 5,
              height: 52,
              background: ACCENT,
              marginLeft: 6,
              borderRadius: 3,
              opacity: caretOn ? 1 : 0,
            }}
          />
        </div>
      </div>

      {/* At most ONE chunky badge */}
      {frame >= ACT.endStamp && (
        <TactileStampBadge text="1:1 GRID SAFE" angleDeg={-3} variant="accent" slamFrame={ACT.endStamp} styleId={STYLE_ID} />
      )}
    </div>
  );
};

export const RFV503Bouncy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeChapter = frame < ACT.tap ? 0 : frame < W.smart ? 1 : frame < ACT.endReveal ? 2 : 3;

  const sfxEvents = [
    { frame: W.stole, sfx: 'pop' as const, volume: 0.13 },
    { frame: ACT.tap - 2, sfx: 'whoosh' as const, volume: 0.11 },
    { frame: W.taps, sfx: 'click' as const, volume: 0.14 },
    { frame: W.slices, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: W.hug, sfx: 'pop' as const, volume: 0.13 },
    { frame: ACT.endReveal, sfx: 'whoosh' as const, volume: 0.13 },
  ];

  return (
    <ReelFontLoader>
      <AbsoluteFill data-total-frames={TOTAL}>
        <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
          <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE_ID} top={276} />
          <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={3} hasChapterPill />
          {/* Center Stage strictly bounded to y = 524..1508 (zero vertical overlap with upper third) */}
          <div style={{ position: 'absolute', left: 84, top: 524, width: 912, height: 984 }}>
            {frame < ACT.morphStart + 36 && <Acts1And2HeroCover frame={frame} fps={fps} />}
            {frame >= ACT.morphStart && frame < ACT.endReveal + 24 && <Act3ProfileGridWorld frame={frame} fps={fps} />}
            {frame >= ACT.endReveal && <Act4EndReveal frame={frame} fps={fps} />}
          </div>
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

export const RFV503BouncyCover: React.FC = () => (
  <ReelFontLoader>
    <GridCoverFrame
      kicker="IG PROFILE GRID"
      headline="HALF YOUR COVER IS GONE"
      accentWord="GONE"
      styleId={STYLE_ID}
      visualNode={
        <div
          style={{
            width: 560,
            padding: 28,
            borderRadius: 30,
            border: `4.5px solid ${INK}`,
            background: CARD,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            boxShadow: '0 14px 0 rgba(24,24,27,0.12)',
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                height: 132,
                borderRadius: 16,
                border: `3.5px solid ${i >= 3 ? ACCENT : INK}`,
                background: i >= 3 ? PAPER : CREAM,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 22,
                  borderRadius: 6,
                  background: i >= 3 ? ACCENT : DANGER,
                  transform: i >= 3 ? 'none' : 'translateY(-54px)',
                }}
              />
            </div>
          ))}
        </div>
      }
    />
  </ReelFontLoader>
);
