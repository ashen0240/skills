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
  RedXStamp,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './05-anti-paywall-audio-manifest.json';
import {
  DesktopWorkbenchStage,
  DynamicEndCardClose,
  STAGE_BOUNDS,
  SafeZoneAudioAndCaptions,
  StageViewport,
  clampBrowserCam,
  deskPt,
  type SfxCue,
} from './SafeZoneReelAudioAndCta';

const manifest = manifestJson as ReelAudioManifest;
const CTA_START = manifest.totalFrames - 66; // 763..829

// Exact CDP-calibrated desktop buttons inside top 550px BrowserWindowFrame (width=872, top=0)
const PT_SCRUB_START = deskPt(370, 697); // Left side of video timeline range track
const PT_SCRUB_END = deskPt(482, 697);   // Right side of video timeline range track
const PT_COPY_NLE = deskPt(1209, 654);   // "Copy NLE Recipe"
const PT_GUIDE_PNG = deskPt(1088, 697);  // "Guide PNG" ("or download transparent guides free")

const SFX_CUES: readonly SfxCue[] = [
  { at: 4, sfx: 'pop', volume: 0.5 },
  { at: 92, sfx: 'pop', volume: 0.54 },
  { at: 132, sfx: 'buzzer', volume: 0.62 },
  { at: 136, sfx: 'shutter', volume: 0.56 },
  { at: 160, sfx: 'pop', volume: 0.52 },
  { at: 200, sfx: 'whoosh', volume: 0.6 },
  { at: 256, sfx: 'ding', volume: 0.58 },
  { at: 408, sfx: 'whoosh', volume: 0.5 },
  { at: 532, sfx: 'click', volume: 0.65 },
  { at: 536, sfx: 'ding', volume: 0.58 },
  { at: 596, sfx: 'click', volume: 0.62 },
  { at: 600, sfx: 'pop', volume: 0.54 },
  { at: 653, sfx: 'whoosh', volume: 0.52 },
  { at: 694, sfx: 'ding', volume: 0.55 },
  { at: CTA_START, sfx: 'whoosh', volume: 0.55 },
  { at: CTA_START + 28, sfx: 'click', volume: 0.55 },
  { at: CTA_START + 48, sfx: 'ding', volume: 0.55 },
];

export const SafeZoneAntiPaywall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Act 1 Beat 1 (0..91): Cloud upload progress climbing 18% -> 100% (no $19 spoiler yet!)
  const cloudUploadPct = Math.round(
    interpolate(frame, [0, 90], [18, 100], { extrapolateRight: 'clamp' }),
  );
  const uploadedMb = Math.round((cloudUploadPct / 100) * 640);

  // Act 1 Beat 2 (92..199): Paywall modal pops open at 100% upload, then dims cleanly at f=132 behind RedXStamp!
  const paywallModalPop =
    frame >= 92
      ? spring({ frame: frame - 92, fps, config: SPRING_PRESETS.uiCard })
      : 0;
  const taxPillPop =
    frame >= 158
      ? spring({ frame: frame - 158, fps, config: SPRING_PRESETS.wordBounce })
      : 0;

  const nleCardSpring =
    frame >= 534
      ? spring({ frame: frame - 534, fps, config: SPRING_PRESETS.uiCard })
      : 0;

  // Live animated .MP4 scrubbing timecode (01.20s -> 09.85s / 15.00s) across f=408..488!
  const scrubSec = interpolate(frame, [412, 452, 488], [1.2, 9.85, 4.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scrubThumbRatio = scrubSec / 15.0;

  const liveCapture =
    frame < 408
      ? 'captures/safezonecrop/v2-desk-home-after-2x.png'
      : frame < 534
        ? 'captures/safezonecrop/v2-desk-mp4-before-copy-2x.png'
        : 'captures/safezonecrop/v2-desk-mp4-after-copy-2x.png';

  const rec1 = frame >= 655 ? spring({ frame: frame - 655, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const rec2 = frame >= 676 ? spring({ frame: frame - 676, fps, config: SPRING_PRESETS.uiCard }) : 0;
  const rec3 = frame >= 698 ? spring({ frame: frame - 698, fps, config: SPRING_PRESETS.uiCard }) : 0;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 30%, #0F2B27 0%, #05090F 76%)',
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

      {/* BAND 1 (y = 160..298px): Synchronized Non-Overlapping Top Header Across All 4 Acts! */}
      {frame < CTA_START ? (
        <div
          style={{
            position: 'absolute',
            top: REEL_SAFE_ZONE.top,
            left: STAGE_BOUNDS.left,
            width: STAGE_BOUNDS.width,
            zIndex: 78,
          }}
        >
          {frame < 200 ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(127, 29, 29, 0.94)',
                border: '2.5px solid #EF4444',
                color: '#FFFFFF',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#FCA5A5', letterSpacing: '0.05em' }}>
                  {frame < 92 ? 'UPLOADING PRIVATE CLIENT .MP4…' : 'BAIT-AND-SWITCH WATERMARK WALL'}
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                  {frame < 92
                    ? `☁ Sending client_campaign_v4.mp4 (${uploadedMb} MB)…`
                    : '✕ Export Locked Behind $19/mo Paywall'}
                </div>
              </div>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: 12,
                  background: '#991B1B',
                  fontSize: 19,
                  fontWeight: 900,
                }}
              >
                {frame < 92 ? `${cloudUploadPct}%` : '$19/MO'}
              </span>
            </div>
          ) : frame >= 534 && frame < 588 ? (
            /* Compact 3-NLE Transform Recipe Card (f=534..587) */
            <div
              style={{
                transform: `scale(${0.92 + nleCardSpring * 0.08})`,
                padding: '14px 22px',
                borderRadius: 22,
                background: 'rgba(15, 23, 42, 0.97)',
                border: '2.5px solid #10B981',
                color: '#F8FAFC',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 18.5,
                fontWeight: 700,
                lineHeight: 1.38,
                boxShadow: '0 20px 46px rgba(0,0,0,0.65)',
              }}
            >
              <div style={{ color: '#6EE7B7', fontWeight: 900, marginBottom: 2 }}>
                ✓ COPIED 3-NLE TRANSFORM RECIPE TO CLIPBOARD:
              </div>
              <div>Premiere Pro: Scale 50.0% · Pos (540, 769 px) · Blur V1</div>
              <div>DaVinci Resolve (+Y): Zoom 0.500 · Pan (0, +191 px)</div>
            </div>
          ) : (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(6, 78, 59, 0.95)',
                border: '2.5px solid #34D399',
                color: '#ECFDF5',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7', letterSpacing: '0.05em' }}>
                  {frame < 408
                    ? '🔒 0 BYTES UPLOADED · STRICT CSP ENFORCED'
                    : frame < 588
                      ? 'LOCAL 2 GB .MP4 TIMELINE SCRUBBER'
                      : frame < 653
                        ? 'RESOLUTION-MATCHED OVERLAY TEMPLATES'
                        : 'SIDE-BY-SIDE PRIVACY & PRICE RECEIPT'}
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                  {frame < 408
                    ? '✓ 100% Local Browser RAM · No Login Wall'
                    : frame < 588
                      ? `✓ Scrubbing Local .MP4 (${scrubSec.toFixed(2)}s / 15.00s)`
                      : frame < 653
                        ? '✓ Free Transparent Safe-Zone Guide PNGs'
                        : '✓ Cloud Subscriptions vs. SafeZoneCrop.com'}
                </div>
              </div>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: 12,
                  background: '#10B981',
                  color: '#04130D',
                  fontSize: 19,
                  fontWeight: 900,
                }}
              >
                $0 FREE
              </span>
            </div>
          )}
        </div>
      ) : null}

      {/* BAND 2: Act 1 Multi-Beat Paywall Trap (0..199) -> Act 2/3 Workbench (200..652) -> Act 4 Full Receipt (653..762) */}
      {frame < 200 ? (
        <StageViewport accentColor="#EF4444" visible>
          {/* Dimmed & Blurred Underlying Trap UI once RedXStamp slams at f=132 -> ZERO text-on-text clash! */}
          <div
            style={{
              width: '100%',
              height: '100%',
              boxSizing: 'border-box',
              padding: '32px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: frame >= 132 ? 0.26 : 1,
              filter: frame >= 132 ? 'blur(5px)' : 'none',
            }}
          >
            {/* Top Cloud Upload Card */}
            <div
              style={{
                padding: '28px 30px',
                borderRadius: 24,
                background: '#1E293B',
                border: '2.5px solid rgba(239, 68, 68, 0.55)',
                color: '#F8FAFC',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 800, color: '#F87171' }}>
                <span>☁ GENERIC CLOUD VIDEO CROPPER</span>
                <span>REMOTE AWS BUCKET</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 10 }}>
                Uploading client_campaign_v4.mp4… {cloudUploadPct}%
              </div>
              <div style={{ fontSize: 19, fontWeight: 700, color: '#94A3B8', marginTop: 4 }}>
                Transferred {uploadedMb} MB / 640 MB of unreleased client footage
              </div>
              <div style={{ height: 16, borderRadius: 999, background: '#0F172A', overflow: 'hidden', marginTop: 16 }}>
                <div style={{ width: `${cloudUploadPct}%`, height: '100%', background: '#EF4444' }} />
              </div>
            </div>

            {/* Bottom Preview / Surprise $19 Paywall Gate popping at f=92! */}
            <div
              style={{
                flex: 1,
                marginTop: 22,
                borderRadius: 26,
                overflow: 'hidden',
                position: 'relative',
                border: '2.5px dashed #64748B',
                background: '#0B0E14',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile('captures/safezonecrop/asset-summer-drop-ad.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 0.42,
                  filter: 'blur(4px)',
                  transform: `scale(${interpolate(frame, [0, 92], [1.0, 1.14], { extrapolateRight: 'clamp' })})`,
                }}
              />
              {frame < 92 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${interpolate(frame, [0, 91], [8, 88], { extrapolateRight: 'clamp' })}%`,
                    height: 6,
                    background: '#EF4444',
                    boxShadow: '0 0 28px 6px #EF4444',
                  }}
                />
              ) : null}

              {frame < 92 ? (
                <div
                  style={{
                    position: 'absolute',
                    padding: '18px 28px',
                    borderRadius: 18,
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1.5px solid rgba(255,255,255,0.2)',
                    color: '#E2E8F0',
                    fontSize: 24,
                    fontWeight: 800,
                  }}
                >
                  ⏳ Processing remote cloud preview…
                </div>
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 28,
                    transform: `scale(${0.86 + paywallModalPop * 0.14})`,
                    borderRadius: 24,
                    background: 'rgba(15, 23, 42, 0.96)',
                    border: '3px solid #EF4444',
                    padding: 32,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 18,
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#FCA5A5' }}>
                    🔒 GIANT WATERMARK APPLIED TO EXPORT
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
                    Upgrade to Cloud Pro to Download Clean Video
                  </div>
                  <div
                    style={{
                      padding: '18px 36px',
                      borderRadius: 16,
                      background: '#EF4444',
                      color: '#FFFFFF',
                      fontSize: 30,
                      fontWeight: 900,
                    }}
                  >
                    Remove Watermark — $19 / month
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clean Unobstructed Stamp Overlay Layer Over Dimmed Backdrop! */}
          <RedXStamp label="PAYWALL TRAP" atFrame={132} />

          {frame >= 158 ? (
            <div
              style={{
                position: 'absolute',
                top: 525,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                transform: `scale(${taxPillPop})`,
                zIndex: 75,
              }}
            >
              <div
                style={{
                  padding: '16px 30px',
                  borderRadius: 18,
                  background: '#0F172A',
                  border: '2.5px solid #F87171',
                  color: '#FEE2E2',
                  fontSize: 26,
                  fontWeight: 900,
                  boxShadow: '0 20px 44px rgba(0,0,0,0.7)',
                }}
              >
                ✕ $228/yr Tax + Private Client Video Leaked
              </div>
            </div>
          ) : null}
        </StageViewport>
      ) : frame < 653 ? (
        /* ACT 2 & 3 (200..652): Clamped Split-Deck Workbench + Real Animated .MP4 Scrubber + NLE + Guide PNG! */
        <DesktopWorkbenchStage
          accentColor="#10B981"
          visible
          previewThumbSrc={
            frame < 408
              ? 'captures/safezonecrop/v2-crop-home-after-2x.png'
              : 'captures/safezonecrop/v2-crop-mp4-after-2x.png'
          }
          previewCaption={frame < 408 ? '✓ 100% LOCAL RAM' : `▶ ${scrubSec.toFixed(2)}s / 15.00s`}
          previewSafe
          metric1Label={frame < 408 ? 'NETWORK UPLOAD BYTES' : 'LOCAL .MP4 TIMELINE'}
          metric1Value={frame < 408 ? '0 BYTES (LOCAL RAM)' : `${scrubSec.toFixed(2)}s / 15.00s`}
          metric2Label={frame < 588 ? '3-NLE TRANSFORM' : 'TRANSPARENT OVERLAY'}
          metric2Value={frame < 588 ? 'PREMIERE + RESOLVE' : '1080×1920 GUIDE PNG'}
          footerPill="2 GB .MP4 Scrubber · NLE Coordinates · Guide PNGs"
          keyframes={[
            // Clamped TopBar zoom: 0px decapitated URL bar or traffic lights!
            clampBrowserCam(200, 1.44, 110, 90),
            clampBrowserCam(320, 1.52, 140, -15),
            // Act 3a (408..490): Zoom onto live animated .MP4 canvas + scrubber bar!
            clampBrowserCam(408, 1.46, 125, -135),
            // Act 3b (492..652): Clamped right-bottom dock with max up-pan so Guide PNG cursor is 100% visible!
            clampBrowserCam(492, 1.58, -240, -162),
          ]}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: 872 }}>
            <BrowserWindowFrame domain="safezonecrop.com" accentColor="#10B981" width={872}>
              <Img
                src={staticFile(liveCapture)}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />

              {/* Live Animated .MP4 Frame Preview + Scrubber Playhead (f=408..492 — BOTH video frame AND playhead move!) */}
              {frame >= 408 && frame < 495 ? (
                <>
                  {/* Animated video frame shift + live timecode HUD inside the 9:16 preview stage! */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 242,
                      top: 158,
                      width: 126,
                      height: 88,
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: `linear-gradient(${Math.round(110 + scrubSec * 14)}deg, #10B981 0%, #3B82F6 55%, #8B5CF6 100%)`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#0F172A',
                      fontWeight: 900,
                      fontSize: 11,
                      boxShadow: 'inset 0 0 14px rgba(0,0,0,0.28)',
                    }}
                  >
                    <div>FRAME {Math.round(scrubSec * 30)}</div>
                    <div style={{ fontSize: 13, marginTop: 2 }}>{scrubSec.toFixed(2)}s</div>
                  </div>

                  {/* Single-line crisp timecode badge over `▶ 4.20s / 15.00s` (whiteSpace: nowrap!) */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 148,
                      top: 461,
                      width: 92,
                      height: 24,
                      borderRadius: 5,
                      background: '#171E2E',
                      border: '1px solid #3B82F6',
                      color: '#93C5FD',
                      fontSize: 9.5,
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ▶ {scrubSec.toFixed(1)}s / 15.0s
                  </div>

                  {/* Live moving scrubber track positioned cleanly to the right of `<1f` button (`left: 278, width: 144`)! */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 278,
                      top: 465,
                      width: 144,
                      height: 16,
                      background: '#0B0E14',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: 5,
                        borderRadius: 999,
                        background: '#1E293B',
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          width: `${scrubThumbRatio * 100}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: '#3B82F6',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: -5,
                          left: `calc(${scrubThumbRatio * 100}% - 7px)`,
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          background: '#60A5FA',
                          border: '2px solid #FFFFFF',
                          boxShadow: '0 0 10px #3B82F6',
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : null}
            </BrowserWindowFrame>
          </div>

          <AnimatedCursor
            visibleFromFrame={412}
            visibleUntilFrame={638}
            accentColor="#10B981"
            size={40}
            waypoints={[
              // Include +55px BrowserWindowFrame header offset -> y = 524 lands dead-center on the scrubber thumb!
              { atFrame: 412, x: 286, y: 524 },
              { atFrame: 452, x: 372, y: 524 },
              { atFrame: 486, x: 318, y: 524 },
              { atFrame: 494, x: PT_COPY_NLE.x, y: PT_COPY_NLE.y, clickAtFrame: 532 },
              { atFrame: 576, x: PT_GUIDE_PNG.x, y: PT_GUIDE_PNG.y - 14, clickAtFrame: 596 },
            ]}
          />
        </DesktopWorkbenchStage>
      ) : (
        /* ACT 4 (653..CTA_START): Full-Height 3-Card Receipt Comparison (ZERO 440px blank void!) */
        <StageViewport accentColor="#10B981" visible={frame < CTA_START}>
          <div
            style={{
              width: '100%',
              height: '100%',
              boxSizing: 'border-box',
              padding: '28px 26px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div
              style={{
                transform: `translateX(${(1 - rec1) * -80}px)`,
                opacity: rec1,
                padding: '26px 28px',
                borderRadius: 24,
                background: 'rgba(127, 29, 29, 0.42)',
                border: '2.5px solid #EF4444',
                color: '#FECACA',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 900, color: '#F87171' }}>
                <span>✕ CLOUD VIDEO CROPPER SUBSCRIPTIONS</span>
                <span>$19 / MO</span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, marginTop: 10, lineHeight: 1.3 }}>
                Uploads Private Client .MP4s · Login Wall · Forced Watermark Tax
              </div>
            </div>

            <div
              style={{
                transform: `translateX(${(1 - rec2) * 80}px)`,
                opacity: rec2,
                padding: '28px 30px',
                borderRadius: 26,
                background: 'rgba(6, 78, 59, 0.88)',
                border: '3px solid #10B981',
                color: '#ECFDF5',
                boxShadow: '0 24px 60px rgba(16, 185, 129, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 900, color: '#6EE7B7' }}>
                  <span>✓ SAFEZONECROP.COM</span>
                  <span>$0 FOREVER FREE</span>
                </div>
                <div style={{ fontSize: 30, fontWeight: 900, marginTop: 10, lineHeight: 1.28 }}>
                  100% Local Browser RAM · 0 Bytes Uploaded · No Account Required
                </div>
              </div>

              <div
                style={{
                  padding: '16px 20px',
                  borderRadius: 18,
                  background: 'rgba(15, 23, 42, 0.78)',
                  border: '1.5px solid rgba(52, 211, 153, 0.4)',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#A7F3D0',
                  lineHeight: 1.45,
                }}
              >
                <div>✓ TikTok · IG Reels · Meta Ads · Shorts · YouTube 16:9</div>
                <div>✓ Instant Slack QA Proofs + High-Chroma &lt;1.95 MB JPEG</div>
                <div>✓ Premiere Pro, DaVinci Resolve &amp; CapCut Transform Math</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                {[
                  ['2 GB .MP4', 'Instant Scrub'],
                  ['3-NLE MATH', 'Premiere/Resolve'],
                  ['GUIDE PNG', '6 Pro Ratios'],
                ].map(([title, sub]) => (
                  <div
                    key={title}
                    style={{
                      padding: '16px 14px',
                      borderRadius: 16,
                      background: 'rgba(15, 23, 42, 0.72)',
                      border: '1.5px solid rgba(52, 211, 153, 0.45)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 21, fontWeight: 900, color: '#34D399' }}>{title}</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: '#CBD5E1', marginTop: 4 }}>{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                transform: `translateY(${(1 - rec3) * 40}px)`,
                opacity: rec3,
                padding: '22px 26px',
                borderRadius: 20,
                background: 'rgba(15, 23, 42, 0.94)',
                border: '2px solid #34D399',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 22,
                fontWeight: 900,
                color: '#F8FAFC',
              }}
            >
              <span>🔒 Verified Strict CSP Zero-Upload Privacy</span>
              <span style={{ color: '#34D399' }}>100% CLIENT-SIDE</span>
            </div>
          </div>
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
        tagline="100% Browser-Local .MP4 & Image Safe-Zone Workbench"
        badges={['$0 Forever Free', 'No Login / No Cloud', 'Premiere + Resolve']}
        accentColor="#10B981"
        atFrame={CTA_START}
      />
    </AbsoluteFill>
  );
};
