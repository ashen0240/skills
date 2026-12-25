import * as THREE from 'three';
import { createGlowTexture, createSnowflakeTexture, createWoodTexture } from './materials';

export function createPineTree(height = 5.5, radius = 1.9, decorated = false): {
  group: THREE.Group;
  lights: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const lights: THREE.Mesh[] = [];

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.14, radius * 0.2, height * 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0x4d2e1b, roughness: 0.9 })
  );
  trunk.position.y = height * 0.14;
  trunk.castShadow = true;
  group.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({ color: 0x164a2c, roughness: 0.85 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef5ff, roughness: 0.65 });

  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const f = i / (tiers - 1);
    const tierR = radius * (1 - f * 0.68);
    const tierH = height * (0.34 - f * 0.04);
    const y = height * 0.24 + i * (height * 0.155);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(tierR, tierH, 14), pineMat);
    cone.position.y = y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    // Snow cap perched on each branch tier
    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(tierR * 0.66, tierH * 0.45, 14),
      snowMat
    );
    snowCap.position.y = y + tierH * 0.29;
    group.add(snowCap);

    if (decorated) {
      const bulbCount = 8 - i;
      for (let b = 0; b < bulbCount; b++) {
        const a = (b / bulbCount) * Math.PI * 2 + i * 0.7;
        const bx = Math.cos(a) * tierR * 0.86;
        const bz = Math.sin(a) * tierR * 0.86;
        const by = y - tierH * 0.28;
        const isWarm = b % 2 === 0;
        const color = isWarm ? 0xffd56b : b % 3 === 0 ? 0xe63946 : 0x52c4ff;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(isWarm ? 0.09 : 0.13, 10, 8),
          new THREE.MeshStandardMaterial({
            color,
            emissive: new THREE.Color(color),
            emissiveIntensity: isWarm ? 2.0 : 0.45,
            roughness: 0.2,
            metalness: isWarm ? 0.1 : 0.7,
          })
        );
        bulb.position.set(bx, by, bz);
        group.add(bulb);
        if (isWarm) lights.push(bulb);
      }
    }
  }

  return { group, lights };
}

export function createCottage(
  width = 4.2,
  height = 3.4,
  depth = 3.8,
  wallColor = 0xc99c80
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x45353a, roughness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xedf4ff, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture('#5C3A22', '#3D2312'), roughness: 0.8 });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49c,
    emissive: new THREE.Color(0xffae33),
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // Main house body
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Pitched roof (4-sided prism)
  const roofH = height * 0.68;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width, depth) * 0.82, roofH, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + roofH / 2 - 0.05;
  roof.castShadow = true;
  g.add(roof);

  // Thick snow blanket on roof
  const roofSnow = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.84, roofH * 0.86, 4),
    snowMat
  );
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.position.y = height + roofH / 2 + 0.12;
  g.add(roofSnow);

  // Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.4, 0.62), new THREE.MeshStandardMaterial({ color: 0x7d453b, roughness: 0.9 }));
  chimney.position.set(width * 0.25, height + roofH * 0.55, -depth * 0.15);
  g.add(chimney);

  // Front glowing paned windows
  const addWindow = (wx: number, wy: number, wz: number, ry = 0) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.12, 0.12), woodMat);
    wg.add(frame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.96), winGlowMat);
    pane.position.z = 0.068;
    wg.add(pane);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.15), woodMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.15), woodMat);
    wg.add(barV, barH);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.24), snowMat);
    sill.position.set(0, -0.56, 0.08);
    wg.add(sill);
    g.add(wg);
  };

  addWindow(-width * 0.24, height * 0.56, depth / 2 + 0.02);
  addWindow(width * 0.24, height * 0.56, depth / 2 + 0.02);
  addWindow(width / 2 + 0.02, height * 0.56, 0, Math.PI / 2);

  // Cozy wooden door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.72, 0.14), woodMat);
  door.position.set(0, 0.86, depth / 2 + 0.02);
  g.add(door);

  return g;
}

export function createStreetLamp(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.75, roughness: 0.35 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.4, 12), ironMat);
  post.position.y = 2.2;
  post.castShadow = true;
  g.add(post);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.55, 12), ironMat);
  base.position.y = 0.28;
  g.add(base);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.52, 6),
    new THREE.MeshStandardMaterial({
      color: 0xfff0b3,
      emissive: new THREE.Color(0xffb833),
      emissiveIntensity: 3.0,
      roughness: 0.15,
    })
  );
  lantern.position.y = 4.62;
  g.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 6), ironMat);
  cap.position.y = 5.0;
  g.add(cap);

  const pt = new THREE.PointLight(0xffb84d, 5.5, 14, 1.4);
  pt.position.y = 4.55;
  g.add(pt);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255, 244, 200, 0.9)', 'rgba(255, 184, 70, 0.4)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 4.62;
  halo.scale.set(2.8, 2.8, 1);
  g.add(halo);

  return g;
}

export interface SnowSystem {
  points: THREE.Points;
  update: (t: number) => void;
}

export function createSnowSystem(count = 420): SnowSystem {
  const geo = new THREE.BufferGeometry();
  const basePos = new Float32Array(count * 3);
  const pos = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  const rng = (s: number) => {
    const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    basePos[i * 3] = (rng(i * 3 + 1) - 0.5) * 32;
    basePos[i * 3 + 1] = rng(i * 3 + 2) * 14;
    basePos[i * 3 + 2] = (rng(i * 3 + 3) - 0.5) * 26;
    speeds[i] = 0.8 + rng(i * 7 + 4) * 1.4;
    phases[i] = rng(i * 11 + 5) * Math.PI * 2;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.22,
    map: createSnowflakeTexture(),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);

  const update = (t: number) => {
    const attr = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const y = (((by - t * speeds[i]) % 14) + 14) % 14;
      const x = bx + Math.sin(t * 1.1 + phases[i]) * 0.65;
      const z = bz + Math.cos(t * 0.9 + phases[i]) * 0.4;
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  };

  update(0);
  return { points, update };
}

export function createSnowyVillageScene(): {
  scene: THREE.Scene;
  treeLights: THREE.Mesh[];
  snow: SnowSystem;
} {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1b38);
  scene.fog = new THREE.FogExp2(0x13264c, 0.024);

  // Twilight sky lighting
  const hemi = new THREE.HemisphereLight(0x8bb6ff, 0x384b6e, 1.15);
  scene.add(hemi);

  const moonLight = new THREE.DirectionalLight(0xcbe0ff, 1.35);
  moonLight.position.set(10, 16, 12);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 45;
  moonLight.shadow.camera.left = -14;
  moonLight.shadow.camera.right = 14;
  moonLight.shadow.camera.top = 12;
  moonLight.shadow.camera.bottom = -12;
  moonLight.shadow.bias = -0.0005;
  scene.add(moonLight);

  // Warm fill from village lamps
  const warmFill = new THREE.DirectionalLight(0xffb45c, 0.55);
  warmFill.position.set(-10, 6, 8);
  scene.add(warmFill);

  // Glowing full moon in background sky
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 24, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff8e2 })
  );
  moon.position.set(7.5, 11.5, -24);
  scene.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255, 250, 225, 0.85)', 'rgba(180, 210, 255, 0.25)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(9, 9, 1);
  scene.add(moonHalo);

  // Starry night sky points
  const starGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    sPos[i * 3] = Math.cos(a) * (14 + (i % 18));
    sPos[i * 3 + 1] = 4 + (i % 15);
    sPos[i * 3 + 2] = -26 - (i % 8);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.85 })
    )
  );

  // Snowy ground with subtle mounds
  const groundGeo = new THREE.PlaneGeometry(70, 70, 48, 48);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.getAttribute('position');
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const distCenter = Math.hypot(x, z);
    const hill = distCenter > 5 ? Math.sin(x * 0.22) * Math.cos(z * 0.2) * 0.65 + (distCenter - 5) * 0.04 : 0;
    posAttr.setY(i, hill);
  }
  groundGeo.computeVertexNormals();
  const snowGroundMat = new THREE.MeshStandardMaterial({
    color: 0xe6effc,
    roughness: 0.72,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(groundGeo, snowGroundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  // Hero Decorated Christmas Tree on the left!
  const heroTree = createPineTree(6.8, 2.35, true);
  heroTree.group.position.set(-4.8, 0, -3.2);
  scene.add(heroTree.group);

  // Extra snow-dusted background pines
  const pineCoords: [number, number, number][] = [
    [-9.5, -8, 6.2],
    [8.8, -6.5, 5.8],
    [11.5, -11, 7.2],
    [-2.0, -13, 6.5],
    [4.2, -14, 5.5],
  ];
  for (const [px, pz, ph] of pineCoords) {
    const p = createPineTree(ph, ph * 0.34, false);
    p.group.position.set(px, 0, pz);
    scene.add(p.group);
  }

  // Cozy snowy European cottages lining the village square
  const c1 = createCottage(4.5, 3.6, 3.8, 0xc79578);
  c1.position.set(-7.5, 0, -7.8);
  c1.rotation.y = 0.42;
  scene.add(c1);

  const c2 = createCottage(4.0, 3.3, 3.5, 0x8ea3b0);
  c2.position.set(-1.5, 0, -10.5);
  c2.rotation.y = 0.08;
  scene.add(c2);

  const c3 = createCottage(4.4, 3.5, 3.8, 0xc28a7e);
  c3.position.set(5.4, 0, -9.2);
  c3.rotation.y = -0.35;
  scene.add(c3);

  const c4 = createCottage(4.2, 3.4, 3.6, 0xb88f76);
  c4.position.set(7.8, 0, -2.5);
  c4.rotation.y = -0.85;
  scene.add(c4);

  // Vintage glowing streetlamps
  const lamp1 = createStreetLamp();
  lamp1.position.set(-3.2, 0, -5.2);
  scene.add(lamp1);

  const lamp2 = createStreetLamp();
  lamp2.position.set(4.8, 0, -3.6);
  scene.add(lamp2);

  // Gift boxes tucked under the Christmas tree
  const giftColors = [0xd63638, 0x2a8f63, 0xe8a829, 0x7c4dff];
  for (let i = 0; i < 4; i++) {
    const bw = 0.65 + (i % 2) * 0.25;
    const bh = 0.55 + (i % 3) * 0.18;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bw),
      new THREE.MeshStandardMaterial({ color: giftColors[i], roughness: 0.45 })
    );
    box.position.set(-5.6 + i * 0.72, bh / 2, -1.6 + (i % 2) * 0.45);
    box.rotation.y = i * 0.4;
    box.castShadow = true;
    scene.add(box);
  }

  // Falling 3D snow particles
  const snow = createSnowSystem(420);
  scene.add(snow.points);

  return { scene, treeLights: heroTree.lights, snow };
}
