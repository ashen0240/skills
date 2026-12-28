import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  AudienceCrowdMatrix,
  BigStatCounter,
  BlueprintEquivalence,
  ChapterPillBar,
  CleanPromptEndCard,
  CollisionCalloutModal,
  EditorialCaptions,
  GridCoverFrame,
  ReceiptSpendCard,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  SpecSheetMarquee,
  SplitCompareStage,
  StudioGridCanvas,
  TactileStampBadge,
} from '../../shared';
import manifest from './v5-02-blueprint-adcompare-audio-manifest.json';

const DOMAIN = 'safezonecrop.com';
const NAVY_CARD = '#10213A';
const NAVY_BORDER = 'rgba(148, 163, 184, 0.34)';
const COBALT = '#2563EB';
const COBALT_LIGHT = '#60A5FA';
const CORAL = '#F97316';
const CORAL_DARK = '#EA580C';
const PAPER = '#F8FAFC';

const wordFrame = (clipIdx: number, token: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const hit = clip.words.find((w) => w.word.toLowerCase().includes(token.toLowerCase()));
  return hit ? hit.startFrame : fallback;
};

// Dynamic manifest-anchored beat boundaries (every outer framing 44..60f, NEVER >68f)
const C1_START = manifest.clips[0]?.startFrame ?? 2;
const B1_START = 0;
const B2_START = wordFrame(0, 'nobody', 52); // 52f
const B3_START = wordFrame(1, 'thousand', 102); // 50f
const B4_START = wordFrame(1, 'ad', 156); // 54f
const B5_START = wordFrame(3, 'editor', 216); // 60f
const B6_START = manifest.clips[4]?.startFrame ?? 271; // 55f
const B7_START = wordFrame(4, 'swallowed', 319); // 48f
const B8_START = wordFrame(4, 'whole', 367); // 48f
const B9_START = wordFrame(5, 'advertise', 413); // 46f
const B10_START = wordFrame(5, 'saw', 466); // 53f
const B11_START = wordFrame(6, 'safe', 521); // 55f
const B12_START = Math.min(manifest.totalFrames - 44, B11_START + 48); // 48f -> 44f
const BROKE_FRAME = wordFrame(2, 'broke', 183);
const CHECK_FRAME = manifest.clips[6]?.startFrame ?? 482;

const CHAPTERS = [
  {num: '01', label: '$200 · 0 TAPS'},
  {num: '02', label: 'WHAT BROKE'},
  {num: '03', label: 'SWALLOWED CTA'},
  {num: '04', label: 'REV B FIX'},
];

const SneakerVector: React.FC<{size?: number; stroke?: string}> = ({
  size = 180,
  stroke = PAPER,
}) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 220 136" fill="none">
    <path
      d="M24 94 C26 68 46 56 68 42 L84 26 C94 46 118 54 146 58 L186 70 C198 74 204 84 202 96 L24 96 Z"
      fill="rgba(37,99,235,0.22)"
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
    <path d="M96 44 L118 56 M106 34 L128 46" stroke={COBALT_LIGHT} strokeWidth={4} strokeLinecap="round" />
    <circle cx={60} cy={78} r={7} fill={COBALT_LIGHT} />
  </svg>
);

const WhipBeat: React.FC<{
  start: number;
  end: number;
  dir?: 'left' | 'right' | 'up';
  children: React.ReactNode;
}> = ({start, end, dir = 'left', children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < start || frame > end + 8) return null;

  const enter = start === 0 ? 1 : spring({frame: frame - start, fps, config: {damping: 18, stiffness: 260, mass: 0.7}});
  const exit = end >= manifest.totalFrames ? 0 : spring({frame: frame - end, fps, config: {damping: 18, stiffness: 260, mass: 0.7}});

  const dist = 1100;
  let tx = 0;
  let ty = 0;
  if (dir === 'left') tx = (1 - enter) * dist - exit * dist;
  if (dir === 'right') tx = -(1 - enter) * dist + exit * dist;
  if (dir === 'up') ty = (1 - enter) * dist - exit * dist;

  const whipPulse = Math.max(4 * enter * (1 - enter), 4 * exit * (1 - exit));
  const blurPx = Number((whipPulse * 8).toFixed(2));

  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        top: 44,
        width: 912,
        height: 984,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${tx}px, ${ty}px, 0)`,
        filter: blurPx > 0.2 ? `blur(${blurPx}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const CadAdPhone: React.FC<{
  headerTag: string;
  width?: number;
  height?: number;
  captionCoverProgress: number;
  fixProgress?: number;
  accentBorder?: string;
  statusStamp?: string;
  statusDanger?: boolean;
}> = ({
  headerTag,
  width = 416,
  height = 760,
  captionCoverProgress,
  fixProgress = 0,
  accentBorder = COBALT,
  statusStamp,
  statusDanger = false,
}) => {
  const buttonBottom = interpolate(fixProgress, [0, 1], [68, 290]);
  const sneakerLift = interpolate(fixProgress, [0, 1], [0, -56]);
  const captionHeight = interpolate(captionCoverProgress, [0, 1], [0, 210]);
  const recoil = captionCoverProgress > 0.55 && fixProgress < 0.2
    ? Math.sin((captionCoverProgress - 0.55) * Math.PI * 3) * 8
    : 0;
  const ctaOpacity = interpolate(captionCoverProgress * (1 - fixProgress), [0.35, 0.9], [1, 0.22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 42,
        backgroundColor: NAVY_CARD,
        border: `3.5px solid ${accentBorder}`,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 24px 60px rgba(3, 9, 20, 0.55)',
      }}
    >
      {/* Blueprint CAD corner ticks */}
      <div
        style={{
          marginTop: 28,
          padding: '8px 22px',
          borderRadius: 999,
          border: `2px solid ${accentBorder}`,
          backgroundColor: 'rgba(12, 24, 41, 0.9)',
          fontFamily: 'Geist Mono, monospace',
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '0.06em',
          color: PAPER,
        }}
      >
        {headerTag}
      </div>

      {/* Safe Zone dotted clearance guide when fixing */}
      {fixProgress > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            top: 112,
            bottom: 246,
            border: `3px dashed ${COBALT_LIGHT}`,
            borderRadius: 24,
            opacity: fixProgress,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Chunky Sneaker Visual */}
      <div
        style={{
          marginTop: 84,
          transform: `translateY(${sneakerLift}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <SneakerVector size={Math.round(width * 0.58)} />
        <div
          style={{
            fontFamily: 'Geist, sans-serif',
            fontSize: 34,
            fontWeight: 800,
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
          bottom: buttonBottom + recoil,
          left: 34,
          right: 34,
          height: 82,
          borderRadius: 22,
          backgroundColor: COBALT,
          border: '3px solid #93C5FD',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          opacity: ctaOpacity,
        }}
      >
        <span
          style={{
            fontFamily: 'Geist, sans-serif',
            fontSize: 32,
            fontWeight: 800,
            color: PAPER,
            letterSpacing: '0.03em',
          }}
        >
          SHOP NOW
        </span>
        <ReelVectorIcon kind="arrow-right" size={28} color={PAPER} strokeWidth={2.6} />
      </div>

      {/* Coral-Hatched Instagram Caption Box Overlay */}
      {captionHeight > 2 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: captionHeight,
            backgroundImage:
              'repeating-linear-gradient(-45deg, rgba(249,115,22,0.88), rgba(249,115,22,0.88) 14px, rgba(194,65,12,0.94) 14px, rgba(194,65,12,0.94) 28px)',
            borderTop: `4px solid ${PAPER}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 28px',
            gap: 14,
          }}
        >
          <div
            style={{
              fontFamily: 'Geist Mono, monospace',
              fontSize: 28,
              fontWeight: 800,
              color: PAPER,
              textShadow: '0 2px 8px rgba(0,0,0,0.45)',
            }}
          >
            IG CAPTION BOX
          </div>
          <div style={{width: '84%', height: 14, borderRadius: 7, backgroundColor: 'rgba(248,250,252,0.88)'}} />
          <div style={{width: '56%', height: 14, borderRadius: 7, backgroundColor: 'rgba(248,250,252,0.62)'}} />
        </div>
      )}

      {/* Optional Bold Status Tag */}
      {statusStamp && (
        <div
          style={{
            position: 'absolute',
            top: 96,
            right: 22,
            padding: '8px 18px',
            borderRadius: 12,
            backgroundColor: statusDanger ? CORAL_DARK : COBALT,
            border: `2.5px solid ${PAPER}`,
            fontFamily: 'Geist Mono, monospace',
            fontSize: 28,
            fontWeight: 800,
            color: PAPER,
          }}
        >
          {statusStamp}
        </div>
      )}
    </div>
  );
};

export const RFV502Blueprint: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isRevBLight = frame >= B11_START;
  const activeStyle = isRevBLight ? 'blueprint-light-sheet' : 'blueprint';
  const activeChapter =
    frame < B4_START ? 0 : frame < B5_START ? 1 : frame < B10_START ? 2 : 3;

  // Live on-camera physics springs
  const swallowSpring = spring({
    frame: Math.max(0, frame - B7_START),
    fps,
    config: {damping: 12, stiffness: 220, mass: 0.75},
  });
  const twinSwallowPreview = spring({
    frame: Math.max(0, frame - (B6_START + 18)),
    fps,
    config: {damping: 15, stiffness: 180},
  });
  const fixProgress = spring({
    frame: Math.max(0, frame - CHECK_FRAME),
    fps,
    config: {damping: 14, stiffness: 165, mass: 0.85},
  });
  const pivotPush = interpolate(frame, [B4_START, BROKE_FRAME + 16], [1, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const revBPush = interpolate(frame, [B11_START, B12_START - 4], [0.96, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <ReelFontLoader>
      <StudioGridCanvas
        styleId={activeStyle}
        blueprintFigLabel={isRevBLight ? 'FIG. 04 · REV B' : 'FIG. 02 · AD AUTOPSY'}
        blueprintRevLabel={isRevBLight ? 'REV B · CLEAR' : 'SCALE 9:16'}
        subtleGridDrift
      >
        <ChapterPillBar steps={CHAPTERS} activeIndex={activeChapter} styleId={activeStyle} />

        {/* Safe-zone clipped stage: keeps top 480px (IG HUD + captions) and bottom 380px (IG HUD) 100% clear */}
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
        {/* BEAT 1 (0..52f): $200 Spend Meter -> 0 TAPS */}
        <WhipBeat start={B1_START} end={B2_START} dir="left">
          <div style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28}}>
            <div
              style={{
                width: 820,
                padding: '32px 40px',
                borderRadius: 32,
                backgroundColor: '#163561',
                border: `3.5px solid ${COBALT_LIGHT}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
                <SneakerVector size={160} stroke={PAPER} />
                <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                  <div style={{fontFamily: 'Geist Mono, monospace', fontSize: 24, fontWeight: 700, color: COBALT_LIGHT, letterSpacing: '0.08em'}}>
                    CAMPAIGN · 04
                  </div>
                  <div style={{fontFamily: 'Geist, sans-serif', fontSize: 42, fontWeight: 900, color: PAPER}}>
                    SNEAKER REEL
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: '14px 28px',
                  borderRadius: 16,
                  backgroundColor: CORAL_DARK,
                  border: `2.5px solid ${PAPER}`,
                  fontFamily: 'Geist Mono, monospace',
                  fontSize: 32,
                  fontWeight: 900,
                  color: PAPER,
                }}
              >
                0 TAPS
              </div>
            </div>
            <ReceiptSpendCard
              overline="AD SPEND RECEIPT"
              metricLabel="PAID PROMO"
              maxAmount={200}
              prefix="$"
              statusRowLabel="CLICKS"
              statusBefore="RUNNING"
              statusAfter="0 TAPS"
              flipFrame={Math.max(C1_START + 26, B2_START - 12)}
              footnoteTitle="SNEAKER AD · 9:16"
              footnoteDetail="ZERO TAPS RECORDED"
              styleId="blueprint"
            />
          </div>
        </WhipBeat>

        {/* BEAT 2 (52..102f): 10,000 Views Counter + Crowd Matrix */}
        <WhipBeat start={B2_START} end={B3_START} dir="left">
          <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 36}}>
            <BigStatCounter
              label="IMPRESSIONS"
              fromValue={0}
              toValue={10000}
              countStartFrame={B2_START}
              countDurationFrames={34}
              useAccent
              styleId="blueprint"
            />
            <AudienceCrowdMatrix
              badgeLabel="AD REACH"
              totalCount={20}
              activeCount={20}
              counterLabel="TAPS"
              counterValue="0"
              styleId="blueprint"
              startFrame={B2_START + 4}
            />
          </div>
        </WhipBeat>

        {/* BEAT 3 (102..156f): Unclipped Sneaker Ad 9:16 CAD Blueprint */}
        <WhipBeat start={B3_START} end={B4_START} dir="up">
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
            <CadAdPhone
              headerTag="SNEAKER AD · 9:16"
              width={470}
              height={790}
              captionCoverProgress={0}
              accentBorder={COBALT_LIGHT}
              statusStamp="10K VIEWS"
            />
            <div
              style={{
                fontFamily: 'Geist Mono, monospace',
                fontSize: 32,
                fontWeight: 700,
                color: CORAL,
                letterSpacing: '0.06em',
              }}
            >
              $200 SPENT · 0 TAPS
            </div>
          </div>
        </WhipBeat>

        {/* BEAT 4 (156..216f): Open-Loop Pivot "So what broke?" */}
        <WhipBeat start={B4_START} end={B5_START} dir="left">
          <div
            style={{
              width: 840,
              padding: '52px 48px',
              borderRadius: 40,
              backgroundColor: '#163561',
              border: `4px solid ${COBALT_LIGHT}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 32,
              transform: `scale(${pivotPush})`,
            }}
          >
            <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20}}>
              <div style={{flex: 1, padding: '18px 24px', borderRadius: 20, backgroundColor: COBALT, textAlign: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 30, fontWeight: 800, color: PAPER}}>
                $200 SPENT
              </div>
              <div style={{flex: 1, padding: '18px 24px', borderRadius: 20, backgroundColor: '#1E40AF', border: `2px solid ${COBALT_LIGHT}`, textAlign: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 30, fontWeight: 800, color: PAPER}}>
                10K VIEWS
              </div>
            </div>
            <div
              style={{
                fontFamily: 'Geist, sans-serif',
                fontSize: 108,
                fontWeight: 900,
                color: PAPER,
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              0 TAPS
            </div>
            <TactileStampBadge
              text="WHAT BROKE?"
              variant="danger"
              angleDeg={-4}
              slamFrame={BROKE_FRAME}
              styleId="blueprint"
            />
          </div>
        </WhipBeat>

        {/* BEAT 5 & 6 (216..319f): Twin 9:16 Frames — Focus Shifts Left (Editor) -> Right (Live IG) */}
        <WhipBeat start={B5_START} end={B7_START} dir="left">
          <SplitCompareStage
            initialFocus="left"
            switchFocusFrame={B6_START}
            gap={36}
            left={
              <CadAdPhone
                headerTag="EDITOR"
                width={420}
                height={770}
                captionCoverProgress={0}
                accentBorder={COBALT_LIGHT}
                statusStamp="SPOTLESS"
              />
            }
            right={
              <CadAdPhone
                headerTag="LIVE IG"
                width={420}
                height={770}
                captionCoverProgress={twinSwallowPreview}
                accentBorder={CORAL}
                statusStamp={twinSwallowPreview > 0.5 ? 'HIDDEN' : undefined}
                statusDanger
              />
            }
          />
        </WhipBeat>

        {/* BEAT 7 (319..367f): Macro CAD Loupe — Live On-Camera Swallowing of SHOP NOW */}
        <WhipBeat start={B7_START} end={B8_START} dir="up">
          <div
            style={{
              width: 860,
              height: 760,
              borderRadius: 36,
              border: `4px solid ${CORAL}`,
              backgroundColor: NAVY_CARD,
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: 48,
            }}
          >
            <div
              style={{
                fontFamily: 'Geist Mono, monospace',
                fontSize: 32,
                fontWeight: 800,
                color: CORAL,
                letterSpacing: '0.08em',
              }}
            >
              MACRO LOUPE · 1.6× BOTTOM ZONE
            </div>

            {/* Enlarged SHOP NOW pill being physically swallowed on-camera */}
            <div
              style={{
                position: 'absolute',
                bottom: 136 + Math.sin(swallowSpring * Math.PI * 2) * 10,
                width: 680,
                height: 128,
                borderRadius: 28,
                backgroundColor: COBALT,
                border: `4px solid ${PAPER}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                opacity: interpolate(swallowSpring, [0.3, 1], [1, 0.25]),
              }}
            >
              <span
                style={{
                  fontFamily: 'Geist, sans-serif',
                  fontSize: 48,
                  fontWeight: 900,
                  color: PAPER,
                }}
              >
                SHOP NOW
              </span>
              <ReelVectorIcon kind="arrow-right" size={40} color={PAPER} strokeWidth={3} />
            </div>

            {/* Rising Coral-Hatched Caption Box Slamming Over CTA */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: interpolate(swallowSpring, [0, 1], [32, 340]),
                backgroundImage:
                  'repeating-linear-gradient(-45deg, rgba(249,115,22,0.92), rgba(249,115,22,0.92) 20px, rgba(194,65,12,0.96) 20px, rgba(194,65,12,0.96) 40px)',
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
                  fontSize: 40,
                  fontWeight: 900,
                  color: PAPER,
                }}
              >
                CAPTION BOX · 390px
              </div>
              <div style={{width: '86%', height: 22, borderRadius: 11, backgroundColor: 'rgba(248,250,252,0.9)'}} />
              <div style={{width: '60%', height: 22, borderRadius: 11, backgroundColor: 'rgba(248,250,252,0.62)'}} />
            </div>
          </div>
        </WhipBeat>

        {/* BEAT 8 (367..413f): Collision Callout — Paid to Advertise a Hidden Button */}
        <WhipBeat start={B8_START} end={B9_START} dir="right">
          <CollisionCalloutModal
            headerTag="AD COLLISION"
            targetBadgeText="SHOP NOW"
            obstructionIcon="alert"
            obstructionLabel="IG CAPTION MASK"
            footerLabel="WASTED SPEND"
            footerStat="$200"
            enterFrame={B8_START}
          />
        </WhipBeat>

        {/* BEAT 9 (413..466f): Blueprint Equivalence — Editor vs Live IG */}
        <WhipBeat start={B9_START} end={B10_START} dir="left">
          <BlueprintEquivalence
            leftCaption="EDITOR"
            leftMetric="100%"
            leftSub="VISIBLE"
            rightCaption="LIVE IG"
            rightMetric="0"
            rightBadge="SWALLOWED"
            styleId="blueprint"
          />
        </WhipBeat>

        {/* BEAT 10 (466..521f): Live On-Camera Safe Zone Nudge (Healing!) */}
        <WhipBeat start={B10_START} end={B11_START} dir="up">
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
            <CadAdPhone
              headerTag={fixProgress > 0.5 ? 'SAFE ZONE · CLEAR' : 'LIVE IG · BLOCKED'}
              width={480}
              height={790}
              captionCoverProgress={1}
              fixProgress={fixProgress}
              accentBorder={fixProgress > 0.5 ? COBALT_LIGHT : CORAL}
              statusStamp={fixProgress > 0.55 ? 'CLEAR' : 'BLOCKED'}
              statusDanger={fixProgress <= 0.55}
            />
            <div
              style={{
                fontFamily: 'Geist Mono, monospace',
                fontSize: 32,
                fontWeight: 700,
                color: COBALT_LIGHT,
                letterSpacing: '0.06em',
              }}
            >
              CLEARANCE: +390px ABOVE CAPTION
            </div>
          </div>
        </WhipBeat>

        {/* BEAT 11 (521..569f): Light REV B Spec Card — Domain Revealed ONLY Here */}
        <WhipBeat start={B11_START} end={B12_START} dir="up">
          <div style={{width: '100%', transform: `scale(${revBPush})`}}>
            <SpecSheetMarquee
              specs={[
                {key: 'AD SPEND', value: '$200', note: 'PROTECTED'},
                {key: 'CAPTION MASK', value: '390px', note: 'MAPPED LIVE'},
                {key: 'CTA PLACEMENT', value: 'SAFE', note: '100% VISIBLE', highlight: true},
                {key: 'CHECK TOOL', value: DOMAIN, note: 'FREE PREVIEW', highlight: true},
              ]}
              stripItems={[
                {icon: 'reels', label: '9:16 REELS', status: 'LOCKED'},
                {icon: 'crop', label: 'CAPTION SAFE', status: '+390px'},
                {icon: 'check', label: 'REV B', status: 'READY'},
              ]}
              footerOverline="CHECK BEFORE YOU SPEND"
              footerTitle={DOMAIN}
              styleId="blueprint-light-sheet"
              marqueeStartFrame={B11_START + 4}
            />
          </div>
        </WhipBeat>

        {/* BEAT 12 (569..613f): Clean Final URL Prompt Card */}
        <WhipBeat start={B12_START} end={manifest.totalFrames} dir="up">
          <CleanPromptEndCard
            domain={DOMAIN}
            tagline="Check safe zones before you spend."
            chips={[
              {icon: 'crop', label: '9:16 MASK'},
              {icon: 'eye', label: 'LIVE IG VIEW'},
              {icon: 'shield', label: 'ZERO BLIND SPOTS'},
            ]}
            styleId="blueprint-light-sheet"
            enterFrame={B12_START}
          />
        </WhipBeat>
        </div>

        <EditorialCaptions
          clips={manifest.clips}
          styleId={activeStyle}
          maxWordsPerPhrase={4}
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

export const RFV502BlueprintCover: React.FC = () => (
  <ReelFontLoader>
    <GridCoverFrame
      styleId="blueprint"
      kicker="FIG. 02 · $200 AD AUTOPSY"
      headline="10,000 VIEWS. 0 TAPS."
      accentWord="0 TAPS."
      visualNode={
        <div
          style={{
            width: 780,
            padding: 36,
            borderRadius: 34,
            backgroundColor: NAVY_CARD,
            border: `3.5px solid ${NAVY_BORDER}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <SneakerVector size={220} />
          <div
            style={{
              width: '100%',
              height: 112,
              borderRadius: 24,
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(249,115,22,0.92), rgba(249,115,22,0.92) 16px, rgba(194,65,12,0.96) 16px, rgba(194,65,12,0.96) 32px)',
              border: `3.5px solid ${PAPER}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Geist Mono, monospace',
              fontSize: 38,
              fontWeight: 900,
              color: PAPER,
            }}
          >
            CAPTION SWALLOWED CTA
          </div>
          <div
            style={{
              fontFamily: 'Geist Mono, monospace',
              fontSize: 32,
              fontWeight: 800,
              color: COBALT_LIGHT,
              letterSpacing: '0.04em',
            }}
          >
            {DOMAIN}
          </div>
        </div>
      }
    />
  </ReelFontLoader>
);

export default RFV502Blueprint;
