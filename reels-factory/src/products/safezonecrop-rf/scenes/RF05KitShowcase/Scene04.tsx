import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelVectorIcon,
  SceneFrame,
  TactileTogglePill,
} from '../../../../shared';

const RATIO_LOCKS = [
  { ratio: '9:16', label: 'REELS', lockFrame: 18 },
  { ratio: '3:4', label: 'GRID', lockFrame: 38 },
  { ratio: '1:1', label: 'SAFE', lockFrame: 56 },
] as const;

const CORNER_HANDLES = [
  { top: -5, left: -5 },
  { top: -5, right: -5 },
  { bottom: -5, left: -5 },
  { bottom: -5, right: -5 },
] as const;

// Exact deterministic vertical coordinates inside the 868x714 architectural diagram:
// Band 1 (TactileTogglePill): y = 0..82 (pill bottom border at x=24 sits at y=78.3)
// Gap 1: 22px -> Band 2 starts at y = 104, height = 492 (3 * 152 + 2 * 18)
// Stage centers: y = 180, 350, 520
// Gap 2: 22px -> Band 3 (Verification Bar) starts at y = 618, height = 96 (center y = 666)
const SPINE_X = 24;
const HEADER_ANCHOR_Y = 78.5;
const STAGE_Y_CENTERS = [180, 350, 520] as const;
const STAGE_LEFT_INDENTS = [58, 88, 118] as const;
const STAGE_WIDTHS = [516, 486, 456] as const;
const FUNNEL_RIGHT_X = 574;
const SCHEMATIC_LEFT_X = 592;
const VERIFY_LEFT_X = 58;
const VERIFY_CENTER_Y = 666;

export const Scene04: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES.minimalistic;

  const isToggleOn = localFrame >= 50;
  const lock916 = localFrame >= 18;
  const lock34 = localFrame >= 38;
  const lock11 = localFrame >= 56;
  const lockedCount = (lock916 ? 1 : 0) + (lock34 ? 1 : 0) + (lock11 ? 1 : 0);

  const lock11Pop = lock11
    ? spring({
        frame: localFrame - 56,
        fps,
        config: { damping: 15, stiffness: 230, mass: 0.52 },
      })
    : 0;

  // Monotonic metrics aligned to VO ("hold rates" -> 74% at 102, "jump fast" -> 3.2x at 122)
  const holdPct = Math.round(
    interpolate(localFrame, [50, 102], [41, 74], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const clickMult = interpolate(localFrame, [92, 122], [1.0, 3.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stage1BarPct = interpolate(localFrame, [0, 18], [72, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stage2BarPct = interpolate(localFrame, [50, 102], [41, 74], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stage3BarPct = interpolate(localFrame, [92, 122], [31.25, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const verifyPct = interpolate(localFrame, [0, 50, 102, 138], [8, 44, 76, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const verifyComplete = localFrame >= 138;

  // Staggered spring entrances for the 3 funnel stages; branch stems track cardOffsetX pixel-flush
  const stagePops = [0, 1, 2].map((idx) =>
    spring({
      frame: Math.max(0, localFrame - 2 - idx * 5),
      fps,
      config: { damping: 18, stiffness: 210, mass: 0.56 },
    }),
  );

  // Subtle deterministic signal pulse traveling down the connected conduit
  const pulseY = interpolate(localFrame % 48, [0, 47], [HEADER_ANCHOR_Y, VERIFY_CENTER_Y], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stages = [
    {
      icon: 'eye' as const,
      stageCode: 'STAGE 01 \u00b7 REACH',
      label: 'Impressions',
      subtext: 'Full 9:16 vertical feed reach',
      metric: '100%',
      deltaLabel: '100% FEED',
      barPct: stage1BarPct,
      baselinePct: null as number | null,
      active: true,
      emphasized: localFrame < 50,
    },
    {
      icon: 'shield' as const,
      stageCode: 'STAGE 02 \u00b7 HOLD',
      label: 'Safe-Zone Hold',
      subtext: '9:16, 3:4 & 1:1 titles clear',
      metric: `${holdPct}%`,
      deltaLabel: holdPct > 41 ? `41% \u2192 ${holdPct}%` : 'BASELINE \u00b7 41%',
      barPct: stage2BarPct,
      baselinePct: 41,
      active: localFrame >= 50,
      emphasized: localFrame >= 50,
    },
    {
      icon: 'bolt' as const,
      stageCode: 'STAGE 03 \u00b7 CTR',
      label: 'Profile Clicks',
      subtext: 'Uncropped headline + proof',
      metric: `${clickMult.toFixed(1)}x`,
      deltaLabel: clickMult > 1.04 ? `1.0x \u2192 ${clickMult.toFixed(1)}x` : 'BASELINE \u00b7 1.0x',
      barPct: stage3BarPct,
      baselinePct: 31.25,
      active: localFrame >= 92,
      emphasized: localFrame >= 95,
    },
  ];

  return (
    <SceneFrame align="stretch" paddingRight={44}>
      {/* 868x714 architectural diagram (global x = 84..952, strictly left of x = 955px IG rail) */}
      <div
        style={{
          width: 868,
          height: 714,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          boxSizing: 'border-box',
        }}
      >
        {/* Connected Royal-Blue Conduit + Horizontal Branch Stems + Circular Junction Nodes */}
        <svg
          width={868}
          height={714}
          viewBox="0 0 868 714"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 4,
          }}
        >
          {/* Main vertical blue conduit from TactileTogglePill bottom border down to Verification Bar */}
          <line
            x1={SPINE_X}
            y1={HEADER_ANCHOR_Y}
            x2={SPINE_X}
            y2={VERIFY_CENTER_Y}
            stroke={tokens.accent}
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Top junction node flush on '3-Zone Safe Lock' header bottom stroke */}
          <circle
            cx={SPINE_X}
            cy={HEADER_ANCHOR_Y}
            r={6}
            fill="#FFFFFF"
            stroke={tokens.accent}
            strokeWidth={3}
          />

          {/* Horizontal branch stems & junction nodes into each progressively tapered funnel stage */}
          {STAGE_Y_CENTERS.map((cy, idx) => {
            const pop = stagePops[idx] ?? 1;
            const cardEdgeX = STAGE_LEFT_INDENTS[idx]! + (1 - pop) * 14;
            const isStageActive = stages[idx]!.active;

            return (
              <g key={cy}>
                <line
                  x1={SPINE_X}
                  y1={cy}
                  x2={cardEdgeX}
                  y2={cy}
                  stroke={tokens.accent}
                  strokeWidth={2.6}
                />
                <circle
                  cx={SPINE_X}
                  cy={cy}
                  r={7.5}
                  fill={isStageActive ? tokens.accent : '#FFFFFF'}
                  stroke={tokens.accent}
                  strokeWidth={2.8}
                />
                <circle
                  cx={SPINE_X}
                  cy={cy}
                  r={3}
                  fill={isStageActive ? '#FFFFFF' : tokens.accent}
                />
                <circle cx={cardEdgeX} cy={cy} r={5} fill={tokens.accent} />
              </g>
            );
          })}

          {/* Horizontal cross-bridge linking Safe-Zone Hold (Stage 2) to the 3-Zone CAD Safe-Frame Lock Card */}
          <line
            x1={FUNNEL_RIGHT_X}
            y1={STAGE_Y_CENTERS[1]}
            x2={SCHEMATIC_LEFT_X}
            y2={STAGE_Y_CENTERS[1]}
            stroke={lock34 ? tokens.accent : '#94A3B8'}
            strokeWidth={2.6}
            strokeDasharray={lock11 ? undefined : '4 4'}
          />
          <circle
            cx={FUNNEL_RIGHT_X}
            cy={STAGE_Y_CENTERS[1]}
            r={4.5}
            fill={lock34 ? tokens.accent : '#94A3B8'}
          />
          <circle
            cx={SCHEMATIC_LEFT_X}
            cy={STAGE_Y_CENTERS[1]}
            r={4.5}
            fill={lock34 ? tokens.accent : '#94A3B8'}
          />

          {/* Bottom elbow branch stem & junction nodes connecting into the Verification Bar */}
          <line
            x1={SPINE_X}
            y1={VERIFY_CENTER_Y}
            x2={VERIFY_LEFT_X}
            y2={VERIFY_CENTER_Y}
            stroke={tokens.accent}
            strokeWidth={2.6}
          />
          <circle
            cx={SPINE_X}
            cy={VERIFY_CENTER_Y}
            r={7}
            fill={verifyComplete ? tokens.accent : '#FFFFFF'}
            stroke={tokens.accent}
            strokeWidth={2.8}
          />
          <circle
            cx={SPINE_X}
            cy={VERIFY_CENTER_Y}
            r={2.8}
            fill={verifyComplete ? '#FFFFFF' : tokens.accent}
          />
          <circle cx={VERIFY_LEFT_X} cy={VERIFY_CENTER_Y} r={5} fill={tokens.accent} />

          {/* Traveling signal dot along the blue spine */}
          <circle cx={SPINE_X} cy={pulseY} r={4.2} fill={tokens.accent} />
        </svg>

        {/* 1) Top Header Switch (y = 0..82) */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <TactileTogglePill
            label="3-Zone Safe Lock"
            subBadge={isToggleOn ? '9:16 \u00b7 3:4 \u00b7 1:1 ON' : 'UNLOCKED'}
            flipFrame={50}
            styleId="minimalistic"
            leadingIcon="shield"
            width={868}
          />
        </div>

        {/* 2) Asymmetric 2-Column Stage Body (y = 104..596, height = 492px):
            Left: Connected Stepped-Width Funnel with Inline Animated Fill-Bars
            Right: Nested 9:16 / 3:4 / 1:1 CAD Safe-Frame Lock Diagram (matching Cover.png) */}
        <div
          style={{
            width: 868,
            height: 492,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {/* Left Column (width 574px): 3 Stepped Progressive-Width Funnel Cards */}
          <div
            style={{
              width: FUNNEL_RIGHT_X,
              height: 492,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {stages.map((st, idx) => {
              const pop = stagePops[idx] ?? 1;
              const indentPx = STAGE_LEFT_INDENTS[idx]!;
              const cardWidth = STAGE_WIDTHS[idx]!;
              const offsetX = (1 - pop) * 14;

              return (
                <div
                  key={st.label}
                  style={{
                    marginLeft: indentPx,
                    width: cardWidth,
                    height: 152,
                    borderRadius: 22,
                    backgroundColor: st.emphasized ? '#EFF6FF' : tokens.surfaceBg,
                    border: `2.5px solid ${st.emphasized ? tokens.accent : tokens.surfaceBorder}`,
                    boxShadow: tokens.cardShadow,
                    padding: '15px 20px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transform: `translateX(${offsetX}px)`,
                    opacity: 0.88 + 0.12 * pop,
                  }}
                >
                  {/* Row A: Icon + Title/Subtext + Tabular Funnel Metric */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13, minWidth: 0 }}>
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 14,
                          backgroundColor: st.emphasized ? tokens.accent : tokens.pillInactiveBg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <ReelVectorIcon
                          kind={st.icon}
                          size={24}
                          color={st.emphasized ? '#FFFFFF' : tokens.accent}
                        />
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: REEL_FONTS.sans,
                            fontSize: 25,
                            fontWeight: 800,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.08,
                            color: tokens.ink,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {st.label}
                        </div>
                        <div
                          style={{
                            fontFamily: REEL_FONTS.sans,
                            fontSize: 15.5,
                            fontWeight: 560,
                            lineHeight: 1.2,
                            color: tokens.mutedInk,
                            marginTop: 4,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {st.subtext}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 34,
                        fontWeight: 850,
                        letterSpacing: '-0.03em',
                        lineHeight: 1,
                        color: st.emphasized ? tokens.accent : tokens.ink,
                        fontVariantNumeric: 'tabular-nums',
                        flexShrink: 0,
                      }}
                    >
                      {st.metric}
                    </div>
                  </div>

                  {/* Row B: Visual Horizontal Funnel Fill-Bar with Pre-Lock Baseline Marker */}
                  <div
                    style={{
                      width: '100%',
                      height: 18,
                      borderRadius: 999,
                      backgroundColor: st.emphasized ? '#DBEAFE' : '#EEF2F6',
                      border: `1.5px solid ${st.emphasized ? '#93C5FD' : '#CBD5E1'}`,
                      position: 'relative',
                      overflow: 'hidden',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div
                      style={{
                        width: `${st.barPct.toFixed(1)}%`,
                        height: '100%',
                        borderRadius: 999,
                        backgroundColor: st.active ? tokens.accent : '#94A3B8',
                      }}
                    />
                    {st.baselinePct !== null && (
                      <div
                        style={{
                          position: 'absolute',
                          left: `${st.baselinePct}%`,
                          top: 0,
                          bottom: 0,
                          width: 2.5,
                          backgroundColor: '#0F172A',
                          opacity: 0.45,
                        }}
                      />
                    )}
                  </div>

                  {/* Row C: Crisp Mono Stage Tag & Progression Readout */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 15.5,
                        fontWeight: 750,
                        letterSpacing: '0.04em',
                        color: tokens.mutedInk,
                      }}
                    >
                      {st.stageCode}
                    </span>
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: '0.02em',
                        color: st.emphasized ? '#1E40AF' : tokens.mutedInk,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {st.deltaLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column (width 276px, localX = 592..868): Nested 9:16 / 3:4 / 1:1 Safe-Frame Lock Diagram */}
          <div
            style={{
              width: 276,
              height: 492,
              position: 'relative',
              borderRadius: 24,
              backgroundColor: lock11 ? '#EFF6FF' : tokens.surfaceBg,
              border: `2.5px solid ${lock11 ? tokens.accent : tokens.surfaceBorder}`,
              boxShadow: tokens.cardShadow,
              padding: 18,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* 4 CAD Selection Handle Squares on Outer Frame once all 3 zones lock (matching Cover.png) */}
            {lock11 &&
              CORNER_HANDLES.map((pos, idx) => (
                <span
                  key={idx}
                  style={{
                    position: 'absolute',
                    width: 10,
                    height: 10,
                    backgroundColor: tokens.accent,
                    transform: `scale(${0.6 + 0.4 * lock11Pop})`,
                    ...pos,
                  }}
                />
              ))}

            {/* Top Schematic Status Pill Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  backgroundColor: isToggleOn ? tokens.accent : tokens.pillInactiveBg,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ReelVectorIcon
                  kind={isToggleOn ? 'check' : 'crop'}
                  size={15}
                  color={isToggleOn ? '#FFFFFF' : tokens.accent}
                  strokeWidth={2.6}
                />
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    color: isToggleOn ? '#FFFFFF' : tokens.ink,
                  }}
                >
                  {isToggleOn ? 'SAFE LOCK ON' : 'LOCKING...'}
                </span>
              </div>

              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 850,
                  color: tokens.accent,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {lockedCount}/3 ON
              </span>
            </div>

            {/* Concentric 9:16 -> 3:4 -> 1:1 Aspect-Ratio Safe-Frame Schematic (240x324) */}
            <div
              style={{
                width: 240,
                height: 324,
                position: 'relative',
                borderRadius: 18,
                backgroundColor: '#F8FAFC',
                border: `2px solid ${lock916 ? tokens.accent : '#CBD5E1'}`,
                boxSizing: 'border-box',
              }}
            >
              {/* Outer 9:16 Reels Label */}
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  left: 12,
                  right: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    color: lock916 ? '#1E40AF' : '#64748B',
                  }}
                >
                  9:16 REELS
                </span>
                <ReelVectorIcon
                  kind="check"
                  size={16}
                  color={lock916 ? tokens.accent : '#CBD5E1'}
                  strokeWidth={2.6}
                />
              </div>

              {/* Middle 3:4 Profile Grid Frame */}
              <div
                style={{
                  position: 'absolute',
                  top: 38,
                  left: 15,
                  width: 206,
                  height: 248,
                  borderRadius: 14,
                  backgroundColor: lock34 ? '#EFF6FF' : '#FFFFFF',
                  border: lock34 ? `2px solid ${tokens.accent}` : '2px dashed #94A3B8',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 12,
                    right: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      color: lock34 ? '#1E40AF' : '#64748B',
                    }}
                  >
                    3:4 GRID
                  </span>
                  <ReelVectorIcon
                    kind="check"
                    size={16}
                    color={lock34 ? tokens.accent : '#CBD5E1'}
                    strokeWidth={2.6}
                  />
                </div>

                {/* Inner 1:1 Square Core Safe Box with 4 Royal-Blue CAD Handle Squares */}
                <div
                  style={{
                    position: 'absolute',
                    top: 42,
                    left: 15,
                    width: 172,
                    height: 162,
                    borderRadius: 12,
                    backgroundColor: lock11 ? '#DBEAFE' : '#F8FAFC',
                    border: `2.5px solid ${lock11 ? tokens.accent : '#94A3B8'}`,
                    padding: '12px 12px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transform: `scale(${lock11 ? 0.95 + 0.05 * lock11Pop : 1})`,
                  }}
                >
                  {CORNER_HANDLES.map((pos, idx) => (
                    <span
                      key={idx}
                      style={{
                        position: 'absolute',
                        width: 9,
                        height: 9,
                        backgroundColor: lock11 ? tokens.accent : '#94A3B8',
                        ...pos,
                      }}
                    />
                  ))}

                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 14,
                        fontWeight: 800,
                        letterSpacing: '0.04em',
                        color: lock11 ? '#1E40AF' : '#64748B',
                      }}
                    >
                      1:1 SAFE
                    </span>
                    <ReelVectorIcon
                      kind="lock"
                      size={15}
                      color={lock11 ? tokens.accent : '#94A3B8'}
                      strokeWidth={2.4}
                    />
                  </div>

                  <div
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 25,
                      fontWeight: 900,
                      letterSpacing: '-0.03em',
                      lineHeight: 1.05,
                      color: tokens.ink,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    0 PX CLIP
                  </div>

                  <div
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: '#FFFFFF',
                      border: `1.5px solid ${lock11 ? tokens.accent : '#CBD5E1'}`,
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      color: lock11 ? tokens.accent : '#64748B',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    14 / 14 CLEAR
                  </div>
                </div>
              </div>

              {/* Bottom 9:16 HUD Margin Tag */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 0,
                  right: 0,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 750,
                  letterSpacing: '0.06em',
                  color: lock916 ? tokens.accent : '#94A3B8',
                }}
              >
                HUD SAFE MARGIN
              </div>
            </div>

            {/* Bottom 3-Ratio Sequential Lock Badges */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
              }}
            >
              {RATIO_LOCKS.map((item) => {
                const locked = localFrame >= item.lockFrame;
                return (
                  <div
                    key={item.ratio}
                    style={{
                      height: 50,
                      borderRadius: 12,
                      backgroundColor: locked ? '#FFFFFF' : tokens.pillInactiveBg,
                      border: `2px solid ${locked ? tokens.accent : '#CBD5E1'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                      boxSizing: 'border-box',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 850,
                        lineHeight: 1.05,
                        color: locked ? tokens.ink : tokens.mutedInk,
                      }}
                    >
                      {item.ratio}
                    </span>
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 11.5,
                        fontWeight: 800,
                        letterSpacing: '0.05em',
                        color: locked ? tokens.accent : '#94A3B8',
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3) Enlarged Phone-Readable Bottom Verification Bar (y = 618..714, height = 96px, 23-24px Geist Mono) */}
        <div
          style={{
            marginLeft: VERIFY_LEFT_X,
            width: 868 - VERIFY_LEFT_X,
            height: 96,
            borderRadius: 20,
            backgroundColor: tokens.surfaceBg,
            border: `2.5px solid ${verifyComplete ? tokens.accent : tokens.surfaceBorder}`,
            boxShadow: tokens.cardShadow,
            padding: '16px 26px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 23,
                fontWeight: 800,
                letterSpacing: '0.03em',
                lineHeight: 1.1,
                color: tokens.ink,
                whiteSpace: 'nowrap',
              }}
            >
              3-ZONE HOLD VERIFICATION
            </span>
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 24,
                fontWeight: 850,
                letterSpacing: '0.02em',
                lineHeight: 1.1,
                color: tokens.accent,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {verifyComplete ? 'VERIFIED \u00b7 100%' : `SYNCING \u00b7 ${Math.round(verifyPct)}%`}
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: 14,
              borderRadius: 999,
              backgroundColor: tokens.pillInactiveBg,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${verifyPct.toFixed(1)}%`,
                height: '100%',
                borderRadius: 999,
                backgroundColor: tokens.accent,
              }}
            />
          </div>
        </div>
      </div>

      {/* Curved pointer cursor arcing smoothly onto the '3-Zone Safe Lock' toggle switch at localFrame 50 */}
      <CurvedVectorCursor
        fromX={690}
        fromY={440}
        toX={800}
        toY={176}
        moveStartFrame={30}
        moveDurationFrames={18}
        clickFrame={50}
        accentColor="#2563EB"
        hideAfterFrame={82}
      />
    </SceneFrame>
  );
};
