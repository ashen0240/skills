import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, REEL_V2_LAYOUT, ReelStyleId } from '../reelStyles';

export type SceneTransitionMode =
  | 'soft-rise'
  | 'whip-left'
  | 'whip-right'
  | 'whip-up'
  | 'zoom-in'
  | 'zoom-out'
  | 'none';

/**
 * 1. SceneFrame — Safe-positioned 912x984 center stage wrapper (y = 524..1508, x = 84..996)
 * Supports ReelFactory directional velocity transitions (`whip-left`, `whip-up`, `zoom-in`) with optical velocity blur
 * and zero blank-frame dips (`opacity >= 0.88` on first frame, overlapping cleanly when Sequence overlaps by 6f).
 */
export const SceneFrame: React.FC<{
  enterDelayFrames?: number;
  align?: 'center' | 'stretch' | 'space-between';
  paddingRight?: number;
  enterTransition?: SceneTransitionMode;
  exitTransition?: SceneTransitionMode;
  sceneDurationInFrames?: number;
  children: React.ReactNode;
}> = ({
  enterDelayFrames = 0,
  align = 'center',
  paddingRight = 0,
  enterTransition = 'soft-rise',
  exitTransition = 'none',
  sceneDurationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - enterDelayFrames),
    fps,
    config:
      enterTransition === 'whip-left' || enterTransition === 'whip-right' || enterTransition === 'whip-up'
        ? { damping: 21, stiffness: 290, mass: 0.52 }
        : { damping: 19, stiffness: 205, mass: 0.58 },
  });

  const exitProgress =
    sceneDurationInFrames !== undefined && exitTransition !== 'none'
      ? interpolate(frame, [Math.max(0, sceneDurationInFrames - 7), sceneDurationInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  let tx = 0;
  let ty = 0;
  let sc = 1;
  let blurPx = 0;

  if (enterTransition === 'whip-left') {
    tx += (1 - enter) * 680;
    blurPx = Math.max(blurPx, (1 - enter) * 9);
  } else if (enterTransition === 'whip-right') {
    tx -= (1 - enter) * 680;
    blurPx = Math.max(blurPx, (1 - enter) * 9);
  } else if (enterTransition === 'whip-up') {
    ty += (1 - enter) * 520;
    blurPx = Math.max(blurPx, (1 - enter) * 7.5);
  } else if (enterTransition === 'zoom-in') {
    sc *= 0.86 + 0.14 * enter;
    blurPx = Math.max(blurPx, (1 - enter) * 4);
  } else if (enterTransition === 'zoom-out') {
    sc *= 1.14 - 0.14 * enter;
    blurPx = Math.max(blurPx, (1 - enter) * 4);
  } else if (enterTransition === 'soft-rise') {
    ty += (1 - enter) * 18;
    sc *= 0.96 + 0.04 * enter;
  }

  if (exitProgress > 0) {
    if (exitTransition === 'whip-left') {
      tx -= exitProgress * 680;
      blurPx = Math.max(blurPx, exitProgress * 9);
    } else if (exitTransition === 'whip-right') {
      tx += exitProgress * 680;
      blurPx = Math.max(blurPx, exitProgress * 9);
    } else if (exitTransition === 'whip-up') {
      ty -= exitProgress * 520;
      blurPx = Math.max(blurPx, exitProgress * 7.5);
    } else if (exitTransition === 'zoom-in') {
      sc *= 1 + exitProgress * 0.18;
      blurPx = Math.max(blurPx, exitProgress * 5);
    } else if (exitTransition === 'zoom-out') {
      sc *= 1 - exitProgress * 0.16;
      blurPx = Math.max(blurPx, exitProgress * 4);
    }
  }

  const baseOpacity = enterTransition === 'none' ? 1 : 0.88 + 0.12 * Math.min(1, enter);
  const finalOpacity = exitProgress > 0 ? baseOpacity * (1 - exitProgress) : baseOpacity;

  return (
    <div
      style={{
        position: 'absolute',
        top: 496,
        left: 0,
        width: REEL_V2_LAYOUT.width,
        height: 1034,
        overflow: 'visible',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: REEL_V2_LAYOUT.stageTop - 496,
          left: REEL_V2_LAYOUT.stageLeft,
          width: REEL_V2_LAYOUT.stageWidth,
          height: REEL_V2_LAYOUT.stageHeight,
          overflow: 'visible',
          paddingRight,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: align === 'stretch' ? 'stretch' : 'center',
          justifyContent: align === 'space-between' ? 'space-between' : 'center',
          opacity: finalOpacity,
          filter: blurPx > 0.25 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
          transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${sc.toFixed(4)})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface BackgroundWindowGhost {
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: string;
  isLightSurface?: boolean;
}

/**
 * 2. DepthFocusLayer — Renders 1 or 2 recognizable miniature Z-depth blurred background windows
 * cleanly parked above (`placement="top"`) or below (`placement="bottom"`) the active foreground card (passwords-tech #4..#6).
 */
export const DepthFocusLayer: React.FC<{
  windows: BackgroundWindowGhost[];
  placement?: 'top' | 'bottom';
  blurPx?: number;
  opacity?: number;
}> = ({ windows, placement = 'top', blurPx = 4.5, opacity = 0.36 }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        ...(placement === 'top' ? { top: 8 } : { bottom: 14 }),
        display: 'grid',
        gridTemplateColumns: windows.length > 1 ? '1fr 1fr' : '1fr',
        gap: 22,
        filter: `blur(${blurPx}px)`,
        opacity,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {windows.map((w, idx) => {
        const light = Boolean(w.isLightSurface);
        return (
          <div
            key={`${w.title}-${idx}`}
            style={{
              height: 174,
              borderRadius: 18,
              backgroundColor: light ? '#FFFFFF' : '#141824',
              border: light ? '2px solid #CBD5E1' : '1.5px solid rgba(255,255,255,0.16)',
              padding: '16px 18px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#EF4444' }} />
              <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
              <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#22C55E' }} />
              <span
                style={{
                  marginLeft: 8,
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  color: light ? '#64748B' : '#94A3B8',
                }}
              >
                {w.title}
              </span>
            </div>
            <div
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 21,
                fontWeight: 800,
                color: light ? '#0F172A' : '#F8FAFC',
              }}
            >
              {w.subtitle}
            </div>
            {w.badgeText && (
              <span
                style={{
                  alignSelf: 'flex-start',
                  padding: '6px 12px',
                  borderRadius: 8,
                  backgroundColor: w.badgeColor || '#16A34A',
                  color: '#FFFFFF',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                {w.badgeText}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * 3. SplitCompareStage — Side-by-side 2-column stage where focus smoothly shifts from one side to the other at `switchFocusFrame`.
 */
export const SplitCompareStage: React.FC<{
  left: React.ReactNode;
  right: React.ReactNode;
  initialFocus?: 'left' | 'right' | 'both';
  switchFocusFrame?: number;
  gap?: number;
}> = ({ left, right, initialFocus = 'right', switchFocusFrame, gap = 24 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const switched =
    switchFocusFrame !== undefined && frame >= switchFocusFrame
      ? spring({ frame: frame - switchFocusFrame, fps, config: { damping: 18, stiffness: 200 } })
      : 0;

  let leftFocus = 1;
  let rightFocus = 1;
  if (initialFocus === 'right') {
    leftFocus = interpolate(switched, [0, 1], [0, 1]);
    rightFocus = interpolate(switched, [0, 1], [1, 0]);
  } else if (initialFocus === 'left') {
    leftFocus = interpolate(switched, [0, 1], [1, 0]);
    rightFocus = interpolate(switched, [0, 1], [0, 1]);
  }

  return (
    <div
      style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap,
        alignItems: 'center',
      }}
    >
      <div
        style={{
          transform: `scale(${0.95 + 0.08 * leftFocus})`,
          opacity: 0.76 + 0.24 * leftFocus,
        }}
      >
        {left}
      </div>
      <div
        style={{
          transform: `scale(${0.95 + 0.08 * rightFocus})`,
          opacity: 0.76 + 0.24 * rightFocus,
        }}
      >
        {right}
      </div>
    </div>
  );
};

/**
 * 4. MacroZoomCamera — Smooth, shake-free spring camera push-in (`1.0x -> targetScale`) triggered at `zoomStartFrame`.
 */
export const MacroZoomCamera: React.FC<{
  zoomStartFrame: number;
  zoomEndFrame?: number;
  targetScale?: number;
  panX?: number;
  panY?: number;
  children: React.ReactNode;
}> = ({ zoomStartFrame, zoomEndFrame, targetScale = 1.15, panX = 0, panY = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomIn =
    frame >= zoomStartFrame
      ? spring({ frame: frame - zoomStartFrame, fps, config: { damping: 20, stiffness: 175 } })
      : 0;
  const zoomOut =
    zoomEndFrame !== undefined && frame >= zoomEndFrame
      ? spring({ frame: frame - zoomEndFrame, fps, config: { damping: 20, stiffness: 175 } })
      : 0;
  const p = Math.max(0, zoomIn - zoomOut);

  return (
    <div
      style={{
        width: '100%',
        transformOrigin: 'center center',
        transform: `translate(${p * panX}px, ${p * panY}px) scale(${1 + p * (targetScale - 1)})`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 5. SpotlightOverlay — Soft radial stage spotlight (zero hard polygon triangle vertices) for high-contrast dark pivot beats.
 */
export const SpotlightOverlay: React.FC<{
  accentColor?: string;
  diameter?: number;
  children: React.ReactNode;
}> = ({ accentColor = 'rgba(59, 130, 246, 0.22)', diameter = 780, children }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: diameter,
          height: diameter,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
};

export interface WireConnection {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  dashed?: boolean;
}

/**
 * 6. WiredNodeDiagram — Full-stage 912x984 SVG connector harness with pixel-flush Bezier curves and terminal junction dots.
 */
export const WiredNodeDiagram: React.FC<{
  wires: WireConnection[];
  styleId: ReelStyleId;
  drawStartFrame?: number;
}> = ({ wires, styleId, drawStartFrame = 0 }) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];
  const progress = interpolate(frame - drawStartFrame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg
      width={REEL_V2_LAYOUT.stageWidth}
      height={REEL_V2_LAYOUT.stageHeight}
      viewBox={`0 0 ${REEL_V2_LAYOUT.stageWidth} ${REEL_V2_LAYOUT.stageHeight}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: progress,
        zIndex: 1,
      }}
    >
      {wires.map((w, idx) => {
        const midY = (w.fromY + w.toY) / 2;
        const d =
          Math.abs(w.fromX - w.toX) < 4
            ? `M ${w.fromX} ${w.fromY} L ${w.toX} ${w.toY}`
            : `M ${w.fromX} ${w.fromY} C ${w.fromX} ${midY}, ${w.toX} ${midY}, ${w.toX} ${w.toY}`;
        return (
          <g key={idx}>
            <path
              d={d}
              fill="none"
              stroke={tokens.accent}
              strokeWidth={2.8}
              strokeDasharray={w.dashed ? '7 7' : undefined}
            />
            <circle cx={w.fromX} cy={w.fromY} r={5.5} fill={tokens.accent} />
            <circle cx={w.toX} cy={w.toY} r={5.5} fill={tokens.accent} />
          </g>
        );
      })}
    </svg>
  );
};

export interface SpatialWorldSurface {
  id: string;
  /** Center X inside the 912x984 stage world (456 = center) */
  cx: number;
  /** Center Y inside the 912x984 stage world (492 = center) */
  cy: number;
  width: number;
  content: React.ReactNode;
}

export interface SpatialCameraShot {
  startFrame: number;
  /** Surface `id` to focus on, or `'all'` to pull back and reveal the entire spatial architecture */
  focusId: string | 'all';
  scale?: number;
  offsetX?: number;
  offsetY?: number;
}

/**
 * 7. SpatialWorldCamera — Multi-surface persistent world camera (passwords-tech & made-twice-navy exact architecture).
 * Keeps 2–4 connected surfaces alive on one continuous canvas; smoothly pans & zooms the virtual camera between them
 * while unfocused background surfaces receive optical Z-depth blur (`blur(5px)`, `opacity: 0.34`), then pulls out to `'all'`.
 */
export const SpatialWorldCamera: React.FC<{
  surfaces: SpatialWorldSurface[];
  shots: SpatialCameraShot[];
  wires?: WireConnection[];
  styleId: ReelStyleId;
}> = ({ surfaces, shots, wires = [], styleId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stageCx = REEL_V2_LAYOUT.stageWidth / 2;
  const stageCy = REEL_V2_LAYOUT.stageHeight / 2;

  const targetForShot = (shot: SpatialCameraShot) => {
    if (shot.focusId === 'all') {
      return {
        tx: shot.offsetX ?? 0,
        ty: shot.offsetY ?? 0,
        scale: shot.scale ?? 0.96,
      };
    }
    const surf = surfaces.find((s) => s.id === shot.focusId);
    if (!surf) return { tx: 0, ty: 0, scale: 1 };
    const sc = shot.scale ?? 1.24;
    return {
      tx: (stageCx - surf.cx) * sc + (shot.offsetX ?? 0),
      ty: (stageCy - surf.cy) * sc + (shot.offsetY ?? 0),
      scale: sc,
    };
  };

  const sortedShots = [...shots].sort((a, b) => a.startFrame - b.startFrame);
  const first = sortedShots[0] ?? { startFrame: 0, focusId: 'all' };
  let cam = targetForShot(first);
  let activeFocusId = first.focusId;

  for (let i = 1; i < sortedShots.length; i++) {
    const sh = sortedShots[i]!;
    if (frame >= sh.startFrame) {
      activeFocusId = sh.focusId;
      const p = spring({
        frame: frame - sh.startFrame,
        fps,
        config: { damping: 21, stiffness: 155, mass: 0.72 },
      });
      const next = targetForShot(sh);
      cam = {
        tx: cam.tx + (next.tx - cam.tx) * p,
        ty: cam.ty + (next.ty - cam.ty) * p,
        scale: cam.scale + (next.scale - cam.scale) * p,
      };
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: REEL_V2_LAYOUT.stageTop,
        left: REEL_V2_LAYOUT.stageLeft,
        width: REEL_V2_LAYOUT.stageWidth,
        height: REEL_V2_LAYOUT.stageHeight,
        overflow: 'visible',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'center center',
          transform: `translate(${cam.tx.toFixed(1)}px, ${cam.ty.toFixed(1)}px) scale(${cam.scale.toFixed(4)})`,
        }}
      >
        {wires.length > 0 && <WiredNodeDiagram wires={wires} styleId={styleId} />}
        {surfaces.map((surf) => {
          const isFocused = activeFocusId === 'all' || activeFocusId === surf.id;
          return (
            <div
              key={surf.id}
              style={{
                position: 'absolute',
                left: surf.cx - surf.width / 2,
                top: surf.cy,
                width: surf.width,
                transform: 'translateY(-50%)',
                filter: isFocused ? 'none' : 'blur(5px)',
                opacity: isFocused ? 1 : 0.34,
                zIndex: isFocused ? 10 : 2,
              }}
            >
              {surf.content}
            </div>
          );
        })}
      </div>
    </div>
  );
};
