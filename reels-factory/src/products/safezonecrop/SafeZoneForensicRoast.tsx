import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  FloatingCalloutChip,
  LiveMetricTicker,
  RoughArrow,
  RoughCircle,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './01-forensic-roast-audio-manifest.json';
import {
  CreatorBookmarkCloser,
  PunchStageFrame,
  ReelMasterShell,
  RetinaBrowserCard,
  TopContextPill,
  type SfxCue,
} from './SafeZoneV72Shared';

const manifest = manifestJson as ReelAudioManifest;
const XRAY_RESCUE_AT = 361;
const BROWSER_AT = 433;
const CLOSER_AT = 502;

// Strictly <= 32f (<= 1.07s) between every cut across the entire 582-frame Reel!
const CUT_FRAMES = [
  26, 54, 82, 110, 138, 168, 198, 226, 254, 282, 310, 336,
  XRAY_RESCUE_AT, 386, 410, BROWSER_AT, 466, CLOSER_AT, 532, 560,
] as const;

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'pop', volume: 0.54 },
  { at: 26, sfx: 'whoosh', volume: 0.5 },
  { at: 30, sfx: 'buzzer', volume: 0.44 },
  { at: 54, sfx: 'pop', volume: 0.52 },
  { at: 82, sfx: 'tick', volume: 0.5 },
  { at: 138, sfx: 'shutter', volume: 0.5 },
  { at: 198, sfx: 'whoosh', volume: 0.54 },
  { at: 226, sfx: 'buzzer', volume: 0.44 },
  { at: 254, sfx: 'pop', volume: 0.5 },
  { at: 310, sfx: 'shutter', volume: 0.5 },
  { at: XRAY_RESCUE_AT, sfx: 'ding', volume: 0.58 },
  { at: BROWSER_AT, sfx: 'whoosh', volume: 0.55 },
  { at: 466, sfx: 'click', volume: 0.6 },
  { at: 470, sfx: 'ding', volume: 0.56 },
  { at: CLOSER_AT, sfx: 'whoosh', volume: 0.52 },
];

const PaidAdFailSpecimen: React.FC<{
  readonly showXrayMasks: boolean;
  readonly rescuedOnSpecimen: boolean;
}> = ({ showXrayMasks, rescuedOnSpecimen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hazardPulse = 0.68 + Math.sin(frame / 3) * 0.24;
  const scanY = (frame * 14) % 1116;
  const fitSpring = rescuedOnSpecimen
    ? spring({ frame: frame - XRAY_RESCUE_AT, fps, config: SPRING_PRESETS.uiCard })
    : 0;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: 'linear-gradient(155deg, #F5EFE6 0%, #E6D8C5 52%, #CBB8A0 100%)',
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Sunlit Studio Diagonal Light Beam */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(118deg, transparent 18%, rgba(255,255,255,0.48) 48%, transparent 74%)',
        }}
      />

      {rescuedOnSpecimen ? (
        /* Beat 2.5 (f=361..432): Specimen snaps inside TikTok's 720x1020 stepped safe polygon! */
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 146,
            width: 584,
            height: 670,
            borderRadius: 24,
            background: 'linear-gradient(155deg, #FAF6F0 0%, #E7D9C6 100%)',
            border: '5px solid #16A34A',
            boxShadow: '0 22px 48px rgba(0,0,0,0.22)',
            transform: `scale(${0.92 + fitSpring * 0.08})`,
            padding: '28px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            zIndex: 12,
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                padding: '6px 14px',
                borderRadius: 999,
                background: '#15803D',
                color: '#FFFFFF',
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              ✓ TIKTOK SAFE · 720×1020 PX
            </span>
            <div
              style={{
                marginTop: 16,
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
                color: '#18181B',
              }}
            >
              FIELD STUDIO MONITOR
              <br />
              WALNUT EDITION
            </div>
          </div>

          <div
            style={{
              alignSelf: 'center',
              width: 200,
              height: 214,
              borderRadius: 38,
              background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 48%, #1C1917 100%)',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 32,
                right: 30,
                width: 40,
                height: 40,
                borderRadius: 999,
                background: '#D94E2A',
              }}
            />
          </div>

          <div
            style={{
              padding: '14px 22px',
              borderRadius: 16,
              background: '#FEF08A',
              border: '3px solid #CA8A04',
              color: '#713F12',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 25,
              fontWeight: 900,
              textAlign: 'center',
            }}
          >
            USE CODE: STUDIO40 ✓
          </div>
        </div>
      ) : (
        <>
          {/* Paid Ad Editorial Copy — Deliberately wide so "MONITOR" and "EDITION" sit DIRECTLY behind 41.8K likes! */}
          <div style={{ position: 'absolute', top: 184, left: 68, right: 16 }}>
            <div
              style={{
                display: 'inline-block',
                padding: '7px 16px',
                borderRadius: 999,
                background: '#18181B',
                color: '#FAFAFA',
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              PAID SOCIAL CAMPAIGN · $2,000 SPEND
            </div>
            <div
              style={{
                marginTop: 18,
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                color: '#18181B',
              }}
            >
              FIELD STUDIO MONITOR
              <br />
              WALNUT LIMITED EDITION
            </div>
            <div style={{ marginTop: 12, fontSize: 25, fontWeight: 700, color: '#3F3F46' }}>
              Acoustic Desk Monitor 02 · Studio Pair
            </div>
          </div>

          {/* Product Hardware Hero */}
          <div
            style={{
              position: 'absolute',
              top: 472,
              left: 224,
              width: 310,
              height: 332,
              borderRadius: 52,
              background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 48%, #1C1917 100%)',
              boxShadow: '0 28px 54px rgba(45, 34, 24, 0.32)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 52,
                right: 48,
                width: 58,
                height: 58,
                borderRadius: 999,
                background: '#D94E2A',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 50,
                left: 52,
                width: 142,
                height: 142,
                borderRadius: 999,
                border: '7px solid rgba(255,255,255,0.32)',
              }}
            />
          </div>

          {/* THE FATAL PROMO CODE placed at bottom-right DIRECTLY UNDERNEATH TikTok's MUTE button! */}
          <div
            style={{
              position: 'absolute',
              right: 26,
              bottom: 24,
              padding: '18px 26px',
              borderRadius: 18,
              background: '#FEF08A',
              border: '4px solid #CA8A04',
              color: '#713F12',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 29,
              fontWeight: 900,
              boxShadow: '0 12px 28px rgba(0,0,0,0.2)',
              zIndex: 4,
            }}
          >
            USE CODE: STUDIO40
          </div>
        </>
      )}

      {/* Simulated TikTok Top Feed Chrome */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 120,
          background: showXrayMasks
            ? `rgba(220, 38, 38, ${0.40 + hazardPulse * 0.12})`
            : 'linear-gradient(180deg, rgba(15,15,20,0.62) 0%, transparent 100%)',
          borderBottom: showXrayMasks ? '3px dashed #FCA5A5' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 34,
          color: '#FFFFFF',
          fontSize: 23,
          fontWeight: 800,
          zIndex: 8,
        }}
      >
        <span style={{ opacity: 0.72 }}>Following</span>
        <span style={{ borderBottom: '4px solid #FFFFFF', paddingBottom: 4 }}>For You</span>
      </div>

      {/* Simulated TikTok Right Engagement Stack (Physically covering "MONITOR" and "EDITION"!) */}
      <div
        style={{
          position: 'absolute',
          top: 236,
          right: 18,
          width: 196,
          padding: '18px 12px',
          borderRadius: 26,
          background: showXrayMasks ? 'rgba(220, 38, 38, 0.76)' : 'rgba(20, 20, 26, 0.68)',
          border: `3px dashed rgba(248, 113, 113, ${hazardPulse})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 20,
          zIndex: 9,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36, color: '#FB7185' }}>♥</div>
          <div>41.8K</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32 }}>💬</div>
          <div>912</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, color: '#FACC15' }}>★</div>
          <div>4.4K</div>
        </div>
      </div>

      {/* Simulated TikTok Sponsored Caption + Shop Now + Semi-Translucent MUTE directly burying STUDIO40! */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 248,
          padding: '18px 26px',
          background: showXrayMasks ? 'rgba(220, 38, 38, 0.44)' : 'rgba(18, 18, 24, 0.46)',
          borderTop: `4px solid rgba(239, 68, 68, ${hazardPulse})`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              background: 'rgba(0,0,0,0.68)',
              color: '#FFFFFF',
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            @fieldstudio · Sponsored
          </span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              background: rescuedOnSpecimen ? '#15803D' : '#DC2626',
              color: '#FFFFFF',
              fontSize: 17,
              fontWeight: 900,
            }}
          >
            {rescuedOnSpecimen ? '720×1020 CLEAR' : 'DEAD ZONE COLLISION'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 520,
              padding: '16px 24px',
              borderRadius: 16,
              background: 'rgba(239, 68, 68, 0.88)',
              color: '#FFFFFF',
              fontSize: 24,
              fontWeight: 900,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>Shop Now</span>
            <span>→</span>
          </div>

          {/* TikTok Floating Mute Button sitting directly over "STUDIO40" */}
          <div
            style={{
              marginLeft: 'auto',
              width: 132,
              height: 84,
              borderRadius: 20,
              background: 'rgba(15, 15, 20, 0.82)',
              border: '3.5px solid #F87171',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: 18,
            }}
          >
            <span style={{ fontSize: 26 }}>🔇</span>
            <span>MUTE</span>
          </div>
        </div>
      </div>

      {/* Continuous Forensic Laser Scan Line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: scanY,
          height: 5,
          background: rescuedOnSpecimen ? '#22C55E' : '#EF4444',
          boxShadow: `0 0 24px 5px ${rescuedOnSpecimen ? 'rgba(34,197,94,0.75)' : 'rgba(239,68,68,0.75)'}`,
          opacity: 0.72,
          zIndex: 14,
        }}
      />
    </div>
  );
};

export const SafeZoneForensicRoast: React.FC = () => {
  const frame = useCurrentFrame();

  // Safe clamped camera movement (<1.0s cuts, ZERO sliced text at stage edges!)
  let zoom = 1.0;
  let origin = '50% 50%';
  let tilt = 0;

  if (frame < 26) {
    zoom = interpolate(frame, [0, 25], [1.0, 1.04]);
    origin = '50% 55%';
  } else if (frame < 54) {
    zoom = interpolate(frame, [26, 53], [1.06, 1.14]);
    origin = '66% 80%';
    tilt = -0.6;
  } else if (frame < 82) {
    zoom = interpolate(frame, [54, 81], [1.14, 1.08]);
    origin = '62% 78%';
    tilt = 0.5;
  } else if (frame < 110) {
    zoom = interpolate(frame, [82, 109], [1.03, 1.1]);
    origin = '54% 72%';
  } else if (frame < 138) {
    zoom = interpolate(frame, [110, 137], [1.0, 1.07]);
    origin = '50% 56%';
  } else if (frame < 168) {
    zoom = interpolate(frame, [138, 167], [1.07, 1.14]);
    origin = '65% 80%';
  } else if (frame < 198) {
    zoom = interpolate(frame, [168, 197], [1.08, 1.0]);
    origin = '50% 50%';
  } else if (frame < 226) {
    zoom = interpolate(frame, [198, 225], [1.04, 1.13]);
    origin = '66% 34%';
    tilt = 0.6;
  } else if (frame < 254) {
    zoom = interpolate(frame, [226, 253], [1.13, 1.07]);
    origin = '64% 36%';
    tilt = -0.5;
  } else if (frame < 282) {
    zoom = interpolate(frame, [254, 281], [1.04, 1.11]);
    origin = '60% 38%';
  } else if (frame < 310) {
    zoom = interpolate(frame, [282, 309], [1.0, 1.06]);
    origin = '50% 48%';
  } else if (frame < 336) {
    zoom = interpolate(frame, [310, 335], [1.06, 1.01]);
    origin = '50% 52%';
  } else if (frame < XRAY_RESCUE_AT) {
    zoom = interpolate(frame, [336, XRAY_RESCUE_AT - 1], [1.01, 1.05]);
  } else if (frame < BROWSER_AT) {
    zoom = interpolate(frame, [XRAY_RESCUE_AT, BROWSER_AT - 1], [1.0, 1.06]);
    origin = '46% 48%';
  }

  const inBrowserDemo = frame >= BROWSER_AT && frame < CLOSER_AT;
  const demoCapture =
    frame < 466
      ? 'captures/safezonecrop/v72-fit-tiktok-before-2x.png'
      : 'captures/safezonecrop/v72-fit-tiktok-autofit-2x.png';

  const isGreenPhase = frame >= XRAY_RESCUE_AT;

  return (
    <ReelMasterShell
      manifest={manifest}
      musicBed="lofi-groove-bed"
      primaryGlow={isGreenPhase ? '#22C55E' : '#F43F5E'}
      secondaryGlow="#FACC15"
      accentColor={isGreenPhase ? '#22C55E' : '#FACC15'}
      sfxCues={SFX_CUES}
      cutFrames={CUT_FRAMES}
      closerStartFrame={CLOSER_AT}
    >
      {frame < CLOSER_AT ? (
        <>
          <TopContextPill
            tag={
              inBrowserDemo
                ? 'PRE-EXPORT BROWSER CHECK'
                : frame >= XRAY_RESCUE_AT
                  ? 'TIKTOK 720×1020 SAFE POLYGON'
                  : frame < 198
                    ? 'PAID SOCIAL AD ROAST · PART 1'
                    : 'PAID SOCIAL AD ROAST · PART 2'
            }
            headline={
              inBrowserDemo
                ? 'Toss into safezonecrop.com/tiktok before export'
                : frame >= XRAY_RESCUE_AT
                  ? 'Headline & STUDIO40 clear stepped 300px rail'
                  : frame < 198
                    ? 'Promo code buried behind TikTok Mute button'
                    : 'Headline crushed behind 41.8K likes rail'
            }
            accentColor={isGreenPhase ? '#22C55E' : '#FB7185'}
            statusPill={isGreenPhase ? '720×1020 ✓' : '$2K FAIL'}
          />

          <PunchStageFrame
            accentColor={isGreenPhase ? '#22C55E' : '#FB7185'}
            zoom={inBrowserDemo ? 1 : zoom}
            origin={origin}
            tiltDeg={inBrowserDemo ? 0 : tilt}
            bg={inBrowserDemo ? '#FFFFFF' : '#F5EFE6'}
          >
            {inBrowserDemo ? (
              <RetinaBrowserCard
                captureSrc={demoCapture}
                urlLabel="safezonecrop.com/tiktok"
                accentColor="#22C55E"
              />
            ) : (
              <PaidAdFailSpecimen
                showXrayMasks={(frame >= 138 && frame < 198) || (frame >= 282 && frame < XRAY_RESCUE_AT)}
                rescuedOnSpecimen={frame >= XRAY_RESCUE_AT}
              />
            )}
          </PunchStageFrame>

          {/* Beat 1: Promo Code Behind Mute Button Callouts (clear of top headline!) */}
          <RoughCircle
            x={580}
            y={1148}
            width={384}
            height={162}
            atFrame={28}
            untilFrame={136}
            color="#FF4D4F"
          />
          <RoughArrow
            fromX={452}
            fromY={985}
            toX={656}
            toY={1180}
            atFrame={34}
            untilFrame={136}
            color="#FACC15"
          />
          <FloatingCalloutChip
            text="CODE BURIED BY MUTE"
            subtext="STUDIO40 = 0 CLICKS"
            x={114}
            y={924}
            atFrame={54}
            untilFrame={166}
            accentColor="#EF4444"
          />
          <LiveMetricTicker
            label="AD SPEND AT RISK"
            prefix="$"
            fromValue={0}
            toValue={2000}
            suffix=""
            decimals={0}
            x={114}
            y={798}
            atFrame={82}
            durationFrames={26}
            untilFrame={196}
            accentColor="#F97316"
          />

          {/* Beat 2: Right-Rail 41.8K Likes Physically Crushing "MONITOR / EDITION" */}
          <RoughCircle
            x={646}
            y={428}
            width={318}
            height={224}
            atFrame={202}
            untilFrame={308}
            color="#FACC15"
          />
          <RoughArrow
            fromX={476}
            fromY={686}
            toX={716}
            toY={536}
            atFrame={210}
            untilFrame={308}
            color="#FB7185"
          />
          <FloatingCalloutChip
            text="41.8K LIKES CRUSH COPY"
            subtext="300px STEPPED TIKTOK RAIL"
            x={114}
            y={690}
            atFrame={226}
            untilFrame={334}
            accentColor="#FB7185"
            tiltDeg={1.8}
          />
          <LiveMetricTicker
            label="HEADLINE OBSTRUCTED"
            fromValue={120}
            toValue={486}
            suffix=" px"
            decimals={0}
            x={114}
            y={824}
            atFrame={254}
            durationFrames={24}
            untilFrame={358}
            accentColor="#EF4444"
          />

          {/* Beat 3: Clean Browser Check Chip at y=476 (ZERO collision with y=204..340 URL bar or header!) */}
          <FloatingCalloutChip
            text="SAFE 720×1020 PX"
            subtext="TIKTOK 300px RAIL CLEARED"
            x={106}
            y={476}
            atFrame={468}
            untilFrame={CLOSER_AT - 3}
            accentColor="#22C55E"
            tiltDeg={-1.6}
          />
        </>
      ) : null}

      <CreatorBookmarkCloser
        atFrame={CLOSER_AT}
        accentColor="#22C55E"
        safeLabel="SAFE 720×1020 PX"
        noteText="Sanity-check your ad frame before you export:"
      />
    </ReelMasterShell>
  );
};
