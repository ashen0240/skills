import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { ClipManifestEntry } from './springPresets';

export type ReelSfxName =
  | 'click'
  | 'pop'
  | 'whoosh'
  | 'tick'
  | 'shutter'
  | 'ding'
  | 'riser'
  | 'notification'
  | 'buzzer';

export type ReelMusicBedName = 'lofi-groove-bed' | 'tense-tick-bed' | 'upbeat-synth-bed' | 'none';

export interface ReelSfxEvent {
  /** Visual impact frame; audio fires 2 frames earlier to compensate for AAC encoder priming (Shotcraft S5) */
  frame: number;
  sfx: ReelSfxName;
  volume?: number;
  durationInFrames?: number;
}

export interface ReelSoundtrackProps {
  clips: ClipManifestEntry[];
  musicBed?: ReelMusicBedName;
  bedVolume?: number;
  sfxEvents?: ReelSfxEvent[];
}

const DEFAULT_SFX_VOL: Record<ReelSfxName, number> = {
  click: 0.34,
  pop: 0.30,
  whoosh: 0.24,
  tick: 0.22,
  shutter: 0.34,
  ding: 0.26,
  riser: 0.22,
  notification: 0.26,
  buzzer: 0.24,
};

/**
 * Unified voiceover + subtle rhythmic bed + AAC-priming-compensated foley engine.
 * Voiceover always leads cleanly; foley hits 2 frames early so perceived attack lands on the exact pixel frame.
 */
export const ReelSoundtrack: React.FC<ReelSoundtrackProps> = ({
  clips,
  musicBed = 'lofi-groove-bed',
  bedVolume = 0.11,
  sfxEvents = [],
}) => {
  const { durationInFrames } = useVideoConfig();

  return (
    <>
      {musicBed !== 'none' && (
        <Audio
          src={staticFile(`audio/beds/${musicBed}.wav`)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 12], [0.03, bedVolume], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const fadeOut = interpolate(
              f,
              [Math.max(15, durationInFrames - 20), durationInFrames],
              [bedVolume, 0.02],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              },
            );
            return Math.min(fadeIn, fadeOut);
          }}
        />
      )}

      {clips.map((clip) => (
        <Sequence
          key={clip.id}
          from={clip.startFrame}
          durationInFrames={clip.durationInFrames + 12}
          name={`VO-${clip.id}`}
        >
          <Audio src={staticFile(clip.audioFile)} playbackRate={clip.playbackRate} volume={1.0} />
        </Sequence>
      ))}

      {sfxEvents.map((ev, idx) => {
        const compensatedFrom = Math.max(0, Math.round(ev.frame - 2));
        const dur = ev.durationInFrames ?? 36;
        return (
          <Sequence
            key={`${ev.sfx}-${ev.frame}-${idx}`}
            from={compensatedFrom}
            durationInFrames={dur}
            name={`SFX-${ev.sfx}@${ev.frame}`}
          >
            <Audio
              src={staticFile(`audio/sfx/${ev.sfx}.wav`)}
              volume={ev.volume ?? DEFAULT_SFX_VOL[ev.sfx] ?? 0.28}
            />
          </Sequence>
        );
      })}
    </>
  );
};
