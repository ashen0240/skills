import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  EditorialCaptions,
  GridCoverFrame,
  ReelFontLoader,
  ReelSoundtrack,
  ReelVectorIcon,
  StudioGridCanvas,
  TactileStampBadge,
} from '../../shared';
import manifest from './v5-01-minimalistic-safezone-audio-manifest.json';

const STYLE_ID = 'minimalistic' as const;
const INK = '#0F172A';
const SLATE = '#475569';
const HAIRLINE = '#CBD5E1';
const SURFACE = '#FFFFFF';
const BLUE = '#2563EB';
const BLUE_TINT = '#DBEAFE';
const RED = '#DC2626';
const RED_TINT = '#FEE2E2';
const FONT_SANS = 'Geist, Inter, sans-serif';
const FONT_MONO = 'Geist Mono, monospace';

const findWordFrame = (clipIdx: number, match: string, fallback: number): number => {
  const clip = manifest.clips[clipIdx];
  if (!clip) return fallback;
  const hit = clip.words.find((w) => w.word.toLowerCase().replace(/[^a-z]/g, '') === match.toLowerCase());
  return hit ? hit.startFrame : fallback;
};

const WHIP_OVERLAP = 4;

const whipMotion = (
  frame: number,
  enterFrame: number,
  exitFrame: number,
  enterDir: 'left' | 'right' | 'up' | 'down' | 'none',
  exitDir: 'left' | 'right' | 'up' | 'down' | 'none',
): { transform: string; blur: number; opacity: number } => {
  const dur = 7;
  let tx = 0;
  let ty = 0;
  let pulse = 0;
  let opacity = 1;
  const enterStart = enterFrame - 2;
  if (enterDir !== 'none' && frame >= enterStart && frame < enterStart + dur) {
    const p = interpolate(frame, [enterStart, enterStart + dur], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    const d = (1 - p) * 560;
    if (enterDir === 'left') tx = d;
    if (enterDir === 'right') tx = -d;
    if (enterDir === 'up') ty = d;
    if (enterDir === 'down') ty = -d;
    pulse = Math.max(pulse, Math.sin(p * Math.PI));
    opacity = Math.min(opacity, interpolate(p, [0, 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  }
  const exitStart = exitFrame - 3;
  if (exitDir !== 'none' && frame > exitStart && frame <= exitStart + dur) {
    const p = interpolate(frame, [exitStart, exitStart + dur], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    });
    const d = p * 560;
    if (exitDir === 'left') tx = -d;
    if (exitDir === 'right') tx = d;
    if (exitDir === 'up') ty = -d;
    if (exitDir === 'down') ty = d;
    pulse = Math.max(pulse, Math.sin(p * Math.PI));
    opacity = Math.min(opacity, interpolate(p, [0.55, 1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  }
  return { transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`, blur: pulse * 6, opacity };
};

const ActionGlyph: React.FC<{ kind: 'heart' | 'comment' | 'share' | 'save'; size?: number }> = ({ kind, size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={SURFACE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'heart' && <path d="M12 20.5s-7-4.5-9-8.8C1.5 8.5 3.6 5 7 5c2 0 3.6 1.1 5 2.8C13.4 6.1 15 5 17 5c3.4 0 5.5 3.5 4 6.7-2 4.3-9 8.8-9 8.8Z" fill={SURFACE} />}
    {kind === 'comment' && <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-4.8A8.5 8.5 0 1 1 21 11.5Z" />}
    {kind === 'share' && <path d="M22 3 11 14M22 3l-7 19-4-8-8-4 19-7Z" />}
    {kind === 'save' && <path d="M6 4h12v17l-6-4.2L6 21V4Z" />}
  </svg>
);

const PhoneChassis: React.FC<{
  rightProgress: number;
  bottomProgress: number;
  topProgress: number;
  fractureProgress: number;
  peelProgress: number;
  healProgress: number;
  showHeadlineCollision?: boolean;
  scale?: number;
}> = ({
  rightProgress,
  bottomProgress,
  topProgress,
  fractureProgress,
  peelProgress,
  healProgress,
  showHeadlineCollision = false,
  scale = 1,
}) => {
  const outerOpacity = interpolate(peelProgress, [0.45, 1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rightSlideX = peelProgress * 220;
  const bottomSlideY = peelProgress * 300;
  const topSlideY = -peelProgress * 220;
  const collideShiftX = showHeadlineCollision ? -rightProgress * 64 : 0;
  const collideSquish = showHeadlineCollision ? 1 - rightProgress * 0.14 : 1;

  return (
    <div style={{ width: 492, height: 874, position: 'relative', transform: `scale(${scale.toFixed(4)})`, transformOrigin: 'center center' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 48,
          backgroundColor: SURFACE,
          border: `5px solid ${INK}`,
          boxShadow: '0 26px 60px rgba(15, 23, 42, 0.12)',
          overflow: 'hidden',
          opacity: outerOpacity,
        }}
      >
        <div style={{ position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)', width: 116, height: 24, borderRadius: 999, backgroundColor: INK, zIndex: 6 }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(to right, rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.05) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

        {showHeadlineCollision && (
          <div
            style={{
              position: 'absolute',
              top: 295,
              left: 34,
              width: 424,
              padding: '22px 24px',
              borderRadius: 22,
              backgroundColor: BLUE_TINT,
              border: `3px solid ${BLUE}`,
              transform: `translateX(${collideShiftX.toFixed(1)}px) scaleX(${collideSquish.toFixed(3)})`,
              transformOrigin: 'left center',
              zIndex: 2,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 34, fontWeight: 800, color: INK, letterSpacing: '-0.03em' }}>YOUR HOOK</div>
            <div style={{ marginTop: 12, width: '78%', height: 14, borderRadius: 999, backgroundColor: BLUE }} />
          </div>
        )}

        {fractureProgress > 0.01 && (
          <div style={{ position: 'absolute', top: 145, bottom: 240, left: `${(50 - fractureProgress * 4).toFixed(1)}%`, width: 4, backgroundColor: BLUE, transform: `scaleY(${fractureProgress.toFixed(3)})`, transformOrigin: 'top center', zIndex: 4 }} />
        )}

        {topProgress > 0.01 && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 158 * topProgress, backgroundColor: RED_TINT, borderBottom: `4px solid ${RED}`, transform: `translateY(${topSlideY.toFixed(1)}px)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 16, zIndex: 4 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color: RED, letterSpacing: '0.06em' }}>TOP CHOP</span>
          </div>
        )}

        {rightProgress > 0.01 && (
          <div style={{ position: 'absolute', top: 160, bottom: 268, right: 0, width: 122 * rightProgress, backgroundColor: RED_TINT, borderLeft: `4px solid ${RED}`, transform: `translateX(${rightSlideX.toFixed(1)}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, zIndex: 5 }}>
            {(['heart', 'comment', 'share', 'save'] as const).map((kind, i) => {
              const s = Math.min(1, Math.max(0, rightProgress * 1.6 - i * 0.14));
              return (
                <div key={kind} style={{ width: 64, height: 64, borderRadius: 999, backgroundColor: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s.toFixed(3)})` }}>
                  <ActionGlyph kind={kind} size={30} />
                </div>
              );
            })}
          </div>
        )}

        {bottomProgress > 0.01 && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 274 * bottomProgress, backgroundColor: RED_TINT, borderTop: `4px solid ${RED}`, transform: `translateY(${bottomSlideY.toFixed(1)}px)`, padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 5 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '68%' }}>
              <div style={{ height: 22, width: '100%', borderRadius: 999, backgroundColor: RED }} />
              <div style={{ height: 22, width: '74%', borderRadius: 999, backgroundColor: RED, opacity: 0.72 }} />
              <div style={{ height: 18, width: '52%', borderRadius: 999, backgroundColor: INK, opacity: 0.45 }} />
            </div>
            <div style={{ width: 82, height: 82, borderRadius: 999, backgroundColor: INK, border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 22, height: 22, borderRadius: 999, backgroundColor: SURFACE }} />
            </div>
          </div>
        )}
      </div>

      {/* Surviving royal-blue center postcard */}
      <div
        style={{
          position: 'absolute',
          top: 176,
          left: 34,
          width: 318,
          height: 416,
          borderRadius: 28,
          backgroundColor: healProgress > 0.05 ? BLUE : BLUE_TINT,
          border: `4.5px solid ${BLUE}`,
          boxShadow: peelProgress > 0.2 ? '0 30px 70px rgba(37, 99, 235, 0.28)' : 'none',
          transform: `translate(${(peelProgress * 53).toFixed(1)}px, ${(peelProgress * 36).toFixed(1)}px) scale(${(1 + healProgress * 0.14).toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          padding: 28,
          zIndex: 8,
        }}
      >
        <div style={{ width: 66, height: 66, borderRadius: 20, backgroundColor: healProgress > 0.05 ? 'rgba(255,255,255,0.18)' : SURFACE, border: `3px solid ${healProgress > 0.05 ? SURFACE : BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ReelVectorIcon kind={healProgress > 0.35 ? 'check' : 'crop'} size={34} color={healProgress > 0.05 ? SURFACE : BLUE} />
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', color: healProgress > 0.05 ? SURFACE : BLUE, textAlign: 'center', lineHeight: 1.05 }}>
          {healProgress > 0.35 ? 'SAFE CORE' : '54% SAFE'}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%' }}>
          <div style={{ width: `${(76 + healProgress * 12).toFixed(0)}%`, height: 14, borderRadius: 999, backgroundColor: healProgress > 0.05 ? 'rgba(255,255,255,0.88)' : BLUE }} />
          <div style={{ width: `${(52 + healProgress * 10).toFixed(0)}%`, height: 14, borderRadius: 999, backgroundColor: healProgress > 0.05 ? 'rgba(255,255,255,0.52)' : HAIRLINE }} />
        </div>
      </div>
    </div>
  );
};

export const RFV501Minimalistic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Manifest-anchored kinetic beat boundaries (every outer framing 40–59f, NEVER > 68f)
  const c2Start = manifest.clips[1].startFrame;
  const c3Start = manifest.clips[2].startFrame;
  const c4Start = manifest.clips[3].startFrame;
  const c5Start = manifest.clips[4].startFrame;
  const c6Start = manifest.clips[5].startFrame;

  const fHalf = findWordFrame(0, 'half', 13);
  const fLie = findWordFrame(0, 'lie', 88);
  const fFour = findWordFrame(1, 'four', 133);
  const fButtons = findWordFrame(1, 'buttons', 152);
  const fEat = findWordFrame(1, 'eat', 164);
  const fSpinning = findWordFrame(2, 'spinning', 223);
  const fSwallow = findWordFrame(2, 'swallow', 248);
  const fTop = findWordFrame(3, 'top', 315);
  const fChops = findWordFrame(4, 'chops', 399);
  const fPostcard = findWordFrame(5, 'postcard', 476);
  const fMiddle = findWordFrame(5, 'middle', 497);
  const fSurvives = findWordFrame(5, 'survives', 510);

  const b1End = 48;
  const b3End = fButtons + 2;
  const b5End = fSwallow;
  const b8End = 392;

  const sfxEvents = [
    { frame: fHalf, sfx: 'pop' as const, volume: 0.12 },
    { frame: c2Start, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: c3Start, sfx: 'whoosh' as const, volume: 0.12 },
    { frame: fChops, sfx: 'click' as const, volume: 0.13 },
    { frame: fSurvives, sfx: 'pop' as const, volume: 0.12 },
  ];

  const act1Motion = whipMotion(frame, 0, c2Start, 'none', 'left');
  const fractureP = spring({ frame: frame - fHalf, fps, config: { damping: 16, stiffness: 150 } });
  const deadPct = Math.round(interpolate(frame, [fHalf, fLie], [0, 46], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  const act2RightMotion = whipMotion(frame, c2Start, c3Start, 'left', 'up');
  const rightEatP = spring({ frame: frame - fEat, fps, config: { damping: 15, stiffness: 160 } });

  const act2BottomMotion = whipMotion(frame, c3Start, c4Start, 'up', 'down');
  const bottomSwallowP = spring({ frame: frame - fSwallow, fps, config: { damping: 15, stiffness: 155 } });
  const discRot = interpolate(frame, [fSpinning, c4Start], [0, 420], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const act3TopMotion = whipMotion(frame, c4Start, c5Start, 'down', 'left');
  const topGlowP = spring({ frame: frame - fTop, fps, config: { damping: 14, stiffness: 170 } });

  const act3GridMotion = whipMotion(frame, c5Start, c6Start, 'left', 'right');
  const gridZoom = spring({ frame: frame - b8End, fps, config: { damping: 17, stiffness: 140 } });
  const cameoVisible = frame >= 388 && frame <= 433; // EXACTLY 45f (~1.5s) SOFT_SELL cameo
  const cameoP = spring({ frame: frame - 388, fps, config: { damping: 16, stiffness: 180 } });

  const act4Motion = whipMotion(frame, c6Start, 9999, 'right', 'none');
  const peelP = spring({ frame: frame - (c6Start + 8), fps, config: { damping: 16, stiffness: 120 } });
  const healP = spring({ frame: frame - fMiddle, fps, config: { damping: 15, stiffness: 150 } });
  const outroPush = spring({ frame: frame - 538, fps, config: { damping: 18, stiffness: 120 } });
  const postcardScale = 1 + interpolate(frame, [fPostcard, fMiddle], [0, 0.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) + outroPush * 0.14;

  const loupeCardStyle: React.CSSProperties = {
    width: 820,
    height: 820,
    borderRadius: 36,
    border: `4px solid ${INK}`,
    backgroundColor: SURFACE,
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 28px 64px rgba(15, 23, 42, 0.12)',
  };

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={sfxEvents}
        />

        <AbsoluteFill style={{ left: 0, top: 480, width: 1080, height: 1072, overflow: 'hidden' }}>
          {/* ACT 1: 0..102 */}
          {frame < c2Start + WHIP_OVERLAP && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: act1Motion.opacity, transform: act1Motion.transform, filter: act1Motion.blur > 0.2 ? `blur(${act1Motion.blur.toFixed(1)}px)` : undefined }}>
              {frame < b1End ? (
                <PhoneChassis rightProgress={0} bottomProgress={0} topProgress={0} fractureProgress={fractureP} peelProgress={0} healProgress={0} />
              ) : (
                <div style={{ ...loupeCardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 800, color: SLATE, letterSpacing: '0.06em' }}>9:16 SCREEN REALITY</span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 800, color: RED }}>{deadPct}% LOST</span>
                  </div>
                  <div style={{ display: 'flex', width: '100%', height: 220, borderRadius: 24, overflow: 'hidden', border: `4px solid ${INK}` }}>
                    <div style={{ width: `${100 - deadPct}%`, backgroundColor: BLUE_TINT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 800, color: BLUE }}>{100 - deadPct}%</span>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: BLUE }}>SAFE</span>
                    </div>
                    <div style={{ width: `${deadPct}%`, backgroundColor: RED, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 800, color: SURFACE }}>{deadPct}%</span>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: SURFACE }}>BLOCKED</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', minHeight: 84 }}>
                    {frame >= fLie - 4 && <TactileStampBadge text="46% DEAD ZONE" variant="danger" angleDeg={-3} slamFrame={fLie} styleId={STYLE_ID} />}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACT 2A/2B: 102..201 (Right-edge 4 buttons) */}
          {frame >= c2Start - 2 && frame < c3Start + WHIP_OVERLAP && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: act2RightMotion.opacity, transform: act2RightMotion.transform, filter: act2RightMotion.blur > 0.2 ? `blur(${act2RightMotion.blur.toFixed(1)}px)` : undefined }}>
              {frame < b3End ? (
                <div style={{ ...loupeCardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '48px 54px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 470 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
                      <ReelVectorIcon kind="arrow-right" size={38} color={RED} />
                      <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 800, color: RED, letterSpacing: '0.06em' }}>RIGHT RAIL</span>
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 54, fontWeight: 800, color: INK, lineHeight: 1.05, letterSpacing: '-0.03em' }}>4 BUTTONS</div>
                    <div style={{ height: 18, width: '88%', borderRadius: 999, backgroundColor: HAIRLINE }} />
                    <div style={{ height: 18, width: '64%', borderRadius: 999, backgroundColor: HAIRLINE }} />
                  </div>
                  <div style={{ width: 176, height: '100%', borderRadius: 28, backgroundColor: RED_TINT, border: `4px solid ${RED}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
                    {(['heart', 'comment', 'share', 'save'] as const).map((kind, i) => {
                      const pop = spring({ frame: frame - (fFour + i * 5), fps, config: { damping: 12, stiffness: 200 } });
                      return (
                        <div key={kind} style={{ width: 102, height: 102, borderRadius: 999, backgroundColor: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop.toFixed(3)})`, boxShadow: '0 10px 24px rgba(220, 38, 38, 0.25)' }}>
                          <ActionGlyph kind={kind} size={46} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <PhoneChassis rightProgress={rightEatP} bottomProgress={0} topProgress={0} fractureProgress={0} peelProgress={0} healProgress={0} showHeadlineCollision />
              )}
            </div>
          )}

          {/* ACT 2C/2D: 201..296 (Bottom-third captions + spinning disc) */}
          {frame >= c3Start - 2 && frame < c4Start + WHIP_OVERLAP && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: act2BottomMotion.opacity, transform: act2BottomMotion.transform, filter: act2BottomMotion.blur > 0.2 ? `blur(${act2BottomMotion.blur.toFixed(1)}px)` : undefined }}>
              {frame < b5End ? (
                <div style={{ ...loupeCardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 800, color: RED, letterSpacing: '0.06em' }}>BOTTOM THIRD</span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 800, color: SLATE }}>35% SWALLOWED</span>
                  </div>
                  <div style={{ width: '100%', height: 360, borderRadius: 28, backgroundColor: RED_TINT, border: `4px solid ${RED}`, padding: '42px 44px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: '65%' }}>
                      {[100, 82, 58].map((w, idx) => {
                        const slide = spring({ frame: frame - (c3Start + idx * 5), fps, config: { damping: 14, stiffness: 180 } });
                        return (
                          <div key={w} style={{ height: 32, width: `${w}%`, borderRadius: 999, backgroundColor: idx === 2 ? INK : RED, opacity: idx === 2 ? 0.55 : 1, transform: `translateY(${((1 - slide) * 40).toFixed(1)}px)` }} />
                        );
                      })}
                    </div>
                    <div style={{ width: 170, height: 170, borderRadius: 999, backgroundColor: INK, border: `8px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${discRot.toFixed(1)}deg)`, position: 'relative' }}>
                      <div style={{ position: 'absolute', width: 120, height: 120, borderRadius: 999, border: '3px dashed rgba(255,255,255,0.45)' }} />
                      <div style={{ width: 42, height: 42, borderRadius: 999, backgroundColor: SURFACE }} />
                    </div>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 36, fontWeight: 800, color: INK, textAlign: 'center' }}>CAPTIONS + AUDIO DISC</div>
                </div>
              ) : (
                <PhoneChassis rightProgress={1} bottomProgress={bottomSwallowP} topProgress={0} fractureProgress={0} peelProgress={0} healProgress={0} />
              )}
            </div>
          )}

          {/* ACT 3A: 296..340 ("Think the top is safe?") */}
          {frame >= c4Start - 2 && frame < c5Start + WHIP_OVERLAP && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: act3TopMotion.opacity, transform: act3TopMotion.transform, filter: act3TopMotion.blur > 0.2 ? `blur(${act3TopMotion.blur.toFixed(1)}px)` : undefined }}>
              <div style={{ width: 820, height: 700, borderRadius: 36, border: `4.5px solid ${BLUE}`, backgroundColor: SURFACE, overflow: 'hidden', boxShadow: '0 28px 64px rgba(37, 99, 235, 0.16)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ height: 310, backgroundColor: BLUE_TINT, borderBottom: `4px dashed ${BLUE}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${(0.94 + topGlowP * 0.06).toFixed(3)})` }}>
                  <div style={{ width: 92, height: 92, borderRadius: 24, backgroundColor: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ReelVectorIcon kind="shield" size={48} color={SURFACE} />
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 52, fontWeight: 800, color: BLUE, letterSpacing: '-0.03em' }}>TOP SAFE?</div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 40 }}>
                  <div style={{ width: '74%', height: 20, borderRadius: 999, backgroundColor: HAIRLINE }} />
                  <div style={{ width: '52%', height: 20, borderRadius: 999, backgroundColor: HAIRLINE }} />
                </div>
              </div>
            </div>
          )}

          {/* ACT 3B/3C: 340..436 (IG grid chop + 45f safezonecrop.com cameo) */}
          {frame >= c5Start - 2 && frame < c6Start + WHIP_OVERLAP && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: act3GridMotion.opacity, transform: act3GridMotion.transform, filter: act3GridMotion.blur > 0.2 ? `blur(${act3GridMotion.blur.toFixed(1)}px)` : undefined }}>
              <div style={{ width: 840, height: 760, borderRadius: 36, border: `4px solid ${INK}`, backgroundColor: SURFACE, overflow: 'hidden', boxShadow: '0 26px 60px rgba(15, 23, 42, 0.12)', padding: 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <ReelVectorIcon kind="reels" size={36} color={INK} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 34, fontWeight: 800, color: INK }}>PROFILE GRID</span>
                  </div>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color: RED }}>3:4 CROP</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, transform: `scale(${(1 + gridZoom * 0.08).toFixed(4)})`, transformOrigin: 'center center' }}>
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const chopP = spring({ frame: frame - (fChops + idx * 3), fps, config: { damping: 14, stiffness: 190 } });
                    const isCenter = idx === 1;
                    return (
                      <div key={idx} style={{ height: 274, borderRadius: 20, border: `3.5px solid ${isCenter ? BLUE : INK}`, backgroundColor: isCenter ? BLUE_TINT : '#F8FAFC', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
                        <div style={{ width: '82%', height: 18, borderRadius: 999, backgroundColor: isCenter ? BLUE : INK }} />
                        <div style={{ width: '58%', height: 14, borderRadius: 999, backgroundColor: HAIRLINE }} />
                        <div style={{ width: '72%', height: 18, borderRadius: 999, backgroundColor: isCenter ? BLUE : SLATE, opacity: 0.65 }} />
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 62 * chopP, backgroundColor: 'rgba(220, 38, 38, 0.88)', borderBottom: chopP > 0.05 ? `4px solid ${RED}` : 'none' }} />
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 54 * chopP, backgroundColor: 'rgba(220, 38, 38, 0.88)', borderTop: chopP > 0.05 ? `4px solid ${RED}` : 'none' }} />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SOFT_SELL subtle ~1.5s (45f: frames 388..433) spec reference bar cameo */}
              <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cameoVisible && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 28px', borderRadius: 999, backgroundColor: SURFACE, border: `3px solid ${INK}`, transform: `translateY(${((1 - cameoP) * 18).toFixed(1)}px)`, boxShadow: '0 10px 24px rgba(15, 23, 42, 0.08)' }}>
                    <ReelVectorIcon kind="crop" size={26} color={BLUE} />
                    <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: INK, letterSpacing: '-0.01em' }}>safezonecrop.com</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACT 4: 436..578 (Surviving royal-blue center postcard — ZERO CTA end-card!) */}
          {frame >= c6Start - 2 && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: act4Motion.opacity, transform: act4Motion.transform, filter: act4Motion.blur > 0.2 ? `blur(${act4Motion.blur.toFixed(1)}px)` : undefined }}>
              <PhoneChassis rightProgress={1} bottomProgress={1} topProgress={1} fractureProgress={0} peelProgress={peelP} healProgress={healP} scale={postcardScale} />
            </div>
          )}
        </AbsoluteFill>

        <EditorialCaptions clips={manifest.clips} styleId={STYLE_ID} maxWordsPerPhrase={4} />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

export const RFV501MinimalisticCover: React.FC = () => (
  <GridCoverFrame
    styleId={STYLE_ID}
    kicker="9:16 SCREEN PARADOX"
    headline="HALF YOUR SCREEN IS A LIE"
    accentWord="LIE"
    visualNode={
      <div style={{ transform: 'scale(0.68)', transformOrigin: 'center center' }}>
        <PhoneChassis rightProgress={1} bottomProgress={1} topProgress={1} fractureProgress={0} peelProgress={0} healProgress={1} />
      </div>
    }
  />
);
