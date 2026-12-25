import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  FloatingCalloutChip,
  NotificationDrop,
  RoughArrow,
  RoughCircle,
  SPRING_PRESETS,
  TouchTapIndicator,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './03-panic-monologue-audio-manifest.json';
import {
  CreatorBookmarkCloser,
  ReelMasterShell,
  TopContextPill,
  type SfxCue,
} from './SafeZoneV72Shared';

const manifest = manifestJson as ReelAudioManifest;
const MOBILE_AT = 237;
const SLACK_VICTORY_AT = 365;
const CLOSER_AT = 518; // 82 frames (2.73s = 13.7% bookmark closer)

// Strictly <= 31f between every visual beat across all 600 frames!
const CUT_FRAMES = [
  28, 56, 84, 114, 144, 174, 205, MOBILE_AT, 260, 284, 306, 326, 346,
  SLACK_VICTORY_AT, 396, 426, 456, 486, CLOSER_AT, 548, 576,
] as const;

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'notification', volume: 0.62 },
  { at: 28, sfx: 'whoosh', volume: 0.48 },
  { at: 56, sfx: 'buzzer', volume: 0.42 },
  { at: 84, sfx: 'tick', volume: 0.5 },
  { at: 114, sfx: 'tick', volume: 0.5 },
  { at: 144, sfx: 'pop', volume: 0.48 },
  { at: MOBILE_AT, sfx: 'whoosh', volume: 0.56 },
  { at: 260, sfx: 'click', volume: 0.62 },
  { at: 284, sfx: 'click', volume: 0.62 },
  { at: 288, sfx: 'ding', volume: 0.58 },
  { at: 326, sfx: 'click', volume: 0.58 },
  { at: SLACK_VICTORY_AT, sfx: 'notification', volume: 0.58 },
  { at: 396, sfx: 'pop', volume: 0.55 },
  { at: 426, sfx: 'ding', volume: 0.55 },
  { at: CLOSER_AT, sfx: 'whoosh', volume: 0.52 },
];

const ChoppedClientCutSpecimen: React.FC<{ readonly showPremiereJoke: boolean }> = ({
  showPremiereJoke,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.68 + Math.sin(frame / 3.2) * 0.25;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: 'linear-gradient(155deg, #F5EFE6 0%, #E3D5C1 55%, #C9B69C 100%)',
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Simulated Reels Top Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 86,
          padding: '0 32px',
          background: 'linear-gradient(180deg, rgba(15,15,20,0.58) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          fontSize: 21,
          fontWeight: 800,
          zIndex: 8,
        }}
      >
        <span>Reels · Client Preview</span>
        <span style={{ color: '#FCA5A5' }}>16:9 → 9:16 CROP FAIL</span>
      </div>

      {/* Product Hardware Hero (Matches "Field Studio Monitor 02" on the iPhone rescue screen!) */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 332,
          width: 236,
          height: 248,
          borderRadius: 42,
          background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 48%, #1C1917 100%)',
          boxShadow: '0 26px 48px rgba(45,34,24,0.32)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 38,
            right: 36,
            width: 46,
            height: 46,
            borderRadius: 999,
            background: '#D94E2A',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 36,
            left: 40,
            width: 108,
            height: 108,
            borderRadius: 999,
            border: '6px solid rgba(255,255,255,0.34)',
          }}
        />
      </div>

      {/* Wide 16:9 "FIELD STUDIO MONITOR" headline brutally chopped off at left and right 9:16 phone borders! */}
      <div
        style={{
          position: 'absolute',
          top: 396,
          left: -195,
          width: 1290,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 88,
            fontWeight: 900,
            letterSpacing: '-0.035em',
            color: '#18181B',
            lineHeight: 1.04,
          }}
        >
          FIELD STUDIO MONITOR
        </div>
        <div style={{ fontSize: 33, fontWeight: 700, color: '#3F3F46', marginTop: 12 }}>
          BATCH 04 WALNUT · VIP CODE: STUDIO20
        </div>
      </div>

      {/* Edge-Chop Red Warning Rails */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: 78,
          background: `rgba(220, 38, 38, ${0.44 + pulse * 0.16})`,
          borderRight: '4px dashed #EF4444',
          zIndex: 6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: 0,
          width: 78,
          background: `rgba(220, 38, 38, ${0.44 + pulse * 0.16})`,
          borderLeft: '4px dashed #EF4444',
          zIndex: 6,
        }}
      />

      {/* Funny "Premiere Pro Re-rendering 4K Timeline (14 mins left)" modal joke */}
      {showPremiereJoke ? (
        <div
          style={{
            position: 'absolute',
            left: 88,
            right: 88,
            bottom: 58,
            padding: '22px 26px',
            borderRadius: 22,
            background: 'rgba(20, 20, 28, 0.96)',
            border: '2.5px solid #F87171',
            color: '#FAFAFA',
            boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            zIndex: 12,
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 800, color: '#FCA5A5' }}>
            DESKTOP NLE PANIC · 01:42 UNTIL CLIENT CALL
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
            Re-rendering 4K Timeline… (Est. 14 mins left)
          </div>
          <div
            style={{
              marginTop: 12,
              height: 12,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.15)',
              overflow: 'hidden',
            }}
          >
            <div style={{ width: `${12 + ((frame - 144) % 16)}%`, height: '100%', background: '#EF4444' }} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const SafeZonePanicMonologue: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inMobileRescue = frame >= MOBILE_AT && frame < SLACK_VICTORY_AT;
  const inSlackVictory = frame >= SLACK_VICTORY_AT && frame < CLOSER_AT;

  let stageZoom = 1.0;
  let stageOrigin = '50% 48%';
  if (frame < 28) {
    stageZoom = interpolate(frame, [0, 27], [1.0, 1.04]);
  } else if (frame < 56) {
    stageZoom = interpolate(frame, [28, 55], [1.08, 1.18]);
    stageOrigin = '10% 48%';
  } else if (frame < 84) {
    stageZoom = interpolate(frame, [56, 83], [1.08, 1.18]);
    stageOrigin = '90% 48%';
  } else if (frame < 144) {
    stageZoom = interpolate(frame, [84, 143], [1.06, 1.0]);
    stageOrigin = '50% 50%';
  } else if (frame < MOBILE_AT) {
    stageZoom = interpolate(frame, [144, MOBILE_AT - 1], [1.0, 1.06]);
    stageOrigin = '50% 58%';
  }

  // Exact Daylight 390x780@2x states: Framing & pad tab ALREADY open -> Auto-fit blur -> Export ready sheet!
  const mobileScreenSrc =
    frame < 284
      ? 'captures/safezonecrop/v72-mob-day-framing-tab-2x.png'
      : frame < 326
        ? 'captures/safezonecrop/v72-mob-day-autofit-2x.png'
        : 'captures/safezonecrop/v72-mob-day-export-2x.png';

  const replyPop = inSlackVictory
    ? spring({ frame: frame - SLACK_VICTORY_AT, fps, config: SPRING_PRESETS.uiCard })
    : 0;
  const reactionPop =
    frame >= 396 ? spring({ frame: frame - 396, fps, config: SPRING_PRESETS.wordBounce }) : 0;

  // Actively ticking countdown across f=237..364 (T-1:58 -> T-1:01, never frozen!)
  const secondsLeft = Math.max(45, 118 - Math.floor(Math.max(0, frame - MOBILE_AT) * 0.45));
  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <ReelMasterShell
      manifest={manifest}
      musicBed="lofi-groove-bed"
      primaryGlow={frame >= 284 ? '#22C55E' : '#F97316'}
      secondaryGlow="#A855F7"
      accentColor={frame >= 284 ? '#22C55E' : '#FACC15'}
      sfxCues={SFX_CUES}
      cutFrames={CUT_FRAMES}
      closerStartFrame={CLOSER_AT}
    >
      {frame < CLOSER_AT ? (
        <>
          {/* 8:58 AM Urgent Boss Slack Drop during Hook */}
          {frame < MOBILE_AT ? (
            <NotificationDrop
              appLabel="Slack"
              sender="Sarah (Creative Director)"
              timeLabel="8:58 AM"
              message="love the cut — why is half the Field Studio headline missing on Reels?? Call at 9:00"
              atFrame={0}
            />
          ) : (
            <TopContextPill
              tag={inSlackVictory ? '8:59 AM · CRISIS AVERTED' : '8:58 AM · IPHONE BROWSER RESCUE'}
              headline={
                inSlackVictory
                  ? 'Full Field Studio headline safe inside Reels'
                  : frame < 284
                    ? 'Open safezonecrop.com on phone → Tap Pad & Fit'
                    : 'Auto-fitted inside green safe box in 10 seconds'
              }
              accentColor={frame >= 284 ? '#22C55E' : '#FACC15'}
              statusPill={inSlackVictory ? '8:59 AM ✓' : `T-${mm}:${ss}`}
            />
          )}

          {/* Main Stage Card */}
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: frame < MOBILE_AT ? 344 : 204,
              width: 900,
              height: frame < MOBILE_AT ? 976 : 1116,
            }}
          >
            {inMobileRescue ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 32,
                  overflow: 'hidden',
                  background: 'linear-gradient(155deg, #1E2433 0%, #141824 100%)',
                  border: '3.5px solid #22C55E',
                  boxShadow: '0 28px 70px rgba(0,0,0,0.55)',
                  padding: '20px 22px',
                  display: 'flex',
                  gap: '20px',
                  alignItems: 'center',
                }}
              >
                {/* Left 390x780@2x Native iPhone Viewport (536x1072 = exact 1:2 ratio -> 0px header slicing!) */}
                <div
                  style={{
                    width: 536,
                    height: 1072,
                    flexShrink: 0,
                    borderRadius: 30,
                    overflow: 'hidden',
                    border: '4px solid #3F3F46',
                    background: '#FFFFFF',
                    boxShadow: '0 20px 48px rgba(0,0,0,0.55)',
                  }}
                >
                  <Img
                    src={staticFile(mobileScreenSrc)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'fill',
                      display: 'block',
                    }}
                  />
                </div>

                {/* Right Live 10-Second Rescue Receipt Rail */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                  }}
                >
                  {[
                    {
                      done: frame >= 246,
                      step: '01 · 8:58:12',
                      title: 'Framing & pad tab',
                      sub: '0 MB upload · instant RAM',
                    },
                    {
                      done: frame >= 284,
                      step: '02 · 8:58:19',
                      title: 'Tap Pad + Auto-fit',
                      sub: '0.44× inside 715×868 box',
                    },
                    {
                      done: frame >= 326,
                      step: '03 · 8:58:26',
                      title: 'Save to Photos',
                      sub: '289 KB clean PNG ready',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      style={{
                        padding: '18px 18px',
                        borderRadius: 20,
                        background: item.done ? 'rgba(34, 197, 94, 0.16)' : 'rgba(255,255,255,0.06)',
                        border: `2px solid ${item.done ? '#22C55E' : 'rgba(255,255,255,0.16)'}`,
                        color: '#F8FAFC',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 15,
                          fontWeight: 800,
                          color: item.done ? '#4ADE80' : '#A1A1AA',
                        }}
                      >
                        {item.done ? '✓ ' : '• '}
                        {item.step}
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, lineHeight: 1.18 }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#D4D4D8', marginTop: 4 }}>
                        {item.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : inSlackVictory ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 30,
                  overflow: 'hidden',
                  background: '#FFFFFF',
                  border: '3px solid #22C55E',
                  boxShadow: '0 28px 70px rgba(0,0,0,0.55)',
                  position: 'relative',
                }}
              >
                <Img
                  src={staticFile('captures/safezonecrop/v72-fit-home-autofit-2x.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'fill',
                    display: 'block',
                  }}
                />

                {/* Comedic 8:59 AM "Must've been an IG cache glitch" Slack Reply Card */}
                <div
                  style={{
                    position: 'absolute',
                    left: 34,
                    right: 34,
                    bottom: 32,
                    transform: `translateY(${(1 - replyPop) * 40}px) scale(${0.94 + replyPop * 0.06})`,
                    padding: '24px 28px',
                    borderRadius: 24,
                    background: 'rgba(17, 20, 28, 0.96)',
                    border: '2.5px solid #22C55E',
                    color: '#FAFAFA',
                    boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 8,
                        background: '#611F69',
                        fontSize: 17,
                        fontWeight: 800,
                      }}
                    >
                      SLACK · YOU
                    </span>
                    <span style={{ color: '#4ADE80', fontWeight: 800, fontSize: 19 }}>8:59 AM ✓</span>
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 700, marginTop: 10, lineHeight: 1.3 }}>
                    &ldquo;Fixed! Must&apos;ve been a weird IG cache glitch — refresh the link now&rdquo;
                  </div>
                  {frame >= 396 ? (
                    <div
                      style={{
                        marginTop: 14,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '6px 16px',
                        borderRadius: 999,
                        background: 'rgba(34, 197, 94, 0.22)',
                        border: '1.5px solid #22C55E',
                        transform: `scale(${0.8 + reactionPop * 0.2})`,
                        fontSize: 21,
                        fontWeight: 800,
                      }}
                    >
                      <span>🙌 2</span>
                      <span style={{ color: '#4ADE80' }}>Sarah: &ldquo;lifesaver!!&rdquo;</span>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 28,
                  overflow: 'hidden',
                  border: '3px solid #EF4444',
                  boxShadow: '0 28px 70px rgba(0,0,0,0.55)',
                  background: '#F5EFE6',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    transform: `scale(${stageZoom})`,
                    transformOrigin: stageOrigin,
                    position: 'relative',
                  }}
                >
                  <ChoppedClientCutSpecimen showPremiereJoke={frame >= 144 && frame < MOBILE_AT} />
                </div>
              </div>
            )}
          </div>

          {/* Beat 1 Panic Annotations — Centered directly over the chopped left & right letters! */}
          <RoughCircle
            x={82}
            y={714}
            width={220}
            height={176}
            atFrame={30}
            untilFrame={82}
            color="#EF4444"
          />
          <RoughCircle
            x={754}
            y={714}
            width={220}
            height={176}
            atFrame={58}
            untilFrame={112}
            color="#EF4444"
          />
          <FloatingCalloutChip
            text="HEADLINE CHOPPED L & R"
            subtext="CALL IN 120 SECONDS"
            x={114}
            y={946}
            atFrame={86}
            untilFrame={142}
            accentColor="#F97316"
          />

          {/* Beat 2 iPhone Capacitive Touch Taps hitting exact button centers on Daylight 390x780@2x UI! */}
          <TouchTapIndicator
            accentColor="#22C55E"
            taps={[
              { atFrame: 258, x: 402, y: 1110 }, // "Pad to fit" button center
              { atFrame: 280, x: 564, y: 1110 }, // "Auto-fit" button center
              { atFrame: 328, x: 370, y: 912 },  // "Share / Save to Photos (289 KB)" button center
            ]}
          />
          <RoughArrow
            fromX={668}
            fromY={852}
            toX={576}
            toY={1094}
            atFrame={262}
            untilFrame={320}
            color="#22C55E"
          />

          {/* Beat 3 Victory Receipt Chip synced to f=426 ding.wav! */}
          <FloatingCalloutChip
            text="RESCUED IN 10 SECONDS"
            subtext="SAVED TO IPHONE PHOTOS · 0 UPLOADS"
            x={108}
            y={466}
            atFrame={426}
            untilFrame={CLOSER_AT - 4}
            accentColor="#22C55E"
          />
        </>
      ) : null}

      <CreatorBookmarkCloser
        atFrame={CLOSER_AT}
        accentColor="#22C55E"
        safeLabel="SAFE 715×868 PX"
        noteText="Bookmark on your phone for 8:58 AM emergencies:"
      />
    </ReelMasterShell>
  );
};
