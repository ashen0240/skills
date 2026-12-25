import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { REEL_FONTS, REEL_STYLES, REEL_V2_LAYOUT, ReelStyleId } from './reelStyles';

export interface ChapterStep {
  num: string;
  label: string;
}

export interface ChapterPillBarProps {
  steps: ChapterStep[];
  activeIndex: number;
  styleId: ReelStyleId;
  top?: number;
}

/**
 * Minimalist Chapter Pill Progress Strip reverse-engineered from DhSXCN0uq96 (#08..#14) & Opus 5.6 (#03..#07):
 * Renders `(01)` `[ 02 · VOICE ]` `(03)` `(04)` centered above EditorialCaptions.
 */
export const ChapterPillBar: React.FC<ChapterPillBarProps> = ({
  steps,
  activeIndex,
  styleId,
  top = REEL_V2_LAYOUT.pillTop,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[styleId];

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 210, mass: 0.6 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        opacity: enter,
        transform: `translateY(${(1 - enter) * -8}px)`,
        zIndex: 75,
        pointerEvents: 'none',
      }}
    >
      {steps.map((step, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={`${step.num}-${step.label}`}
            style={{
              height: 32,
              minWidth: isActive ? undefined : 32,
              padding: isActive ? '0 16px' : '0',
              borderRadius: 999,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: isActive ? tokens.pillActiveBg : tokens.pillInactiveBg,
              border: `1.5px solid ${isActive ? tokens.pillActiveBorder : 'transparent'}`,
              color: isActive ? tokens.pillActiveText : tokens.pillInactiveText,
              fontFamily: REEL_FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.10em',
              textTransform: 'uppercase',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span>{step.num}</span>
            {isActive && (
              <>
                <span style={{ opacity: 0.55 }}>·</span>
                <span>{step.label}</span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
