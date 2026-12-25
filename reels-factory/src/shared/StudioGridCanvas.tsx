import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { REEL_FONTS, REEL_STYLES, REEL_V2_LAYOUT, ReelStyleId } from './reelStyles';

export interface StudioGridCanvasProps {
  styleId: ReelStyleId;
  /** Technical spec caption shown on blueprint corner crop frame (e.g. "FIG. 01 · 9:16 SAFE ZONE") */
  blueprintFigLabel?: string;
  blueprintRevLabel?: string;
  /** Subtle deterministic grid glide so background feels tactile without camera shake */
  subtleGridDrift?: boolean;
  children?: React.ReactNode;
}

export const StudioGridCanvas: React.FC<StudioGridCanvasProps> = ({
  styleId,
  blueprintFigLabel,
  blueprintRevLabel = 'REV A · 1:1',
  subtleGridDrift = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const tokens = REEL_STYLES[styleId];
  const isBlueprint = styleId === 'blueprint' || styleId === 'blueprint-light-sheet';

  const patternIdMajor = `rf-grid-major-${styleId}`;
  const patternIdMinor = `rf-grid-minor-${styleId}`;
  const minorSize = tokens.gridSubdivisions > 1 ? tokens.gridSize / tokens.gridSubdivisions : 0;

  // Very gentle 0.35px/frame parallax drift so the grid breathes subtly without looking jittery
  const offsetX = subtleGridDrift ? -((frame * 0.35) % tokens.gridSize) : 0;
  const offsetY = subtleGridDrift ? -((frame * 0.25) % tokens.gridSize) : 0;

  const cropLeft = REEL_V2_LAYOUT.stageLeft - 14;
  const cropRight = REEL_V2_LAYOUT.stageRight + 14;
  const cropTop = REEL_V2_LAYOUT.stageTop - 22;
  const cropBottom = REEL_V2_LAYOUT.stageBottom + 16;
  const tickColor =
    styleId === 'blueprint-light-sheet' ? 'rgba(10, 34, 70, 0.38)' : 'rgba(147, 197, 253, 0.38)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.canvasBg,
        overflow: 'hidden',
        fontFamily: REEL_FONTS.sans,
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          {minorSize > 0 && (
            <pattern
              id={patternIdMinor}
              width={minorSize}
              height={minorSize}
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(${offsetX} ${offsetY})`}
            >
              <path
                d={`M ${minorSize} 0 L 0 0 0 ${minorSize}`}
                fill="none"
                stroke={tokens.gridMinorColor}
                strokeWidth={1}
              />
            </pattern>
          )}
          <pattern
            id={patternIdMajor}
            width={tokens.gridSize}
            height={tokens.gridSize}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${offsetX} ${offsetY})`}
          >
            {minorSize > 0 && <rect width={tokens.gridSize} height={tokens.gridSize} fill={`url(#${patternIdMinor})`} />}
            <path
              d={`M ${tokens.gridSize} 0 L 0 0 0 ${tokens.gridSize}`}
              fill="none"
              stroke={tokens.gridMajorColor}
              strokeWidth={1.5}
            />
          </pattern>
        </defs>

        <rect width={1080} height={1920} fill={`url(#${patternIdMajor})`} />

        {isBlueprint && (
          <g>
            {/* 4 Corner L-crop technical registration marks */}
            <path
              d={`M ${cropLeft} ${cropTop + 26} L ${cropLeft} ${cropTop} L ${cropLeft + 26} ${cropTop}`}
              fill="none"
              stroke={tickColor}
              strokeWidth={2}
            />
            <path
              d={`M ${cropRight - 26} ${cropTop} L ${cropRight} ${cropTop} L ${cropRight} ${cropTop + 26}`}
              fill="none"
              stroke={tickColor}
              strokeWidth={2}
            />
            <path
              d={`M ${cropLeft} ${cropBottom - 26} L ${cropLeft} ${cropBottom} L ${cropLeft + 26} ${cropBottom}`}
              fill="none"
              stroke={tickColor}
              strokeWidth={2}
            />
            <path
              d={`M ${cropRight - 26} ${cropBottom} L ${cropRight} ${cropBottom} L ${cropRight} ${cropBottom - 26}`}
              fill="none"
              stroke={tickColor}
              strokeWidth={2}
            />

            {/* Fine graduated baseline ruler ticks along cropBottom */}
            {Array.from({ length: 29 }).map((_, idx) => {
              const rx = cropLeft + 36 + idx * 31;
              if (rx > cropRight - 36) return null;
              const isMajor = idx % 4 === 0;
              return (
                <line
                  key={idx}
                  x1={rx}
                  y1={cropBottom}
                  x2={rx}
                  y2={cropBottom - (isMajor ? 10 : 5)}
                  stroke={tickColor}
                  strokeWidth={1.3}
                />
              );
            })}
          </g>
        )}
      </svg>

      {isBlueprint && blueprintFigLabel && (
        <div
          style={{
            position: 'absolute',
            top: cropTop - 26,
            left: cropLeft + 4,
            right: 1080 - cropRight + 4,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: REEL_FONTS.mono,
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: tickColor,
            pointerEvents: 'none',
          }}
        >
          <span>{blueprintFigLabel}</span>
          <span>{blueprintRevLabel}</span>
        </div>
      )}

      {children}
    </AbsoluteFill>
  );
};
