import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import manifest from './v5-04-tech-multiapp-audio-manifest.json';
import {
  BlueprintPhoneFrame, ChapterPillBar, CleanPromptEndCard, CrispBrowserCard, CurvedVectorCursor,
  EditorialCaptions, GridCoverFrame, LiteralSocialPhoneStage, ReelFontLoader, ReelSoundtrack,
  ReelVectorIcon, SceneFrame, SegmentedPlatformPills, SpotlightOverlay, StudioGridCanvas,
  TactileStampBadge, TactileTogglePill,
} from '../../shared';

const STYLE = 'tech' as const;
const LIME = '#BEF264';
const DANGER = '#EF4444';
const SURFACE = '#12161D';
const BORDER = '#272E38';
const INK = '#F8FAFC';

type WordEntry = { word: string; startFrame: number; endFrame: number };
type ClipEntry = { startFrame: number; durationInFrames: number; words?: WordEntry[] };

const wordAt = (clip: ClipEntry, needle: string, fallback = 0): number => {
  const clean = needle.toLowerCase();
  const hit = clip.words?.find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, '').includes(clean));
  return hit ? hit.startFrame : clip.startFrame + fallback;
};

const [c0, c1, c2, c3, c4, c5, c6] = manifest.clips as ClipEntry[];

// 13 manifest-anchored kinetic beats — every outer camera framing strictly 47..62 frames
const T0 = 0;
const T1 = wordAt(c0, 'over', 50) + 6; // 58 (58f)
const T2 = wordAt(c1, 'crop', 40); // 110 (52f)
const T3 = c2.startFrame + 15; // 166 (56f)
const T4 = wordAt(c2, 'shorts', 63); // 214 (48f)
const T5 = c3.startFrame; // 265 (51f)
const T6 = wordAt(c3, 'reels', 48); // 313 (48f)
const T7 = c4.startFrame; // 363 (50f)
const T8 = c5.startFrame; // 422 (59f)
const T9 = wordAt(c5, 'one', 57); // 479 (57f)
const T10 = wordAt(c5, 'drag', 93) + 11; // 526 (47f)
const T11 = wordAt(c6, 'export', 32) - 2; // 580 (54f)
const T12 = wordAt(c6, 'dot', 90) + 2; // 642 (62f)
const TOTAL = manifest.totalFrames; // 704 (final beat 62f)

const CHAPTER_STEPS = [
  { num: '01', label: 'CONFLICT' },
  { num: '02', label: 'TUG-OF-WAR' },
  { num: '03', label: 'GREEN ZONE' },
  { num: '04', label: 'EXPORT' },
];

/** Full-opacity 1100px directional velocity whip-pan wrapper (zero ghost dissolves) */
const WhipStage: React.FC<{ dir?: 'left' | 'right' | 'up'; dur: number; children: React.ReactNode }> = ({
  dir = 'left',
  dur,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enterP = spring({ frame, fps, config: { damping: 18, stiffness: 220, mass: 0.7 } });
  const exitP = frame > dur - 8 ? interpolate(frame, [dur - 8, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const shift = (1 - enterP) * 1100 - exitP * 1100;
  const tx = dir === 'left' ? shift : dir === 'right' ? -shift : 0;
  const ty = dir === 'up' ? shift : 0;
  const whipPulse = Math.max(Math.abs(1 - enterP), exitP);
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, ${ty}px, 0)`,
        filter: whipPulse > 0.04 ? `blur(${(whipPulse * 8).toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </div>
  );
};

/** Beat 1 (0..58): One 9:16 clip pulled 3 ways by TikTok, Shorts, Reels */
const Beat01TugHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tug = spring({ frame: Math.max(0, frame - wordAt(c0, 'three', 24)), fps, config: { damping: 11, stiffness: 180 } });
  const fightStart = wordAt(c0, 'fighting', 42);
  const shake = frame >= fightStart ? Math.sin((frame - fightStart) * 1.9) * 10 : 0;
  const apps: Array<{ kind: 'tiktok' | 'shorts' | 'reels'; label: string; x: number; y: number; color: string }> = [
    { kind: 'tiktok', label: 'TIKTOK', x: -310 * tug, y: -150 * tug, color: LIME },
    { kind: 'shorts', label: 'SHORTS', x: 310 * tug, y: -150 * tug, color: DANGER },
    { kind: 'reels', label: 'REELS', x: 0, y: 315 * tug, color: '#F59E0B' },
  ];
  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={T1 - T0}>
      <div style={{ position: 'relative', width: 880, height: 860, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {apps.map((app) => (
          <div
            key={app.label}
            style={{
              position: 'absolute',
              transform: `translate(${app.x}px, ${app.y}px)`,
              background: SURFACE,
              border: `3px solid ${app.color}`,
              borderRadius: 24,
              padding: '18px 28px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              zIndex: 4,
            }}
          >
            <ReelVectorIcon kind={app.kind} size={36} color={app.color} />
            <span style={{ fontSize: 32, fontWeight: 800, color: INK }}>{app.label}</span>
          </div>
        ))}
        <div
          style={{
            width: 340,
            height: 540,
            borderRadius: 36,
            background: '#161C26',
            border: `4px solid ${frame >= fightStart ? DANGER : LIME}`,
            transform: `translateX(${shake}px) scale(${interpolate(tug, [0, 1], [1, 0.92])})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 36,
            boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          }}
        >
          <div style={{ width: '100%', height: 22, borderRadius: 11, background: '#2A3342' }} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 108, height: 108, borderRadius: 54, background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ReelVectorIcon kind="crop" size={56} color="#0A0C0F" />
            </div>
            <span style={{ fontSize: 38, fontWeight: 900, color: INK }}>1 CLIP</span>
          </div>
          <div style={{ width: '78%', height: 26, borderRadius: 13, background: frame >= fightStart ? DANGER : '#2A3342' }} />
        </div>
      </div>
    </SceneFrame>
  );
};

/** Beat 2 (58..110): Drop clip live into branded SafeZoneCrop workspace (HARD_SELL early) */
const Beat02DropIntoApp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dropLocal = Math.max(0, wordAt(c1, 'drop', 0) - T1);
  const dropP = spring({ frame: Math.max(0, frame - dropLocal), fps, config: { damping: 14, stiffness: 170 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T2 - T1}>
      <WhipStage dir="left" dur={T2 - T1}>
        <div style={{ position: 'relative', width: 880 }}>
          <CrispBrowserCard url="safezonecrop.com" title="SafeZoneCrop" styleId={STYLE} darkChrome width={880}>
            <div style={{ height: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 36 }}>
              <div
                style={{
                  width: 360,
                  height: 440,
                  borderRadius: 32,
                  border: `3.5px dashed ${dropP > 0.7 ? LIME : BORDER}`,
                  background: '#0D1117',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 20,
                  transform: `translateY(${interpolate(dropP, [0, 1], [-180, 0])}px) scale(${interpolate(dropP, [0, 1], [1.14, 1])})`,
                }}
              >
                <ReelVectorIcon kind="crop" size={64} color={LIME} />
                <span style={{ fontSize: 36, fontWeight: 800, color: INK }}>9:16 CLIP</span>
                <div style={{ padding: '10px 24px', borderRadius: 999, background: LIME, color: '#0A0C0F', fontSize: 28, fontWeight: 900 }}>
                  DROPPED
                </div>
              </div>
            </div>
          </CrispBrowserCard>
          <CurvedVectorCursor fromX={680} fromY={110} toX={440} toY={390} moveStartFrame={4} moveDurationFrames={22} clickFrame={26} accentColor={LIME} />
        </div>
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 3 (110..166): Branded SafeZoneCrop 3-app preset switcher locks onto TikTok */
const Beat03WorkspaceLock: React.FC = () => {
  const frame = useCurrentFrame();
  const activeIdx = frame < 20 ? 0 : frame < 36 ? 1 : 0;
  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={T3 - T2}>
      <CrispBrowserCard url="safezonecrop.com" title="SafeZoneCrop" styleId={STYLE} darkChrome width={880}>
        <div style={{ padding: 36, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <SegmentedPlatformPills
            styleId={STYLE}
            activeIndex={activeIdx}
            items={[
              { label: 'TikTok 9:16', status: 'CHECK', isHealthy: false },
              { label: 'YT Shorts', status: 'CLASH', isHealthy: false },
              { label: 'IG Reels', status: 'CLASH', isHealthy: false },
            ]}
          />
          <div
            style={{
              height: 220,
              borderRadius: 28,
              background: '#0D1117',
              border: `3px solid ${LIME}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 44px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <ReelVectorIcon kind="tiktok" size={52} color={LIME} />
              <span style={{ fontSize: 42, fontWeight: 900, color: INK }}>FIX TIKTOK</span>
            </div>
            <ReelVectorIcon kind="arrow-right" size={44} color={LIME} />
          </div>
        </div>
      </CrispBrowserCard>
    </SceneFrame>
  );
};

/** Beat 4 (166..214): Fix TikTok live on-camera */
const Beat04FixTikTok: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fixProgress = spring({ frame: Math.max(0, frame - Math.max(4, wordAt(c2, 'tiktok', 27) - T3)), fps, config: { damping: 15, stiffness: 150 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T4 - T3}>
      <WhipStage dir="left" dur={T4 - T3}>
        <LiteralSocialPhoneStage appMode="TikTok" postHeadline="HOOK SAFE" postCtaText="WATCH" fixProgress={fixProgress} statusLabelBroken="TIKTOK COVERED" statusLabelFixed="TIKTOK FIXED" styleId={STYLE} />
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 5 (214..265): Shorts slices forehead live on-camera inside rounded macro loupe */
const Beat05ShortsSlices: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sliceTrigger = Math.max(6, wordAt(c2, 'slices', 77) - T4);
  const sliceP = spring({ frame: Math.max(0, frame - sliceTrigger), fps, config: { damping: 14, stiffness: 210 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T5 - T4}>
      <WhipStage dir="left" dur={T5 - T4}>
        <div style={{ position: 'relative', width: 820, height: 820, borderRadius: 36, border: `4px solid ${DANGER}`, background: SURFACE, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40 }}>
            <div style={{ width: 220, height: 220, borderRadius: 110, background: '#334155', border: `4px solid ${INK}` }} />
            <div style={{ width: 380, height: 240, borderRadius: '180px 180px 40px 40px', background: '#1E293B', marginTop: 22 }} />
          </div>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: interpolate(sliceP, [0, 1], [60, 225]), background: 'rgba(239,68,68,0.88)', borderBottom: '5px solid #FCA5A5', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 24, gap: 16 }}>
            <ReelVectorIcon kind="shorts" size={42} color={INK} />
            <span style={{ fontSize: 40, fontWeight: 900, color: INK }}>SHORTS TOP BAR</span>
          </div>
          <div style={{ position: 'absolute', bottom: 48 }}>
            <TactileStampBadge text="FOREHEAD SLICED" variant="danger" angleDeg={-4} slamFrame={sliceTrigger + 6} styleId={STYLE} />
          </div>
        </div>
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 6 (265..313): Fix Shorts live on-camera */
const Beat06FixShorts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fixProgress = spring({ frame: Math.max(0, frame - Math.max(6, wordAt(c3, 'shorts', 22) - T5 - 8)), fps, config: { damping: 15, stiffness: 150 } });
  return (
    <SceneFrame enterTransition="zoom-out" sceneDurationInFrames={T6 - T5}>
      <LiteralSocialPhoneStage appMode="Shorts" postHeadline="HEAD CLEAR" postCtaText="NEXT" fixProgress={fixProgress} statusLabelBroken="SHORTS SLICED" statusLabelFixed="SHORTS FIXED" styleId={STYLE} />
    </SceneFrame>
  );
};

/** Beat 7 (313..363): Reels buries captions live on-camera inside rounded macro loupe */
const Beat07ReelsBuries: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const buryTrigger = Math.max(6, wordAt(c3, 'buries', 61) - T6);
  const buryP = spring({ frame: Math.max(0, frame - buryTrigger), fps, config: { damping: 14, stiffness: 200 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T7 - T6}>
      <WhipStage dir="right" dur={T7 - T6}>
        <div style={{ position: 'relative', width: 820, height: 820, borderRadius: 36, border: `4px solid ${DANGER}`, background: SURFACE, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 155 }}>
          <div style={{ padding: '22px 44px', borderRadius: 20, background: '#1E293B', border: `3px solid ${LIME}` }}>
            <span style={{ fontSize: 46, fontWeight: 900, color: INK }}>YOUR CAPTIONS</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: interpolate(buryP, [0, 1], [70, 310]), background: 'rgba(239,68,68,0.9)', borderTop: '5px solid #FCA5A5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <ReelVectorIcon kind="reels" size={44} color={INK} />
            <span style={{ fontSize: 40, fontWeight: 900, color: INK }}>REELS HUD</span>
          </div>
          <div style={{ position: 'absolute', top: 56 }}>
            <TactileStampBadge text="CAPTIONS BURIED" variant="danger" angleDeg={4} slamFrame={buryTrigger + 6} styleId={STYLE} />
          </div>
        </div>
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 8 (363..422): Open-loop freeze — "Wait, is any pixel safe?" */
const Beat08AnyPixelSafe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 12, stiffness: 160 } });
  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={T8 - T7}>
      <SpotlightOverlay accentColor={DANGER} diameter={760}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
          <BlueprintPhoneFrame topObstructionLabel="SHORTS" bottomObstructionLabel="REELS" rightRailLabel="TIKTOK" centerLabel="SAFE?" topShutterFrame={4} bottomShutterFrame={12} rightRailFrame={20} showExteriorDimensions showLaserScanline width={430} height={740} styleId={STYLE} />
          <div style={{ transform: `scale(${interpolate(pulse, [0, 1], [0.85, 1.04])})`, padding: '14px 36px', borderRadius: 999, background: DANGER, color: INK, fontSize: 34, fontWeight: 900 }}>
            3 APPS COLLIDING
          </div>
        </div>
      </SpotlightOverlay>
    </SceneFrame>
  );
};

/** Beat 9 (422..479): SafeZoneCrop toggles ON unified neon-lime green zone */
const Beat09ToggleGreenZone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flipLocal = Math.max(8, wordAt(c5, 'lights', 43) - T8 - 10);
  const lit = spring({ frame: Math.max(0, frame - flipLocal), fps, config: { damping: 14, stiffness: 170 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T9 - T8}>
      <WhipStage dir="up" dur={T9 - T8}>
        <CrispBrowserCard url="safezonecrop.com" title="SafeZoneCrop" styleId={STYLE} darkChrome width={880}>
          <div style={{ padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
            <TactileTogglePill label="ALL-3 SAFE MASK" subBadge="LIVE" flipFrame={flipLocal} leadingIcon="shield" width={760} styleId={STYLE} />
            <div style={{ width: 760, height: 440, borderRadius: 30, background: '#0D1117', border: `3.5px solid ${lit > 0.4 ? LIME : BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 520, height: 290, borderRadius: 24, border: `4px solid ${LIME}`, background: `rgba(190,242,100,${(lit * 0.18).toFixed(2)})`, transform: `scale(${interpolate(lit, [0, 1], [0.82, 1])})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <ReelVectorIcon kind="shield" size={48} color={LIME} />
                <span style={{ fontSize: 40, fontWeight: 900, color: LIME }}>1 GREEN ZONE</span>
              </div>
            </div>
          </div>
        </CrispBrowserCard>
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 10 (479..526): Macro loupe zooms onto neon-lime zone as cursor grabs edit */
const Beat10MacroGreenZone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grabLocal = Math.max(12, wordAt(c5, 'drag', 93) - T9 - 8);
  const grabP = spring({ frame: Math.max(0, frame - grabLocal), fps, config: { damping: 15, stiffness: 190 } });
  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={T10 - T9}>
      <div style={{ position: 'relative', width: 840, height: 820, borderRadius: 36, border: `4px solid ${LIME}`, background: '#0D1117', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 560, height: 560, borderRadius: 32, border: `5px dashed ${LIME}`, background: 'rgba(190,242,100,0.12)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 32 }}>
          <span style={{ fontSize: 38, fontWeight: 900, color: LIME }}>SAFE ZONE</span>
        </div>
        <div style={{ position: 'absolute', transform: `translate(${interpolate(grabP, [0, 1], [150, 95])}px, ${interpolate(grabP, [0, 1], [190, 120])}px) scale(${interpolate(grabP, [0, 1], [1, 1.06])})`, width: 340, height: 160, borderRadius: 24, background: SURFACE, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <ReelVectorIcon kind="crop" size={40} color={LIME} />
          <span style={{ fontSize: 36, fontWeight: 900, color: INK }}>YOUR EDIT</span>
        </div>
        <CurvedVectorCursor fromX={700} fromY={660} toX={540} toY={530} moveStartFrame={4} moveDurationFrames={20} clickFrame={grabLocal} accentColor={LIME} />
      </div>
    </SceneFrame>
  );
};

/** Beat 11 (526..580): Cursor drags edit cleanly inside green zone live on-camera */
const Beat11DragEditIn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const snapLocal = Math.max(8, wordAt(c5, 'in', 119) - T10);
  const dragP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 140 } });
  const lockP = spring({ frame: Math.max(0, frame - snapLocal), fps, config: { damping: 13, stiffness: 200 } });
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T11 - T10}>
      <div style={{ position: 'relative', width: 840, height: 820, borderRadius: 36, border: `4px solid ${LIME}`, background: '#0D1117', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 580, height: 580, borderRadius: 32, border: `5px solid ${LIME}`, background: `rgba(190,242,100,${interpolate(lockP, [0, 1], [0.12, 0.24]).toFixed(2)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `translate(${interpolate(dragP, [0, 1], [130, 0])}px, ${interpolate(dragP, [0, 1], [150, 0])}px) scale(${interpolate(lockP, [0, 1], [1.04, 1])})`, width: 390, height: 180, borderRadius: 24, background: lockP > 0.5 ? LIME : SURFACE, border: `4px solid ${LIME}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <ReelVectorIcon kind={lockP > 0.5 ? 'check' : 'crop'} size={44} color={lockP > 0.5 ? '#0A0C0F' : LIME} />
            <span style={{ fontSize: 38, fontWeight: 900, color: lockP > 0.5 ? '#0A0C0F' : INK }}>{lockP > 0.5 ? 'LOCKED IN' : 'YOUR EDIT'}</span>
          </div>
        </div>
        <CurvedVectorCursor fromX={550} fromY={550} toX={430} toY={415} moveStartFrame={2} moveDurationFrames={18} clickFrame={snapLocal} accentColor={LIME} />
      </div>
    </SceneFrame>
  );
};

/** Beat 12 (580..642): All 3 apps export clean (zero <26px micro-chrome, chunky vector bars only) */
const Beat12ExportClean: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const apps: Array<{ kind: 'tiktok' | 'shorts' | 'reels'; delay: number }> = [
    { kind: 'tiktok', delay: 2 },
    { kind: 'shorts', delay: 9 },
    { kind: 'reels', delay: 16 },
  ];
  return (
    <SceneFrame enterTransition="none" sceneDurationInFrames={T12 - T11}>
      <WhipStage dir="left" dur={T12 - T11}>
        <div style={{ width: 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
          <div style={{ display: 'flex', gap: 26, width: '100%', justifyContent: 'center' }}>
            {apps.map((app) => {
              const p = spring({ frame: Math.max(0, frame - app.delay), fps, config: { damping: 14, stiffness: 180 } });
              return (
                <div key={app.kind} style={{ width: 268, height: 500, borderRadius: 34, background: SURFACE, border: `4px solid ${LIME}`, transform: `translateY(${interpolate(p, [0, 1], [70, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`, padding: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ReelVectorIcon kind={app.kind} size={44} color={INK} />
                  <div style={{ width: '100%', height: 220, borderRadius: 20, border: `3.5px solid ${LIME}`, background: 'rgba(190,242,100,0.16)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                    <div style={{ width: '68%', height: 18, borderRadius: 9, background: LIME }} />
                    <div style={{ width: '48%', height: 18, borderRadius: 9, background: INK }} />
                  </div>
                  <div style={{ width: 64, height: 64, borderRadius: 32, background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ReelVectorIcon kind="check" size={38} color="#0A0C0F" />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ padding: '16px 44px', borderRadius: 999, background: LIME, color: '#0A0C0F', fontSize: 38, fontWeight: 900 }}>
            3 / 3 EXPORT CLEAN
          </div>
        </div>
      </WhipStage>
    </SceneFrame>
  );
};

/** Beat 13 (642..704): Direct HARD_SELL CTA close on safezonecrop.com */
const Beat13EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = TOTAL - T12;
  const pushScale = interpolate(frame, [0, dur], [0.97, 1.055], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const driftY = interpolate(frame, [0, dur], [18, -18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const barPct = interpolate(frame, [8, dur - 6], [12, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ctaPop = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 13, stiffness: 190 } });
  return (
    <SceneFrame enterTransition="zoom-in" sceneDurationInFrames={dur}>
      <div
        style={{
          position: 'relative',
          width: 880,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          transform: `translateY(${driftY}px) scale(${pushScale})`,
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
          enterFrame={0}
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
            padding: '14px 40px',
            borderRadius: 999,
            background: ctaPop > 0.45 ? LIME : SURFACE,
            border: `3px solid ${LIME}`,
            color: ctaPop > 0.45 ? '#0A0C0F' : LIME,
            fontSize: 34,
            fontWeight: 900,
            transform: `scale(${interpolate(ctaPop, [0, 1], [0.92, 1.04])})`,
          }}
        >
          TRY SAFEZONECROP.COM
        </div>
        <CurvedVectorCursor
          fromX={760}
          fromY={410}
          toX={440}
          toY={110}
          moveStartFrame={16}
          moveDurationFrames={20}
          clickFrame={36}
          accentColor={LIME}
        />
      </div>
    </SceneFrame>
  );
};

export const RFV504Tech: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapter = frame < T2 ? 0 : frame < T8 ? 1 : frame < T11 ? 2 : 3;
  const sfxEvents = [
    { frame: T1, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: T4, sfx: 'pop' as const, volume: 0.13 },
    { frame: T6, sfx: 'pop' as const, volume: 0.13 },
    { frame: T8 + 20, sfx: 'click' as const, volume: 0.12 },
    { frame: T11, sfx: 'pop' as const, volume: 0.13 },
  ];
  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE} subtleGridDrift>
        <ReelSoundtrack clips={manifest.clips} fullVoAudioFile={manifest.fullVoAudioFile} fullVoStartFrame={manifest.fullVoStartFrame} fullVoPlaybackRate={1.0} musicBed="none" sfxEvents={sfxEvents} />
        <ChapterPillBar steps={CHAPTER_STEPS} activeIndex={activeChapter} styleId={STYLE} />
        <EditorialCaptions clips={manifest.clips} styleId={STYLE} maxWordsPerPhrase={4} hasChapterPill />
        <Sequence from={T0} durationInFrames={T1 - T0}><Beat01TugHook /></Sequence>
        <Sequence from={T1} durationInFrames={T2 - T1}><Beat02DropIntoApp /></Sequence>
        <Sequence from={T2} durationInFrames={T3 - T2}><Beat03WorkspaceLock /></Sequence>
        <Sequence from={T3} durationInFrames={T4 - T3}><Beat04FixTikTok /></Sequence>
        <Sequence from={T4} durationInFrames={T5 - T4}><Beat05ShortsSlices /></Sequence>
        <Sequence from={T5} durationInFrames={T6 - T5}><Beat06FixShorts /></Sequence>
        <Sequence from={T6} durationInFrames={T7 - T6}><Beat07ReelsBuries /></Sequence>
        <Sequence from={T7} durationInFrames={T8 - T7}><Beat08AnyPixelSafe /></Sequence>
        <Sequence from={T8} durationInFrames={T9 - T8}><Beat09ToggleGreenZone /></Sequence>
        <Sequence from={T9} durationInFrames={T10 - T9}><Beat10MacroGreenZone /></Sequence>
        <Sequence from={T10} durationInFrames={T11 - T10}><Beat11DragEditIn /></Sequence>
        <Sequence from={T11} durationInFrames={T12 - T11}><Beat12ExportClean /></Sequence>
        <Sequence from={T12} durationInFrames={TOTAL - T12}><Beat13EndCard /></Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

export const RFV504TechCover: React.FC = () => (
  <ReelFontLoader>
    <AbsoluteFill>
      <GridCoverFrame
        kicker="safezonecrop.com"
        headline="One Green Zone."
        accentWord="Green"
        styleId={STYLE}
        visualNode={
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {(['tiktok', 'shorts', 'reels'] as const).map((kind) => (
              <div key={kind} style={{ width: 170, height: 250, borderRadius: 28, background: SURFACE, border: `4px solid ${LIME}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: 24 }}>
                <ReelVectorIcon kind={kind} size={40} color={INK} />
                <div style={{ width: '100%', height: 84, borderRadius: 14, background: 'rgba(190,242,100,0.2)', border: `3px solid ${LIME}` }} />
                <ReelVectorIcon kind="check" size={32} color={LIME} />
              </div>
            ))}
          </div>
        }
      />
    </AbsoluteFill>
  </ReelFontLoader>
);

export const RF_V504_TECH_DURATION = TOTAL;
