import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import manifest from './v5-04-tech-multiapp-audio-manifest.json';
import {
  ChapterPillBar,
  CleanPromptEndCard,
  CurvedVectorCursor,
  EditorialCaptions,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  SceneFrame,
  StudioGridCanvas,
  TactileTogglePill,
} from '../../shared';

const STYLE = 'tech' as const;
const BG_OBSIDIAN = '#090A0E';
const SURFACE = '#12161D';
const SURFACE_INNER = '#0D1117';
const BORDER = '#272E38';
const INK = '#F8FAFC';
const MUTED = '#94A3B8';
const LIME = '#BEF264';
const DANGER = '#EF4444';
const AMBER = '#F59E0B';

const TOTAL = manifest.totalFrames; // 670

// Continuous 4-Act boundaries dynamically anchored to v5-04-tech-multiapp-audio-manifest.json
const ACT1_START = 0;
const ACT2_START = manifest.clips[2]?.startFrame ?? 144;
const ACT3_START = manifest.clips[5]?.startFrame ?? 391;
const ACT4_START = manifest.clips[6]?.startFrame ?? 522;
const ACT4_CTA_START = Math.max(ACT4_START + 54, TOTAL - 74);

const CHAPTER_STEPS = [
  { num: '01', label: 'CONFLICT' },
  { num: '02', label: 'TUG-OF-WAR' },
  { num: '03', label: 'GREEN ZONE' },
  { num: '04', label: 'EXPORT' },
];

/** Full-opacity 1080px horizontal whip-pan wrapper (zero ghost crossfades, 8px motion blur) */
const WhipPan: React.FC<{ dir?: 'left' | 'right'; dur: number; children: React.ReactNode }> = ({
  dir = 'left',
  dur,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enterP = spring({ frame, fps, config: { damping: 18, stiffness: 220, mass: 0.7 } });
  const exitP =
    frame > dur - 8
      ? interpolate(frame, [dur - 8, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const shift = (1 - enterP) * 420 - exitP * 520;
  const tx = dir === 'left' ? shift : -shift;
  const blur = Math.max(Math.abs(1 - enterP), exitP) * 8;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, 0, 0)`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </div>
  );
};

/** Persistent cohesive Dark-Tech Vector Phone (zero stock photos, zero <26px micro-chrome, zero red glow) */
const DarkTechPhone: React.FC<{
  width?: number;
  height?: number;
  borderColor?: string;
  contentShiftY?: number;
  contentShiftX?: number;
  contentScale?: number;
  tiktokDanger?: number; // 0..1
  shortsDanger?: number; // 0..1
  reelsDanger?: number; // 0..1
  dangerDim?: number; // 0..1 (dims red overlays when green zone lights up)
  greenZoneP?: number; // 0..1
  showEditLocked?: boolean;
  showCenterQuestion?: boolean;
  showClipTag?: boolean;
}> = ({
  width = 376,
  height = 650,
  borderColor = BORDER,
  contentShiftY = 0,
  contentShiftX = 0,
  contentScale = 1,
  tiktokDanger = 0,
  shortsDanger = 0,
  reelsDanger = 0,
  dangerDim = 0,
  greenZoneP = 0,
  showEditLocked = false,
  showCenterQuestion = false,
  showClipTag = false,
}) => {
  const redAlpha = interpolate(dangerDim, [0, 1], [0.9, 0.24]);
  const shortsH = shortsDanger * 144;
  const reelsH = reelsDanger * 168;
  const tiktokW = tiktokDanger * 96;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 44,
        background: SURFACE,
        border: `5px solid ${borderColor}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 24px 56px rgba(0,0,0,0.55)',
      }}
    >
      {/* Subtle dark-tech screen grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Dynamic Island notch */}
      <div
        style={{
          position: 'absolute',
          top: 18,
          width: 108,
          height: 22,
          borderRadius: 11,
          background: BG_OBSIDIAN,
          border: `2px solid ${BORDER}`,
          zIndex: 8,
        }}
      />

      {/* Live movable & scalable vector edit subject + caption block */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate3d(${contentShiftX.toFixed(1)}px, ${contentShiftY.toFixed(1)}px, 0) scale(${contentScale.toFixed(3)})`,
          zIndex: 4,
        }}
      >
        {/* Vector portrait silhouette (head + shoulders) */}
        <div
          style={{
            width: 118,
            height: 118,
            borderRadius: 59,
            background: '#273244',
            border: `4px solid ${showEditLocked ? LIME : INK}`,
            marginBottom: 14,
          }}
        />
        <div
          style={{
            width: 214,
            height: 132,
            borderRadius: '108px 108px 28px 28px',
            background: '#1C2432',
            border: `3.5px solid ${showEditLocked ? LIME : '#475569'}`,
            marginBottom: 28,
          }}
        />
        {/* Chunky vector captions bar */}
        <div
          style={{
            padding: '14px 28px',
            borderRadius: 16,
            background: showEditLocked ? LIME : SURFACE_INNER,
            border: `3.5px solid ${showEditLocked ? LIME : INK}`,
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '0.03em',
              color: showEditLocked ? BG_OBSIDIAN : INK,
            }}
          >
            {showClipTag ? '9:16 CLIP' : 'CAPTIONS'}
          </span>
        </div>
      </div>

      {/* SHORTS top red collision bar */}
      {shortsDanger > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: shortsH,
            background: `rgba(239,68,68,${redAlpha.toFixed(2)})`,
            borderBottom: `4px solid ${DANGER}`,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: 50,
            gap: 12,
            zIndex: 5,
          }}
        >
          <ReelVectorIcon kind="shorts" size={30} color={INK} />
          <span style={{ fontSize: 28, fontWeight: 900, color: INK }}>SHORTS</span>
        </div>
      )}

      {/* TIKTOK right-rail red collision bar */}
      {tiktokDanger > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: shortsH,
            bottom: reelsH,
            right: 0,
            width: tiktokW,
            background: `rgba(239,68,68,${redAlpha.toFixed(2)})`,
            borderLeft: `4px solid ${DANGER}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            zIndex: 5,
          }}
        >
          <ReelVectorIcon kind="tiktok" size={30} color={INK} />
          <div style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(248,250,252,0.85)' }} />
          <div style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(248,250,252,0.85)' }} />
        </div>
      )}

      {/* REELS bottom red collision bar */}
      {reelsDanger > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: reelsH,
            background: `rgba(239,68,68,${redAlpha.toFixed(2)})`,
            borderTop: `4px solid ${DANGER}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            zIndex: 5,
          }}
        >
          <ReelVectorIcon kind="reels" size={30} color={INK} />
          <span style={{ fontSize: 28, fontWeight: 900, color: INK }}>REELS HUD</span>
        </div>
      )}

      {/* Dashed collision boundary on All-3 beat (no text over avatar — 'SAFE?' pill sits cleanly above bezel) */}
      {showCenterQuestion && (
        <div
          style={{
            position: 'absolute',
            top: 164,
            bottom: 184,
            left: 20,
            right: 110,
            borderRadius: 20,
            border: `3.5px dashed ${DANGER}`,
            background: 'transparent',
            pointerEvents: 'none',
            zIndex: 6,
          }}
        />
      )}

      {/* Unmistakable #BEF264 neon-lime 1 GREEN ZONE overlay — clean breathing room from SHORTS & head */}
      {greenZoneP > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 156,
            bottom: 178,
            left: 18,
            right: 106,
            borderRadius: 22,
            border: `4.5px ${showEditLocked ? 'solid' : 'dashed'} ${LIME}`,
            background: `rgba(190,242,100,${(greenZoneP * (showEditLocked ? 0.2 : 0.14)).toFixed(2)})`,
            transform: `scale(${interpolate(greenZoneP, [0, 1], [0.84, 1])})`,
            zIndex: 7,
            pointerEvents: 'none',
          }}
        >
          {/* Straddles top green border (top: -22px) with 52px gap below SHORTS and 26px gap above silhouette head */}
          <div
            style={{
              position: 'absolute',
              top: -22,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '3px 14px',
              borderRadius: 999,
              background: BG_OBSIDIAN,
              border: `2.5px solid ${LIME}`,
              whiteSpace: 'nowrap',
            }}
          >
            <ReelVectorIcon kind="shield" size={26} color={LIME} />
            <span style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.05, color: LIME }}>SAFE ZONE</span>
          </div>

          {showEditLocked && (
            <div
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 40,
                height: 40,
                borderRadius: 20,
                background: LIME,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ReelVectorIcon kind="check" size={26} color={BG_OBSIDIAN} />
            </div>
          )}

          {/* Bottom-right corner drag handle for Act 3 cursor */}
          <div
            style={{
              position: 'absolute',
              bottom: -8,
              right: -8,
              width: 16,
              height: 16,
              borderRadius: 4,
              background: LIME,
              border: `2.5px solid ${BG_OBSIDIAN}`,
            }}
          />
        </div>
      )}
    </div>
  );
};

/** ACT 1 (0..150): Dark-tech phone pulled by 3 platform badges -> zoom-drop (1.0 -> 1.24) into open SafeZoneCrop workspace */
const Act01ConflictToDrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1A (0..66): 3 platform pills tug-of-war
  // Phase 1B (66..100): Zoom-drop into SafeZoneCrop workspace
  // Phase 1C (100..150): Assertive scale push to 1.24x on click lock (breaks 2.8s hold!)
  const tug = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 11, stiffness: 185 } });
  const fightShake = frame >= 42 && frame < 66 ? Math.sin((frame - 42) * 1.9) * 11 : 0;

  const dropMode = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 13, stiffness: 165 } });
  const lockMode = spring({ frame: Math.max(0, frame - 100), fps, config: { damping: 13, stiffness: 175 } });

  // Dynamic camera scale: 1.0 -> 1.04 (tug) -> 1.12 (zoom-drop at f66) -> 1.24 (assertive push at f100)
  const stageScale =
    1.0 +
    0.04 * tug +
    0.08 * dropMode +
    0.12 * lockMode;
  const stageTilt = interpolate(lockMode, [0, 1], [0, -1.2]);

  // Platform badges start cleanly OUTSIDE the phone perimeter even at f0 (zero overlap!)
  const badges: Array<{
    kind: 'tiktok' | 'shorts' | 'reels';
    label: string;
    baseX: number;
    baseY: number;
    pullX: number;
    pullY: number;
    color: string;
  }> = [
    { kind: 'tiktok', label: 'TIKTOK', baseX: -285, baseY: -220, pullX: -328, pullY: -252, color: LIME },
    { kind: 'shorts', label: 'SHORTS', baseX: 285, baseY: -220, pullX: 328, pullY: -252, color: DANGER },
    { kind: 'reels', label: 'REELS', baseX: 0, baseY: 385, pullX: 0, pullY: 414, color: AMBER },
  ];

  const badgeExit = interpolate(dropMode, [0, 0.65], [1, 0], { extrapolateRight: 'clamp' });
  const workspaceOpacity = interpolate(dropMode, [0.15, 0.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phoneDropY = interpolate(dropMode, [0, 0.45, 1], [0, -52, 30]);

  // Motion-blurred directional whip-pan exit (f146..150) feeding seamlessly into Act 2 (f150..156)
  const exitWhipP =
    frame >= 146
      ? interpolate(frame, [146, 150], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const exitTx = -exitWhipP * 520;
  const exitBlur = exitWhipP * 8;

  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={ACT2_START - ACT1_START}>
      <div
        style={{
          position: 'relative',
          width: 880,
          height: 880,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate3d(${exitTx.toFixed(1)}px, 0, 0) scale(${stageScale.toFixed(3)}) rotate(${stageTilt.toFixed(2)}deg)`,
          filter: exitBlur > 0.3 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
        }}
      >
        {/* Sleek open-canvas floating SafeZoneCrop header pill (NO parked 820x820 square box!) */}
        <div
          style={{
            position: 'absolute',
            top: 46,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 32px',
            borderRadius: 999,
            background: SURFACE,
            border: `3.5px solid ${lockMode > 0.4 ? LIME : BORDER}`,
            opacity: workspaceOpacity,
            transform: `translate3d(0, ${interpolate(dropMode, [0, 1], [-28, 0]).toFixed(1)}px, 0) scale(${interpolate(lockMode, [0, 1], [1, 1.04]).toFixed(3)})`,
            boxShadow: '0 16px 36px rgba(0,0,0,0.45)',
            zIndex: 8,
          }}
        >
          <ReelVectorIcon kind="shield" size={30} color={LIME} />
          <span style={{ fontSize: 28, fontWeight: 900, color: INK }}>safezonecrop.com</span>
        </div>

        {/* Subtle wide horizontal studio deck accent bar behind phone (breaks square silhouette) */}
        <div
          style={{
            position: 'absolute',
            width: 780,
            height: 168,
            borderRadius: 32,
            background: 'rgba(18,22,29,0.72)',
            border: `2.5px solid ${lockMode > 0.4 ? LIME : BORDER}`,
            opacity: workspaceOpacity,
            transform: `translate3d(0, 32px, 0) scaleX(${interpolate(dropMode, [0, 1], [0.65, 1]).toFixed(3)})`,
            zIndex: 1,
          }}
        />

        {/* 3 Platform Badges — cleanly outside phone at f0, pull outward, then clear for drop */}
        {badgeExit > 0.02 &&
          badges.map((b) => {
            const x = interpolate(tug, [0, 1], [b.baseX, b.pullX]);
            const y = interpolate(tug, [0, 1], [b.baseY, b.pullY]);
            return (
              <div
                key={b.label}
                style={{
                  position: 'absolute',
                  transform: `translate3d(${x}px, ${y}px, 0) scale(${badgeExit.toFixed(3)})`,
                  opacity: badgeExit,
                  background: SURFACE,
                  border: `3.5px solid ${b.color}`,
                  borderRadius: 22,
                  padding: '14px 26px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  zIndex: 6,
                }}
              >
                <ReelVectorIcon kind={b.kind} size={32} color={b.color} />
                <span style={{ fontSize: 30, fontWeight: 900, color: INK }}>{b.label}</span>
              </div>
            );
          })}

        {/* Persistent Hero Dark-Tech Phone */}
        <div
          style={{
            transform: `translate3d(${fightShake}px, ${phoneDropY}px, 0) scale(${interpolate(dropMode, [0, 1], [1, 0.94])})`,
            zIndex: 4,
          }}
        >
          <DarkTechPhone
            width={360}
            height={610}
            borderColor={lockMode > 0.4 ? LIME : frame >= 42 && frame < 66 ? DANGER : BORDER}
            showClipTag
          />
        </div>

        {/* Cursor clicks bottom-right edge of dropped phone (well clear of any text!) */}
        {frame >= 72 && (
          <CurvedVectorCursor
            fromX={770}
            fromY={230}
            toX={612}
            toY={690}
            moveStartFrame={74}
            moveDurationFrames={24}
            clickFrame={100}
            accentColor={LIME}
          />
        )}
      </div>
    </SceneFrame>
  );
};

/** ACT 2 (150..380): Motion-blurred whip-pan entry/exit + 4 decisive spatial framings (0.94x -> 1.16x -> 1.18x -> 0.88x) */
const Act02ThreeAppTugOfWar: React.FC = () => {
  const frame = useCurrentFrame(); // local 0..230 (global 150..380)
  const { fps } = useVideoConfig();

  // Motion-blurred directional whip-pan entry (f150..156, local 0..6) & exit (f376..380, local 226..230)
  const enterT = interpolate(frame, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const enterRem = Math.pow(1 - enterT, 2);
  const exitWhipP =
    frame >= 226
      ? interpolate(frame, [226, 230], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const whipTx = enterRem * 420 - exitWhipP * 520;
  const whipBlur = Math.max(enterRem, exitWhipP) * 8;

  // Exact word-synced triggers (local = global - 150)
  // c2: "fix"(3) "TikTok"(12) "Shorts"(42) "slices"(54) "forehead"(68)
  // c3: "fix"(88) "Shorts"(97) "Reels"(114) "buries"(128) "captions"(143)
  // c4: "Wait"(164) "any"(200) "pixel"(207) "safe"(218)
  const fixTikTokP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 155 } });
  const shortsSliceP = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 13, stiffness: 195 } });
  const fixShortsP = spring({ frame: Math.max(0, frame - 94), fps, config: { damping: 14, stiffness: 155 } });
  const reelsBuryP = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 13, stiffness: 195 } });
  const allThreeP = spring({ frame: Math.max(0, frame - 175), fps, config: { damping: 14, stiffness: 150 } });

  // Decisive 4-beat camera choreography every 1.6s–2.1s:
  // 1) TikTok (f150..205, local 0..55): 0.94x shifted left (-32px)
  // 2) Shorts forehead slice (f205..265, local 55..115): 1.16x pushed down (+56px, -2deg tilt, top bezel strictly < y=520px)
  // 3) Reels captions buried (f265..325, local 115..175): 1.18x pushed up (-28px from base, +2deg tilt, top bezel strictly < y=520px)
  // 4) All-3 collision (f325..380, local 175..230): crisp pullback (0.88x, centered) with "SAFE?" cleanly ABOVE bezel
  const beatShorts = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 14, stiffness: 155 } });
  const beatReels = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 14, stiffness: 155 } });
  const beatAll3 = spring({ frame: Math.max(0, frame - 175), fps, config: { damping: 14, stiffness: 155 } });

  const camScale = Math.min(
    1.18,
    0.94 + 0.22 * beatShorts + 0.02 * beatReels - 0.3 * beatAll3
  );
  const camPanX = -32 + 32 * beatShorts;
  const camPanY = 52 + 56 * beatShorts - 84 * beatReels + 40 * beatAll3;
  const camTilt = -2.0 * beatShorts + 4.0 * beatReels - 2.0 * beatAll3;

  // Live on-camera content motion: starts low-right (hit by TikTok) -> slides UP-LEFT -> hits Shorts top -> slides DOWN -> hits Reels bottom -> returns center
  const contentShiftX = interpolate(fixTikTokP, [0, 1], [34, -22]) + interpolate(allThreeP, [0, 1], [0, 12]);
  const contentShiftY =
    interpolate(fixTikTokP, [0, 1], [52, -124]) +
    interpolate(fixShortsP, [0, 1], [0, 238]) +
    interpolate(allThreeP, [0, 1], [0, -114]);

  // Danger overlays: TikTok on at start, dims when Shorts slices, returns on All-3
  const tiktokDanger = Math.max(
    interpolate(shortsSliceP, [0, 1], [1, 0]),
    allThreeP
  );
  const shortsDanger = Math.max(
    shortsSliceP * interpolate(reelsBuryP, [0, 1], [1, 0]),
    allThreeP
  );
  const reelsDanger = Math.max(reelsBuryP, allThreeP);

  // Clean status pill above the phone (changes live per beat, >= 28px)
  const pillText =
    frame < 55
      ? fixTikTokP > 0.55
        ? 'TIKTOK CLEAR'
        : 'FIX TIKTOK'
      : frame < 115
      ? frame < 94
        ? 'FOREHEAD SLICED'
        : 'SHORTS CLEAR'
      : frame < 175
      ? 'CAPTIONS BURIED'
      : '3 APPS COLLIDING';
  const pillIsDanger = (frame >= 55 && frame < 94) || frame >= 115;

  // Crisp "SAFE?" badge pops cleanly ABOVE phone bezel during All-3 pullback (f325..380, emphasized at f366)
  const safeQPop = spring({ frame: Math.max(0, frame - 180), fps, config: { damping: 11, stiffness: 210 } });
  const safeQEmphasis = spring({ frame: Math.max(0, frame - 210), fps, config: { damping: 10, stiffness: 220 } });
  const safeQScale = interpolate(safeQPop, [0, 1], [0.65, 1]) * interpolate(safeQEmphasis, [0, 0.5, 1], [1, 1.09, 1]);

  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={ACT3_START - ACT2_START}>
      {/* Open obsidian grid stage with motion-blurred directional whip-pan */}
      <div
        style={{
          position: 'relative',
          width: 880,
          height: 880,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate3d(${whipTx.toFixed(1)}px, 0, 0)`,
          filter: whipBlur > 0.3 ? `blur(${whipBlur.toFixed(1)}px)` : 'none',
        }}
      >
        {/* Moving Camera World with 4 distinct spatial framings (top bezel strictly below y=520px) */}
        <div
          style={{
            transform: `translate3d(${camPanX.toFixed(1)}px, ${camPanY.toFixed(1)}px, 0) scale(${camScale.toFixed(3)}) rotate(${camTilt.toFixed(2)}deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <DarkTechPhone
            width={364}
            height={616}
            borderColor={pillIsDanger ? DANGER : LIME}
            contentShiftX={contentShiftX}
            contentShiftY={contentShiftY}
            tiktokDanger={tiktokDanger}
            shortsDanger={shortsDanger}
            reelsDanger={reelsDanger}
            showCenterQuestion={allThreeP > 0.45}
          />
        </div>

        {/* Crisp Live Status Pill pinned cleanly at top */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            padding: '12px 34px',
            borderRadius: 999,
            background: pillIsDanger ? DANGER : LIME,
            color: pillIsDanger ? INK : BG_OBSIDIAN,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: '0.03em',
            boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
            zIndex: 10,
          }}
        >
          {pillText}
        </div>

        {/* "SAFE?" placed cleanly ABOVE the phone bezel during All-3 pullback (never over avatar silhouette!) */}
        {frame >= 180 && (
          <div
            style={{
              position: 'absolute',
              top: 122,
              left: '50%',
              transform: `translateX(-50%) scale(${safeQScale.toFixed(3)})`,
              opacity: Math.min(1, safeQPop * 1.4),
              padding: '10px 34px',
              borderRadius: 999,
              background: BG_OBSIDIAN,
              border: `3.5px dashed ${DANGER}`,
              boxShadow: '0 14px 32px rgba(0,0,0,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 11,
            }}
          >
            <span style={{ fontSize: 36, fontWeight: 900, letterSpacing: '0.04em', color: INK }}>SAFE?</span>
          </div>
        )}
      </div>
    </SceneFrame>
  );
};

/** ACT 3 (380..540): blur(8px) whip-pan entry -> pull wide (0.90x) for ALL-3 SAFE MASK flip -> punch in 1.16x with spring recoil -> blur(8px) whip-pan exit */
const Act03GreenZoneSnap: React.FC = () => {
  const frame = useCurrentFrame(); // local 0..160 (global 380..540)
  const { fps } = useVideoConfig();

  // Motion-blurred directional whip-pan entry (f380..386, local 0..6) & exit (f530..540, local 150..160)
  const enterT = interpolate(frame, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const enterRem = Math.pow(1 - enterT, 2);
  const exitWhipP =
    frame > 150
      ? interpolate(frame, [150, 160], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const whipTx = enterRem * 420 - exitWhipP * 540;
  const whipBlur = Math.max(enterRem, exitWhipP) * 8;

  // Exact word-synced triggers (local = global - 380)
  // c5: "lights"(45) "one"(58) "green"(65) "drag"(91) "edit"(105) "in"(113)
  const toggleFlipFrame = 42;
  const greenLitP = spring({ frame: Math.max(0, frame - toggleFlipFrame), fps, config: { damping: 14, stiffness: 175 } });
  const punchInP = spring({ frame: Math.max(0, frame - 68), fps, config: { damping: 14, stiffness: 150 } });
  const healP = spring({ frame: Math.max(0, frame - 84), fps, config: { damping: 10, stiffness: 145 } });
  const snapLockP = spring({ frame: Math.max(0, frame - 112), fps, config: { damping: 9, stiffness: 220 } });

  // Beat 3A (0..68): Pull wide 0.90x for toggle + full phone
  // Beat 3B (68..150): Punch in 1.16x centered on illuminated green safe zone with bouncy tactile recoil on lock
  // (keeps bottom phone bezel at localY ~785px so '✓ LOCKED IN' sits cleanly BELOW the phone bezel at top: 814px)
  const recoilPulse = interpolate(snapLockP, [0, 0.45, 1], [1.0, 1.045, 1.0]);
  const camScale = interpolate(punchInP, [0, 1], [0.9, 1.16]) * recoilPulse;
  const camPanX = interpolate(punchInP, [0, 1], [0, 48]);
  const camPanY = interpolate(punchInP, [0, 1], [54, -42]);
  const camTilt = interpolate(punchInP, [0, 0.65, 1], [0, -1.4, 0]);

  // Live on-camera healing: REAL person silhouette + CAPTIONS physically scale (1.0 -> 0.72) & glide into the green safe zone!
  const contentShiftX = interpolate(healP, [0, 1], [28, -44]);
  const contentShiftY = interpolate(healP, [0, 1], [42, -12]);
  const contentRecoil = interpolate(snapLockP, [0, 0.45, 1], [1.0, 1.08, 1.0]);
  const contentScale = interpolate(healP, [0, 1], [1.0, 0.72]) * contentRecoil;

  // Toggle pill slides gracefully up & out as camera punches in onto the phone
  const toggleOpacity = interpolate(punchInP, [0, 0.55], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const toggleShiftY = interpolate(punchInP, [0, 1], [0, -84]);

  // Clean neon-lime LOCKED IN stamp slamming cleanly below the phone bezel at local 114
  const stampPop = spring({ frame: Math.max(0, frame - 114), fps, config: { damping: 10, stiffness: 230 } });

  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={ACT4_START - ACT3_START}>
      <div
        style={{
          position: 'relative',
          width: 880,
          height: 880,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate3d(${whipTx.toFixed(1)}px, 0, 0)`,
          filter: whipBlur > 0.3 ? `blur(${whipBlur.toFixed(1)}px)` : 'none',
        }}
      >
        {/* Beat 3A Floating ALL-3 SAFE MASK Toggle Pill (clean — no LIVE micro-tag) */}
        {toggleOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              top: 24,
              opacity: toggleOpacity,
              transform: `translate3d(0, ${toggleShiftY.toFixed(1)}px, 0) scale(0.96)`,
              zIndex: 10,
            }}
          >
            <TactileTogglePill
              label="ALL-3 SAFE MASK"
              flipFrame={toggleFlipFrame}
              leadingIcon="shield"
              width={740}
              styleId={STYLE}
            />
          </div>
        )}

        {/* Persistent Dark-Tech Phone — NEVER swapped out; REAL silhouette + CAPTIONS heal live on-camera */}
        <div
          style={{
            transform: `translate3d(${camPanX.toFixed(1)}px, ${camPanY.toFixed(1)}px, 0) scale(${camScale.toFixed(3)}) rotate(${camTilt.toFixed(2)}deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 4,
          }}
        >
          <DarkTechPhone
            width={388}
            height={668}
            borderColor={greenLitP > 0.35 ? LIME : BORDER}
            contentShiftX={contentShiftX}
            contentShiftY={contentShiftY}
            contentScale={contentScale}
            tiktokDanger={1}
            shortsDanger={1}
            reelsDanger={1}
            dangerDim={greenLitP}
            greenZoneP={greenLitP}
            showEditLocked={snapLockP > 0.45}
          />
        </div>

        {/* Clean '✓ LOCKED IN' badge positioned strictly BELOW the phone bezel (never overlaps REELS HUD!) */}
        {frame >= 114 && (
          <div
            style={{
              position: 'absolute',
              top: 814,
              left: '50%',
              transform: `translateX(-50%) scale(${interpolate(stampPop, [0, 1], [1.5, 1]).toFixed(3)}) rotate(-2deg)`,
              opacity: Math.min(1, stampPop * 1.4),
              padding: '12px 32px',
              borderRadius: 18,
              background: LIME,
              border: `4px solid ${BG_OBSIDIAN}`,
              boxShadow: '0 16px 36px rgba(0,0,0,0.6)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              whiteSpace: 'nowrap',
              zIndex: 12,
            }}
          >
            <ReelVectorIcon kind="check" size={32} color={BG_OBSIDIAN} />
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: '0.03em', color: BG_OBSIDIAN }}>
              LOCKED IN
            </span>
          </div>
        )}

        {/* Cursor 1: Clicks right edge of ALL-3 SAFE MASK toggle switch (never over label text!) */}
        {frame < 70 && (
          <CurvedVectorCursor
            fromX={810}
            fromY={230}
            toX={770}
            toY={72}
            moveStartFrame={14}
            moveDurationFrames={24}
            clickFrame={toggleFlipFrame}
            accentColor={LIME}
            hideAfterFrame={68}
          />
        )}

        {/* Cursor 2: Anchored to bottom-right corner handle of the green safe box (well clear of CAPTIONS!) */}
        {frame >= 74 && (
          <CurvedVectorCursor
            fromX={710}
            fromY={668}
            toX={592}
            toY={584}
            moveStartFrame={84}
            moveDurationFrames={28}
            clickFrame={112}
            accentColor={LIME}
            hideAfterFrame={138}
          />
        )}
      </div>
    </SceneFrame>
  );
};

/** ACT 4A (540..594): blur(8px) horizontal whip-pan splitting the healed phone into 3 staggered exporting phones */
const Act04ExportTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = ACT4_CTA_START - ACT4_START;

  const phones: Array<{ kind: 'tiktok' | 'shorts' | 'reels'; label: string; delay: number; startSpreadX: number }> = [
    { kind: 'tiktok', label: 'TIKTOK', delay: 2, startSpreadX: 160 },
    { kind: 'shorts', label: 'SHORTS', delay: 7, startSpreadX: 0 },
    { kind: 'reels', label: 'REELS', delay: 12, startSpreadX: -160 },
  ];

  const badgePop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13, stiffness: 185 } });

  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={dur}>
      <WhipPan dir="left" dur={dur}>
        <div style={{ width: 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
          <div style={{ display: 'flex', gap: 24, width: '100%', justifyContent: 'center' }}>
            {phones.map((p) => {
              const split = spring({ frame: Math.max(0, frame - p.delay), fps, config: { damping: 12, stiffness: 195 } });
              const checkPop = spring({
                frame: Math.max(0, frame - (p.delay + 10)),
                fps,
                config: { damping: 10, stiffness: 220 },
              });
              const tx = interpolate(split, [0, 1], [p.startSpreadX, 0]);
              const ty = interpolate(split, [0, 1], [54, 0]);
              return (
                <div
                  key={p.kind}
                  style={{
                    width: 272,
                    height: 520,
                    borderRadius: 36,
                    background: SURFACE,
                    border: `4px solid ${LIME}`,
                    transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${interpolate(split, [0, 1], [0.86, 1]).toFixed(3)})`,
                    padding: '26px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 20px 44px rgba(0,0,0,0.5)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ReelVectorIcon kind={p.kind} size={34} color={INK} />
                    <span style={{ fontSize: 26, fontWeight: 900, color: INK }}>{p.label}</span>
                  </div>

                  {/* Healed Neon-Lime Safe Zone echoing the real silhouette + CAPTIONS from Act 3 */}
                  <div
                    style={{
                      width: '100%',
                      height: 236,
                      borderRadius: 22,
                      border: `3.5px solid ${LIME}`,
                      background: 'rgba(190,242,100,0.16)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 29,
                        background: '#273244',
                        border: `3px solid ${LIME}`,
                      }}
                    />
                    <div
                      style={{
                        width: 104,
                        height: 54,
                        borderRadius: '52px 52px 14px 14px',
                        background: '#1C2432',
                        border: `2.5px solid ${LIME}`,
                      }}
                    />
                    <div
                      style={{
                        padding: '6px 18px',
                        borderRadius: 10,
                        background: LIME,
                      }}
                    >
                      <span style={{ fontSize: 20, fontWeight: 900, color: BG_OBSIDIAN }}>CAPTIONS</span>
                    </div>
                  </div>

                  {/* Wave Checkmark */}
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: 33,
                      background: LIME,
                      transform: `scale(${interpolate(checkPop, [0, 1], [0.2, 1])})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ReelVectorIcon kind="check" size={38} color={BG_OBSIDIAN} />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              padding: '16px 46px',
              borderRadius: 999,
              background: LIME,
              color: BG_OBSIDIAN,
              fontSize: 38,
              fontWeight: 900,
              transform: `scale(${interpolate(badgePop, [0, 1], [0.85, 1])})`,
            }}
          >
            3 / 3 EXPORT CLEAN
          </div>
        </div>
      </WhipPan>
    </SceneFrame>
  );
};

/** ACT 4B (594..670): Horizontal whip-pan into crisp HARD_SELL safezonecrop.com CTA close */
const Act04EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = TOTAL - ACT4_CTA_START;

  const pushScale = interpolate(frame, [0, dur], [0.98, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const barPct = interpolate(frame, [6, dur - 10], [10, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaClickFrame = 30;
  const ctaPop = spring({ frame: Math.max(0, frame - ctaClickFrame), fps, config: { damping: 12, stiffness: 190 } });

  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={dur}>
      <WhipPan dir="left" dur={dur + 12}>
        <div
          style={{
            position: 'relative',
            width: 880,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${pushScale.toFixed(3)})`,
          }}
        >
          <CleanPromptEndCard
            domain="safezonecrop.com"
            tagline="One green zone. All three apps."
            chips={[
              { icon: 'tiktok', label: 'TikTok' },
              { icon: 'shorts', label: 'Shorts' },
              { icon: 'reels', label: 'Reels' },
            ]}
            styleId={STYLE}
            enterFrame={2}
          />

          <div
            style={{
              width: '100%',
              height: 12,
              borderRadius: 999,
              background: BORDER,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${barPct.toFixed(1)}%`,
                height: '100%',
                borderRadius: 999,
                background: LIME,
              }}
            />
          </div>

          <div
            style={{
              padding: '16px 44px',
              borderRadius: 999,
              background: ctaPop > 0.4 ? LIME : SURFACE,
              border: `3.5px solid ${LIME}`,
              color: ctaPop > 0.4 ? BG_OBSIDIAN : LIME,
              fontSize: 34,
              fontWeight: 900,
              transform: `scale(${interpolate(ctaPop, [0, 1], [0.94, 1.04])})`,
            }}
          >
            TRY SAFEZONECROP.COM
          </div>

          {/* Cursor clicks bottom-right edge of TRY SAFEZONECROP.COM pill — NEVER covering domain text! */}
          <CurvedVectorCursor
            fromX={810}
            fromY={600}
            toX={696}
            toY={518}
            moveStartFrame={12}
            moveDurationFrames={18}
            clickFrame={ctaClickFrame}
            accentColor={LIME}
          />
        </div>
      </WhipPan>
    </SceneFrame>
  );
};

export const RFV504Tech: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapter = frame < ACT2_START ? 0 : frame < ACT3_START ? 1 : frame < ACT4_START ? 2 : 3;

  const sfxEvents = [
    { frame: 68, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: 202, sfx: 'pop' as const, volume: 0.13 },
    { frame: 276, sfx: 'pop' as const, volume: 0.13 },
    { frame: 422, sfx: 'click' as const, volume: 0.13 },
    { frame: 540, sfx: 'pop' as const, volume: 0.13 },
  ];

  // Subtle full-canvas #BEF264 lime pulse wave when ALL-3 SAFE MASK toggle flips at f422
  const pulseP = interpolate(frame, [422, 452], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulseActive = frame >= 422 && frame <= 452;
  const pulseEase = 1 - Math.pow(1 - pulseP, 3);
  const pulseRingScale = interpolate(pulseEase, [0, 1], [0.15, 2.25]);
  const pulseRingAlpha = interpolate(pulseP, [0, 0.14, 1], [0, 0.45, 0]);
  const pulseWashAlpha = interpolate(pulseP, [0, 0.16, 1], [0, 0.13, 0]);

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE} subtleGridDrift>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={sfxEvents}
        />

        {/* Subtle full-canvas #BEF264 lime pulse wave on toggle flip (f422..452) */}
        {pulseActive && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `radial-gradient(circle at 50% 48%, rgba(190,242,100,${pulseWashAlpha.toFixed(3)}) 0%, rgba(190,242,100,0) 72%)`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: 960,
                height: 960,
                borderRadius: '50%',
                border: `6px solid rgba(190,242,100,${pulseRingAlpha.toFixed(3)})`,
                boxShadow: `0 0 72px rgba(190,242,100,${(pulseRingAlpha * 0.65).toFixed(3)})`,
                transform: `scale(${pulseRingScale.toFixed(3)})`,
              }}
            />
          </AbsoluteFill>
        )}

        <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE} />
        <EditorialCaptions clips={manifest.clips} styleId={STYLE} maxWordsPerPhrase={3} hasChapterPill />

        <Sequence from={ACT1_START} durationInFrames={ACT2_START - ACT1_START}>
          <Act01ConflictToDrop />
        </Sequence>
        <Sequence from={ACT2_START} durationInFrames={ACT3_START - ACT2_START}>
          <Act02ThreeAppTugOfWar />
        </Sequence>
        <Sequence from={ACT3_START} durationInFrames={ACT4_START - ACT3_START}>
          <Act03GreenZoneSnap />
        </Sequence>
        <Sequence from={ACT4_START} durationInFrames={ACT4_CTA_START - ACT4_START}>
          <Act04ExportTrio />
        </Sequence>
        <Sequence from={ACT4_CTA_START} durationInFrames={TOTAL - ACT4_CTA_START}>
          <Act04EndCard />
        </Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/** Explicit opaque #090A0E carbon obsidian grid cover (strictly inside 1:1 & 3:4 IG profile crops) */
export const RFV504TechCover: React.FC = () => (
  <ReelFontLoader>
    <AbsoluteFill
      style={{
        backgroundColor: BG_OBSIDIAN,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Geist, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          width: 920,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 44,
        }}
      >
        {/* Domain Kicker Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 34px',
            borderRadius: 999,
            backgroundColor: SURFACE,
            border: `3px solid ${BORDER}`,
          }}
        >
          <ReelVectorIcon kind="shield" size={32} color={LIME} />
          <span style={{ fontSize: 32, fontWeight: 800, color: LIME, letterSpacing: '0.02em' }}>
            safezonecrop.com
          </span>
        </div>

        {/* High-Contrast Headline on Opaque Obsidian Canvas */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: '0 22px',
            lineHeight: 1.04,
            textAlign: 'center',
          }}
        >
          <span style={{ fontSize: 108, fontWeight: 900, color: INK, letterSpacing: '-0.03em' }}>One</span>
          <span style={{ fontSize: 108, fontWeight: 900, color: LIME, letterSpacing: '-0.03em' }}>Green</span>
          <span style={{ fontSize: 108, fontWeight: 900, color: INK, letterSpacing: '-0.03em' }}>Zone.</span>
        </div>

        {/* 3 Dark-Tech Platform Phones (TikTok, Shorts, Reels) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
          {(
            [
              { kind: 'tiktok', label: 'TIKTOK' },
              { kind: 'shorts', label: 'SHORTS' },
              { kind: 'reels', label: 'REELS' },
            ] as const
          ).map((item) => (
            <div
              key={item.kind}
              style={{
                width: 248,
                height: 360,
                borderRadius: 34,
                backgroundColor: SURFACE,
                border: `4px solid ${LIME}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '26px 22px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ReelVectorIcon kind={item.kind} size={32} color={INK} />
                <span style={{ fontSize: 26, fontWeight: 900, color: INK }}>{item.label}</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 146,
                  borderRadius: 20,
                  backgroundColor: 'rgba(190,242,100,0.18)',
                  border: `3.5px solid ${LIME}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                }}
              >
                <div style={{ width: '68%', height: 14, borderRadius: 7, backgroundColor: LIME }} />
                <div style={{ width: '48%', height: 14, borderRadius: 7, backgroundColor: MUTED }} />
              </div>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: LIME,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ReelVectorIcon kind="check" size={32} color={BG_OBSIDIAN} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  </ReelFontLoader>
);

export const RF_V504_TECH_DURATION = TOTAL;
