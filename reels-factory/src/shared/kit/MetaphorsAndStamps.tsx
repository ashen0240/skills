import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, ReelStyleId } from '../reelStyles';
import { ReelVectorIcon, VectorIconKind } from '../ReelUiPrimitives';
import { StudioGridCanvas } from '../StudioGridCanvas';

/**
 * 27. TactileStampBadge — Angled rubber-stamp vector seal (`BLOCKED`, `DONE`, `VERIFIED`, `NO SEAT`) with decisive spring slam.
 */
export const TactileStampBadge: React.FC<{
  text: string;
  angleDeg?: number;
  variant?: 'accent' | 'danger' | 'success';
  slamFrame?: number;
  styleId: ReelStyleId;
}> = ({ text, angleDeg = -4, variant = 'accent', slamFrame = 0, styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  if (frame < slamFrame) return null;

  const slam = spring({
    frame: frame - slamFrame,
    fps,
    config: { damping: 14, stiffness: 270, mass: 0.5 },
  });
  const col =
    variant === 'danger'
      ? tokens.dangerAccent
      : variant === 'success'
        ? tokens.successAccent
        : tokens.accent;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 24px',
        borderRadius: 14,
        border: `3.5px solid ${col}`,
        backgroundColor: tokens.surfaceBg,
        color: col,
        fontFamily: REEL_FONTS.mono,
        fontSize: 26,
        fontWeight: 900,
        letterSpacing: '0.10em',
        textTransform: 'uppercase',
        transform: `rotate(${angleDeg}deg) scale(${1.35 - 0.35 * slam})`,
        opacity: Math.min(1, slam * 1.4),
      }}
    >
      {text}
    </div>
  );
};

/**
 * 28. ReceiptSpendCard — Tactile cost/metric receipt card with counting figure + state-flipping status pill + tilted warning note.
 */
export const ReceiptSpendCard: React.FC<{
  overline: string;
  metricLabel: string;
  maxAmount: number;
  prefix?: string;
  suffix?: string;
  statusRowLabel: string;
  statusBefore: string;
  statusAfter: string;
  flipFrame: number;
  footnoteTitle?: string;
  footnoteDetail?: string;
  styleId: ReelStyleId;
}> = ({
  overline,
  metricLabel,
  maxAmount,
  prefix = '$',
  suffix = '',
  statusRowLabel,
  statusBefore,
  statusAfter,
  flipFrame,
  footnoteTitle,
  footnoteDetail,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const flipped = frame >= flipFrame;
  const slam = flipped
    ? spring({ frame: frame - flipFrame, fps, config: { damping: 15, stiffness: 230 } })
    : 0;
  const amount = Math.round(
    interpolate(frame, [flipFrame, flipFrame + 55], [0, maxAmount], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          borderRadius: 28,
          backgroundColor: tokens.surfaceBg,
          border: `2px solid ${tokens.surfaceBorder}`,
          padding: '28px 26px',
          boxShadow: tokens.cardShadow,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 700, color: tokens.mutedInk }}>
          {overline}
        </div>
        <div>
          <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 14, fontWeight: 700, color: tokens.mutedInk }}>
            {metricLabel}
          </div>
          <div
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 62,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              color: flipped ? tokens.accent : tokens.ink,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.05,
            }}
          >
            {prefix}
            {amount.toLocaleString()}
            {suffix}
          </div>
        </div>

        <div
          style={{
            padding: '14px 18px',
            borderRadius: 16,
            backgroundColor: flipped ? tokens.accentSoft : 'rgba(22, 163, 74, 0.10)',
            border: `2px solid ${flipped ? tokens.accent : tokens.successAccent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 21, fontWeight: 750, color: tokens.ink }}>{statusRowLabel}</span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: flipped ? tokens.accent : tokens.successAccent,
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.mono,
              fontSize: 15,
              fontWeight: 800,
              transform: flipped ? 'rotate(-3deg)' : 'none',
            }}
          >
            {flipped ? statusAfter : statusBefore}
          </span>
        </div>
      </div>

      {flipped && footnoteTitle && (
        <div
          style={{
            borderRadius: 20,
            backgroundColor: tokens.accentSoft,
            border: `2px dashed ${tokens.accent}`,
            padding: '16px 20px',
            transform: `rotate(-2deg) scale(${0.88 + 0.12 * slam})`,
            opacity: slam,
          }}
        >
          <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 800, color: tokens.accent }}>
            {footnoteTitle}
          </div>
          {footnoteDetail && (
            <div style={{ fontSize: 20, fontWeight: 680, color: tokens.ink, marginTop: 4 }}>
              {footnoteDetail}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * 29. CollisionCalloutModal — High-contrast collision modal with 100% opaque foreground obstruction disc (zero glyph bleed).
 */
export const CollisionCalloutModal: React.FC<{
  headerTag: string;
  targetBadgeText: string;
  obstructionIcon?: VectorIconKind;
  obstructionLabel?: string;
  footerLabel: string;
  footerStat: string;
  enterFrame?: number;
}> = ({
  headerTag,
  targetBadgeText,
  obstructionIcon = 'mute',
  obstructionLabel = 'MUTE',
  footerLabel,
  footerStat,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 18, stiffness: 195 },
  });

  return (
    <div
      style={{
        width: 700,
        borderRadius: 30,
        backgroundColor: '#131722',
        border: '2.5px solid #3B82F6',
        padding: '34px 38px',
        boxShadow: '0 28px 64px rgba(0, 0, 0, 0.65)',
        transform: `scale(${0.88 + 0.12 * pop})`,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 700, color: '#F87171' }}>
          {headerTag}
        </span>
        <ReelVectorIcon kind="alert" size={28} color="#F87171" />
      </div>

      <div
        style={{
          height: 220,
          borderRadius: 22,
          backgroundColor: '#0B0D13',
          border: '2px solid #262E42',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 52,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '20px 34px',
            borderRadius: 16,
            backgroundColor: '#FFFFFF',
            border: '3px solid #2563EB',
            fontFamily: REEL_FONTS.mono,
            fontSize: 34,
            fontWeight: 850,
            color: '#0F172A',
          }}
        >
          {targetBadgeText}
        </div>

        <div
          style={{
            position: 'absolute',
            right: 108,
            width: 144,
            height: 144,
            borderRadius: '50%',
            backgroundColor: '#DC2626',
            border: '4px solid #FFFFFF',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transform: `translateX(${(1 - pop) * 80}px)`,
          }}
        >
          <ReelVectorIcon kind={obstructionIcon} size={42} color="#FFFFFF" strokeWidth={2.5} />
          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 800, color: '#FFFFFF' }}>
            {obstructionLabel}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: 25, fontWeight: 600, color: '#94A3B8' }}>{footerLabel}</span>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 46,
            fontWeight: 850,
            color: '#F87171',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {footerStat}
        </span>
      </div>
    </div>
  );
};

/**
 * 30. FloatingCommentTrigger — DhSXCN0uq96 #16 style comment keyword / DM automation speech card (`Comment "APP"`).
 */
export const FloatingCommentTrigger: React.FC<{
  keyword: string;
  subtitle: string;
  surroundingIcons?: VectorIconKind[];
  enterFrame?: number;
  styleId: ReelStyleId;
}> = ({
  keyword,
  subtitle,
  surroundingIcons = ['bolt', 'calendar', 'mic', 'code'],
  enterFrame = 0,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const local = Math.max(0, frame - enterFrame);
  const pop = spring({ frame: local, fps, config: { damping: 17, stiffness: 210 } });
  const caret = Math.floor(local / 10) % 2 === 0;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
        transform: `scale(${0.92 + 0.08 * pop})`,
      }}
    >
      <div
        style={{
          width: '100%',
          borderRadius: 34,
          backgroundColor: tokens.accentSoft,
          border: `3.5px solid ${tokens.accent}`,
          padding: '44px 40px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          boxShadow: tokens.cardShadow,
        }}
      >
        <ReelVectorIcon kind="users" size={56} color={tokens.accent} strokeWidth={2.5} />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 88,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: tokens.isDark ? tokens.ink : tokens.accent,
          }}
        >
          {keyword}
        </span>
        <span
          style={{
            width: 6,
            height: 78,
            backgroundColor: tokens.ink,
            opacity: caret ? 1 : 0.15,
          }}
        />
      </div>

      <div style={{ fontSize: 28, fontWeight: 650, color: tokens.mutedInk, textAlign: 'center' }}>
        {subtitle}
      </div>

      <div style={{ display: 'flex', gap: 18 }}>
        {surroundingIcons.map((ic, idx) => (
          <div
            key={`${ic}-${idx}`}
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              backgroundColor: tokens.surfaceBg,
              border: `2px solid ${tokens.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ReelVectorIcon kind={ic} size={30} color={tokens.accent} />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 31. SegmentedPlatformPills — Live cycling preset selector rows (TikTok / IG Reels / YT Shorts).
 */
export const SegmentedPlatformPills: React.FC<{
  items: Array<{ label: string; status: string; isHealthy?: boolean }>;
  activeIndex: number;
  styleId: ReelStyleId;
}> = ({ items, activeIndex, styleId }) => {
  const tokens = REEL_STYLES[styleId];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((it, idx) => {
        const selected = idx === activeIndex;
        return (
          <div
            key={it.label}
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              backgroundColor: selected ? tokens.accentSoft : tokens.surfaceBg,
              border: `2px solid ${selected ? tokens.accent : tokens.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 21, fontWeight: 720, color: tokens.ink }}>{it.label}</span>
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                color: it.isHealthy ? tokens.successAccent : tokens.accent,
              }}
            >
              {it.status}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 32. GridCoverFrame — Dedicated 1080x1920 Instagram Reel Cover Frame engineered to fit 100% inside
 * Instagram's 3:4 (1080x1440, y = 240..1680) AND 1:1 (1080x1080, y = 420..1500) profile-grid crops!
 */
export const GridCoverFrame: React.FC<{
  kicker: string;
  headline: string;
  accentWord?: string;
  visualNode: React.ReactNode;
  styleId: ReelStyleId;
}> = ({ kicker, headline, accentWord, visualNode, styleId }) => {
  const tokens = REEL_STYLES[styleId];

  const parts = accentWord ? headline.split(new RegExp(`(${accentWord})`, 'i')) : [headline];

  return (
    <StudioGridCanvas styleId={styleId}>
      <div
        style={{
          position: 'absolute',
          top: 430, // Centered inside 1080x1080 (y=420..1500) and 3:4 (y=240..1680) profile grid crop!
          left: 96,
          right: 96,
          height: 1060,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <span
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: tokens.pillActiveBg,
              border: `1.5px solid ${tokens.pillActiveBorder}`,
              color: tokens.pillActiveText,
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {kicker}
          </span>

          <div
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 68,
              fontWeight: 880,
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              color: tokens.ink,
            }}
          >
            {parts.map((part, idx) =>
              accentWord && part.toLowerCase() === accentWord.toLowerCase() ? (
                <span key={idx} style={{ color: tokens.accent }}>
                  {part}
                </span>
              ) : (
                <span key={idx}>{part}</span>
              ),
            )}
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>{visualNode}</div>
      </div>
    </StudioGridCanvas>
  );
};

/**
 * 33. MonumentalNumberStage — Borderless grid-native giant architectural numeral (`360px`) with orbiting vector badges
 * (DhSXCN0uq96 #09 "5" & #11 "0" / made-twice-navy #04 "3"). Zero dashboard box clutter; 0.2s mobile squint clarity.
 */
export const MonumentalNumberStage: React.FC<{
  numeral: string;
  caption: string;
  badges?: Array<{ icon: VectorIconKind; label: string }>;
  useAccentNumeral?: boolean;
  enterFrame?: number;
  styleId: ReelStyleId;
}> = ({ numeral, caption, badges = [], useAccentNumeral = false, enterFrame = 0, styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const local = Math.max(0, frame - enterFrame);
  const pop = spring({ frame: local, fps, config: { damping: 16, stiffness: 210, mass: 0.6 } });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${0.84 + 0.16 * pop})`,
        }}
      >
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 360,
            fontWeight: 900,
            lineHeight: 0.88,
            letterSpacing: '-0.055em',
            color: useAccentNumeral ? tokens.accent : tokens.ink,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {numeral}
        </span>
      </div>

      <div
        style={{
          fontFamily: REEL_FONTS.sans,
          fontSize: 38,
          fontWeight: 780,
          letterSpacing: '-0.025em',
          color: tokens.ink,
          textAlign: 'center',
        }}
      >
        {caption}
      </div>

      {badges.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 8 }}>
          {badges.map((b, idx) => {
            const bPop = spring({
              frame: Math.max(0, local - 6 - idx * 4),
              fps,
              config: { damping: 17, stiffness: 230 },
            });
            return (
              <div
                key={`${b.label}-${idx}`}
                style={{
                  padding: '14px 24px',
                  borderRadius: 999,
                  backgroundColor: tokens.surfaceBg,
                  border: `2.5px solid ${tokens.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  transform: `scale(${0.85 + 0.15 * bPop})`,
                  opacity: Math.min(1, bPop * 1.3),
                }}
              >
                <ReelVectorIcon kind={b.icon} size={26} color={tokens.accent} />
                <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 25, fontWeight: 760, color: tokens.ink }}>
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * 34. SplitFlapBoard — Tactile mechanical split-flap departure / verdict sign (overbooking-bouncy 00:16).
 * Letters cycle deterministically and lock left-to-right onto `line1` and `line2`.
 */
export const SplitFlapBoard: React.FC<{
  kickerLeft: string;
  kickerRight: string;
  line1: string;
  line2?: string;
  lockStartFrame?: number;
  styleId: ReelStyleId;
}> = ({ kickerLeft, kickerRight, line1, line2, lockStartFrame = 4, styleId }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  const renderFlapLine = (text: string, rowOffset: number) => {
    const chars = text.toUpperCase().split('');
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'nowrap' }}>
        {chars.map((ch, idx) => {
          const lockAt = lockStartFrame + rowOffset * 8 + idx * 2;
          const locked = frame >= lockAt || ch === ' ' || ch === '·';
          const flapChar = locked
            ? ch
            : alphabet[(frame * 3 + idx * 7 + rowOffset * 11) % alphabet.length]!;
          if (ch === ' ') {
            return <span key={idx} style={{ width: 18 }} />;
          }
          return (
            <span
              key={idx}
              style={{
                minWidth: 46,
                height: 68,
                padding: '0 6px',
                borderRadius: 10,
                backgroundColor: locked ? tokens.accentSoft : tokens.surfaceBg,
                border: `2px solid ${locked ? tokens.accent : tokens.surfaceBorder}`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: REEL_FONTS.mono,
                fontSize: 44,
                fontWeight: 850,
                color: locked ? tokens.accent : tokens.mutedInk,
              }}
            >
              {flapChar}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2.5px solid ${tokens.ink}`,
        padding: '32px 32px 38px 32px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        boxShadow: tokens.cardShadow,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 14,
          borderBottom: `1.5px solid ${tokens.surfaceBorder}`,
        }}
      >
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 18, fontWeight: 750, color: tokens.mutedInk }}>
          {kickerLeft}
        </span>
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 18, fontWeight: 800, color: tokens.accent }}>
          {kickerRight}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {renderFlapLine(line1, 0)}
        {line2 && renderFlapLine(line2, 1)}
      </div>
    </div>
  );
};

/**
 * 35. TicketCascadePile — Physical scattering cards/tickets that burst onto the grid and snap into a clean sorted matrix at `sortFrame`
 * (overbooking-bouncy 00:01–00:02 & DhSXCN0uq96 00:40).
 */
export const TicketCascadePile: React.FC<{
  tickets: Array<{ code: string; label: string; isFlagged?: boolean }>;
  sortFrame: number;
  styleId: ReelStyleId;
}> = ({ tickets, sortFrame, styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 190 } });
  const sorted =
    frame >= sortFrame
      ? spring({ frame: frame - sortFrame, fps, config: { damping: 18, stiffness: 200 } })
      : 0;

  const cols = 3;
  return (
    <div
      style={{
        position: 'relative',
        width: 840,
        height: 540,
      }}
    >
      {tickets.slice(0, 9).map((t, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const gridX = col * 284;
        const gridY = row * 176;

        // Deterministic scattered offsets before `sortFrame`
        const scatterX = 280 + ((idx * 137) % 260) - 130;
        const scatterY = 180 + ((idx * 97) % 210) - 105;
        const scatterRot = (((idx * 53) % 34) - 17) * (1 - sorted);

        const x = (scatterX * (1 - sorted) + gridX * sorted) * enter;
        const y = (scatterY * (1 - sorted) + gridY * sorted) * enter;
        const showDanger = Boolean(t.isFlagged) && sorted > 0.55;

        return (
          <div
            key={`${t.code}-${idx}`}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 264,
              height: 152,
              borderRadius: 20,
              backgroundColor: showDanger ? 'rgba(220, 38, 38, 0.12)' : tokens.surfaceBg,
              border: `2.5px solid ${showDanger ? '#DC2626' : tokens.accent}`,
              padding: '18px 20px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: tokens.cardShadow,
              transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${scatterRot.toFixed(1)}deg)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 22,
                  fontWeight: 850,
                  color: showDanger ? '#DC2626' : tokens.accent,
                }}
              >
                {t.code}
              </span>
              <ReelVectorIcon
                kind={showDanger ? 'alert' : 'check'}
                size={24}
                color={showDanger ? '#DC2626' : tokens.accent}
              />
            </div>
            <div
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 25,
                fontWeight: 780,
                color: tokens.ink,
              }}
            >
              {t.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
