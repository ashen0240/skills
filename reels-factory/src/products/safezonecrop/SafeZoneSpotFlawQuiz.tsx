import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  AnimatedCursor,
  BrowserWindowFrame,
  CountdownQuizBar,
  REEL_SAFE_ZONE,
  type ReelAudioManifest,
} from '../../shared';
import manifestJson from './04-spot-flaw-audio-manifest.json';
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
const CTA_START = manifest.totalFrames - 66; // 736..802

// Exact CDP-calibrated YouTube 16:9 button coordinates inside top 550px BrowserWindowFrame (width=872, top=0)
const PT_YT_AUTO_FIT = deskPt(1214, 342);   // (825, 286)
const PT_YT_BYTE_GUARD = deskPt(997, 269);  // (677, 236)
const PT_YT_EXPORT = deskPt(1025, 654);     // (696, 499)

const SFX_CUES: readonly SfxCue[] = [
  { at: 2, sfx: 'pop', volume: 0.54 },
  // Exact 3-second quiz countdown ticks (startFrame=46, durationFrames=90 -> 3s, 2s, 1s!)
  { at: 46, sfx: 'tick', volume: 0.65 },
  { at: 76, sfx: 'tick', volume: 0.65 },
  { at: 106, sfx: 'tick', volume: 0.68 },
  { at: 136, sfx: 'tick', volume: 0.68 },
  // Reveal snaps on at f=160 AFTER Liam finishes "thumbnail." (endFrame=154)!
  { at: 160, sfx: 'buzzer', volume: 0.58 },
  { at: 164, sfx: 'shutter', volume: 0.54 },
  { at: 276, sfx: 'pop', volume: 0.55 },
  { at: 392, sfx: 'whoosh', volume: 0.48 },
  { at: 438, sfx: 'click', volume: 0.64 },
  { at: 444, sfx: 'ding', volume: 0.56 },
  { at: 486, sfx: 'riser', volume: 0.5 },
  { at: 500, sfx: 'click', volume: 0.64 },
  { at: 552, sfx: 'click', volume: 0.62 },
  { at: 558, sfx: 'ding', volume: 0.6 },
  { at: 629, sfx: 'whoosh', volume: 0.5 },
  { at: CTA_START, sfx: 'whoosh', volume: 0.55 },
  { at: CTA_START + 28, sfx: 'click', volume: 0.55 },
  { at: CTA_START + 48, sfx: 'ding', volume: 0.55 },
];

export const SafeZoneSpotFlawQuiz: React.FC = () => {
  const frame = useCurrentFrame();

  // Scanning inspection beam across unclipped 16:9 thumbnail during 3-second challenge
  const scanX = interpolate(frame, [0, 82, 159], [32, 804, 140], {
    extrapolateRight: 'clamp',
  });

  // Binary-search file-size compression readout settling at exact spoken "1.8 MB" ("one-point-eight megabyte") by f=526!
  const numericMb =
    frame < 500
      ? 5.42
      : interpolate(frame, [500, 526], [5.42, 1.8], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const mbValue = numericMb.toFixed(1);
  const byteGuardPassed = frame >= 500 && numericMb <= 1.95;

  // Swap 5 frames after clickAtFrame=438 so cursor press hits "+ Auto-Fit Safe" cleanly!
  const activeCapture =
    frame < 443
      ? 'captures/safezonecrop/v2-desk-yt-before-2x.png'
      : frame < 504
        ? 'captures/safezonecrop/v2-desk-yt-autofit-2x.png'
        : 'captures/safezonecrop/v2-desk-yt-after-guard-2x.png';

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 30%, #261B0A 0%, #070A12 76%)',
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
            background: '#F59E0B',
            boxShadow: '0 0 16px #F59E0B',
          }}
        />
      </div>

      {/* BAND 1 (y = 160..298px): 3s Quiz Prompt -> Countdown (46..136) -> Lock-In (137..159) -> Reveal at f=160! */}
      {frame < 46 ? (
        <div
          style={{
            position: 'absolute',
            top: REEL_SAFE_ZONE.top + 4,
            left: STAGE_BOUNDS.left,
            width: STAGE_BOUNDS.width,
            padding: '20px 26px',
            borderRadius: 24,
            background: 'rgba(15, 23, 42, 0.95)',
            border: '2.5px solid #F59E0B',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 76,
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 900 }}>🎯 3-SECOND EDITOR TEST</span>
          <span
            style={{
              padding: '6px 16px',
              borderRadius: 12,
              background: '#F59E0B',
              color: '#0F172A',
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            LOOK CLOSE
          </span>
        </div>
      ) : null}

      <CountdownQuizBar
        prompt="SPOT 2 THUMBNAIL FLAWS"
        startFrame={46}
        durationFrames={90}
        accentColor="#F59E0B"
      />

      {frame > 136 && frame < 160 ? (
        <div
          style={{
            position: 'absolute',
            top: REEL_SAFE_ZONE.top + 4,
            left: STAGE_BOUNDS.left,
            width: STAGE_BOUNDS.width,
            padding: '20px 26px',
            borderRadius: 24,
            background: 'rgba(15, 23, 42, 0.95)',
            border: '2.5px solid #F59E0B',
            color: '#FDE68A',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 76,
          }}
        >
          <span style={{ fontSize: 25, fontWeight: 900 }}>🔒 LOCK IN YOUR 2 ANSWERS…</span>
          <span style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>0s</span>
        </div>
      ) : null}

      {frame >= 160 && frame < CTA_START ? (
        <div
          style={{
            position: 'absolute',
            top: REEL_SAFE_ZONE.top + 4,
            left: STAGE_BOUNDS.left,
            width: STAGE_BOUNDS.width,
            zIndex: 77,
          }}
        >
          {frame < 276 ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(127, 29, 29, 0.95)',
                border: '2.5px solid #EF4444',
                color: '#FFFFFF',
                boxShadow: '0 18px 42px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: '#FCA5A5', letterSpacing: '0.05em' }}>
                TIME&apos;S UP · HIDDEN FLAW #1 OF 2
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                ✕ YouTube 1:24:05 Badge Crushes &ldquo;FREE TEMPLATE →&rdquo;
              </div>
            </div>
          ) : frame < 443 ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(120, 53, 15, 0.95)',
                border: '2.5px solid #F59E0B',
                color: '#FFFFFF',
                boxShadow: '0 18px 42px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: '#FDE68A', letterSpacing: '0.05em' }}>
                HIDDEN FLAW #2 OF 2 · YOUTUBE UPLOAD REJECTION
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                ✕ 5.4 MB PNG Fails YouTube&apos;s Strict 2.0 MB Upload Limit
              </div>
            </div>
          ) : !byteGuardPassed ? (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(15, 23, 42, 0.96)',
                border: '2.5px solid #F59E0B',
                color: '#FDE68A',
                boxShadow: '0 18px 42px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: '#FBBF24', letterSpacing: '0.05em' }}>
                {frame < 500 ? '✓ FLAW #1 FIXED · HOOK CLEAR OF 1:24:05 STAMP' : '⏳ BINARY-SEARCHING HIGH-CHROMA JPEG…'}
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4, color: '#FFFFFF' }}>
                {frame < 500
                  ? 'Next: Enable < 1.95 MB YouTube Byte Guard'
                  : `⏳ Compressing 1920×1080 JPEG: ${mbValue} MB…`}
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: 'rgba(6, 78, 59, 0.96)',
                border: '2.5px solid #34D399',
                color: '#ECFDF5',
                boxShadow: '0 20px 46px rgba(0,0,0,0.58)',
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7', letterSpacing: '0.05em' }}>
                ✓ BOTH YOUTUBE THUMBNAIL FLAWS SOLVED
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                ✓ Timestamp Clear + Crisp {mbValue} MB JPEG (&lt; 1.95 MB)
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* BAND 2: Act 1 Non-Spoiling Quiz Card (f=0..159) -> Act 2/3 Split-Deck Workbench (f=160..CTA_START) */}
      {frame < 160 ? (
        <StageViewport accentColor="#F59E0B" visible>
          <div
            style={{
              position: 'absolute',
              top: 44,
              left: 20,
              width: 836,
              borderRadius: 26,
              overflow: 'hidden',
              background: '#111827',
              border: '3px solid #F59E0B',
              boxShadow: '0 28px 70px rgba(0,0,0,0.68)',
            }}
          >
            <div
              style={{
                padding: '14px 22px',
                background: '#1E293B',
                display: 'flex',
                justifyContent: 'space-between',
                color: '#F8FAFC',
                fontSize: 21,
                fontWeight: 800,
              }}
            >
              <span>thumbnail_master_final.png (1920×1080)</span>
              <span style={{ color: '#FBBF24' }}>5.4 MB · PNG</span>
            </div>

            <div style={{ position: 'relative', width: '100%', height: 470, overflow: 'hidden' }}>
              <Img
                src={staticFile('captures/safezonecrop/asset-yt-thumb-master.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transform: `scale(${interpolate(frame, [0, 159], [1.0, 1.055], { extrapolateRight: 'clamp' })})`,
                }}
              />

              {/* Moving amber quiz scanner bar */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: scanX,
                  width: 6,
                  background: '#F59E0B',
                  boxShadow: '0 0 28px 7px #F59E0B',
                }}
              />
            </div>

            <div
              style={{
                padding: '16px 22px',
                background: '#0F172A',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 20,
                fontWeight: 700,
                color: '#CBD5E1',
              }}
            >
              <span>Looks ready to upload… or is it?</span>
              <span style={{ color: '#FBBF24', fontWeight: 900 }}>FIND 2 FLAWS</span>
            </div>
          </div>

          {/* Non-Spoiling Challenge Prompts Below Thumbnail (ZERO answer leak on Frame 1!) */}
          <div
            style={{
              position: 'absolute',
              top: 668,
              left: 22,
              right: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 20,
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: '1.5px solid rgba(245, 158, 11, 0.45)',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, color: '#FBBF24', letterSpacing: '0.05em' }}>
                  HINT #1 · VISUAL
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
                  Check All 4 Corners
                </div>
              </div>
              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 20,
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: '1.5px solid rgba(245, 158, 11, 0.45)',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, color: '#FBBF24', letterSpacing: '0.05em' }}>
                  HINT #2 · EXPORT SPEC
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
                  Check File Metadata
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '16px 22px',
                borderRadius: 16,
                background: 'rgba(120, 53, 15, 0.35)',
                border: '1.5px solid rgba(245, 158, 11, 0.45)',
                textAlign: 'center',
                fontSize: 20,
                fontWeight: 800,
                color: '#FDE68A',
              }}
            >
              ⚡ 9 out of 10 Creators Miss Flaw #2 Until YouTube Studio Rejects It
            </div>
          </div>
        </StageViewport>
      ) : (
        <DesktopWorkbenchStage
          accentColor={byteGuardPassed ? '#34D399' : '#F59E0B'}
          visible={frame < CTA_START}
          previewThumbSrc={
            frame < 443
              ? 'captures/safezonecrop/asset-yt-thumb-master.png'
              : 'captures/safezonecrop/v2-crop-yt-after-2x.png'
          }
          previewCaption={frame >= 443 ? '✓ 1:24:05 CLEAR' : '✕ 1:24:05 CLASH'}
          previewSafe={frame >= 443}
          metric1Label="FLAW #1 · 317×113 DURATION"
          metric1Value={frame >= 443 ? '✓ HOOK LIFTED SAFE' : '✕ COVERS "TEMPLATE"'}
          metric2Label="FLAW #2 · 2.0 MB UPLOAD CAP"
          metric2Value={
            byteGuardPassed
              ? `${mbValue} MB JPEG ✓`
              : frame >= 500
                ? `${mbValue} MB JPEG (SEARCH…)`
                : `${mbValue} MB PNG (>2.0 MB ✕)`
          }
          footerPill="Auto Binary-Search JPEG (< 1.95 MB Guaranteed)"
          keyframes={[
            // Act 2a (160..275): Zoom onto bottom-right 1:24:05 timestamp crushing "FREE TEMPLATE ->"!
            clampBrowserCam(160, 1.72, 65, -95),
            // Act 2b (276..391): Show full file bar + <1.95 MB YouTube Guard pill (panY=-8 keeps top toolbar 100% unclipped!)
            clampBrowserCam(276, 1.54, -225, -8),
            // Act 3a (404..566): Hold right inspector squarely ON-SCREEN through Auto-Fit (438), Byte Guard (500), AND Export (552)!
            clampBrowserCam(404, 1.6, -250, -8),
            clampBrowserCam(520, 1.6, -250, -155),
            // Act 3b (574..735): Centered unclipped rescued 16:9 canvas close-up!
            clampBrowserCam(574, 1.48, 175, -35),
            clampBrowserCam(660, 1.56, 185, -45),
          ]}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: 872 }}>
            <BrowserWindowFrame domain="safezonecrop.com" accentColor="#F59E0B" width={872}>
              <Img
                src={staticFile(activeCapture)}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />

              {/* Realistic YouTube Black 1:24:05 Timestamp Pill Callout on Flaw #1 (f=162..275, lifted to top=368 so 0px bottom clip!) */}
              {frame >= 162 && frame < 276 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 472,
                    top: 368,
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: 'rgba(0, 0, 0, 0.92)',
                    border: '2px solid #EF4444',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 900,
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    boxShadow: '0 0 22px rgba(239,68,68,0.85)',
                  }}
                >
                  1:24:05 ✕
                </div>
              ) : null}

              {/* Anchor Flaw #2 Badge on Right Inspector (`right: 18, top: 82`) so right-pans NEVER clip its left letters! */}
              {frame >= 276 && frame < 435 ? (
                <div
                  style={{
                    position: 'absolute',
                    right: 18,
                    top: 82,
                    padding: '8px 14px',
                    borderRadius: 10,
                    background: 'rgba(127, 29, 29, 0.96)',
                    border: '2px solid #F59E0B',
                    color: '#FEF3C7',
                    fontSize: 14,
                    fontWeight: 900,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.65)',
                  }}
                >
                  ✕ INPUT: 5.4 MB PNG (&gt; 2.0 MB CAP)
                </div>
              ) : null}
            </BrowserWindowFrame>
          </div>

          <AnimatedCursor
            visibleFromFrame={408}
            visibleUntilFrame={570}
            accentColor="#F59E0B"
            size={42}
            waypoints={[
              { atFrame: 408, x: 640, y: 310 },
              { atFrame: 420, x: PT_YT_AUTO_FIT.x, y: PT_YT_AUTO_FIT.y - 10, clickAtFrame: 438 },
              { atFrame: 476, x: PT_YT_BYTE_GUARD.x, y: PT_YT_BYTE_GUARD.y, clickAtFrame: 500 },
              // 100% ON-SCREEN click before camera pans to canvas at f=574!
              { atFrame: 532, x: PT_YT_EXPORT.x, y: PT_YT_EXPORT.y, clickAtFrame: 552 },
            ]}
          />
        </DesktopWorkbenchStage>
      )}

      {/* BAND 3: Word-by-Word Kinetic Captions */}
      <SafeZoneAudioAndCaptions
        manifest={manifest}
        sfxCues={SFX_CUES}
        accentColor="#F59E0B"
        accentTextColor="#0F172A"
        ctaAtFrame={CTA_START}
      />

      <DynamicEndCardClose
        domain="safezonecrop.com"
        tagline="YouTube 16:9 Safe-Zone & <1.95 MB Byte-Guard Studio"
        badges={['Auto <1.95MB JPG', 'Timestamp Mask', '100% Free']}
        accentColor="#F59E0B"
        atFrame={CTA_START}
        backdropSrc="captures/safezonecrop/v2-crop-yt-after-2x.png"
      />
    </AbsoluteFill>
  );
};
