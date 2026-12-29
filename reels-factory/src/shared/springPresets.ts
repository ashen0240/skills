import type { SpringConfig } from 'remotion';

/**
 * 1080x1920 (9:16) TikTok / Instagram Reels / YouTube Shorts strict safe zones.
 * Keeps all headlines, core UI focal points, and captions clear of platform chrome.
 */
export const REEL_SAFE_ZONE = {
  width: 1080,
  height: 1920,
  top: 116,
  bottom: 460, // Captions live in the 436px-470px lower-third sweet spot
  left: 80,
  right: 100, // Clears right-side icon stack while matching 900px V72_STAGE width (80 + 900 + 100 = 1080)
} as const;

export const SPRING_PRESETS: Record<
  'uiCard' | 'cameraZoom' | 'wordBounce' | 'cursorGlide' | 'stampSlam',
  SpringConfig
> = {
  // Critically damped, zero amateur wobble (Linear / Stripe feel)
  uiCard: { mass: 0.55, stiffness: 150, damping: 16, overshootClamping: false },
  // Smooth cinematic virtual-camera pan & 200% focal zoom
  cameraZoom: { mass: 0.75, stiffness: 115, damping: 18, overshootClamping: false },
  // Submagic / Hormozi snappy word pop (~16% bounce)
  wordBounce: { mass: 0.42, stiffness: 340, damping: 13, overshootClamping: false },
  // Intentional human pointer glide into target
  cursorGlide: { mass: 0.48, stiffness: 190, damping: 17, overshootClamping: false },
  // Decisive X-stamp / Pass-badge punch
  stampSlam: { mass: 0.5, stiffness: 280, damping: 14, overshootClamping: false },
};

export interface WordTimestamp {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface ClipManifestEntry {
  id: string;
  text: string;
  highlightWords?: string[];
  audioFile: string; // path relative to public/, e.g. "audio/cleanpagepdf/speedrun-01.mp3"
  rawDurationSec: number;
  playbackRate: number;
  startFrame: number;
  durationInFrames: number;
  words: WordTimestamp[];
}

export interface ReelAudioManifest {
  product: string;
  styleId: string;
  voice: string;
  voiceId: string;
  fps: number;
  playbackRate: number;
  gapFrames: number;
  outroTailFrames: number;
  totalFrames: number;
  fullVoAudioFile?: string;
  fullVoStartFrame?: number;
  asrTranscript?: string;
  asrVerified?: boolean;
  clips: ClipManifestEntry[];
}
