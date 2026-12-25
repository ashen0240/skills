import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, ReelStyleId } from '../reelStyles';
import { BentoSparklineCard, ReelVectorIcon, TactileTogglePill, VectorIconKind } from '../ReelUiPrimitives';

export interface PodiumStepItem {
  num: string;
  label: string;
  icon: VectorIconKind;
  middleStat?: string;
  middleSub?: string;
  targetHeight?: number;
  highlightLight?: boolean;
}

/**
 * 7. PodiumStepBars — Flush ascending architectural step columns with middle mini-diagrams (zero hollow boxes, zero text overflow).
 */
export const PodiumStepBars: React.FC<{
  steps: PodiumStepItem[];
  styleId: ReelStyleId;
  enterFrame?: number;
}> = ({ steps, styleId, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        height: 760,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 16,
        paddingBottom: 16,
      }}
    >
      {steps.map((col, idx) => {
        const targetH = col.targetHeight ?? 350 + idx * 125;
        const grow = spring({
          frame: Math.max(0, frame - enterFrame - idx * 4),
          fps,
          config: { damping: 18, stiffness: 225, mass: 0.52 },
        });
        const currentH = Math.round(240 + (targetH - 240) * grow);
        const isSoft = Boolean(col.highlightLight);
        const bg = isSoft ? tokens.accentSoft : tokens.accent;
        const fg = isSoft ? tokens.ink : tokens.accentInk;

        return (
          <div
            key={col.num}
            style={{
              flex: 1,
              maxWidth: 286,
              height: currentH,
              borderRadius: '28px 28px 14px 14px',
              backgroundColor: bg,
              border: `2.5px solid ${tokens.accent}`,
              padding: '24px 20px',
              boxSizing: 'border-box',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              transform: `translateY(${(1 - grow) * 28}px)`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                backgroundColor: isSoft ? tokens.surfaceBg : 'rgba(255,255,255,0.20)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ReelVectorIcon kind={col.icon} size={32} color={isSoft ? tokens.accent : fg} />
            </div>

            {currentH >= 320 && (col.middleStat || col.middleSub) && (
              <div
                style={{
                  width: '100%',
                  flex: 1,
                  margin: '16px 0',
                  borderRadius: 18,
                  backgroundColor: isSoft ? tokens.surfaceBg : 'rgba(255,255,255,0.13)',
                  border: `2px dashed ${isSoft ? tokens.accent : 'rgba(255,255,255,0.38)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: 12,
                  textAlign: 'center',
                }}
              >
                {col.middleStat && (
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 22,
                      fontWeight: 850,
                      color: fg,
                    }}
                  >
                    {col.middleStat}
                  </div>
                )}
                {col.middleSub && (
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      color: fg,
                      opacity: 0.85,
                    }}
                  >
                    {col.middleSub}
                  </div>
                )}
              </div>
            )}

            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  opacity: 0.82,
                  color: fg,
                }}
              >
                STEP {col.num}
              </div>
              <div
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 25,
                  fontWeight: 820,
                  letterSpacing: '-0.02em',
                  color: fg,
                  marginTop: 4,
                }}
              >
                {col.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 8. BigStatCounter — Left-aligned monumental tabular counter (safe from IG's right HUD rail).
 */
export const BigStatCounter: React.FC<{
  label: string;
  fromValue?: number;
  toValue: number;
  prefix?: string;
  suffix?: string;
  staticDisplayOverride?: string;
  countStartFrame?: number;
  countDurationFrames?: number;
  useAccent?: boolean;
  styleId: ReelStyleId;
}> = ({
  label,
  fromValue = 0,
  toValue,
  prefix = '',
  suffix = '',
  staticDisplayOverride,
  countStartFrame = 0,
  countDurationFrames = 36,
  useAccent = false,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];
  const val = Math.round(
    interpolate(frame - countStartFrame, [0, countDurationFrames], [fromValue, toValue], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  return (
    <div
      style={{
        width: '100%',
        borderTop: `2px solid ${tokens.surfaceBorder}`,
        paddingTop: 14,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
      }}
    >
      <span
        style={{
          fontFamily: REEL_FONTS.mono,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: tokens.mutedInk,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: REEL_FONTS.sans,
          fontSize: 78,
          fontWeight: 900,
          letterSpacing: '-0.04em',
          color: useAccent ? tokens.accent : tokens.ink,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.02,
        }}
      >
        {staticDisplayOverride ?? `${prefix}${val.toLocaleString()}${suffix}`}
      </span>
    </div>
  );
};

/**
 * 9. MetricBentoGrid — Monumental DhSXCN0uq96 toggle + 2x3 sparkline card wall + bottom summary bar.
 */
export const MetricBentoGrid: React.FC<{
  toggleLabel: string;
  toggleBadgeOff?: string;
  toggleBadgeOn?: string;
  flipFrame: number;
  cards: Array<{
    icon: VectorIconKind;
    title: string;
    valueOff: number;
    valueOn: number;
    suffix?: string;
    points?: number[];
    isDarkAnomaly?: boolean;
  }>;
  summaryLabel?: string;
  summaryValueOff?: string;
  summaryValueOn?: string;
  styleId: ReelStyleId;
}> = ({
  toggleLabel,
  toggleBadgeOff = 'OFF',
  toggleBadgeOn = 'ACTIVE',
  flipFrame,
  cards,
  summaryLabel,
  summaryValueOff,
  summaryValueOn,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const onProgress =
    frame >= flipFrame
      ? spring({ frame: frame - flipFrame, fps, config: { damping: 17, stiffness: 210 } })
      : 0;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <TactileTogglePill
        label={toggleLabel}
        subBadge={onProgress > 0.4 ? toggleBadgeOn : toggleBadgeOff}
        flipFrame={flipFrame}
        styleId={styleId}
        width={REEL_STYLES[styleId] ? 880 : 880}
      />
      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
        {cards.map((c, idx) => (
          <BentoSparklineCard
            key={c.title}
            icon={c.icon}
            title={c.title}
            metricValue={onProgress > 0.4 ? c.valueOn : c.valueOff}
            metricSuffix={c.suffix}
            points={c.points}
            activeProgress={onProgress}
            isDarkAnomaly={c.isDarkAnomaly}
            styleId={styleId}
            enterFrame={idx * 2}
          />
        ))}
      </div>
      {summaryLabel && (
        <div
          style={{
            width: '100%',
            height: 66,
            borderRadius: 18,
            backgroundColor: tokens.surfaceBg,
            border: `2px solid ${onProgress > 0.4 ? tokens.accent : tokens.surfaceBorder}`,
            padding: '0 24px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 700, color: tokens.mutedInk }}>
            {summaryLabel}
          </span>
          <span
            style={{
              fontFamily: REEL_FONTS.mono,
              fontSize: 21,
              fontWeight: 800,
              color: onProgress > 0.4 ? tokens.accent : tokens.ink,
            }}
          >
            {onProgress > 0.4 ? summaryValueOn : summaryValueOff}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * 10. HorizontalBarRace — 3–5 horizontal animated comparison bars with tabular counting numbers & winner badge.
 */
export const HorizontalBarRace: React.FC<{
  title: string;
  items: Array<{ label: string; value: number; maxValue: number; suffix?: string; isWinner?: boolean }>;
  styleId: ReelStyleId;
  enterFrame?: number;
}> = ({ title, items, styleId, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        padding: '30px 32px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      <div
        style={{
          fontFamily: REEL_FONTS.mono,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: tokens.mutedInk,
        }}
      >
        {title}
      </div>

      {items.map((item, idx) => {
        const grow = spring({
          frame: Math.max(0, frame - enterFrame - idx * 5),
          fps,
          config: { damping: 18, stiffness: 195 },
        });
        const pct = Math.min(100, Math.max(8, (item.value / Math.max(1, item.maxValue)) * 100 * grow));
        const count = Math.round(item.value * grow);

        return (
          <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 25,
                  fontWeight: item.isWinner ? 800 : 650,
                  color: tokens.ink,
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 25,
                  fontWeight: 800,
                  color: item.isWinner ? tokens.accent : tokens.mutedInk,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {count.toLocaleString()}
                {item.suffix ?? ''}
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 28,
                borderRadius: 999,
                backgroundColor: tokens.pillInactiveBg,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: item.isWinner ? tokens.accent : tokens.mutedInk,
                  opacity: item.isWinner ? 1 : 0.45,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 11. ConversionFunnel — Architectural 3–4 stage funnel / pipeline cards with left vertical spine (inspired by DhSXCN0uq96 #13).
 */
export const ConversionFunnel: React.FC<{
  stages: Array<{
    icon: VectorIconKind;
    label: string;
    metric: string;
    subtext: string;
    highlight?: boolean;
  }>;
  styleId: ReelStyleId;
  enterFrame?: number;
}> = ({ stages, styleId, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  return (
    <div style={{ width: '100%', display: 'flex', gap: 22, position: 'relative' }}>
      {/* Left vertical spine */}
      <div
        style={{
          width: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 18,
          paddingBottom: 18,
        }}
      >
        <div
          style={{
            width: 4,
            flex: 1,
            backgroundColor: tokens.accent,
            borderRadius: 2,
          }}
        />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {stages.map((st, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - enterFrame - idx * 7),
            fps,
            config: { damping: 18, stiffness: 205 },
          });
          return (
            <div
              key={st.label}
              style={{
                borderRadius: 24,
                backgroundColor: st.highlight ? tokens.accentSoft : tokens.surfaceBg,
                border: `2.5px solid ${st.highlight ? tokens.accent : tokens.surfaceBorder}`,
                boxShadow: tokens.cardShadow,
                padding: '22px 26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: `translateX(${(1 - pop) * 24}px)`,
                opacity: 0.85 + 0.15 * pop,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    backgroundColor: st.highlight ? tokens.accent : tokens.pillInactiveBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ReelVectorIcon
                    kind={st.icon}
                    size={26}
                    color={st.highlight ? tokens.accentInk : tokens.accent}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 27, fontWeight: 800, color: tokens.ink }}>{st.label}</div>
                  <div style={{ fontSize: 19, fontWeight: 550, color: tokens.mutedInk, marginTop: 3 }}>
                    {st.subtext}
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 32,
                  fontWeight: 850,
                  color: st.highlight ? tokens.accent : tokens.ink,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {st.metric}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 12. ProcessFlowNodes — Clean 3–4 node architectural workflow diagram with animated active step indicator.
 */
export const ProcessFlowNodes: React.FC<{
  nodes: Array<{ icon: VectorIconKind; title: string; detail: string }>;
  activeNodeIndex: number;
  styleId: ReelStyleId;
}> = ({ nodes, activeNodeIndex, styleId }) => {
  const tokens = REEL_STYLES[styleId];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {nodes.map((n, idx) => {
        const isActive = idx === activeNodeIndex;
        const isDone = idx < activeNodeIndex;
        return (
          <React.Fragment key={n.title}>
            <div
              style={{
                borderRadius: 22,
                backgroundColor: isActive ? tokens.accent : tokens.surfaceBg,
                border: `2.5px solid ${isActive || isDone ? tokens.accent : tokens.surfaceBorder}`,
                padding: '22px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                boxShadow: tokens.cardShadow,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  backgroundColor: isActive
                    ? 'rgba(255,255,255,0.22)'
                    : isDone
                      ? tokens.accentSoft
                      : tokens.pillInactiveBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ReelVectorIcon
                  kind={isDone ? 'check' : n.icon}
                  size={26}
                  color={isActive ? tokens.accentInk : tokens.accent}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 27,
                    fontWeight: 800,
                    color: isActive ? tokens.accentInk : tokens.ink,
                  }}
                >
                  {n.title}
                </div>
                <div
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 20,
                    fontWeight: 550,
                    color: isActive ? tokens.accentInk : tokens.mutedInk,
                    opacity: isActive ? 0.88 : 1,
                    marginTop: 4,
                  }}
                >
                  {n.detail}
                </div>
              </div>
            </div>
            {idx < nodes.length - 1 && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div
                  style={{
                    width: 3,
                    height: 20,
                    backgroundColor: idx < activeNodeIndex ? tokens.accent : tokens.surfaceBorder,
                  }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * 13. TimelineTrack — Vertical milestone timeline with animated progress fill and time stamps.
 */
export const TimelineTrack: React.FC<{
  milestones: Array<{ timeLabel: string; title: string; badge: string; triggerFrame: number }>;
  styleId: ReelStyleId;
}> = ({ milestones, styleId }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        padding: '30px 32px',
        boxSizing: 'border-box',
        boxShadow: tokens.cardShadow,
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      {milestones.map((m) => {
        const reached = frame >= m.triggerFrame;
        return (
          <div
            key={m.title}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderRadius: 18,
              backgroundColor: reached ? tokens.accentSoft : 'transparent',
              border: `2px solid ${reached ? tokens.accent : tokens.surfaceBorder}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 800,
                  color: reached ? tokens.accent : tokens.mutedInk,
                  minWidth: 74,
                }}
              >
                {m.timeLabel}
              </span>
              <span style={{ fontSize: 25, fontWeight: 750, color: tokens.ink }}>{m.title}</span>
            </div>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: reached ? tokens.accent : tokens.pillInactiveBg,
                color: reached ? tokens.accentInk : tokens.mutedInk,
                fontFamily: REEL_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              {m.badge}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 14. ChecklistCard — Sequential verification list OR strikethrough failure list (strikethrough strictly bounded to exact text width!).
 */
export const ChecklistCard: React.FC<{
  header: string;
  mode: 'verify' | 'strikethrough';
  rows: Array<{ label: string; status: string; triggerFrame: number }>;
  styleId: ReelStyleId;
}> = ({ header, mode, rows, styleId }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 26,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        padding: '26px 28px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div
        style={{
          fontFamily: REEL_FONTS.mono,
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: tokens.mutedInk,
        }}
      >
        {header}
      </div>

      {rows.map((r) => {
        const active = frame >= r.triggerFrame;
        const strikePct = interpolate(frame - r.triggerFrame, [0, 8], [0, 100], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const isStrike = mode === 'strikethrough';

        return (
          <div
            key={r.label}
            style={{
              height: 86,
              borderRadius: 16,
              backgroundColor: active
                ? isStrike
                  ? 'rgba(244, 63, 94, 0.10)'
                  : 'rgba(22, 163, 74, 0.10)'
                : tokens.isDark
                  ? 'rgba(255,255,255,0.03)'
                  : '#F8FAFC',
              border: `1.8px solid ${
                active ? (isStrike ? tokens.dangerAccent : tokens.successAccent) : tokens.surfaceBorder
              }`,
              padding: '0 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: REEL_FONTS.mono,
                fontSize: 24,
                fontWeight: 700,
                color: active && isStrike ? tokens.mutedInk : tokens.ink,
              }}
            >
              {r.label}
              {active && isStrike && (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '52%',
                    width: `${strikePct}%`,
                    height: 3.5,
                    borderRadius: 2,
                    backgroundColor: tokens.dangerAccent,
                  }}
                />
              )}
            </span>

            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
                color: active
                  ? isStrike
                    ? tokens.dangerAccent
                    : tokens.successAccent
                  : tokens.mutedInk,
              }}
            >
              {active ? r.status : 'PENDING'}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 15. ComparisonMatrix — Crisp 2-column Old Way vs New Way table.
 */
export const ComparisonMatrix: React.FC<{
  leftTitle: string;
  rightTitle: string;
  rows: Array<{ metric: string; badVal: string; goodVal: string }>;
  styleId: ReelStyleId;
}> = ({ leftTitle, rightTitle, rows, styleId }) => {
  const tokens = REEL_STYLES[styleId];
  return (
    <div
      style={{
        width: '100%',
        borderRadius: 26,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr 1fr',
          padding: '18px 24px',
          backgroundColor: tokens.pillInactiveBg,
          fontFamily: REEL_FONTS.mono,
          fontSize: 15,
          fontWeight: 800,
          color: tokens.mutedInk,
        }}
      >
        <span>DIMENSION</span>
        <span>{leftTitle}</span>
        <span style={{ color: tokens.accent }}>{rightTitle}</span>
      </div>
      {rows.map((r, idx) => (
        <div
          key={r.metric}
          style={{
            display: 'grid',
            gridTemplateColumns: '1.1fr 1fr 1fr',
            padding: '22px 24px',
            borderTop: idx >= 0 ? `1.5px solid ${tokens.surfaceBorder}` : 'none',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 700, color: tokens.ink }}>{r.metric}</span>
          <span style={{ fontSize: 21, fontWeight: 600, color: tokens.mutedInk }}>{r.badVal}</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: tokens.accent }}>{r.goodVal}</span>
        </div>
      ))}
    </div>
  );
};

/**
 * 16. AudioWaveformBar — Deterministic harmonic vertical bar waveform + microphone icon header (inspired by DhSXCN0uq96 #08).
 */
export const AudioWaveformBar: React.FC<{
  label: string;
  sublabel?: string;
  barCount?: number;
  styleId: ReelStyleId;
}> = ({ label, sublabel = 'WORD-TIMED ALIGNMENT', barCount = 36, styleId }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2.5px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        padding: '34px 32px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: '50%',
            backgroundColor: tokens.accentSoft,
            border: `2.5px solid ${tokens.accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ReelVectorIcon kind="mic" size={34} color={tokens.accent} />
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 850, color: tokens.ink }}>{label}</div>
          <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 700, color: tokens.mutedInk }}>
            {sublabel}
          </div>
        </div>
      </div>

      <div
        style={{
          width: '100%',
          height: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
        }}
      >
        {Array.from({ length: barCount }).map((_, i) => {
          const wave =
            0.35 +
            0.35 * Math.sin(frame * 0.28 + i * 0.52) +
            0.25 * Math.cos(frame * 0.19 - i * 0.83);
          const h = Math.max(16, Math.min(112, Math.round(wave * 108)));
          const active = i / barCount <= ((frame % 90) / 90) + 0.15;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: h,
                borderRadius: 999,
                backgroundColor: active ? tokens.accent : tokens.ink,
                opacity: active ? 1 : 0.28,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
