import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnimatedCursor,
  BrowserWindowFrame,
  REEL_SAFE_ZONE,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './01-speedrun-audio-manifest.json';
import {
  DesktopWorkbenchStage,
  DynamicEndCardClose,
  LivePaidAdCollisionCard,
  STAGE_BOUNDS,
  SafeZoneAudioAndCaptions,
  StageViewport,
  clampBrowserCam,
  deskPt,
  type SfxCue,
} from './SafeZoneReelAudioAndCta';

const manifest = manifestJson as ReelAudioManifest;
const CTA_START = manifest.totalFrames - 66; // 623..689

// Exact CDP-calibrated button coordinates inside top 550px BrowserWindowFrame (width=872, top=0)
const PT_META_ADS = deskPt(967, 269);      // Spoken FIRST ("Meta Ads" f=195..210)
const PT_TIKTOK = deskPt(1088, 237);       // Spoken SECOND ("or TikTok" f=219..235)
// Note: TikTok mode omits Meta Ads' extra 32px Legal CTA row, so "+ Auto-Fit Safe" sits at cy=381 (not 437)!
const PT_AUTO_FIT_TIKTOK = deskPt(1214, 381);
const PT_EXPORT_CLEAN = deskPt(1025, 654); // "↓ Export Clean Image"

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'pop', volume: 0.56 },
  { at: 64, sfx: 'whoosh', volume: 0.5 },
  { at: 146, sfx: 'whoosh', volume: 0.45 },
  { at: 196, sfx: 'click', volume: 0.64 },
  { at: 226, sfx: 'click', volume: 0.64 },
  { at: 268, sfx: 'whoosh', volume: 0.45 },
  { at: 346, sfx: 'riser', volume: 0.5 },
  { at: 364, sfx: 'click', volume: 0.66 },
  { at: 370, sfx: 'ding', volume: 0.6 },
  { at: 404, sfx: 'whoosh', volume: 0.46 },
  { at: 482, sfx: 'click', volume: 0.64 },
  { at: 486, sfx: 'pop', volume: 0.55 },
  { at: 530, sfx: 'whoosh', volume: 0.48 },
  { at: CTA_START, sfx: 'whoosh', volume: 0.55 },
  { at: CTA_START + 28, sfx: 'click', volume: 0.55 },
  { at: CTA_START + 48, sfx: 'ding', volume: 0.55 },
];

export const SafeZoneSpeedrunPov: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact spoken-word click order: Meta Ads FIRST (f=196), TikTok SECOND (f=226), Auto-Fit swap 6 frames after click (f=370)!
  const activeCapture =
    frame < 196
      ? 'captures/safezonecrop/v2-desk-home-before-2x.png'
      : frame < 226
        ? 'captures/safezonecrop/v2-desk-meta-before-2x.png'
        : frame < 370
          ? 'captures/safezonecrop/v2-desk-tiktok-before-2x.png'
          : 'captures/safezonecrop/v2-desk-tiktok-after-2x.png';

  const previewThumb =
    frame < 196
      ? 'captures/safezonecrop/v2-crop-home-before-2x.png'
      : frame < 226
        ? 'captures/safezonecrop/v2-crop-meta-before-2x.png'
        : frame < 370
          ? 'captures/safezonecrop/v2-crop-tiktok209-before-2x.png'
          : 'captures/safezonecrop/v2-crop-tiktok209-after-2x.png';

  const isRescued = frame >= 370;
  const isExported = frame >= 484;

  const exportBadgePop = isExported
    ? spring({ frame: frame - 484, fps, config: SPRING_PRESETS.uiCard })
    : 0;

  // Frame-1 Thumb-Stopper (f=0..56): Subtle zoom 1.0 -> 1.03 keeping 100% of text unclipped!
  const hookZoom = interpolate(frame, [0, 56], [1.0, 1.025], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 28%, #142442 0%, #060911 76%)',
        fontFamily: 'Inter, -apple-system, sans-serif',
      }}
    >
      {/* Top 8px Retention Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: 'rgba(255,255,255,0.12)',
          zIndex: 90,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / (manifest.totalFrames - 1)) * 100)}%`,
            height: '100%',
            background: '#3B82F6',
            boxShadow: '0 0 16px #3B82F6',
          }}
        />
      </div>

      {/* BAND 1 (y = 164..296px): Synchronized Non-Overlapping Step Card (never spoils SAFE ✓ before f=370!) */}
      {frame < CTA_START ? (
        <div
          style={{
            position: 'absolute',
            top: REEL_SAFE_ZONE.top + 4,
            left: STAGE_BOUNDS.left,
            width: STAGE_BOUNDS.width,
            zIndex: 76,
          }}
        >
          {!isExported ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(15, 23, 42, 0.95)',
                border: `2.5px solid ${isRescued ? '#34D399' : '#F87171'}`,
                boxShadow: '0 18px 42px rgba(0,0,0,0.55)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: isRescued ? '#6EE7B7' : '#FCA5A5',
                    letterSpacing: '0.05em',
                  }}
                >
                  {frame < 123
                    ? 'STEP 1 · SPONSORED AD CTA COLLISION'
                    : frame < 335
                      ? 'STEP 2 · TOGGLE META ADS OR TIKTOK MASKS'
                      : isRescued
                        ? 'STEP 3 · 1-CLICK AUTO-FIT BLUR RESCUE'
                        : 'STEP 3 · CLICK ✦ AUTO-FIT SAFE'}
                </div>
                <div style={{ fontSize: 25, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
                  {isRescued
                    ? '✓ Promo Code Inside 672×1020 Green Safe Box'
                    : frame < 226
                      ? '✕ "Shop Now" Drawer Crushes SAVE40 Promo Code'
                      : '✕ TikTok 300px Rail + 660px Caption Clash'}
                </div>
              </div>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  background: isRescued ? '#065F46' : '#7F1D1D',
                  color: '#FFFFFF',
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                {isRescued ? 'SAFE ✓' : 'CLASH'}
              </span>
            </div>
          ) : (
            <div
              style={{
                transform: `scale(${0.9 + exportBadgePop * 0.1})`,
                opacity: interpolate(frame - 484, [0, 7], [0, 1], { extrapolateRight: 'clamp' }),
                padding: '20px 26px',
                borderRadius: 22,
                background: 'rgba(6, 78, 59, 0.96)',
                border: '2.5px solid #34D399',
                color: '#ECFDF5',
                boxShadow: '0 22px 48px rgba(0,0,0,0.58)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7', letterSpacing: '0.05em' }}>
                  CLEAN LOCAL EXPORT COMPLETE
                </div>
                <div style={{ fontSize: 25, fontWeight: 900, marginTop: 4 }}>
                  ✓ 1080×1920 PNG Saved · 0 Bytes Uploaded
                </div>
              </div>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  background: '#10B981',
                  color: '#04130D',
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                0 KB CLOUD
              </span>
            </div>
          )}
        </div>
      ) : null}

      {/* BAND 2: Frame-1 Big Visual Hook (f=0..63) -> Split-Deck Clamped Workbench (f=64..CTA_START) */}
      {frame < 64 ? (
        <StageViewport accentColor="#EF4444" visible>
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${hookZoom})`,
              transformOrigin: '50% 65%',
            }}
          >
            <LivePaidAdCollisionCard width={876} height={956} />
          </div>
        </StageViewport>
      ) : (
        <DesktopWorkbenchStage
          accentColor={isRescued ? '#34D399' : '#3B82F6'}
          visible={frame < CTA_START}
          previewThumbSrc={previewThumb}
          previewCaption={isRescued ? '✓ LIVE SAFE PREVIEW' : '✕ LIVE CLASH PREVIEW'}
          previewSafe={isRescued}
          metric1Label="ACTIVE OVERLAY MASK"
          metric1Value={
            frame < 196
              ? 'UNIVERSAL · 672px CTA'
              : frame < 226
                ? 'META ADS · 672px CTA'
                : 'TIKTOK + 20:9 · 300px'
          }
          metric2Label="FRAMING & AMBIENT PAD"
          metric2Value={isRescued ? '✓ BLUR PAD · 0.61×' : 'COVER CROP · 1.00×'}
          footerPill="6 Ratios · TikTok, Reels, Meta, Shorts & 16:9"
          keyframes={[
            // Start zoomed onto the ad canvas showing the red collision mask!
            clampBrowserCam(64, 1.66, 175, -60),
            // Pan smoothly to right sidebar (clamped: 0px black void, canvas still partially visible!)
            clampBrowserCam(142, 1.62, -268, 85),
            // Inspect TikTok + 20:9 collision on canvas
            clampBrowserCam(258, 1.68, 180, -45),
            // Pan to "+ Auto-Fit Safe" button (0px black void!)
            clampBrowserCam(334, 1.64, -276, -35),
            // Showcase glowing coral/amber blur-rescued ad inside green safe polygon!
            clampBrowserCam(392, 1.72, 190, -15),
            // Pan to "↓ Export Clean Image" button
            clampBrowserCam(456, 1.64, -276, -150),
            // Hold final hero close-up on rescued creative (not tiny zoomed-out dashboard!)
            clampBrowserCam(524, 1.56, 160, -15),
          ]}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: 872 }}>
            <BrowserWindowFrame domain="safezonecrop.com" accentColor="#3B82F6" width={872}>
              <Img
                src={staticFile(activeCapture)}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </BrowserWindowFrame>
          </div>

          <AnimatedCursor
            visibleFromFrame={150}
            visibleUntilFrame={520}
            accentColor="#3B82F6"
            size={42}
            waypoints={[
              { atFrame: 150, x: 560, y: 290 },
              // 1) Click Meta Ads FIRST (matches spoken "Meta Ads" f=195..210!)
              { atFrame: 174, x: PT_META_ADS.x, y: PT_META_ADS.y, clickAtFrame: 196 },
              // 2) Click TikTok SECOND (matches spoken "or TikTok" f=219..235!)
              { atFrame: 208, x: PT_TIKTOK.x, y: PT_TIKTOK.y, clickAtFrame: 226 },
              // 3) Click "+ Auto-Fit Safe" dead-center in TikTok mode (cy=381)!
              { atFrame: 340, x: PT_AUTO_FIT_TIKTOK.x, y: PT_AUTO_FIT_TIKTOK.y, clickAtFrame: 364 },
              // 4) Click "↓ Export Clean Image"
              { atFrame: 458, x: PT_EXPORT_CLEAN.x, y: PT_EXPORT_CLEAN.y, clickAtFrame: 482 },
            ]}
          />
        </DesktopWorkbenchStage>
      )}

      {/* BAND 3: Word-by-Word Kinetic Captions */}
      <SafeZoneAudioAndCaptions
        manifest={manifest}
        sfxCues={SFX_CUES}
        accentColor="#3B82F6"
        accentTextColor="#FFFFFF"
        ctaAtFrame={CTA_START}
      />

      <DynamicEndCardClose
        domain="safezonecrop.com"
        tagline="6-Ratio Safe-Zone Cropper & .MP4 Verifier"
        badges={['100% Free', 'Zero Upload', 'No Watermark']}
        accentColor="#3B82F6"
        atFrame={CTA_START}
        backdropSrc="captures/safezonecrop/v2-crop-tiktok209-after-2x.png"
      />
    </AbsoluteFill>
  );
};
