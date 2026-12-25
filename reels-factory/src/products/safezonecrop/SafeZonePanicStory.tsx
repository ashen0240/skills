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
  CameraRig,
  REEL_SAFE_ZONE,
  SPRING_PRESETS,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './03-panic-story-audio-manifest.json';
import {
  DynamicEndCardClose,
  LivePaidAdCollisionCard,
  STAGE_BOUNDS,
  SafeZoneAudioAndCaptions,
  StageViewport,
  TouchTapIndicator,
  type SfxCue,
} from './SafeZoneReelAudioAndCta';

const manifest = manifestJson as ReelAudioManifest;
const CTA_START = manifest.totalFrames - 66; // 672..738

// Exact CDP-calibrated mobile button centers inside StageViewport (876x956):
// Inner 390x780 iPhone screen is 442x884 at innerLeft = 217, innerTop = 36 (scale = 442 / 390 = 1.133333).
function mobCenter(cx: number, cy: number): { x: number; y: number } {
  const s = 442 / 390;
  return {
    x: Math.round(217 + cx * s),
    y: Math.round(36 + cy * s),
  };
}

const TAP_PHONE_CLIP = mobCenter(195, 697); // "Phone Clip: Off" -> "✓ Phone 20:9"
const TAP_TAB2_FRAME = mobCenter(195, 599); // "2. Frame & Pad"
const TAP_AUTO_FIT = mobCenter(321, 649);   // "✦ Auto-Fit"
const TAP_QA_PROOF = mobCenter(337, 752);   // "QA Proof"
const TAP_SHARE_BTN = mobCenter(195, 502);  // Blue "Share / Save to Photos (1.47 MB)" button inside modal!

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'notification', volume: 0.65 },
  { at: 92, sfx: 'buzzer', volume: 0.48 },
  { at: 236, sfx: 'whoosh', volume: 0.52 },
  { at: 318, sfx: 'click', volume: 0.62 },
  { at: 348, sfx: 'click', volume: 0.58 },
  { at: 356, sfx: 'riser', volume: 0.48 },
  { at: 372, sfx: 'click', volume: 0.65 },
  { at: 376, sfx: 'ding', volume: 0.58 },
  { at: 426, sfx: 'click', volume: 0.62 },
  { at: 430, sfx: 'shutter', volume: 0.55 },
  { at: 462, sfx: 'click', volume: 0.6 },
  { at: 486, sfx: 'whoosh', volume: 0.52 },
  { at: 492, sfx: 'notification', volume: 0.6 },
  { at: 534, sfx: 'pop', volume: 0.52 },
  { at: 568, sfx: 'pop', volume: 0.52 },
  { at: 604, sfx: 'ding', volume: 0.58 },
  { at: CTA_START, sfx: 'whoosh', volume: 0.55 },
  { at: CTA_START + 28, sfx: 'click', volume: 0.55 },
  { at: CTA_START + 48, sfx: 'ding', volume: 0.55 },
];

export const SafeZonePanicStory: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Delay swap to f=384 AFTER the tap ripple at f=372 finishes on `[ ✦ Auto-Fit ]` (`cx=321`)!
  const phoneScreenSrc =
    frame < 318
      ? 'captures/safezonecrop/v2-mob-01-clip-off-2x.png'
      : frame < 348
        ? 'captures/safezonecrop/v2-mob-02-clip-209-2x.png'
        : frame < 384
          ? 'captures/safezonecrop/v2-mob-03-tab2-before-fit-2x.png'
          : frame < 426
            ? 'captures/safezonecrop/v2-mob-04-tab2-after-fit-2x.png'
            : 'captures/safezonecrop/v2-mob-05-qa-sheet-2x.png';

  const isRescued = frame >= 384;
  const inSlackThreadClose = frame >= 488;
  const phoneBorderColor = isRescued ? '#22C55E' : '#EF4444';

  const slack858In = spring({ frame, fps, config: SPRING_PRESETS.uiCard });
  const slack859In = inSlackThreadClose
    ? spring({ frame: frame - 488, fps, config: SPRING_PRESETS.uiCard })
    : 0;
  const react1 = frame >= 534 ? spring({ frame: frame - 534, fps, config: SPRING_PRESETS.wordBounce }) : 0;
  const react2 = frame >= 568 ? spring({ frame: frame - 568, fps, config: SPRING_PRESETS.wordBounce }) : 0;
  const bossReply = frame >= 604 ? spring({ frame: frame - 604, fps, config: SPRING_PRESETS.uiCard }) : 0;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 30%, #26143D 0%, #07060F 76%)',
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
            background: '#22C55E',
            boxShadow: '0 0 16px #22C55E',
          }}
        />
      </div>

      {/* BAND 1 (y = 160..298px): Strictly Non-Overlapping Slack 8:58 AM -> Mobile Action Pill -> Slack 8:59 AM */}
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
          {frame < 236 ? (
            <div
              style={{
                transform: `translateY(${(1 - slack858In) * -140}px)`,
                padding: '16px 22px',
                borderRadius: 24,
                background: 'rgba(15, 23, 42, 0.96)',
                border: '2.5px solid #EF4444',
                boxShadow: '0 20px 50px rgba(0,0,0,0.62)',
                color: '#F8FAFC',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 7,
                      background: '#611F69',
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    SLACK
                  </span>
                  <span style={{ fontSize: 21, fontWeight: 800 }}>Maya · Paid Social Lead</span>
                </div>
                <span style={{ fontSize: 19, fontWeight: 900, color: '#F87171' }}>8:58 AM</span>
              </div>
              <div style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.28, color: '#FEE2E2' }}>
                🚨 Pause Reels spend! Promo code &amp; sides are cut off on iPhone 20:9!
              </div>
            </div>
          ) : !inSlackThreadClose ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(15, 23, 42, 0.95)',
                border: `2.5px solid ${isRescued ? '#22C55E' : '#F59E0B'}`,
                boxShadow: '0 18px 42px rgba(0,0,0,0.55)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: isRescued ? '#86EFAC' : '#FCD34D',
                    letterSpacing: '0.05em',
                  }}
                >
                  {frame < 318
                    ? 'MOBILE SAFARI · NO PREMIERE NEEDED'
                    : frame < 384
                      ? 'TAP 20:9 CLIP → HIT ✦ AUTO-FIT'
                      : frame < 426
                        ? '1-TAP AUTO-FIT · SAFE 672×1020 PX'
                        : 'SHARE VERIFIED QA PROOF TO SLACK'}
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
                  {frame < 384
                    ? 'Open safezonecrop.com Right on iPhone'
                    : frame < 426
                      ? '✓ Rescued With Ambient Blur on Phone'
                      : '✓ Tap Share / Save QA Proof (1.47 MB)'}
                </div>
              </div>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: 12,
                  background: isRescued ? '#065F46' : '#78350F',
                  color: '#FFFFFF',
                  fontSize: 19,
                  fontWeight: 900,
                }}
              >
                {isRescued ? 'SAFE ✓' : '60s FIX'}
              </span>
            </div>
          ) : (
            <div
              style={{
                transform: `translateY(${(1 - slack859In) * -100}px)`,
                padding: '18px 24px',
                borderRadius: 24,
                background: 'rgba(6, 78, 59, 0.96)',
                border: '2.5px solid #34D399',
                boxShadow: '0 22px 54px rgba(0,0,0,0.65)',
                color: '#F8FAFC',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#6EE7B7', letterSpacing: '0.05em' }}>
                  SLACK · #PAID-SOCIAL-APPROVALS · 8:59 AM
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                  ✓ Verified QA Proof Sent · 0 Bytes Uploaded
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
                8:58 → 8:59
              </span>
            </div>
          )}
        </div>
      ) : null}

      {/* BAND 2 (y = 310..1266px): Centered iPhone 16 Pro With 3 Distinct Live Story Screens! */}
      <StageViewport accentColor="#22C55E" visible={frame < CTA_START}>
        <CameraRig
          background="radial-gradient(circle at 50% 42%, #241338 0%, #080710 78%)"
          keyframes={[
            // Keep entire 916px iPhone bezel inside 956px stage (zoom <= 1.02, panY = 0 -> ZERO top bezel clip!)
            { atFrame: 0, zoom: 1.0, panX: 0, panY: 0 },
            { atFrame: 60, zoom: 1.02, panX: 0, panY: 0 },
            { atFrame: 135, zoom: 1.02, panX: 0, panY: 0 },
            { atFrame: 236, zoom: 1.0, panX: 0, panY: 0 },
            { atFrame: 296, zoom: 1.02, panX: 0, panY: 0 },
            { atFrame: 384, zoom: 1.01, panX: 0, panY: 0 },
            { atFrame: 488, zoom: 1.0, panX: 0, panY: 0 },
            { atFrame: 560, zoom: 1.02, panX: 0, panY: 0 },
          ]}
        >
          {/* Centered iPhone 16 Pro Bezel (inner screen 442x884 at left=217, top=36) */}
          <div
            style={{
              position: 'absolute',
              left: 201,
              top: 20,
              width: 474,
              height: 916,
              boxSizing: 'border-box',
              padding: 12,
              borderRadius: 46,
              background: '#0F172A',
              border: `4px solid ${phoneBorderColor}`,
              boxShadow: `0 28px 72px rgba(0,0,0,0.72), 0 0 36px ${phoneBorderColor}33`,
            }}
          >
            <div
              style={{
                width: 442,
                height: 884,
                borderRadius: 34,
                overflow: 'hidden',
                position: 'relative',
                background: '#0B0E14',
              }}
            >
              {frame < 236 ? (
                /* SCREEN 1 (f=0..235): Broken Live Reels Ad Feed With "Shop Now" Crushing SAVE40! */
                <LivePaidAdCollisionCard width={442} height={884} />
              ) : !inSlackThreadClose ? (
                /* SCREEN 2 (f=236..487): Live Mobile Safari safezonecrop.com 2x UI! */
                <Img
                  src={staticFile(phoneScreenSrc)}
                  style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
                />
              ) : (
                /* SCREEN 3 (f=488..CTA_START): Full-Size Legible Slack #paid-social-approvals Thread + Boss Approval! */
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    boxSizing: 'border-box',
                    padding: '22px 20px',
                    background: '#111827',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    color: '#F8FAFC',
                  }}
                >
                  <div>
                    <div
                      style={{
                        paddingBottom: 12,
                        borderBottom: '1px solid rgba(255,255,255,0.12)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: 19, fontWeight: 900 }}>#paid-social-approvals</span>
                      <span style={{ fontSize: 16, fontWeight: 800, color: '#34D399' }}>8:59 AM</span>
                    </div>

                    <div style={{ marginTop: 14, fontSize: 17, fontWeight: 700, color: '#E2E8F0', lineHeight: 1.35 }}>
                      <strong style={{ color: '#6EE7B7' }}>You:</strong> Rescued inside 672×1020 iPhone 20:9 safe box — 0 bytes uploaded:
                    </div>
                  </div>

                  {/* Large High-Contrast QA Proof Image Attachment (100% legible on phone!) */}
                  <div
                    style={{
                      height: 515,
                      borderRadius: 20,
                      overflow: 'hidden',
                      border: '2.5px solid #22C55E',
                      background: '#07090E',
                      padding: 6,
                      transform: `scale(${interpolate(frame, [488, 668], [0.97, 1.02], { extrapolateRight: 'clamp' })})`,
                    }}
                  >
                    <Img
                      src={staticFile('captures/safezonecrop/v2-crop-tiktok209-after-2x.png')}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                  </div>

                  {/* Live Animated Slack Reactions & Boss Approval Message (zero static freeze!) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {frame >= 534 ? (
                        <span
                          style={{
                            transform: `scale(${react1})`,
                            padding: '5px 12px',
                            borderRadius: 999,
                            background: 'rgba(16, 185, 129, 0.22)',
                            border: '1.5px solid #34D399',
                            fontSize: 17,
                            fontWeight: 800,
                          }}
                        >
                          🚀 4
                        </span>
                      ) : null}
                      {frame >= 568 ? (
                        <span
                          style={{
                            transform: `scale(${react2})`,
                            padding: '5px 12px',
                            borderRadius: 999,
                            background: 'rgba(16, 185, 129, 0.22)',
                            border: '1.5px solid #34D399',
                            fontSize: 17,
                            fontWeight: 800,
                          }}
                        >
                          ✅ 3
                        </span>
                      ) : null}
                    </div>

                    {frame >= 604 ? (
                      <div
                        style={{
                          transform: `translateY(${(1 - bossReply) * 24}px)`,
                          opacity: bossReply,
                          padding: '12px 14px',
                          borderRadius: 14,
                          background: 'rgba(6, 78, 59, 0.85)',
                          border: '1.5px solid #34D399',
                          fontSize: 17,
                          fontWeight: 800,
                          color: '#ECFDF5',
                        }}
                      >
                        <strong>Maya:</strong> Clean!! Resume Reels spend 🔥
                      </div>
                    ) : (
                      <div style={{ fontSize: 15, color: '#94A3B8', fontWeight: 700 }}>
                        Maya is typing…
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile-Native iOS Capacitive Touch Tap Indicator (NO desktop macOS mouse arrow!) */}
          <TouchTapIndicator
            visibleFromFrame={296}
            visibleUntilFrame={480}
            accentColor="#22C55E"
            waypoints={[
              { atFrame: 296, x: 360, y: 760 },
              { atFrame: 304, x: TAP_PHONE_CLIP.x, y: TAP_PHONE_CLIP.y, tapAtFrame: 318 },
              { atFrame: 332, x: TAP_TAB2_FRAME.x, y: TAP_TAB2_FRAME.y, tapAtFrame: 348 },
              { atFrame: 356, x: TAP_AUTO_FIT.x, y: TAP_AUTO_FIT.y, tapAtFrame: 372 },
              { atFrame: 385, x: 404, y: TAP_AUTO_FIT.y },
              { atFrame: 410, x: TAP_QA_PROOF.x, y: TAP_QA_PROOF.y, tapAtFrame: 426 },
              { atFrame: 446, x: TAP_SHARE_BTN.x, y: TAP_SHARE_BTN.y, tapAtFrame: 462 },
            ]}
          />
        </CameraRig>
      </StageViewport>

      {/* BAND 3: Word-by-Word Kinetic Captions */}
      <SafeZoneAudioAndCaptions
        manifest={manifest}
        sfxCues={SFX_CUES}
        accentColor="#22C55E"
        accentTextColor="#04130D"
        ctaAtFrame={CTA_START}
      />

      <DynamicEndCardClose
        domain="safezonecrop.com"
        tagline="Fix Mobile Safe Zones & Share Slack QA Proofs in 60s"
        badges={['Works on iPhone', '0 Bytes Uploaded', '100% Free']}
        accentColor="#22C55E"
        atFrame={CTA_START}
        backdropSrc="captures/safezonecrop/v2-crop-tiktok209-after-2x.png"
      />
    </AbsoluteFill>
  );
};
