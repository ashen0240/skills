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

export type ReelVisualStyle = 'dark-saas' | 'whiteboard' | 'kinetic-bold';

interface KanbanCardData {
  title: string;
  tagLabel: string;
  brokenBg: string;
  brokenText: string;
  fixedBg: string;
  fixedText: string;
  fixedIcon: string;
  meta: string;
}

const COLUMNS: { name: string; cards: KanbanCardData[] }[] = [
  {
    name: 'To Do',
    cards: [
      {
        title: 'Fix Stripe webhook retry',
        tagLabel: 'Blocked',
        brokenBg: '#DC2626',
        brokenText: '#FFFFFF',
        fixedBg: '#2563EB',
        fixedText: '#FFFFFF',
        fixedIcon: '✕ ',
        meta: 'P0 · Backend',
      },
      {
        title: 'Update onboarding copy',
        tagLabel: 'Ready',
        brokenBg: '#16A34A',
        brokenText: '#FFFFFF',
        fixedBg: '#FACC15',
        fixedText: '#111827',
        fixedIcon: '✓ ',
        meta: 'P2 · Growth',
      },
    ],
  },
  {
    name: 'In Review',
    cards: [
      {
        title: 'Mobile checkout sheet',
        tagLabel: 'Review',
        brokenBg: '#D97706',
        brokenText: '#FFFFFF',
        fixedBg: '#0D9488',
        fixedText: '#FFFFFF',
        fixedIcon: '◷ ',
        meta: 'PR #42',
      },
      {
        title: 'Auth token refresh',
        tagLabel: 'Blocked',
        brokenBg: '#B91C1C',
        brokenText: '#FFFFFF',
        fixedBg: '#2563EB',
        fixedText: '#FFFFFF',
        fixedIcon: '✕ ',
        meta: 'PR #45',
      },
    ],
  },
];

const CAPTION_BEATS = [
  { from: 2, to: 33, text: 'STOP USING RED & GREEN' },
  { from: 33, to: 67, text: 'ON YOUR KANBAN BOARD' },
  { from: 68, to: 108, text: 'FOR 1 IN 12 GUYS...' },
  { from: 108, to: 148, text: 'BLOCKED, READY & REVIEW' },
  { from: 148, to: 186, text: 'MERGE INTO MUDDY OLIVE' },
  { from: 187, to: 236, text: 'DROP IT INTO SPLITHUE' },
  { from: 236, to: 288, text: 'CLICK AUTO-FIX ALL TYPES' },
  { from: 288, to: 340, text: 'EVERY CLASH SOLVED IN 1 CLICK' },
  { from: 341, to: 414, text: 'TRY IT FREE · SPLITHUE.APP' },
];

interface ThemeSpec {
  pageBg: string;
  pageBgImage: string;
  pageBgSize: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  boardBg: string;
  boardBorder: string;
  colBg: string;
  cardBg: string;
  cardShadow: string;
  captionBg: string;
  captionText: string;
  captionBorder: string;
  radius: number;
  borderWidth: number;
}

function getTheme(style: ReelVisualStyle, frame: number, isFixed: boolean): ThemeSpec {
  if (style === 'dark-saas') {
    return {
      pageBg: '#090B10',
      pageBgImage: isFixed
        ? 'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.22) 0%, rgba(9,11,16,0) 65%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)'
        : 'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.22) 0%, rgba(9,11,16,0) 65%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      pageBgSize: '100% 100%, 48px 48px, 48px 48px',
      text: '#F8FAFC',
      muted: '#94A3B8',
      accent: isFixed ? '#10B981' : '#38BDF8',
      accentText: '#090B10',
      boardBg: 'rgba(20, 24, 34, 0.92)',
      boardBorder: 'rgba(148, 163, 184, 0.22)',
      colBg: 'rgba(11, 14, 21, 0.9)',
      cardBg: 'rgba(30, 36, 50, 0.9)',
      cardShadow: '0 28px 80px rgba(0, 0, 0, 0.65)',
      captionBg: 'rgba(15, 23, 42, 0.94)',
      captionText: '#F8FAFC',
      captionBorder: isFixed ? '#10B981' : '#38BDF8',
      radius: 26,
      borderWidth: 2,
    };
  }

  if (style === 'whiteboard') {
    return {
      pageBg: '#FFFFFF',
      pageBgImage:
        'linear-gradient(#E5E7EB 1.5px, transparent 1.5px), linear-gradient(90deg, #E5E7EB 1.5px, transparent 1.5px)',
      pageBgSize: '42px 42px',
      text: '#111827',
      muted: '#4B5563',
      accent: isFixed ? '#15803D' : '#EF4444',
      accentText: '#FFFFFF',
      boardBg: '#FFFFFF',
      boardBorder: '#111827',
      colBg: '#F9FAFB',
      cardBg: '#FFFFFF',
      cardShadow: '10px 10px 0px #111827',
      captionBg: '#FEF08A',
      captionText: '#111827',
      captionBorder: '#111827',
      radius: 16,
      borderWidth: 4,
    };
  }

  // kinetic-bold: punchy full-bleed color scene flips!
  const bgFlip =
    frame < 68 ? '#FACC15' : frame < 187 ? '#0A0A0A' : isFixed ? '#14532D' : '#18181B';
  const darkSurface = frame >= 68;
  return {
    pageBg: bgFlip,
    pageBgImage: 'none',
    pageBgSize: '100% 100%',
    text: darkSurface ? '#FFFFFF' : '#0A0A0A',
    muted: darkSurface ? '#D4D4D8' : '#27272A',
    accent: darkSurface ? '#FACC15' : '#0A0A0A',
    accentText: darkSurface ? '#0A0A0A' : '#FACC15',
    boardBg: darkSurface ? '#18181B' : '#FFFFFF',
    boardBorder: darkSurface ? '#FACC15' : '#0A0A0A',
    colBg: darkSurface ? '#09090B' : '#F4F4F5',
    cardBg: darkSurface ? '#27272A' : '#FFFFFF',
    cardShadow: darkSurface ? '0 24px 60px rgba(0,0,0,0.6)' : '12px 12px 0px #0A0A0A',
    captionBg: darkSurface ? '#FACC15' : '#0A0A0A',
    captionText: darkSurface ? '#0A0A0A' : '#FFFFFF',
    captionBorder: darkSurface ? '#FFFFFF' : '#FACC15',
    radius: 20,
    borderWidth: 4,
  };
}

const StyledKanbanBoard: React.FC<{
  theme: ThemeSpec;
  simulated: boolean;
  fixed: boolean;
  frame: number;
  fps: number;
  style: ReelVisualStyle;
}> = ({ theme, simulated, fixed, frame, fps, style }) => {
  const resolveColor = (hex: string) => (simulated ? simulateDeuteranopiaHex(hex) : hex);
  const fixBounce = fixed
    ? spring({ frame: frame - 252, fps, config: { damping: 11, stiffness: 220 } })
    : 0;

  return (
    <div
      style={{
        width: '100%',
        backgroundColor: theme.boardBg,
        borderRadius: theme.radius,
        border: `${theme.borderWidth}px solid ${theme.boardBorder}`,
        padding: 26,
        boxShadow: theme.cardShadow,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: `2px solid ${theme.boardBorder}`,
        }}
      >
        <span style={{ fontSize: 25, fontWeight: 800, color: theme.text }}>
          {style === 'whiteboard' ? '✏️ Sprint 14 Board' : 'Sprint 14 — Kanban'}
        </span>
        <span
          style={{
            fontSize: 18,
            fontWeight: 700,
            padding: '6px 14px',
            borderRadius: 999,
            background: theme.colBg,
            color: theme.muted,
            border: `2px solid ${theme.boardBorder}`,
          }}
        >
          4 Tasks
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {COLUMNS.map((col, colIdx) => (
          <div
            key={col.name}
            style={{
              background: theme.colBg,
              borderRadius: Math.max(12, theme.radius - 6),
              padding: 16,
              border: `2px solid ${theme.boardBorder}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: theme.muted }}>{col.name}</div>
            {col.cards.map((card, cardIdx) => {
              const delay = 3 + colIdx * 5 + cardIdx * 4;
              const enter = spring({
                frame: frame - delay,
                fps,
                config: { damping: 12, stiffness: 220 },
              });
              const bg = resolveColor(fixed ? card.fixedBg : card.brokenBg);
              const textColor = fixed ? card.fixedText : card.brokenText;
              const badgeScale = fixed ? 1 + Math.sin(fixBounce * Math.PI) * 0.16 : 1;

              return (
                <div
                  key={card.title}
                  style={{
                    background: theme.cardBg,
                    borderRadius: Math.max(10, theme.radius - 10),
                    padding: 18,
                    border: `2px solid ${theme.boardBorder}`,
                    transform: `translateY(${(1 - enter) * 24}px) scale(${0.92 + enter * 0.08})`,
                    opacity: enter,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        backgroundColor: bg,
                        color: textColor,
                        fontSize: 20,
                        fontWeight: 800,
                        padding: '7px 16px',
                        borderRadius: 999,
                        transform: `scale(${badgeScale})`,
                        border: style === 'whiteboard' ? '2px solid #111827' : 'none',
                      }}
                    >
                      {fixed ? card.fixedIcon : ''}
                      {card.tagLabel}
                    </span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: theme.text, lineHeight: 1.2 }}>
                    {card.title}
                  </div>
                  <div style={{ fontSize: 16, color: theme.muted, fontWeight: 600 }}>
                    {card.meta}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export const KanbanVariantReel: React.FC<{ styleVariant: ReelVisualStyle }> = ({
  styleVariant,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isOutro = frame >= 341;
  const isFixed = frame >= 252;
  const showSlider = frame >= 68 && frame < 341;
  const theme = getTheme(styleVariant, frame, isFixed);

  const cameraScale =
    frame < 68
      ? interpolate(frame, [0, 68], [0.95, 1.03], { extrapolateRight: 'clamp' })
      : frame < 187
        ? interpolate(frame, [68, 187], [1.0, 1.05], { extrapolateRight: 'clamp' })
        : interpolate(frame, [187, 341], [1.04, 1.0], { extrapolateRight: 'clamp' });

  let splitPct = 100;
  if (frame >= 68 && frame < 128) {
    splitPct = interpolate(frame, [68, 124], [100, 10], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 128 && frame < 187) {
    splitPct = interpolate(frame, [132, 180], [10, 48], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 187) {
    splitPct = interpolate(frame, [260, 308], [48, 8], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  const deltaEVal = isFixed
    ? Math.round(interpolate(frame, [252, 272], [14, 64], { extrapolateRight: 'clamp' }))
    : Math.round(
        interpolate(frame, [78, 126], [41, 14], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );

  let kicker =
    styleVariant === 'kinetic-bold'
      ? '⚡ 1 IN 12 GUYS CAN’T READ THIS'
      : 'KANBAN ACCESSIBILITY TIP';
  let headline = 'Stop using Red & Green tags.';
  if (frame >= 68 && frame < 187) {
    kicker = '◐ SPLITHUE · DEUTERANOPIA';
    headline = 'Blocked & Ready turn identical.';
  } else if (frame >= 187 && frame < 341) {
    kicker = '✨ SPLITHUE · FIX MY COLORS';
    headline = isFixed ? 'Fixed for ALL types in 1 click.' : 'Auto-fix every clash at once.';
  }

  const sceneStart = frame < 68 ? 0 : frame < 187 ? 68 : 187;
  const headSpring = spring({
    frame: frame - sceneStart,
    fps,
    config: { damping: 14, stiffness: 240 },
  });

  const cursorProgress = interpolate(frame, [212, 246], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const buttonClickScale =
    frame >= 246 && frame <= 258
      ? interpolate(frame, [246, 252, 258], [1, 0.9, 1.05], { extrapolateRight: 'clamp' })
      : 1;
  const burstProgress = interpolate(frame, [252, 278], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outroEnter = spring({
    frame: frame - 341,
    fps,
    config: { damping: 13, stiffness: 200 },
  });

  const activeCaption = CAPTION_BEATS.find((b) => frame >= b.from && frame < b.to);
  const captionPop = activeCaption
    ? spring({ frame: frame - activeCaption.from, fps, config: { damping: 12, stiffness: 260 } })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: theme.pageBgImage,
        backgroundSize: theme.pageBgSize,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        color: theme.text,
        padding: '140px 52px 240px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Shared Exact 1.3x Zero-Overlap ElevenLabs Audio + SFX */}
      <Sequence from={2}>
        <Audio src={staticFile('audio/splithue/vo-1-hook.mp3')} volume={1} playbackRate={1.3} />
      </Sequence>
      <Sequence from={68}>
        <Audio src={staticFile('audio/splithue/vo-2-slider.mp3')} volume={1} playbackRate={1.3} />
      </Sequence>
      <Sequence from={187}>
        <Audio src={staticFile('audio/splithue/vo-3-fix.mp3')} volume={1} playbackRate={1.3} />
      </Sequence>
      <Sequence from={341}>
        <Audio src={staticFile('audio/splithue/vo-4-outro.mp3')} volume={1} playbackRate={1.3} />
      </Sequence>

      <Sequence from={3}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={9}>
        <Audio src={staticFile('audio/sfx/pop.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={68}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={250}>
        <Audio src={staticFile('audio/sfx/click.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={253}>
        <Audio src={staticFile('audio/sfx/ding.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={341}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.32} />
      </Sequence>

      {!isOutro ? (
        <>
          {/* Header */}
          <div
            style={{
              opacity: headSpring,
              transform: `translateY(${(1 - headSpring) * 24}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                alignSelf: 'flex-start',
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 1.4,
                color: theme.accentText,
                background: theme.accent,
                padding: '10px 22px',
                borderRadius: styleVariant === 'whiteboard' ? 10 : 999,
                border: styleVariant === 'whiteboard' ? '3px solid #111827' : 'none',
              }}
            >
              {kicker}
            </div>
            <div
              style={{
                fontSize: styleVariant === 'kinetic-bold' ? 76 : 64,
                fontWeight: 900,
                lineHeight: 1.06,
                letterSpacing: -2,
                background:
                  styleVariant === 'whiteboard' ? 'linear-gradient(transparent 62%, #FEF08A 62%)' : 'none',
              }}
            >
              {headline}
            </div>
          </div>

          {/* Center Kanban Stage */}
          <div style={{ position: 'relative', width: '100%', transform: `scale(${cameraScale})` }}>
            <StyledKanbanBoard
              theme={theme}
              simulated={false}
              fixed={isFixed}
              frame={frame}
              fps={fps}
              style={styleVariant}
            />

            {showSlider && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: `inset(0 0 0 ${splitPct}%)`,
                  }}
                >
                  <StyledKanbanBoard
                    theme={theme}
                    simulated={true}
                    fixed={isFixed}
                    frame={frame}
                    fps={fps}
                    style={styleVariant}
                  />
                </div>

                <div
                  style={{
                    position: 'absolute',
                    top: -22,
                    left: 20,
                    background: '#FFFFFF',
                    color: '#111827',
                    fontSize: 20,
                    fontWeight: 800,
                    padding: '8px 18px',
                    borderRadius: 999,
                    border: '3px solid #111827',
                  }}
                >
                  Original
                </div>
                <div
                  style={{
                    position: 'absolute',
                    top: -22,
                    right: 20,
                    background: theme.accent,
                    color: theme.accentText,
                    fontSize: 20,
                    fontWeight: 800,
                    padding: '8px 18px',
                    borderRadius: 999,
                    border: styleVariant === 'whiteboard' ? '3px solid #111827' : 'none',
                  }}
                >
                  Deuteranopia · No green
                </div>

                <div
                  style={{
                    position: 'absolute',
                    top: -14,
                    bottom: -14,
                    left: `${splitPct}%`,
                    transform: 'translateX(-50%)',
                    width: 8,
                    background: theme.accent,
                    boxShadow: `0 0 28px ${theme.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 999,
                      background: '#FFFFFF',
                      border: `5px solid ${theme.accent}`,
                      color: '#111827',
                      fontSize: 30,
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

          {/* Live Delta-E Meter + Auto-Fix Button */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              minHeight: 210,
              justifyContent: 'center',
            }}
          >
            {frame >= 74 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '15px 26px',
                  borderRadius: styleVariant === 'whiteboard' ? 14 : 22,
                  background: isFixed ? '#DCFCE7' : '#FEE2E2',
                  border: `3px solid ${isFixed ? '#15803D' : '#DC2626'}`,
                  color: isFixed ? '#14532D' : '#991B1B',
                  fontSize: 25,
                  fontWeight: 900,
                  boxShadow: styleVariant === 'whiteboard' ? '6px 6px 0px #111827' : 'none',
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 99,
                    background: isFixed ? '#2563EB' : simulateDeuteranopiaHex('#DC2626'),
                    border: '2px solid #111827',
                  }}
                />
                <span>↔</span>
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 99,
                    background: isFixed ? '#FACC15' : simulateDeuteranopiaHex('#16A34A'),
                    border: '2px solid #111827',
                  }}
                />
                <span>
                  {isFixed ? `✓ ΔE ${deltaEVal} · ALL TYPES PASS` : `⚠️ CLASH ΔE ${deltaEVal}`}
                </span>
              </div>
            )}

            {frame >= 187 && (
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                {burstProgress > 0 && burstProgress < 1 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -24,
                      borderRadius: 999,
                      border: `8px solid ${theme.accent}`,
                      transform: `scale(${1 + burstProgress * 0.55})`,
                      opacity: 1 - burstProgress,
                    }}
                  />
                )}
                <div
                  style={{
                    transform: `scale(${buttonClickScale})`,
                    background: isFixed ? '#16A34A' : theme.accent,
                    color: isFixed ? '#FFFFFF' : theme.accentText,
                    fontSize: 33,
                    fontWeight: 900,
                    padding: '22px 46px',
                    borderRadius: styleVariant === 'whiteboard' ? 16 : 999,
                    border: styleVariant === 'whiteboard' ? '4px solid #111827' : 'none',
                    boxShadow:
                      styleVariant === 'whiteboard'
                        ? '8px 8px 0px #111827'
                        : '0 16px 36px rgba(0,0,0,0.28)',
                  }}
                >
                  {isFixed ? '✓ Copied Fixed :root CSS' : '✨ Auto-Fix All Types'}
                </div>

                {frame < 270 && (
                  <div
                    style={{
                      position: 'absolute',
                      right: interpolate(cursorProgress, [0, 1], [-120, 42]),
                      top: interpolate(cursorProgress, [0, 1], [100, 38]),
                      fontSize: 58,
                    }}
                  >
                    👆
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Outro */
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: 28,
            opacity: outroEnter,
            transform: `scale(${0.9 + outroEnter * 0.1})`,
          }}
        >
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: 999,
              background: theme.accent,
              color: theme.accentText,
              fontSize: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: styleVariant === 'whiteboard' ? '5px solid #111827' : 'none',
            }}
          >
            ◐
          </div>
          <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: -2.5 }}>SplitHue</div>
          <div style={{ fontSize: 38, color: theme.muted, maxWidth: 780, lineHeight: 1.28 }}>
            Simulate any site &amp; auto-fix colorblind clashes in 1 click.
          </div>
          <div
            style={{
              marginTop: 10,
              background: theme.captionBg,
              color: theme.captionText,
              fontSize: 36,
              fontWeight: 900,
              padding: '22px 52px',
              borderRadius: 999,
              border: `3px solid ${theme.captionBorder}`,
            }}
          >
            Free Beta · splithue.app
          </div>
        </div>
      )}

      {/* Kinetic Captions */}
      {activeCaption && (
        <div
          style={{
            position: 'absolute',
            bottom: 130,
            left: 48,
            right: 48,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              transform: `scale(${0.86 + captionPop * 0.14})`,
              background: theme.captionBg,
              color: theme.captionText,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 0.5,
              padding: '16px 32px',
              borderRadius: styleVariant === 'whiteboard' ? 14 : 20,
              border: `3px solid ${theme.captionBorder}`,
              boxShadow:
                styleVariant === 'whiteboard'
                  ? '6px 6px 0px #111827'
                  : '0 14px 34px rgba(0,0,0,0.35)',
              textAlign: 'center',
            }}
          >
            {activeCaption.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
