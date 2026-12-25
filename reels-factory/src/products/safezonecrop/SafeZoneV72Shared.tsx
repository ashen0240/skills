import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  KineticBackdrop,
  KineticCaptions,
  MusicBedTrack,
  SPRING_PRESETS,
  WhipCutFlash,
  type MusicBedName,
  type ReelAudioManifest,
} from '../../shared';

export type SfxName =
  | 'pop'
  | 'whoosh'
  | 'click'
  | 'ding'
  | 'notification'
  | 'tick'
  | 'buzzer'
  | 'riser'
  | 'shutter';

export interface SfxCue {
  readonly at: number;
  readonly sfx: SfxName;
  readonly volume?: number;
}

/**
 * Dominant 9:16 Stage Geometry (>= 78% active visual density, >=80px left/right & >=110px top safe margins).
 */
export const V72_STAGE = {
  left: 80,
  top: 204,
  width: 900,
  height: 1116,
} as const;

/**
 * Top Creator Context Pill (Band 1: y = 112..190, >=110px top & >=80px left/right safe margins, never zoomed).
 */
export const TopContextPill: React.FC<{
  readonly tag: string;
  readonly headline: string;
  readonly accentColor: string;
  readonly statusPill?: string;
}> = ({ tag, headline, accentColor, statusPill }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: SPRING_PRESETS.uiCard });

  return (
    <div
      style={{
        position: 'absolute',
        top: 112,
        left: V72_STAGE.left,
        width: V72_STAGE.width,
        transform: `translateY(${(1 - enter) * -18}px)`,
        padding: '14px 22px',
        borderRadius: 20,
        background: 'rgba(20, 23, 34, 0.94)',
        border: `2px solid ${accentColor}88`,
        boxShadow: '0 18px 42px rgba(0,0,0,0.48)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        zIndex: 75,
        fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, sans-serif',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: accentColor,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontSize: 25,
            fontWeight: 800,
            color: '#F8FAFC',
            letterSpacing: '-0.02em',
            lineHeight: 1.18,
            marginTop: 2,
          }}
        >
          {headline}
        </div>
      </div>
      {statusPill ? (
        <div
          style={{
            flexShrink: 0,
            padding: '8px 16px',
            borderRadius: 12,
            background: `${accentColor}24`,
            border: `1.5px solid ${accentColor}`,
            color: '#FFFFFF',
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          {statusPill}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Clamped Punch-Zoom Stage Card: scales `scale` around `(originX%, originY%)` inside a crisp rounded frame.
 */
export const PunchStageFrame: React.FC<{
  readonly accentColor: string;
  readonly zoom?: number;
  readonly origin?: string;
  readonly tiltDeg?: number;
  readonly bg?: string;
  readonly children: React.ReactNode;
}> = ({
  accentColor,
  zoom = 1,
  origin = '50% 50%',
  tiltDeg = 0,
  bg = '#F4F4F5',
  children,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: V72_STAGE.left,
        top: V72_STAGE.top,
        width: V72_STAGE.width,
        height: V72_STAGE.height,
        borderRadius: 28,
        overflow: 'hidden',
        background: bg,
        border: `2.5px solid ${accentColor}77`,
        boxShadow: '0 28px 70px rgba(0,0,0,0.52)',
        transform: tiltDeg !== 0 ? `rotate(${tiltDeg}deg)` : undefined,
        zIndex: 25,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          transformOrigin: origin,
          position: 'relative',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Crisp 0px-Clipping Retina Browser Tab Card wrapping exact 540x637@2x (1080x1274 = 900:1062) captures:
 * - ZERO vertical `translateY` text guillotining (100% of TopBar, Stage, Controls, and Export CTA fit unclipped!)
 * - ZERO horizontal `scale(>1)` edge slicing!
 * - Uses a sweeping emerald verification scan beam so 1.0s pixel-delta stays vibrant without slicing a single glyph.
 */
export const RetinaBrowserCard: React.FC<{
  readonly captureSrc: string;
  readonly urlLabel?: string;
  readonly accentColor?: string;
  readonly lightChrome?: boolean;
}> = ({
  captureSrc,
  urlLabel = 'safezonecrop.com',
  accentColor = '#22C55E',
  lightChrome = true,
}) => {
  const frame = useCurrentFrame();
  const scanY = (frame * 19) % 1062;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: lightChrome ? '#FFFFFF' : '#161618',
      }}
    >
      {/* Browser Tab Bar (y = 204..258 — never covered by callouts!) */}
      <div
        style={{
          height: 54,
          flexShrink: 0,
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: lightChrome ? '#F4F4F5' : '#1E1E22',
          borderBottom: lightChrome ? '1px solid #E4E4E7' : '1px solid #27272A',
          fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: 999, background: '#EF4444' }} />
          <span style={{ width: 12, height: 12, borderRadius: 999, background: '#F59E0B' }} />
          <span style={{ width: 12, height: 12, borderRadius: 999, background: '#22C55E' }} />
        </div>
        <div
          style={{
            padding: '5px 18px',
            borderRadius: 10,
            background: lightChrome ? '#FFFFFF' : '#111113',
            border: `1.5px solid ${accentColor}`,
            color: lightChrome ? '#18181B' : '#F4F4F5',
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 19,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: 999, background: accentColor }} />
          <span>{urlLabel}</span>
        </div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: lightChrome ? '#52525B' : '#A1A1AA',
          }}
        >
          0 uploads
        </div>
      </div>

      {/* Exact 1:1 Unclipped 2x Retina Viewport */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Img
          src={staticFile(captureSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block',
          }}
        />
        {/* Live Optical Verification Scan Line (keeps pixels lively without moving/slicing UI text) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY,
            height: 6,
            background: `linear-gradient(90deg, transparent 0%, ${accentColor}AA 50%, transparent 100%)`,
            boxShadow: `0 0 26px 6px ${accentColor}55`,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

/**
 * Layer 0 + Layer 1 + Layer 4 + Layer 5 Master Wrapper.
 */
export const ReelMasterShell: React.FC<{
  readonly manifest: ReelAudioManifest;
  readonly musicBed: MusicBedName;
  readonly primaryGlow: string;
  readonly secondaryGlow: string;
  readonly accentColor: string;
  readonly accentTextColor?: string;
  readonly sfxCues: readonly SfxCue[];
  readonly cutFrames: readonly number[];
  readonly closerStartFrame: number;
  readonly children: React.ReactNode;
}> = ({
  manifest,
  musicBed,
  primaryGlow,
  secondaryGlow,
  accentColor,
  accentTextColor = '#09090B',
  sfxCues,
  cutFrames,
  children,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#191C28',
        fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, sans-serif',
      }}
    >
      <MusicBedTrack bed={musicBed} baseVolume={0.14} />

      <KineticBackdrop
        baseBg="#191C28"
        primaryGlow={primaryGlow}
        secondaryGlow={secondaryGlow}
        gridOpacity={0.18}
      />

      {/* Top 8px Live Retention Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: 'rgba(255,255,255,0.14)',
          zIndex: 95,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / Math.max(1, manifest.totalFrames - 1)) * 100)}%`,
            height: '100%',
            background: accentColor,
            boxShadow: `0 0 16px ${accentColor}`,
          }}
        />
      </div>

      {children}

      <WhipCutFlash cutFrames={cutFrames} accentColor={accentColor} />

      {/* Spoken VO Audio Sequences */}
      {manifest.clips.map((clip) => (
        <Sequence
          key={clip.id}
          from={clip.startFrame}
          durationInFrames={clip.durationInFrames + 10}
        >
          <Audio src={staticFile(clip.audioFile)} playbackRate={clip.playbackRate} />
        </Sequence>
      ))}

      {/* Timed WAV Sound Effects */}
      {sfxCues.map((cue, idx) => (
        <Sequence
          key={`${cue.sfx}-${cue.at}-${idx}`}
          from={Math.max(0, cue.at)}
          durationInFrames={36}
        >
          <Audio src={staticFile(`audio/sfx/${cue.sfx}.wav`)} volume={cue.volume ?? 0.54} />
        </Sequence>
      ))}

      {/* Kinetic Word-by-Word Captions (Center-safe bottom: 436px across 100% of spoken audio) */}
      <KineticCaptions
        clips={manifest.clips}
        wordsPerChunk={3}
        accentColor={accentColor}
        accentTextColor={accentTextColor}
        bottomOffset={436}
      />
    </AbsoluteFill>
  );
};

const CloserSpecimenPane: React.FC<{
  readonly rescued: boolean;
  readonly safeLabel: string;
}> = ({ rescued, safeLabel }) => {
  const frame = useCurrentFrame();
  const gridShift = (frame * 1.8) % 36;

  return (
    <div
      style={{
        width: V72_STAGE.width,
        height: 684,
        position: 'relative',
        background: '#F4F4F5',
        overflow: 'hidden',
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
      }}
    >
      {/* Tactile Daylight Studio Drafting Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -36,
          transform: `translateY(${gridShift}px)`,
          backgroundImage:
            'linear-gradient(to right, rgba(24,24,27,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.06) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Centered 9:16 Preview Stage inside SafeZoneCrop Daylight Well */}
      <div
        style={{
          position: 'absolute',
          left: 245,
          top: 28,
          width: 410,
          height: 628,
          borderRadius: 22,
          overflow: 'hidden',
          background: rescued
            ? 'linear-gradient(155deg, #D8CCB9 0%, #BFAEA0 100%)'
            : 'linear-gradient(155deg, #F5EFE6 0%, #E2D4C0 60%, #CBB8A0 100%)',
          border: rescued ? '3px solid #16A34A' : '3px solid #EF4444',
          boxShadow: '0 20px 44px rgba(0,0,0,0.18)',
        }}
      >
        {rescued ? (
          <>
            {/* Ambient Blur-Pad Rescued Inner Frame safely inside Emerald Polygon */}
            <div
              style={{
                position: 'absolute',
                left: 30,
                top: 96,
                width: 274,
                height: 364,
                borderRadius: 16,
                background: 'linear-gradient(155deg, #F8F3EC 0%, #E6D8C5 100%)',
                border: '3.5px solid #16A34A',
                boxShadow: '0 14px 30px rgba(0,0,0,0.16)',
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#18181B', lineHeight: 1.08 }}>
                  FIELD STUDIO
                  <br />
                  MONITOR 02
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#52525B', marginTop: 4 }}>
                  Auto-fitted · 0 UI collisions
                </div>
              </div>

              <div
                style={{
                  alignSelf: 'center',
                  width: 112,
                  height: 120,
                  borderRadius: 24,
                  background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 50%, #1C1917 100%)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 18,
                    right: 18,
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    background: '#D94E2A',
                  }}
                />
              </div>

              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: '#FEF08A',
                  border: '2px solid #CA8A04',
                  color: '#713F12',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 14,
                  fontWeight: 900,
                  textAlign: 'center',
                }}
              >
                CODE: STUDIO40 ✓
              </div>
            </div>

            {/* Subtle Safe-Zone Reference Masks Outside Green Safe Box */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 92,
                background: 'rgba(22, 163, 74, 0.10)',
                borderBottom: '2px dashed #16A34A',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 162,
                background: 'rgba(22, 163, 74, 0.10)',
                borderTop: '2px dashed #16A34A',
                display: 'flex',
                alignItems: 'flex-start',
                padding: '12px 16px',
              }}
            >
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  background: '#15803D',
                  color: '#FFFFFF',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                ✓ {safeLabel}
              </span>
            </div>
          </>
        ) : (
          <>
            {/* Raw Un-Fitted Creative Colliding With Red Platform Chrome */}
            <div style={{ position: 'absolute', top: 112, left: 26, right: 8 }}>
              <div style={{ fontSize: 38, fontWeight: 900, color: '#18181B', lineHeight: 1.05 }}>
                FIELD STUDIO
                <br />
                MONITOR 02
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                top: 244,
                left: 118,
                width: 174,
                height: 186,
                borderRadius: 32,
                background: 'linear-gradient(140deg, #322E2B 0%, #4C4641 50%, #1C1917 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 34,
                right: 34,
                bottom: 42,
                padding: '12px 14px',
                borderRadius: 12,
                background: '#FEF08A',
                border: '2.5px solid #CA8A04',
                color: '#713F12',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 17,
                fontWeight: 900,
                textAlign: 'center',
              }}
            >
              CODE: STUDIO40
            </div>
            {/* Red Platform Obstruction Masks Crushing Headline & Code */}
            <div
              style={{
                position: 'absolute',
                top: 92,
                right: 0,
                width: 96,
                bottom: 162,
                background: 'rgba(220, 38, 38, 0.58)',
                borderLeft: '3px dashed #FCA5A5',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 162,
                background: 'rgba(220, 38, 38, 0.68)',
                borderTop: '3px solid #EF4444',
                padding: '12px 16px',
              }}
            >
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  background: '#991B1B',
                  color: '#FEE2E2',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                ✕ CTA BURIED BY UI
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * Casual Creator Bookmark Closer (Final ~2.5–2.8s):
 * - Uses a locked 1:1 coordinate Before-vs-After Live Safe-Zone Rescue Split inside the upper Daylight browser well
 *   so ZERO full-width UI text lines, buttons, or tabs are ever vertically or horizontally sliced!
 * - Sits cleanly in y = 112..1204 so `<KineticCaptions bottomOffset={436} />` (y = 1380..1484) never overlaps!
 * - ZERO mouse cursor or touch ripple overlapping any text!
 */
export const CreatorBookmarkCloser: React.FC<{
  readonly atFrame: number;
  readonly accentColor: string;
  readonly safeLabel?: string;
  readonly noteText: string;
}> = ({
  atFrame,
  accentColor,
  safeLabel = 'SAFE 715×868 PX',
  noteText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const dt = frame - atFrame;
  const pop = spring({ frame: dt, fps, config: SPRING_PRESETS.uiCard });
  const splitRatio = interpolate(dt, [3, 52], [0.12, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const cardScale = 1 + Math.sin(dt / 5) * 0.016;
  const splitPx = Math.round(splitRatio * V72_STAGE.width);

  return (
    <AbsoluteFill style={{ zIndex: 80, pointerEvents: 'none' }}>
      {/* Upper Live Daylight Browser 1:1 Split-Rescue Card (ZERO text slicing!) */}
      <div
        style={{
          position: 'absolute',
          left: V72_STAGE.left,
          top: 112,
          width: V72_STAGE.width,
          height: 736,
          borderRadius: 28,
          overflow: 'hidden',
          background: '#FFFFFF',
          border: `3px solid ${accentColor}`,
          boxShadow: '0 30px 72px rgba(0,0,0,0.55)',
          transform: `translateY(${(1 - pop) * 24}px) scale(${0.96 + pop * 0.04})`,
        }}
      >
        <div
          style={{
            height: 52,
            padding: '0 20px',
            background: '#F4F4F5',
            borderBottom: '1px solid #E4E4E7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 999, background: '#EF4444' }} />
            <span style={{ width: 12, height: 12, borderRadius: 999, background: '#F59E0B' }} />
            <span style={{ width: 12, height: 12, borderRadius: 999, background: '#22C55E' }} />
          </div>
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 18,
              fontWeight: 700,
              color: '#18181B',
            }}
          >
            safezonecrop.com — Blur-Pad Auto-Fit
          </span>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              background: '#DCFCE7',
              color: '#15803D',
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            0 UPLOADS
          </span>
        </div>

        <div style={{ position: 'relative', width: '100%', height: 684, overflow: 'hidden' }}>
          {/* Right Base Layer: Raw Obstructed Creative */}
          <CloserSpecimenPane rescued={false} safeLabel={safeLabel} />

          {/* Left Sweeping Layer: Blur-Pad Rescued Creative */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: splitPx,
              overflow: 'hidden',
            }}
          >
            <CloserSpecimenPane rescued={true} safeLabel={safeLabel} />
          </div>

          {/* Glowing Vertical Laser Beam */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: splitPx - 3,
              width: 6,
              background: accentColor,
              boxShadow: `0 0 24px 5px ${accentColor}`,
            }}
          />

          {/* Non-Slicing Corner Status Chips (auto-hide before beam crosses them!) */}
          {splitRatio > 0.3 ? (
            <div
              style={{
                position: 'absolute',
                top: 22,
                left: 22,
                padding: '8px 16px',
                borderRadius: 12,
                background: '#15803D',
                color: '#FFFFFF',
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              ✓ BLUR-PAD RESCUED
            </div>
          ) : null}
          {splitRatio < 0.68 ? (
            <div
              style={{
                position: 'absolute',
                top: 22,
                right: 22,
                padding: '8px 16px',
                borderRadius: 12,
                background: '#DC2626',
                color: '#FFFFFF',
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              BEFORE: BURIED
            </div>
          ) : null}
        </div>
      </div>

      {/* Lower Searchable Bookmark Card (y = 874..1204, clears KineticCaptions at y = 1380..1484!) */}
      <div
        style={{
          position: 'absolute',
          left: V72_STAGE.left,
          top: 874,
          width: V72_STAGE.width,
          padding: '24px 30px',
          borderRadius: 28,
          background: 'rgba(20, 23, 34, 0.96)',
          border: `3px solid ${accentColor}`,
          boxShadow: `0 24px 64px rgba(0,0,0,0.6), 0 0 42px ${accentColor}33`,
          transform: `scale(${cardScale})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            fontSize: 25,
            fontWeight: 700,
            color: '#E4E4E7',
            textAlign: 'center',
          }}
        >
          {noteText}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '16px 34px',
            borderRadius: 20,
            background: '#FFFFFF',
            color: '#18181B',
            boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
          }}
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#16A34A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          <span
            style={{
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: '-0.03em',
            }}
          >
            safezonecrop.com
          </span>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['Free browser tab', 'No login', '0 bytes uploaded'].map((chip) => (
            <span
              key={chip}
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.10)',
                border: '1.5px solid rgba(255,255,255,0.22)',
                color: '#F4F4F5',
                fontSize: 21,
                fontWeight: 700,
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
