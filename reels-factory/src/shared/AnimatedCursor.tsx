import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from './springPresets';

export interface CursorWaypoint {
  /** Frame when glide begins */
  atFrame: number;
  x: number;
  y: number;
  /** Optional click frame — triggers pointer press + expanding accent ripple */
  clickAtFrame?: number;
}

export interface AnimatedCursorProps {
  waypoints: CursorWaypoint[];
  accentColor?: string;
  size?: number;
  visibleFromFrame?: number;
  visibleUntilFrame?: number;
}

/**
 * Crisp vector macOS/Studio cursor using Teleport + Spring-Glide choreography
 * and radial click ripples (never jittery raw screen-recorded OS cursors or emoji hands).
 */
export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  waypoints,
  accentColor = '#10B981',
  size = 46,
  visibleFromFrame = 0,
  visibleUntilFrame = 99999,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < visibleFromFrame || frame > visibleUntilFrame || waypoints.length === 0) {
    return null;
  }

  const sorted = [...waypoints].sort((a, b) => a.atFrame - b.atFrame);
  let x = sorted[0]!.x;
  let y = sorted[0]!.y;

  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i]!;
    if (frame >= curr.atFrame) {
      const p = spring({
        frame: frame - curr.atFrame,
        fps,
        config: SPRING_PRESETS.cursorGlide,
      });
      // Slight curved arc offset perpendicular to motion for human feel
      const arc = Math.sin(p * Math.PI) * -18;
      x = interpolate(p, [0, 1], [x, curr.x]);
      y = interpolate(p, [0, 1], [y, curr.y]) + arc;
    }
  }

  // Check active click depression & ripple across any waypoint with clickAtFrame
  let pressScale = 1;
  let activeRippleProgress: number | null = null;

  for (const wp of sorted) {
    if (wp.clickAtFrame !== undefined && frame >= wp.clickAtFrame && frame <= wp.clickAtFrame + 20) {
      const dt = frame - wp.clickAtFrame;
      pressScale = dt < 5 ? interpolate(dt, [0, 4], [1, 0.84]) : interpolate(dt, [5, 14], [0.84, 1], { extrapolateRight: 'clamp' });
      activeRippleProgress = interpolate(dt, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
    }
  }

  const entryOpacity = interpolate(frame - visibleFromFrame, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`,
        zIndex: 92,
        pointerEvents: 'none',
        opacity: entryOpacity,
      }}
    >
      {activeRippleProgress !== null ? (
        <div
          style={{
            position: 'absolute',
            left: -44,
            top: -44,
            width: 88,
            height: 88,
            borderRadius: '50%',
            border: `4px solid ${accentColor}`,
            background: `${accentColor}26`,
            transform: `scale(${0.25 + activeRippleProgress * 1.45})`,
            opacity: 1 - activeRippleProgress,
          }}
        />
      ) : null}

      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: '4px 4px',
          filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.45))',
        }}
      >
        <path
          d="M4.5 3.2L26.8 14.1C28.1 14.7 27.9 16.6 26.5 17L17.2 19.6L12.7 28.1C12.0 29.4 10.1 29.1 9.8 27.7L4.0 4.6C3.7 3.5 4.0 2.9 4.5 3.2Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
