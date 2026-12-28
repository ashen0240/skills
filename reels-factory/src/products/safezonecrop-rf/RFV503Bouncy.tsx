import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ChapterPillBar,
  CleanPromptEndCard,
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

// 12 manifest-anchored kinetic beats (every outer camera framing 46..60f, strictly <= 68f)
const B = {
  b1End: wordFrame(0, 'Reel', 56), // 0..56 (56f)
  b2End: wordFrame(1, 'headline', 120) - 4, // 56..116 (60f)
  act2: manifest.clips[2].startFrame, // 116..172 (56f)
  b4End: manifest.clips[3].startFrame, // 172..230 (58f)
  b5End: wordFrame(3, 'slices', 290), // 230..290 (60f)
  b6End: manifest.clips[4].startFrame, // 290..336 (46f)
  b7End: wordFrame(4, 'typos', 394), // 336..394 (58f)
  act3: wordFrame(5, 'smart', 440), // 394..440 (46f)
  b9End: manifest.clips[6].startFrame - 9, // 440..498 (58f)
  act4: wordFrame(6, 'Safe', 557), // 498..557 (59f)
  b11End: wordFrame(6, 'Safe', 557) + 48, // 557..605 (48f) -> 605..651 (46f)
};

const W = {
  stole: wordFrame(0, 'stole', 24),
  taps: wordFrame(2, 'taps', 196),
  profile: wordFrame(2, 'profile', 210),
  crops: wordFrame(3, 'crops', 256),
  slices: wordFrame(3, 'slices', 290),
  typos: wordFrame(4, 'typos', 394),
  hug: wordFrame(5, 'hug', 466),
};

const CHAPTER_STEPS = [
  { num: '01', label: 'COVER' },
  { num: '02', label: 'CROP' },
  { num: '03', label: 'CENTER' },
  { num: '04', label: 'SAFE' },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const whipOffset = (
  frame: number,
  fps: number,
  enterFrame: number,
  exitFrame: number,
  dir: 'left' | 'up' | 'right' = 'left',
): { x: number; y: number; blur: number } => {
  const inP =
    enterFrame <= 0
      ? 1
      : frame < enterFrame
        ? 0
        : spring({ frame: frame - enterFrame, fps, config: { damping: 16, stiffness: 210, mass: 0.7 } });
  const outP =
    exitFrame >= 9999 || frame < exitFrame
      ? 0
      : spring({ frame: frame - exitFrame, fps, config: { damping: 16, stiffness: 210, mass: 0.7 } });
  const sign = dir === 'right' ? -1 : 1;
  const dist = (1 - inP) * 1020 * sign - outP * 1020 * sign;
  const pulse = Math.max(4 * inP * (1 - inP), 4 * outP * (1 - outP));
  return { x: dir === 'up' ? 0 : dist, y: dir === 'up' ? dist : 0, blur: Math.min(6, pulse * 6) };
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

const stageWrap = (w: { x: number; y: number; blur: number }, extraX = 0, scale = 1): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 24,
  transform: `translate3d(${w.x + extraX}px, ${w.y}px, 0) scale(${scale})`,
  filter: w.blur > 0.2 ? `blur(${w.blur}px)` : undefined,
});

const loupeBox: React.CSSProperties = {
  width: 820,
  height: 760,
  borderRadius: 36,
  border: `4.5px solid ${INK}`,
  background: CARD,
  overflow: 'hidden',
  position: 'relative',
  boxShadow: '0 16px 0 rgba(24,24,27,0.12)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

// ACT 1 (0..172): 3 distinct beats (56f, 60f, 56f) — bold 9:16 magazine cover
const Act1MagazineCover: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whip = whipOffset(frame, fps, 0, B.act2, 'left');
  const teaseP =
    frame >= W.stole && frame < B.b1End
      ? spring({ frame: frame - W.stole, fps, config: { damping: 12, stiffness: 180 } })
      : 0;
  const snapBack =
    frame >= B.b1End ? spring({ frame: frame - B.b1End, fps, config: { damping: 13, stiffness: 160 } }) : 0;
  const shutterH = frame < B.b1End ? teaseP * 175 : (1 - snapBack) * 175;
  const loupeIn =
    frame >= B.b2End ? spring({ frame: frame - B.b2End, fps, config: { damping: 14, stiffness: 170 } }) : 0;

  if (frame >= B.b2End) {
    return (
      <div style={stageWrap(whip)}>
        <div style={loupeBox}>
          <div style={{ transform: `scale(${1 + loupeIn * 0.52})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <div style={{ padding: '10px 26px', borderRadius: 999, background: ACCENT, color: CARD, fontSize: 28, fontWeight: 800 }}>
              9:16 FULL
            </div>
            <div style={{ position: 'relative', border: `3.5px dashed ${ACCENT}`, borderRadius: 16, padding: '22px 34px', background: PAPER, textAlign: 'center' }}>
              <FigmaHandles />
              <div style={{ fontSize: 54, fontWeight: 900, color: INK, lineHeight: 1.05 }}>SHIP FAST</div>
              <div style={{ fontSize: 42, fontWeight: 800, color: ACCENT, lineHeight: 1.1 }}>BUILD BOLD</div>
            </div>
          </div>
          <div style={{ position: 'absolute', right: 34, bottom: 34 }}>
            <TactileStampBadge text="SPOTLESS" angleDeg={-5} variant="accent" slamFrame={B.b2End + 16} styleId={STYLE_ID} />
          </div>
        </div>
      </div>
    );
  }

  const cardScale = frame < B.b1End ? 0.96 + teaseP * 0.04 : 0.94 + snapBack * 0.08;
  return (
    <div style={stageWrap(whip)}>
      <div
        style={{
          width: 490,
          height: 850,
          borderRadius: 42,
          border: `5px solid ${INK}`,
          background: CARD,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 18px 0 rgba(24,24,27,0.12)',
          transform: `scale(${cardScale})`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 36,
        }}
      >
        <div style={{ position: 'relative', border: `3.5px solid ${ACCENT}`, borderRadius: 16, padding: '18px 20px', background: PAPER, textAlign: 'center' }}>
          <FigmaHandles />
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.05 }}>HOW TO SCALE</div>
        </div>

        <div style={{ flex: 1, margin: '24px 0', borderRadius: 24, background: CREAM, border: `3px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <div style={{ width: 112, height: 112, borderRadius: 28, background: ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ReelVectorIcon kind="spark" size={58} color={CARD} strokeWidth={2.6} />
          </div>
          <div style={{ width: 240, height: 18, borderRadius: 999, background: INK }} />
          <div style={{ width: 170, height: 14, borderRadius: 999, background: MUTED }} />
        </div>

        <div style={{ background: INK, borderRadius: 16, padding: '18px 20px', textAlign: 'center', fontSize: 40, fontWeight: 900, color: CARD }}>
          FULL GUIDE
        </div>

        {shutterH > 2 && (
          <>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: shutterH, background: 'rgba(24,24,27,0.84)', borderBottom: `5px dashed ${ACCENT}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 900, color: ACCENT }}>CUT OFF</span>
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: shutterH, background: 'rgba(24,24,27,0.84)', borderTop: `5px dashed ${ACCENT}`, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 900, color: ACCENT }}>CUT OFF</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ACT 2A (172..230, 58f): Profile Tab Tap Twist
const Act2ProfileTap: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whip = whipOffset(frame, fps, B.act2, B.b4End, 'left');
  const tapP = frame >= W.taps ? spring({ frame: frame - W.taps, fps, config: { damping: 11, stiffness: 220 } }) : 0;
  const profilePop = frame >= W.profile ? spring({ frame: frame - W.profile, fps, config: { damping: 14, stiffness: 180 } }) : 0;

  return (
    <div style={stageWrap(whip)}>
      <div style={{ width: 780, borderRadius: 36, border: `4px solid ${INK}`, background: CARD, padding: 36, boxShadow: '0 16px 0 rgba(24,24,27,0.10)', display: 'flex', flexDirection: 'column', gap: 28, transform: `scale(${0.92 + profilePop * 0.08})` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ width: 116, height: 116, borderRadius: '50%', background: ACCENT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + tapP * 0.08})` }}>
            <ReelVectorIcon kind="users" size={54} color={CARD} strokeWidth={2.5} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: INK }}>CREATOR PROFILE</div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ width: 160, height: 18, borderRadius: 999, background: INK }} />
              <div style={{ width: 110, height: 18, borderRadius: 999, background: CREAM }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, padding: 14, borderRadius: 24, background: CREAM, border: `3px solid ${INK}` }}>
          <div style={{ flex: 1, height: 86, borderRadius: 16, background: CARD, border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: 0.55 }}>
            <ReelVectorIcon kind="reels" size={38} color={INK} />
            <span style={{ fontSize: 30, fontWeight: 800, color: INK }}>REELS</span>
          </div>
          <div style={{ flex: 1, height: 86, borderRadius: 16, background: tapP > 0.2 ? ACCENT : CARD, border: `3.5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, transform: `scale(${1 - tapP * 0.06 + profilePop * 0.08})` }}>
            <ReelVectorIcon kind="layers" size={38} color={tapP > 0.2 ? CARD : INK} />
            <span style={{ fontSize: 30, fontWeight: 900, color: tapP > 0.2 ? CARD : INK }}>1:1 GRID</span>
          </div>
        </div>
      </div>

      <CurvedVectorCursor fromX={240} fromY={760} toX={650} toY={585} moveStartFrame={B.act2 + 4} moveDurationFrames={18} clickFrame={W.taps} accentColor={ACCENT} hideAfterFrame={B.b4End - 4} />
    </div>
  );
};

// ACT 2B (230..336): Beat 5 (60f) Square Guillotine + Beat 6 (46f) Macro Slice Loupe
const Act2SquareGuillotine: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whip = whipOffset(frame, fps, B.b4End, B.b6End, 'up');
  const cropP = frame >= W.crops ? spring({ frame: frame - W.crops, fps, config: { damping: 12, stiffness: 190 } }) : 0;
  const sliceP = frame >= W.slices ? spring({ frame: frame - W.slices, fps, config: { damping: 11, stiffness: 210 } }) : 0;

  if (frame >= B.b5End) {
    const shearY = sliceP * 92;
    const shearRot = sliceP * 7;
    return (
      <div style={stageWrap(whip)}>
        <div style={{ ...loupeBox, gap: 20 }}>
          <div style={{ padding: '16px 40px', borderRadius: 18, background: CREAM, border: `3.5px dashed ${DANGER}`, transform: `translateY(${-shearY}px) rotate(${-shearRot}deg)`, opacity: Math.max(0.28, 1 - sliceP * 0.65) }}>
            <span style={{ fontSize: 46, fontWeight: 900, color: DANGER }}>HOW TO...</span>
          </div>
          <div style={{ width: 560, height: 300, borderRadius: 24, border: `6px solid ${ACCENT}`, background: PAPER, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <FigmaHandles color={ACCENT} />
            <div style={{ fontSize: 32, fontWeight: 900, color: ACCENT }}>1:1 SQUARE CROP</div>
            <div style={{ fontSize: 54, fontWeight: 900, color: INK }}>...SCAL...</div>
          </div>
          <div style={{ padding: '16px 40px', borderRadius: 18, background: INK, border: `3.5px dashed ${DANGER}`, transform: `translateY(${shearY}px) rotate(${shearRot}deg)`, opacity: Math.max(0.28, 1 - sliceP * 0.65) }}>
            <span style={{ fontSize: 44, fontWeight: 900, color: CARD }}>...GUIDE</span>
          </div>
        </div>
      </div>
    );
  }

  const clampH = interpolate(cropP, [0, 1], [0, 210]);
  return (
    <div style={stageWrap(whip)}>
      <div style={{ width: 490, height: 850, borderRadius: 42, border: `5px solid ${INK}`, background: CARD, position: 'relative', overflow: 'hidden', boxShadow: '0 18px 0 rgba(24,24,27,0.12)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 34 }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: INK, textAlign: 'center' }}>HOW TO SCALE</div>
        <div style={{ height: 410, borderRadius: 24, border: `5px solid ${ACCENT}`, background: PAPER, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <FigmaHandles />
          <ReelVectorIcon kind="crop" size={64} color={ACCENT} strokeWidth={2.5} />
          <div style={{ fontSize: 36, fontWeight: 900, color: INK }}>1:1 SQUARE</div>
        </div>
        <div style={{ background: INK, borderRadius: 16, padding: '16px 20px', textAlign: 'center', fontSize: 42, fontWeight: 900, color: CARD }}>FULL GUIDE</div>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: clampH, background: 'rgba(24,24,27,0.88)', borderBottom: `6px solid ${ACCENT}` }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: clampH, background: 'rgba(24,24,27,0.88)', borderTop: `6px solid ${ACCENT}` }} />
      </div>
    </div>
  );
};

// ACT 2C & ACT 3 (336..557): 6-Tile Grid -> Typo Zoom -> LIVE Burnt-Orange Center Square Wave -> Verified 6/6
const ProfileGridCard: React.FC<{
  frame: number;
  fps: number;
  whip: { x: number; y: number; blur: number };
  showFixWave: boolean;
}> = ({ frame, fps, whip, showFixWave }) => {
  const verifiedPush =
    showFixWave && frame >= B.b9End
      ? spring({ frame: frame - B.b9End, fps, config: { damping: 16, stiffness: 120 } })
      : 0;
  const tileFix = [0, 1, 2, 3, 4, 5].map((i) => {
    if (!showFixWave) return 0;
    const start = W.hug + i * 4;
    return frame < start ? 0 : clamp01(spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 200 } }));
  });
  const fixedCount = tileFix.filter((v) => v > 0.5).length;

  return (
    <div style={stageWrap(whip)}>
      <div style={{ width: 856, borderRadius: 38, border: `4.5px solid ${INK}`, background: CARD, padding: 32, boxShadow: '0 16px 0 rgba(24,24,27,0.12)', display: 'flex', flexDirection: 'column', gap: 24, transform: `scale(${1 + verifiedPush * 0.07})` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: INK }}>PROFILE GRID</div>
          <div style={{ padding: '10px 24px', borderRadius: 999, background: fixedCount === 6 ? ACCENT : DANGER, color: CARD, fontSize: 30, fontWeight: 900 }}>
            {fixedCount}/6 SAFE
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          {tileFix.map((fix, i) => {
            const wavePop =
              showFixWave && frame >= W.hug + i * 4
                ? spring({ frame: frame - (W.hug + i * 4), fps, config: { damping: 9, stiffness: 230 } })
                : 0;
            const barColor = fix > 0.5 ? INK : DANGER;
            return (
              <div key={i} style={{ height: 244, borderRadius: 22, border: `4px solid ${fix > 0.5 ? ACCENT : INK}`, background: fix > 0.5 ? PAPER : CREAM, position: 'relative', overflow: 'hidden', transform: `scale(${1 + Math.sin(Math.min(1, wavePop) * Math.PI) * 0.08})` }}>
                <div style={{ position: 'absolute', inset: 28, borderRadius: 14, border: `4px solid ${ACCENT}`, background: 'rgba(234,88,12,0.10)', opacity: fix, transform: `scale(${0.65 + fix * 0.35})` }} />
                <div style={{ position: 'absolute', left: 34, right: 34, top: interpolate(fix, [0, 1], [-18, 48]), height: 30, borderRadius: 8, background: barColor }} />
                <div style={{ position: 'absolute', left: 52, right: 52, top: 94, height: 18, borderRadius: 999, background: fix > 0.5 ? ACCENT : MUTED }} />
                <div style={{ position: 'absolute', left: 40, right: 40, top: interpolate(fix, [0, 1], [198, 128]), height: 28, borderRadius: 8, background: barColor }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Act2And3ProfileGrid: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const shake = frame >= W.typos && frame < W.typos + 12 ? Math.sin((frame - W.typos) * 1.9) * 10 : 0;

  return (
    <>
      {frame < B.b7End + 14 && (
        <ProfileGridCard
          frame={frame}
          fps={fps}
          whip={whipOffset(frame, fps, B.b6End, B.b7End, 'left')}
          showFixWave={false}
        />
      )}
      {frame >= B.b7End && frame < B.act3 + 14 && (
        <div style={stageWrap(whipOffset(frame, fps, B.b7End, B.act3, 'left'), shake)}>
          <div style={{ ...loupeBox, justifyContent: 'space-between', padding: 36 }}>
            <div style={{ fontSize: 34, fontWeight: 900, color: DANGER }}>SLICED TILE #1</div>
            <div style={{ width: 520, height: 520, borderRadius: 26, border: `5px solid ${INK}`, background: PAPER, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 64, fontWeight: 900, color: INK, textAlign: 'center', transform: 'translateY(-30px)' }}>SHIP FAST</div>
              <div style={{ alignSelf: 'center' }}>
                <TactileStampBadge text="TYPO!" angleDeg={-6} variant="danger" slamFrame={W.typos + 4} styleId={STYLE_ID} />
              </div>
              <div style={{ fontSize: 60, fontWeight: 900, color: ACCENT, textAlign: 'center', transform: 'translateY(28px)' }}>NO FLUFF</div>
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, color: MUTED }}>BOTH ENDS CHOPPED</div>
          </div>
        </div>
      )}
      {frame >= B.act3 && (
        <ProfileGridCard
          frame={frame}
          fps={fps}
          whip={whipOffset(frame, fps, B.act3, B.act4, 'left')}
          showFixWave
        />
      )}
    </>
  );
};

// ACT 4 (557..651): End-Only Reveal of safezonecrop.com (MEDIUM_SELL) with 2 kinetic beats (48f + 46f)
const Act4EndReveal: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const whip = whipOffset(frame, fps, B.act4, 9999, 'left');
  const beat12P = frame >= B.b11End ? spring({ frame: frame - B.b11End, fps, config: { damping: 13, stiffness: 170 } }) : 0;

  return (
    <div style={stageWrap(whip, 0, 1 + beat12P * 0.05)}>
      <CleanPromptEndCard
        domain="safezonecrop.com"
        tagline="Preview your 1:1 grid before you post"
        chips={[
          { icon: 'crop', label: '1:1 Square' },
          { icon: 'layers', label: '6-Tile Grid' },
          { icon: 'check', label: 'Free Preview' },
        ]}
        styleId={STYLE_ID}
        enterFrame={B.act4}
      />
      {frame >= B.b11End && (
        <TactileStampBadge text="GRID SAFE" angleDeg={-4} variant="accent" slamFrame={B.b11End} styleId={STYLE_ID} />
      )}
    </div>
  );
};

export const RFV503Bouncy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeChapter = frame < B.act2 ? 0 : frame < B.act3 ? 1 : frame < B.act4 ? 2 : 3;

  const sfxEvents = [
    { frame: W.stole, sfx: 'pop' as const, volume: 0.13 },
    { frame: W.taps, sfx: 'click' as const, volume: 0.14 },
    { frame: W.slices, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: W.hug, sfx: 'pop' as const, volume: 0.13 },
    { frame: B.act4, sfx: 'whoosh' as const, volume: 0.12 },
  ];

  return (
    <ReelFontLoader>
      <AbsoluteFill>
        <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
          <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE_ID} top={276} />
          <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={4} hasChapterPill />
          <div style={{ position: 'absolute', left: 84, top: 524, width: 912, height: 984 }}>
            {frame < B.act2 + 14 && <Act1MagazineCover frame={frame} fps={fps} />}
            {frame >= B.act2 && frame < B.b4End + 14 && <Act2ProfileTap frame={frame} fps={fps} />}
            {frame >= B.b4End && frame < B.b6End + 14 && <Act2SquareGuillotine frame={frame} fps={fps} />}
            {frame >= B.b6End && frame < B.act4 + 14 && <Act2And3ProfileGrid frame={frame} fps={fps} />}
            {frame >= B.act4 && <Act4EndReveal frame={frame} fps={fps} />}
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
        <div style={{ width: 560, padding: 28, borderRadius: 30, border: `4.5px solid ${INK}`, background: CARD, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, boxShadow: '0 14px 0 rgba(24,24,27,0.12)' }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ height: 132, borderRadius: 16, border: `3.5px solid ${i >= 3 ? ACCENT : INK}`, background: i >= 3 ? PAPER : CREAM, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 96, height: 22, borderRadius: 6, background: i >= 3 ? ACCENT : DANGER, transform: i >= 3 ? 'none' : 'translateY(-54px)' }} />
            </div>
          ))}
        </div>
      }
    />
  </ReelFontLoader>
);
