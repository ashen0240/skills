import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  AudienceCrowdMatrix,
  ChapterPillBar,
  CleanPromptEndCard,
  CurvedVectorCursor,
  EditorialCaptions,
  GridCoverFrame,
  LiteralColorblindStage,
  MacroZoomCamera,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  SplitCompareStage,
  StudioGridCanvas,
  TactileStampBadge,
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

const wordFrame = (clipIdx: number, needle: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const clean = needle.toLowerCase();
  const match = clip.words.find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, '').includes(clean));
  return match ? match.startFrame : fallback;
};

const C2 = manifest.clips[1]?.startFrame ?? 86;
const C3 = manifest.clips[2]?.startFrame ?? 162;
const C5 = manifest.clips[4]?.startFrame ?? 335;
const C7 = manifest.clips[6]?.startFrame ?? 484;

// 10 manifest-anchored kinetic beat boundaries (each 46-60f, NEVER > 68f)
const B1_START = 0;
const B2_START = wordFrame(0, 'you', 52);
const B3_START = wordFrame(1, 'save', 112) - 4;
const B4_START = C3;
const B5_START = wordFrame(2, 'colorblind', 219) - 3;
const B6_START = wordFrame(3, 'in', 274);
const B7_START = C5 - 1;
const B8_START = wordFrame(5, 'green', 386) + 2;
const B9_START = wordFrame(5, 'now', 439) - 1;
const B10A_START = C7;
const B10B_START = wordFrame(6, 'com', 532) - 2;

const WORD_DELETE_C1 = wordFrame(0, 'delete', 62);
const WORD_RED_C2 = wordFrame(1, 'red', 126);
const WORD_MISS_C3 = wordFrame(2, 'miss', 182);
const WORD_COLORBLIND_C3 = wordFrame(2, 'colorblind', 219);
const WORD_OLIVE_C4 = wordFrame(3, 'olive', 320);
const WORD_BLUE_C6 = wordFrame(5, 'blue', 401);
const WORD_BORDER_C6 = wordFrame(5, 'border', 421);
const WORD_NOBODY_C6 = wordFrame(5, 'nobody', 450);

const WHIP_FRAMES = 9;
const WHIP_DISTANCE = 1100;
const CHAPTER_STEPS = [
  { num: '01', label: 'TEST' },
  { num: '02', label: 'LENS' },
  { num: '03', label: 'FIX' },
  { num: '04', label: 'CHECK' },
];

type WhipDir = 'left' | 'right' | 'up' | 'none';

const CARD_SHELL: React.CSSProperties = {
  width: 860,
  borderRadius: 36,
  backgroundColor: PAPER,
  border: `3.5px solid ${INK}`,
  boxShadow: '0 14px 0 rgba(17,17,17,0.1)',
  position: 'relative',
};

const WhipStageSlot: React.FC<{
  start: number;
  end: number;
  enterDir: WhipDir;
  exitDir: WhipDir;
  children: React.ReactNode;
}> = ({ start, end, enterDir, exitDir, children }) => {
  const frame = useCurrentFrame();
  if (frame < start - 1 || frame > end + WHIP_FRAMES) return null;
  if (exitDir === 'none' && frame >= end) return null;

  const enterP =
    enterDir === 'none'
      ? 1
      : interpolate(frame, [start, start + WHIP_FRAMES], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const exitP =
    exitDir === 'none'
      ? 0
      : interpolate(frame, [end, end + WHIP_FRAMES], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const easeIn = 1 - Math.pow(1 - enterP, 3);
  const easeOut = Math.pow(exitP, 3);
  let tx = 0;
  let ty = 0;
  if (enterDir === 'left') tx += (1 - easeIn) * WHIP_DISTANCE;
  if (enterDir === 'right') tx -= (1 - easeIn) * WHIP_DISTANCE;
  if (enterDir === 'up') ty += (1 - easeIn) * WHIP_DISTANCE;
  if (exitDir === 'left') tx -= easeOut * WHIP_DISTANCE;
  if (exitDir === 'right') tx += easeOut * WHIP_DISTANCE;
  if (exitDir === 'up') ty -= easeOut * WHIP_DISTANCE;

  const whipPulse = Math.max(
    enterDir === 'none' ? 0 : Math.sin(enterP * Math.PI),
    exitDir === 'none' ? 0 : Math.sin(exitP * Math.PI)
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        top: 44,
        width: 912,
        height: 984,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, ${ty}px, 0)`,
        filter: whipPulse > 0.02 ? `blur(${(whipPulse * 8).toFixed(2)}px)` : 'none',
      }}
    >
      {children}
    </div>
  );
};

const ChunkyActionButton: React.FC<{
  label: string;
  bg: string;
  color?: string;
  border?: string;
  icon: 'check' | 'alert';
  width?: number;
  height?: number;
  scale?: number;
  shadowOffset?: number;
}> = ({ label, bg, color = PAPER, border = `3.5px solid ${INK}`, icon, width = 360, height = 132, scale = 1, shadowOffset = 8 }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 28,
      backgroundColor: bg,
      border,
      boxShadow: `0 ${shadowOffset}px 0 ${INK}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 18,
      transform: `scale(${scale})`,
    }}
  >
    <ReelVectorIcon kind={icon} size={40} color={color} strokeWidth={2.8} />
    <span style={{ fontFamily: 'Geist, sans-serif', fontSize: 44, fontWeight: 700, letterSpacing: '-0.02em', color }}>
      {label}
    </span>
  </div>
);

const Act1ReflexCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const remaining = Math.max(0.4, 2.0 - (frame / 30) * 0.92).toFixed(1);
  const progress = interpolate(frame, [0, B2_START], [1, 0.25], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        ...CARD_SHELL,
        padding: '54px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 44,
        transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '16px 34px',
          borderRadius: 999,
          backgroundColor: SURFACE,
          border: `3px solid ${INK}`,
        }}
      >
        <ReelVectorIcon kind="clock" size={34} color={INK} strokeWidth={2.5} />
        <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: 46, fontWeight: 700, color: INK, fontVariantNumeric: 'tabular-nums' }}>
          {remaining}s
        </span>
      </div>
      <div style={{ width: '100%', height: 16, borderRadius: 999, backgroundColor: SURFACE, border: `2.5px solid ${INK}`, overflow: 'hidden' }}>
        <div style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: INK }} />
      </div>
      <div style={{ display: 'flex', gap: 28, width: '100%', justifyContent: 'center' }}>
        <ChunkyActionButton label="SAVE" bg={EDITORIAL_GREEN} icon="check" />
        <ChunkyActionButton label="DELETE" bg={CRIMSON} icon="alert" />
      </div>
      <CurvedVectorCursor fromX={720} fromY={410} toX={255} toY={325} moveStartFrame={12} moveDurationFrames={22} clickFrame={38} accentColor={INK} />
    </div>
  );
};

const Act1MacroLoupe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panToSave = spring({ frame: Math.max(0, frame - C2), fps, config: { damping: 16, stiffness: 160 } });
  const hazardShake = frame >= WORD_DELETE_C1 && frame < WORD_DELETE_C1 + 14 ? Math.sin((frame - WORD_DELETE_C1) * 1.9) * 10 : 0;
  const shiftX = interpolate(panToSave, [0, 1], [-220, 220]) + hazardShake;

  return (
    <div style={{ ...CARD_SHELL, height: 620, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', gap: 72, transform: `translateX(${shiftX}px) scale(1.42)` }}>
        <ChunkyActionButton label="SAVE" bg={EDITORIAL_GREEN} icon="check" width={360} height={140} />
        <ChunkyActionButton label="DELETE" bg={CRIMSON} icon="alert" width={360} height={140} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 32,
          left: 36,
          padding: '10px 24px',
          borderRadius: 999,
          backgroundColor: frame >= C2 ? EDITORIAL_GREEN : CRIMSON,
          border: `3px solid ${INK}`,
          fontFamily: 'Geist Mono, monospace',
          fontSize: 28,
          fontWeight: 700,
          color: PAPER,
        }}
      >
        {frame >= C2 ? 'GREEN · SAVE' : 'RED · DELETE'}
      </div>
    </div>
  );
};

const SplitButtonCard: React.FC<{ label: string; bg: string; icon: 'check' | 'alert' }> = ({ label, bg, icon }) => (
  <div style={{ borderRadius: 34, backgroundColor: PAPER, border: `3.5px solid ${INK}`, padding: '56px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
    <div style={{ width: 96, height: 96, borderRadius: 999, backgroundColor: bg, border: `3.5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ReelVectorIcon kind={icon} size={48} color={PAPER} strokeWidth={3} />
    </div>
    <ChunkyActionButton label={label} bg={bg} icon={icon} width={340} height={118} />
  </div>
);

const Act2LensSweep: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lensProgress = spring({ frame: Math.max(0, frame - WORD_COLORBLIND_C3), fps, config: { damping: 20, stiffness: 85 } });
  const zoom = spring({ frame: Math.max(0, frame - B5_START), fps, config: { damping: 18, stiffness: 120 } });

  return (
    <div style={{ width: '100%', position: 'relative', transform: `scale(${interpolate(zoom, [0, 1], [1.0, 1.08])})` }}>
      <LiteralColorblindStage lensProgress={frame >= WORD_COLORBLIND_C3 ? lensProgress : 0} fixProgress={0} styleId={STYLE_ID} />
      {frame >= WORD_MISS_C3 && frame < WORD_COLORBLIND_C3 && (
        <div style={{ position: 'absolute', top: 24, right: 34 }}>
          <TactileStampBadge text="EASY?" angleDeg={-5} variant="accent" slamFrame={WORD_MISS_C3} styleId={STYLE_ID} />
        </div>
      )}
    </div>
  );
};

const Act3CrowdAndOlive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mergeP = spring({ frame: Math.max(0, frame - WORD_OLIVE_C4), fps, config: { damping: 16, stiffness: 150 } });
  const btnScale = 1 + Math.sin(mergeP * Math.PI) * 0.05;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
      <AudienceCrowdMatrix badgeLabel="1 IN 12 MEN" totalCount={12} activeCount={1} counterLabel="COLORBLIND" counterValue="1 / 12" styleId={STYLE_ID} startFrame={B6_START} />
      <div style={{ ...CARD_SHELL, borderRadius: 32, padding: '34px 36px', display: 'flex', justifyContent: 'center', gap: 28 }}>
        <ChunkyActionButton label="SAVE" bg={OLIVE_LEFT} icon="check" width={365} height={122} scale={btnScale} />
        <ChunkyActionButton label="DELETE" bg={OLIVE_RIGHT} icon="alert" width={365} height={122} scale={btnScale} />
      </div>
    </div>
  );
};

const Act3CoinFlipLoupe: React.FC = () => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - B7_START);
  const wobble = Math.sin(local * 0.35) * 28;
  const cursorX = 430 + Math.sin(local * 0.28) * 195;

  return (
    <div style={{ ...CARD_SHELL, height: 640, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ padding: '14px 36px', borderRadius: 999, backgroundColor: INK, fontFamily: 'Geist Mono, monospace', fontSize: 38, fontWeight: 700, color: PAPER, letterSpacing: '0.04em' }}>
        50 / 50 COIN FLIP
      </div>
      <div style={{ display: 'flex', gap: 32, transform: `translateX(${wobble * 0.25}px) scale(1.06)` }}>
        <ChunkyActionButton label="SAVE" bg={OLIVE_LEFT} icon="check" width={345} height={134} />
        <ChunkyActionButton label="DELETE" bg={OLIVE_RIGHT} icon="alert" width={345} height={134} />
      </div>
      <CurvedVectorCursor fromX={240} fromY={440} toX={cursorX} toY={370} moveStartFrame={B7_START} moveDurationFrames={20} accentColor={INK} />
    </div>
  );
};

const Act3LiveHealStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blueP = spring({ frame: Math.max(0, frame - WORD_BLUE_C6), fps, config: { damping: 16, stiffness: 135 } });
  const borderP = spring({ frame: Math.max(0, frame - WORD_BORDER_C6), fps, config: { damping: 14, stiffness: 180 } });
  const combinedFix = frame < WORD_BLUE_C6 ? 0 : Math.min(1, blueP * 0.65 + borderP * 0.35);

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      <LiteralColorblindStage lensProgress={1} fixProgress={combinedFix} styleId={STYLE_ID} />
      {frame >= WORD_BORDER_C6 && (
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(borderP, [0, 1], [0.82, 1])})`,
            padding: '12px 30px',
            borderRadius: 999,
            backgroundColor: ROYAL_BLUE,
            border: `4px solid ${INK}`,
            boxShadow: `0 6px 0 ${INK}`,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 28,
            fontWeight: 700,
            color: PAPER,
          }}
        >
          BLUE + BOLD BORDER
        </div>
      )}
    </div>
  );
};

const Act3VerifiedPair: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clickPop = spring({ frame: Math.max(0, frame - WORD_NOBODY_C6), fps, config: { damping: 14, stiffness: 180 } });

  return (
    <div style={{ ...CARD_SHELL, padding: '60px 44px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 28, width: '100%', justifyContent: 'center' }}>
        <ChunkyActionButton label="SAVE" bg={ROYAL_BLUE} color={PAPER} border={`4.5px solid ${INK}`} icon="check" width={365} height={138} scale={1 + Math.sin(clickPop * Math.PI) * 0.06} />
        <ChunkyActionButton label="DELETE" bg={PAPER} color={INK} border={`4.5px solid ${INK}`} icon="alert" width={365} height={138} shadowOffset={4} />
      </div>
      <TactileStampBadge text="ZERO GUESSING" angleDeg={-3} variant="success" slamFrame={WORD_NOBODY_C6 + 6} styleId={STYLE_ID} />
      <CurvedVectorCursor fromX={680} fromY={350} toX={245} toY={135} moveStartFrame={B9_START + 2} moveDurationFrames={14} clickFrame={WORD_NOBODY_C6} accentColor={ROYAL_BLUE} />
    </div>
  );
};

export const RFV505SplitHue: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapter = frame < B4_START ? 0 : frame < B7_START ? 1 : frame < B10A_START ? 2 : 3;
  const sfxEvents = [
    { frame: B2_START, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: WORD_COLORBLIND_C3, sfx: 'whoosh' as const, volume: 0.13 },
    { frame: WORD_BLUE_C6, sfx: 'pop' as const, volume: 0.13 },
    { frame: WORD_NOBODY_C6, sfx: 'click' as const, volume: 0.12 },
    { frame: B10A_START, sfx: 'pop' as const, volume: 0.12 },
  ];

  return (
    <ReelFontLoader>
      <AbsoluteFill>
        <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
          <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE_ID} top={280} />
          <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={4} hasChapterPill />

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 480,
              width: 1080,
              height: 1060,
              overflow: 'hidden',
            }}
          >
            <WhipStageSlot start={B1_START} end={B2_START} enterDir="none" exitDir="left">
              <Act1ReflexCard />
            </WhipStageSlot>
            <WhipStageSlot start={B2_START} end={B3_START} enterDir="left" exitDir="left">
              <Act1MacroLoupe />
            </WhipStageSlot>
            <WhipStageSlot start={B3_START} end={B4_START} enterDir="left" exitDir="right">
              <SplitCompareStage
                initialFocus="left"
                switchFocusFrame={WORD_RED_C2}
                gap={28}
                left={<SplitButtonCard label="SAVE" bg={EDITORIAL_GREEN} icon="check" />}
                right={<SplitButtonCard label="DELETE" bg={CRIMSON} icon="alert" />}
              />
            </WhipStageSlot>
            <WhipStageSlot start={B4_START} end={B6_START} enterDir="right" exitDir="left">
              <Act2LensSweep />
            </WhipStageSlot>
            <WhipStageSlot start={B6_START} end={B7_START} enterDir="left" exitDir="left">
              <Act3CrowdAndOlive />
            </WhipStageSlot>
            <WhipStageSlot start={B7_START} end={B8_START} enterDir="left" exitDir="right">
              <Act3CoinFlipLoupe />
            </WhipStageSlot>
            <WhipStageSlot start={B8_START} end={B9_START} enterDir="right" exitDir="left">
              <Act3LiveHealStage />
            </WhipStageSlot>
            <WhipStageSlot start={B9_START} end={B10A_START} enterDir="left" exitDir="right">
              <Act3VerifiedPair />
            </WhipStageSlot>
            <WhipStageSlot start={B10A_START} end={manifest.totalFrames + 20} enterDir="right" exitDir="none">
              <MacroZoomCamera zoomStartFrame={B10B_START} targetScale={1.08} panX={0} panY={-12}>
                <CleanPromptEndCard
                  domain={CANONICAL_DOMAIN}
                  tagline="Instant colorblind contrast check"
                  chips={[
                    { icon: 'eye', label: '1-in-12 Lens' },
                    { icon: 'sliders', label: 'Safe Pairs' },
                    { icon: 'check', label: 'Zero Guess' },
                  ]}
                  styleId={STYLE_ID}
                  enterFrame={B10A_START}
                />
              </MacroZoomCamera>
            </WhipStageSlot>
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

export const RFV505SplitHueCover: React.FC = () => (
  <ReelFontLoader>
    <GridCoverFrame
      kicker="2-SECOND EYE TEST"
      headline="Save or Delete"
      accentWord="Without Guessing"
      styleId={STYLE_ID}
      visualNode={
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
          <div style={{ display: 'flex', gap: 22 }}>
            <ChunkyActionButton label="SAVE" bg={ROYAL_BLUE} color={PAPER} border={`4px solid ${INK}`} icon="check" width={320} height={116} />
            <ChunkyActionButton label="DELETE" bg={PAPER} color={INK} border={`4px solid ${INK}`} icon="alert" width={320} height={116} />
          </div>
          <div style={{ padding: '12px 28px', borderRadius: 999, backgroundColor: SURFACE, border: `2.5px solid ${BORDER_MUTED}`, fontFamily: 'Geist Mono, monospace', fontSize: 28, fontWeight: 700, color: INK }}>
            {CANONICAL_DOMAIN}
          </div>
        </div>
      }
    />
  </ReelFontLoader>
);

export default RFV505SplitHue;
