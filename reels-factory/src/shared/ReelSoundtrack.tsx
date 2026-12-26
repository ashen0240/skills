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
  /** Continuous single-take VO audio path relative to public/ (eliminates clip-boundary pitch resets) */
  fullVoAudioFile?: string;
  fullVoStartFrame?: number;
  fullVoPlaybackRate?: number;
  musicBed?: ReelMusicBedName;
  bedVolume?: number;
  sfxEvents?: ReelSfxEvent[];
}

const DEFAULT_SFX_VOL: Record<ReelSfxName, number> = {
  click: 0.14,
  pop: 0.13,
  whoosh: 0.13,
  tick: 0.11,
  shutter: 0.14,
  ding: 0.14,
  riser: 0.12,
  notification: 0.14,
  buzzer: 0.12,
};

/**
 * Unified voiceover + subtle rhythmic bed + AAC-priming-compensated foley engine.
 * Voiceover always leads cleanly; foley hits 2 frames early so perceived attack lands on the exact pixel frame.
 */
export const ReelSoundtrack: React.FC<ReelSoundtrackProps> = ({
  clips,
  fullVoAudioFile,
  fullVoStartFrame = 2,
  fullVoPlaybackRate,
  musicBed = 'none',
  bedVolume = 0.08,
  sfxEvents = [],
}) => {
  const { durationInFrames } = useVideoConfig();
  const effectiveVoRate = fullVoPlaybackRate ?? clips[0]?.playbackRate ?? 1.0;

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

      {fullVoAudioFile ? (
        <Sequence from={fullVoStartFrame} durationInFrames={Math.max(1, durationInFrames - fullVoStartFrame)} name="VO-SingleTake">
          <Audio src={staticFile(fullVoAudioFile)} playbackRate={effectiveVoRate} volume={1.0} />
        </Sequence>
      ) : (
        clips.map((clip) => (
          <Sequence
            key={clip.id}
            from={clip.startFrame}
            durationInFrames={clip.durationInFrames + 12}
            name={`VO-${clip.id}`}
          >
            <Audio src={staticFile(clip.audioFile)} playbackRate={clip.playbackRate} volume={1.0} />
          </Sequence>
        ))
      )}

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
              volume={Math.min(0.16, ev.volume ?? DEFAULT_SFX_VOL[ev.sfx] ?? 0.13)}
            />
          </Sequence>
        );
      })}
    </>
  );
};
