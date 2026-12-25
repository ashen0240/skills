import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './02-blueprint-audio-manifest.json';
import {
  CleanPromptEndCard,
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
} from '../../shared';

const manifest = manifestData as unknown as ReelAudioManifest;

const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: 4, sfx: 'tick', volume: 0.24 },
  { frame: 26, sfx: 'pop', volume: 0.24 },
  { frame: 176, sfx: 'whoosh', volume: 0.22 },
  { frame: 187, sfx: 'click', volume: 0.30 },
  { frame: 224, sfx: 'click', volume: 0.32 },
  { frame: 296, sfx: 'click', volume: 0.32 },
  { frame: 399, sfx: 'whoosh', volume: 0.25 },
  { frame: 424, sfx: 'ding', volume: 0.24 },
  { frame: 527, sfx: 'shutter', volume: 0.32 },
  { frame: 610, sfx: 'whoosh', volume: 0.22 },
];

/**
 * Style 2 (`blueprint` -> `blueprint-light-sheet`) Round-3 Multi-Camera CAD Choreography:
 * - Beat 1 (0..175): Monumental centered 1080x1920 Blueprint Hero Wireframe + sweeping scanline + left-aligned 0 -> 670 PX counter (made-twice-navy #1)
 * - Beat 2 (176..398): 2-Column Obstruction Dissection with exact word-synced monotonic counters (250 PX@187 -> 670 PX@224 -> 670H+140W@296 + macro push!)
 * - Beat 3 (399..526): Twin-Phone Blueprint Equivalence (`RAW 1080×1920 ≈ SAFE 720×940`, made-twice-navy #5..#6)
 * - Beat 4 (527..609): Architectural Light Spec-Sheet Flip (`REV B`) with 4-handle Figma marquee + 3-platform strip + monumental 720×940 footer
 * - Beat 5 (610..727): Light Blueprint Architectural URL Card
 */
export const RF02BlueprintReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLightSheet = frame >= 527;
  const activeStyle = isLightSheet ? 'blueprint-light-sheet' : 'blueprint';
  const tokens = REEL_STYLES[activeStyle];

  // Beat 1 (0..175): Monumental Hero Blueprint Phone + Continuous Scanline
  const heroEnter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 190, mass: 0.6 },
  });
  const beat1LostPx = Math.round(
    interpolate(frame, [22, 92], [0, 670], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const scanlineY = interpolate(frame % 90, [0, 89], [20, 660]);

  // Beat 2 (176..398): Word-Exact Monotonic Triggers:
  // "two-fifty@187", "four-twenty@224", "TikTok's@296 right@310 rail@317"
  const topShutter =
    frame >= 182
      ? spring({ frame: frame - 182, fps, config: { damping: 18, stiffness: 210 } })
      : 0;
  const bottomShutter =
    frame >= 220
      ? spring({ frame: frame - 220, fps, config: { damping: 18, stiffness: 210 } })
      : 0;
  const rightRailShutter =
    frame >= 294
      ? spring({ frame: frame - 294, fps, config: { damping: 18, stiffness: 210 } })
      : 0;
  const railMacroPush =
    frame >= 296 && frame < 399
      ? spring({ frame: frame - 296, fps, config: { damping: 20, stiffness: 175 } })
      : 0;

  const beat2VerticalPx =
    frame < 182
      ? 0
      : Math.round(250 * Math.min(1, topShutter) + (frame >= 220 ? 420 * Math.min(1, bottomShutter) : 0));

  // Beat 3 (399..526): Twin-Phone Equivalence (`RAW 1080×1920 ≈ SAFE 720×940`)
  const twinEnter =
    frame >= 399
      ? spring({ frame: frame - 399, fps, config: { damping: 18, stiffness: 200 } })
      : 0;
  const safeGlow =
    frame >= 420
      ? spring({ frame: frame - 420, fps, config: { damping: 18, stiffness: 205 } })
      : 0;

  // Beat 4 (527..609): Light Spec Sheet Flip + 4-Handle Marquee
  const sheetEnter =
    frame >= 527
      ? spring({ frame: frame - 527, fps, config: { damping: 18, stiffness: 210 } })
      : 0;
  const marqueeDraw =
    frame >= 548
      ? spring({ frame: frame - 548, fps, config: { damping: 19, stiffness: 195 } })
      : 0;

  return (
    <ReelFontLoader>
      <StudioGridCanvas
        styleId={activeStyle}
        blueprintFigLabel={
          frame < 176
            ? 'FIG. 01 · 9:16 RAW FRAME GEOMETRY'
            : frame < 399
              ? 'FIG. 02 · HUD OBSTRUCTION AUDIT'
              : frame < 527
                ? 'FIG. 03 · RAW VS UNION EQUIVALENCE'
                : 'FIG. 04 · UNION SAFE SPEC SHEET'
        }
        blueprintRevLabel={isLightSheet ? 'REV B · VERIFIED' : 'REV A · 1080×1920'}
      >
        <ReelSoundtrack
          clips={manifest.clips}
          musicBed="tense-tick-bed"
          bedVolume={0.10}
          sfxEvents={SFX_EVENTS}
        />

        <EditorialCaptions clips={manifest.clips} styleId={activeStyle} maxWordsPerPhrase={5} />

        {/* STAGE (y = 524..1508, left-aligned counters clear of IG right HUD rail) */}
        <div
          style={{
            position: 'absolute',
            top: REEL_V2_LAYOUT.stageTop,
            left: REEL_V2_LAYOUT.stageLeft,
            width: REEL_V2_LAYOUT.stageWidth,
            height: REEL_V2_LAYOUT.stageHeight,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* BEAT 1 (0..175): Monumental Centered Hero Blueprint Phone (made-twice-navy #1) */}
          {frame < 176 && (
            <>
              <div
                style={{
                  width: '100%',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  opacity: 0.88 + 0.12 * heroEnter,
                }}
              >
                {/* Top CAD Dimension Callout: 1080 PX */}
                <div
                  style={{
                    width: 470,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 14,
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#93C5FD',
                  }}
                >
                  <div style={{ flex: 1, height: 1.5, backgroundColor: 'rgba(147,197,253,0.45)' }} />
                  <span>1080 PX</span>
                  <div style={{ flex: 1, height: 1.5, backgroundColor: 'rgba(147,197,253,0.45)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  {/* Left CAD Height Callout: 1920 PX */}
                  <div
                    style={{
                      height: 690,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 12,
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#93C5FD',
                    }}
                  >
                    <div style={{ flex: 1, width: 1.5, backgroundColor: 'rgba(147,197,253,0.45)' }} />
                    <span style={{ writingMode: 'vertical-rl' }}>1920 PX</span>
                    <div style={{ flex: 1, width: 1.5, backgroundColor: 'rgba(147,197,253,0.45)' }} />
                  </div>

                  {/* Hero Centered 9:16 Wireframe Device */}
                  <div
                    style={{
                      width: 470,
                      height: 700,
                      borderRadius: 36,
                      backgroundColor: '#0B254D',
                      border: '3px solid #F8FAFC',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: tokens.cardShadow,
                    }}
                  >
                    {/* Top & Bottom Obstructed Danger Zones pulsing in cyan */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 98,
                        backgroundColor: 'rgba(56, 189, 248, 0.20)',
                        borderBottom: '2px dashed #38BDF8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#BAE6FD',
                      }}
                    >
                      TOP HUD ZONE
                    </div>

                    {/* Center architectural bar glyph (like made-twice-navy #1) */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: '115px 32px 175px 32px',
                        borderRadius: 18,
                        border: '1.5px dashed rgba(147,197,253,0.35)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 20,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 150 }}>
                        {[68, 108, 146, 92].map((h, idx) => (
                          <div
                            key={idx}
                            style={{
                              width: 38,
                              height: h,
                              borderRadius: 7,
                              backgroundColor: idx === 2 ? '#38BDF8' : 'rgba(148,163,184,0.45)',
                            }}
                          />
                        ))}
                      </div>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 20,
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          color: '#E2E8F0',
                        }}
                      >
                        EXPORTED 1080 × 1920
                      </span>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 158,
                        backgroundColor: 'rgba(56, 189, 248, 0.20)',
                        borderTop: '2px dashed #38BDF8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#BAE6FD',
                      }}
                    >
                      BOTTOM CAPTION & AUDIO ZONE
                    </div>

                    {/* Active Blueprint Laser Scanline (keeps Beat 1 alive across every 0.5s check!) */}
                    <div
                      style={{
                        position: 'absolute',
                        top: scanlineY,
                        left: 0,
                        right: 0,
                        height: 2.5,
                        backgroundColor: '#38BDF8',
                        boxShadow: '0 0 12px rgba(56,189,248,0.65)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Left-Aligned Monumental Counter (made-twice-navy #2 alignment — safe from IG right rail!) */}
              <div
                style={{
                  borderTop: '2px solid rgba(147, 197, 253, 0.35)',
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
                    color: '#87A4C4',
                  }}
                >
                  REELS VERTICAL HUD LOSS
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 80,
                    fontWeight: 900,
                    letterSpacing: '-0.04em',
                    color: '#FFFFFF',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.02,
                  }}
                >
                  -{beat1LostPx} PX
                </span>
              </div>
            </>
          )}

          {/* BEAT 2 (176..398): 2-Column Obstruction Dissection + Word-Exact Sync + Macro Rail Push */}
          {frame >= 176 && frame < 399 && (
            <>
              <div
                style={{
                  width: '100%',
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 28,
                  paddingRight: 36,
                  boxSizing: 'border-box',
                  transform: `scale(${1 + 0.08 * railMacroPush}) translateX(${-16 * railMacroPush}px)`,
                }}
              >
                {/* Left: 9:16 Dissection Wireframe */}
                <div
                  style={{
                    width: 444,
                    height: 730,
                    borderRadius: 34,
                    backgroundColor: '#0B254D',
                    border: '2.5px solid #F8FAFC',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: tokens.cardShadow,
                    flexShrink: 0,
                  }}
                >
                  {/* Top 250px Shutter */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 108 * Math.max(0.2, topShutter),
                      backgroundColor:
                        frame >= 182 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(147, 197, 253, 0.08)',
                      borderBottom: '2.5px solid #38BDF8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 22px',
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 17,
                      fontWeight: 800,
                      color: '#E0F2FE',
                    }}
                  >
                    <span>TOP CHROME</span>
                    <span>{frame >= 182 ? '250 PX' : '...'}</span>
                  </div>

                  {/* Right 140px TikTok Rail Shutter (lights right at frame 294 on "TikTok's"!) */}
                  {rightRailShutter > 0.02 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 185,
                        right: 0,
                        width: 86 * rightRailShutter,
                        height: 355,
                        overflow: 'hidden',
                        backgroundColor: 'rgba(37, 99, 235, 0.44)',
                        borderLeft: '2.5px solid #38BDF8',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 14,
                      }}
                    >
                      {[0, 1, 2].map((dot) => (
                        <div
                          key={dot}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            border: '2px solid #BAE6FD',
                          }}
                        />
                      ))}
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 15,
                          fontWeight: 800,
                          color: '#FFFFFF',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        140 PX
                      </span>
                    </div>
                  )}

                  {/* Bottom 420px Shutter */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: 182 * Math.max(0.2, bottomShutter),
                      backgroundColor:
                        frame >= 220 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(147, 197, 253, 0.08)',
                      borderTop: '2.5px solid #38BDF8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 22px',
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 17,
                      fontWeight: 800,
                      color: '#E0F2FE',
                    }}
                  >
                    <span>BOTTOM CAPTION</span>
                    <span>{frame >= 220 ? '420 PX' : '...'}</span>
                  </div>

                  {/* Inner Surviving Box */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 120,
                      left: 22,
                      width: rightRailShutter > 0.1 ? 324 : 396,
                      height: 416,
                      borderRadius: 16,
                      border: '2px dashed rgba(248,250,252,0.55)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 20,
                      fontWeight: 700,
                      color: '#CBD5E1',
                    }}
                  >
                    {rightRailShutter > 0.3 ? '940W → 720W' : 'ACTIVE VIEWPORT'}
                  </div>
                </div>

                {/* Right: 3 Engineering Detail Cards */}
                <div
                  style={{
                    flex: 1,
                    height: 730,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {[
                    {
                      tag: 'DETAIL A · TOP',
                      val: frame >= 182 ? '-250 PX' : 'PENDING',
                      sub: 'IG Reels Header',
                      active: frame >= 182,
                    },
                    {
                      tag: 'DETAIL B · BOTTOM',
                      val: frame >= 220 ? '-420 PX' : 'PENDING',
                      sub: 'Handle + Caption',
                      active: frame >= 220,
                    },
                    {
                      tag: 'DETAIL C · RIGHT',
                      val: frame >= 294 ? '-140 PX' : 'PENDING',
                      sub: 'TikTok Icon Stack',
                      active: frame >= 294,
                    },
                  ].map((row) => (
                    <div
                      key={row.tag}
                      style={{
                        borderRadius: 20,
                        backgroundColor: row.active ? 'rgba(37, 99, 235, 0.28)' : '#0C2852',
                        border: `2px solid ${row.active ? '#38BDF8' : 'rgba(147,197,253,0.32)'}`,
                        padding: '22px 22px',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: '#93C5FD',
                        }}
                      >
                        {row.tag}
                      </div>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 40,
                          fontWeight: 850,
                          letterSpacing: '-0.03em',
                          color: row.active ? '#38BDF8' : '#64748B',
                          marginTop: 6,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {row.val}
                      </div>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 20,
                          fontWeight: 550,
                          color: '#CBD5E1',
                          marginTop: 4,
                        }}
                      >
                        {row.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left-Aligned Monotonic Counter */}
              <div
                style={{
                  borderTop: '2px solid rgba(147, 197, 253, 0.35)',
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
                    color: '#87A4C4',
                  }}
                >
                  CUMULATIVE PIXELS CARVED OFF
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 76,
                    fontWeight: 900,
                    letterSpacing: '-0.04em',
                    color: frame >= 294 ? '#38BDF8' : '#FFFFFF',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.02,
                  }}
                >
                  {frame >= 294 ? '670H · 140W' : `${beat2VerticalPx} PX`}
                </span>
              </div>
            </>
          )}

          {/* BEAT 3 (399..526): Twin-Phone Blueprint Equivalence (`RAW 1080×1920 ≈ SAFE 720×940`, made-twice-navy #6) */}
          {frame >= 399 && frame < 527 && (
            <>
              <div
                style={{
                  width: '100%',
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 24,
                  paddingRight: 28,
                  boxSizing: 'border-box',
                  opacity: 0.88 + 0.12 * twinEnter,
                  transform: `scale(${0.95 + 0.05 * twinEnter})`,
                }}
              >
                {/* Phone A: RAW 1080x1920 */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 360,
                      height: 620,
                      borderRadius: 30,
                      backgroundColor: '#0B254D',
                      border: '2.5px solid rgba(248,250,252,0.55)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 86,
                        backgroundColor: 'rgba(251, 113, 133, 0.22)',
                        borderBottom: '2px dashed #FB7185',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: 150,
                        right: 0,
                        width: 62,
                        height: 280,
                        backgroundColor: 'rgba(251, 113, 133, 0.22)',
                        borderLeft: '2px dashed #FB7185',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 146,
                        backgroundColor: 'rgba(251, 113, 133, 0.22)',
                        borderTop: '2px dashed #FB7185',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                      }}
                    >
                      <ReelVectorIcon kind="alert" size={40} color="#FB7185" />
                      <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 21, fontWeight: 800, color: '#F8FAFC' }}>
                        1080 × 1920
                      </span>
                      <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, color: '#FDA4AF' }}>
                        41.3% OBSTRUCTED
                      </span>
                    </div>
                  </div>
                  <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 17, fontWeight: 700, color: '#87A4C4' }}>
                    FRAME A · RAW EXPORT
                  </span>
                </div>

                {/* Center Blueprint Equivalence Glyph (`≈`) */}
                <div
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 78,
                    fontWeight: 900,
                    color: '#38BDF8',
                    lineHeight: 1,
                  }}
                >
                  ≈
                </div>

                {/* Phone B: SURVIVING 720x940 UNION WINDOW */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 360,
                      height: 620,
                      borderRadius: 30,
                      backgroundColor: '#0B254D',
                      border: '2.5px solid #38BDF8',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: tokens.cardShadow,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 92,
                        left: 22,
                        width: 266,
                        height: 368,
                        borderRadius: 18,
                        backgroundColor: `rgba(56, 189, 248, ${0.14 + 0.14 * safeGlow})`,
                        border: '3px solid #38BDF8',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 12,
                      }}
                    >
                      <ReelVectorIcon kind="shield" size={44} color="#38BDF8" />
                      <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 23, fontWeight: 850, color: '#FFFFFF' }}>
                        720 × 940
                      </span>
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          backgroundColor: '#38BDF8',
                          color: '#06152D',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 850,
                        }}
                      >
                        100% VISIBLE
                      </span>
                    </div>
                  </div>
                  <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 17, fontWeight: 700, color: '#38BDF8' }}>
                    FRAME B · UNION SAFE
                  </span>
                </div>
              </div>

              {/* Left-Aligned Union Counter */}
              <div
                style={{
                  borderTop: '2px solid rgba(147, 197, 253, 0.35)',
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
                    color: '#87A4C4',
                  }}
                >
                  SURVIVING UNION SAFE WINDOW
                </span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 80,
                    fontWeight: 900,
                    letterSpacing: '-0.04em',
                    color: '#38BDF8',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.02,
                  }}
                >
                  720 × 940
                </span>
              </div>
            </>
          )}

          {/* BEAT 4 (527..609): Architectural Light Spec-Sheet Flip (made-twice-navy #7..#8) */}
          {frame >= 527 && frame < 610 && (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                opacity: 0.88 + 0.12 * sheetEnter,
                transform: `scale(${0.96 + 0.04 * sheetEnter})`,
                position: 'relative',
              }}
            >
              {/* Figma Blue Selection Marquee with 4 Solid Corner Vertex Handles + CAD Crosshair */}
              <div
                style={{
                  position: 'relative',
                  padding: 22,
                  border: `2px dashed rgba(37, 99, 235, ${0.88 * marqueeDraw})`,
                  backgroundColor: 'rgba(255, 255, 255, 0.60)',
                }}
              >
                {/* 4 Solid #2563EB Corner Handles */}
                {[
                  { top: -5, left: -5 },
                  { top: -5, right: -5 },
                  { bottom: -5, left: -5 },
                  { bottom: -5, right: -5 },
                ].map((pos, idx) => (
                  <span
                    key={idx}
                    style={{
                      position: 'absolute',
                      width: 10,
                      height: 10,
                      backgroundColor: '#2563EB',
                      opacity: marqueeDraw,
                      ...pos,
                    }}
                  />
                ))}

                {/* Top-left CAD Crosshair Registration Symbol (made-twice-navy #8) */}
                <div
                  style={{
                    position: 'absolute',
                    top: -20,
                    left: -20,
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '2px solid #0A2246',
                    backgroundColor: '#EDF4FC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#0A2246',
                    opacity: marqueeDraw,
                  }}
                >
                  +
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 16,
                  }}
                >
                  {[
                    { k: 'TOP CLEARANCE', v: '250 px', note: 'Header & Camera' },
                    { k: 'BOTTOM CLEARANCE', v: '420 px', note: 'Caption & Audio' },
                    { k: 'RIGHT RAIL', v: '140 px', note: 'Action Buttons' },
                    { k: 'UNION SAFE BOX', v: '720 × 940', note: 'All 3 Platforms', hi: true },
                  ].map((item) => (
                    <div
                      key={item.k}
                      style={{
                        borderRadius: 18,
                        backgroundColor: item.hi ? '#2563EB' : '#FFFFFF',
                        border: `2.5px solid ${item.hi ? '#1D4ED8' : '#0A2246'}`,
                        padding: '22px 22px',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: item.hi ? '#DBEAFE' : '#5E789B',
                        }}
                      >
                        {item.k}
                      </div>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 44,
                          fontWeight: 850,
                          letterSpacing: '-0.03em',
                          color: item.hi ? '#FFFFFF' : '#0A2246',
                          marginTop: 8,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {item.v}
                      </div>
                      <div
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 21,
                          fontWeight: 600,
                          color: item.hi ? '#EFF6FF' : '#334155',
                          marginTop: 4,
                        }}
                      >
                        {item.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle 3-Platform Miniature Schematic Ruler Strip (closes mid-canvas gap just like made-twice-navy #7!) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 16,
                }}
              >
                {[
                  { app: 'TIKTOK 9:16', icon: 'tiktok' as const, code: 'PASS · 0 CLIP' },
                  { app: 'IG REELS', icon: 'reels' as const, code: 'PASS · 0 CLIP' },
                  { app: 'YT SHORTS', icon: 'shorts' as const, code: 'PASS · 0 CLIP' },
                ].map((pl) => (
                  <div
                    key={pl.app}
                    style={{
                      borderRadius: 16,
                      backgroundColor: '#FFFFFF',
                      border: '2px solid #0A2246',
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <ReelVectorIcon kind={pl.icon} size={24} color="#2563EB" />
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 13,
                          fontWeight: 800,
                          color: '#2563EB',
                        }}
                      >
                        {pl.code}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 17,
                        fontWeight: 800,
                        color: '#0A2246',
                      }}
                    >
                      {pl.app}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bold Architectural Spec Title Footer */}
              <div style={{ textAlign: 'center', paddingBottom: 8 }}>
                <div
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: '#5E789B',
                    marginBottom: 6,
                  }}
                >
                  SECTION A-A · UNIVERSAL 9:16 SPEC
                </div>
                <div
                  style={{
                    fontFamily: REEL_FONTS.sans,
                    fontSize: 106,
                    fontWeight: 900,
                    letterSpacing: '-0.045em',
                    color: '#0A2246',
                    lineHeight: 0.95,
                  }}
                >
                  720×940
                </div>
              </div>
            </div>
          )}

          {/* BEAT 5 (610..727): Light Blueprint Architectural End-Card */}
          {frame >= 610 && (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <CleanPromptEndCard
                domain="safezonecrop.com"
                tagline="Download transparent 1080×1920 pixel overlays or verify frames live."
                chips={[
                  { icon: 'crop', label: '720×940 Union' },
                  { icon: 'download', label: 'PNG Guide Overlay' },
                  { icon: 'shield', label: 'Zero Clipped Text' },
                ]}
                styleId="blueprint-light-sheet"
                enterFrame={610}
              />
            </div>
          )}
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
