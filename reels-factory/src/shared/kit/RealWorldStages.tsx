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
  styleId: ReelStyleId;
}> = ({
  appMode = 'Reels',
  postHeadline = 'Summer Drop · 30% Off',
  postCtaText = 'Shop Collection →',
  fixProgress,
  imageSrc = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg',
  statusLabelBroken = 'App Buttons Cover Your Text',
  statusLabelFixed = 'Clear on TikTok, Reels & Shorts',
  styleId,
}) => {
  const tokens = REEL_STYLES[styleId];
  const p = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isFixed = p > 0.65;

  // Headline glides down from y=74 (tucked cleanly under top tabs without baseline text soup) -> y=174 (clean safe center!)
  const headlineTop = interpolate(p, [0, 1], [74, 174]);
  // CTA button glides up & left from y=654, right=22 (buried under @handle + Share rail) -> y=476, centered!
  const ctaBottom = interpolate(p, [0, 1], [62, 232]);
  const ctaRightOffset = interpolate(p, [0, 1], [54, 0]);

  const appIcon =
    appMode === 'TikTok' ? 'tiktok' : appMode === 'Shorts' ? 'shorts' : appMode === 'Reels' ? 'reels' : 'check';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
      }}
    >
      {/* Active App Pill Above Phone */}
      <div
        style={{
          padding: '10px 24px',
          borderRadius: 999,
          backgroundColor: tokens.surfaceBg,
          border: `2.5px solid ${isFixed ? tokens.accent : tokens.surfaceBorder}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: tokens.cardShadow,
        }}
      >
        <ReelVectorIcon kind={appIcon} size={24} color={tokens.accent} />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 26,
            fontWeight: 800,
            color: tokens.ink,
            letterSpacing: '-0.02em',
          }}
        >
          {appMode} View
        </span>
      </div>

      {/* Recognizable 9:16 iPhone Screen (436 x 760) */}
      <div
        style={{
          width: 436,
          height: 760,
          borderRadius: 48,
          backgroundColor: '#0F172A',
          border: `5px solid ${tokens.isDark ? '#334155' : '#0F172A'}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Visual Post Photo */}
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
            width: 108,
            height: 24,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 20,
          }}
        />

        {/* Clean Safe-Zone Guide Box (fades in as fixProgress -> 1) */}
        <div
          style={{
            position: 'absolute',
            top: 138,
            left: 26,
            right: 88,
            bottom: 196,
            borderRadius: 20,
            border: `3px dashed ${isFixed ? '#38BDF8' : 'rgba(255,255,255,0.45)'}`,
            backgroundColor: isFixed ? 'rgba(37, 99, 235, 0.12)' : 'transparent',
            opacity: Math.max(0, p * 1.15 - 0.1),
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
                backgroundColor: '#38BDF8',
                ...pos,
              }}
            />
          ))}
        </div>

        {/* CREATOR'S VIDEO HEADLINE (starts partially covered under Top Tabs, slides down into Safe Zone!) */}
        <div
          style={{
            position: 'absolute',
            top: headlineTop,
            left: 28,
            right: isFixed ? 92 : 28,
            padding: '11px 14px',
            borderRadius: 16,
            backgroundColor: isFixed ? '#FFFFFF' : '#FEE2E2',
            border: `3px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 22,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.02em',
            }}
          >
            {postHeadline}
          </span>
        </div>

        {/* CREATOR'S CTA BUTTON (starts buried under @creator + Share buttons, slides into Safe Zone!) */}
        <div
          style={{
            position: 'absolute',
            bottom: ctaBottom,
            left: 38,
            right: 38 + ctaRightOffset,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 7,
          }}
        >
          <div
            style={{
              padding: '14px 24px',
              borderRadius: 999,
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
              border: '3px solid #FFFFFF',
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.sans,
              fontSize: 24,
              fontWeight: 850,
              whiteSpace: 'nowrap',
            }}
          >
            {postCtaText}
          </div>
        </div>

        {/* LITERAL TOP APP TABS OVERLAY (Visibly covers Creator Headline when p = 0!) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 118,
            paddingTop: 48,
            boxSizing: 'border-box',
            background:
              p < 0.5
                ? 'linear-gradient(180deg, rgba(220,38,38,0.68) 0%, rgba(15,23,42,0.58) 100%)'
                : 'linear-gradient(180deg, rgba(15,23,42,0.72) 0%, rgba(15,23,42,0.0) 100%)',
            borderBottom: p < 0.5 ? '2.5px solid #F87171' : 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 22,
            zIndex: 12,
          }}
        >
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 19, fontWeight: 600, color: 'rgba(255,255,255,0.72)' }}>
            Following
          </span>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 20,
              fontWeight: 850,
              color: '#FFFFFF',
              borderBottom: '3px solid #FFFFFF',
              paddingBottom: 3,
            }}
          >
            For You
          </span>
        </div>

        {/* LITERAL RIGHT-SIDE LIKE / COMMENT / SHARE BUTTON STACK (Visibly blocks right side!) */}
        <div
          style={{
            position: 'absolute',
            right: 12,
            bottom: 162,
            width: 64,
            padding: '14px 0',
            borderRadius: 32,
            backgroundColor: p < 0.5 ? 'rgba(220, 38, 38, 0.56)' : 'rgba(15, 23, 42, 0.45)',
            border: p < 0.5 ? '2px solid #FCA5A5' : '1.5px solid rgba(255,255,255,0.18)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            zIndex: 13,
          }}
        >
          {/* Heart Icon */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <svg width={30} height={30} viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>24K</span>
          </div>
          {/* Comment Bubble */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>418</span>
          </div>
          {/* Share Arrow */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>Share</span>
          </div>
        </div>

        {/* LITERAL BOTTOM @USERNAME + CAPTION + AUDIO BAR (Visibly buries CTA when p = 0!) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 174,
            padding: '20px 22px 22px 22px',
            boxSizing: 'border-box',
            background:
              p < 0.5
                ? 'linear-gradient(0deg, rgba(220,38,38,0.82) 0%, rgba(15,23,42,0.72) 100%)'
                : 'linear-gradient(0deg, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.28) 100%)',
            borderTop: p < 0.5 ? '2.5px solid #F87171' : '1.5px solid rgba(255,255,255,0.2)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 8,
            zIndex: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#F8FAFC' }} />
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 19, fontWeight: 800, color: '#FFFFFF' }}>
              @yourbrand
            </span>
          </div>
          <div style={{ fontFamily: REEL_FONTS.sans, fontSize: 16, fontWeight: 500, color: 'rgba(255,255,255,0.88)' }}>
            New summer collection just dropped...
          </div>
          <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.72)' }}>
            Original Audio · @yourbrand
          </div>
        </div>
      </div>

      {/* Plain-English Self-Explanatory Status Pill Below Phone */}
      <div
        style={{
          padding: '14px 28px',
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
    </div>
  );
};

/**
 * 48. LiteralProfileGridStage — 100% Sound-Off Self-Explanatory Instagram 3x2 Profile Grid.
 * Shows an unmistakable Instagram profile page where Reel cover titles get visibly sliced in half
 * by the square/3:4 thumbnail edges (`fixProgress = 0`), then smoothly center & fit inside every square (`fixProgress -> 1`).
 */
export const LiteralProfileGridStage: React.FC<{
  handle?: string;
  /** 0 = cover titles chopped at top/bottom of thumbnails, 1 = centered cleanly inside grid */
  fixProgress: number;
  cropModeLabel?: string;
  styleId: ReelStyleId;
}> = ({
  handle = '@yourstudio',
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
    { topWord: 'HOW TO', bottomWord: 'GROW FAST', bg: '#DBEAFE' },
    { topWord: '3 AD', bottomWord: 'MISTAKES', bg: '#FEF3C7' },
    { topWord: 'NEW AI', bottomWord: 'WORKFLOW', bg: '#E0E7FF' },
    { topWord: 'STOP', bottomWord: 'GUESSING', bg: '#FCE7F3' },
    { topWord: '5 HOOKS', bottomWord: 'THAT WIN', bg: '#DCFCE7' },
    { topWord: 'DESIGN', bottomWord: 'SYSTEMS', bg: '#F3E8FF' },
  ];

  // At p=0, topWord is pushed to top=-14px (half sliced off!) and bottomWord to bottom=-14px (half sliced off!)
  const edgeOffset = interpolate(p, [0, 1], [-15, 28]);

  return (
    <div style={{ width: 780, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div
        style={{
          width: '100%',
          borderRadius: 34,
          backgroundColor: tokens.surfaceBg,
          border: `3px solid ${tokens.ink}`,
          boxShadow: tokens.cardShadow,
          padding: '28px 28px 32px 28px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {/* Recognizable IG Profile Header */}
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
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${tokens.accent}, #EC4899)`,
                padding: 3,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: tokens.surfaceBg }} />
            </div>
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 30, fontWeight: 850, color: tokens.ink }}>
              {handle}
            </span>
          </div>

          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220,38,38,0.12)',
              border: `2px solid ${isFixed ? tokens.accent : '#DC2626'}`,
              fontFamily: REEL_FONTS.sans,
              fontSize: 22,
              fontWeight: 800,
              color: isFixed ? tokens.accent : '#DC2626',
            }}
          >
            {cropModeLabel ?? (isFixed ? 'Profile Grid · Safe' : 'Profile Grid · Cropped')}
          </span>
        </div>

        {/* 3x2 Thumbnail Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 14,
          }}
        >
          {posts.map((post, idx) => (
            <div
              key={idx}
              style={{
                height: 248,
                borderRadius: 16,
                backgroundColor: post.bg,
                border: `3px solid ${isFixed ? tokens.accent : '#DC2626'}`,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Top Title Word (Visibly sliced in half at top edge when p=0!) */}
              <div
                style={{
                  position: 'absolute',
                  top: edgeOffset,
                  left: 8,
                  right: 8,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 29,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#0F172A',
                }}
              >
                {post.topWord}
              </div>

              {/* Center Play Icon */}
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255,255,255,0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ReelVectorIcon kind={isFixed ? 'check' : 'reels'} size={24} color={isFixed ? '#16A34A' : '#0F172A'} />
              </div>

              {/* Bottom Title Word (Visibly sliced in half at bottom edge when p=0!) */}
              <div
                style={{
                  position: 'absolute',
                  bottom: edgeOffset,
                  left: 8,
                  right: 8,
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 29,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#0F172A',
                }}
              >
                {post.bottomWord}
              </div>

              {/* Red Scissors Cut Bars at top & bottom when p < 0.5 */}
              {!isFixed && (
                <>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: '#DC2626' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, backgroundColor: '#DC2626' }} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
          border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          fontFamily: REEL_FONTS.sans,
          fontSize: 28,
          fontWeight: 820,
          color: isFixed ? tokens.accent : '#DC2626',
        }}
      >
        {isFixed ? 'Every Cover Title Fits the Grid' : 'Top & Bottom Words Sliced Off'}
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
