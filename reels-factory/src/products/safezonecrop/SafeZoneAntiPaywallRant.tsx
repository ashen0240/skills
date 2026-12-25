import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  FloatingCalloutChip,
  LiveMetricTicker,
  RedXStamp,
  RoughArrow,
  RoughCircle,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './05-anti-paywall-rant-audio-manifest.json';
import {
  CreatorBookmarkCloser,
  PunchStageFrame,
  ReelMasterShell,
  RetinaBrowserCard,
  TopContextPill,
  type SfxCue,
} from './SafeZoneV72Shared';

const manifest = manifestJson as ReelAudioManifest;
// 78% Rant (f=0..484 = 16.13s) -> 22% Casual Free Browser Tab + Bookmark Closer (f=485..624 = 4.63s)!
const FREE_TAB_AT = 485;
const CLOSER_AT = 544; // 80 frames (2.67s = 12.8% bookmark closer)

// Strictly <= 30f (<= 1.0s) between every visual shift across all 624 frames!
const CUT_FRAMES = [
  28, 56, 84, 112, 140, 168, 196, 222, 250, 278, 304, 330,
  358, 384, 412, 438, 462, FREE_TAB_AT, 514, CLOSER_AT, 572, 598,
] as const;

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'pop', volume: 0.52 },
  { at: 28, sfx: 'buzzer', volume: 0.48 },
  { at: 56, sfx: 'whoosh', volume: 0.48 },
  { at: 112, sfx: 'tick', volume: 0.5 },
  { at: 168, sfx: 'buzzer', volume: 0.52 },
  { at: 222, sfx: 'whoosh', volume: 0.5 },
  { at: 250, sfx: 'tick', volume: 0.5 },
  { at: 330, sfx: 'whoosh', volume: 0.52 },
  { at: 368, sfx: 'shutter', volume: 0.58 },
  { at: 372, sfx: 'buzzer', volume: 0.48 },
  { at: FREE_TAB_AT, sfx: 'whoosh', volume: 0.58 },
  { at: FREE_TAB_AT + 4, sfx: 'ding', volume: 0.62 },
  { at: 514, sfx: 'click', volume: 0.56 },
  { at: CLOSER_AT, sfx: 'whoosh', volume: 0.52 },
];

const BloatwarePaywallParodyStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modal2Pop = frame >= 56 ? spring({ frame: frame - 56, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const modal3Pop = frame >= 222 ? spring({ frame: frame - 222, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const modal4Pop = frame >= 330 ? spring({ frame: frame - 330, fps, config: SPRING_PRESETS.uiCard }) : 0;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#E2E8F0',
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        overflow: 'hidden',
        padding: 30,
      }}
    >
      {/* Sad Blurred Hostage Canvas Behind Paywalls */}
      <div
        style={{
          position: 'absolute',
          inset: 34,
          borderRadius: 22,
          background: 'linear-gradient(145deg, #CBD5E1 0%, #94A3B8 100%)',
          border: '3px dashed #64748B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: 'blur(1.5px)',
        }}
      >
        <span style={{ fontSize: 38, fontWeight: 900, color: '#334155' }}>
          9:16_Client_Cut_v4.mp4 (LOCKED)
        </span>
      </div>

      {/* POPUP 1 (f=0..): Mandatory Workspace Account + Work Email Verification Wall */}
      <div
        style={{
          position: 'absolute',
          top: 74,
          left: 48,
          right: 48,
          padding: '26px 30px',
          borderRadius: 24,
          background: '#FFFFFF',
          border: '3px solid #94A3B8',
          boxShadow: '0 24px 54px rgba(0,0,0,0.28)',
          transform: 'rotate(-1.1deg)',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: '#DC2626', letterSpacing: '0.05em' }}>
          STEP 1 OF 4 · ACCOUNT REQUIRED
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: '#0F172A', marginTop: 6 }}>
          Create Team Workspace to View Safe-Zone Lines
        </div>
        <div
          style={{
            marginTop: 14,
            padding: '13px 18px',
            borderRadius: 12,
            background: '#F1F5F9',
            border: '2px solid #CBD5E1',
            color: '#64748B',
            fontSize: 20,
            fontWeight: 600,
          }}
        >
          Enter work email + 6-digit OTP + credit card…
        </div>
      </div>

      {/* POPUP 2 (f=56..): $19/mo Annual-Only Subscription Modal */}
      {frame >= 56 ? (
        <div
          style={{
            position: 'absolute',
            top: 296,
            left: 38,
            right: 38,
            transform: `scale(${0.86 + modal2Pop * 0.14}) rotate(1.3deg)`,
            padding: '28px 32px',
            borderRadius: 26,
            background: '#18181B',
            border: '3.5px solid #EF4444',
            color: '#FFFFFF',
            boxShadow: '0 30px 70px rgba(0,0,0,0.52)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#FCA5A5' }}>
              PRO ENTERPRISE PIXEL TIER
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                background: '#EF4444',
                fontWeight: 900,
                fontSize: 20,
              }}
            >
              $19 / MONTH
            </span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, marginTop: 12, lineHeight: 1.15 }}>
            Upgrade to unlock 1080×1920 rectangle overlay
          </div>
          <div style={{ fontSize: 20, color: '#A1A1AA', marginTop: 8 }}>
            *Billed $228/yr upfront · 50 MB cloud upload limit
          </div>
        </div>
      ) : null}

      {/* POPUP 3 (f=222..): Slow Cloud Upload Queue (Synced to "Plus a slow cloud upload queue—") */}
      {frame >= 222 ? (
        <div
          style={{
            position: 'absolute',
            top: 590,
            left: 48,
            right: 48,
            transform: `scale(${0.86 + modal3Pop * 0.14}) rotate(-0.8deg)`,
            padding: '26px 28px',
            borderRadius: 22,
            background: '#FFFFFF',
            border: '3.5px solid #F97316',
            color: '#18181B',
            boxShadow: '0 26px 60px rgba(0,0,0,0.38)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 22, fontWeight: 900 }}>
              Uploading raw .MP4 to cloud queue…
            </span>
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 20,
                fontWeight: 800,
                color: '#EA580C',
              }}
            >
              {Math.min(19, 8 + Math.floor((frame - 222) / 9))}% (Est. 43s)
            </span>
          </div>
          <div
            style={{
              marginTop: 14,
              height: 14,
              borderRadius: 999,
              background: '#E4E4E7',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(24, 10 + ((frame - 222) * 0.14))}%`,
                height: '100%',
                background: '#F97316',
              }}
            />
          </div>
        </div>
      ) : null}

      {/* POPUP 4 (f=330..): Giant Obnoxious Watermark Across a Basic Transparent Rectangle */}
      {frame >= 330 ? (
        <div
          style={{
            position: 'absolute',
            inset: 42,
            transform: `scale(${0.88 + modal4Pop * 0.12})`,
            borderRadius: 28,
            background: 'rgba(24, 24, 27, 0.95)',
            border: '5px dashed #EF4444',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 150,
            gap: 22,
            boxShadow: '0 32px 80px rgba(0,0,0,0.65)',
          }}
        >
          <div
            style={{
              padding: '22px 38px',
              borderRadius: 18,
              border: '5px solid #F87171',
              color: '#FCA5A5',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 38,
              fontWeight: 900,
              transform: 'rotate(-6deg)',
              textAlign: 'center',
            }}
          >
            SAMPLE WATERMARK
            <br />
            PAY $19 TO EXPORT PNG
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#E4E4E7' }}>
            (Literally 4 subtraction equations)
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const SafeZoneAntiPaywallRant: React.FC = () => {
  const frame = useCurrentFrame();

  const inFreeTab = frame >= FREE_TAB_AT && frame < CLOSER_AT;

  const freeCapture =
    frame < 514
      ? 'captures/safezonecrop/v72-fit-home-before-2x.png'
      : 'captures/safezonecrop/v72-fit-meta-autofit-2x.png';

  const parodyZoom =
    frame < 56
      ? interpolate(frame, [0, 55], [1.0, 1.03])
      : frame < 222
        ? interpolate(frame, [56, 221], [1.0, 1.04])
        : frame < 330
          ? interpolate(frame, [222, 329], [1.02, 1.05])
          : interpolate(frame, [330, FREE_TAB_AT - 1], [1.0, 1.04]);

  return (
    <ReelMasterShell
      manifest={manifest}
      musicBed="upbeat-synth-bed"
      primaryGlow={inFreeTab || frame >= CLOSER_AT ? '#22C55E' : '#EF4444'}
      secondaryGlow={inFreeTab || frame >= CLOSER_AT ? '#38BDF8' : '#F97316'}
      accentColor={inFreeTab || frame >= CLOSER_AT ? '#22C55E' : '#FACC15'}
      sfxCues={SFX_CUES}
      cutFrames={CUT_FRAMES}
      closerStartFrame={CLOSER_AT}
    >
      {frame < CLOSER_AT ? (
        <>
          <TopContextPill
            tag={inFreeTab ? 'FREE BROWSER TAB · 0 UPLOADS' : '2026 SAAS SUBSCRIPTION FATIGUE'}
            headline={
              inFreeTab
                ? 'Free browser tab — no login, zero file uploads'
                : frame < 222
                  ? '$19/mo + workspace login for safe-zone lines?!'
                  : frame < 330
                    ? '43-second cloud upload queue for a rectangle?!'
                    : 'Watermarking basic pixel math should be illegal'
            }
            accentColor={inFreeTab ? '#22C55E' : '#FB7185'}
            statusPill={inFreeTab ? '$0 TAB' : '$228/YR?!'}
          />

          <PunchStageFrame
            accentColor={inFreeTab ? '#22C55E' : '#EF4444'}
            zoom={inFreeTab ? 1 : parodyZoom}
            origin="50% 50%"
            bg="#FFFFFF"
          >
            {inFreeTab ? (
              <RetinaBrowserCard
                captureSrc={freeCapture}
                urlLabel="safezonecrop.com"
                accentColor="#22C55E"
              />
            ) : (
              <BloatwarePaywallParodyStage />
            )}
          </PunchStageFrame>

          {/* Scoped Stamps, Arrow, Circle & Counter during the 78% Rant */}
          {frame >= 28 && frame < 55 ? (
            <RedXStamp label="MANDATORY LOGIN?!" atFrame={28} top="28%" fontSize={38} />
          ) : null}

          <RoughArrow
            fromX={620}
            fromY={840}
            toX={770}
            toY={582}
            atFrame={84}
            untilFrame={164}
            color="#FACC15"
          />

          <LiveMetricTicker
            label="BLOATED SAAS TAX"
            prefix="$"
            fromValue={0}
            toValue={228}
            suffix="/yr"
            decimals={0}
            x={116}
            y={860}
            atFrame={112}
            durationFrames={28}
            untilFrame={220}
            accentColor="#EF4444"
          />

          {frame >= 168 && frame < 221 ? (
            <RedXStamp label="$19/MO FOR LINES?!" atFrame={168} top="42%" fontSize={38} />
          ) : null}

          <RoughCircle
            x={118}
            y={776}
            width={820}
            height={196}
            atFrame={248}
            untilFrame={328}
            color="#F97316"
          />

          {/* Delayed 38f and placed at top="64%" BELOW "SAMPLE WATERMARK" so the joke stays 100% readable! */}
          {frame >= 368 && frame < FREE_TAB_AT ? (
            <RedXStamp label="BYE WATERMARK" atFrame={368} top="64%" fontSize={38} />
          ) : null}

          {/* Deadpan Free Browser Tab Receipt Chip at y=476 (ZERO URL bar or button collision!) */}
          <FloatingCalloutChip
            text="NO ACCOUNT · 0 BYTES SENT"
            subtext="JUST A FREE BROWSER TAB"
            x={106}
            y={476}
            atFrame={490}
            untilFrame={CLOSER_AT - 3}
            accentColor="#22C55E"
          />
        </>
      ) : null}

      <CreatorBookmarkCloser
        atFrame={CLOSER_AT}
        accentColor="#22C55E"
        safeLabel="SAFE 950×979 PX"
        noteText="Free browser tab. Zero uploads. Bookmark it:"
      />
    </ReelMasterShell>
  );
};
