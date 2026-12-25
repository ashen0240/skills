import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './03-bouncy-audio-manifest.json';
import {
  CleanPromptEndCard,
  CrispBrowserCard,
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
} from '../../shared';

const manifest = manifestData as unknown as ReelAudioManifest;

const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: 4, sfx: 'pop', volume: 0.25 },
  { frame: 28, sfx: 'buzzer', volume: 0.22 },
  { frame: 126, sfx: 'whoosh', volume: 0.24 },
  { frame: 248, sfx: 'pop', volume: 0.24 },
  { frame: 329, sfx: 'whoosh', volume: 0.26 },
  { frame: 386, sfx: 'click', volume: 0.38 },
  { frame: 426, sfx: 'pop', volume: 0.26 },
  { frame: 515, sfx: 'ding', volume: 0.26 },
  { frame: 563, sfx: 'whoosh', volume: 0.22 },
];

export const RF03BouncyReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES.bouncy;

  const hookEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 210, mass: 0.55 },
  });

  const isMutedYet = frame >= 28;
  const muteSlam = isMutedYet
    ? spring({
        frame: frame - 28,
        fps,
        config: { damping: 14, stiffness: 250, mass: 0.5 },
      })
    : 0;

  const adSpendLost = Math.round(
    interpolate(frame, [28, 88], [0, 2000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const workspaceEnter =
    frame >= 329
      ? spring({
          frame: frame - 329,
          fps,
          config: { damping: 15, stiffness: 210, mass: 0.55 },
        })
      : 0;

  const autofitProgress =
    frame >= 386
      ? spring({
          frame: frame - 386,
          fps,
          config: { damping: 16, stiffness: 190, mass: 0.6 },
        })
      : 0;

  const activePlatformIdx = frame < 495 ? 0 : frame < 528 ? 1 : 2;
  const platformNames = ['TikTok 9:16', 'IG Reels', 'YT Shorts'];

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId="bouncy">
        <ReelSoundtrack
          clips={manifest.clips}
          musicBed="upbeat-synth-bed"
          bedVolume={0.11}
          sfxEvents={SFX_EVENTS}
        />

        <EditorialCaptions clips={manifest.clips} styleId="bouncy" maxWordsPerPhrase={5} />

        {/* STAGE */}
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
          {/* SCENE 1 (0..125): Paid TikTok Ad Crime Scene Card + $2,000 Spend Counter */}
          {frame < 126 && (
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 26,
                opacity: 0.88 + 0.12 * hookEnter,
                transform: `translateY(${(1 - hookEnter) * 20}px)`,
              }}
            >
              {/* Real 35mm Campaign Ad Phone Card */}
              <div
                style={{
                  width: 470,
                  height: 820,
                  borderRadius: 38,
                  border: '3px solid #18181B',
                  backgroundColor: '#18181B',
                  overflow: 'hidden',
                  position: 'relative',
                  boxShadow: tokens.cardShadow,
                  flexShrink: 0,
                }}
              >
                <Img
                  src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    top: 36,
                    left: 28,
                    padding: '8px 16px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(24,24,27,0.82)',
                    color: '#FFFFFF',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                  }}
                >
                  SPONSORED · ATELIER
                </div>

                {/* Misplaced lower-right Promo Code Badge */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 64,
                    right: 24,
                    padding: '16px 24px',
                    borderRadius: 16,
                    backgroundColor: '#FFFFFF',
                    border: '2.5px solid #18181B',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#18181B',
                  }}
                >
                  CODE: AUTUMN20
                </div>

                {/* Crossed-Speaker Mute Icon slamming directly on top of AUTUMN20 at frame 28 */}
                {muteSlam > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 42,
                      right: 18,
                      width: 152,
                      height: 152,
                      borderRadius: '50%',
                      backgroundColor: '#EA580C',
                      border: '4px solid #FFFFFF',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      transform: `scale(${0.6 + 0.4 * muteSlam})`,
                      boxShadow: '0 16px 34px rgba(234,88,12,0.42)',
                    }}
                  >
                    <ReelVectorIcon kind="mute" size={44} color="#FFFFFF" strokeWidth={2.5} />
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        color: '#FFFFFF',
                      }}
                    >
                      MUTE
                    </span>
                  </div>
                )}
              </div>

              {/* Right Column: Tactile Campaign Receipt Card + Tilted Collision Stamp */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                }}
              >
                <div
                  style={{
                    borderRadius: 28,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #DCD9D0',
                    padding: '30px 26px',
                    boxShadow: tokens.cardShadow,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 22,
                  }}
                >
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      color: '#78756E',
                    }}
                  >
                    CAMPAIGN #402 · TIKTOK ADS
                  </div>

                  <div>
                    <div
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#78756E',
                      }}
                    >
                      WASTED SPEND
                    </div>
                    <div
                      style={{
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 64,
                        fontWeight: 900,
                        letterSpacing: '-0.04em',
                        color: isMutedYet ? '#EA580C' : '#18181B',
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1.05,
                      }}
                    >
                      ${adSpendLost.toLocaleString()}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 16,
                      backgroundColor: isMutedYet ? '#FFF7ED' : '#F0FDF4',
                      border: `2px solid ${isMutedYet ? '#EA580C' : '#16A34A'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 22,
                        fontWeight: 750,
                        color: isMutedYet ? '#9A3412' : '#166534',
                      }}
                    >
                      Promo Code
                    </span>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 999,
                        backgroundColor: isMutedYet ? '#EA580C' : '#16A34A',
                        color: '#FFFFFF',
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 15,
                        fontWeight: 800,
                        transform: isMutedYet ? 'rotate(-3.5deg)' : 'none',
                      }}
                    >
                      {isMutedYet ? 'BLOCKED' : 'VISIBLE'}
                    </span>
                  </div>
                </div>

                {/* Secondary Tactile Stamp Card anchoring the right column (overbooking-bouncy physical tilt) */}
                {muteSlam > 0.1 && (
                  <div
                    style={{
                      borderRadius: 20,
                      backgroundColor: '#FFF7ED',
                      border: '2px dashed #EA580C',
                      padding: '18px 22px',
                      transform: `rotate(-2.2deg) scale(${0.88 + 0.12 * muteSlam})`,
                      opacity: muteSlam,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: REEL_FONTS.mono,
                        fontSize: 15,
                        fontWeight: 800,
                        color: '#C2410C',
                      }}
                    >
                      ✕ BOTTOM-RIGHT COLLISION
                    </span>
                    <span
                      style={{
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 21,
                        fontWeight: 680,
                        color: '#7C2D12',
                      }}
                    >
                      4 of 8 code letters hidden
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 2 (126..328): Mac Desktop Monitor Illusion vs Real Phone Reality */}
          {frame >= 126 && frame < 329 && (() => {
            const macSpotlight = frame >= 245;
            const veilSlide = spring({
              frame: Math.max(0, frame - 148),
              fps,
              config: { damping: 16, stiffness: 195 },
            });
            const macCallout = spring({
              frame: Math.max(0, frame - 248),
              fps,
              config: { damping: 16, stiffness: 210 },
            });
            return (
              <div
                style={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 24,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    transform: `scale(${macSpotlight ? 1.03 : 0.95})`,
                    opacity: macSpotlight ? 1 : 0.74,
                  }}
                >
                  <CrispBrowserCard url="Premiere — Mac Monitor" styleId="bouncy">
                    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div
                        style={{
                          height: 520,
                          borderRadius: 18,
                          overflow: 'hidden',
                          position: 'relative',
                          border: `2.5px solid ${macSpotlight ? '#18181B' : '#E5E7EB'}`,
                        }}
                      >
                        <Img
                          src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {macSpotlight && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 16,
                              left: 16,
                              padding: '7px 14px',
                              borderRadius: 999,
                              backgroundColor: '#18181B',
                              color: '#FFFFFF',
                              fontFamily: REEL_FONTS.mono,
                              fontSize: 15,
                              fontWeight: 800,
                              transform: `scale(${macCallout})`,
                            }}
                          >
                            0 HUD ICONS SHOWN
                          </div>
                        )}
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 24,
                            right: 18,
                            padding: '10px 16px',
                            borderRadius: 12,
                            backgroundColor: '#FFFFFF',
                            border: '2px solid #18181B',
                            fontFamily: REEL_FONTS.mono,
                            fontSize: 18,
                            fontWeight: 800,
                            color: '#18181B',
                          }}
                        >
                          AUTUMN20
                        </div>
                      </div>
                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: 14,
                          backgroundColor: macSpotlight ? '#18181B' : '#F4F4F5',
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 22,
                          fontWeight: 750,
                          color: macSpotlight ? '#FFFFFF' : '#3F3F46',
                          textAlign: 'center',
                        }}
                      >
                        On Mac: &ldquo;Looks clean&rdquo;
                      </div>
                    </div>
                  </CrispBrowserCard>
                </div>

                <div
                  style={{
                    transform: `scale(${!macSpotlight ? 1.03 : 0.96})`,
                    opacity: !macSpotlight ? 1 : 0.86,
                  }}
                >
                  <CrispBrowserCard url="TikTok Feed — Real Phone" styleId="bouncy">
                    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div
                        style={{
                          height: 520,
                          borderRadius: 18,
                          overflow: 'hidden',
                          position: 'relative',
                          border: '2.5px solid #EA580C',
                        }}
                      >
                        <Img
                          src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            top: 90,
                            right: 0,
                            width: 64 * veilSlide,
                            height: 240,
                            overflow: 'hidden',
                            backgroundColor: 'rgba(234, 88, 12, 0.84)',
                            borderLeft: '2px solid #FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            fontFamily: REEL_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 800,
                            writingMode: 'vertical-rl',
                          }}
                        >
                          140PX RAIL
                        </div>
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: 158 * veilSlide,
                            backgroundColor: 'rgba(234, 88, 12, 0.90)',
                            borderTop: '2.5px solid #FFFFFF',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                          }}
                        >
                          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 19, fontWeight: 800 }}>
                            ✕ CAPTION + MUTE BAR
                          </span>
                          <span style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
                            Covers lower 420px
                          </span>
                        </div>
                      </div>
                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: 14,
                          backgroundColor: '#FFEDD5',
                          border: '1.5px solid #EA580C',
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 22,
                          fontWeight: 800,
                          color: '#C2410C',
                          textAlign: 'center',
                        }}
                      >
                        On Phone: Offer Buried
                      </div>
                    </div>
                  </CrispBrowserCard>
                </div>
              </div>
            );
          })()}

          {/* SCENE 3 (329..562): Interactive SafeZoneCrop Browser Card + Top-Aligned Right Inspector */}
          {frame >= 329 && frame < 563 && (
            <div
              style={{
                width: '100%',
                opacity: 0.88 + 0.12 * workspaceEnter,
                transform: `scale(${0.95 + 0.05 * workspaceEnter})`,
                position: 'relative',
              }}
            >
              <CrispBrowserCard url="safezonecrop.com" title="9:16 Inspector" styleId="bouncy">
                <div
                  style={{
                    padding: 26,
                    display: 'flex',
                    gap: 26,
                    alignItems: 'stretch',
                  }}
                >
                  {/* Live Canvas Preview inside SafeZoneCrop */}
                  <div
                    style={{
                      width: 420,
                      height: 690,
                      borderRadius: 26,
                      overflow: 'hidden',
                      position: 'relative',
                      border: `3px solid ${autofitProgress > 0.5 ? '#16A34A' : '#EA580C'}`,
                      backgroundColor: '#D6CFC2',
                      flexShrink: 0,
                    }}
                  >
                    <Img
                      src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: 'blur(18px)',
                        transform: 'scale(1.12)',
                      }}
                    />

                    <div
                      style={{
                        position: 'absolute',
                        top: interpolate(autofitProgress, [0, 1], [0, 86]),
                        left: interpolate(autofitProgress, [0, 1], [0, 34]),
                        width: interpolate(autofitProgress, [0, 1], [420, 352]),
                        height: interpolate(autofitProgress, [0, 1], [690, 442]),
                        borderRadius: interpolate(autofitProgress, [0, 1], [0, 18]),
                        overflow: 'hidden',
                        border: autofitProgress > 0.3 ? '2.5px solid #FFFFFF' : 'none',
                        boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
                      }}
                    >
                      <Img
                        src={staticFile('captures/safezonecrop-rf/atelier-carafe-35mm.jpg')}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 18,
                          left: 18,
                          right: 18,
                          padding: '12px 16px',
                          borderRadius: 12,
                          backgroundColor: '#FFFFFF',
                          border: `2px solid ${autofitProgress > 0.5 ? '#16A34A' : '#18181B'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 19,
                          fontWeight: 800,
                          color: autofitProgress > 0.5 ? '#15803D' : '#18181B',
                        }}
                      >
                        <span>CODE: AUTUMN20</span>
                        <span>{autofitProgress > 0.5 ? 'SAFE ✓' : 'CLIP'}</span>
                      </div>
                    </div>

                    {/* 420px Bottom Bar Reference Guide Line with Clean Pill Tag (zero textShadow!) */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 146,
                        backgroundColor:
                          autofitProgress > 0.5
                            ? 'rgba(22, 163, 74, 0.14)'
                            : 'rgba(234, 88, 12, 0.28)',
                        borderTop: `2.5px dashed ${autofitProgress > 0.5 ? '#16A34A' : '#EA580C'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          padding: '6px 14px',
                          borderRadius: 999,
                          backgroundColor: 'rgba(24, 24, 27, 0.84)',
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 15,
                          fontWeight: 800,
                          color: '#FFFFFF',
                        }}
                      >
                        420 PX CAPTION ZONE
                      </span>
                    </div>
                  </div>

                  {/* Right Inspector Controls — Full height balanced with Top Union Spec Header */}
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    {/* Top Spec Header (fills right-column forehead cleanly) */}
                    <div
                      style={{
                        padding: '16px 18px',
                        borderRadius: 16,
                        backgroundColor: '#F5F4F0',
                        border: '1.5px solid #DCD9D0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#78756E',
                        }}
                      >
                        UNION SAFE AREA
                      </span>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 32,
                          fontWeight: 850,
                          letterSpacing: '-0.03em',
                          color: '#18181B',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        720 × 940 PX
                      </span>
                    </div>

                    {/* Platform Switcher Pills */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#78756E',
                        }}
                      >
                        LIVE MASK PRESET
                      </span>
                      {platformNames.map((pName, pIdx) => {
                        const selected = pIdx === activePlatformIdx;
                        return (
                          <div
                            key={pName}
                            style={{
                              padding: '13px 16px',
                              borderRadius: 14,
                              backgroundColor: selected ? '#FFF7ED' : '#F8FAFC',
                              border: `2px solid ${selected ? '#EA580C' : '#E2E8F0'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontFamily: REEL_FONTS.sans,
                              fontSize: 21,
                              fontWeight: 700,
                              color: '#18181B',
                            }}
                          >
                            <span>{pName}</span>
                            <span
                              style={{
                                fontFamily: REEL_FONTS.mono,
                                fontSize: 15,
                                fontWeight: 800,
                                color: autofitProgress > 0.5 ? '#16A34A' : '#EA580C',
                              }}
                            >
                              {autofitProgress > 0.5 ? '✓ CLEAR' : 'CLIP'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Tactile Orange Auto-Fit Button */}
                    <div
                      style={{
                        height: 80,
                        borderRadius: 20,
                        backgroundColor: autofitProgress > 0.45 ? '#16A34A' : '#EA580C',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 12,
                        fontFamily: REEL_FONTS.sans,
                        fontSize: 26,
                        fontWeight: 800,
                        transform: `scale(${
                          frame >= 384 && frame <= 393
                            ? interpolate(frame, [384, 387, 393], [1, 0.93, 1])
                            : 1
                        })`,
                      }}
                    >
                      <ReelVectorIcon
                        kind={autofitProgress > 0.45 ? 'check' : 'sliders'}
                        size={26}
                        color="#FFFFFF"
                      />
                      <span>{autofitProgress > 0.45 ? 'Blur Pad Applied' : 'Pad Blur + Auto-Fit'}</span>
                    </div>

                    <div
                      style={{
                        padding: '16px 18px',
                        borderRadius: 16,
                        backgroundColor: autofitProgress > 0.5 ? '#F0FDF4' : '#FEF2F2',
                        border: `1.5px solid ${autofitProgress > 0.5 ? '#86EFAC' : '#FECACA'}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                      }}
                    >
                      <span style={{ fontSize: 20, fontWeight: 650, color: '#3F3F46' }}>
                        Clipped Letters
                      </span>
                      <span
                        style={{
                          fontFamily: REEL_FONTS.sans,
                          fontSize: 38,
                          fontWeight: 900,
                          color: autofitProgress > 0.5 ? '#16A34A' : '#DC2626',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {autofitProgress > 0.5 ? '0' : '14'}
                      </span>
                    </div>
                  </div>
                </div>
              </CrispBrowserCard>

              <CurvedVectorCursor
                fromX={840}
                fromY={740}
                toX={675}
                toY={555}
                moveStartFrame={366}
                moveDurationFrames={18}
                clickFrame={386}
                accentColor="#EA580C"
                hideAfterFrame={465}
              />
            </div>
          )}

          {/* SCENE 4 (563..685): Warm Drafting-Paper End-Card */}
          {frame >= 563 && (
            <CleanPromptEndCard
              domain="safezonecrop.com"
              tagline="Rescue clipped offers with one-click blur padding for TikTok, Reels & Shorts."
              chips={[
                { icon: 'sliders', label: 'Blur & Color Pad' },
                { icon: 'shield', label: 'Ad CTA Guard' },
                { icon: 'download', label: 'Export Ready' },
              ]}
              styleId="bouncy"
              enterFrame={563}
            />
          )}
        </div>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
