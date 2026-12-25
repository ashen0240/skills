import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './01-minimalistic-audio-manifest.json';
import {
  BentoSparklineCard,
  ChapterPillBar,
  CleanPromptEndCard,
  CurvedVectorCursor,
  EditorialCaptions,
  REEL_FONTS,
  REEL_STYLES,
  REEL_V2_LAYOUT,
  ReelAudioManifest,
  ReelFontLoader,
  ReelSfxEvent,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
  TactileTogglePill,
} from '../../shared';

const manifest = manifestData as unknown as ReelAudioManifest;

const CHAPTERS = [
  { num: '01', label: 'STACK' },
  { num: '02', label: 'FIT' },
  { num: '03', label: 'VERIFY' },
];

const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: 4, sfx: 'pop', volume: 0.24 },
  { frame: 112, sfx: 'click', volume: 0.36 },
  { frame: 120, sfx: 'pop', volume: 0.26 },
  { frame: 126, sfx: 'pop', volume: 0.22 },
  { frame: 132, sfx: 'pop', volume: 0.18 },
  { frame: 256, sfx: 'whoosh', volume: 0.26 },
  { frame: 310, sfx: 'tick', volume: 0.24 },
  { frame: 357, sfx: 'whoosh', volume: 0.22 },
  { frame: 399, sfx: 'pop', volume: 0.26 },
  { frame: 452, sfx: 'click', volume: 0.36 },
  { frame: 458, sfx: 'ding', volume: 0.22 },
  { frame: 506, sfx: 'whoosh', volume: 0.22 },
];

export const RF01MinimalisticReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dramatic dark spotlight beat on c3 (frames 256..309), matching DhSXCN0uq96 frame #12
  const isSpotlightBeat = frame >= 256 && frame < 310;
  const activeStyle = isSpotlightBeat ? 'minimalistic-dark-spotlight' : 'minimalistic';
  const tokens = REEL_STYLES[activeStyle];

  const showChapters = frame >= 310;
  const activeChapterIndex = frame < 357 ? 0 : frame < 506 ? 1 : 2;

  const toggleOnProgress =
    frame >= 112
      ? spring({
          frame: frame - 112,
          fps,
          config: { damping: 17, stiffness: 210, mass: 0.55 },
        })
      : 0;

  const anomalyZoom =
    frame >= 256 && frame < 310
      ? spring({
          frame: frame - 256,
          fps,
          config: { damping: 18, stiffness: 190, mass: 0.6 },
        })
      : 0;

  // Scene B extended to frames 310..356 (47 frames) so all 3 podium bars get a full >=24f readable hold
  const stepBarsEnter =
    frame >= 310 && frame < 357
      ? spring({
          frame: frame - 310,
          fps,
          config: { damping: 17, stiffness: 210, mass: 0.55 },
        })
      : 0;

  // Scene C (frames 357..505): Union Safe Box Stack -> Auto-Fit Snap at frame 452
  const stackProgress =
    frame >= 357
      ? spring({
          frame: frame - 357,
          fps,
          config: { damping: 19, stiffness: 180, mass: 0.6 },
        })
      : 0;
  const snapProgress =
    frame >= 452
      ? spring({
          frame: frame - 452,
          fps,
          config: { damping: 16, stiffness: 220, mass: 0.55 },
        })
      : 0;

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={activeStyle}>
        <ReelSoundtrack
          clips={manifest.clips}
          musicBed="lofi-groove-bed"
          bedVolume={0.11}
          sfxEvents={SFX_EVENTS}
        />

        {showChapters && (
          <ChapterPillBar steps={CHAPTERS} activeIndex={activeChapterIndex} styleId={activeStyle} />
        )}

        <EditorialCaptions
          clips={manifest.clips}
          styleId={activeStyle}
          hasChapterPill={showChapters}
          serifWords={['vanish', 'cleanly']}
          maxWordsPerPhrase={5}
        />

        {/* CENTER STAGE (y = 524..1508, x = 84..996) */}
        <div
          style={{
            position: 'absolute',
            top: REEL_V2_LAYOUT.stageTop,
            left: REEL_V2_LAYOUT.stageLeft,
            width: REEL_V2_LAYOUT.stageWidth,
            height: REEL_V2_LAYOUT.stageHeight,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* SCENE A (0..309): Monumental Toggle Pill + 2x3 Bento Sparkline Wall + Opaque Mute Spotlight */}
          {frame < 310 && (
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 24,
                position: 'relative',
              }}
            >
              <div style={{ opacity: isSpotlightBeat ? 0.24 : 1, width: '100%', display: 'flex', justifyContent: 'center' }}>
                <TactileTogglePill
                  label="HUD Mask Overlay"
                  subBadge={toggleOnProgress > 0.4 ? '3 APPS ON' : 'MASKS OFF'}
                  flipFrame={112}
                  styleId={activeStyle}
                  leadingIcon="layers"
                  width={880}
                />
              </div>

              <div
                style={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 20,
                  opacity: isSpotlightBeat ? 0.20 : 1,
                  filter: isSpotlightBeat ? 'blur(4px)' : 'none',
                }}
              >
                <BentoSparklineCard
                  icon="tiktok"
                  title="TIKTOK HUD"
                  metricValue={toggleOnProgress > 0.4 ? 41 : 12}
                  metricSuffix="%"
                  points={[0.18, 0.28, 0.34, 0.62, 0.78, 0.92]}
                  activeProgress={toggleOnProgress}
                  styleId={activeStyle}
                  enterFrame={0}
                />
                <BentoSparklineCard
                  icon="reels"
                  title="IG REELS"
                  metricValue={toggleOnProgress > 0.4 ? 35 : 10}
                  metricSuffix="%"
                  points={[0.15, 0.25, 0.42, 0.56, 0.71, 0.85]}
                  activeProgress={toggleOnProgress}
                  styleId={activeStyle}
                  enterFrame={2}
                />
                <BentoSparklineCard
                  icon="shorts"
                  title="YT SHORTS"
                  metricValue={toggleOnProgress > 0.4 ? 32 : 9}
                  metricSuffix="%"
                  points={[0.14, 0.3, 0.38, 0.52, 0.66, 0.8]}
                  activeProgress={toggleOnProgress}
                  styleId={activeStyle}
                  enterFrame={3}
                />
                <BentoSparklineCard
                  icon="crop"
                  title="TOP CHROME"
                  metricValue={250}
                  metricSuffix=" PX"
                  points={[0.24, 0.32, 0.48, 0.54, 0.7, 0.84]}
                  activeProgress={toggleOnProgress}
                  styleId={activeStyle}
                  enterFrame={4}
                />
                <BentoSparklineCard
                  icon="eye"
                  title="CTA CLICKS"
                  metricValue={0}
                  metricSuffix=" CLICKS"
                  points={[0.76, 0.62, 0.45, 0.22, 0.08, 0.04]}
                  activeProgress={toggleOnProgress}
                  isDarkAnomaly
                  styleId={activeStyle}
                  enterFrame={5}
                />
                <BentoSparklineCard
                  icon="sliders"
                  title="BOTTOM BAR"
                  metricValue={420}
                  metricSuffix=" PX"
                  points={[0.2, 0.4, 0.55, 0.68, 0.79, 0.94]}
                  activeProgress={toggleOnProgress}
                  styleId={activeStyle}
                  enterFrame={6}
                />
              </div>

              {/* Bottom summary bar anchoring the monumental grid */}
              <div
                style={{
                  width: '100%',
                  height: 68,
                  borderRadius: 20,
                  backgroundColor: toggleOnProgress > 0.4 ? '#EFF6FF' : '#F8FAFC',
                  border: `2px solid ${toggleOnProgress > 0.4 ? '#93C5FD' : '#E2E8F0'}`,
                  padding: '0 26px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: isSpotlightBeat ? 0.16 : 1,
                }}
              >
                <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 700, color: '#64748B' }}>
                  SURVIVING UNION SAFE WINDOW
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 22,
                    fontWeight: 800,
                    color: toggleOnProgress > 0.4 ? '#2563EB' : '#0F172A',
                  }}
                >
                  {toggleOnProgress > 0.4 ? '720 × 940 PX (58.7%)' : '1080 × 1920 RAW'}
                </span>
              </div>

              {/* Spotlight Hero Card Zoom on c3 (frames 256..309) — Soft radial glow + 100% opaque Mute badge */}
              {isSpotlightBeat && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      width: 780,
                      height: 780,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle, rgba(59, 130, 246, 0.22) 0%, rgba(59, 130, 246, 0.05) 48%, transparent 72%)',
                      pointerEvents: 'none',
                    }}
                  />

                  <div
                    style={{
                      width: 700,
                      borderRadius: 30,
                      backgroundColor: '#131722',
                      border: '2.5px solid #3B82F6',
                      padding: '34px 38px',
                      boxShadow: '0 28px 64px rgba(0, 0, 0, 0.65)',
                      transform: `scale(${0.86 + 0.14 * anomalyZoom})`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 24,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 16,
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: '#F87171',
                        }}
                      >
                        COLLISION DETECTED · BOTTOM RIGHT
                      </span>
                      <ReelVectorIcon kind="alert" size={28} color="#F87171" />
                    </div>

                    {/* Visual collision diagram: Promo badge cleanly occluded by 100% OPAQUE red Mute circle */}
                    <div
                      style={{
                        height: 224,
                        borderRadius: 22,
                        backgroundColor: '#0B0D13',
                        border: '2px solid #262E42',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: 56,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          padding: '20px 36px',
                          borderRadius: 16,
                          backgroundColor: '#FFFFFF',
                          border: '3px solid #2563EB',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 36,
                          fontWeight: 850,
                          color: '#0F172A',
                          letterSpacing: '0.02em',
                        }}
                      >
                        CODE: AUTUMN20
                      </div>

                      {/* 100% Opaque Solid Red Mute Button with Crossed-Speaker Glyph (zero text-on-text bleed!) */}
                      <div
                        style={{
                          position: 'absolute',
                          right: 112,
                          width: 146,
                          height: 146,
                          borderRadius: '50%',
                          backgroundColor: '#DC2626',
                          border: '4px solid #FFFFFF',
                          boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          transform: `translateX(${(1 - anomalyZoom) * 84}px)`,
                        }}
                      >
                        <ReelVectorIcon kind="mute" size={44} color="#FFFFFF" strokeWidth={2.5} />
                        <span
                          style={{
                            fontFamily: REEL_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            color: '#FFFFFF',
                          }}
                        >
                          MUTE
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: 26, fontWeight: 600, color: '#94A3B8' }}>
                        Visible Promo Code Characters
                      </span>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 48,
                          fontWeight: 850,
                          color: '#F87171',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        4 / 8
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SCENE B (310..356): 3 Flush Podium Columns with Middle Diagrams + Hero Summit Wheel (DhSXCN0uq96 #04) */}
          {frame >= 310 && frame < 357 && (
            <div
              style={{
                width: '100%',
                height: 760,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 16,
                paddingBottom: 20,
                position: 'relative',
              }}
            >
              {[
                {
                  num: '01',
                  label: 'STACK MASKS',
                  h: 350,
                  bg: '#1D4ED8',
                  fg: '#FFFFFF',
                  icon: 'layers' as const,
                  delay: 0,
                  diagram: 'stack',
                },
                {
                  num: '02',
                  label: 'AUTO-FIT',
                  h: 470,
                  bg: '#2563EB',
                  fg: '#FFFFFF',
                  icon: 'crop' as const,
                  delay: 4,
                  diagram: 'fit',
                },
                {
                  num: '03',
                  label: 'VERIFY 9:16',
                  h: 600,
                  bg: '#DBEAFE',
                  fg: '#0F172A',
                  icon: 'shield' as const,
                  delay: 8,
                  diagram: 'verify',
                },
              ].map((col) => {
                const grow = spring({
                  frame: Math.max(0, frame - 310 - col.delay),
                  fps,
                  config: { damping: 18, stiffness: 225, mass: 0.52 },
                });
                const currentH = Math.round(240 + (col.h - 240) * grow);
                return (
                  <div
                    key={col.num}
                    style={{
                      width: 282,
                      height: currentH,
                      borderRadius: '28px 28px 14px 14px',
                      backgroundColor: col.bg,
                      border: '2.5px solid #1D4ED8',
                      padding: '24px 22px',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      opacity: 0.9 + 0.1 * stepBarsEnter,
                      transform: `translateY(${(1 - grow) * 32}px)`,
                    }}
                  >
                    {/* Top Icon Badge */}
                    <div
                      style={{
                        width: 66,
                        height: 66,
                        borderRadius: 20,
                        backgroundColor: col.fg === '#FFFFFF' ? 'rgba(255,255,255,0.20)' : '#FFFFFF',
                        border: col.fg === '#FFFFFF' ? 'none' : '2px solid #93C5FD',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ReelVectorIcon
                        kind={col.icon}
                        size={34}
                        color={col.fg === '#FFFFFF' ? '#FFFFFF' : '#2563EB'}
                      />
                    </div>

                    {/* Middle Architectural Mini-Diagram (eliminates empty skyscraper hollow space!) */}
                    {currentH >= 320 && (
                      <div
                        style={{
                          width: '100%',
                          flex: 1,
                          margin: '16px 0',
                          borderRadius: 18,
                          backgroundColor:
                            col.fg === '#FFFFFF' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.78)',
                          border: `2px dashed ${
                            col.fg === '#FFFFFF' ? 'rgba(255,255,255,0.35)' : '#60A5FA'
                          }`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          padding: 12,
                        }}
                      >
                        {col.diagram === 'stack' && (
                          <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 18, fontWeight: 800, color: '#FFFFFF' }}>
                            3 APP OVERLAYS
                          </div>
                        )}
                        {col.diagram === 'fit' && (
                          <>
                            <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 24, fontWeight: 850, color: '#FFFFFF' }}>
                              0.82× SCALE
                            </div>
                            <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 700, color: '#DBEAFE' }}>
                              BLUR PAD LOCKED
                            </div>
                          </>
                        )}
                        {col.diagram === 'verify' && (
                          <>
                            <div
                              style={{
                                width: 112,
                                height: 154,
                                borderRadius: 16,
                                backgroundColor: '#FFFFFF',
                                border: '3px solid #2563EB',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                              }}
                            >
                              <ReelVectorIcon kind="check" size={38} color="#16A34A" strokeWidth={2.8} />
                              <span
                                style={{
                                  fontFamily: REEL_FONTS.mono,
                                  fontSize: 16,
                                  fontWeight: 850,
                                  color: '#0F172A',
                                }}
                              >
                                720×940
                              </span>
                            </div>
                            <span
                              style={{
                                fontFamily: REEL_FONTS.mono,
                                fontSize: 16,
                                fontWeight: 800,
                                color: '#1D4ED8',
                              }}
                            >
                              0 PX CLIPPED
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    {/* Bottom Label */}
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 17,
                          fontWeight: 700,
                          opacity: 0.82,
                          color: col.fg,
                        }}
                      >
                        STEP {col.num}
                      </div>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 26,
                          fontWeight: 820,
                          letterSpacing: '-0.02em',
                          color: col.fg,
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
          )}

          {/* SCENE C (357..505): Interactive Union Safe Box with Foreground HUD Masks + Auto-Fit Snap */}
          {frame >= 357 && frame < 506 && (
            <div
              style={{
                width: '100%',
                paddingRight: 44, // Keeps right column <= x=952px, clear of IG's right icon rail!
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
                position: 'relative',
              }}
            >
              {/* Left: Clean Architectural 9:16 Phone Stage */}
              <div
                style={{
                  width: 454,
                  height: 816,
                  borderRadius: 42,
                  backgroundColor: '#F8FAFC',
                  border: '3px solid #0F172A',
                  boxShadow: tokens.cardShadow,
                  position: 'relative',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {/* Creative Card (zIndex: 2 — sits UNDER the HUD danger masks until snapped inward at frame 452!) */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 2,
                    top: interpolate(snapProgress, [0, 1], [150, 134]),
                    left: interpolate(snapProgress, [0, 1], [44, 32]),
                    width: interpolate(snapProgress, [0, 1], [398, 324]),
                    height: interpolate(snapProgress, [0, 1], [546, 464]),
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    border: `2.5px solid ${snapProgress > 0.4 ? '#16A34A' : '#0F172A'}`,
                    boxShadow: '0 12px 26px rgba(15,23,42,0.10)',
                    padding: 20,
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#64748B',
                      }}
                    >
                      ATELIER CAMPAIGN · 9:16
                    </div>
                    <div
                      style={{
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 27,
                        fontWeight: 800,
                        color: '#0F172A',
                        lineHeight: 1.15,
                        marginTop: 8,
                      }}
                    >
                      Autumn Ceramic Drop
                    </div>
                  </div>

                  <div
                    style={{
                      height: 184,
                      borderRadius: 14,
                      backgroundColor: snapProgress > 0.5 ? '#F0FDF4' : '#EFF6FF',
                      border: `2px solid ${snapProgress > 0.5 ? '#86EFAC' : '#BFDBFE'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ReelVectorIcon
                      kind={snapProgress > 0.5 ? 'shield' : 'crop'}
                      size={62}
                      color={snapProgress > 0.5 ? '#16A34A' : '#2563EB'}
                    />
                  </div>

                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      backgroundColor: snapProgress > 0.5 ? '#DCFCE7' : '#FEE2E2',
                      border: `2px solid ${snapProgress > 0.5 ? '#16A34A' : '#DC2626'}`,
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 17,
                      fontWeight: 800,
                      color: snapProgress > 0.5 ? '#15803D' : '#B91C1C',
                      textAlign: 'center',
                    }}
                  >
                    {snapProgress > 0.5 ? '✓ CODE: AUTUMN20' : '✕ CODE: AUTUMN20'}
                  </div>
                </div>

                {/* Union Safe Box Outline (720 x 940) at zIndex: 5 */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 5,
                    top: 120,
                    left: 20,
                    width: 348,
                    height: 492,
                    borderRadius: 20,
                    border: `3px solid ${snapProgress > 0.4 ? '#16A34A' : '#2563EB'}`,
                    pointerEvents: 'none',
                  }}
                />

                {/* Top 250px Union Mask (zIndex: 8 — rendered ON TOP of creative card) */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 8,
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 112 * stackProgress,
                    overflow: 'hidden',
                    backgroundColor: 'rgba(219, 234, 254, 0.88)',
                    borderBottom: '2.5px dashed #2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#1E40AF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  TOP HUD · 250 PX
                </div>

                {/* Right 140px Stepped Icon Rail Mask (zIndex: 8 — ON TOP so RAIL · 140 PX is 100% legible and never crushed!) */}
                {(() => {
                  const railW = 76 * Math.min(1, Math.max(0, (frame - 362) / 14));
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        zIndex: 8,
                        top: 236,
                        right: 0,
                        width: railW,
                        height: 368,
                        overflow: 'hidden',
                        backgroundColor: 'rgba(255, 237, 213, 0.92)',
                        borderLeft: '2.5px dashed #EA580C',
                        borderTop: '2px dashed #EA580C',
                        borderBottom: '2px dashed #EA580C',
                        borderRadius: '14px 0 0 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {railW >= 58 && (
                        <span
                          style={{
                            writingMode: 'vertical-rl',
                            fontFamily: REEL_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 800,
                            letterSpacing: '0.06em',
                            color: '#C2410C',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          RAIL · 140 PX
                        </span>
                      )}
                    </div>
                  );
                })()}

                {/* Bottom 420px Caption & Audio Mask (zIndex: 8 — ON TOP) */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 8,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 194 * stackProgress,
                    overflow: 'hidden',
                    backgroundColor: 'rgba(219, 234, 254, 0.90)',
                    borderTop: '2.5px dashed #2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#1E40AF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  CAPTION & AUDIO · 420 PX
                </div>
              </div>

              {/* Right: Precision Inspector Control Column */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    borderRadius: 24,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #CBD5E1',
                    padding: '22px 20px',
                    boxShadow: tokens.cardShadow,
                  }}
                >
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#64748B',
                    }}
                  >
                    UNION SAFE WINDOW
                  </div>
                  <div
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 42,
                      fontWeight: 850,
                      color: '#0F172A',
                      letterSpacing: '-0.03em',
                      marginTop: 6,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    720 × 940
                  </div>
                  <div
                    style={{
                      marginTop: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    {['TikTok 9:16', 'IG Reels', 'YT Shorts'].map((appName) => (
                      <div
                        key={appName}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: 12,
                          backgroundColor: snapProgress > 0.5 ? '#F0FDF4' : '#EFF6FF',
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 20,
                          fontWeight: 680,
                          color: '#0F172A',
                        }}
                      >
                        <span>{appName}</span>
                        <span
                          style={{
                            fontFamily: REEL_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 800,
                            color: snapProgress > 0.5 ? '#16A34A' : '#2563EB',
                          }}
                        >
                          {snapProgress > 0.5 ? '0 PX CLIP' : 'MASKED'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Clickable Auto-Fit Safe Button */}
                <div
                  style={{
                    height: 82,
                    borderRadius: 22,
                    backgroundColor: snapProgress > 0.3 ? '#16A34A' : '#2563EB',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 24,
                    fontWeight: 780,
                    letterSpacing: '-0.02em',
                    boxShadow: '0 14px 28px rgba(37, 99, 235, 0.22)',
                    transform: `scale(${
                      frame >= 450 && frame <= 458
                        ? interpolate(frame, [450, 453, 458], [1, 0.94, 1])
                        : 1
                    })`,
                  }}
                >
                  <ReelVectorIcon
                    kind={snapProgress > 0.4 ? 'check' : 'crop'}
                    size={24}
                    color="#FFFFFF"
                  />
                  <span>{snapProgress > 0.4 ? 'Fitted Inside Safe Box' : 'Auto-Fit Safe Box'}</span>
                </div>
              </div>

              <CurvedVectorCursor
                fromX={805}
                fromY={750}
                toX={680}
                toY={632}
                moveStartFrame={432}
                moveDurationFrames={18}
                clickFrame={452}
                accentColor="#2563EB"
                hideAfterFrame={500}
              />
            </div>
          )}

          {/* SCENE D (506..602): Clean Architectural URL Prompt Card */}
          {frame >= 506 && (
            <CleanPromptEndCard
              domain="safezonecrop.com"
              tagline="Preview TikTok, Reels & Shorts HUD masks on your 9:16 frame before export."
              chips={[
                { icon: 'tiktok', label: 'TikTok 9:16' },
                { icon: 'reels', label: 'IG Reels' },
                { icon: 'shorts', label: 'YT Shorts' },
              ]}
              styleId="minimalistic"
              enterFrame={506}
            />
          )}
        </div>

        <AbsoluteFill style={{ pointerEvents: 'none' }} />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
