import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CurvedVectorCursor,
  REEL_FONTS,
  REEL_STYLES,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  SegmentedPlatformPills,
  TactileStampBadge,
} from '../../../../shared';

const STYLE_ID: ReelStyleId = 'minimalistic';
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
const TOTAL_SLOTS = 14;

export const Scene01: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  const slots = Array.from({ length: TOTAL_SLOTS }, (_, slotIdx) => {
    const queueTriggerFrame = slotIdx * 3; // 0..39 across "Schedule fourteen Reels" (0..44)
    const isQueued = localFrame >= queueTriggerFrame;
    const queuePop = isQueued
      ? spring({
          frame: localFrame - queueTriggerFrame,
          fps,
          config: { damping: 16, stiffness: 240 },
        })
      : 0;

    // 7 alternating tiles (checkerboard across the 2x7 grid: 3 in row 1, 4 in row 2)
    const isChopTarget = slotIdx % 2 === 1;
    const chopOrder = Math.floor(slotIdx / 2); // 0..6
    const chopTriggerFrame = 75 + chopOrder * 3; // 75..93 across audit -> "and half your titles die"
    const isChopped = isChopTarget && localFrame >= chopTriggerFrame;
    const chopPop = isChopped
      ? spring({
          frame: localFrame - chopTriggerFrame,
          fps,
          config: { damping: 15, stiffness: 260 },
        })
      : 0;

    return {
      slotIdx,
      isQueued,
      queuePop,
      isChopped,
      chopPop,
    };
  });

  const queuedCount = slots.filter((s) => s.isQueued).length;
  const choppedCount = slots.filter((s) => s.isChopped).length;
  const hasChopStarted = choppedCount > 0;

  const activeIdx =
    localFrame < 52
      ? 0
      : localFrame < 84
        ? 1
        : (Math.floor((localFrame - 84) / 13) % 2) + 1;

  const threeFourStatus =
    localFrame < 66
      ? 'UNCHECKED'
      : localFrame < 75
        ? 'AUDITING GRID'
        : `${choppedCount} ${choppedCount === 1 ? 'TITLE' : 'TITLES'} CHOPPED`;

  const preSlamStatus =
    localFrame < 52
      ? `${queuedCount} / 14 SLOTS QUEUED`
      : localFrame < 75
        ? 'SCANNING 3:4 GRID'
        : localFrame < 93
          ? '3:4 CROP MISMATCH'
          : '1:1 CROP MISMATCH';

  const isDangerSlammed = localFrame >= 106;

  return (
    <SceneFrame align="stretch" paddingRight={20}>
      <div
        style={{
          width: '100%',
          paddingLeft: 12,
          paddingRight: 32,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          position: 'relative',
        }}
      >
        {/* Tight 2x7 (14-slot) Weekly Reels Queue Calendar — zero empty 3rd row */}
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
              padding: '18px 24px',
              backgroundColor: tokens.accent,
              color: tokens.accentInk,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ReelVectorIcon kind="calendar" size={25} color={tokens.accentInk} />
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 24,
                  fontWeight: 820,
                  letterSpacing: '-0.02em',
                }}
              >
                Weekly Reels Queue · 14 Posts
              </span>
            </div>

            <span
              style={{
                padding: '5px 12px',
                borderRadius: 999,
                backgroundColor: hasChopStarted ? '#FEE2E2' : 'rgba(255, 255, 255, 0.18)',
                border: hasChopStarted
                  ? '1.5px solid #FCA5A5'
                  : '1.5px solid rgba(255, 255, 255, 0.34)',
                color: hasChopStarted ? '#DC2626' : tokens.accentInk,
                fontFamily: REEL_FONTS.mono,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.05em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {hasChopStarted
                ? `${choppedCount} / 14 CROPPED`
                : `${queuedCount} / 14 QUEUED`}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              borderBottom: `1.5px solid ${tokens.surfaceBorder}`,
              backgroundColor: tokens.pillInactiveBg,
            }}
          >
            {DAYS.map((day) => (
              <div
                key={day}
                style={{
                  padding: '11px 0',
                  textAlign: 'center',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: tokens.mutedInk,
                }}
              >
                {day}
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              padding: 16,
              gap: 12,
            }}
          >
            {slots.map(({ slotIdx, isQueued, queuePop, isChopped, chopPop }) => {
              const tileBg = isChopped
                ? '#FEE2E2'
                : isQueued
                  ? tokens.accentSoft
                  : 'transparent';
              const tileBorderColor = isChopped
                ? '#DC2626'
                : isQueued
                  ? tokens.accent
                  : tokens.surfaceBorder;
              const tileBorderStyle = isQueued || isChopped ? 'solid' : 'dashed';

              return (
                <div
                  key={slotIdx}
                  style={{
                    height: 112,
                    borderRadius: 16,
                    backgroundColor: tileBg,
                    border: `2px ${tileBorderStyle} ${tileBorderColor}`,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    transform: isChopped
                      ? `scale(${0.92 + 0.08 * chopPop})`
                      : undefined,
                  }}
                >
                  {isChopped && (
                    <svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 104 112"
                      preserveAspectRatio="none"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                      }}
                    >
                      {Array.from({ length: 9 }).map((_, lineIdx) => {
                        const x = lineIdx * 18 - 28;
                        return (
                          <line
                            key={lineIdx}
                            x1={x}
                            y1={112}
                            x2={x + 48}
                            y2={0}
                            stroke="#DC2626"
                            strokeWidth={1.6}
                            strokeOpacity={0.16}
                          />
                        );
                      })}
                      <line
                        x1={0}
                        y1={16}
                        x2={104}
                        y2={16}
                        stroke="#DC2626"
                        strokeWidth={1.6}
                        strokeDasharray="5 4"
                        strokeOpacity={0.52}
                      />
                      <line
                        x1={0}
                        y1={96}
                        x2={104}
                        y2={96}
                        stroke="#DC2626"
                        strokeWidth={1.6}
                        strokeDasharray="5 4"
                        strokeOpacity={0.52}
                      />
                    </svg>
                  )}

                  {isChopped ? (
                    <>
                      <div
                        style={{
                          position: 'relative',
                          zIndex: 1,
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: '#DC2626',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `scale(${0.72 + 0.28 * chopPop})`,
                        }}
                      >
                        <svg
                          width={20}
                          height={20}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={2.9}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
                          <line x1="17.5" y1="6.5" x2="6.5" y2="17.5" />
                        </svg>
                      </div>
                      <span
                        style={{
                          position: 'relative',
                          zIndex: 1,
                          fontFamily: REEL_FONTS.mono,
                          fontSize: 13,
                          fontWeight: 850,
                          letterSpacing: '0.08em',
                          color: '#DC2626',
                          lineHeight: 1,
                        }}
                      >
                        CUT
                      </span>
                    </>
                  ) : (
                    isQueued && (
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          backgroundColor: tokens.accent,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `scale(${0.68 + 0.32 * queuePop})`,
                        }}
                      >
                        <ReelVectorIcon
                          kind="check"
                          size={22}
                          color={tokens.accentInk}
                          strokeWidth={2.8}
                        />
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <SegmentedPlatformPills
          styleId={STYLE_ID}
          activeIndex={activeIdx}
          items={[
            {
              label: '9:16 Reels Feed',
              status: `${queuedCount} / 14 QUEUED`,
              isHealthy: true,
            },
            {
              label: '3:4 Profile Grid Crop',
              status: threeFourStatus,
              isHealthy: false,
            },
            {
              label: '1:1 Square Grid Crop',
              status: localFrame >= 93 ? '7 HEADLINES DIE' : 'UNCHECKED',
              isHealthy: false,
            },
          ]}
        />

        <div
          style={{
            width: '100%',
            height: 76,
            boxSizing: 'border-box',
            borderRadius: 18,
            backgroundColor: isDangerSlammed ? '#FEF2F2' : tokens.surfaceBg,
            border: `2px solid ${isDangerSlammed ? '#FECACA' : tokens.surfaceBorder}`,
            boxShadow: tokens.cardShadow,
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ReelVectorIcon
              kind="crop"
              size={20}
              color={isDangerSlammed ? tokens.dangerAccent : tokens.accent}
            />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: tokens.ink,
              }}
            >
              PROFILE GRID AUDIT
            </span>
          </div>

          {!isDangerSlammed ? (
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.05em',
                fontVariantNumeric: 'tabular-nums',
                color:
                  localFrame >= 75
                    ? tokens.dangerAccent
                    : localFrame >= 52
                      ? tokens.accent
                      : tokens.mutedInk,
              }}
            >
              {preSlamStatus}
            </span>
          ) : (
            <TactileStampBadge
              text="7 / 14 TITLES CUT"
              angleDeg={-3}
              variant="danger"
              slamFrame={106}
              styleId={STYLE_ID}
            />
          )}
        </div>

        <CurvedVectorCursor
          fromX={720}
          fromY={245}
          toX={610}
          toY={495}
          moveStartFrame={46}
          moveDurationFrames={20}
          clickFrame={66}
          accentColor="#2563EB"
          hideAfterFrame={112}
        />
      </div>
    </SceneFrame>
  );
};
