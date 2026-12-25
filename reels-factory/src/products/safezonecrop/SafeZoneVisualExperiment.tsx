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
import manifestJson from './02-visual-experiment-audio-manifest.json';
import {
  CreatorBookmarkCloser,
  PunchStageFrame,
  ReelMasterShell,
  RetinaBrowserCard,
  TopContextPill,
  type SfxCue,
} from './SafeZoneV72Shared';

const manifest = manifestJson as ReelAudioManifest;
const GREEN_REVEAL_AT = 333; // Exact frame Chris says "Only that green box survives every feed"
const BROWSER_AT = 413;      // Exact frame Chris says "test mine on safezonecrop.com"
const CLOSER_AT = 456;       // 76 frames (2.53s = 14.3% bookmark closer)

// Strictly <= 30f (<= 1.0s) between every visual shift across 532 frames!
const CUT_FRAMES = [
  8, 34, 60, 88, 118, 147, 176, 204, 232, 260, 286, 310,
  GREEN_REVEAL_AT, 360, 386, BROWSER_AT, 435, CLOSER_AT, 484, 508,
] as const;

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'pop', volume: 0.52 },
  { at: 8, sfx: 'pop', volume: 0.58 },
  { at: 34, sfx: 'pop', volume: 0.58 },
  { at: 60, sfx: 'pop', volume: 0.58 },
  { at: 118, sfx: 'tick', volume: 0.5 },
  { at: 147, sfx: 'whoosh', volume: 0.48 },
  { at: 176, sfx: 'buzzer', volume: 0.48 },
  { at: 180, sfx: 'shutter', volume: 0.52 },
  { at: GREEN_REVEAL_AT, sfx: 'ding', volume: 0.62 },
  { at: 360, sfx: 'pop', volume: 0.5 },
  { at: BROWSER_AT, sfx: 'whoosh', volume: 0.55 },
  { at: 435, sfx: 'click', volume: 0.58 },
  { at: CLOSER_AT, sfx: 'whoosh', volume: 0.52 },
];

const StackedDeadZoneExperiment: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hasTikTok = frame >= 8;
  const hasReels = frame >= 34;
  const hasShorts = frame >= 60;
  const hasMeta = frame >= 176;
  const showGreenSafe = frame >= GREEN_REVEAL_AT;

  const tiktokPop = hasTikTok ? spring({ frame: frame - 8, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const reelsPop = hasReels ? spring({ frame: frame - 34, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const shortsPop = hasShorts ? spring({ frame: frame - 60, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const metaPop = hasMeta ? spring({ frame: frame - 176, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const greenPop = showGreenSafe
    ? spring({ frame: frame - GREEN_REVEAL_AT, fps, config: SPRING_PRESETS.uiCard })
    : 0;

  const gridShift = (frame * 2) % 40;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#F4F3EF',
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Tactile Drafting Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          transform: `translateY(${gridShift}px)`,
          backgroundImage:
            'linear-gradient(to right, rgba(24,24,27,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.07) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Underlying Sample Creative Specimen on Frame 1 (Zero empty white void at frame-0012!) */}
      <div
        style={{
          position: 'absolute',
          inset: 28,
          borderRadius: 20,
          background: 'linear-gradient(155deg, #FBF8F3 0%, #EFE5D6 60%, #DFCCB5 100%)',
          border: '2px dashed rgba(24,24,27,0.18)',
        }}
      />

      {/* Center Specimen Readout (Positioned cleanly inside the surviving pocket) */}
      <div
        style={{
          position: 'absolute',
          top: 256,
          left: 88,
          width: 530,
          color: '#18181B',
          zIndex: 6,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 19,
            fontWeight: 700,
            color: '#52525B',
          }}
        >
          1080 × 1920 MASTER FRAME
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            lineHeight: 1.08,
            marginTop: 8,
          }}
        >
          {showGreenSafe
            ? 'SURVIVING POCKET:\n715 × 868 PX'
            : hasMeta
              ? '4 APPS STACKED:\n38.6% BLOCKED'
              : 'HOW MUCH SCREEN\nDO YOU OWN?'}
        </div>
      </div>

      {/* LAYER 1 (f=8): TikTok 240px Top + Stepped 300px Right Rail (Inset 26px so zoom never slices!) */}
      {hasTikTok ? (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 140 * tiktokPop,
              background: 'rgba(239, 68, 68, 0.34)',
              borderBottom: '3px solid #EF4444',
              padding: '26px 32px',
              zIndex: 8,
            }}
          >
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 8,
                background: '#18181B',
                color: '#FCA5A5',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              L1 · TIKTOK TOP 240px
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 492,
              width: 250 * tiktokPop,
              height: 240,
              background: 'rgba(239, 68, 68, 0.48)',
              borderLeft: '4px solid #DC2626',
              borderTop: '4px solid #DC2626',
              padding: '16px 24px 16px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 8,
            }}
          >
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                background: '#18181B',
                color: '#FCA5A5',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              TIKTOK 300px RAIL
            </span>
          </div>
        </>
      ) : null}

      {/* LAYER 2 (f=34): Instagram Reels 180px Right Rail (Wider + inset so "180px" NEVER clips!) + 420px Bottom */}
      {hasReels ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 54 * reelsPop,
              background: 'rgba(249, 115, 22, 0.36)',
              borderRight: '3px dashed #EA580C',
              zIndex: 9,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 222,
              width: 172 * reelsPop,
              height: 270,
              background: 'rgba(225, 29, 72, 0.42)',
              borderLeft: '3.5px solid #E11D48',
              paddingRight: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9,
            }}
          >
            <span
              style={{
                padding: '5px 10px',
                borderRadius: 8,
                background: '#18181B',
                color: '#FDA4AF',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 16,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              REELS 180px
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 246 * reelsPop,
              background: 'rgba(225, 29, 72, 0.36)',
              borderTop: '3px dashed #E11D48',
              padding: '16px 32px',
              zIndex: 9,
            }}
          >
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 8,
                background: '#18181B',
                color: '#FDA4AF',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              L2 · IG REELS CAPTION 420px
            </span>
          </div>
        </>
      ) : null}

      {/* LAYER 3 (f=60): YouTube Shorts 380px (19.8%) Deep Top Search & Camera Header */}
      {hasShorts ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 222 * shortsPop,
            background: 'rgba(220, 38, 38, 0.52)',
            borderBottom: '4px solid #B91C1C',
            padding: '150px 32px 16px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            zIndex: 10,
          }}
        >
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              background: '#18181B',
              color: '#FCA5A5',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            L3 · YT SHORTS TOP 380px (19.8%)
          </span>
        </div>
      ) : null}

      {/* LAYER 4 (f=176): Meta Paid Stories & Reels 672px (35%) Sponsored Shop Drawer */}
      {hasMeta ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 384 * metaPop,
            background: 'rgba(185, 28, 28, 0.68)',
            borderTop: '5px solid #EF4444',
            padding: '22px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            zIndex: 11,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                padding: '7px 16px',
                borderRadius: 10,
                background: '#18181B',
                color: '#FCA5A5',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 19,
                fontWeight: 800,
              }}
            >
              L4 · META PAID CTA 672px (35.0%)
            </span>
            <span
              style={{
                padding: '7px 14px',
                borderRadius: 10,
                background: '#FEE2E2',
                color: '#991B1B',
                fontWeight: 900,
                fontSize: 18,
              }}
            >
              DEAD ZONE
            </span>
          </div>
        </div>
      ) : null}

      {/* SURVIVING UNIVERSAL SAFE POLYGON (f=333): Synced to "Only that green box survives every feed"! */}
      {showGreenSafe ? (
        <svg
          width="900"
          height="1116"
          viewBox="0 0 900 1116"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: greenPop,
            zIndex: 18,
          }}
        >
          <polygon
            points="54,222 728,222 728,492 650,492 650,732 54,732"
            fill="rgba(34, 197, 94, 0.24)"
            stroke="#16A34A"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <rect x="82" y="656" width="298" height="54" rx="12" fill="#15803D" />
          <text
            x="104"
            y="691"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
            fontSize="23"
            fontWeight="800"
          >
            ✓ SAFE 715×868 PX
          </text>
        </svg>
      ) : null}
    </div>
  );
};

export const SafeZoneVisualExperiment: React.FC = () => {
  const frame = useCurrentFrame();

  const inBrowser = frame >= BROWSER_AT && frame < CLOSER_AT;
  // Gentle clamped stage zoom (<= 1.03) so ZERO right-rail or top badges ever clip!
  const stageZoom =
    frame < 88
      ? interpolate(frame, [0, 87], [1.0, 1.02])
      : frame < 176
        ? interpolate(frame, [88, 175], [1.02, 1.0])
        : frame < GREEN_REVEAL_AT
          ? interpolate(frame, [176, GREEN_REVEAL_AT - 1], [1.0, 1.03])
          : interpolate(frame, [GREEN_REVEAL_AT, BROWSER_AT - 1], [1.03, 1.0], {
              extrapolateRight: 'clamp',
            });

  const browserCapture =
    frame < 435
      ? 'captures/safezonecrop/v72-fit-home-before-2x.png'
      : 'captures/safezonecrop/v72-fit-home-autofit-2x.png';

  const tickerFrom = frame < 34 ? 0 : frame < 60 ? 14.2 : frame < 176 ? 26.8 : 33.4;
  const tickerTo = frame < 8 ? 0 : frame < 34 ? 14.2 : frame < 60 ? 26.8 : frame < 176 ? 33.4 : 38.6;
  const tickerStart = frame < 8 ? 0 : frame < 34 ? 8 : frame < 60 ? 34 : frame < 176 ? 60 : 176;

  return (
    <ReelMasterShell
      manifest={manifest}
      musicBed="tense-tick-bed"
      primaryGlow={frame >= GREEN_REVEAL_AT ? '#22C55E' : '#EF4444'}
      secondaryGlow="#38BDF8"
      accentColor={frame >= GREEN_REVEAL_AT ? '#22C55E' : '#F97316'}
      sfxCues={SFX_CUES}
      cutFrames={CUT_FRAMES}
      closerStartFrame={CLOSER_AT}
    >
      {frame < CLOSER_AT ? (
        <>
          <TopContextPill
            tag={inBrowser ? 'LIVE 4-APP UNION TESTER' : 'VISUAL UI EXPERIMENT · 1080×1920'}
            headline={
              inBrowser
                ? 'Test all 4 vertical feeds in one browser tab'
                : frame >= GREEN_REVEAL_AT
                  ? 'Only this 715×868 green pocket survives all 4'
                  : 'Stacking TikTok + Reels + Shorts + Meta UI'
            }
            accentColor={frame >= GREEN_REVEAL_AT ? '#22C55E' : '#F97316'}
            statusPill={
              frame >= GREEN_REVEAL_AT
                ? '715×868 ✓'
                : frame >= 176
                  ? '38.6% DEAD'
                  : frame >= 60
                    ? '33.4% DEAD'
                    : frame >= 34
                      ? '26.8% DEAD'
                      : frame >= 8
                        ? '14.2% DEAD'
                        : '0.0% DEAD'
            }
          />

          <PunchStageFrame
            accentColor={frame >= GREEN_REVEAL_AT ? '#22C55E' : '#EF4444'}
            zoom={inBrowser ? 1 : stageZoom}
            origin="50% 50%"
            bg="#FFFFFF"
          >
            {inBrowser ? (
              <RetinaBrowserCard
                captureSrc={browserCapture}
                urlLabel="safezonecrop.com"
                accentColor="#22C55E"
              />
            ) : (
              <StackedDeadZoneExperiment />
            )}
          </PunchStageFrame>

          {/* Climbing Dead-Zone Percentage Counter (Positioned at y=585 inside clean grid pocket — ZERO badge overlap!) */}
          {frame >= 8 && frame < GREEN_REVEAL_AT ? (
            <LiveMetricTicker
              key={`ticker-${tickerStart}`}
              label="SCREEN BLOCKED BY APP UI"
              fromValue={tickerFrom}
              toValue={tickerTo}
              suffix="%"
              decimals={1}
              x={164}
              y={592}
              atFrame={tickerStart}
              durationFrames={18}
              untilFrame={GREEN_REVEAL_AT - 2}
              accentColor={frame >= 176 ? '#EF4444' : '#F97316'}
            />
          ) : null}

          <FloatingCalloutChip
            text="3 APPS STACKED"
            subtext="TOP + RIGHT RAIL CRUSHED"
            x={164}
            y={712}
            atFrame={90}
            untilFrame={174}
            accentColor="#F97316"
            tiltDeg={1.6}
          />

          {/* Positioned at y=732 cleanly ABOVE L4 Meta Paid CTA (which starts at y=936 — ZERO text collision!) */}
          <FloatingCalloutChip
            text="META 35% SHOP DRAWER"
            subtext="672px BOTTOM WIPEOUT"
            x={164}
            y={726}
            atFrame={184}
            untilFrame={GREEN_REVEAL_AT - 3}
            accentColor="#EF4444"
          />

          {/* Clean Green Circle framing the center safe zone ABOVE "✓ SAFE 715×868 PX" (y=860) */}
          <RoughCircle
            x={148}
            y={438}
            width={530}
            height={386}
            atFrame={GREEN_REVEAL_AT + 6}
            untilFrame={BROWSER_AT - 2}
            color="#22C55E"
            strokeWidth={7}
          />
          <RoughArrow
            fromX={762}
            fromY={358}
            toX={612}
            toY={472}
            atFrame={GREEN_REVEAL_AT + 14}
            untilFrame={BROWSER_AT - 2}
            color="#FACC15"
          />

          {/* Browser Demo Chip at y=476 (ZERO URL bar or brand header collision!) */}
          <FloatingCalloutChip
            text="AUTO-FIT INSIDE UNION"
            subtext="CLEARS ALL 4 PLATFORMS"
            x={106}
            y={476}
            atFrame={416}
            untilFrame={CLOSER_AT - 3}
            accentColor="#22C55E"
          />
        </>
      ) : null}

      <CreatorBookmarkCloser
        atFrame={CLOSER_AT}
        accentColor="#22C55E"
        safeLabel="SAFE 715×868 PX"
        noteText="Keep the 4-platform safe-zone overlay pinned:"
      />
    </ReelMasterShell>
  );
};
