import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { simulateDeuteranopiaHex } from './cvdMath';

interface KanbanCardData {
  id: string;
  title: string;
  tagLabel: string;
  brokenBg: string;
  brokenText: string;
  fixedBg: string;
  fixedText: string;
  fixedIcon: string;
  meta: string;
  spotlightFrame?: number; // Frame when Brian explicitly names this tag in Scene 2
}

const COLUMNS: { name: string; cards: KanbanCardData[] }[] = [
  {
    name: 'To Do',
    cards: [
      {
        id: 'blocked-1',
        title: 'Fix Stripe webhook retry',
        tagLabel: 'Blocked',
        brokenBg: '#DC2626',
        brokenText: '#FFFFFF',
        fixedBg: '#1D4ED8',
        fixedText: '#FFFFFF',
        fixedIcon: '✕ ',
        meta: 'P0 · Backend',
        spotlightFrame: 126, // "BLOCKED,"
      },
      {
        id: 'ready-1',
        title: 'Update onboarding copy',
        tagLabel: 'Ready',
        brokenBg: '#4A9216',
        brokenText: '#FFFFFF',
        fixedBg: '#FACC15',
        fixedText: '#1C1917',
        fixedIcon: '✓ ',
        meta: 'P2 · Growth',
        spotlightFrame: 146, // "READY,"
      },
    ],
  },
  {
    name: 'In Review',
    cards: [
      {
        id: 'review-1',
        title: 'Mobile checkout sheet',
        tagLabel: 'Review',
        brokenBg: '#A66F1A',
        brokenText: '#FFFFFF',
        fixedBg: '#0F766E',
        fixedText: '#FFFFFF',
        fixedIcon: '◷ ',
        meta: 'PR #42',
        spotlightFrame: 164, // "& REVIEW"
      },
      {
        id: 'blocked-2',
        title: 'Auth token refresh',
        tagLabel: 'Blocked',
        brokenBg: '#D43B24',
        brokenText: '#FFFFFF',
        fixedBg: '#1D4ED8',
        fixedText: '#FFFFFF',
        fixedIcon: '✕ ',
        meta: 'PR #45',
      },
    ],
  },
];

interface CaptionWord {
  word: string;
  from: number;
  accentBg?: string;
  accentColor?: string;
}

interface CaptionGroup {
  from: number;
  to: number;
  words: CaptionWord[];
}

// Zero-shift word-by-word kinetic captions synced to Brian (eleven_multilingual_v2, true 1.2x, 0 overlap)
// Total: 502 frames = 16.7s @ 30fps
//   Clip 1: 2..81    (Scene 1: 0..84)
//   Clip 2: 84..252  (Scene 2: 84..256)
//   Clip 3: 256..406 (Scene 3: 256..410)
//   Clip 4: 410..482 (Scene 4: 410..502)
const CAPTION_GROUPS: CaptionGroup[] = [
  // Clip 1: "Stop using red and green tags on your Kanban board." (2..81)
  {
    from: 2,
    to: 32,
    words: [
      { word: 'STOP', from: 2, accentBg: '#EA580C', accentColor: '#FFFFFF' },
      { word: 'USING', from: 9 },
      { word: 'RED', from: 17, accentBg: '#DC2626', accentColor: '#FFFFFF' },
      { word: '& GREEN', from: 24, accentBg: '#16A34A', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 32,
    to: 57,
    words: [
      { word: 'TAGS', from: 32 },
      { word: 'ON', from: 41 },
      { word: 'YOUR', from: 48 },
    ],
  },
  {
    from: 57,
    to: 82,
    words: [
      { word: 'KANBAN', from: 57, accentBg: '#EA580C', accentColor: '#FFFFFF' },
      { word: 'BOARD.', from: 68 },
    ],
  },

  // Clip 2: "For one in twelve guys, blocked, ready, and review collapse into the exact same muddy olive." (84..252)
  {
    from: 84,
    to: 126,
    words: [
      { word: 'FOR', from: 84 },
      { word: '1 IN 12', from: 92, accentBg: '#EA580C', accentColor: '#FFFFFF' },
      { word: 'GUYS,', from: 111 },
    ],
  },
  {
    from: 126,
    to: 181,
    words: [
      { word: 'BLOCKED,', from: 126, accentBg: '#8F801B', accentColor: '#FFFFFF' },
      { word: 'READY,', from: 146, accentBg: '#8E7F26', accentColor: '#FFFFFF' },
      { word: '& REVIEW', from: 164, accentBg: '#8F801D', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 181,
    to: 221,
    words: [
      { word: 'COLLAPSE', from: 181 },
      { word: 'INTO', from: 198 },
      { word: 'THE SAME', from: 208 },
    ],
  },
  {
    from: 221,
    to: 254,
    words: [
      { word: 'MUDDY', from: 221, accentBg: '#8F801B', accentColor: '#FFFFFF' },
      { word: 'OLIVE.', from: 236, accentBg: '#8E7F26', accentColor: '#FFFFFF' },
    ],
  },

  // Clip 3: "Drop your board into SplitHue, click Auto-Fix All Types, and every clash is solved in one click." (256..406)
  {
    from: 256,
    to: 294,
    words: [
      { word: 'DROP IT', from: 256 },
      { word: 'INTO', from: 268 },
      { word: 'SPLITHUE,', from: 279, accentBg: '#EA580C', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 294,
    to: 339,
    words: [
      { word: 'CLICK', from: 294 },
      { word: 'AUTO-FIX', from: 306, accentBg: '#1D4ED8', accentColor: '#FFFFFF' },
      { word: 'ALL TYPES,', from: 324, accentBg: '#0F766E', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 339,
    to: 378,
    words: [
      { word: 'EVERY', from: 339 },
      { word: 'CLASH', from: 352 },
      { word: 'IS SOLVED', from: 363, accentBg: '#15803D', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 378,
    to: 408,
    words: [
      { word: 'IN', from: 378 },
      { word: 'ONE', from: 385, accentBg: '#FACC15', accentColor: '#1C1917' },
      { word: 'CLICK.', from: 395, accentBg: '#EA580C', accentColor: '#FFFFFF' },
    ],
  },

  // Clip 4: "See your own website for free in SplitHue. Link in description." (410..505)
  {
    from: 410,
    to: 446,
    words: [
      { word: 'SEE YOUR', from: 410 },
      { word: 'WEBSITE', from: 421, accentBg: '#EA580C', accentColor: '#FFFFFF' },
      { word: 'FOR FREE', from: 434, accentBg: '#16A34A', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 446,
    to: 476,
    words: [
      { word: 'IN', from: 446 },
      { word: 'SPLITHUE.', from: 453, accentBg: '#EA580C', accentColor: '#FFFFFF' },
    ],
  },
  {
    from: 476,
    to: 524,
    words: [
      { word: 'LINK IN', from: 476, accentBg: '#FACC15', accentColor: '#1C1917' },
      { word: 'DESCRIPTION ↓', from: 488, accentBg: '#EA580C', accentColor: '#FFFFFF' },
    ],
  },
];

// Deterministic subtle damped kinetic camera shake helper
function dampedShake(frame: number, triggerFrame: number, duration: number, ampX: number, ampY: number) {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > duration) return { x: 0, y: 0, rot: 0 };
  const decay = Math.pow(1 - dt / duration, 2);
  const x = Math.sin(dt * 2.1) * ampX * decay;
  const y = Math.cos(dt * 2.7) * ampY * decay;
  const rot = Math.sin(dt * 1.8) * 0.5 * decay;
  return { x, y, rot };
}

const BURST_PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const colors = ['#1D4ED8', '#FACC15', '#0F766E', '#EA580C', '#22C55E', '#38BDF8'];
  return {
    angle,
    distance: 115 + (i % 3) * 32,
    size: 10 + (i % 2) * 6,
    color: colors[i % colors.length],
  };
});

// Zero-shift word-by-word captions in the TikTok/Reels sweet spot (bottom: 530px)
const WordByWordCaptions: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const group = CAPTION_GROUPS.find((g) => frame >= g.from && frame < g.to);
  if (!group) return null;

  let activeIdx = -1;
  for (let i = 0; i < group.words.length; i++) {
    if (frame >= group.words[i].from) activeIdx = i;
  }
  if (activeIdx === -1) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 530,
        left: 72,
        right: 72,
        height: 106,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {group.words.map((w, idx) => {
        const isRevealed = frame >= w.from;
        const isActive = idx === activeIdx;
        const pop = isRevealed
          ? spring({
              frame: frame - w.from,
              fps,
              config: { mass: 0.42, stiffness: 380, damping: 13 },
            })
          : 0;

        const scale = isActive
          ? interpolate(pop, [0, 1], [0.65, 1.1])
          : interpolate(pop, [0, 1], [0.8, 0.95]);
        const translateY = interpolate(pop, [0, 1], [18, 0]);

        return (
          <span
            key={`${group.from}-${idx}`}
            style={{
              display: 'inline-block',
              visibility: isRevealed ? 'visible' : 'hidden',
              transform: `translateY(${translateY}px) scale(${scale})`,
              backgroundColor: isActive ? w.accentBg || '#EA580C' : 'rgba(28, 25, 23, 0.92)',
              color: isActive ? w.accentColor || '#FFFFFF' : '#FAF8F5',
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: -0.5,
              padding: '10px 22px',
              borderRadius: 18,
              border: isActive ? '3px solid rgba(255,255,255,0.92)' : '2px solid rgba(255,255,255,0.16)',
              boxShadow: isActive ? '0 14px 28px rgba(0,0,0,0.4)' : '0 8px 16px rgba(0,0,0,0.24)',
              opacity: isRevealed ? (isActive ? 1 : 0.88) : 0,
              whiteSpace: 'nowrap',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

const VectorCursor: React.FC<{ clicking: boolean }> = ({ clicking }) => (
  <svg
    width="54"
    height="54"
    viewBox="0 0 32 32"
    style={{
      transform: `scale(${clicking ? 0.82 : 1})`,
      filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.42))',
    }}
  >
    <path
      d="M6 3 L6 26 L12.2 20.5 L16.2 29 L19.8 27.3 L15.8 18.8 L24 18.8 Z"
      fill="#111111"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

const KanbanBoardView: React.FC<{
  simulated: boolean;
  fixed: boolean;
  dark: boolean;
  frame: number;
  fps: number;
  fixPopFrame: number;
}> = ({ simulated, fixed, dark, frame, fps, fixPopFrame }) => {
  const resolveColor = (hex: string) => (simulated ? simulateDeuteranopiaHex(hex) : hex);
  const fixBounce = fixed
    ? spring({ frame: frame - fixPopFrame, fps, config: { mass: 0.45, stiffness: 320, damping: 12 } })
    : 0;

  // Hook-stage Red & Green tag shake + SVG X slash (frames 16..46)
  const hookTagShake = dampedShake(frame, 17, 13, 4, 2);
  const slashProgress = interpolate(frame, [20, 35], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showSlash = frame >= 20 && frame < 80;

  // Hook-stage interactive Kanban card lift/drag (frames 38..74) on "Ready" card
  const dragLift = interpolate(frame, [38, 47, 64, 74], [0, 1, 1, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dragShiftX = interpolate(frame, [44, 62, 74], [0, 48, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dragShiftY = interpolate(frame, [44, 62, 74], [0, -24, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        backgroundColor: dark ? '#1C1917' : '#FFFFFF',
        borderRadius: 30,
        border: `3px solid ${dark ? '#38322E' : '#E5DFD6'}`,
        padding: 22,
        boxShadow: dark
          ? '0 30px 70px rgba(0, 0, 0, 0.62)'
          : '0 22px 54px rgba(28, 25, 23, 0.13)',
      }}
    >
      {/* Mini Board Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 14,
          marginBottom: 16,
          borderBottom: `2px solid ${dark ? '#292524' : '#F3EFE9'}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 99, background: '#EF4444' }} />
            <span style={{ width: 12, height: 12, borderRadius: 99, background: '#F59E0B' }} />
            <span style={{ width: 12, height: 12, borderRadius: 99, background: '#22C55E' }} />
          </div>
          <span
            style={{
              fontSize: 23,
              fontWeight: 800,
              color: dark ? '#F5F2ED' : '#1C1917',
              marginLeft: 6,
            }}
          >
            Sprint 14 — Kanban
          </span>
        </div>
        <span
          style={{
            fontSize: 17,
            fontWeight: 800,
            padding: '5px 14px',
            borderRadius: 999,
            background: fixed ? 'rgba(22, 163, 74, 0.16)' : dark ? '#292524' : '#F3EFE9',
            color: fixed ? '#16A34A' : dark ? '#A8A29E' : '#78716C',
          }}
        >
          {fixed ? '✓ All Types Safe' : '4 Active Tasks'}
        </span>
      </div>

      {/* Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {COLUMNS.map((col, colIdx) => (
          <div
            key={col.name}
            style={{
              background: dark ? '#141210' : '#FAF8F5',
              borderRadius: 20,
              padding: 14,
              border: `2px solid ${dark ? '#292524' : '#E7E2DA'}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 800, color: dark ? '#A8A29E' : '#57534E' }}>
              {col.name}
            </div>
            {col.cards.map((card, cardIdx) => {
              const delay = 1 + colIdx * 3 + cardIdx * 3;
              const enter = spring({
                frame: frame - delay,
                fps,
                config: { mass: 0.48, stiffness: 320, damping: 13 },
              });
              const bg = resolveColor(fixed ? card.fixedBg : card.brokenBg);
              const textColor = fixed ? card.fixedText : card.brokenText;

              // Voice-synced tag spotlight pop in Scene 2 ("Blocked, Ready, and Review")
              const spotActive =
                card.spotlightFrame !== undefined &&
                frame >= card.spotlightFrame &&
                frame < card.spotlightFrame + 22;
              const spotPop = spotActive
                ? Math.sin(((frame - card.spotlightFrame!) / 22) * Math.PI)
                : 0;

              // Hook-stage shake on Red ("blocked-1") & Green ("ready-1") pills
              const isHookTarget = frame >= 16 && frame < 38 && (card.id === 'blocked-1' || card.id === 'ready-1');
              const isDraggedCard = frame >= 37 && frame < 76 && card.id === 'ready-1';

              const badgeScale =
                (fixed ? 1 + Math.sin(fixBounce * Math.PI) * 0.2 : 1) +
                spotPop * 0.22 +
                (isHookTarget ? 0.08 : 0);

              const cardTx = isDraggedCard ? dragShiftX : 0;
              const cardTy = (1 - enter) * 20 + (isDraggedCard ? dragShiftY : 0);
              const cardRot = isDraggedCard ? dragLift * 3.5 : 0;
              const cardScale = (0.93 + enter * 0.07) * (1 + (isDraggedCard ? dragLift * 0.05 : 0));

              return (
                <div
                  key={card.id}
                  style={{
                    position: 'relative',
                    background: dark ? '#1C1917' : '#FFFFFF',
                    borderRadius: 16,
                    padding: 16,
                    border: `2px solid ${
                      spotActive
                        ? '#F97316'
                        : isDraggedCard && dragLift > 0.2
                          ? '#EA580C'
                          : dark
                            ? '#332E2A'
                            : '#E7E2DA'
                    }`,
                    transform: `translate(${cardTx}px, ${cardTy}px) rotate(${cardRot}deg) scale(${cardScale})`,
                    opacity: enter,
                    zIndex: isDraggedCard && dragLift > 0.1 ? 5 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    boxShadow:
                      isDraggedCard && dragLift > 0.2
                        ? '0 22px 44px rgba(234,88,12,0.28)'
                        : spotActive
                          ? '0 0 24px rgba(249,115,22,0.45)'
                          : dark
                            ? '0 8px 20px rgba(0,0,0,0.3)'
                            : '0 6px 14px rgba(28,25,23,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <span
                        style={{
                          backgroundColor: bg,
                          color: textColor,
                          fontSize: 19,
                          fontWeight: 900,
                          padding: '7px 14px',
                          borderRadius: 999,
                          transform: `translate(${isHookTarget ? hookTagShake.x : 0}px, ${isHookTarget ? hookTagShake.y : 0}px) scale(${badgeScale})`,
                          boxShadow: spotActive
                            ? '0 0 0 4px #FFF, 0 8px 20px rgba(249,115,22,0.6)'
                            : '0 6px 14px rgba(0,0,0,0.2)',
                          display: 'inline-block',
                        }}
                      >
                        {fixed ? card.fixedIcon : ''}
                        {card.tagLabel}
                      </span>

                      {/* Viral Trim-Path Red Slash across Red & Green pills during 0-3s Hook */}
                      {showSlash && (card.id === 'blocked-1' || card.id === 'ready-1') && (
                        <svg
                          width="124"
                          height="48"
                          viewBox="0 0 124 48"
                          style={{
                            position: 'absolute',
                            left: -6,
                            top: -4,
                            pointerEvents: 'none',
                            overflow: 'visible',
                          }}
                        >
                          <path
                            d="M 8 38 L 112 8"
                            stroke="#DC2626"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray="120"
                            strokeDashoffset={120 * (1 - slashProgress)}
                            filter="drop-shadow(0 2px 4px rgba(0,0,0,0.35))"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: 14,
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                        fontWeight: 700,
                        color: dark ? '#A8A29E' : '#78716C',
                      }}
                    >
                      {bg.toUpperCase()}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 700,
                      color: dark ? '#F5F2ED' : '#1C1917',
                      lineHeight: 1.2,
                    }}
                  >
                    {card.title}
                  </div>
                  <div style={{ fontSize: 15, color: '#78716C', fontWeight: 600 }}>{card.meta}</div>

                  {/* Animated Vector Cursor visibly dragging the Ready card during 1.5s-2.8s Hook */}
                  {isDraggedCard && dragLift > 0.05 && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 26,
                        bottom: -14,
                        opacity: dragLift,
                        pointerEvents: 'none',
                      }}
                    >
                      <VectorCursor clicking={dragLift > 0.6} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export const KanbanSplitHue: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // EXACT Brian multilingual_v2 Timeline (502 frames = 16.7s @ 30fps, true 1.2x, 0 overlap)
  const isDarkScene = frame >= 84 && frame < 330;
  const isOutro = frame >= 410;
  const isFixed = frame >= 330;
  const showSlider = frame >= 84 && frame < 410;

  // High-impact Zoom Punches + Subtle Damped Camera Shakes on key hits
  const introPunch = interpolate(frame, [0, 10], [1.14, 1.0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const baseCameraScale =
    frame < 84
      ? introPunch * interpolate(frame, [10, 62, 84], [1.0, 1.02, 1.07], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : frame < 256
        ? interpolate(frame, [84, 176, 256], [1.0, 1.03, 1.07], { extrapolateRight: 'clamp' })
        : interpolate(frame, [256, 328, 340, 410], [1.04, 1.01, 1.06, 1.0], { extrapolateRight: 'clamp' });

  const s1 = dampedShake(frame, 0, 10, 4.5, 3.5);   // Frame 1 subtle hook punch
  const s2 = dampedShake(frame, 84, 10, 4, 3);      // Darkroom transition subtle punch
  const s4 = dampedShake(frame, 328, 11, 5, 4);     // Auto-Fix click crisp kick
  const camX = s1.x + s2.x + s4.x;
  const camY = s1.y + s2.y + s4.y;
  const camRot = s1.rot + s2.rot + s4.rot;

  const gridOffset = frame * 0.72;

  // Diagonal orange light-sweep transition between Hook -> Darkroom (frames 79..91)
  const sweepX = interpolate(frame, [79, 91], [-120, 130], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showSweep = frame >= 79 && frame <= 91;

  // Snappy SplitHue slider sweep
  let splitPct = 100;
  if (frame >= 84 && frame < 176) {
    splitPct = interpolate(frame, [88, 162], [100, 8], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 176 && frame < 256) {
    splitPct = interpolate(frame, [180, 244], [8, 46], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 256) {
    splitPct = interpolate(frame, [338, 384], [46, 6], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  const deltaEVal = Math.round(
    interpolate(frame, [180, 224], [41, 3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const deltaEPct = Math.min(100, Math.round((deltaEVal / 70) * 100));

  let kicker = 'KANBAN UI MISTAKE';
  let headline = 'Stop using Red & Green tags.';
  if (frame >= 84 && frame < 256) {
    kicker = '◐ SPLITHUE · NO GREEN (DEUTERANOPIA)';
    headline = 'They collapse into muddy olive.';
  } else if (frame >= 256 && frame < 410) {
    kicker = '✨ SPLITHUE · FIX MY COLORS';
    headline = isFixed ? 'Solved for ALL types in 1 click.' : 'Auto-fix every clash at once.';
  }

  const sceneStart = frame < 84 ? 0 : frame < 256 ? 84 : 256;
  const headSpring = spring({
    frame: frame - sceneStart,
    fps,
    config: { mass: 0.48, stiffness: 300, damping: 14 },
  });

  // Curved Vector Cursor -> clicks Auto-Fix at frame 328
  const cursorT = interpolate(frame, [282, 324], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorX = interpolate(cursorT, [0, 0.5, 1], [210, 90, 24]);
  const cursorY = interpolate(cursorT, [0, 0.5, 1], [120, 74, 34]);
  const isClicking = frame >= 325 && frame <= 333;

  const buttonClickScale =
    frame >= 325 && frame <= 338
      ? interpolate(frame, [325, 329, 334, 338], [1, 0.88, 1.07, 1], { extrapolateRight: 'clamp' })
      : 1;

  const burstProgress = interpolate(frame, [329, 356], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const outroEnter = spring({
    frame: frame - 410,
    fps,
    config: { mass: 0.48, stiffness: 280, damping: 13 },
  });

  const progressPct = (frame / durationInFrames) * 100;

  // Render ONLY ONE clean widget inside the Single Lower Proof/Action Zone
  const renderLowerFocalWidget = () => {
    // Beat 1 (15..84): Pulsing Red vs Green Clash Warning Pill
    if (frame >= 15 && frame < 84) {
      const enter = spring({ frame: frame - 15, fps, config: { mass: 0.45, stiffness: 320, damping: 13 } });
      const warnPulse = 1 + Math.sin((frame - 15) * 0.28) * 0.025;
      return (
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#FFFFFF',
            border: '3px solid #FCA5A5',
            borderRadius: 20,
            padding: '16px 24px',
            opacity: enter,
            transform: `translateY(${(1 - enter) * 14}px) scale(${warnPulse})`,
            boxShadow: '0 12px 28px rgba(220,38,38,0.14)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                background: '#DC2626',
                color: '#FFF',
                fontSize: 19,
                fontWeight: 900,
                padding: '6px 15px',
                borderRadius: 999,
              }}
            >
              Blocked
            </span>
            <span style={{ fontSize: 21, fontWeight: 900, color: '#DC2626' }}>≠ ?</span>
            <span
              style={{
                background: '#4A9216',
                color: '#FFF',
                fontSize: 19,
                fontWeight: 900,
                padding: '6px 15px',
                borderRadius: 999,
              }}
            >
              Ready
            </span>
          </div>
          <span style={{ fontSize: 21, fontWeight: 900, color: '#B91C1C' }}>
            ⚠ Fails for colorblind users
          </span>
        </div>
      );
    }

    // Beat 2 (84..176): Visualized "1 in 12 guys" silhouette bar
    if (frame >= 84 && frame < 176) {
      const enter = spring({ frame: frame - 84, fps, config: { mass: 0.45, stiffness: 300, damping: 14 } });
      const pulse = 1 + Math.sin((frame - 84) * 0.28) * 0.09;
      return (
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(28, 25, 23, 0.94)',
            border: '2px solid rgba(234, 88, 12, 0.65)',
            borderRadius: 20,
            padding: '15px 22px',
            opacity: enter,
            transform: `translateY(${(1 - enter) * 12}px)`,
            boxShadow: '0 14px 32px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {Array.from({ length: 12 }, (_, idx) => {
              const isHighlighted = idx === 0;
              const itemPop = spring({
                frame: frame - (86 + idx * 2),
                fps,
                config: { mass: 0.4, stiffness: 340, damping: 13 },
              });
              return (
                <svg
                  key={idx}
                  width="28"
                  height="34"
                  viewBox="0 0 24 30"
                  style={{
                    transform: `scale(${itemPop * (isHighlighted ? pulse : 1)})`,
                    filter: isHighlighted ? 'drop-shadow(0 0 12px rgba(249,115,22,0.95))' : 'none',
                  }}
                >
                  <circle cx="12" cy="7" r="5" fill={isHighlighted ? '#F97316' : '#57534E'} />
                  <path
                    d="M4 26 C4 18 8 15 12 15 C16 15 20 18 20 26 Z"
                    fill={isHighlighted ? '#EA580C' : '#44403C'}
                  />
                </svg>
              );
            })}
          </div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 900,
              color: '#FDBA74',
              background: 'rgba(234, 88, 12, 0.28)',
              padding: '7px 15px',
              borderRadius: 999,
              border: '1px solid rgba(249, 115, 22, 0.6)',
            }}
          >
            1 IN 12 MEN
          </div>
        </div>
      );
    }

    // Beat 3 (176..256): Live Collapsing ΔE Contrast Meter Bar with alert flash
    if (frame >= 176 && frame < 256) {
      const enter = spring({ frame: frame - 176, fps, config: { mass: 0.45, stiffness: 300, damping: 14 } });
      const alertBorder = Math.sin(frame * 0.4) > 0 ? '#EF4444' : '#F97316';
      return (
        <div
          style={{
            width: '100%',
            background: '#241414',
            border: `3px solid ${alertBorder}`,
            borderRadius: 20,
            padding: '14px 22px',
            opacity: enter,
            transform: `translateY(${(1 - enter) * 12}px)`,
            boxShadow: '0 14px 32px rgba(239,68,68,0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 22,
              fontWeight: 900,
              color: '#FCA5A5',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  background: simulateDeuteranopiaHex('#DC2626'),
                  border: '3px solid #FFF',
                }}
              />
              <span>=</span>
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  background: simulateDeuteranopiaHex('#4A9216'),
                  border: '3px solid #FFF',
                }}
              />
              <span style={{ marginLeft: 4 }}>⚠ CLASH · MUDDY OLIVE</span>
            </div>
            <span style={{ fontFamily: 'ui-monospace, Menlo, monospace' }}>ΔE {deltaEVal}</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 11,
              borderRadius: 999,
              background: 'rgba(239,68,68,0.2)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${deltaEPct}%`,
                height: '100%',
                borderRadius: 999,
                background: 'linear-gradient(90deg, #DC2626, #F97316)',
              }}
            />
          </div>
        </div>
      );
    }

    // Beat 4 (256..352): Auto-Fix Button + Shimmer + Vector Cursor + Click Shockwave
    if (frame >= 256 && frame < 352) {
      const enter = spring({ frame: frame - 256, fps, config: { mass: 0.45, stiffness: 300, damping: 14 } });
      const btnPulse = !isFixed ? 1 + Math.sin(frame * 0.22) * 0.03 : 1;
      return (
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: enter,
          }}
        >
          {burstProgress > 0 && burstProgress < 1 && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -18,
                  borderRadius: 999,
                  border: '8px solid #16A34A',
                  transform: `scale(${1 + burstProgress * 0.65})`,
                  opacity: 1 - burstProgress,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: -8,
                  borderRadius: 999,
                  border: '5px solid #FACC15',
                  transform: `scale(${1 + burstProgress * 0.42})`,
                  opacity: (1 - burstProgress) * 0.85,
                }}
              />
              {BURST_PARTICLES.map((p, idx) => {
                const px = Math.cos(p.angle) * p.distance * burstProgress;
                const py = Math.sin(p.angle) * p.distance * burstProgress;
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: p.size,
                      height: p.size,
                      borderRadius: 99,
                      background: p.color,
                      transform: `translate(${px}px, ${py}px) scale(${1 - burstProgress * 0.5})`,
                      opacity: 1 - burstProgress,
                    }}
                  />
                );
              })}
            </>
          )}

          <div
            style={{
              transform: `scale(${buttonClickScale * btnPulse})`,
              background: isFixed
                ? 'linear-gradient(135deg, #15803D, #16A34A)'
                : 'linear-gradient(135deg, #EA580C, #F97316)',
              color: '#FFFFFF',
              fontSize: 32,
              fontWeight: 900,
              padding: '20px 44px',
              borderRadius: 999,
              boxShadow: isFixed
                ? '0 16px 38px rgba(21,128,61,0.45)'
                : '0 16px 42px rgba(234,88,12,0.55)',
            }}
          >
            {isFixed ? '✓ Fixed All Types!' : '✨ Auto-Fix All Types'}
          </div>

          {frame < 348 && (
            <div
              style={{
                position: 'absolute',
                right: cursorX,
                top: cursorY,
                pointerEvents: 'none',
              }}
            >
              <VectorCursor clicking={isClicking} />
            </div>
          )}
        </div>
      );
    }

    // Beat 5 (352..410): Concrete Proof Artifact — ΔE 64 + Copied :root CSS
    if (frame >= 352 && frame < 410) {
      const enter = spring({ frame: frame - 352, fps, config: { mass: 0.45, stiffness: 300, damping: 14 } });
      return (
        <div
          style={{
            width: '100%',
            opacity: enter,
            transform: `translateY(${(1 - enter) * 14}px) scale(${0.95 + enter * 0.05})`,
            background: '#1C1917',
            color: '#FAF8F5',
            borderRadius: 20,
            padding: '18px 24px',
            border: '2px solid #22C55E',
            boxShadow: '0 18px 40px rgba(22,163,74,0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 20,
              lineHeight: 1.4,
            }}
          >
            <span style={{ color: '#93C5FD' }}>--blocked:</span>{' '}
            <span style={{ color: '#60A5FA', fontWeight: 800 }}>#1D4ED8;</span>{' '}
            <span style={{ color: '#FDE047' }}>--ready:</span>{' '}
            <span style={{ color: '#FACC15', fontWeight: 800 }}>#FACC15;</span>
          </div>
          <span
            style={{
              background: '#16A34A',
              color: '#FFFFFF',
              fontSize: 19,
              fontWeight: 900,
              padding: '8px 16px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
            }}
          >
            ✓ ΔE 64 · Copied CSS
          </span>
        </div>
      );
    }

    return null;
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isDarkScene ? '#12100E' : '#FAF8F5',
        backgroundImage: isDarkScene
          ? 'radial-gradient(circle at 50% 40%, rgba(234,88,12,0.28) 0%, rgba(18,16,14,0) 60%), radial-gradient(#2D2724 2px, transparent 2px)'
          : 'radial-gradient(circle at 50% 25%, rgba(234,88,12,0.12) 0%, rgba(250,248,245,0) 56%), radial-gradient(#DFD9CE 2px, transparent 2px)',
        backgroundSize: '100% 100%, 34px 34px',
        backgroundPosition: `0 0, ${gridOffset}px ${gridOffset * 0.6}px`,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        color: isDarkScene ? '#F5F2ED' : '#1C1917',
        overflow: 'hidden',
      }}
    >
      {/* Top Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: isDarkScene ? 'rgba(255,255,255,0.1)' : 'rgba(28,25,23,0.08)',
          zIndex: 60,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, #EA580C, #F97316, #FACC15)',
          }}
        />
      </div>

      {/* Diagonal Speed-Ramp Light Sweep Transition (frames 94..108) */}
      {showSweep && (
        <div
          style={{
            position: 'absolute',
            top: -200,
            bottom: -200,
            left: `${sweepX}%`,
            width: 340,
            transform: 'skewX(-18deg)',
            background: 'linear-gradient(90deg, transparent, rgba(249,115,22,0.75), rgba(255,255,255,0.85), transparent)',
            zIndex: 70,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Layer 1: Exact Zero-Overlap Brian (eleven_multilingual_v2, true 1.2x) */}
      <Sequence from={2}>
        <Audio src={staticFile('audio/splithue/vo-1-hook.mp3')} volume={1} playbackRate={1.2} />
      </Sequence>
      <Sequence from={84}>
        <Audio src={staticFile('audio/splithue/vo-2-slider.mp3')} volume={1} playbackRate={1.2} />
      </Sequence>
      <Sequence from={256}>
        <Audio src={staticFile('audio/splithue/vo-3-fix.mp3')} volume={1} playbackRate={1.2} />
      </Sequence>
      <Sequence from={410}>
        <Audio src={staticFile('audio/splithue/vo-4-outro.mp3')} volume={1} playbackRate={1.2} />
      </Sequence>

      {/* Layer 2: Punchy Studio Micro-SFX synced to every hit */}
      <Sequence from={0}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={17}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={40}>
        <Audio src={staticFile('audio/sfx/click.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={82}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.44} />
      </Sequence>
      <Sequence from={126}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={146}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={164}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={328}>
        <Audio src={staticFile('audio/sfx/click.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={330}>
        <Audio src={staticFile('audio/sfx/ding.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={352}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={410}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.36} />
      </Sequence>
      <Sequence from={454}>
        <Audio src={staticFile('audio/sfx/click.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={478}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.32} />
      </Sequence>

      {/* Camera-Shake Wrapper for all foreground scenes */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) rotate(${camRot}deg)`,
        }}
      >
        {!isOutro ? (
          <>
            {/* ZONE 1 (Pinned): Clean Kinetic Header */}
            <div
              style={{
                position: 'absolute',
                top: 124,
                left: 56,
                right: 56,
                height: 196,
                opacity: headSpring,
                transform: `translateY(${(1 - headSpring) * 18}px) scale(${0.95 + headSpring * 0.05})`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                gap: 12,
              }}
            >
              <div
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 21,
                  fontWeight: 900,
                  letterSpacing: 1.4,
                  color: '#FFFFFF',
                  background: '#EA580C',
                  padding: '8px 18px',
                  borderRadius: 999,
                  boxShadow: '0 10px 24px rgba(234, 88, 12, 0.38)',
                }}
              >
                {kicker}
              </div>
              <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.06, letterSpacing: -1.8 }}>
                {headline}
              </div>
            </div>

            {/* ZONE 2 (Pinned): Hero Kanban Stage + SplitHue Lens Wipe */}
            <div
              style={{
                position: 'absolute',
                top: 348,
                left: 56,
                right: 56,
                transform: `scale(${baseCameraScale})`,
                transformOrigin: 'center center',
              }}
            >
              <KanbanBoardView
                simulated={false}
                fixed={isFixed}
                dark={isDarkScene}
                frame={frame}
                fps={fps}
                fixPopFrame={330}
              />

              {showSlider && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      clipPath: `inset(0 0 0 ${splitPct}%)`,
                      zIndex: 10,
                    }}
                  >
                    <KanbanBoardView
                      simulated={true}
                      fixed={isFixed}
                      dark={isDarkScene}
                      frame={frame}
                      fps={fps}
                      fixPopFrame={330}
                    />
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      top: -20,
                      left: 18,
                      zIndex: 25,
                      background: '#FFFFFF',
                      color: '#1C1917',
                      fontSize: 19,
                      fontWeight: 900,
                      padding: '7px 16px',
                      borderRadius: 999,
                      border: '2px solid #E7E2DA',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                    }}
                  >
                    Original
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      top: -20,
                      right: 18,
                      zIndex: 25,
                      background: '#EA580C',
                      color: '#FFFFFF',
                      fontSize: 19,
                      fontWeight: 900,
                      padding: '7px 16px',
                      borderRadius: 999,
                      boxShadow: '0 8px 22px rgba(234,88,12,0.45)',
                    }}
                  >
                    Deuteranopia · No green
                  </div>

                  {/* SplitHue Scanner Beam — ALWAYS above cards, overlays, and corner pills */}
                  <div
                    style={{
                      position: 'absolute',
                      top: -28,
                      bottom: -24,
                      left: `${splitPct}%`,
                      transform: 'translateX(-50%)',
                      width: 8,
                      zIndex: 45,
                      background: 'linear-gradient(180deg, #FACC15, #F97316, #EA580C)',
                      boxShadow: '0 0 32px rgba(249,115,22,0.92)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 999,
                        background: '#FFFFFF',
                        border: '6px solid #EA580C',
                        color: '#EA580C',
                        fontSize: 30,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 12px 28px rgba(0,0,0,0.34)',
                      }}
                    >
                      ⇄
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* ZONE 3 (Pinned): Single Lower Proof / Action Stage */}
            <div
              style={{
                position: 'absolute',
                top: 1096,
                left: 56,
                right: 56,
                height: 112,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {renderLowerFocalWidget()}
            </div>
          </>
        ) : (
          /* Interactive Website-Input Outro Demo: Type yoursite.com -> Click Simulate -> Live SplitHue Wipe -> Link in Description */
          (() => {
            const fullUrl = 'yoursite.com';
            const typedCount = Math.floor(
              interpolate(frame, [416, 444], [0, fullUrl.length], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            );
            const typedUrl = fullUrl.slice(0, typedCount);
            const caretVisible = frame < 454 && Math.floor(frame / 4) % 2 === 0;

            const outroCursorT = interpolate(frame, [438, 452], [0, 1], {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const outroClicking = frame >= 452 && frame <= 458;
            const simBtnScale =
              frame >= 452 && frame <= 460
                ? interpolate(frame, [452, 455, 460], [1, 0.9, 1], { extrapolateRight: 'clamp' })
                : 1;
            const previewPop = spring({
              frame: frame - 456,
              fps,
              config: { mass: 0.45, stiffness: 300, damping: 14 },
            });
            const outroWipePct = interpolate(frame, [460, 494], [100, 42], {
              easing: Easing.inOut(Easing.cubic),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const ctaPop = spring({
              frame: frame - 476,
              fps,
              config: { mass: 0.45, stiffness: 320, damping: 13 },
            });
            const arrowBob = Math.sin((frame - 476) * 0.35) * 6;

            const renderMiniSite = (sim: boolean) => {
              const c = (hex: string) => (sim ? simulateDeuteranopiaHex(hex) : hex);
              return (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    background: '#FFFFFF',
                    borderRadius: 20,
                    padding: 20,
                    border: '2px solid #E7E2DA',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Mini Site Nav */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 22, height: 22, borderRadius: 6, background: c('#DC2626') }} />
                      <div style={{ width: 110, height: 14, borderRadius: 6, background: '#1C1917' }} />
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div style={{ width: 52, height: 12, borderRadius: 6, background: '#D6D3D1' }} />
                      <div style={{ width: 52, height: 12, borderRadius: 6, background: '#D6D3D1' }} />
                    </div>
                  </div>
                  {/* Mini Site Hero */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: '#1C1917', letterSpacing: -0.8 }}>
                      Your Website Preview
                    </div>
                    <div style={{ display: 'flex', gap: 12 }}>
                      <span
                        style={{
                          background: c('#4A9216'),
                          color: '#FFFFFF',
                          fontSize: 18,
                          fontWeight: 900,
                          padding: '9px 18px',
                          borderRadius: 999,
                        }}
                      >
                        Buy Now
                      </span>
                      <span
                        style={{
                          background: c('#DC2626'),
                          color: '#FFFFFF',
                          fontSize: 18,
                          fontWeight: 900,
                          padding: '9px 18px',
                          borderRadius: 999,
                        }}
                      >
                        Sale -30%
                      </span>
                      <span
                        style={{
                          background: c('#A66F1A'),
                          color: '#FFFFFF',
                          fontSize: 18,
                          fontWeight: 900,
                          padding: '9px 18px',
                          borderRadius: 999,
                        }}
                      >
                        New
                      </span>
                    </div>
                  </div>
                  {/* Mini Site Bar Chart */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 76 }}>
                    {[
                      { h: 52, col: '#DC2626' },
                      { h: 72, col: '#4A9216' },
                      { h: 42, col: '#A66F1A' },
                      { h: 66, col: '#4A9216' },
                      { h: 58, col: '#DC2626' },
                    ].map((b, i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: b.h,
                          borderRadius: '10px 10px 4px 4px',
                          background: c(b.col),
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            };

            return (
              <div
                style={{
                  position: 'absolute',
                  top: 136,
                  left: 56,
                  right: 56,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 22,
                  opacity: outroEnter,
                  transform: `scale(${0.92 + outroEnter * 0.08})`,
                }}
              >
                {/* Outro Brand Header */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: '#EA580C',
                      color: '#FFFFFF',
                      fontSize: 22,
                      fontWeight: 900,
                      padding: '8px 20px',
                      borderRadius: 999,
                      boxShadow: '0 10px 24px rgba(234,88,12,0.38)',
                    }}
                  >
                    <span>◐</span>
                    <span>SPLITHUE · FREE SIMULATOR</span>
                  </div>
                  <div style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2 }}>
                    See your website for free.
                  </div>
                </div>

                {/* Live SplitHue URL Input Card */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 28,
                    border: '3px solid #E5DFD6',
                    padding: 22,
                    boxShadow: '0 22px 54px rgba(28,25,23,0.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                  }}
                >
                  {/* URL Input Row */}
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      background: '#FAF8F5',
                      borderRadius: 18,
                      border: '3px solid #EA580C',
                      padding: '12px 14px 12px 22px',
                    }}
                  >
                    <span style={{ fontSize: 24, color: '#78716C', fontWeight: 700 }}>https://</span>
                    <span
                      style={{
                        flex: 1,
                        fontSize: 28,
                        fontWeight: 800,
                        color: '#1C1917',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      }}
                    >
                      {typedUrl}
                      {caretVisible && (
                        <span
                          style={{
                            display: 'inline-block',
                            width: 3,
                            height: 28,
                            background: '#EA580C',
                            marginLeft: 2,
                            verticalAlign: 'middle',
                          }}
                        />
                      )}
                    </span>
                    <div
                      style={{
                        transform: `scale(${simBtnScale})`,
                        background: 'linear-gradient(135deg, #EA580C, #F97316)',
                        color: '#FFFFFF',
                        fontSize: 22,
                        fontWeight: 900,
                        padding: '12px 24px',
                        borderRadius: 14,
                        boxShadow: '0 8px 20px rgba(234,88,12,0.35)',
                      }}
                    >
                      Simulate
                    </div>

                    {/* Cursor gliding to click Simulate */}
                    {frame >= 438 && frame < 468 && (
                      <div
                        style={{
                          position: 'absolute',
                          right: interpolate(outroCursorT, [0, 1], [-20, 36]),
                          top: interpolate(outroCursorT, [0, 1], [90, 30]),
                          pointerEvents: 'none',
                          zIndex: 30,
                        }}
                      >
                        <VectorCursor clicking={outroClicking} />
                      </div>
                    )}
                  </div>

                  {/* Mini Website Live SplitHue Preview */}
                  <div
                    style={{
                      position: 'relative',
                      height: 268,
                      opacity: previewPop,
                      transform: `scale(${0.92 + previewPop * 0.08})`,
                    }}
                  >
                    {renderMiniSite(false)}
                    {frame >= 458 && (
                      <>
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            clipPath: `inset(0 0 0 ${outroWipePct}%)`,
                            zIndex: 10,
                          }}
                        >
                          {renderMiniSite(true)}
                        </div>
                        <div
                          style={{
                            position: 'absolute',
                            top: -12,
                            bottom: -12,
                            left: `${outroWipePct}%`,
                            transform: 'translateX(-50%)',
                            width: 7,
                            zIndex: 45,
                            background: 'linear-gradient(180deg, #FACC15, #F97316, #EA580C)',
                            boxShadow: '0 0 24px rgba(249,115,22,0.9)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <div
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: 999,
                              background: '#FFFFFF',
                              border: '5px solid #EA580C',
                              color: '#EA580C',
                              fontSize: 24,
                              fontWeight: 900,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            ⇄
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Punchy "Link in Description" CTA Pill */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    opacity: ctaPop,
                    transform: `translateY(${(1 - ctaPop) * 18}px) scale(${0.94 + ctaPop * 0.06})`,
                  }}
                >
                  <div
                    style={{
                      background: '#1C1917',
                      color: '#FAF8F5',
                      fontSize: 32,
                      fontWeight: 900,
                      padding: '20px 44px',
                      borderRadius: 999,
                      border: '3px solid #EA580C',
                      boxShadow: '0 18px 38px rgba(0,0,0,0.26)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <span>Link in Description · splithue.com</span>
                    <span
                      style={{
                        display: 'inline-block',
                        color: '#FACC15',
                        transform: `translateY(${arrowBob}px)`,
                      }}
                    >
                      ↓
                    </span>
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* Zero-Shift Word-by-Word Captions in the True TikTok/Reels Sweet Spot */}
      <WordByWordCaptions frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
