import * as THREE from 'three';
import {
  createButterflyWingTexture,
  createGlowTexture,
  createKnitTexture,
  createPlaidTexture,
} from './materials';

export interface SunnyRig {
  root: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  tufts: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftPupil: THREE.Group;
  rightPupil: THREE.Group;
  happyMouth: THREE.Group;
  amazedMouth: THREE.Mesh;
  worriedMouth: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  setExpression: (expr: 'happy' | 'amazed' | 'worried' | 'gentle') => void;
  updateBlink: (t: number) => void;
}

export function createSunny(): SunnyRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 1.48;
  root.add(body);

  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd324,
    roughness: 0.34,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xfff1a6),
    sheenRoughness: 0.5,
  });

  // Round Pixar-like body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.95, 36, 28), yellowMat);
  torso.scale.set(1.02, 0.98, 0.94);
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // 3 signature hair tufts on top
  const tufts = new THREE.Group();
  tufts.position.set(0, 0.92, 0.02);
  body.add(tufts);
  const tuftSpecs = [
    { x: -0.14, y: 0.06, rz: 0.35, sy: 0.95 },
    { x: 0.0, y: 0.12, rz: 0.02, sy: 1.2 },
    { x: 0.15, y: 0.05, rz: -0.35, sy: 0.9 },
  ];
  for (const ts of tuftSpecs) {
    const tMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 8, 12), yellowMat);
    tMesh.position.set(ts.x, ts.y, 0);
    tMesh.rotation.z = ts.rz;
    tMesh.scale.y = ts.sy;
    tMesh.castShadow = true;
    tufts.add(tMesh);
  }

  // Big expressive eyes
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 0.8 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: 0x3b1d0a, roughness: 0.08, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0d0704 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const makeEye = (x: number) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(x, 0.18, 0.82);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), scleraMat);
    sclera.scale.set(0.94, 1.08, 0.55);
    eyeGroup.add(sclera);

    const pupilGroup = new THREE.Group();
    pupilGroup.position.set(0, -0.01, 0.11);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), irisMat);
    iris.scale.set(1, 1.05, 0.45);
    pupilGroup.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.z = 0.04;
    pupilGroup.add(pupil);
    const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), catchMat);
    catch1.position.set(0.055, 0.065, 0.075);
    pupilGroup.add(catch1);
    const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), catchMat);
    catch2.position.set(-0.04, -0.045, 0.075);
    pupilGroup.add(catch2);
    eyeGroup.add(pupilGroup);

    const eyelid = new THREE.Mesh(new THREE.SphereGeometry(0.252, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), yellowMat);
    eyelid.scale.set(0.96, 1.1, 0.6);
    eyelid.rotation.x = -Math.PI * 0.58; // open
    eyeGroup.add(eyelid);

    body.add(eyeGroup);
    return { pupilGroup, eyelid };
  };

  const L = makeEye(-0.26);
  const R = makeEye(0.26);

  // Subtle worried eyebrows (hidden unless worried)
  const browMat = new THREE.MeshStandardMaterial({ color: 0xc28a0e, roughness: 0.5 });
  const leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 8), browMat);
  leftBrow.position.set(-0.27, 0.5, 0.84);
  leftBrow.rotation.z = Math.PI / 2 + 0.35;
  leftBrow.visible = false;
  body.add(leftBrow);

  const rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 8), browMat);
  rightBrow.position.set(0.27, 0.5, 0.84);
  rightBrow.rotation.z = Math.PI / 2 - 0.35;
  rightBrow.visible = false;
  body.add(rightBrow);

  // Happy wide smile mouth
  const happyMouth = new THREE.Group();
  happyMouth.position.set(0, -0.22, 0.84);
  const mouthDark = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x260909, roughness: 0.8, side: THREE.DoubleSide })
  );
  mouthDark.scale.set(1.25, 0.72, 0.36);
  happyMouth.add(mouthDark);
  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8423f, roughness: 0.4 })
  );
  tongue.position.set(0, -0.15, 0.05);
  tongue.scale.set(1.15, 0.55, 0.45);
  happyMouth.add(tongue);
  body.add(happyMouth);

  // Amazed "O" mouth
  const amazedMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x2a0b0b, roughness: 0.7 })
  );
  amazedMouth.scale.set(0.9, 1.1, 0.4);
  amazedMouth.position.set(0, -0.28, 0.88);
  amazedMouth.visible = false;
  body.add(amazedMouth);

  // Worried gentle mouth
  const worriedMouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.032, 10, 20, Math.PI * 0.75),
    new THREE.MeshStandardMaterial({ color: 0x3b150e, roughness: 0.6 })
  );
  worriedMouth.position.set(0, -0.34, 0.89);
  worriedMouth.rotation.z = Math.PI * 0.125;
  worriedMouth.visible = false;
  body.add(worriedMouth);

  // Articulated arms
  const makeArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.92, -0.05, 0.05);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.38, 8, 14), yellowMat);
    arm.position.set(side * 0.16, -0.14, 0);
    arm.rotation.z = side * 0.75;
    arm.castShadow = true;
    pivot.add(arm);
    // Cute round hand with fingers
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), yellowMat);
    palm.position.set(side * 0.36, -0.28, 0.02);
    pivot.add(palm);
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.08, 6, 8), yellowMat);
      finger.position.set(side * 0.48, -0.28 + f * 0.075, 0.02);
      finger.rotation.z = side * (Math.PI / 2 - f * 0.28);
      pivot.add(finger);
    }
    body.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated legs + iconic red-and-white sneakers with gold bells!
  const redShoeMat = new THREE.MeshPhysicalMaterial({ color: 0xd92525, roughness: 0.35, clearcoat: 0.25 });
  const whiteShoeMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.3 });
  const bellMat = new THREE.MeshPhysicalMaterial({ color: 0xffc83d, metalness: 0.9, roughness: 0.18 });

  const makeLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.35, -0.84, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 8, 12), yellowMat);
    leg.position.y = -0.22;
    leg.castShadow = true;
    pivot.add(leg);

    const shoe = new THREE.Group();
    shoe.position.set(0, -0.5, 0.12);
    // Sole
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.1, 18), whiteShoeMat);
    sole.scale.set(0.95, 1, 1.45);
    sole.position.y = -0.1;
    sole.castShadow = true;
    shoe.add(sole);
    // Red upper
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), redShoeMat);
    upper.scale.set(0.92, 1.05, 1.38);
    upper.position.y = -0.06;
    upper.castShadow = true;
    shoe.add(upper);
    // White toe cap
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), whiteShoeMat);
    toe.scale.set(1.05, 0.72, 0.85);
    toe.position.set(0, -0.02, 0.2);
    shoe.add(toe);
    // White laces
    for (let l = 0; l < 2; l++) {
      const lace = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.14, 4, 8), whiteShoeMat);
      lace.rotation.z = Math.PI / 2;
      lace.position.set(0, 0.12 - l * 0.06, 0.08 + l * 0.06);
      shoe.add(lace);
    }
    // Gold jingle bell on outer side
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), bellMat);
    bell.position.set(side * 0.22, 0.09, -0.02);
    shoe.add(bell);

    pivot.add(shoe);
    body.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const setExpression = (expr: 'happy' | 'amazed' | 'worried' | 'gentle') => {
    happyMouth.visible = expr === 'happy' || expr === 'gentle';
    happyMouth.scale.setScalar(expr === 'gentle' ? 0.68 : 1.0);
    amazedMouth.visible = expr === 'amazed';
    worriedMouth.visible = expr === 'worried';
    leftBrow.visible = expr === 'worried';
    rightBrow.visible = expr === 'worried';
  };

  const updateBlink = (t: number) => {
    const cycle = t % 3.4;
    const blink = cycle > 3.22 ? Math.sin(((cycle - 3.22) / 0.18) * Math.PI) : 0;
    const rot = -Math.PI * 0.58 + blink * Math.PI * 0.62;
    L.eyelid.rotation.x = rot;
    R.eyelid.rotation.x = rot;
  };

  return {
    root,
    body,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tufts,
    leftEyelid: L.eyelid,
    rightEyelid: R.eyelid,
    leftPupil: L.pupilGroup,
    rightPupil: R.pupilGroup,
    happyMouth,
    amazedMouth,
    worriedMouth,
    leftBrow,
    rightBrow,
    setExpression,
    updateBlink,
  };
}

export interface GoldenStarRig {
  root: THREE.Group;
  starMesh: THREE.Mesh;
  light: THREE.PointLight;
  glowSprite: THREE.Sprite;
  setGlow: (intensity: number) => void;
}

export function createGoldenStar(): GoldenStarRig {
  const root = new THREE.Group();

  // True 3D sculpted 5-pointed faceted bevel star geometry
  const pts = 5;
  const outerR = 0.72;
  const innerR = 0.3;
  const depth = 0.24;
  const positions: number[] = [];

  const ring: [number, number][] = [];
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / pts + Math.PI / 2;
    ring.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % n];
    // Front facet
    positions.push(0, 0, depth, x1, y1, 0, x2, y2, 0);
    // Back facet
    positions.push(0, 0, -depth, x2, y2, 0, x1, y1, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xffce3b,
    emissive: new THREE.Color(0xff9d1a),
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.17,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
  });

  const starMesh = new THREE.Mesh(geo, goldMat);
  starMesh.castShadow = true;
  root.add(starMesh);

  // Brass ornament cap + hanging ring
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0xe6a825, metalness: 0.92, roughness: 0.22 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 12), capMat);
  cap.position.y = outerR + 0.04;
  root.add(cap);

  const ringLoop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 20), capMat);
  ringLoop.position.y = outerR + 0.18;
  root.add(ringLoop);

  const light = new THREE.PointLight(0xffcf63, 4.5, 11, 1.5);
  light.position.set(0, 0, 0.4);
  root.add(light);

  const glowTex = createGlowTexture('rgba(255, 250, 210, 0.95)', 'rgba(255, 206, 80, 0.55)');
  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glowSprite.scale.set(2.8, 2.8, 1);
  root.add(glowSprite);

  const setGlow = (intensity: number) => {
    goldMat.emissiveIntensity = 0.25 + intensity * 0.75;
    light.intensity = 1.5 + intensity * 5.0;
    const s = 1.8 + intensity * 1.9;
    glowSprite.scale.set(s, s, 1);
    (glowSprite.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.35 + intensity * 0.65);
  };

  return { root, starMesh, light, glowSprite, setGlow };
}

export interface GrandpaGoatRig {
  root: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

export function createGrandpaGoat(): GrandpaGoatRig {
  const root = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({ color: 0x2f3136, roughness: 0.85 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd9c3aa, roughness: 0.75 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0xebeae4, roughness: 0.7 });
  const scarfMat = new THREE.MeshStandardMaterial({
    map: createKnitTexture('#1F6B3B', '#114223'),
    roughness: 0.9,
  });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.6 });
  const caneMat = new THREE.MeshStandardMaterial({ color: 0x6e3d1c, roughness: 0.55 });

  // Coat torso
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.66, 1.5, 20), coatMat);
  coat.position.y = 1.25;
  coat.castShadow = true;
  root.add(coat);

  // Wooden buttons
  const btnMat = new THREE.MeshStandardMaterial({ color: 0x996528, roughness: 0.45 });
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), btnMat);
    btn.position.set(0, 1.5 - b * 0.28, 0.52 + b * 0.04);
    root.add(btn);
  }

  // Legs + hooves
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.58, 12), furMat);
    leg.position.set(side * 0.24, 0.32, 0);
    leg.castShadow = true;
    root.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x221b18 }));
    hoof.position.set(side * 0.24, 0.07, 0.03);
    root.add(hoof);
  }

  // Green knitted scarf
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.15, 12, 24), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 2.02;
  scarfRing.castShadow = true;
  root.add(scarfRing);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.78, 0.1), scarfMat);
  scarfTail.position.set(-0.24, 1.58, 0.45);
  scarfTail.rotation.z = 0.08;
  root.add(scarfTail);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 2.48, 0.05);
  root.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), furMat);
  cranium.scale.set(0.9, 1.05, 1.05);
  cranium.castShadow = true;
  head.add(cranium);

  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.34, 10, 16), new THREE.MeshStandardMaterial({ color: 0xe6c7b5, roughness: 0.65 }));
  snout.rotation.x = Math.PI / 2 + 0.18;
  snout.position.set(0, -0.06, 0.36);
  head.add(snout);

  // White chin beard
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.52, 14), beardMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.4, 0.36);
  head.add(beard);

  // Eyes + round black spectacles
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.3, metalness: 0.5 });
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeDark = new THREE.MeshBasicMaterial({ color: 0x1b120c });
  for (const side of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), eyeWhite);
    e.position.set(side * 0.16, 0.1, 0.38);
    head.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), eyeDark);
    p.position.set(side * 0.16, 0.1, 0.46);
    head.add(p);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 8, 20), glassFrameMat);
    rim.position.set(side * 0.17, 0.1, 0.48);
    head.add(rim);
    // Curved horn
    const horn = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 16, Math.PI * 0.72), hornMat);
    horn.position.set(side * 0.18, 0.4, -0.04);
    horn.rotation.y = Math.PI / 2 + side * 0.25;
    horn.rotation.z = 0.2;
    head.add(horn);
    // Floppy ear
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 8, 10), furMat);
    ear.position.set(side * 0.42, 0.18, 0.0);
    ear.rotation.z = side * 1.15;
    head.add(ear);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 8), glassFrameMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.11, 0.49);
  head.add(bridge);

  // Arms + canes
  const makeGoatArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.56, 1.75, 0.04);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.52, 8, 12), coatMat);
    sleeve.position.set(side * 0.08, -0.32, 0.06);
    sleeve.rotation.z = side * 0.22;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), furMat);
    hand.position.set(side * 0.15, -0.62, 0.12);
    pivot.add(hand);
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 1.25, 10), caneMat);
    cane.position.set(side * 0.16, -1.14, 0.14);
    cane.castShadow = true;
    pivot.add(cane);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeGoatArm(-1);
  const rightArm = makeGoatArm(1);

  return { root, head, leftArm, rightArm };
}

export interface PipRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

export function createPipSquirrel(): PipRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xa65429, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf0d9bd, roughness: 0.8 });
  const beanieMat = new THREE.MeshStandardMaterial({
    map: createKnitTexture('#D62328', '#8F1216'),
    roughness: 0.9,
  });

  // Pear-shaped fluffy body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), furMat);
  torso.scale.set(0.95, 1.18, 0.9);
  torso.position.y = 0.68;
  torso.castShadow = true;
  body.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), bellyMat);
  belly.scale.set(0.85, 1.15, 0.55);
  belly.position.set(0, 0.66, 0.24);
  body.add(belly);

  // Feet
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0x6e3114 }));
    foot.scale.set(1, 0.5, 1.45);
    foot.position.set(side * 0.2, 0.08, 0.08);
    body.add(foot);
  }

  // Head + RED knitted beanie!
  const head = new THREE.Group();
  head.position.set(0, 1.42, 0.04);
  body.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), furMat);
  cranium.scale.set(1.06, 0.95, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  // Chubby cheeks
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), bellyMat);
    cheek.position.set(side * 0.22, -0.1, 0.28);
    head.add(cheek);
    // Pointed squirrel ears poking past beanie
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 10), furMat);
    ear.position.set(side * 0.28, 0.44, -0.02);
    ear.rotation.z = -side * 0.18;
    head.add(ear);
    // Big shiny eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    eye.position.set(side * 0.18, 0.05, 0.36);
    head.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ color: 0x1a0c06 }));
    pup.position.set(side * 0.18, 0.05, 0.43);
    head.add(pup);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hl.position.set(side * 0.18 + 0.03, 0.08, 0.48);
    head.add(hl);
  }

  // Cute button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3b1f14, roughness: 0.3 }));
  nose.position.set(0, -0.06, 0.44);
  head.add(nose);

  // Iconic chunky RED knitted beanie
  const beanieDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.47, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    beanieMat
  );
  beanieDome.position.y = 0.06;
  beanieDome.scale.set(1.06, 1.08, 1.02);
  beanieDome.castShadow = true;
  head.add(beanieDome);
  const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.085, 10, 24), beanieMat);
  beanieCuff.rotation.x = Math.PI / 2;
  beanieCuff.position.y = 0.16;
  head.add(beanieCuff);

  // Arms
  const makePipArm = (side: number) => {
    const p = new THREE.Group();
    p.position.set(side * 0.4, 0.88, 0.12);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 6, 10), furMat);
    arm.position.set(side * 0.06, -0.14, 0.08);
    arm.rotation.z = side * 0.45;
    p.add(arm);
    body.add(p);
    return p;
  };
  const leftArm = makePipArm(-1);
  const rightArm = makePipArm(1);

  // Big bushy wagging tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.4, -0.38);
  const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), furMat);
  t1.position.set(0, 0.18, -0.2);
  tail.add(t1);
  const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), furMat);
  t2.position.set(0, 0.55, -0.35);
  t2.castShadow = true;
  tail.add(t2);
  const t3 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), furMat);
  t3.position.set(0, 0.92, -0.22);
  tail.add(t3);
  body.add(tail);

  return { root, body, head, tail, leftArm, rightArm };
}

export interface FennRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

export function createFennFox(): FennRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xe35f1e, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.78 });
  const darkPawMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.7 });
  const plaidMat = new THREE.MeshStandardMaterial({ map: createPlaidTexture(), roughness: 0.88 });

  // Sleek fox body
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.56, 12, 20), orangeMat);
  torso.position.y = 0.86;
  torso.castShadow = true;
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), creamMat);
  chest.scale.set(0.82, 1.3, 0.55);
  chest.position.set(0, 0.86, 0.22);
  body.add(chest);

  // Legs
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 8, 12), orangeMat);
    leg.position.set(side * 0.18, 0.3, 0);
    leg.castShadow = true;
    body.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), darkPawMat);
    paw.scale.set(0.95, 0.55, 1.35);
    paw.position.set(side * 0.18, 0.08, 0.05);
    body.add(paw);
  }

  // Plaid knitted scarf!
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.11, 10, 22), plaidMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.32;
  scarf.castShadow = true;
  body.add(scarf);
  const scarfDrop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.54, 0.08), plaidMat);
  scarfDrop.position.set(-0.12, 1.0, 0.33);
  scarfDrop.rotation.z = 0.1;
  body.add(scarfDrop);

  // Fox head
  const head = new THREE.Group();
  head.position.set(0, 1.72, 0.04);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), orangeMat);
  skull.scale.set(1.16, 0.9, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Cream cheek tufts + pointed snout
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 10), creamMat);
    cheek.position.set(side * 0.38, -0.1, 0.16);
    cheek.rotation.z = -side * 1.25;
    head.add(cheek);
    // Tall dark-tipped fox ears
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 12), orangeMat);
    ear.position.set(side * 0.28, 0.44, -0.02);
    ear.rotation.z = -side * 0.2;
    ear.castShadow = true;
    head.add(ear);
    const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 10), darkPawMat);
    earTip.position.set(side * 0.31, 0.62, -0.02);
    earTip.rotation.z = -side * 0.2;
    head.add(earTip);
    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), creamMat);
    earInner.position.set(side * 0.27, 0.42, 0.06);
    earInner.rotation.z = -side * 0.2;
    head.add(earInner);
    // Eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    eye.position.set(side * 0.18, 0.06, 0.35);
    head.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), new THREE.MeshBasicMaterial({ color: 0x241108 }));
    pup.position.set(side * 0.18, 0.06, 0.42);
    head.add(pup);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hl.position.set(side * 0.18 + 0.03, 0.09, 0.47);
    head.add(hl);
  }

  const muzzle = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.42, 14), creamMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.08, 0.42);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.25 }));
  nose.position.set(0, -0.05, 0.62);
  head.add(nose);

  // Arms
  const makeFoxArm = (side: number) => {
    const p = new THREE.Group();
    p.position.set(side * 0.36, 1.12, 0.06);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 8, 10), orangeMat);
    arm.position.set(side * 0.06, -0.2, 0);
    arm.rotation.z = side * 0.2;
    p.add(arm);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), darkPawMat);
    paw.position.set(side * 0.1, -0.4, 0.02);
    p.add(paw);
    body.add(p);
    return p;
  };
  const leftArm = makeFoxArm(-1);
  const rightArm = makeFoxArm(1);

  // Fluffy white-tipped swaying fox tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.32);
  const tb = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.56, 10, 14), orangeMat);
  tb.position.set(0.28, 0.26, -0.28);
  tb.rotation.z = -0.75;
  tb.rotation.x = -0.4;
  tb.castShadow = true;
  tail.add(tb);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), creamMat);
  tip.scale.set(1.1, 1.35, 1.0);
  tip.position.set(0.56, 0.52, -0.42);
  tail.add(tip);
  body.add(tail);

  return { root, body, head, tail, leftArm, rightArm };
}

export function createWinterBear(): THREE.Group {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0x7c4b2b, roughness: 0.85 });
  const sweater = new THREE.MeshStandardMaterial({ map: createKnitTexture('#2E66A8', '#1A3E6E'), roughness: 0.9 });
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 14), sweater);
  torso.scale.set(1, 1.15, 0.92);
  torso.position.y = 0.72;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), fur);
  head.position.y = 1.42;
  g.add(head);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), fur);
    ear.position.set(s * 0.28, 1.72, 0);
    g.add(ear);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), fur);
    leg.position.set(s * 0.2, 0.22, 0);
    g.add(leg);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 6, 10), sweater);
    arm.position.set(s * 0.48, 0.88, 0);
    arm.rotation.z = s * 0.75;
    g.add(arm);
  }
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0xc2956e }));
  snout.position.set(0, 1.36, 0.3);
  g.add(snout);
  return g;
}

export interface ButterflyRig {
  root: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  flap: (t: number) => void;
}

export function createButterfly(): ButterflyRig {
  const root = new THREE.Group();
  const wingTex = createButterflyWingTexture();
  const wingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
    emissive: new THREE.Color(0xff9933),
    emissiveIntensity: 0.35,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.4,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.24, 6, 8), new THREE.MeshStandardMaterial({ color: 0x1a120c }));
  body.rotation.x = Math.PI / 2;
  root.add(body);

  const wGeo = new THREE.PlaneGeometry(0.42, 0.42);
  wGeo.translate(0.21, 0, 0);
  const rightWing = new THREE.Mesh(wGeo, wingMat);
  rightWing.rotation.x = -Math.PI / 2;
  root.add(rightWing);

  const lGeo = new THREE.PlaneGeometry(0.42, 0.42);
  lGeo.translate(0.21, 0, 0);
  const leftWing = new THREE.Mesh(lGeo, wingMat);
  leftWing.scale.x = -1;
  leftWing.rotation.x = -Math.PI / 2;
  root.add(leftWing);

  const flap = (t: number) => {
    const a = 0.25 + 0.75 * Math.sin(t * 11.5);
    rightWing.rotation.y = a;
    leftWing.rotation.y = -a;
  };
  return { root, leftWing, rightWing, flap };
}

export function createTeacupDaisy(): THREE.Group {
  const g = new THREE.Group();
  const cupMat = new THREE.MeshPhysicalMaterial({ color: 0x7cb8a8, roughness: 0.18, clearcoat: 0.85 });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.05, 20), cupMat);
  saucer.position.y = 0.025;
  g.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.28, 20), cupMat);
  cup.position.y = 0.18;
  g.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.024, 8, 16, Math.PI * 1.4), cupMat);
  handle.position.set(0.24, 0.19, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(handle);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.44, 8), new THREE.MeshStandardMaterial({ color: 0x3a8238 }));
  stem.position.y = 0.46;
  g.add(stem);
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffc629 }));
  center.position.y = 0.7;
  g.add(center);
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), petalMat);
    petal.scale.set(0.65, 1.55, 0.35);
    petal.position.set(Math.cos(a) * 0.13, 0.7 + Math.sin(a) * 0.13, 0.02);
    petal.rotation.z = a - Math.PI / 2;
    g.add(petal);
  }
  return g;
}
