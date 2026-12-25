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
  CameraRig,
  REEL_SAFE_ZONE,
  SPRING_PRESETS,
  SplitScannerWipe,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './02-split-shock-audio-manifest.json';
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
const CTA_START = manifest.totalFrames - 66; // 663..729

const PT_AUTO_FIT = deskPt(1214, 437);

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'whoosh', volume: 0.54 },
  { at: 58, sfx: 'whoosh', volume: 0.48 },
  { at: 115, sfx: 'pop', volume: 0.56 },
  { at: 158, sfx: 'buzzer', volume: 0.5 },
  { at: 236, sfx: 'whoosh', volume: 0.48 },
  { at: 347, sfx: 'riser', volume: 0.52 },
  { at: 382, sfx: 'click', volume: 0.65 },
  { at: 388, sfx: 'ding', volume: 0.58 },
  { at: 422, sfx: 'whoosh', volume: 0.54 },
  { at: 492, sfx: 'shutter', volume: 0.52 },
  { at: 560, sfx: 'pop', volume: 0.52 },
  { at: 584, sfx: 'pop', volume: 0.52 },
  { at: 608, sfx: 'ding', volume: 0.56 },
  { at: CTA_START, sfx: 'whoosh', volume: 0.55 },
  { at: CTA_START + 28, sfx: 'click', volume: 0.55 },
  { at: CTA_START + 48, sfx: 'ding', volume: 0.55 },
];

export const SafeZoneSplitShock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Act 1 split wipe: 52% -> 26% -> 58% so BOTH sides of the ad creative are clearly visible on Frame 1 (f=15)!
  const act1SplitRatio =
    frame < 58
      ? interpolate(frame, [0, 58], [0.54, 0.24], { extrapolateRight: 'clamp' })
      : interpolate(frame, [58, 114], [0.24, 0.58], { extrapolateRight: 'clamp' });

  // Act 3b (420..558): Full-stage Laser Rescue Sweep after showing real 1-click Auto-Fit in product UI (347..419)!
  const act3Wipe =
    frame < 492
      ? interpolate(frame, [420, 488], [0.1, 0.94], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [492, 555], [0.1, 0.94], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const metaPxCount = Math.round(
    interpolate(frame, [120, 198], [120, 672], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const tiktokPxCount = Math.round(
    interpolate(frame, [238, 304], [60, 300], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const fanCard1 = frame >= 560 ? spring({ frame: frame - 560, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const fanCard2 = frame >= 568 ? spring({ frame: frame - 568, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const fanCard3 = frame >= 576 ? spring({ frame: frame - 576, fps, config: SPRING_PRESETS.uiCard }) : 0;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 30%, #0E2B26 0%, #05090F 76%)',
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
            background: '#10B981',
            boxShadow: '0 0 16px #10B981',
          }}
        />
      </div>

      {/* BAND 1 (y = 164..296px): Non-Overlapping Scoreboard Header */}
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
          <div
            style={{
              padding: '18px 24px',
              borderRadius: 22,
              background: 'rgba(15, 23, 42, 0.95)',
              border: `2.5px solid ${frame < 386 ? '#F59E0B' : '#10B981'}`,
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
                  color: frame < 386 ? '#FCD34D' : '#6EE7B7',
                  letterSpacing: '0.05em',
                }}
              >
                {frame < 115
                  ? 'BEFORE VS. AFTER · PAID AD SAFE-ZONE TEST'
                  : frame < 347
                    ? 'META 672PX BOTTOM VS. TIKTOK 300PX RIGHT'
                    : 'SAFEZONECROP.COM · 1-CLICK BLUR RESCUE'}
              </div>
              <div style={{ fontSize: 25, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
                {frame < 386
                  ? 'Why Vertical Ads Lose 50% of Day-1 Clicks'
                  : '✓ Every Headline & Promo Code Inside Green Safe Box'}
              </div>
            </div>
            <span
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                background: frame < 386 ? '#78350F' : '#065F46',
                color: '#FFFFFF',
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              {frame < 386 ? 'AUDIT' : 'FIXED ✓'}
            </span>
          </div>
        </div>
      ) : null}

      {/* ACT 3A (347..419): Show Real safezonecrop.com Workbench Clicking "✦ Auto-Fit Safe"! */}
      {frame >= 347 && frame < 420 ? (
        <DesktopWorkbenchStage
          accentColor={frame >= 386 ? '#10B981' : '#F59E0B'}
          visible
          previewThumbSrc={
            frame < 386
              ? 'captures/safezonecrop/v2-crop-meta-before-2x.png'
              : 'captures/safezonecrop/v2-crop-meta-after-2x.png'
          }
          previewCaption={frame < 386 ? '✕ BEFORE AUTO-FIT' : '✓ 1-CLICK BLUR PAD'}
          previewSafe={frame >= 386}
          metric1Label="META PAID AD OVERLAY"
          metric1Value={frame < 386 ? '672 px CTA CLASH' : '950 × 979 SAFE ✓'}
          metric2Label="1-CLICK RESCUE ENGINE"
          metric2Value={frame < 386 ? 'CLICK ✦ AUTO-FIT' : '✓ AMBIENT BLUR 0.71×'}
          footerPill="Sweeps Every Platform Mask & Rescues in 1 Click"
          keyframes={[
            clampBrowserCam(347, 1.62, -268, -25),
            clampBrowserCam(392, 1.66, 175, -15),
          ]}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: 872 }}>
            <BrowserWindowFrame domain="safezonecrop.com" accentColor="#10B981" width={872}>
              <Img
                src={staticFile(
                  frame < 386
                    ? 'captures/safezonecrop/v2-desk-meta-before-2x.png'
                    : 'captures/safezonecrop/v2-desk-meta-after-blur-2x.png',
                )}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </BrowserWindowFrame>
          </div>

          <AnimatedCursor
            visibleFromFrame={352}
            visibleUntilFrame={416}
            accentColor="#10B981"
            size={42}
            waypoints={[
              { atFrame: 352, x: 640, y: 310 },
              { atFrame: 364, x: PT_AUTO_FIT.x, y: PT_AUTO_FIT.y - 4, clickAtFrame: 382 },
            ]}
          />
        </DesktopWorkbenchStage>
      ) : (
        /* ACTS 1, 2, 3B, 4 inside Clipped Visual Stage */
        <StageViewport accentColor="#10B981" visible={frame < CTA_START}>
          <CameraRig
            background="radial-gradient(circle at 50% 42%, #0D2824 0%, #060A10 78%)"
            keyframes={[
              { atFrame: 0, zoom: 1.0, panX: 0, panY: 0 },
              { atFrame: 48, zoom: 1.03, panX: 6, panY: 0 },
              { atFrame: 115, zoom: 1.0, panX: 0, panY: 0 },
              { atFrame: 236, zoom: 1.03, panX: 0, panY: -6 },
              { atFrame: 420, zoom: 1.0, panX: 0, panY: 0 },
              { atFrame: 492, zoom: 1.03, panX: -5, panY: 0 },
              { atFrame: 559, zoom: 1.0, panX: 0, panY: 0 },
            ]}
          >
            {/* ACT 1 (0..114): BEFORE (Real Sponsored Ad UI Collision) on Left | AFTER (715x868 Rescue) on Right! */}
            {frame < 115 ? (
              <div
                style={{
                  position: 'absolute',
                  top: 36,
                  left: 20,
                  width: 836,
                  height: 884,
                  borderRadius: 26,
                  overflow: 'hidden',
                  border: '2px solid rgba(255,255,255,0.18)',
                  boxShadow: '0 28px 72px rgba(0,0,0,0.6)',
                }}
              >
                {/* Right Base Layer: Pure 9:16 Rescued Canvas Crop (`v3-canvas-home-after-2x.png` — ZERO black pillarbox bars!) */}
                <Img
                  src={staticFile('captures/safezonecrop/v3-canvas-home-after-2x.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />

                {/* Left Clipped Layer: Recognizable Live Sponsored Shop Now Collision (`BEFORE`) */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: Math.round(act1SplitRatio * 836),
                    overflow: 'hidden',
                  }}
                >
                  <LivePaidAdCollisionCard width={836} height={884} />
                </div>

                {/* Glowing Emerald Laser Scanner Beam */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: Math.round(act1SplitRatio * 836) - 3,
                    width: 6,
                    background: '#10B981',
                    boxShadow: '0 0 28px 6px #10B981',
                  }}
                />

                {act1SplitRatio > 0.24 ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: 18,
                      left: 18,
                      padding: '8px 16px',
                      borderRadius: 12,
                      background: 'rgba(220, 38, 38, 0.95)',
                      color: '#FFFFFF',
                      fontWeight: 900,
                      fontSize: 20,
                    }}
                  >
                    ✕ BEFORE: CTA BURIED
                  </div>
                ) : null}

                {act1SplitRatio < 0.76 ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: 18,
                      right: 18,
                      padding: '8px 16px',
                      borderRadius: 12,
                      background: '#10B981',
                      color: '#06130E',
                      fontWeight: 900,
                      fontSize: 20,
                    }}
                  >
                    ✓ SAFE 715×868 PX
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* ACT 2 (115..346): 2-Column Portrait Battle (`objectFit: contain` -> ZERO sliced headlines or SAVE40!) */}
            {frame >= 115 && frame < 347 ? (
              <div
                style={{
                  position: 'absolute',
                  top: 28,
                  left: 20,
                  width: 836,
                  height: 900,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 18,
                }}
              >
                {/* Left Portrait Card: Meta Sponsored 672px Bottom Drawer */}
                <div
                  style={{
                    borderRadius: 24,
                    overflow: 'hidden',
                    border: '3px solid #EF4444',
                    background: '#07090E',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      padding: '14px 16px',
                      background: 'rgba(185, 28, 28, 0.95)',
                      color: '#FFFFFF',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#FECACA' }}>META SPONSORED CTA</div>
                    <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>-{metaPxCount} PX BOTTOM</div>
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden', position: 'relative', padding: 8 }}>
                    <Img
                      src={staticFile('captures/safezonecrop/v3-canvas-meta-before-2x.png')}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                        transform: `scale(${interpolate(frame, [115, 346], [0.97, 1.03], { extrapolateRight: 'clamp' })})`,
                      }}
                    />
                  </div>
                </div>

                {/* Right Portrait Card: TikTok 300px Right Action Rail */}
                <div
                  style={{
                    borderRadius: 24,
                    overflow: 'hidden',
                    border: '3px solid #F59E0B',
                    background: '#07090E',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      padding: '14px 16px',
                      background: 'rgba(217, 119, 6, 0.96)',
                      color: '#0B0F17',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 900 }}>TIKTOK + 20:9 CLIP</div>
                    <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>-{tiktokPxCount} PX RIGHT</div>
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden', position: 'relative', padding: 8 }}>
                    <Img
                      src={staticFile('captures/safezonecrop/v3-canvas-tiktok209-before-2x.png')}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                        transform: `scale(${interpolate(frame, [115, 346], [0.97, 1.03], { extrapolateRight: 'clamp' })})`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ACT 3B (420..558): Laser Rescue Sweep (`HookAndCtaOverlays` auto-hides red tag past 78%!) */}
            {frame >= 420 && frame < 559 ? (
              <div style={{ position: 'absolute', top: 36, left: 20 }}>
                <SplitScannerWipe
                  beforeSrc={
                    frame < 492
                      ? 'captures/safezonecrop/v3-canvas-meta-before-2x.png'
                      : 'captures/safezonecrop/v3-canvas-tiktok209-before-2x.png'
                  }
                  afterSrc={
                    frame < 492
                      ? 'captures/safezonecrop/v3-canvas-meta-after-2x.png'
                      : 'captures/safezonecrop/v3-canvas-tiktok209-after-2x.png'
                  }
                  beforeLabel={frame < 492 ? '✕ 672PX CTA CLASH' : '✕ 20:9 EDGE CLIP'}
                  afterLabel={frame < 492 ? '✓ SAFE 950×979 PX' : '✓ SAFE 672×1020 PX'}
                  wipeProgress={act3Wipe}
                  revealAfterLeftToRight={true}
                  objectPosition="contain"
                  accentColor="#10B981"
                  width={836}
                  height={884}
                />
              </div>
            ) : null}

            {/* ACT 4 (559..CTA_START): Uncropped 2-Up 9:16 Portrait Row + Full-Width 16:9 YouTube Card! */}
            {frame >= 559 && frame < CTA_START ? (
              <div
                style={{
                  position: 'absolute',
                  top: 22,
                  left: 20,
                  width: 836,
                  height: 912,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, height: 556 }}>
                  {[
                    {
                      title: '✓ Meta 9:16 Blur-Pad',
                      img: 'captures/safezonecrop/v2-crop-meta-after-2x.png',
                      p: fanCard1,
                    },
                    {
                      title: '✓ TikTok + 20:9 Safe',
                      img: 'captures/safezonecrop/v2-crop-tiktok209-after-2x.png',
                      p: fanCard2,
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      style={{
                        transform: `translateY(${(1 - item.p) * 60}px) scale(${0.92 + item.p * 0.08})`,
                        opacity: item.p,
                        borderRadius: 22,
                        overflow: 'hidden',
                        border: '2.5px solid #10B981',
                        background: '#07090E',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div
                        style={{
                          padding: '10px 14px',
                          background: '#064E3B',
                          color: '#A7F3D0',
                          fontSize: 19,
                          fontWeight: 800,
                          textAlign: 'center',
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ flex: 1, padding: 8, overflow: 'hidden' }}>
                        <Img
                          src={staticFile(item.img)}
                          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Full-Width 16:9 YouTube Card (`objectFit: contain` -> 100% of FREE TEMPLATE + 1:24:05 visible!) */}
                <div
                  style={{
                    flex: 1,
                    transform: `translateY(${(1 - fanCard3) * 60}px) scale(${0.94 + fanCard3 * 0.06})`,
                    opacity: fanCard3,
                    borderRadius: 22,
                    overflow: 'hidden',
                    border: '2.5px solid #10B981',
                    background: '#07090E',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      padding: '10px 18px',
                      background: '#064E3B',
                      color: '#A7F3D0',
                      fontSize: 20,
                      fontWeight: 800,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>✓ YouTube 16:9 Duration Safe + &lt;1.95 MB Byte Guard</span>
                    <span>1920×1080</span>
                  </div>
                  <div style={{ flex: 1, padding: 6, overflow: 'hidden' }}>
                    <Img
                      src={staticFile('captures/safezonecrop/v2-crop-yt-after-2x.png')}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </CameraRig>
        </StageViewport>
      )}

      {/* BAND 3: Word-by-Word Kinetic Captions */}
      <SafeZoneAudioAndCaptions
        manifest={manifest}
        sfxCues={SFX_CUES}
        accentColor="#10B981"
        accentTextColor="#04130D"
        ctaAtFrame={CTA_START}
      />

      <DynamicEndCardClose
        domain="safezonecrop.com"
        tagline="Stop Losing Paid Clicks to Platform UI Overlays"
        badges={['6 Ratios', '1-Click Blur Pad', '100% Free']}
        accentColor="#10B981"
        atFrame={CTA_START}
      />
    </AbsoluteFill>
  );
};
