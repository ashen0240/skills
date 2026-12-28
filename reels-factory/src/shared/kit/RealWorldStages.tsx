import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { REEL_FONTS, REEL_STYLES, ReelStyleId } from '../reelStyles';
import { ReelVectorIcon } from '../ReelUiPrimitives';

/**
 * 47. LiteralSocialPhoneStage — 100% Sound-Off Self-Explanatory Vertical Phone Viewer.
 * Shows an instantly recognizable TikTok / Reels / Shorts smartphone playing a real visual post
 * where the app's top tabs, right-side Heart/Comment/Share buttons, and bottom @creator caption bar
 * VISIBLY cover the creator's headline & CTA button (`fixProgress = 0`), and then physically
 * glides the headline & CTA button into the clean center Safe Zone (`fixProgress = 0 -> 1`).
 */
export const LiteralSocialPhoneStage: React.FC<{
  appMode?: 'TikTok' | 'Reels' | 'Shorts' | 'All 3 Apps';
  postHeadline?: string;
  postCtaText?: string;
  /** 0 = covered by app buttons (red collision), 1 = slid cleanly into safe center zone */
  fixProgress: number;
  imageSrc?: string;
  statusLabelBroken?: string;
  statusLabelFixed?: string;
  showTopAppPill?: boolean;
  showBottomStatusPill?: boolean;
  styleId: ReelStyleId;
}> = ({
  appMode = 'Reels',
  postHeadline = '30% OFF',
  postCtaText = 'Shop Now →',
  fixProgress,
  imageSrc = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg',
  statusLabelBroken = 'Blocked by App UI',
  statusLabelFixed = 'Safe Across All 3 Apps',
  showTopAppPill = true,
  showBottomStatusPill = true,
  styleId,
}) => {
  const tokens = REEL_STYLES[styleId];
  const p = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Staggered overlapping follow-through physics (headline leads CTA by 0.14 so elements never move in stiff lockstep!)
  const headlineP = interpolate(p, [0, 0.86], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaP = interpolate(p, [0.14, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isFixed = p > 0.65;

  // Starts genuinely overlapped under the top HUD (top=52), glides cleanly down into center Safe Zone (top=182)
  const headlineTop = interpolate(headlineP, [0, 1], [52, 182]);
  const headlineScale = interpolate(headlineP, [0, 0.5, 1], [0.97, 1.03, 1]);
  // Starts genuinely buried behind bottom bar + right icon stack (bottom=46, right offset=56), glides up & centered (bottom=232)
  const ctaBottom = interpolate(ctaP, [0, 1], [46, 232]);
  const ctaRightOffset = interpolate(ctaP, [0, 1], [58, 0]);

  const appIcon =
    appMode === 'TikTok' ? 'tiktok' : appMode === 'Shorts' ? 'shorts' : appMode === 'Reels' ? 'reels' : 'check';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
      }}
    >
      {/* Clean Chunky Vector App Switcher Pill (1–2 words max, >=26px) */}
      {showTopAppPill && (
        <div
          style={{
            padding: '10px 26px',
            borderRadius: 999,
            backgroundColor: tokens.surfaceBg,
            border: `2.5px solid ${isFixed ? tokens.accent : tokens.surfaceBorder}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: tokens.cardShadow,
          }}
        >
          <ReelVectorIcon kind={appIcon} size={26} color={tokens.accent} />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 27,
              fontWeight: 800,
              color: tokens.ink,
              letterSpacing: '-0.025em',
            }}
          >
            {appMode}
          </span>
        </div>
      )}

      {/* Bold Zero-Clutter 9:16 Phone Stage (472 x 764 — pure vector UI silhouettes, ZERO 13px fake caption text!) */}
      <div
        style={{
          width: 472,
          height: 764,
          borderRadius: 50,
          backgroundColor: '#0F172A',
          border: `5px solid ${tokens.isDark ? '#334155' : '#0F172A'}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.84)',
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 112,
            height: 24,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 20,
          }}
        />

        {/* Royal-Blue Safe-Zone Frame (snaps in smoothly with corner handles, zero micro-labels!) */}
        <div
          style={{
            position: 'absolute',
            top: 136,
            left: 28,
            right: 96,
            bottom: 192,
            borderRadius: 22,
            border: `3.5px dashed ${isFixed ? '#38BDF8' : 'rgba(255,255,255,0.42)'}`,
            backgroundColor: isFixed ? 'rgba(37, 99, 235, 0.14)' : 'transparent',
            opacity: Math.max(0, p * 1.2 - 0.08),
            zIndex: 6,
            pointerEvents: 'none',
          }}
        >
          {[
            { top: -6, left: -6 },
            { top: -6, right: -6 },
            { bottom: -6, left: -6 },
            { bottom: -6, right: -6 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: '#38BDF8',
                ...pos,
              }}
            />
          ))}
        </div>

        {/* HERO HEADLINE CARD (28px chunky typography, visibly clipped by top HUD at p=0 -> glides cleanly inside!) */}
        <div
          style={{
            position: 'absolute',
            top: headlineTop,
            left: 34,
            right: isFixed ? 104 : 34,
            padding: '13px 18px',
            borderRadius: 18,
            backgroundColor: isFixed ? '#FFFFFF' : '#FEE2E2',
            border: `3.5px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            transform: `scale(${headlineScale.toFixed(3)})`,
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 28,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.025em',
            }}
          >
            {postHeadline}
          </span>
        </div>

        {/* RIGHT-EDGE PRICE PILL (26px chunky pill literally overlapped behind right Heart/Comment rail at p=0 -> glides left into Safe Zone!) */}
        <div
          style={{
            position: 'absolute',
            top: 416,
            right: interpolate(headlineP, [0, 1], [10, 118]),
            padding: '10px 18px',
            borderRadius: 999,
            backgroundColor: isFixed ? '#FFFFFF' : '#FEE2E2',
            border: `3.5px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 26,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.02em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            $48
          </span>
        </div>

        {/* HERO CTA PILL (26px chunky pill, visibly buried under right/bottom HUD at p=0 -> glides cleanly inside!) */}
        <div
          style={{
            position: 'absolute',
            bottom: ctaBottom,
            left: 36,
            right: 36 + ctaRightOffset,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 7,
          }}
        >
          <div
            style={{
              padding: '15px 28px',
              borderRadius: 999,
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
              border: '3px solid #FFFFFF',
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.sans,
              fontSize: 26,
              fontWeight: 850,
              whiteSpace: 'nowrap',
            }}
          >
            {postCtaText}
          </div>
        </div>

        {/* VECTOR TOP HUD TABS OVERLAY (Pure geometric vector tab bars — zero 19px "Following | For You" text soup!) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 112,
            paddingTop: 52,
            boxSizing: 'border-box',
            background:
              p < 0.5
                ? 'linear-gradient(180deg, rgba(220,38,38,0.72) 0%, rgba(15,23,42,0.56) 100%)'
                : 'linear-gradient(180deg, rgba(15,23,42,0.68) 0%, rgba(15,23,42,0.0) 100%)',
            borderBottom: p < 0.5 ? '2.5px solid #F87171' : 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            zIndex: 12,
          }}
        >
          <div style={{ width: 64, height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.42)' }} />
          <div style={{ width: 72, height: 12, borderRadius: 999, backgroundColor: '#FFFFFF' }} />
        </div>

        {/* VECTOR RIGHT-SIDE LIKE / COMMENT / SHARE RAIL (Pure chunky icons — zero 13px "24K / 418" numbers!) */}
        <div
          style={{
            position: 'absolute',
            right: 14,
            bottom: 168,
            width: 68,
            padding: '18px 0',
            borderRadius: 34,
            backgroundColor: p < 0.5 ? 'rgba(220, 38, 38, 0.62)' : 'rgba(15, 23, 42, 0.48)',
            border: p < 0.5 ? '2.5px solid #FCA5A5' : '1.5px solid rgba(255,255,255,0.2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
            zIndex: 13,
          }}
        >
          <svg width={32} height={32} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.5}>
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </div>

        {/* VECTOR BOTTOM CAPTION HUD OVERLAY (Clean avatar + rounded skeleton bars — zero 14px fake caption prose!) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 158,
            padding: '22px 26px',
            boxSizing: 'border-box',
            background:
              p < 0.5
                ? 'linear-gradient(0deg, rgba(220,38,38,0.82) 0%, rgba(15,23,42,0.68) 100%)'
                : 'linear-gradient(0deg, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.24) 100%)',
            borderTop: p < 0.5 ? '2.5px solid #F87171' : '1.5px solid rgba(255,255,255,0.18)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 12,
            zIndex: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
            <div style={{ width: 132, height: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.88)' }} />
          </div>
          <div style={{ width: 236, height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.52)' }} />
          <div style={{ width: 164, height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.34)' }} />
        </div>
      </div>

      {/* Single Clean Status Pill Below Phone */}
      {showBottomStatusPill && (
        <div
          style={{
            padding: '13px 28px',
            borderRadius: 999,
            backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
            border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            whiteSpace: 'nowrap',
          }}
        >
          <ReelVectorIcon
            kind={isFixed ? 'check' : 'alert'}
            size={26}
            color={isFixed ? tokens.accent : '#DC2626'}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 28,
              fontWeight: 820,
              color: isFixed ? (tokens.isDark ? '#FFFFFF' : tokens.accent) : '#DC2626',
              letterSpacing: '-0.02em',
            }}
          >
            {isFixed ? statusLabelFixed : statusLabelBroken}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * 48. LiteralProfileGridStage — 100% Sound-Off Self-Explanatory Instagram 3x2 Profile Grid.
 * Uses strict 60/30/10 editorial palette (ZERO rainbow pastel wireframe tiles!) and staggered wave-cascade physics
 * as clipped cover headlines snap cleanly inside every thumbnail.
 */
export const LiteralProfileGridStage: React.FC<{
  handle?: string;
  /** 0 = cover titles chopped at top/bottom of thumbnails, 1 = centered cleanly inside grid */
  fixProgress: number;
  cropModeLabel?: string;
  styleId: ReelStyleId;
}> = ({
  handle = '@studio',
  fixProgress,
  cropModeLabel,
  styleId,
}) => {
  const tokens = REEL_STYLES[styleId];
  const p = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isFixed = p > 0.65;

  const posts = [
    { isHero: true, topWord: 'NEW', bottomWord: 'DROP' },
    { isHero: false, topWord: '', bottomWord: '' },
    { isHero: false, topWord: '', bottomWord: '' },
    { isHero: false, topWord: '', bottomWord: '' },
    { isHero: false, topWord: '', bottomWord: '' },
    { isHero: false, topWord: '', bottomWord: '' },
  ];

  return (
    <div style={{ width: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div
        style={{
          width: '100%',
          borderRadius: 36,
          backgroundColor: tokens.surfaceBg,
          border: `3px solid ${tokens.ink}`,
          boxShadow: tokens.cardShadow,
          padding: '28px 28px 30px 28px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {/* Pure Geometric Vector IG Profile Header (Zero <22px micro-text — avatar + skeleton handle + status badge!) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 16,
            borderBottom: `2px solid ${tokens.surfaceBorder}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                border: `3.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
                backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220,38,38,0.1)',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  width: 164,
                  height: 16,
                  borderRadius: 999,
                  backgroundColor: tokens.ink,
                  opacity: 0.85,
                }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ width: 54, height: 10, borderRadius: 999, backgroundColor: tokens.mutedInk, opacity: 0.4 }} />
                <div style={{ width: 54, height: 10, borderRadius: 999, backgroundColor: tokens.mutedInk, opacity: 0.4 }} />
              </div>
            </div>
          </div>

          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220,38,38,0.12)',
              border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
              fontFamily: REEL_FONTS.sans,
              fontSize: 27,
              fontWeight: 840,
              color: isFixed ? (tokens.isDark ? '#FFFFFF' : tokens.accent) : '#DC2626',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <ReelVectorIcon kind={isFixed ? 'check' : 'crop'} size={24} color={isFixed ? tokens.accent : '#DC2626'} />
            {cropModeLabel ?? (isFixed ? '3:4 Safe' : '3:4 Sliced')}
          </span>
        </div>

        {/* 3x2 Thumbnail Grid with Staggered Per-Tile Wave Cascade & Cohesive 60/30/10 Palette */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 16,
          }}
        >
          {posts.map((post, idx) => {
            const staggerStart = idx * 0.09;
            const staggerEnd = Math.min(1, staggerStart + 0.55);
            const tileP = interpolate(p, [staggerStart, staggerEnd], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const tileFixed = tileP > 0.65;
            const edgeOffset = interpolate(tileP, [0, 1], [-16, 30]);
            const tileScale = interpolate(tileP, [0, 0.5, 1], [1, 1.035, 1]);

            return (
              <div
                key={idx}
                style={{
                  height: 248,
                  borderRadius: 20,
                  backgroundColor: tileFixed
                    ? tokens.accentSoft
                    : tokens.isDark
                      ? tokens.surfaceBg
                      : '#F8FAFC',
                  border: `${post.isHero ? 3.5 : 2.5}px solid ${tileFixed ? tokens.accent : '#DC2626'}`,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${tileScale.toFixed(3)})`,
                }}
              >
                {post.isHero ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: edgeOffset,
                      left: 8,
                      right: 8,
                      textAlign: 'center',
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 36,
                      fontWeight: 900,
                      letterSpacing: '-0.035em',
                      color: tileFixed ? tokens.ink : '#991B1B',
                    }}
                  >
                    {post.topWord}
                  </div>
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      top: edgeOffset + 10,
                      width: '66%',
                      height: 16,
                      borderRadius: 999,
                      backgroundColor: tileFixed ? tokens.accent : '#FCA5A5',
                    }}
                  />
                )}

                <div
                  style={{
                    width: 112,
                    height: 82,
                    borderRadius: 16,
                    backgroundColor: tileFixed
                      ? 'rgba(37, 99, 235, 0.13)'
                      : 'rgba(220, 38, 38, 0.10)',
                    border: `2px solid ${tileFixed ? 'rgba(37, 99, 235, 0.28)' : 'rgba(220, 38, 38, 0.25)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: '50%',
                      backgroundColor: tileFixed ? tokens.accent : '#DC2626',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ReelVectorIcon
                      kind={tileFixed ? 'check' : 'reels'}
                      size={23}
                      color={tokens.isDark && tileFixed ? '#090A0E' : '#FFFFFF'}
                    />
                  </div>
                </div>

                {post.isHero ? (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: edgeOffset,
                      left: 8,
                      right: 8,
                      textAlign: 'center',
                      fontFamily: REEL_FONTS.sans,
                      fontSize: 36,
                      fontWeight: 900,
                      letterSpacing: '-0.035em',
                      color: tileFixed ? tokens.ink : '#991B1B',
                    }}
                  >
                    {post.bottomWord}
                  </div>
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: edgeOffset + 10,
                      width: '54%',
                      height: 16,
                      borderRadius: 999,
                      backgroundColor: tileFixed ? tokens.accent : '#FCA5A5',
                    }}
                  />
                )}

                {!tileFixed && (
                  <>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 7, backgroundColor: '#DC2626' }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 7, backgroundColor: '#DC2626' }} />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * 49. LiteralColorblindStage — 100% Sound-Off Self-Explanatory Red/Green Colorblind Simulation Stage (SplitHue).
 * Shows a real app confirmation modal with Red `[ Delete Project ]` vs Green `[ Save & Publish ]` buttons.
 * As `lensProgress` (`0 -> 1`) sweeps the Colorblind View lens across the screen, BOTH buttons visibly turn
 * the exact same olive-brown (`#8A7A2F`)! Then as `fixProgress` (`0 -> 1`) activates SplitHue, the palette
 * shifts to distinct Crimson Outline + Solid Cobalt Blue so both buttons look unmistakably distinct!
 */
export const LiteralColorblindStage: React.FC<{
  /** 0 = normal vision, 1 = Colorblind View lens covers the buttons */
  lensProgress: number;
  /** 0 = indistinguishable red/green clash, 1 = SplitHue accessible distinct palette */
  fixProgress: number;
  styleId: ReelStyleId;
}> = ({ lensProgress, fixProgress, styleId }) => {
  const tokens = REEL_STYLES[styleId];
  const lens = interpolate(lensProgress, [0, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fix = interpolate(fixProgress, [0, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isFixed = fix > 0.6;
  const isBlind = lens > 0.5;

  const renderModal = (simulatedBlind: boolean) => {
    // Under red-green colorblindness (deuteranopia), pure #EF4444 red and #22C55E green collapse to identical #8A7A2F olive!
    // Once fixed with SplitHue (#DC2626 light-tinted outline + icon vs #2563EB solid royal blue), they stay high-contrast even for deuteranopia (#786824 outline on white vs #1D4ED8 solid blue)!
    const deleteBg = isFixed ? '#FFFFFF' : simulatedBlind ? '#8A7A2F' : '#EF4444';
    const deleteBorder = isFixed ? (simulatedBlind ? '#6B5B1E' : '#DC2626') : deleteBg;
    const deleteText = isFixed ? (simulatedBlind ? '#4A3F12' : '#DC2626') : '#FFFFFF';

    const saveBg = isFixed ? (simulatedBlind ? '#1D4ED8' : '#2563EB') : simulatedBlind ? '#8D7D31' : '#16A34A';

    return (
      <div
        style={{
          width: 780,
          borderRadius: 34,
          backgroundColor: tokens.surfaceBg,
          border: `3px solid ${tokens.ink}`,
          padding: '40px 40px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 30,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 34, fontWeight: 850, color: tokens.ink }}>
            Publish Changes?
          </span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: simulatedBlind ? 'rgba(234, 88, 12, 0.14)' : tokens.surfaceAltBg,
              border: `2px solid ${simulatedBlind ? '#EA580C' : tokens.surfaceBorder}`,
              fontFamily: REEL_FONTS.sans,
              fontSize: 22,
              fontWeight: 800,
              color: simulatedBlind ? '#EA580C' : tokens.mutedInk,
            }}
          >
            {simulatedBlind ? 'Colorblind View (1 in 12 Men)' : 'Standard Vision'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
          {/* Left Button: Delete */}
          <div
            style={{
              height: 112,
              borderRadius: 22,
              backgroundColor: deleteBg,
              border: `3.5px solid ${deleteBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <ReelVectorIcon kind="alert" size={30} color={deleteText} />
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 30, fontWeight: 850, color: deleteText }}>
              Delete All
            </span>
          </div>

          {/* Right Button: Save */}
          <div
            style={{
              height: 112,
              borderRadius: 22,
              backgroundColor: saveBg,
              border: `3.5px solid ${saveBg}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <ReelVectorIcon kind="check" size={30} color="#FFFFFF" />
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 30, fontWeight: 850, color: '#FFFFFF' }}>
              Save Work
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ position: 'relative', width: 780, boxShadow: tokens.cardShadow, borderRadius: 34 }}>
        {/* Base Standard Vision Modal */}
        {renderModal(false)}

        {/* Sliding Colorblind Simulation Wipe Overlay */}
        {lens > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: `inset(0 ${(100 - lens * 100).toFixed(1)}% 0 0)`,
            }}
          >
            {renderModal(true)}
          </div>
        )}

        {/* Vertical Wipe Divider Bar */}
        {lens > 0.03 && lens < 0.98 && (
          <div
            style={{
              position: 'absolute',
              top: -12,
              bottom: -12,
              left: `${(lens * 100).toFixed(1)}%`,
              width: 5,
              backgroundColor: '#EA580C',
              zIndex: 10,
            }}
          />
        )}
      </div>

      {/* Plain-English Self-Explanatory Verdict Pill */}
      <div
        style={{
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: isFixed
            ? tokens.accentSoft
            : isBlind
              ? 'rgba(220, 38, 38, 0.12)'
              : tokens.surfaceBg,
          border: `2.5px solid ${isFixed ? tokens.accent : isBlind ? '#DC2626' : tokens.surfaceBorder}`,
          fontFamily: REEL_FONTS.sans,
          fontSize: 28,
          fontWeight: 820,
          color: isFixed ? tokens.accent : isBlind ? '#DC2626' : tokens.ink,
        }}
      >
        {isFixed
          ? 'Clear & Distinct to Every Viewer'
          : isBlind
            ? 'Both Buttons Look Like the Exact Same Brown'
            : 'Red vs. Green Looks Obvious to You'}
      </div>
    </div>
  );
};
