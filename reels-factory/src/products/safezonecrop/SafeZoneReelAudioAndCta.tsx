import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnimatedCursor,
  CameraRig,
   type CameraKeyframe,
  EndCardCTA,
  KineticCaptions,
  REEL_SAFE_ZONE,
  SPRING_PRESETS,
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
 * Strict 3-Band Non-Overlapping Layout Constants (1080x1920 9:16):
 * - Band 1 (Top Hook / Eyebrow / Callout Card): y = 160..298px, x = 72..948px (right margin 132px >= 112px)
 * - Band 2 (Bounded Clipped Cinema Stage):      y = 310..1266px (height 956px), x = 72..948px (width 876px)
 * - Band 3 (Word-by-Word Kinetic Captions):     bottom = 484px (y ~ 1308..1436px), x = 72..948px
 */
export const STAGE_BOUNDS = {
  top: 310,
  left: 72,
  width: 876,
  height: 956,
} as const;

/**
 * Maps 1280x720 Desktop CSS coordinates (from Chrome CDP getBoundingClientRect)
 * into exact unzoomed coordinates inside `<DesktopWorkbenchStage>`'s top 550px browser pane,
 * where `<BrowserWindowFrame width={872}>` sits at `left: 0, top: 0`
 * (2px border + 55px header -> x0 = 2, y0 = 57, scale = 872 / 1280 = 0.68125).
 */
export function deskPt(cx: number, cy: number): { x: number; y: number } {
  const scale = 872 / 1280;
  return {
    x: Math.round(2 + cx * scale) - 4,
    y: Math.round(57 + cy * scale) - 4,
  };
}

/**
 * Clamps CameraRig panX & panY inside the 876x550 `<DesktopWorkbenchStage>` browser pane
 * (`transformOrigin: 50% 44%` -> ox = 438, oy = 242) so `<BrowserWindowFrame>` ALWAYS fills 100%
 * of the 876x550 pane with ZERO pitch-black void on left/right and ZERO decapitated URL bar!
 */
export function clampBrowserCam(
  atFrame: number,
  zoom: number,
  desiredPanX: number,
  desiredPanY: number,
): CameraKeyframe {
  // 12px guard margin exceeds CameraRig ambientFloat (±4px X, ±5px Y) so browser traffic lights & bottom bars NEVER clip!
  const maxLeftPan = Math.max(0, 438 * (zoom - 1) - 12);
  const maxRightPan = Math.max(0, 438 * (zoom - 1) - 12);
  const maxDownPan = Math.max(0, 242 * (zoom - 1) - 12);
  const maxUpPan = Math.max(0, (549 - 242) * (zoom - 1) - 12);

  return {
    atFrame,
    zoom,
    panX: Math.max(-maxLeftPan, Math.min(maxRightPan, desiredPanX)),
    panY: Math.max(-maxUpPan, Math.min(maxDownPan, desiredPanY)),
  };
}

/**
 * Bounded Clipped Cinema Stage (Band 2: y = 310..1266, x = 72..948).
 */
export const StageViewport: React.FC<{
  readonly accentColor: string;
  readonly visible?: boolean;
  readonly children: React.ReactNode;
}> = ({ accentColor, visible = true, children }) => {
  if (!visible) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: STAGE_BOUNDS.top,
        left: STAGE_BOUNDS.left,
        width: STAGE_BOUNDS.width,
        height: STAGE_BOUNDS.height,
        borderRadius: 28,
        overflow: 'hidden',
        border: `2px solid ${accentColor}55`,
        boxShadow: '0 30px 80px rgba(0, 0, 0, 0.65)',
        background: '#080C15',
        zIndex: 20,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Split-Deck Desktop Workbench Stage:
 * - Top 550px: Clipped `<CameraRig>` framing `<BrowserWindowFrame width={872}>` with clamped panX/panY
 *   (0.00px black void, 0.00px decapitated URL bar!).
 * - Bottom 406px (OUTSIDE CameraRig!): Unclipped crisp live preview + telemetry HUD so HUD typography
 *   is NEVER sliced mid-glyph during 1.6x–1.9x camera zooms, AND the viewer sees live creative state!
 */
export const DesktopWorkbenchStage: React.FC<{
  readonly accentColor: string;
  readonly visible?: boolean;
  readonly keyframes: CameraKeyframe[];
  readonly previewThumbSrc: string;
  readonly previewCaption: string;
  readonly previewSafe: boolean;
  readonly metric1Label: string;
  readonly metric1Value: string;
  readonly metric2Label: string;
  readonly metric2Value: string;
  readonly footerPill: string;
  readonly children: React.ReactNode;
}> = ({
  accentColor,
  visible = true,
  keyframes,
  previewThumbSrc,
  previewCaption,
  previewSafe,
  metric1Label,
  metric1Value,
  metric2Label,
  metric2Value,
  footerPill,
  children,
}) => {
  if (!visible) return null;
  return (
    <StageViewport accentColor={accentColor} visible={visible}>
      {/* Top 550px Clipped Virtual Camera Pane */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 876,
          height: 550,
          overflow: 'hidden',
          borderBottom: '2px solid rgba(255,255,255,0.12)',
          background: '#0B0E14',
        }}
      >
        <CameraRig background="#0B0E14" keyframes={keyframes}>
          {children}
        </CameraRig>
      </div>

      {/* Bottom 406px Unclipped Live Canvas Monitor + Studio Telemetry (OUTSIDE CameraRig -> 0px sliced text!) */}
      <div
        style={{
          position: 'absolute',
          top: 552,
          left: 0,
          width: 876,
          height: 404,
          boxSizing: 'border-box',
          padding: '18px 22px',
          background: 'linear-gradient(180deg, #0D1424 0%, #070B14 100%)',
          display: 'grid',
          gridTemplateColumns: '248px 1fr',
          gap: 18,
          alignItems: 'stretch',
          fontFamily: 'Inter, -apple-system, sans-serif',
        }}
      >
        {/* Live Mini Safe-Zone Monitor (keeps creative reaction visible even during sidebar zooms!) */}
        <div
          style={{
            borderRadius: 20,
            overflow: 'hidden',
            border: `2.5px solid ${previewSafe ? '#22C55E' : '#EF4444'}`,
            background: '#07090E',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '6px 12px',
              background: previewSafe ? '#064E3B' : '#7F1D1D',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 900,
              textAlign: 'center',
              letterSpacing: '0.03em',
            }}
          >
            {previewCaption}
          </div>
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden', padding: 6 }}>
            <Img
              src={staticFile(previewThumbSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        </div>

        {/* Right Crisp Unclipped Studio Readout */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 18,
              background: 'rgba(15, 23, 42, 0.94)',
              border: '1.5px solid rgba(255,255,255,0.13)',
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#94A3B8', letterSpacing: '0.05em' }}>
              {metric1Label}
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: '#F8FAFC',
                marginTop: 4,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            >
              {metric1Value}
            </div>
          </div>

          <div
            style={{
              padding: '16px 20px',
              borderRadius: 18,
              background: 'rgba(15, 23, 42, 0.94)',
              border: `1.5px solid ${accentColor}77`,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#94A3B8', letterSpacing: '0.05em' }}>
              {metric2Label}
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: accentColor,
                marginTop: 4,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            >
              {metric2Value}
            </div>
          </div>

          <div
            style={{
              padding: '12px 18px',
              borderRadius: 14,
              background: 'rgba(6, 78, 59, 0.42)',
              border: '1.5px solid rgba(52, 211, 153, 0.45)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 18,
              fontWeight: 800,
              color: '#ECFDF5',
            }}
          >
            <span>{footerPill}</span>
            <span style={{ color: '#34D399', fontWeight: 900 }}>● 0 UPLOAD</span>
          </div>
        </div>
      </div>
    </StageViewport>
  );
};

/**
 * Mobile-Native iOS Capacitive Touch Tap Indicator (replaces desktop macOS mouse pointer on iPhone screens!).
 */
export interface TouchTapPoint {
  readonly atFrame: number;
  readonly x: number;
  readonly y: number;
  readonly tapAtFrame?: number;
}

export const TouchTapIndicator: React.FC<{
  readonly waypoints: readonly TouchTapPoint[];
  readonly accentColor?: string;
  readonly visibleFromFrame: number;
  readonly visibleUntilFrame: number;
}> = ({ waypoints, accentColor = '#22C55E', visibleFromFrame, visibleUntilFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < visibleFromFrame || frame > visibleUntilFrame || waypoints.length === 0) {
    return null;
  }

  let x = waypoints[0]!.x;
  let y = waypoints[0]!.y;

  for (let i = 1; i < waypoints.length; i++) {
    const curr = waypoints[i]!;
    if (frame >= curr.atFrame) {
      const p = spring({
        frame: frame - curr.atFrame,
        fps,
        config: SPRING_PRESETS.cursorGlide,
      });
      x = interpolate(p, [0, 1], [x, curr.x]);
      y = interpolate(p, [0, 1], [y, curr.y]);
    }
  }

  let pressScale = 1;
  let ripple: number | null = null;
  for (const wp of waypoints) {
    if (wp.tapAtFrame !== undefined && frame >= wp.tapAtFrame && frame <= wp.tapAtFrame + 18) {
      const dt = frame - wp.tapAtFrame;
      pressScale = dt < 5 ? interpolate(dt, [0, 4], [1, 0.78]) : interpolate(dt, [5, 14], [0.78, 1], { extrapolateRight: 'clamp' });
      ripple = interpolate(dt, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`,
        zIndex: 76,
        pointerEvents: 'none',
      }}
    >
      {ripple !== null ? (
        <div
          style={{
            position: 'absolute',
            left: -46,
            top: -46,
            width: 92,
            height: 92,
            borderRadius: '50%',
            border: `4px solid ${accentColor}`,
            background: `${accentColor}30`,
            transform: `scale(${0.35 + ripple * 1.35})`,
            opacity: 1 - ripple,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: -24,
          top: -24,
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.34)',
          border: `3px solid ${accentColor}`,
          boxShadow: `0 6px 20px rgba(0,0,0,0.48), 0 0 18px ${accentColor}88`,
          transform: `scale(${pressScale})`,
        }}
      />
    </div>
  );
};

/**
 * Recognizable Live Paid-Social Ad Collision Mockup (TikTok / Instagram Reels Sponsored Chrome
 * visibly crushing the creative's promo code & right edge so silent viewers grasp the problem in 0.3s!).
 */
export const LivePaidAdCollisionCard: React.FC<{
  readonly width: number;
  readonly height: number;
}> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + Math.sin(frame / 3.5) * 0.28;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        background: '#0B0E14',
        fontFamily: 'Inter, -apple-system, sans-serif',
      }}
    >
      {/* Underlying 4:5 creative forced into 9:16 Cover Crop (sides clipped + promo code visibly half-crushed!) */}
      <Img
        src={staticFile('captures/safezonecrop/asset-summer-drop-ad.png')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />

      {/* Top Reels / TikTok Feed Header Pill (positioned cleanly at top-left without overlapping center drop pill) */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          padding: '5px 12px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.88)',
          border: '1.5px solid rgba(248, 113, 113, 0.85)',
          color: '#FFFFFF',
          fontSize: 15,
          fontWeight: 900,
        }}
      >
        ✕ LIVE AD COLLISION
      </div>

      {/* Right-Side Platform Engagement Icon Stack Blocking Right 25% of Creative */}
      <div
        style={{
          position: 'absolute',
          right: 14,
          bottom: 226,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          padding: '14px 10px',
          borderRadius: 22,
          background: 'rgba(15, 23, 42, 0.64)',
          border: '2px dashed rgba(248, 113, 113, 0.9)',
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 14,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24 }}>♥</div>
          <div>14.2K</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 22 }}>💬</div>
          <div>318</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 22 }}>🔖</div>
          <div>1.9K</div>
        </div>
      </div>

      {/* Translucent Sponsored "Shop Now" Drawer (52% opacity so crushed yellow "USE CODE: SAVE40 ->" gleams clearly underneath!) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: Math.round(height * 0.22),
          padding: '14px 18px',
          boxSizing: 'border-box',
          background: 'rgba(15, 23, 42, 0.52)',
          backdropFilter: 'blur(2px)',
          borderTop: `3.5px solid rgba(239, 68, 68, ${pulse})`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              padding: '3px 10px',
              borderRadius: 8,
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            @summerstudio · Sponsored
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              background: '#EF4444',
              color: '#FFFFFF',
              fontSize: 14,
              fontWeight: 900,
            }}
          >
            CTA BLOCKS CODE ✕
          </span>
        </div>

        <div
          style={{
            padding: '13px 20px',
            borderRadius: 14,
            background: 'rgba(37, 99, 235, 0.86)',
            border: '2px solid rgba(255,255,255,0.35)',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            fontWeight: 900,
            boxShadow: '0 8px 22px rgba(0, 0, 0, 0.45)',
          }}
        >
          <span>Shop Now (Covers SAVE40!)</span>
          <span>→</span>
        </div>
      </div>
    </div>
  );
};

export const SafeZoneAudioAndCaptions: React.FC<{
  readonly manifest: ReelAudioManifest;
  readonly sfxCues: readonly SfxCue[];
  readonly accentColor: string;
  readonly accentTextColor?: string;
  readonly ctaAtFrame: number;
}> = ({
  manifest,
  sfxCues,
  accentColor,
  accentTextColor = '#06130E',
  ctaAtFrame,
}) => {
  const frame = useCurrentFrame();

  return (
    <>
      {manifest.clips.map((clip) => (
        <Sequence
          key={clip.id}
          from={clip.startFrame}
          durationInFrames={clip.durationInFrames + 12}
        >
          <Audio
            src={staticFile(clip.audioFile)}
            playbackRate={clip.playbackRate}
          />
        </Sequence>
      ))}

      {sfxCues.map((cue, idx) => (
        <Sequence
          key={`${cue.sfx}-${cue.at}-${idx}`}
          from={Math.max(0, cue.at)}
          durationInFrames={36}
        >
          <Audio
            src={staticFile(`audio/sfx/${cue.sfx}.wav`)}
            volume={cue.volume ?? 0.52}
          />
        </Sequence>
      ))}

      {/* Band 3: Strict Non-Overlapping Lower-Third Word-by-Word Captions */}
      {frame < ctaAtFrame - 2 ? (
        <KineticCaptions
          clips={manifest.clips}
          wordsPerChunk={3}
          accentColor={accentColor}
          accentTextColor={accentTextColor}
          bottomOffset={REEL_SAFE_ZONE.bottom + 24}
        />
      ) : null}
    </>
  );
};

/**
 * Wraps `<EndCardCTA />` with glowing rescued-creative glass backdrop, continuous subtle push-in scale,
 * and scale-locked `<AnimatedCursor>` inside the scaled wrapper so clicks stay 100% pill-centered!
 */
export const DynamicEndCardClose: React.FC<{
  readonly domain: string;
  readonly tagline: string;
  readonly badges: [string, string, string];
  readonly accentColor: string;
  readonly atFrame: number;
  readonly backdropSrc?: string;
}> = ({
  domain,
  tagline,
  badges,
  accentColor,
  atFrame,
  backdropSrc = 'captures/safezonecrop/v2-crop-meta-after-2x.png',
}) => {
  const frame = useCurrentFrame();
  if (frame < atFrame) return null;

  const dt = frame - atFrame;
  const pushScale = interpolate(dt, [0, 70], [0.972, 1.076], {
    extrapolateRight: 'clamp',
  });
  const orbX = 50 + Math.sin(dt / 7) * 24;
  const orbY = 38 + Math.cos(dt / 9) * 16;

  return (
    <AbsoluteFill style={{ zIndex: 86, overflow: 'hidden', backgroundColor: '#060911' }}>
      <AbsoluteFill style={{ transform: `scale(${pushScale})` }}>
        <EndCardCTA
          domain={domain}
          tagline={tagline}
          badges={badges}
          accentColor={accentColor}
          atFrame={atFrame}
        />

        {/* Ambient Glowing Rescued-Creative Glass Backdrop (keeps product visual momentum alive!) */}
        <Img
          src={staticFile(backdropSrc)}
          style={{
            position: 'absolute',
            top: 140,
            left: 190,
            width: 700,
            height: 1200,
            objectFit: 'contain',
            opacity: 0.17,
            filter: 'blur(18px) saturate(1.35)',
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 86,
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at ${orbX}% ${orbY}%, ${accentColor}38 0%, transparent 54%)`,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 87,
          }}
        />

        {/* zIndex: 92 wrapper puts AnimatedCursor ON TOP of EndCardCTA (zIndex: 85)! */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 92, pointerEvents: 'none' }}>
          <AnimatedCursor
            visibleFromFrame={atFrame + 14}
            visibleUntilFrame={atFrame + 60}
            accentColor={accentColor}
            size={48}
            waypoints={[
              { atFrame: atFrame + 14, x: 740, y: 940 },
              { atFrame: atFrame + 20, x: 520, y: 814, clickAtFrame: atFrame + 28 },
              { atFrame: atFrame + 36, x: 520, y: 1018, clickAtFrame: atFrame + 48 },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
