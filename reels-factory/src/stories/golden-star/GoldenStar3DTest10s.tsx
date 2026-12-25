import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import {
  createButterfly,
  createGoldenStar,
  createGrandpaGoat,
  createPipSquirrel,
  createSunny,
} from './three/characters';
import { createSnowyVillageScene } from './three/environments';

/**
 * 10-Second Real-Time Code-Rendered 3D Animation Alignment Test (1920x1080 @ 30fps = 300 frames)
 * Demonstrates:
 *  - 100% procedural Three.js 3D characters, glowing star, snowy village, cottages, tree & streetlamps
 *  - Real continuous 3D motion: star tumbling into snow, Sunny walking/bouncing in, crouching to lift
 *    the glowing star, blinking & smiling, waving to Grandpa Goat & Pip, fluttering 3D butterfly,
 *    falling 3D snow, twinkling tree lights, and sweeping 3D cinema camera!
 */
export const GoldenStar3DTest10s: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderAtTime: (t: number) => void;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || engineRef.current) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    const { scene, treeLights, snow } = createSnowyVillageScene();

    // Create 100% code-built rigged 3D characters
    const sunny = createSunny();
    scene.add(sunny.root);

    const star = createGoldenStar();
    scene.add(star.root);

    const goat = createGrandpaGoat();
    goat.root.position.set(2.85, 0, -0.8);
    goat.root.rotation.y = -0.52;
    scene.add(goat.root);

    const pip = createPipSquirrel();
    pip.root.position.set(-2.4, 0, 0.35);
    pip.root.rotation.y = 0.55;
    scene.add(pip.root);

    const butterfly = createButterfly();
    scene.add(butterfly.root);

    const smoothstep = (e0: number, e1: number, x: number) => {
      const k = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return k * k * (3 - 2 * k);
    };

    const renderAtTime = (t: number) => {
      // 1. Falling 3D snow + twinkling Christmas tree lights
      snow.update(t);
      treeLights.forEach((bulb, i) => {
        const mat = bulb.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 1.3 + 1.1 * Math.sin(t * 4.2 + i * 1.3);
      });

      // 2. Choreography across 0..10s:
      //  0.0 - 2.6s: Golden star floats & gently tumbles from above into the snow at (0.35, 0.65, 0.5)
      //  1.2 - 4.4s: Sunny walks & bounces joyfully from left (-4.2) to center (-0.65)
      //  4.4 - 6.8s: Sunny leans down in amazement, picks up the glowing star, and lifts it up!
      //  6.8 - 10.0s: Sunny beams proudly holding the glowing star high while Grandpa Goat nods
      //               & Pip hops cheering beside them as the butterfly orbits!

      // --- Star animation ---
      if (t < 2.6) {
        const fall = smoothstep(0.4, 2.5, t);
        const bounce = t > 2.2 ? Math.abs(Math.sin((t - 2.2) * 9)) * Math.exp(-(t - 2.2) * 5) * 0.45 : 0;
        star.root.position.set(0.35 + Math.sin(t * 2.5) * 0.15 * (1 - fall), 4.2 * (1 - fall) + 0.62 + bounce, 0.5);
        star.root.rotation.y = t * 1.4;
        star.root.rotation.z = Math.sin(t * 3.0) * 0.25 * (1 - fall);
        star.setGlow(0.7 + 0.25 * Math.sin(t * 5));
      } else if (t < 5.2) {
        // Resting softly in snow, pulsing
        star.root.position.set(0.35, 0.62 + Math.sin(t * 3.5) * 0.04, 0.5);
        star.root.rotation.y = Math.sin(t * 1.2) * 0.35;
        star.root.rotation.z = 0;
        star.setGlow(0.85 + 0.2 * Math.sin(t * 6));
      } else {
        // Sunny lifts the star up triumphantly!
        const lift = smoothstep(5.2, 7.0, t);
        const sx = 0.35 * (1 - lift) + -0.55 * lift;
        const sy = 0.62 * (1 - lift) + (3.15 + Math.sin(t * 3.2) * 0.08) * lift;
        const sz = 0.5 * (1 - lift) + 0.45 * lift;
        star.root.position.set(sx, sy, sz);
        star.root.rotation.y = Math.sin(t * 1.8) * 0.45;
        star.root.rotation.z = Math.sin(t * 2.4) * 0.08;
        star.setGlow(1.0 + 0.35 * lift + 0.2 * Math.sin(t * 7));
      }

      // --- Sunny animation ---
      const walkP = smoothstep(0.6, 4.4, t);
      const isWalking = t > 0.6 && t < 4.4;
      const walkCycle = t * 9.0;
      const sunnyX = -4.2 * (1 - walkP) + -0.55 * walkP;
      const sunnyZ = -0.3 * (1 - walkP) + 0.2 * walkP;
      const walkBounce = isWalking ? Math.abs(Math.sin(walkCycle)) * 0.22 : Math.sin(t * 2.8) * 0.05;

      sunny.root.position.set(sunnyX, walkBounce, sunnyZ);
      // Face walking direction, then turn smoothly toward star & camera
      const turnToCam = smoothstep(3.6, 5.0, t);
      sunny.root.rotation.y = 0.72 * (1 - turnToCam) + 0.16 * turnToCam;

      // Leg stride
      if (isWalking) {
        sunny.leftLeg.rotation.x = Math.sin(walkCycle) * 0.62;
        sunny.rightLeg.rotation.x = -Math.sin(walkCycle) * 0.62;
      } else {
        sunny.leftLeg.rotation.x = 0;
        sunny.rightLeg.rotation.x = 0;
      }

      // Squash & stretch + hair tufts bob
      const squash = isWalking ? 1 + Math.sin(walkCycle * 2) * 0.04 : 1 + Math.sin(t * 2.8) * 0.02;
      sunny.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      sunny.tufts.rotation.z = Math.sin(t * 6) * 0.08;

      // Bending to pick up star (4.4 - 5.5s), then lifting arms overhead (5.5 - 10s)
      const crouch = smoothstep(4.3, 5.0, t) * (1 - smoothstep(5.3, 6.2, t));
      const cheerLift = smoothstep(5.4, 6.9, t);
      sunny.body.rotation.x = crouch * 0.38;
      sunny.body.position.y = 1.48 - crouch * 0.28;

      if (isWalking) {
        sunny.leftArm.rotation.x = -Math.sin(walkCycle) * 0.55;
        sunny.rightArm.rotation.x = Math.sin(walkCycle) * 0.55;
        sunny.leftArm.rotation.z = 0;
        sunny.rightArm.rotation.z = 0;
      } else {
        // Arms reach forward on crouch, then raise overhead holding the star!
        sunny.leftArm.rotation.x = -crouch * 0.9 - cheerLift * 0.35;
        sunny.rightArm.rotation.x = -crouch * 0.9 - cheerLift * 0.35;
        sunny.leftArm.rotation.z = -cheerLift * 1.45 - Math.sin(t * 4) * 0.08 * cheerLift;
        sunny.rightArm.rotation.z = cheerLift * 1.45 + Math.sin(t * 4) * 0.08 * cheerLift;
      }

      // Expressions & blinking
      if (t < 4.2) sunny.setExpression('happy');
      else if (t < 6.0) sunny.setExpression('amazed');
      else sunny.setExpression('happy');
      sunny.updateBlink(t);

      // --- Grandpa Goat warm nodding & cane gesture ---
      goat.head.rotation.x = Math.sin(t * 2.1) * 0.09;
      goat.head.rotation.y = -0.18 + Math.sin(t * 1.1) * 0.1;
      const goatCheer = smoothstep(6.0, 7.2, t);
      goat.leftArm.rotation.x = -goatCheer * 0.35 * (0.5 + 0.5 * Math.sin(t * 4));

      // --- Pip Squirrel hopping & wagging bushy tail ---
      const pipHop = smoothstep(5.8, 6.4, t) * Math.abs(Math.sin(t * 7.5)) * 0.32;
      pip.body.position.y = pipHop;
      pip.tail.rotation.z = Math.sin(t * 6.5) * 0.22;
      pip.leftArm.rotation.z = -smoothstep(5.8, 6.6, t) * 1.1;
      pip.rightArm.rotation.z = smoothstep(5.8, 6.6, t) * 1.1;
      pip.head.rotation.y = 0.25 + Math.sin(t * 2.4) * 0.14;

      // --- 3D Flapping Monarch Butterfly orbiting the glowing star ---
      butterfly.flap(t);
      const ba = t * 1.35;
      butterfly.root.position.set(
        star.root.position.x + Math.cos(ba) * 1.35,
        star.root.position.y + 0.45 + Math.sin(t * 3.1) * 0.25,
        star.root.position.z + Math.sin(ba) * 1.1
      );
      butterfly.root.rotation.y = -ba;

      // --- Sweeping 3D Cinema Camera ---
      const camP = smoothstep(0, 10, t);
      const camX = -1.8 * (1 - camP) + 1.2 * camP + Math.sin(t * 0.6) * 0.25;
      const camY = 2.65 - 0.35 * smoothstep(2.0, 6.5, t) + 0.35 * smoothstep(6.5, 10, t);
      const camZ = 7.4 - 1.35 * smoothstep(1.5, 7.0, t) + 0.5 * smoothstep(7.0, 10, t);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        -0.1 * (1 - camP) + 0.15 * camP,
        1.75 + 0.35 * smoothstep(5.2, 7.5, t),
        0.0
      );

      renderer.render(scene, camera);
    };

    engineRef.current = { renderer, scene, camera, renderAtTime };
    renderAtTime(frame / fps);

    return () => {
      renderer.dispose();
      engineRef.current = null;
    };
  }, [width, height, fps]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.renderAtTime(frame / fps);
    }
  }, [frame, fps]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0D1B38' }}>
      <Audio src={staticFile('stories/golden-star/audio/master_mix.wav')} endAt={300} />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </AbsoluteFill>
  );
};
