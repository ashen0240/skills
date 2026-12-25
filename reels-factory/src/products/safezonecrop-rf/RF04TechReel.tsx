import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './04-tech-audio-manifest.json';
import {
  CrispBrowserCard,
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
  { frame: 4, sfx: 'pop', volume: 0.24 },
  { frame: 38, sfx: 'tick', volume: 0.24 },
  { frame: 50, sfx: 'tick', volume: 0.22 },
  { frame: 61, sfx: 'tick', volume: 0.20 },
  { frame: 106, sfx: 'whoosh', volume: 0.24 },
  { frame: 199, sfx: 'click', volume: 0.28 },
  { frame: 285, sfx: 'whoosh', volume: 0.20 },
  { frame: 386, sfx: 'whoosh', volume: 0.25 },
  { frame: 452, sfx: 'pop', volume: 0.26 },
  { frame: 515, sfx: 'pop', volume: 0.24 },
  { frame: 613, sfx: 'ding', volume: 0.26 },
  { frame: 686, sfx: 'whoosh', volume: 0.22 },
];

export const RF04TechReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES.tech;

  const phase1Focus =
    frame >= 106 && frame < 386
      ? spring({ frame: frame - 106, fps, config: { damping: 20, stiffness: 180 } })
      : 0;

  const phase2Focus =
    frame >= 386 && frame < 613
      ? spring({ frame: frame - 386, fps, config: { damping: 20, stiffness: 180 } })
      : 0;

  const phase3Focus =
    frame >= 613 && frame < 686
      ? spring({ frame: frame - 613, fps, config: { damping: 20, stiffness: 185 } })
      : 0;

  const phase4Overview =
    frame >= 686
      ? spring({ frame: frame - 686, fps, config: { damping: 19, stiffness: 180 } })
      : 0;

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId="tech">
        <ReelSoundtrack
          clips={manifest.clips}
          musicBed="lofi-groove-bed"
          bedVolume={0.11}
          sfxEvents={SFX_EVENTS}
        />

        <EditorialCaptions clips={manifest.clips} styleId="tech" maxWordsPerPhrase={5} />

        {/* STAGE (912 x 984) */}
        <div
          style={{
            position: 'absolute',
            top: REEL_V2_LAYOUT.stageTop,
            left: REEL_V2_LAYOUT.stageLeft,
            width: REEL_V2_LAYOUT.stageWidth,
            height: REEL_V2_LAYOUT.stageHeight,
          }}
        >
          {/* PHASE 0 (0..105): 4 Trial Export Drafts with Exact Filename-Width Strikethroughs */}
          {frame < 106 && (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  top: 22,
                  right: 14,
                  width: 430,
                  borderRadius: 20,
                  backgroundColor: '#141824',
                  border: '1.5px solid rgba(255,255,255,0.12)',
                  padding: 20,
                  filter: 'blur(5px)',
                  opacity: 0.34,
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 16,
                  color: '#94A3B8',
                }}
              >
                <div>SAFE_WINDOW: 720 × 940</div>
                <div style={{ color: '#BEF264', marginTop: 6 }}>scale: 0.820 · offsetY: -64px</div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  top: 105,
                  left: 20,
                  right: 20,
                }}
              >
                <CrispBrowserCard url="~/Exports — Trial Renders" styleId="tech" darkChrome>
                  <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {[
                      { file: 'ad_cut_v1_export.mp4', status: 'SUBTITLE CLIPPED', strikeAt: 24 },
                      { file: 'ad_cut_v2_nudged.mp4', status: 'MUTE ICON OVERLAP', strikeAt: 38 },
                      { file: 'ad_cut_v3_higher.mp4', status: 'HEADER COLLISION', strikeAt: 52 },
                      { file: 'ad_cut_v4_FINAL2.mp4', status: 'RIGHT RAIL CLIP', strikeAt: 66 },
                    ].map((row) => {
                      const struck = frame >= row.strikeAt;
                      const strikePct = interpolate(frame - row.strikeAt, [0, 8], [0, 100], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      });
                      return (
                        <div
                          key={row.file}
                          style={{
                            height: 92,
                            borderRadius: 16,
                            backgroundColor: struck ? 'rgba(244, 63, 94, 0.10)' : '#151924',
                            border: `1.5px solid ${struck ? 'rgba(244,63,94,0.45)' : 'rgba(255,255,255,0.10)'}`,
                            padding: '0 22px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          {/* Strikethrough constrained strictly to exact filename text width! */}
                          <span
                            style={{
                              position: 'relative',
                              display: 'inline-block',
                              fontFamily: REEL_FONTS.mono,
                              fontSize: 25,
                              fontWeight: 650,
                              color: struck ? '#94A3B8' : '#F8FAFC',
                            }}
                          >
                            {row.file}
                            {struck && (
                              <span
                                style={{
                                  position: 'absolute',
                                  left: 0,
                                  top: '52%',
                                  width: `${strikePct}%`,
                                  height: 3.5,
                                  borderRadius: 2,
                                  backgroundColor: '#F43F5E',
                                }}
                              />
                            )}
                          </span>

                          <span
                            style={{
                              fontFamily: REEL_FONTS.mono,
                              fontSize: 16,
                              fontWeight: 800,
                              color: '#FB7185',
                            }}
                          >
                            {row.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CrispBrowserCard>
              </div>
            </div>
          )}

          {/* PHASE 1 (106..385): Centered White Browser Surface + Top-Aligned Right Column + Beat-4 Macro Push */}
          {frame >= 106 && frame < 386 && (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  bottom: 36,
                  right: 8,
                  width: 480,
                  borderRadius: 22,
                  backgroundColor: '#12151E',
                  border: '1.5px solid rgba(255,255,255,0.14)',
                  padding: 24,
                  filter: 'blur(5px)',
                  opacity: 0.34,
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 18,
                  color: '#94A3B8',
                }}
              >
                <div>SELECT preset, top_px, btm_px</div>
                <div style={{ marginTop: 10, color: '#BEF264' }}>scale: 0.820 · offsetY: -64px</div>
              </div>

              {(() => {
                const macroPush =
                  frame >= 285
                    ? spring({ frame: frame - 285, fps, config: { damping: 19, stiffness: 180 } })
                    : 0;
                return (
                  <div
                    style={{
                      position: 'absolute',
                      top: 46,
                      left: 36,
                      width: 840,
                      transformOrigin: 'center center',
                      transform: `translateY(${(1 - phase1Focus) * 18}px) scale(${
                        0.96 + 0.04 * phase1Focus + 0.09 * macroPush
                      })`,
                    }}
                  >
                    <CrispBrowserCard url="safezonecrop.com/math" title="Fixed Pixel Grid" styleId="minimalistic">
                      <div style={{ padding: 26, display: 'flex', gap: 24, alignItems: 'stretch' }}>
                        <div
                          style={{
                            width: 344,
                            height: 566,
                            borderRadius: 22,
                            overflow: 'hidden',
                            position: 'relative',
                            border: '2.5px solid #0F172A',
                            flexShrink: 0,
                          }}
                        >
                          <Img
                            src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <div
                            style={{
                              position: 'absolute',
                              top: 74,
                              left: 22,
                              right: 48,
                              bottom: 122,
                              border: '3px solid #16A34A',
                              backgroundColor: 'rgba(22, 163, 74, 0.12)',
                              borderRadius: 14,
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              padding: 14,
                            }}
                          >
                            {macroPush > 0.15 && (
                              <span
                                style={{
                                  alignSelf: 'flex-start',
                                  padding: '5px 10px',
                                  borderRadius: 8,
                                  backgroundColor: '#16A34A',
                                  color: '#FFFFFF',
                                  fontFamily: REEL_FONTS.mono,
                                  fontSize: 14,
                                  fontWeight: 800,
                                  opacity: macroPush,
                                }}
                              >
                                0 TRIAL EXPORTS
                              </span>
                            )}
                            <span
                              style={{
                                alignSelf: 'flex-start',
                                padding: '6px 12px',
                                borderRadius: 8,
                                backgroundColor: '#090A0E',
                                color: '#BEF264',
                                fontFamily: REEL_FONTS.mono,
                                fontSize: 16,
                                fontWeight: 800,
                              }}
                            >
                              SAFE 720×940
                            </span>
                          </div>
                        </div>

                        {/* Full-height balanced right column (no blank white forehead!) */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div
                            style={{
                              padding: '16px 18px',
                              borderRadius: 16,
                              backgroundColor: '#0F172A',
                              color: '#F8FAFC',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 13, fontWeight: 700, color: '#94A3B8' }}>
                              UNION SAFE WINDOW
                            </span>
                            <span
                              style={{
                                fontFamily: REEL_FONTS.sans,
                                fontSize: 32,
                                fontWeight: 850,
                                color: '#BEF264',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              720 × 940 PX
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {[
                              { app: 'TikTok 9:16', spec: 'Top 240 · Btm 420 · R 140' },
                              { app: 'IG Reels', spec: 'Top 250 · Btm 420 · R 120' },
                              { app: 'YT Shorts', spec: 'Top 210 · Btm 380 · R 116' },
                            ].map((m, idx) => {
                              const lockIn = frame >= 145 + idx * 45;
                              return (
                                <div
                                  key={m.app}
                                  style={{
                                    padding: '16px 18px',
                                    borderRadius: 16,
                                    backgroundColor: lockIn ? '#F0FDF4' : '#F8FAFC',
                                    border: `2px solid ${lockIn ? '#16A34A' : '#E2E8F0'}`,
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      fontSize: 22,
                                      fontWeight: 750,
                                      color: '#0F172A',
                                    }}
                                  >
                                    <span>{m.app}</span>
                                    <span style={{ color: '#16A34A', fontFamily: REEL_FONTS.mono, fontSize: 16 }}>
                                      {lockIn ? 'LOCKED ✓' : '...'}
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      fontFamily: REEL_FONTS.mono,
                                      fontSize: 15,
                                      color: '#475569',
                                      marginTop: 5,
                                    }}
                                  >
                                    {m.spec}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </CrispBrowserCard>
                  </div>
                );
              })()}
            </div>
          )}

          {/* PHASE 2 (386..612): Two Real Symmetric Depth-Blurred Background Windows Above Foreground NLE SQL Card (passwords-tech #5) */}
          {frame >= 386 && frame < 613 && (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              {/* Top-Row Symmetric Depth-Blurred Real Windows (recognizably rendered UI, never a blank white div!) */}
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  left: 14,
                  right: 14,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 22,
                  filter: 'blur(4.5px)',
                  opacity: 0.36,
                  pointerEvents: 'none',
                }}
              >
                {/* Mini White Pixel-Math Window */}
                <div
                  style={{
                    height: 176,
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #CBD5E1',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                    <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                    <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#22C55E' }} />
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>safezonecrop.com/math</div>
                  <div
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      backgroundColor: '#16A34A',
                      color: '#FFFFFF',
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 16,
                      fontWeight: 800,
                      alignSelf: 'flex-start',
                    }}
                  >
                    SAFE 720 × 940 ✓
                  </div>
                </div>

                {/* Mini Dark Trial-Drafts Window */}
                <div
                  style={{
                    height: 176,
                    borderRadius: 18,
                    backgroundColor: '#141824',
                    border: '1.5px solid rgba(255,255,255,0.16)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    fontFamily: REEL_FONTS.mono,
                  }}
                >
                  <span style={{ fontSize: 14, color: '#94A3B8' }}>~/Exports</span>
                  <span style={{ fontSize: 18, color: '#F43F5E', textDecoration: 'line-through' }}>
                    ad_cut_v1_export.mp4
                  </span>
                  <span style={{ fontSize: 16, color: '#BEF264' }}>0 TRIAL RENDERS</span>
                </div>
              </div>

              {/* Foreground Sharp NLE Transform SQL Card cleanly below the blurred top windows */}
              <div
                style={{
                  position: 'absolute',
                  top: 224,
                  left: 12,
                  right: 12,
                  transform: `scale(${0.95 + 0.05 * phase2Focus})`,
                }}
              >
                <CrispBrowserCard
                  url="nle_transform_recipe — Premiere / FFmpeg"
                  title="production"
                  styleId="tech"
                  darkChrome
                >
                  <div style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 19,
                        color: '#94A3B8',
                      }}
                    >
                      SELECT parameter, computed_value, target FROM safe_crop;
                    </div>

                    <div
                      style={{
                        borderRadius: 18,
                        border: '1.5px solid rgba(190, 242, 100, 0.35)',
                        overflow: 'hidden',
                      }}
                    >
                      {[
                        {
                          param: 'uniform_scale',
                          val: '0.820 (82.0%)',
                          note: 'Premiere Motion',
                          hi: frame >= 445,
                        },
                        {
                          param: 'position_y_offset',
                          val: '-64 px (upward)',
                          note: 'Clears 420px bar',
                          hi: frame >= 508,
                        },
                        {
                          param: 'ffmpeg_filter',
                          val: 'scale=886:1574,pad=1080:1920:97:109',
                          note: 'CLI One-Liner',
                          hi: frame >= 565,
                        },
                      ].map((r, rIdx) => (
                        <div
                          key={r.param}
                          style={{
                            padding: '22px 24px',
                            backgroundColor: r.hi ? 'rgba(190, 242, 100, 0.12)' : '#10131C',
                            borderTop: rIdx > 0 ? '1px solid rgba(255,255,255,0.10)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 14,
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontFamily: REEL_FONTS.mono,
                                fontSize: 17,
                                color: '#94A3B8',
                              }}
                            >
                              {r.param}
                            </div>
                            <div
                              style={{
                                fontFamily: REEL_FONTS.mono,
                                fontSize: rIdx === 2 ? 22 : 30,
                                fontWeight: 800,
                                color: r.hi ? '#BEF264' : '#F8FAFC',
                                marginTop: 6,
                              }}
                            >
                              {r.val}
                            </div>
                          </div>

                          <span
                            style={{
                              padding: '6px 14px',
                              borderRadius: 999,
                              backgroundColor: r.hi ? '#BEF264' : 'rgba(255,255,255,0.07)',
                              color: r.hi ? '#090A0E' : '#94A3B8',
                              fontFamily: REEL_FONTS.mono,
                              fontSize: 15,
                              fontWeight: 800,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {r.note}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: 14 }}>
                      {['Premiere Pro', 'DaVinci Resolve', 'FFmpeg CLI'].map((tool) => (
                        <div
                          key={tool}
                          style={{
                            padding: '11px 18px',
                            borderRadius: 12,
                            backgroundColor: '#181D2A',
                            border: '1.5px solid rgba(255,255,255,0.14)',
                            fontFamily: REEL_FONTS.sans,
                            fontSize: 20,
                            fontWeight: 680,
                            color: '#E2E8F0',
                          }}
                        >
                          {tool}
                        </div>
                      ))}
                    </div>
                  </div>
                </CrispBrowserCard>
              </div>
            </div>
          )}

          {/* PHASE 3 (613..685): Verified iPhone 9:16 First-Try Export Focus */}
          {frame >= 613 && frame < 686 && (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${0.94 + 0.06 * phase3Focus})`,
              }}
            >
              <div
                style={{
                  width: 480,
                  height: 840,
                  borderRadius: 48,
                  backgroundColor: '#141720',
                  border: '4px solid #F8FAFC',
                  padding: 14,
                  boxSizing: 'border-box',
                  position: 'relative',
                  boxShadow: tokens.cardShadow,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 36,
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <Img
                    src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 14,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 120,
                      height: 28,
                      borderRadius: 999,
                      backgroundColor: '#090A0E',
                    }}
                  />

                  <div
                    style={{
                      position: 'absolute',
                      bottom: 205,
                      left: 24,
                      right: 68,
                      padding: '16px 20px',
                      borderRadius: 16,
                      backgroundColor: '#090A0E',
                      border: '2.5px solid #BEF264',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 21,
                        fontWeight: 800,
                        color: '#F8FAFC',
                      }}
                    >
                      AUTUMN20
                    </span>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        backgroundColor: '#BEF264',
                        color: '#090A0E',
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      +88PX CLEAR ✓
                    </span>
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: 168,
                      backgroundColor: 'rgba(9, 10, 14, 0.76)',
                      borderTop: '1.5px solid rgba(255,255,255,0.22)',
                      padding: '20px 24px',
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 18,
                      color: '#CBD5E1',
                    }}
                  >
                    @atelier.studio · Autumn ceramic collection...
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 4 (686..801): Flush Edge-to-Edge Wired 3-Window System Overview (passwords-tech #8) */}
          {frame >= 686 && (
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                opacity: 0.88 + 0.12 * phase4Overview,
                transform: `scale(${0.96 + 0.04 * phase4Overview})`,
              }}
            >
              {/* Full-Stage 912x984 SVG with Exact Edge-Anchored Connectors + Terminal Junction Dots */}
              <svg
                width={912}
                height={984}
                viewBox="0 0 912 984"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
              >
                {/* Left Card bottom (222, 186) -> Mini Phone left side (330, 450) */}
                <path
                  d="M 222 186 C 222 330, 265 450, 330 450"
                  fill="none"
                  stroke="#BEF264"
                  strokeWidth={2.8}
                  strokeDasharray="7 7"
                />
                {/* Right Card bottom (690, 186) -> Mini Phone right side (582, 450) */}
                <path
                  d="M 690 186 C 690 330, 647 450, 582 450"
                  fill="none"
                  stroke="#BEF264"
                  strokeWidth={2.8}
                  strokeDasharray="7 7"
                />
                {/* Mini Phone bottom (456, 650) -> URL Card top (456, 738) */}
                <line
                  x1="456"
                  y1="650"
                  x2="456"
                  y2="738"
                  stroke="#BEF264"
                  strokeWidth={3.2}
                />
                {[
                  [222, 186],
                  [690, 186],
                  [330, 450],
                  [582, 450],
                  [456, 650],
                  [456, 738],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r={5.5} fill="#BEF264" />
                ))}
              </svg>

              {/* Top Row Cards: y = 16..186 (height = 170) */}
              <div
                style={{
                  position: 'absolute',
                  top: 16,
                  left: 0,
                  right: 0,
                  height: 170,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 24,
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    borderRadius: 22,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #E2E8F0',
                    padding: '22px 24px',
                    color: '#0F172A',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 14, fontWeight: 700, color: '#64748B' }}>
                    01 · PIXEL MASK
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 850, marginTop: 8 }}>720 × 940 Safe</div>
                  <div style={{ fontSize: 20, color: '#475569', marginTop: 6 }}>
                    TikTok · Reels · Shorts
                  </div>
                </div>

                <div
                  style={{
                    borderRadius: 22,
                    backgroundColor: '#12151E',
                    border: '2px solid rgba(190,242,100,0.55)',
                    padding: '22px 24px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 14, fontWeight: 700, color: '#BEF264' }}>
                    02 · NLE TRANSFORM
                  </div>
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 28,
                      fontWeight: 800,
                      color: '#F8FAFC',
                      marginTop: 8,
                    }}
                  >
                    0.82× · -64px Y
                  </div>
                  <div style={{ fontSize: 20, color: '#94A3B8', marginTop: 6 }}>
                    Premiere · Resolve · FFmpeg
                  </div>
                </div>
              </div>

              {/* Center Verified Mini-Phone: x = 330..582 (width = 252), y = 262..650 (height = 388) */}
              <div
                style={{
                  position: 'absolute',
                  top: 262,
                  left: 330,
                  width: 252,
                  height: 388,
                  borderRadius: 30,
                  border: '3px solid #F8FAFC',
                  overflow: 'hidden',
                  backgroundColor: '#12151E',
                  boxShadow: tokens.cardShadow,
                  zIndex: 2,
                }}
              >
                <Img
                  src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 62,
                    left: 14,
                    right: 14,
                    padding: '9px 12px',
                    borderRadius: 10,
                    backgroundColor: '#090A0E',
                    border: '2px solid #BEF264',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#BEF264',
                    textAlign: 'center',
                  }}
                >
                  ✓ +88PX CLEAR
                </div>
              </div>

              {/* Bottom Hero Dark Tech URL Action Card: y = 738..946 (height = 208) */}
              <div
                style={{
                  position: 'absolute',
                  top: 738,
                  left: 0,
                  right: 0,
                  height: 208,
                  borderRadius: 28,
                  backgroundColor: '#12151E',
                  border: '2.5px solid #BEF264',
                  padding: '32px 36px',
                  boxSizing: 'border-box',
                  boxShadow: tokens.cardShadow,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 14,
                  zIndex: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#8A93A5',
                  }}
                >
                  VERIFY BEFORE YOU RENDER
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <ReelVectorIcon kind="code" size={38} color="#BEF264" />
                  <span
                    style={{
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 52,
                      fontWeight: 850,
                      letterSpacing: '-0.03em',
                      color: '#F8FAFC',
                      borderBottom: '4px solid #BEF264',
                      paddingBottom: 4,
                    }}
                  >
                    safezonecrop.com
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
