import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BigStatCounter, REEL_FONTS, ReelVectorIcon, SceneFrame } from '../../../../shared';

export const Scene05: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Across localFrame 3..44 ("three-by-four grids"): draw 3:4 dashed marquee + 4 corner handles + vertical scanline
  const marqueeEnter =
    localFrame >= 3
      ? spring({
          frame: localFrame - 3,
          fps,
          config: { damping: 18, stiffness: 215, mass: 0.54 },
        })
      : 0;

  const marqueeOpacity = interpolate(localFrame, [2, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const marqueeScale = 0.93 + 0.07 * marqueeEnter;

  const scanProgress = interpolate(localFrame, [3, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanOpacity = interpolate(localFrame, [3, 7, 41, 48], [0, 0.95, 0.95, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // At localFrame 69 (2f before "chop" at 71): spring top & bottom crimson guillotine shutters from 14px to 86px
  const isChopped = localFrame >= 69;
  const chopSpring = isChopped
    ? spring({
        frame: localFrame - 69,
        fps,
        config: { damping: 16, stiffness: 245, mass: 0.52 },
      })
    : 0;

  const shutterDepth = 14 + (86 - 14) * chopSpring;

  // Subtle physical impact recoil when the guillotine shutters clamp at localFrame 69..76
  const impactY = interpolate(localFrame, [69, 71, 74, 78], [0, 3.5, -1.2, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tactile spring pop on the right-column bottom status pill at localFrame 69
  const pillPop = isChopped
    ? spring({
        frame: localFrame - 69,
        fps,
        config: { damping: 13, stiffness: 270, mass: 0.44 },
      })
    : 1;
  const pillScale = isChopped ? 0.9 + 0.1 * pillPop : 1;

  // Phone inner width is 416 - 6 = 410px
  const scanX = interpolate(scanProgress, [0, 1], [16, 394], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneFrame
      align="center"
      paddingRight={32}
      enterTransition="whip-left"
      exitTransition="zoom-in"
      sceneDurationInFrames={100}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '416px 400px',
          gap: 32,
          alignItems: 'center',
          width: 848,
        }}
      >
        {/* Left Column — 9:16 to 3:4 Grid Shaded Mask Phone */}
        <div
          style={{
            width: 416,
            height: 684,
            borderRadius: 36,
            backgroundColor: '#FFFFFF',
            backgroundImage:
              'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            border: '3px solid #0F172A',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 14px 34px rgba(15,23,42,0.08)',
            transform: `translateY(${impactY.toFixed(2)}px)`,
          }}
        >
          {/* Bold 38px weight 900 Geist '#0F172A' headline inside the top 240px (86px) crop band */}
          <div
            style={{
              position: 'absolute',
              top: 42,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: REEL_FONTS.sans,
              fontSize: 38,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: '#0F172A',
              zIndex: 2,
            }}
          >
            HEADLINE
          </div>

          {/* 3:4 Center Dashed Marquee (364 x 486 = exact 3:4 ratio) + 4 solid 12x12px corner handles */}
          <div
            style={{
              position: 'absolute',
              top: 96,
              bottom: 96,
              left: 23,
              right: 23,
              border: '3px dashed #2563EB',
              backgroundColor: 'rgba(37, 99, 235, 0.045)',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: marqueeOpacity,
              transform: `scale(${marqueeScale.toFixed(4)})`,
              zIndex: 3,
            }}
          >
            {/* Four solid 12x12px #2563EB corner vertex handles */}
            {[
              { top: -6, left: -6 },
              { top: -6, right: -6 },
              { bottom: -6, left: -6 },
              { bottom: -6, right: -6 },
            ].map((corner, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  backgroundColor: '#2563EB',
                  ...corner,
                }}
              />
            ))}

            {/* Subtle CAD midpoint ticks (pure geometry, zero text clutter) */}
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: '50%',
                width: 2,
                height: 18,
                backgroundColor: 'rgba(37, 99, 235, 0.25)',
                transform: 'translateX(-50%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 14,
                left: '50%',
                width: 2,
                height: 18,
                backgroundColor: 'rgba(37, 99, 235, 0.25)',
                transform: 'translateX(-50%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                width: 18,
                height: 2,
                backgroundColor: 'rgba(37, 99, 235, 0.25)',
                transform: 'translateY(-50%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: 14,
                top: '50%',
                width: 18,
                height: 2,
                backgroundColor: 'rgba(37, 99, 235, 0.25)',
                transform: 'translateY(-50%)',
              }}
            />

            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 58,
                fontWeight: 900,
                letterSpacing: '-0.035em',
                lineHeight: 1,
                color: '#2563EB',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              3:4
            </span>
          </div>

          {/* Geometric bottom dock silhouette inside bottom 86px crop band (baton into Scene06 bottom-dock zoom) */}
          <div
            style={{
              position: 'absolute',
              bottom: 22,
              left: 56,
              right: 56,
              height: 40,
              borderRadius: 999,
              backgroundColor: '#F1F5F9',
              border: '2px solid #CBD5E1',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              padding: '0 14px',
              gap: 12,
              zIndex: 2,
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                backgroundColor: '#2563EB',
                flexShrink: 0,
              }}
            />
            <div
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#94A3B8',
              }}
            />
          </div>

          {/* Vertical #2563EB scanline sweeping smoothly across the width on localFrame 3..44 */}
          {scanOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: scanX,
                width: 3,
                backgroundColor: '#2563EB',
                opacity: scanOpacity,
                zIndex: 4,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 3,
                  width: 30,
                  background:
                    'linear-gradient(90deg, rgba(37, 99, 235, 0) 0%, rgba(37, 99, 235, 0.16) 100%)',
                }}
              />
            </div>
          )}

          {/* Top Crimson Guillotine Shutter (14px -> 86px at localFrame 69, slicing through HEADLINE) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: shutterDepth,
              backgroundColor: 'rgba(220,38,38,0.22)',
              borderBottom: '4px solid #DC2626',
              boxSizing: 'border-box',
              zIndex: 5,
            }}
          />

          {/* Bottom Crimson Guillotine Shutter (14px -> 86px at localFrame 69) */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: shutterDepth,
              backgroundColor: 'rgba(220,38,38,0.22)',
              borderTop: '4px solid #DC2626',
              boxSizing: 'border-box',
              zIndex: 5,
            }}
          />
        </div>

        {/* Right Column — Clean Ice-Blue Metric Card */}
        <div
          style={{
            width: '100%',
            boxSizing: 'border-box',
            borderRadius: 28,
            backgroundColor: '#EFF6FF',
            border: '2.5px solid #BFDBFE',
            padding: '32px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            alignItems: 'flex-start',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
          }}
        >
          {/* Top Row: crop vector icon + 34px weight 850 '3:4 Grid' */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                backgroundColor: '#DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ReelVectorIcon kind="crop" size={34} color="#2563EB" />
            </div>
            <span
              style={{
                fontFamily: REEL_FONTS.sans,
                fontSize: 34,
                fontWeight: 850,
                letterSpacing: '-0.025em',
                lineHeight: 1.05,
                color: '#0F172A',
              }}
            >
              3:4 Grid
            </span>
          </div>

          {/* Middle Monumental Stat Counter counting smoothly to -240px */}
          <BigStatCounter
            label="GRID CROP"
            fromValue={0}
            toValue={240}
            prefix="-"
            suffix="px"
            countStartFrame={10}
            countDurationFrames={34}
            useAccent={true}
            styleId="minimalistic"
          />

          {/* Bottom Solid Status Pill flipping from 'TOP + BOT' to 'CHOPPED' at localFrame 69 */}
          <div
            style={{
              borderRadius: 999,
              padding: '10px 24px',
              backgroundColor: isChopped ? '#DC2626' : '#2563EB',
              fontFamily: REEL_FONTS.sans,
              fontSize: 28,
              fontWeight: 850,
              letterSpacing: '-0.015em',
              lineHeight: 1.1,
              color: '#FFFFFF',
              whiteSpace: 'nowrap',
              transform: `scale(${pillScale.toFixed(4)})`,
              transformOrigin: 'left center',
            }}
          >
            {isChopped ? 'CHOPPED' : 'TOP + BOT'}
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
