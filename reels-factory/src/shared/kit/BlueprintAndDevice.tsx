import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, ReelStyleId } from '../reelStyles';
import { CrispBrowserCard, ReelVectorIcon, VectorIconKind } from '../ReelUiPrimitives';

/**
 * 17. BlueprintPhoneFrame — Centered or 2-column CAD wireframe 9:16 schematic with dimension callouts, shutters & scanline.
 */
export const BlueprintPhoneFrame: React.FC<{
  topObstructionLabel?: string;
  bottomObstructionLabel?: string;
  rightRailLabel?: string;
  centerLabel?: string;
  topShutterFrame?: number;
  bottomShutterFrame?: number;
  rightRailFrame?: number;
  showExteriorDimensions?: boolean;
  showLaserScanline?: boolean;
  width?: number;
  height?: number;
  styleId: ReelStyleId;
}> = ({
  topObstructionLabel = 'TOP HUD · 250 PX',
  bottomObstructionLabel = 'BOTTOM HUD · 420 PX',
  rightRailLabel = '140 PX',
  centerLabel = '1080 × 1920',
  topShutterFrame = 0,
  bottomShutterFrame = 0,
  rightRailFrame,
  showExteriorDimensions = true,
  showLaserScanline = true,
  width = 460,
  height = 690,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const topP =
    frame >= topShutterFrame
      ? spring({ frame: frame - topShutterFrame, fps, config: { damping: 18, stiffness: 205 } })
      : 0.25;
  const botP =
    frame >= bottomShutterFrame
      ? spring({ frame: frame - bottomShutterFrame, fps, config: { damping: 18, stiffness: 205 } })
      : 0.25;
  const railP =
    rightRailFrame !== undefined && frame >= rightRailFrame
      ? spring({ frame: frame - rightRailFrame, fps, config: { damping: 18, stiffness: 205 } })
      : 0;
  const scanY = interpolate(frame % 88, [0, 87], [16, height - 20]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {showExteriorDimensions && (
        <div
          style={{
            width,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 12,
            fontFamily: REEL_FONTS.mono,
            fontSize: 15,
            fontWeight: 700,
            color: tokens.mutedInk,
          }}
        >
          <div style={{ flex: 1, height: 1.5, backgroundColor: tokens.surfaceBorder }} />
          <span>1080 PX</span>
          <div style={{ flex: 1, height: 1.5, backgroundColor: tokens.surfaceBorder }} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {showExteriorDimensions && (
          <div
            style={{
              height: height - 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              fontFamily: REEL_FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              color: tokens.mutedInk,
            }}
          >
            <div style={{ flex: 1, width: 1.5, backgroundColor: tokens.surfaceBorder }} />
            <span style={{ writingMode: 'vertical-rl' }}>1920 PX</span>
            <div style={{ flex: 1, width: 1.5, backgroundColor: tokens.surfaceBorder }} />
          </div>
        )}

        <div
          style={{
            width,
            height,
            borderRadius: 34,
            backgroundColor: tokens.surfaceBg,
            border: `2.8px solid ${tokens.ink}`,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: tokens.cardShadow,
          }}
        >
          {/* Top Shutter */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 102 * topP,
              overflow: 'hidden',
              backgroundColor: tokens.accentSoft,
              borderBottom: `2.5px solid ${tokens.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 800,
              color: tokens.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {topObstructionLabel}
          </div>

          {/* Right Rail */}
          {railP > 0.04 && (
            <div
              style={{
                position: 'absolute',
                top: 165,
                right: 0,
                width: 82 * railP,
                height: 330,
                overflow: 'hidden',
                backgroundColor: tokens.accentSoft,
                borderLeft: `2.5px solid ${tokens.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: REEL_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                color: tokens.ink,
                whiteSpace: 'nowrap',
              }}
            >
              {rightRailLabel}
            </div>
          )}

          {/* Center Window */}
          <div
            style={{
              position: 'absolute',
              top: 118,
              left: 24,
              right: railP > 0.05 ? 96 : 24,
              bottom: 172,
              borderRadius: 18,
              border: `2px dashed ${tokens.surfaceBorder}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <ReelVectorIcon kind="crop" size={44} color={tokens.accent} />
            <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 20, fontWeight: 800, color: tokens.ink }}>
              {centerLabel}
            </span>
          </div>

          {/* Bottom Shutter */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 158 * botP,
              overflow: 'hidden',
              backgroundColor: tokens.accentSoft,
              borderTop: `2.5px solid ${tokens.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 800,
              color: tokens.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {bottomObstructionLabel}
          </div>

          {showLaserScanline && (
            <div
              style={{
                position: 'absolute',
                top: scanY,
                left: 0,
                right: 0,
                height: 2.5,
                backgroundColor: tokens.accent,
                opacity: 0.75,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 18. BlueprintEquivalence — Iconic Twin-Frame `FRAME A ≈ FRAME B` equivalence diagram (made-twice-navy #06).
 */
export const BlueprintEquivalence: React.FC<{
  leftCaption: string;
  leftMetric: string;
  leftSub: string;
  rightCaption: string;
  rightMetric: string;
  rightBadge: string;
  styleId: ReelStyleId;
}> = ({ leftCaption, leftMetric, leftSub, rightCaption, rightMetric, rightBadge, styleId }) => {
  const tokens = REEL_STYLES[styleId];

  return (
    <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 356,
            height: 580,
            borderRadius: 30,
            backgroundColor: tokens.surfaceBg,
            border: `2.5px solid ${tokens.surfaceBorder}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <ReelVectorIcon kind="alert" size={42} color={tokens.dangerAccent} />
          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 22, fontWeight: 800, color: tokens.ink }}>
            {leftMetric}
          </span>
          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 700, color: tokens.dangerAccent }}>
            {leftSub}
          </span>
        </div>
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 700, color: tokens.mutedInk }}>
          {leftCaption}
        </span>
      </div>

      <span style={{ fontSize: 72, fontWeight: 900, color: tokens.accent, lineHeight: 1 }}>≈</span>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 356,
            height: 580,
            borderRadius: 30,
            backgroundColor: tokens.surfaceBg,
            border: `2.8px solid ${tokens.accent}`,
            boxShadow: tokens.cardShadow,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <ReelVectorIcon kind="shield" size={44} color={tokens.accent} />
          <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 24, fontWeight: 850, color: tokens.ink }}>
            {rightMetric}
          </span>
          <span
            style={{
              padding: '5px 14px',
              borderRadius: 999,
              backgroundColor: tokens.accent,
              color: tokens.accentInk,
              fontFamily: REEL_FONTS.mono,
              fontSize: 14,
              fontWeight: 850,
            }}
          >
            {rightBadge}
          </span>
        </div>
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 800, color: tokens.accent }}>
          {rightCaption}
        </span>
      </div>
    </div>
  );
};

/**
 * 19. SpecSheetMarquee — Architectural `REV B` 2x2 spec sheet wrapped in 4-handle CAD selection marquee + 3-chip strip + monumental footer.
 */
export const SpecSheetMarquee: React.FC<{
  specs: Array<{ key: string; value: string; note: string; highlight?: boolean }>;
  stripItems?: Array<{ icon: VectorIconKind; label: string; status: string }>;
  footerOverline: string;
  footerTitle: string;
  styleId: ReelStyleId;
  marqueeStartFrame?: number;
}> = ({ specs, stripItems, footerOverline, footerTitle, styleId, marqueeStartFrame = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const draw =
    frame >= marqueeStartFrame
      ? spring({ frame: frame - marqueeStartFrame, fps, config: { damping: 19, stiffness: 195 } })
      : 0;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div
        style={{
          position: 'relative',
          padding: 22,
          border: `2px dashed ${tokens.accent}`,
          backgroundColor: tokens.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.62)',
        }}
      >
        {[
          { top: -5, left: -5 },
          { top: -5, right: -5 },
          { bottom: -5, left: -5 },
          { bottom: -5, right: -5 },
        ].map((pos, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              width: 10,
              height: 10,
              backgroundColor: tokens.accent,
              opacity: draw,
              ...pos,
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            top: -18,
            left: -18,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: `2px solid ${tokens.ink}`,
            backgroundColor: tokens.canvasBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: REEL_FONTS.mono,
            fontSize: 18,
            fontWeight: 800,
            color: tokens.ink,
            opacity: draw,
          }}
        >
          +
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {specs.map((item) => (
            <div
              key={item.key}
              style={{
                borderRadius: 18,
                backgroundColor: item.highlight ? tokens.accent : tokens.surfaceBg,
                border: `2.5px solid ${item.highlight ? tokens.accent : tokens.ink}`,
                padding: '22px 22px',
              }}
            >
              <div
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: item.highlight ? tokens.accentInk : tokens.mutedInk,
                }}
              >
                {item.key}
              </div>
              <div
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 42,
                  fontWeight: 850,
                  color: item.highlight ? tokens.accentInk : tokens.ink,
                  marginTop: 8,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {item.value}
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: item.highlight ? tokens.accentInk : tokens.mutedInk,
                  marginTop: 4,
                }}
              >
                {item.note}
              </div>
            </div>
          ))}
        </div>
      </div>

      {stripItems && stripItems.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${stripItems.length}, 1fr)`, gap: 16 }}>
          {stripItems.map((pl) => (
            <div
              key={pl.label}
              style={{
                borderRadius: 16,
                backgroundColor: tokens.surfaceBg,
                border: `2px solid ${tokens.ink}`,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <ReelVectorIcon kind={pl.icon} size={24} color={tokens.accent} />
                <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 13, fontWeight: 800, color: tokens.accent }}>
                  {pl.status}
                </span>
              </div>
              <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 17, fontWeight: 800, color: tokens.ink }}>
                {pl.label}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center', paddingBottom: 6 }}>
        <div
          style={{
            fontFamily: REEL_FONTS.mono,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: tokens.mutedInk,
            marginBottom: 6,
          }}
        >
          {footerOverline}
        </div>
        <div
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 102,
            fontWeight: 900,
            letterSpacing: '-0.045em',
            color: tokens.ink,
            lineHeight: 0.95,
          }}
        >
          {footerTitle}
        </div>
      </div>
    </div>
  );
};

/**
 * 20. IphonePreviewFrame — Sleek Dynamic Island 9:16 device frame displaying a real 2x asset or custom child view.
 */
export const IphonePreviewFrame: React.FC<{
  imageSrc?: string;
  badgeLeftText?: string;
  badgeRightText?: string;
  captionHandleText?: string;
  width?: number;
  height?: number;
  styleId: ReelStyleId;
  children?: React.ReactNode;
}> = ({
  imageSrc,
  badgeLeftText,
  badgeRightText,
  captionHandleText,
  width = 470,
  height = 820,
  styleId,
  children,
}) => {
  const tokens = REEL_STYLES[styleId];
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 48,
        backgroundColor: '#141720',
        border: `4px solid ${tokens.isDark ? '#F8FAFC' : '#18181B'}`,
        padding: 14,
        boxSizing: 'border-box',
        boxShadow: tokens.cardShadow,
        position: 'relative',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 36,
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: tokens.surfaceBg,
        }}
      >
        {imageSrc && (
          <Img
            src={staticFile(imageSrc)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        {children}

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 118,
            height: 28,
            borderRadius: 999,
            backgroundColor: '#090A0E',
          }}
        />

        {(badgeLeftText || badgeRightText) && (
          <div
            style={{
              position: 'absolute',
              bottom: captionHandleText ? 196 : 36,
              left: 24,
              right: 54,
              padding: '15px 18px',
              borderRadius: 16,
              backgroundColor: '#090A0E',
              border: `2.5px solid ${tokens.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 20, fontWeight: 800, color: '#F8FAFC' }}>
              {badgeLeftText}
            </span>
            {badgeRightText && (
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: tokens.accent,
                  color: tokens.accentInk,
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 850,
                }}
              >
                {badgeRightText}
              </span>
            )}
          </div>
        )}

        {captionHandleText && (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 160,
              backgroundColor: 'rgba(9, 10, 14, 0.76)',
              borderTop: '1.5px solid rgba(255,255,255,0.22)',
              padding: '20px 24px',
              fontFamily: REEL_FONTS.sans,
              fontSize: 18,
              color: '#CBD5E1',
            }}
          >
            {captionHandleText}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 21. CodeSqlInspector — Dark Geist Mono SQL/JSON/CLI parameter inspector table (passwords-tech #02..#03).
 */
export const CodeSqlInspector: React.FC<{
  windowTitle: string;
  queryLine: string;
  rows: Array<{ key: string; value: string; pill: string; highlightAtFrame: number }>;
  footerPills?: string[];
  styleId: ReelStyleId;
}> = ({ windowTitle, queryLine, rows, footerPills = [], styleId }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];

  return (
    <CrispBrowserCard url={windowTitle} title="inspector" styleId={styleId} darkChrome>
      <div style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 18, color: '#94A3B8' }}>{queryLine}</div>

        <div
          style={{
            borderRadius: 18,
            border: `1.5px solid ${tokens.accent}`,
            overflow: 'hidden',
          }}
        >
          {rows.map((r, idx) => {
            const hi = frame >= r.highlightAtFrame;
            return (
              <div
                key={r.key}
                style={{
                  padding: '20px 24px',
                  backgroundColor: hi ? tokens.accentSoft : '#10131C',
                  borderTop: idx > 0 ? '1px solid rgba(255,255,255,0.10)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, color: '#94A3B8' }}>{r.key}</div>
                  <div
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: r.value.length > 24 ? 22 : 28,
                      fontWeight: 800,
                      color: hi ? tokens.accent : '#F8FAFC',
                      marginTop: 6,
                    }}
                  >
                    {r.value}
                  </div>
                </div>

                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: hi ? tokens.accent : 'rgba(255,255,255,0.08)',
                    color: hi ? tokens.accentInk : '#94A3B8',
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {r.pill}
                </span>
              </div>
            );
          })}
        </div>

        {footerPills.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {footerPills.map((tool) => (
              <div
                key={tool}
                style={{
                  padding: '10px 18px',
                  borderRadius: 12,
                  backgroundColor: '#181D2A',
                  border: '1.5px solid rgba(255,255,255,0.14)',
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 19,
                  fontWeight: 680,
                  color: '#E2E8F0',
                }}
              >
                {tool}
              </div>
            ))}
          </div>
        )}
      </div>
    </CrispBrowserCard>
  );
};

/**
 * 22. BeforeAfterSlider — Split vertical wipe comparing Before vs After 2x product captures or custom views.
 */
export const BeforeAfterSlider: React.FC<{
  beforeNode: React.ReactNode;
  afterNode: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  wipeStartFrame: number;
  wipeDurationFrames?: number;
  height?: number;
  styleId: ReelStyleId;
}> = ({
  beforeNode,
  afterNode,
  beforeLabel = 'BEFORE',
  afterLabel = 'AFTER',
  wipeStartFrame,
  wipeDurationFrames = 28,
  height = 720,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const wipe = spring({
    frame: Math.max(0, frame - wipeStartFrame),
    fps,
    durationInFrames: wipeDurationFrames,
    config: { damping: 20, stiffness: 170 },
  });
  const splitPct = interpolate(wipe, [0, 1], [18, 82]);

  return (
    <div
      style={{
        width: '100%',
        height,
        borderRadius: 28,
        border: `2.5px solid ${tokens.ink}`,
        overflow: 'hidden',
        position: 'relative',
        boxShadow: tokens.cardShadow,
        backgroundColor: tokens.surfaceBg,
      }}
    >
      <div style={{ position: 'absolute', inset: 0 }}>{beforeNode}</div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
        }}
      >
        {afterNode}
      </div>

      {/* Divider handle */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${splitPct}%`,
          width: 4,
          backgroundColor: tokens.accent,
          transform: 'translateX(-2px)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 52,
            height: 52,
            borderRadius: '50%',
            backgroundColor: tokens.accent,
            border: '3px solid #FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ReelVectorIcon kind="sliders" size={24} color={tokens.accentInk} />
        </div>
      </div>

      <span
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          padding: '6px 14px',
          borderRadius: 999,
          backgroundColor: tokens.accent,
          color: tokens.accentInk,
          fontFamily: REEL_FONTS.mono,
          fontSize: 15,
          fontWeight: 800,
        }}
      >
        {afterLabel}
      </span>
      <span
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          padding: '6px 14px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          color: '#FFFFFF',
          fontFamily: REEL_FONTS.mono,
          fontSize: 15,
          fontWeight: 800,
        }}
      >
        {beforeLabel}
      </span>
    </div>
  );
};

/**
 * 23. LiveScreenshotZoom — Sharp 2x real-browser screenshot stage with smooth focal push-in & callout badge (Shotcraft Q2).
 */
export const LiveScreenshotZoom: React.FC<{
  url: string;
  imageSrc: string;
  calloutText?: string;
  zoomStartFrame?: number;
  zoomScale?: number;
  originXPercent?: number;
  originYPercent?: number;
  styleId: ReelStyleId;
}> = ({
  url,
  imageSrc,
  calloutText,
  zoomStartFrame = 12,
  zoomScale = 1.24,
  originXPercent = 50,
  originYPercent = 50,
  styleId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const z =
    frame >= zoomStartFrame
      ? spring({ frame: frame - zoomStartFrame, fps, config: { damping: 20, stiffness: 170 } })
      : 0;

  return (
    <CrispBrowserCard url={url} styleId={styleId}>
      <div style={{ height: 680, overflow: 'hidden', position: 'relative' }}>
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transformOrigin: `${originXPercent}% ${originYPercent}%`,
            transform: `scale(${1 + z * (zoomScale - 1)})`,
          }}
        />
        {calloutText && (
          <div
            style={{
              position: 'absolute',
              bottom: 22,
              left: 22,
              padding: '10px 18px',
              borderRadius: 999,
              backgroundColor: tokens.accent,
              color: tokens.accentInk,
              fontFamily: REEL_FONTS.mono,
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            {calloutText}
          </div>
        )}
      </div>
    </CrispBrowserCard>
  );
};

/**
 * 24. InteractiveToggleList — 3–5 crisp rows with sequential spring toggle switches.
 */
export const InteractiveToggleList: React.FC<{
  header: string;
  items: Array<{ icon: VectorIconKind; label: string; sub: string; flipFrame: number }>;
  styleId: ReelStyleId;
}> = ({ header, items, styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        padding: '28px 30px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div style={{ fontFamily: REEL_FONTS.mono, fontSize: 15, fontWeight: 700, color: tokens.mutedInk }}>
        {header}
      </div>
      {items.map((it) => {
        const on =
          frame >= it.flipFrame
            ? spring({ frame: frame - it.flipFrame, fps, config: { damping: 17, stiffness: 220 } })
            : 0;
        return (
          <div
            key={it.label}
            style={{
              padding: '18px 20px',
              borderRadius: 18,
              backgroundColor: on > 0.4 ? tokens.accentSoft : 'transparent',
              border: `2px solid ${on > 0.4 ? tokens.accent : tokens.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ReelVectorIcon kind={it.icon} size={28} color={tokens.accent} />
              <div>
                <div style={{ fontSize: 24, fontWeight: 780, color: tokens.ink }}>{it.label}</div>
                <div style={{ fontSize: 18, color: tokens.mutedInk }}>{it.sub}</div>
              </div>
            </div>

            <div
              style={{
                width: 78,
                height: 42,
                borderRadius: 999,
                backgroundColor: on > 0.4 ? tokens.accent : tokens.pillInactiveBg,
                padding: 4,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  transform: `translateX(${on * 36}px)`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 25. CalendarScheduleGrid — 7-column Mon–Sun weekly content/automation calendar grid (inspired by DhSXCN0uq96 #10 & Opus56 #06).
 */
export const CalendarScheduleGrid: React.FC<{
  title: string;
  filledSlotsCount?: number;
  startPopFrame?: number;
  styleId: ReelStyleId;
}> = ({ title, filledSlotsCount = 14, startPopFrame = 4, styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2.5px solid ${tokens.accent}`,
        boxShadow: tokens.cardShadow,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '20px 26px',
          backgroundColor: tokens.accent,
          color: tokens.accentInk,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ReelVectorIcon kind="calendar" size={26} color={tokens.accentInk} />
          <span style={{ fontSize: 25, fontWeight: 820 }}>{title}</span>
        </div>
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 800 }}>AUTO-QUEUED</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          borderBottom: `1.5px solid ${tokens.surfaceBorder}`,
          backgroundColor: tokens.pillInactiveBg,
        }}
      >
        {days.map((d) => (
          <div
            key={d}
            style={{
              padding: '12px 0',
              textAlign: 'center',
              fontFamily: REEL_FONTS.mono,
              fontSize: 14,
              fontWeight: 800,
              color: tokens.mutedInk,
            }}
          >
            {d}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', padding: 16, gap: 12 }}>
        {Array.from({ length: 21 }).map((_, slotIdx) => {
          const isScheduled = slotIdx < filledSlotsCount;
          const pop =
            isScheduled && frame >= startPopFrame + slotIdx * 2
              ? spring({
                  frame: frame - (startPopFrame + slotIdx * 2),
                  fps,
                  config: { damping: 16, stiffness: 240 },
                })
              : 0;
          return (
            <div
              key={slotIdx}
              style={{
                height: 102,
                borderRadius: 16,
                backgroundColor: pop > 0.2 ? tokens.accentSoft : 'transparent',
                border: `2px ${pop > 0.2 ? 'solid' : 'dashed'} ${
                  pop > 0.2 ? tokens.accent : tokens.surfaceBorder
                }`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {pop > 0.1 && (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    backgroundColor: tokens.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${pop})`,
                  }}
                >
                  <ReelVectorIcon kind="check" size={22} color={tokens.accentInk} strokeWidth={2.8} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 26. AudienceCrowdMatrix — 4x5 vector audience/seat silhouette matrix lighting up sequentially (DhSXCN0uq96 #11 & overbooking-bouncy).
 */
export const AudienceCrowdMatrix: React.FC<{
  badgeLabel: string;
  totalCount?: number;
  activeCount: number;
  counterLabel: string;
  counterValue: string;
  styleId: ReelStyleId;
  startFrame?: number;
}> = ({
  badgeLabel,
  totalCount = 20,
  activeCount,
  counterLabel,
  counterValue,
  styleId,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 28,
        backgroundColor: tokens.surfaceBg,
        border: `2px solid ${tokens.surfaceBorder}`,
        boxShadow: tokens.cardShadow,
        padding: '30px 32px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 26,
      }}
    >
      <div
        style={{
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: tokens.accent,
          color: tokens.accentInk,
          fontFamily: REEL_FONTS.mono,
          fontSize: 17,
          fontWeight: 850,
          letterSpacing: '0.08em',
        }}
      >
        {badgeLabel}
      </div>

      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 18 }}>
        {Array.from({ length: totalCount }).map((_, idx) => {
          const lit = idx < activeCount && frame >= startFrame + idx * 2;
          const pop = lit
            ? spring({ frame: frame - (startFrame + idx * 2), fps, config: { damping: 16, stiffness: 230 } })
            : 0;
          const fillCol = lit ? tokens.accent : tokens.pillInactiveBg;
          return (
            <div
              key={idx}
              style={{
                height: 86,
                borderRadius: 18,
                backgroundColor: lit ? tokens.accentSoft : 'transparent',
                border: `2px solid ${lit ? tokens.accent : tokens.surfaceBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${lit ? 0.92 + 0.08 * pop : 1})`,
              }}
            >
              <ReelVectorIcon kind="users" size={32} color={lit ? tokens.accent : tokens.mutedInk} />
            </div>
          );
        })}
      </div>

      <div
        style={{
          width: '100%',
          borderTop: `1.5px solid ${tokens.surfaceBorder}`,
          paddingTop: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <span style={{ fontFamily: REEL_FONTS.mono, fontSize: 16, fontWeight: 700, color: tokens.mutedInk }}>
          {counterLabel}
        </span>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 44,
            fontWeight: 900,
            color: tokens.accent,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {counterValue}
        </span>
      </div>
    </div>
  );
};
