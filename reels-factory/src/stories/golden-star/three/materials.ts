import * as THREE from 'three';

export function createGlowTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 2, 128, 128, 126);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, midColor);
  g.addColorStop(0.65, 'rgba(255, 200, 90, 0.14)');
  g.addColorStop(1, 'rgba(255, 190, 70, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createSnowflakeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(240,248,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createKnitTexture(baseHex: string, darkHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = darkHex;
  ctx.lineWidth = 3;
  for (let x = 0; x < 128; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 6, y + 5);
      ctx.lineTo(x + 10, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlaidTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#E8D6BC';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(130, 82, 48, 0.55)';
  ctx.fillRect(0, 18, 128, 22);
  ctx.fillRect(0, 80, 128, 22);
  ctx.fillRect(18, 0, 22, 128);
  ctx.fillRect(80, 0, 22, 128);
  ctx.fillStyle = 'rgba(72, 42, 24, 0.55)';
  ctx.fillRect(0, 56, 128, 8);
  ctx.fillRect(56, 0, 8, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture(baseHex = '#8B5E3C', grainHex = '#613E25'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 42; i++) {
    ctx.lineWidth = 1 + (i % 3);
    ctx.globalAlpha = 0.2 + (i % 4) * 0.08;
    ctx.beginPath();
    const y = (i / 42) * 256;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVillageMapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  // Parchment snowy map
  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, '#D7E6F4');
  bg.addColorStop(1, '#F2E7D3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 384);

  // Winding blue river
  ctx.strokeStyle = '#5CA4D6';
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(80, 360);
  ctx.bezierCurveTo(180, 290, 310, 270, 240, 190);
  ctx.bezierCurveTo(170, 120, 280, 90, 340, 60);
  ctx.stroke();

  // Dotted golden trail
  ctx.strokeStyle = '#D98E2B';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(110, 340);
  ctx.bezierCurveTo(220, 290, 340, 230, 275, 110);
  ctx.stroke();
  ctx.setLineDash([]);

  // Little green pine trees on map
  const drawTree = (tx: number, ty: number, s: number) => {
    ctx.fillStyle = '#2E6B47';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 28 * s);
    ctx.lineTo(tx - 16 * s, ty);
    ctx.lineTo(tx + 16 * s, ty);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 28 * s);
    ctx.lineTo(tx - 7 * s, ty - 16 * s);
    ctx.lineTo(tx + 7 * s, ty - 16 * s);
    ctx.closePath();
    ctx.fill();
  };
  drawTree(95, 170, 1.1);
  drawTree(135, 195, 0.9);
  drawTree(380, 220, 1.2);
  drawTree(420, 250, 0.95);
  drawTree(360, 140, 1.0);
  drawTree(170, 110, 0.85);

  // Glowing star at summit
  const sg = ctx.createRadialGradient(275, 95, 4, 275, 95, 65);
  sg.addColorStop(0, 'rgba(255, 240, 150, 1)');
  sg.addColorStop(0.5, 'rgba(255, 200, 60, 0.5)');
  sg.addColorStop(1, 'rgba(255, 200, 60, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(275, 95, 65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFD24C';
  ctx.strokeStyle = '#B87B14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 28 : 12;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = 275 + Math.cos(a) * r;
    const y = 95 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createButterflyWingTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  // Monarch wing shape
  ctx.fillStyle = '#1A120B';
  ctx.beginPath();
  ctx.moveTo(6, 68);
  ctx.bezierCurveTo(28, 10, 118, 6, 122, 54);
  ctx.bezierCurveTo(124, 92, 68, 118, 8, 86);
  ctx.closePath();
  ctx.fill();
  // Warm orange inner patches
  const g = ctx.createLinearGradient(12, 20, 110, 95);
  g.addColorStop(0, '#FFB833');
  g.addColorStop(1, '#FF6A1A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(14, 66);
  ctx.bezierCurveTo(36, 22, 102, 22, 106, 54);
  ctx.bezierCurveTo(108, 82, 62, 100, 16, 78);
  ctx.closePath();
  ctx.fill();
  // Black veins
  ctx.strokeStyle = '#1A120B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, 68);
  ctx.lineTo(95, 42);
  ctx.moveTo(14, 70);
  ctx.lineTo(98, 66);
  ctx.moveTo(14, 72);
  ctx.lineTo(75, 88);
  ctx.stroke();
  // White edge dots
  ctx.fillStyle = '#FFFDF5';
  for (const [dx, dy] of [
    [114, 40],
    [116, 54],
    [110, 68],
    [98, 82],
    [82, 94],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
