import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CountdownQuizBar,
  FloatingCalloutChip,
  RedXStamp,
  RoughArrow,
  RoughCircle,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './04-eye-test-challenge-audio-manifest.json';
import {
  CreatorBookmarkCloser,
  ReelMasterShell,
  RetinaBrowserCard,
  TopContextPill,
  type SfxCue,
} from './SafeZoneV72Shared';

const manifest = manifestJson as ReelAudioManifest;
const COUNTDOWN_3S_AT = 121; // True 3.0s (90-frame) countdown synced to "You've got three seconds"!
const REVEAL_AT = 211;       // Exact frame Charlie says "Time's up—" (ZERO spoilers before f=211!)
const BROWSER_AT = 415;      // Exact frame Charlie says "I check mine on safezonecrop.com"
const CLOSER_AT = 456;       // 77 frames (2.57s = 14.4% bookmark closer)

// Strictly <= 30f (<= 1.0s) between every visual shift across 533 frames!
const CUT_FRAMES = [
  28, 56, 84, 112, COUNTDOWN_3S_AT, 151, 181, REVEAL_AT,
  238, 266, 294, 324, 354, 384, BROWSER_AT, 436, CLOSER_AT, 484, 508,
] as const;

const SFX_CUES: readonly SfxCue[] = [
  { at: 4, sfx: 'pop', volume: 0.52 },
  { at: 56, sfx: 'whoosh', volume: 0.44 },
  { at: 112, sfx: 'whoosh', volume: 0.44 },
  { at: COUNTDOWN_3S_AT, sfx: 'tick', volume: 0.58 },
  { at: 151, sfx: 'tick', volume: 0.6 },
  { at: 181, sfx: 'tick', volume: 0.64 },
  { at: REVEAL_AT, sfx: 'shutter', volume: 0.6 },
  { at: REVEAL_AT + 4, sfx: 'buzzer', volume: 0.48 },
  { at: 238, sfx: 'pop', volume: 0.52 },
  { at: 294, sfx: 'ding', volume: 0.62 },
  { at: BROWSER_AT, sfx: 'whoosh', volume: 0.55 },
  { at: 436, sfx: 'click', volume: 0.56 },
  { at: CLOSER_AT, sfx: 'whoosh', volume: 0.52 },
];

const EyeTestSplitSpecimen: React.FC<{ readonly revealed: boolean }> = ({ revealed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = revealed
    ? spring({ frame: frame - REVEAL_AT, fps, config: SPRING_PRESETS.uiCard })
    : 0;
  const scanY = 120 + ((frame * 11) % 780);

  const renderCard = (variant: 'A' | 'B') => {
    const isA = variant === 'A';
    // Zero color spoilers before REVEAL_AT!
    const borderCol = !revealed
      ? 'rgba(24, 24, 27, 0.24)'
      : isA
        ? '#EF4444'
        : '#16A34A';

    return (
      <div
        style={{
          flex: 1,
          height: '100%',
          borderRadius: 24,
          overflow: 'hidden',
          position: 'relative',
          background: 'linear-gradient(155deg, #F3EDE2 0%, #E0D2BF 54%, #C7B59D 100%)',
          border: `4px solid ${borderCol}`,
          boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
        }}
      >
        {/* Neutral Header Label before REVEAL_AT -> Verdict Badge after REVEAL_AT */}
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '8px 18px',
            borderRadius: 12,
            background: !revealed ? '#18181B' : isA ? '#DC2626' : '#15803D',
            color: '#FFFFFF',
            fontWeight: 900,
            fontSize: 22,
            zIndex: 20,
          }}
        >
          {!revealed ? `CUT ${variant}` : isA ? 'CUT A · BURIED' : 'CUT B · CLEAR ✓'}
        </div>

        {/* Shared Headline & Studio Speaker */}
        <div style={{ position: 'absolute', top: 152, left: 26, right: 26 }}>
          <div
            style={{
              fontSize: 37,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: '#18181B',
            }}
          >
            FIELD STUDIO
            <br />
            DESK DROP 04
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: isA ? 344 : 280,
            left: isA ? 104 : 84,
            width: 192,
            height: 208,
            borderRadius: 34,
            background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 48%, #1C1917 100%)',
            boxShadow: '0 22px 42px rgba(45,34,24,0.28)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 30,
              right: 28,
              width: 36,
              height: 36,
              borderRadius: 999,
              background: '#D94E2A',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 30,
              left: 30,
              width: 88,
              height: 88,
              borderRadius: 999,
              border: '5px solid rgba(255,255,255,0.34)',
            }}
          />
        </div>

        {/* THE EYE-TEST DIFFERENCE:
            Cut A puts the offer pill at bottom: 112 (looks balanced without UI, but sits DIRECTLY INSIDE the 236px Reels caption drawer!)
            Cut B puts the offer pill at top: 536 (100% inside the 860x1260 Reels safe polygon!) */}
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: isA ? 24 : 86,
            ...(isA ? { bottom: 112 } : { top: 536 }),
            padding: '14px 16px',
            borderRadius: 14,
            background: '#FEF08A',
            border: '3px solid #CA8A04',
            color: '#713F12',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 20,
            fontWeight: 900,
            textAlign: 'center',
            zIndex: 5,
          }}
        >
          40% OFF · FIELD40
        </div>

        {/* Neutral Pre-Reveal Inspection Scan Line (Zero Spoilers!) */}
        {!revealed ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanY,
              height: 4,
              background: 'rgba(250, 204, 21, 0.85)',
              boxShadow: '0 0 18px rgba(250, 204, 21, 0.8)',
              zIndex: 10,
            }}
          />
        ) : null}

        {/* REVEAL_AT (f=211): Instagram Reels X-Ray UI Chrome Slams Down on Both Cuts & VISIBLY BURIES Cut A's Offer! */}
        {revealed ? (
          <>
            {/* Top 220px Reels Header */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 118 * slam,
                background: 'rgba(220, 38, 38, 0.44)',
                borderBottom: '3px dashed #FCA5A5',
                zIndex: 14,
              }}
            />
            {/* Right 160px Engagement Rail */}
            <div
              style={{
                position: 'absolute',
                top: 118,
                right: 0,
                width: 68 * slam,
                bottom: 236,
                background: 'rgba(220, 38, 38, 0.48)',
                borderLeft: '3px dashed #FCA5A5',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                color: '#FFFFFF',
                fontSize: 22,
                fontWeight: 800,
                zIndex: 14,
              }}
            >
              <span>♥</span>
              <span>💬</span>
              <span>⌲</span>
            </div>
            {/* Bottom 420px Reels Caption & Audio Drawer (Directly crushes Cut A's bottom: 112 offer pill!) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 236 * slam,
                background: isA ? 'rgba(185, 28, 28, 0.72)' : 'rgba(220, 38, 38, 0.40)',
                borderTop: '4px solid #EF4444',
                padding: '16px 18px',
                color: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                zIndex: 15,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                @fieldstudio · Sponsored Reel
              </div>
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(0,0,0,0.62)',
                  fontSize: 16,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                ♫ Original Audio · Caption UI
              </div>
            </div>

            {/* Emerald 860x1260 Safe Polygon on Cut B */}
            {!isA ? (
              <div
                style={{
                  position: 'absolute',
                  top: 120,
                  left: 16,
                  right: 70,
                  bottom: 238,
                  border: '5px solid #16A34A',
                  borderRadius: 12,
                  boxShadow: 'inset 0 0 24px rgba(22,163,74,0.25)',
                  zIndex: 16,
                }}
              />
            ) : null}
          </>
        ) : null}
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '22px',
        background: '#E4E4E7',
        display: 'flex',
        gap: '18px',
      }}
    >
      {renderCard('A')}
      {renderCard('B')}
    </div>
  );
};

export const SafeZoneEyeTestChallenge: React.FC = () => {
  const frame = useCurrentFrame();

  const inCountdown = frame >= COUNTDOWN_3S_AT && frame < REVEAL_AT;
  const revealed = frame >= REVEAL_AT;
  const inBrowser = frame >= BROWSER_AT && frame < CLOSER_AT;

  // Active sub-second camera tracking (gentle <=1.05 post-reveal so neither card clips words at stage borders!)
  let zoom = 1.0;
  let origin = '50% 50%';
  if (frame >= 28 && frame < 56) {
    zoom = interpolate(frame, [28, 55], [1.0, 1.04]);
    origin = '28% 64%';
  } else if (frame >= 56 && frame < 112) {
    zoom = interpolate(frame, [56, 111], [1.04, 1.05]);
    origin = '72% 58%';
  } else if (frame >= 112 && frame < REVEAL_AT) {
    zoom = interpolate(frame, [112, REVEAL_AT - 1], [1.05, 1.0]);
    origin = '50% 55%';
  } else if (frame >= 238 && frame < 294) {
    zoom = interpolate(frame, [238, 293], [1.0, 1.04]);
    origin = '26% 82%';
  } else if (frame >= 294 && frame < BROWSER_AT) {
    zoom = interpolate(frame, [294, BROWSER_AT - 1], [1.04, 1.0]);
    origin = '74% 56%';
  }

  const browserCapture =
    frame < 436
      ? 'captures/safezonecrop/v72-fit-reels-before-2x.png'
      : 'captures/safezonecrop/v72-fit-reels-autofit-2x.png';

  return (
    <ReelMasterShell
      manifest={manifest}
      musicBed="tense-tick-bed"
      primaryGlow={!revealed ? '#FACC15' : frame >= 294 ? '#22C55E' : '#EF4444'}
      secondaryGlow="#38BDF8"
      accentColor={!revealed ? '#FACC15' : frame >= 294 ? '#22C55E' : '#FB7185'}
      sfxCues={SFX_CUES}
      cutFrames={CUT_FRAMES}
      closerStartFrame={CLOSER_AT}
    >
      {frame < CLOSER_AT ? (
        <>
          {inCountdown ? (
            /* Exact 3.0s (90-frame: 3s -> 2s -> 1s) Countdown Bar synced to "You've got three seconds"! */
            <CountdownQuizBar
              prompt="LOCK YOUR GUESS: CUT A OR CUT B?"
              startFrame={COUNTDOWN_3S_AT}
              durationFrames={REVEAL_AT - COUNTDOWN_3S_AT - 1}
              accentColor="#FACC15"
            />
          ) : (
            <TopContextPill
              tag={
                !revealed
                  ? 'SHORT-FORM EDITOR EYE TEST'
                  : inBrowser
                    ? 'REELS + 3:4 PROFILE GRID CHECK'
                    : 'X-RAY SAFE-ZONE REVEAL'
              }
              headline={
                !revealed
                  ? 'One cut gets buried on Reels — spot which one'
                  : inBrowser
                    ? 'Check Reels UI + 3:4 profile grid in a tab'
                    : frame < 294
                      ? 'Cut A dies directly under the 420px caption drawer'
                      : 'Cut B clears caption drawer & 160px icon rail'
              }
              accentColor={!revealed ? '#FACC15' : frame >= 294 ? '#22C55E' : '#FB7185'}
              statusPill={!revealed ? 'A vs B' : frame >= 294 ? 'CUT B WINS' : 'CUT A RIP'}
            />
          )}

          {/* Stage Wrapper (Offset below CountdownQuizBar only during the 3s countdown so zero overlap!) */}
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: inCountdown ? 286 : 204,
              width: 900,
              height: inCountdown ? 1034 : 1116,
            }}
          >
            {inBrowser ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 28,
                  overflow: 'hidden',
                  border: '3px solid #22C55E',
                  boxShadow: '0 28px 70px rgba(0,0,0,0.52)',
                  background: '#FFFFFF',
                }}
              >
                <RetinaBrowserCard
                  captureSrc={browserCapture}
                  urlLabel="safezonecrop.com/reels"
                  accentColor="#22C55E"
                />
              </div>
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 28,
                  overflow: 'hidden',
                  border: `3px solid ${!revealed ? '#FACC15' : frame >= 294 ? '#22C55E' : '#EF4444'}`,
                  boxShadow: '0 28px 70px rgba(0,0,0,0.52)',
                  background: '#E4E4E7',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                    transformOrigin: origin,
                  }}
                >
                  <EyeTestSplitSpecimen revealed={revealed} />
                </div>
              </div>
            )}
          </div>

          {/* Post-Reveal Annotations ONLY (Strictly >= REVEAL_AT = 211!) */}
          <RoughCircle
            x={116}
            y={1074}
            width={384}
            height={146}
            atFrame={REVEAL_AT + 8}
            untilFrame={292}
            color="#EF4444"
          />
          {/* Column-targeted RedXStamp strictly on Cut A (left="29%"), ZERO spillover onto Cut B! */}
          {frame >= 238 && frame < 292 ? (
            <RedXStamp label="CUT A BURIED" atFrame={238} left="29%" top="50%" fontSize={32} />
          ) : null}

          {/* Cut B Green Circle cleanly framing Cut B's y=762 offer pill WITHOUT crossing through the text! */}
          <RoughCircle
            x={548}
            y={712}
            width={344}
            height={142}
            atFrame={296}
            untilFrame={BROWSER_AT - 2}
            color="#22C55E"
          />
          <RoughArrow
            fromX={412}
            fromY={618}
            toX={548}
            toY={748}
            atFrame={304}
            untilFrame={BROWSER_AT - 2}
            color="#FACC15"
          />
          {/* Placed on Cut B's column below the speaker (y=882) so zero headline collision! */}
          <FloatingCalloutChip
            text="CUT B: 100% READABLE"
            subtext="860×1260 REELS SAFE BOX"
            x={548}
            y={882}
            atFrame={300}
            untilFrame={BROWSER_AT - 2}
            accentColor="#22C55E"
            tiltDeg={-1.4}
          />

          {/* Browser Check Chip at y=476 (ZERO URL bar or brand header collision!) */}
          <FloatingCalloutChip
            text="REELS + 3:4 GRID OVERLAY"
            subtext="FREE IN BROWSER · NO LOGIN"
            x={106}
            y={476}
            atFrame={418}
            untilFrame={CLOSER_AT - 3}
            accentColor="#22C55E"
          />
        </>
      ) : null}

      <CreatorBookmarkCloser
        atFrame={CLOSER_AT}
        accentColor="#22C55E"
        safeLabel="SAFE 860×1260 PX"
        noteText="Run the 5-second Reels eye test on your next cut:"
      />
    </ReelMasterShell>
  );
};
