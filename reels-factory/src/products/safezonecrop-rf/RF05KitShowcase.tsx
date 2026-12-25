import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import manifestData from './05-kit-showcase-audio-manifest.json';
import storyboardData from './storyboards/RF05KitShowcase.storyboard.json';
import {
  ChapterPillBar,
  ChapterStep,
  EditorialCaptions,
  GridCoverFrame,
  REEL_FONTS,
  REEL_STYLES,
  ReelAudioManifest,
  ReelFontLoader,
  ReelMusicBedName,
  ReelSfxEvent,
  ReelSoundtrack,
  ReelStyleId,
  ReelVectorIcon,
  StudioGridCanvas,
} from '../../shared';
import { Scene01 } from './scenes/RF05KitShowcase/Scene01';
import { Scene02 } from './scenes/RF05KitShowcase/Scene02';
import { Scene03 } from './scenes/RF05KitShowcase/Scene03';
import { Scene04 } from './scenes/RF05KitShowcase/Scene04';
import { Scene05 } from './scenes/RF05KitShowcase/Scene05';

interface StoryboardSceneSpec {
  sceneId: string;
  startFrame: number;
  durationInFrames: number;
  chapterIndex?: number;
  styleOverride?: ReelStyleId;
}

interface StoryboardSpec {
  compId: string;
  styleId: ReelStyleId;
  totalFrames: number;
  serifWords?: string[];
  chapters?: ChapterStep[];
  sfxEvents?: ReelSfxEvent[];
  coverSpec: {
    kicker: string;
    headline: string;
    accentWord?: string;
  };
  scenes: StoryboardSceneSpec[];
}

const manifest = manifestData as unknown as ReelAudioManifest & {
  musicBed?: ReelMusicBedName;
};
const storyboard = storyboardData as unknown as StoryboardSpec;

const SCENE_COMPONENTS: Record<string, React.FC> = {
  Scene01,
  Scene02,
  Scene03,
  Scene04,
  Scene05,
};

export const RF05KitShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  const activeScene =
    storyboard.scenes.find(
      (scene) => frame >= scene.startFrame && frame < scene.startFrame + scene.durationInFrames,
    ) ?? storyboard.scenes[storyboard.scenes.length - 1]!;

  const activeStyle: ReelStyleId = activeScene.styleOverride ?? storyboard.styleId;
  const chapters = storyboard.chapters ?? [];
  const hasChapterPill =
    chapters.length > 0 && typeof activeScene.chapterIndex === 'number';

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={activeStyle}>
        <ReelSoundtrack
          clips={manifest.clips}
          musicBed={(manifest.musicBed as ReelMusicBedName | undefined) ?? 'lofi-groove-bed'}
          sfxEvents={storyboard.sfxEvents ?? []}
        />

        {hasChapterPill && (
          <ChapterPillBar
            steps={chapters}
            activeIndex={activeScene.chapterIndex!}
            styleId={activeStyle}
          />
        )}

        <EditorialCaptions
          clips={manifest.clips}
          styleId={activeStyle}
          serifWords={storyboard.serifWords ?? []}
          hasChapterPill={hasChapterPill}
        />

        {storyboard.scenes.map((scene) => {
          const SceneComponent = SCENE_COMPONENTS[scene.sceneId];
          if (!SceneComponent) return null;
          return (
            <Sequence
              key={scene.sceneId}
              from={scene.startFrame}
              durationInFrames={scene.durationInFrames}
              name={scene.sceneId}
            >
              <SceneComponent />
            </Sequence>
          );
        })}
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

const COVER_RATIO_BADGES = [
  { ratio: '9:16', label: 'REELS HUD' },
  { ratio: '3:4', label: 'PROFILE GRID' },
  { ratio: '1:1', label: 'SQUARE CROP' },
] as const;

const CoverVisualDiagram: React.FC = () => {
  const tokens = REEL_STYLES[storyboard.styleId];

  return (
    <div
      style={{
        width: 848,
        paddingBottom: 24,
        boxSizing: 'border-box',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: tokens.surfaceBg,
          border: `2px solid ${tokens.surfaceBorder}`,
          borderRadius: 28,
          boxShadow: tokens.cardShadow,
          padding: 26,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          textAlign: 'left',
        }}
      >
        {/* Top Architectural Audit Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 16,
            borderBottom: '1.5px solid #E2E8F0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: tokens.accentSoft,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ReelVectorIcon kind="crop" size={22} color={tokens.accent} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: tokens.ink,
                }}
              >
                Profile Grid Safe-Zone Audit
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: tokens.mutedInk,
                }}
              >
                1080×1920 MASTER · 3-RATIO OVERLAY
              </span>
            </div>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              backgroundColor: tokens.accentSoft,
              border: `2px solid ${tokens.accent}`,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <ReelVectorIcon kind="shield" size={18} color={tokens.accent} />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: tokens.accent,
              }}
            >
              3 ZONES LOCKED
            </span>
          </div>
        </div>

        {/* Side-by-Side Unchecked Crop vs Locked Safe-Zone Comparison */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.12fr',
            gap: 22,
            alignItems: 'stretch',
          }}
        >
          {/* Left Card: Unchecked Grid Crop (Danger) */}
          <div
            style={{
              borderRadius: 22,
              backgroundColor: '#F8FAFC',
              border: '2px solid #FECACA',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: 416,
            }}
          >
            {/* Top 3:4 Chopped Danger Zone */}
            <div
              style={{
                height: 78,
                backgroundColor: '#FEF2F2',
                borderBottom: '2.5px dashed #DC2626',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 360 78"
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                {Array.from({ length: 20 }).map((_, idx) => {
                  const x = idx * 22 - 20;
                  return (
                    <line
                      key={idx}
                      x1={x}
                      y1={78}
                      x2={x + 36}
                      y2={0}
                      stroke="#DC2626"
                      strokeWidth={1.6}
                      strokeOpacity={0.18}
                    />
                  );
                })}
              </svg>
              <span
                style={{
                  position: 'relative',
                  zIndex: 1,
                  padding: '5px 12px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #FCA5A5',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#DC2626',
                }}
              >
                3:4 TOP CROP · -240PX
              </span>
            </div>

            {/* Center Unchecked Status Body */}
            <div
              style={{
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 14,
              }}
            >
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  backgroundColor: '#FEE2E2',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                }}
              >
                <ReelVectorIcon kind="alert" size={16} color="#DC2626" />
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: '#DC2626',
                  }}
                >
                  UNCHECKED GRID
                </span>
              </div>

              <div
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 30,
                  fontWeight: 850,
                  lineHeight: 1.12,
                  letterSpacing: '-0.025em',
                  color: tokens.ink,
                }}
              >
                7 / 14 Titles Cut
              </div>

              <div
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#DC2626',
                }}
              >
                41% Viewer Hold
              </div>
            </div>

            {/* Bottom HUD Collision Zone */}
            <div
              style={{
                height: 78,
                backgroundColor: '#FEF2F2',
                borderTop: '2.5px dashed #DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #FCA5A5',
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#DC2626',
                }}
              >
                IG BOTTOM BAR · -390PX
              </span>
            </div>
          </div>

          {/* Right Card: 3-Zone Safe Frame (Verified Royal Blue) */}
          <div
            style={{
              position: 'relative',
              borderRadius: 22,
              backgroundColor: '#EFF6FF',
              border: `2.5px solid ${tokens.accent}`,
              padding: 22,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: 416,
            }}
          >
            {/* 4 CAD Selection Handle Squares */}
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
                  width: 9,
                  height: 9,
                  backgroundColor: tokens.accent,
                  ...pos,
                }}
              />
            ))}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  padding: '6px 13px',
                  borderRadius: 999,
                  backgroundColor: tokens.accent,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                }}
              >
                <ReelVectorIcon kind="check" size={16} color="#FFFFFF" strokeWidth={2.6} />
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: '#FFFFFF',
                  }}
                >
                  SAFE LOCK ON
                </span>
              </div>

              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: tokens.accent,
                }}
              >
                0 PX CLIP
              </span>
            </div>

            {/* Crisp White Headline Safe-Box Preview */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '2px solid #BFDBFE',
                borderRadius: 18,
                padding: '20px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <span
                style={{
                  fontFamily: REEL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: tokens.accent,
                }}
              >
                CENTERED SAFE STAGE
              </span>
              <span
                style={{
                  fontFamily: REEL_FONTS.sans,
                  fontSize: 32,
                  fontWeight: 880,
                  lineHeight: 1.1,
                  letterSpacing: '-0.028em',
                  color: tokens.ink,
                }}
              >
                14 / 14 Titles Clear
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 17,
                    fontWeight: 800,
                    color: '#16A34A',
                  }}
                >
                  74% Hold
                </span>
                <span style={{ color: '#CBD5E1', fontWeight: 700 }}>·</span>
                <span
                  style={{
                    fontFamily: REEL_FONTS.mono,
                    fontSize: 17,
                    fontWeight: 800,
                    color: tokens.accent,
                  }}
                >
                  3.2x Clicks
                </span>
              </div>
            </div>

            {/* 3 Verified Ratio Chips */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
              }}
            >
              {COVER_RATIO_BADGES.map((item) => (
                <div
                  key={item.ratio}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: `1.8px solid ${tokens.accent}`,
                    borderRadius: 12,
                    padding: '10px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 17,
                      fontWeight: 800,
                      color: tokens.ink,
                    }}
                  >
                    {item.ratio}
                  </span>
                  <span
                    style={{
                      fontFamily: REEL_FONTS.mono,
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      color: tokens.accent,
                    }}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Architectural Domain Bar */}
        <div
          style={{
            height: 68,
            borderRadius: 18,
            backgroundColor: '#F8FAFC',
            border: '2px solid #CBD5E1',
            padding: '0 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ReelVectorIcon kind="globe" size={22} color={tokens.accent} />
            <span
              style={{
                fontFamily: REEL_FONTS.mono,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: '-0.01em',
                color: tokens.ink,
              }}
            >
              safezonecrop.com
            </span>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 12,
              backgroundColor: tokens.ink,
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.mono,
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            PREVIEW SAFE CUT
          </div>
        </div>
      </div>
    </div>
  );
};

export const RF05KitShowcaseCover: React.FC = () => {
  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={storyboard.styleId} subtleGridDrift={false}>
        <GridCoverFrame
          kicker={storyboard.coverSpec.kicker}
          headline={storyboard.coverSpec.headline}
          accentWord={storyboard.coverSpec.accentWord}
          styleId={storyboard.styleId}
          visualNode={<CoverVisualDiagram />}
        />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
