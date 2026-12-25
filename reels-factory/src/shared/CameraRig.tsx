import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from './springPresets';

export interface CameraKeyframe {
  /** Frame when camera begins moving toward this focal state */
  atFrame: number;
  /** Zoom multiplier: 1.0 = full frame, 1.8–2.3 = tight 200% micro-interaction zoom */
  zoom: number;
  /** Focal offset in px from center (positive X shifts content left to focus right; negative X shifts right) */
  panX?: number;
  /** Focal offset in px from center */
  panY?: number;
  /** Subtle 2.5D perspective tilt in degrees (-5 to +5 max; keep 0 for flat crispness) */
  tiltX?: number;
  tiltY?: number;
}

export interface CameraRigProps {
  keyframes: CameraKeyframe[];
  /** Continuous gentle handheld/ambient float so zero frames ever look frozen (default true) */
  ambientFloat?: boolean;
  /** Top thin retention progress bar color (omit to hide) */
  progressColor?: string;
  background?: string;
  children: React.ReactNode;
}

/**
 * Virtual Cinema Camera for 9:16 Product Reels.
 * Wraps real 2x Retina app screenshots/UI and smoothly zooms 100% -> 220% onto the single
 * hero interaction while keeping 70% of surrounding visual noise out of frame.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  keyframes,
  ambientFloat = true,
  progressColor,
  background = '#090B10',
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const sorted = [...keyframes].sort((a, b) => a.atFrame - b.atFrame);
  const base = sorted[0] ?? { atFrame: 0, zoom: 1, panX: 0, panY: 0, tiltX: 0, tiltY: 0 };

  let zoom = base.zoom;
  let panX = base.panX ?? 0;
  let panY = base.panY ?? 0;
  let tiltX = base.tiltX ?? 0;
  let tiltY = base.tiltY ?? 0;

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!;
    const curr = sorted[i]!;
    if (frame >= curr.atFrame) {
      const p = spring({
        frame: frame - curr.atFrame,
        fps,
        config: SPRING_PRESETS.cameraZoom,
      });
      zoom = interpolate(p, [0, 1], [zoom, curr.zoom]);
      panX = interpolate(p, [0, 1], [panX, curr.panX ?? 0]);
      panY = interpolate(p, [0, 1], [panY, curr.panY ?? 0]);
      tiltX = interpolate(p, [0, 1], [tiltX, curr.tiltX ?? 0]);
      tiltY = interpolate(p, [0, 1], [tiltY, curr.tiltY ?? 0]);
    } else {
      void prev;
      break;
    }
  }

  // Deterministic subtle ambient drift (never Math.random!) so no two frames are identical
  const driftX = ambientFloat ? Math.sin(frame / 22) * 4 : 0;
  const driftY = ambientFloat ? Math.cos(frame / 28) * 5 : 0;

  const progress = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  return (
    <AbsoluteFill style={{ background, overflow: 'hidden', perspective: 1600 }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${panX + driftX}px, ${panY + driftY}px, 0) scale(${zoom}) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          transformOrigin: '50% 44%',
          willChange: 'transform',
        }}
      >
        {children}
      </AbsoluteFill>

      {progressColor ? (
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
              width: `${progress}%`,
              height: '100%',
              background: progressColor,
              boxShadow: `0 0 16px ${progressColor}`,
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
