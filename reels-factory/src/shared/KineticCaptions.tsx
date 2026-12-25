import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ClipManifestEntry, REEL_SAFE_ZONE, SPRING_PRESETS, WordTimestamp } from './springPresets';

export interface KineticCaptionsProps {
  clips: ClipManifestEntry[];
  /** Words per visible chunk (3 words keeps fast-paced reading effortless) */
  wordsPerChunk?: number;
  accentColor?: string;
  accentTextColor?: string;
  textColor?: string;
  pillBg?: string;
  bottomOffset?: number;
}

function cleanToken(w: string): string {
  return w.replace(/[^a-z0-9]/gi, '').toLowerCase();
}

/**
 * Modern Creator Word-by-Word Kinetic Captions locked inside the 1080x1920 center-lower safe zone.
 * - Strips any accidental `[sighs]` bracket cues
 * - Pops active word with spring bounce + subtle dynamic tilt so captions feel alive, never static
 */
export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  clips,
  wordsPerChunk = 3,
  accentColor = '#FACC15',
  accentTextColor = '#09090B',
  textColor = '#FFFFFF',
  pillBg = 'rgba(14, 14, 18, 0.92)',
  bottomOffset = REEL_SAFE_ZONE.bottom + 24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeClip = clips.find(
    (c) => frame >= c.startFrame && frame < c.startFrame + c.durationInFrames + 3,
  );
  if (!activeClip) return null;

  const visibleWords = activeClip.words.filter((w) => !/^\[.*\]$/.test(w.word.trim()));
  if (visibleWords.length === 0) return null;

  const highlightSet = new Set((activeClip.highlightWords ?? []).map(cleanToken));

  const chunks: WordTimestamp[][] = [];
  for (let i = 0; i < visibleWords.length; i += wordsPerChunk) {
    chunks.push(visibleWords.slice(i, i + wordsPerChunk));
  }

  let activeChunk = chunks[0]!;
  for (const chunk of chunks) {
    if (frame >= chunk[0]!.startFrame) {
      activeChunk = chunk;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: REEL_SAFE_ZONE.left,
        right: REEL_SAFE_ZONE.right,
        bottom: bottomOffset,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 82,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px 20px',
          padding: '14px 26px',
          borderRadius: 22,
          background: pillBg,
          border: '2px solid rgba(255,255,255,0.16)',
          boxShadow: '0 22px 54px rgba(0, 0, 0, 0.62)',
        }}
      >
        {activeChunk.map((w, idx) => {
          const isSpokenYet = frame >= w.startFrame;
          const isCurrentlySpeaking = frame >= w.startFrame && frame <= w.endFrame + 2;
          const isKeyword = highlightSet.has(cleanToken(w.word)) || isCurrentlySpeaking;

          const pop = isSpokenYet
            ? spring({
                frame: frame - w.startFrame,
                fps,
                config: SPRING_PRESETS.wordBounce,
              })
            : 0;

          const peakBoost = w.word.length >= 14 ? 0.04 : w.word.length >= 9 ? 0.08 : 0.13;
          const scale = isCurrentlySpeaking
            ? 0.94 + pop * (0.06 + peakBoost)
            : isSpokenYet
              ? 1
              : 0.94;
          const tilt = isCurrentlySpeaking ? (idx % 2 === 0 ? -1.1 : 1.1) : 0;

          return (
            <span
              key={`${w.word}-${w.startFrame}-${idx}`}
              style={{
                display: 'inline-block',
                fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                fontWeight: 900,
                fontSize: 45,
                letterSpacing: '-0.025em',
                lineHeight: 1.1,
                margin: isKeyword && isSpokenYet ? '0 6px' : '0 1px',
                padding: isKeyword && isSpokenYet ? '4px 14px' : '4px 4px',
                borderRadius: 12,
                background: isKeyword && isSpokenYet ? accentColor : 'transparent',
                color: isKeyword && isSpokenYet ? accentTextColor : textColor,
                opacity: isSpokenYet ? 1 : 0.32,
                transform: `scale(${scale}) rotate(${tilt}deg)`,
                textShadow:
                  isKeyword && isSpokenYet ? 'none' : '0 4px 14px rgba(0, 0, 0, 0.82)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
