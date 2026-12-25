import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface SceneConfig {
  id: number;
  image: string;
  startScale: number;
  endScale: number;
  startX: number; // px
  endX: number;
  startY: number;
  endY: number;
  rotateStart?: number;
  rotateEnd?: number;
  snow: number; // 0 = indoor, 0.5 = light, 1 = full
  sparkles: number; // 0..1 golden dust/starlight intensity
  starGlow?: { x: number; y: number; radius: number; intensity: number };
  warmth?: number; // subtle warm bloom overlay 0..1
}

const SCENE_DURATION = 300; // 10.0s @ 30fps
const DISSOLVE = 24; // 0.8s cinematic cross-dissolve

const SCENES: SceneConfig[] = [
  // 01: Opening hanging golden star over snowy village
  {
    id: 1,
    image: 'stories/golden-star/scenes/scene_01.jpg',
    startScale: 1.04,
    endScale: 1.15,
    startX: -12,
    endX: -36,
    startY: 0,
    endY: -10,
    snow: 0.9,
    sparkles: 0.85,
    starGlow: { x: 78, y: 54, radius: 420, intensity: 0.36 },
    warmth: 0.15,
  },
  // 02: Star fallen half-buried in fresh snow
  {
    id: 2,
    image: 'stories/golden-star/scenes/scene_02.jpg',
    startScale: 1.12,
    endScale: 1.03,
    startX: 0,
    endX: 0,
    startY: -26,
    endY: 16,
    snow: 1.0,
    sparkles: 0.9,
    starGlow: { x: 50, y: 74, radius: 380, intensity: 0.38 },
    warmth: 0.12,
  },
  // 03: Sunny discovers and lifts the glowing star
  {
    id: 3,
    image: 'stories/golden-star/scenes/scene_03.jpg',
    startScale: 1.03,
    endScale: 1.14,
    startX: 16,
    endX: -18,
    startY: 10,
    endY: -8,
    snow: 0.8,
    sparkles: 0.95,
    starGlow: { x: 64, y: 66, radius: 400, intensity: 0.42 },
    warmth: 0.18,
  },
  // 04: Sunny meets Grandpa Goat in town square
  {
    id: 4,
    image: 'stories/golden-star/scenes/scene_04.jpg',
    startScale: 1.06,
    endScale: 1.12,
    startX: 28,
    endX: -28,
    startY: 6,
    endY: -4,
    snow: 0.85,
    sparkles: 0.45,
    warmth: 0.14,
  },
  // 05: Grandpa Goat points to the village map
  {
    id: 5,
    image: 'stories/golden-star/scenes/scene_05.jpg',
    startScale: 1.04,
    endScale: 1.15,
    startX: -18,
    endX: 22,
    startY: 14,
    endY: -18,
    snow: 0.7,
    sparkles: 0.65,
    starGlow: { x: 34, y: 34, radius: 280, intensity: 0.3 },
    warmth: 0.15,
  },
  // 06: Sunlit woodland trail — Sunny meets Pip & monarch butterfly
  {
    id: 6,
    image: 'stories/golden-star/scenes/scene_06.jpg',
    startScale: 1.04,
    endScale: 1.13,
    startX: -24,
    endX: 20,
    startY: 4,
    endY: -6,
    snow: 0.3,
    sparkles: 0.85,
    warmth: 0.22,
  },
  // 07: Cabin porch — Pip, Sunny, and Fenn unite!
  {
    id: 7,
    image: 'stories/golden-star/scenes/scene_07.jpg',
    startScale: 1.13,
    endScale: 1.03,
    startX: 0,
    endX: 0,
    startY: -8,
    endY: 6,
    snow: 0.0,
    sparkles: 0.55,
    starGlow: { x: 11, y: 74, radius: 260, intensity: 0.28 },
    warmth: 0.18,
  },
  // 08: Wooden crate-cart rushing down the snowy hillside
  {
    id: 8,
    image: 'stories/golden-star/scenes/scene_08.jpg',
    startScale: 1.05,
    endScale: 1.17,
    startX: 34,
    endX: -34,
    startY: -18,
    endY: 18,
    rotateStart: -0.6,
    rotateEnd: 0.6,
    snow: 0.95,
    sparkles: 0.75,
    warmth: 0.22,
  },
  // 09: Sliding across the frozen pond past the little bear
  {
    id: 9,
    image: 'stories/golden-star/scenes/scene_09.jpg',
    startScale: 1.05,
    endScale: 1.15,
    startX: -36,
    endX: 30,
    startY: 10,
    endY: -8,
    snow: 0.75,
    sparkles: 0.8,
    starGlow: { x: 52, y: 68, radius: 340, intensity: 0.34 },
    warmth: 0.16,
  },
  // 10: Moonlit pine clearing — Sunny, Pip, and Fenn plan
  {
    id: 10,
    image: 'stories/golden-star/scenes/scene_10.jpg',
    startScale: 1.04,
    endScale: 1.13,
    startX: 24,
    endX: -24,
    startY: 6,
    endY: -8,
    snow: 0.85,
    sparkles: 0.65,
    warmth: 0.1,
  },
  // 11: Stacking colorful gift boxes in the sunlit clearing
  {
    id: 11,
    image: 'stories/golden-star/scenes/scene_11.jpg',
    startScale: 1.11,
    endScale: 1.04,
    startX: -12,
    endX: 12,
    startY: 28,
    endY: -22,
    snow: 0.35,
    sparkles: 0.9,
    warmth: 0.24,
  },
  // 12: Emotional twilight moment — star's gentle dimming glow
  {
    id: 12,
    image: 'stories/golden-star/scenes/scene_12.jpg',
    startScale: 1.03,
    endScale: 1.14,
    startX: -10,
    endX: 10,
    startY: 4,
    endY: -8,
    snow: 0.7,
    sparkles: 0.7,
    starGlow: { x: 50, y: 78, radius: 380, intensity: 0.35 },
    warmth: 0.14,
  },
  // 13: Re-igniting the star together in the snowy forest
  {
    id: 13,
    image: 'stories/golden-star/scenes/scene_13.jpg',
    startScale: 1.04,
    endScale: 1.15,
    startX: 14,
    endX: -14,
    startY: 10,
    endY: -10,
    snow: 0.8,
    sparkles: 1.0,
    starGlow: { x: 36, y: 46, radius: 460, intensity: 0.45 },
    warmth: 0.22,
  },
  // 14: Fenn climbs the gift tower to rescue/place the star on the pine bough
  {
    id: 14,
    image: 'stories/golden-star/scenes/scene_14.jpg',
    startScale: 1.12,
    endScale: 1.04,
    startX: -16,
    endX: 16,
    startY: 32,
    endY: -24,
    snow: 0.4,
    sparkles: 0.95,
    starGlow: { x: 64, y: 24, radius: 360, intensity: 0.4 },
    warmth: 0.22,
  },
  // 15: Heroic triumphant star shining bright over the snowy pines
  {
    id: 15,
    image: 'stories/golden-star/scenes/scene_15.jpg',
    startScale: 1.16,
    endScale: 1.03,
    startX: 0,
    endX: 0,
    startY: -8,
    endY: 8,
    snow: 0.5,
    sparkles: 1.0,
    starGlow: { x: 50, y: 42, radius: 560, intensity: 0.52 },
    warmth: 0.24,
  },
  // 16: Back at the snowy cottage under the starry sky
  {
    id: 16,
    image: 'stories/golden-star/scenes/scene_16.jpg',
    startScale: 1.13,
    endScale: 1.03,
    startX: -14,
    endX: 14,
    startY: -6,
    endY: 6,
    snow: 0.85,
    sparkles: 0.75,
    starGlow: { x: 68, y: 66, radius: 380, intensity: 0.34 },
    warmth: 0.16,
  },
  // 17: Quiet moment at the warm glowing cottage doorstep
  {
    id: 17,
    image: 'stories/golden-star/scenes/scene_17.jpg',
    startScale: 1.03,
    endScale: 1.13,
    startX: 20,
    endX: -16,
    startY: 6,
    endY: -6,
    snow: 0.75,
    sparkles: 0.55,
    warmth: 0.18,
  },
  // 18: Grand Finale — cozy bedroom windowsill with star, butterfly & daisy
  {
    id: 18,
    image: 'stories/golden-star/scenes/scene_18.jpg',
    startScale: 1.02,
    endScale: 1.12,
    startX: 0,
    endX: 0,
    startY: 8,
    endY: -8,
    snow: 0.0,
    sparkles: 0.85,
    starGlow: { x: 56, y: 58, radius: 460, intensity: 0.42 },
    warmth: 0.22,
  },
];

// Deterministic PRNG so every render frame is 100% reproducible
function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SnowLayer: React.FC<{ intensity: number; frame: number }> = ({ intensity, frame }) => {
  const flakes = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const layer = i % 3; // 0 = far, 1 = mid, 2 = near bokeh
      return {
        id: i,
        x0: seededRandom(i * 11 + 1) * 1920,
        y0: seededRandom(i * 17 + 3) * 1080,
        size: layer === 2 ? 7 + seededRandom(i * 5) * 8 : layer === 1 ? 3.5 + seededRandom(i * 7) * 3 : 1.8 + seededRandom(i * 3) * 1.8,
        speedY: layer === 2 ? 2.1 + seededRandom(i * 13) * 1.2 : layer === 1 ? 1.2 + seededRandom(i * 19) * 0.8 : 0.6 + seededRandom(i * 23) * 0.5,
        driftFreq: 0.012 + seededRandom(i * 29) * 0.015,
        driftAmp: 14 + seededRandom(i * 31) * 26,
        phase: seededRandom(i * 37) * Math.PI * 2,
        opacity: layer === 2 ? 0.42 : layer === 1 ? 0.65 : 0.45,
        blur: layer === 2 ? 3.5 : layer === 1 ? 0.8 : 0,
      };
    });
  }, []);

  if (intensity <= 0.01) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: intensity }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="softFlake" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {flakes.map((f) => {
          const y = ((f.y0 + frame * f.speedY) % 1140) - 30;
          const x = ((f.x0 + Math.sin(frame * f.driftFreq + f.phase) * f.driftAmp + frame * 0.25) % 1980 + 1980) % 1980 - 30;
          return (
            <circle
              key={f.id}
              cx={x}
              cy={y}
              r={f.blur > 2 ? f.size * 1.55 : f.size}
              fill={f.blur > 2 ? 'url(#softFlake)' : '#FFFFFF'}
              fillOpacity={f.opacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const SparkleLayer: React.FC<{ intensity: number; frame: number }> = ({ intensity, frame }) => {
  const motes = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => ({
      id: i,
      x0: seededRandom(i * 41 + 9) * 1920,
      y0: seededRandom(i * 43 + 5) * 1080,
      size: 2.2 + seededRandom(i * 47) * 4.5,
      speedY: -0.45 - seededRandom(i * 53) * 0.65, // gently rises like magical stardust
      twinkleFreq: 0.05 + seededRandom(i * 59) * 0.07,
      phase: seededRandom(i * 61) * Math.PI * 2,
      driftAmp: 12 + seededRandom(i * 67) * 20,
    }));
  }, []);

  if (intensity <= 0.01) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: intensity }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {motes.map((m) => {
          const y = (((m.y0 + frame * m.speedY) % 1120) + 1120) % 1120 - 20;
          const x = m.x0 + Math.sin(frame * 0.018 + m.phase) * m.driftAmp;
          const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(frame * m.twinkleFreq + m.phase), 2);
          return (
            <g key={m.id} transform={`translate(${x}, ${y})`} opacity={twinkle * 0.85}>
              <circle r={m.size * 1.9} fill="#FFE599" fillOpacity={0.28} />
              <circle r={m.size * 0.75} fill="#FFF8DC" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const SceneSlide: React.FC<{
  scene: SceneConfig;
  index: number;
  globalFrame: number;
}> = ({ scene, index, globalFrame }) => {
  const startFrame = index * SCENE_DURATION;
  const endFrame = startFrame + SCENE_DURATION;

  // Render slightly outside boundaries so cross-dissolve overlaps cleanly
  if (globalFrame < startFrame - DISSOLVE || globalFrame > endFrame + DISSOLVE) {
    return null;
  }

  const localFrame = globalFrame - startFrame;
  const progress = interpolate(localFrame, [-DISSOLVE, SCENE_DURATION + DISSOLVE], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  // Cross-dissolve opacity
  let opacity = 1;
  if (index === 0) {
    // Gentle fade-in from black on opening shot
    opacity = interpolate(localFrame, [0, 28], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else {
    opacity = interpolate(localFrame, [-DISSOLVE / 2, DISSOLVE / 2], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
  }

  if (index === SCENES.length - 1) {
    // Fade to black at very end (last 45 frames / 1.5s)
    const fadeOut = interpolate(localFrame, [SCENE_DURATION - 48, SCENE_DURATION - 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
    opacity = Math.min(opacity, fadeOut);
  } else if (localFrame > SCENE_DURATION - DISSOLVE / 2) {
    const outOp = interpolate(localFrame, [SCENE_DURATION - DISSOLVE / 2, SCENE_DURATION + DISSOLVE / 2], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
    opacity = Math.min(opacity, outOp);
  }

  // Smooth 2.5D camera motion + subtle organic float
  const scale = interpolate(progress, [0, 1], [scene.startScale, scene.endScale]);
  const tx = interpolate(progress, [0, 1], [scene.startX, scene.endX]) + Math.sin(globalFrame * 0.022 + index) * 4;
  const ty = interpolate(progress, [0, 1], [scene.startY, scene.endY]) + Math.cos(globalFrame * 0.018 + index) * 3;
  const rot = interpolate(progress, [0, 1], [scene.rotateStart ?? 0, scene.rotateEnd ?? 0]);

  // Breathing starlight glow
  const glowPulse = 0.85 + 0.15 * Math.sin(globalFrame * 0.09 + index);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', backgroundColor: '#060B18' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rot}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <Img
          src={staticFile(scene.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Volumetric golden star glow */}
      {scene.starGlow && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `radial-gradient(circle ${scene.starGlow.radius}px at ${scene.starGlow.x}% ${scene.starGlow.y}%, rgba(255, 224, 130, ${
              scene.starGlow.intensity * glowPulse
            }) 0%, rgba(255, 190, 80, ${scene.starGlow.intensity * 0.32 * glowPulse}) 42%, rgba(255, 180, 60, 0) 75%)`,
          }}
        />
      )}

      {/* Subtle warm golden film atmosphere */}
      {scene.warmth && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `radial-gradient(ellipse at 50% 45%, rgba(255, 228, 170, ${scene.warmth * 0.35}) 0%, rgba(10, 20, 48, 0.14) 100%)`,
          }}
        />
      )}

      {/* Multi-depth atmospheric snow & magical stardust */}
      <SnowLayer intensity={scene.snow} frame={globalFrame} />
      <SparkleLayer intensity={scene.sparkles} frame={globalFrame} />
    </AbsoluteFill>
  );
};

export const GoldenStarFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Opening title card: 1.2s -> 6.2s (frames 36..186)
  const titleOpacity =
    frame < 36 || frame > 195
      ? 0
      : frame < 72
        ? interpolate(frame, [36, 72], [0, 1], { easing: Easing.out(Easing.cubic) })
        : frame > 155
          ? interpolate(frame, [155, 195], [1, 0], { easing: Easing.in(Easing.cubic) })
          : 1;
  const titleScale = interpolate(frame, [36, 195], [0.96, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Closing card: 173s -> 178.8s (frames 5190..5364)
  const endOpacity =
    frame < 5190 || frame > 5370
      ? 0
      : frame < 5235
        ? interpolate(frame, [5190, 5235], [0, 1], { easing: Easing.out(Easing.cubic) })
        : frame > 5325
          ? interpolate(frame, [5325, 5370], [1, 0], { easing: Easing.in(Easing.cubic) })
          : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#050812' }}>
      {/* Master 48kHz lossless orchestral + ElevenLabs v3 storybook narration */}
      <Audio src={staticFile('stories/golden-star/audio/master_mix.wav')} />

      {/* 18-scene 2.5D animated film */}
      {SCENES.map((scene, idx) => (
        <SceneSlide key={scene.id} scene={scene} index={idx} globalFrame={frame} />
      ))}

      {/* Theatrical soft lens vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(4,8,20,0.48) 100%)',
        }}
      />

      {/* Opening Title Card */}
      {titleOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-start',
            alignItems: 'center',
            paddingTop: 110,
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#FFF4D2',
              textShadow:
                '0 4px 24px rgba(0, 0, 0, 0.72), 0 0 42px rgba(255, 206, 84, 0.65)',
              textTransform: 'uppercase',
            }}
          >
            The Fallen Star
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 26,
              fontStyle: 'italic',
              letterSpacing: '0.22em',
              color: 'rgba(255, 236, 188, 0.92)',
              textShadow: '0 2px 14px rgba(0, 0, 0, 0.85)',
            }}
          >
            A Christmas Eve Story
          </div>
        </AbsoluteFill>
      )}

      {/* Closing Title Card */}
      {endOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: endOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: '0.24em',
              color: '#FFF3CE',
              textShadow:
                '0 4px 26px rgba(0, 0, 0, 0.85), 0 0 38px rgba(255, 206, 84, 0.55)',
              textTransform: 'uppercase',
            }}
          >
            The End
          </div>
        </AbsoluteFill>
      )}

      {/* Ensure clean black final frame */}
      {frame >= durationInFrames - 3 && (
        <AbsoluteFill style={{ backgroundColor: '#000000' }} />
      )}
    </AbsoluteFill>
  );
};
