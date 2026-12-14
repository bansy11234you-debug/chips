import * as THREE from 'three';

export interface SwingChipMaterialResult {
  material: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
}

function createMulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates procedural matte golden potato + dark soy-sauce chicken seasoning textures
 * using HTML5 2D Canvas only (zero external image files).
 */
export function createSwingChipMaterial(
  maxAnisotropy: number,
  seed = 104729,
): SwingChipMaterialResult {
  const size = 1024;
  const rand = createMulberry32(seed);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (!aCtx || !rCtx || !bCtx) {
    const fallback = new THREE.MeshStandardMaterial({
      color: '#D89B3C',
      roughness: 0.9,
      metalness: 0.0,
      vertexColors: true,
    });
    return { material: fallback, textures: [] };
  }

  // 1. Warm golden-baked potato chip base gradient (darker toasted rim, rich golden heart)
  const baseGrad = aCtx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.52,
  );
  baseGrad.addColorStop(0, '#DF9F3D');
  baseGrad.addColorStop(0.55, '#CC8828');
  baseGrad.addColorStop(0.84, '#B06B1C');
  baseGrad.addColorStop(1, '#8A4A12');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  // Matte potato roughness base (~0.88) & neutral bump midpoint
  rCtx.fillStyle = 'rgb(225, 225, 225)';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  // 2. Subtle organic fried potato starch cells & crispy micro-blisters
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 8 + rand() * 34;
    const isLight = rand() > 0.48;

    const blotch = aCtx.createRadialGradient(x, y, 0, x, y, rad);
    if (isLight) {
      blotch.addColorStop(0, 'rgba(235, 182, 92, 0.22)');
      blotch.addColorStop(1, 'rgba(235, 182, 92, 0)');
    } else {
      blotch.addColorStop(0, 'rgba(138, 74, 20, 0.22)');
      blotch.addColorStop(1, 'rgba(138, 74, 20, 0)');
    }
    aCtx.fillStyle = blotch;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();

    // Subtle blister bump
    const bVal = isLight ? 156 : 110;
    const bGrad = bCtx.createRadialGradient(x, y, 0, x, y, rad * 0.7);
    bGrad.addColorStop(0, `rgba(${bVal}, ${bVal}, ${bVal}, 0.35)`);
    bGrad.addColorStop(1, `rgba(${bVal}, ${bVal}, ${bVal}, 0)`);
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  // 3. Soft savory soy-sauce glaze pockets (deeper caramel-brown clouds)
  for (let i = 0; i < 115; i++) {
    const cx = (0.08 + 0.84 * rand()) * size;
    const cy = (0.08 + 0.84 * rand()) * size;
    const rad = 22 + rand() * 58;
    const glaze = aCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    glaze.addColorStop(0, 'rgba(78, 34, 12, 0.30)');
    glaze.addColorStop(0.65, 'rgba(104, 48, 18, 0.14)');
    glaze.addColorStop(1, 'rgba(104, 48, 18, 0)');
    aCtx.fillStyle = glaze;
    aCtx.beginPath();
    aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    aCtx.fill();

    // Extra matte powdery roughness in seasoning pockets
    const rPocket = rCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    rPocket.addColorStop(0, 'rgba(246, 246, 246, 0.45)');
    rPocket.addColorStop(1, 'rgba(246, 246, 246, 0)');
    rCtx.fillStyle = rPocket;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // 4. Clustered dark soy-sauce chicken seasoning powder speckles & savory flecks
  const clusterCount = 165;
  for (let c = 0; c < clusterCount; c++) {
    const cx = (0.06 + 0.88 * rand()) * size;
    const cy = (0.06 + 0.88 * rand()) * size;
    const grainsInCluster = 18 + Math.floor(rand() * 28);

    for (let g = 0; g < grainsInCluster; g++) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 0.75) * (10 + rand() * 34);
      const gx = cx + Math.cos(angle) * dist;
      const gy = cy + Math.sin(angle) * dist;
      const gr = 1.1 + rand() * 3.1;

      const palettePick = rand();
      if (palettePick < 0.56) {
        // Dark roasted soy seasoning powder
        aCtx.fillStyle = `rgba(46, 20, 8, ${(0.64 + rand() * 0.32).toFixed(2)})`;
      } else if (palettePick < 0.84) {
        // Warm soy-chicken glaze granule
        aCtx.fillStyle = `rgba(82, 36, 12, ${(0.56 + rand() * 0.32).toFixed(2)})`;
      } else if (palettePick < 0.94) {
        // Roasted chili / savory paprika warm fleck
        aCtx.fillStyle = `rgba(132, 44, 16, ${(0.52 + rand() * 0.3).toFixed(2)})`;
      } else {
        // Herb / black pepper micro speck
        aCtx.fillStyle = `rgba(34, 24, 12, ${(0.68 + rand() * 0.28).toFixed(2)})`;
      }

      aCtx.beginPath();
      aCtx.ellipse(
        gx,
        gy,
        gr,
        gr * (0.65 + rand() * 0.6),
        rand() * Math.PI,
        0,
        Math.PI * 2,
      );
      aCtx.fill();

      // Matte powder roughness spot
      rCtx.fillStyle = 'rgba(248, 248, 248, 0.8)';
      rCtx.beginPath();
      rCtx.arc(gx, gy, gr * 1.15, 0, Math.PI * 2);
      rCtx.fill();

      // Raised seasoning grit bump
      const bumpTone = Math.floor(175 + rand() * 65);
      bCtx.fillStyle = `rgba(${bumpTone}, ${bumpTone}, ${bumpTone}, 0.75)`;
      bCtx.beginPath();
      bCtx.arc(gx, gy, gr * 1.05, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // 5. Fine uniform dusting of soy seasoning micro-dust across the whole chip
  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.65 + rand() * 1.35;
    const dark = rand() > 0.35;
    aCtx.fillStyle = dark
      ? `rgba(48, 22, 9, ${(0.28 + rand() * 0.36).toFixed(2)})`
      : `rgba(108, 52, 18, ${(0.22 + rand() * 0.3).toFixed(2)})`;
    aCtx.fillRect(x, y, r, r);

    if (i % 2 === 0) {
      bCtx.fillStyle = 'rgba(182, 182, 182, 0.45)';
      bCtx.fillRect(x, y, r, r);
    }
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  const material = new THREE.MeshStandardMaterial({
    map: albedoMap,
    roughnessMap,
    bumpMap,
    bumpScale: 0.012,
    roughness: 1.0, // Multiplied by ~0.87–0.97 roughnessMap for matte baked texture
    metalness: 0.0,
    envMapIntensity: 0.7,
    vertexColors: true,
  });

  return {
    material,
    textures: [albedoMap, roughnessMap, bumpMap],
  };
}
