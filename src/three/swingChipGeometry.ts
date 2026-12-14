import * as THREE from 'three';

export interface SwingChipGeometryOptions {
  radiusX?: number;
  radiusY?: number;
  thickness?: number;
  waveAmplitude?: number;
  waveCycles?: number;
  wavePhase?: number;
  saddleStrength?: number;
  cupStrength?: number;
  perimeterSeed?: number;
  radialSegments?: number;
  angularSegments?: number;
}

export interface ChipSurfaceSample {
  x: number;
  y: number;
  zMid: number;
  waveNorm: number;
  radialNorm: number;
  normal: [number, number, number];
}

const DEFAULT_OPTIONS: Required<SwingChipGeometryOptions> = {
  radiusX: 1.08,
  radiusY: 0.78,
  thickness: 0.056,
  waveAmplitude: 0.058,
  waveCycles: 5.5,
  wavePhase: 0.25,
  saddleStrength: 0.13,
  cupStrength: 0.085,
  perimeterSeed: 0.7,
  radialSegments: 44,
  angularSegments: 128,
};

/**
 * Maps normalized polar coordinates (rNorm in [0, 1], theta in [0, 2*PI))
 * smoothly onto the elliptical chip perimeter.
 */
export function mapPolarToEllipse(
  rNorm: number,
  theta: number,
  radiusX: number,
  radiusY: number,
  perimeterSeed: number,
): [number, number] {
  const edgeWobble =
    1 +
    (0.022 * Math.cos(3 * theta + perimeterSeed) +
      0.014 * Math.sin(5 * theta - perimeterSeed * 1.3)) *
      Math.min(1, rNorm);

  const x = rNorm * Math.cos(theta) * radiusX * edgeWobble;
  const y = rNorm * Math.sin(theta) * radiusY * edgeWobble;
  return [x, y];
}

/**
 * Evaluates the mid-surface height zMid(x, y) and wave term of the chip at planar (x, y).
 * Because front and back faces offset symmetrically along +-thickness/2 * normal from zMid,
 * every convex ridge on the front face continues cleanly as a concave valley on the back.
 */
export function evaluateChipMidSurface(
  x: number,
  y: number,
  opts: Required<SwingChipGeometryOptions>,
): { zMid: number; waveNorm: number; radialNorm: number } {
  const nx = x / opts.radiusX;
  const ny = y / opts.radiusY;
  const rSq = nx * nx + ny * ny;
  const radialNorm = Math.sqrt(rSq);

  // Uniform-interval deep corrugated wave ridges (with subtle harmonic to crisp ridge crests)
  const k = (Math.PI * 2 * opts.waveCycles) / (opts.radiusX * 2);
  const phase = k * x + opts.wavePhase;
  const rawWave = Math.sin(phase) + 0.08 * Math.sin(3 * phase);
  const waveNorm = rawWave / 1.08;

  // Gently curved outer edges (saddle warp + subtle edge curl)
  const saddle = opts.saddleStrength * (nx * nx - 0.58 * ny * ny);
  const cup = opts.cupStrength * Math.pow(Math.min(rSq, 1.2), 1.45);
  const zMid = opts.waveAmplitude * waveNorm + saddle + cup;

  return { zMid, waveNorm, radialNorm };
}

export function sampleChipSurfacePolar(
  rNorm: number,
  theta: number,
  options: SwingChipGeometryOptions = {},
): ChipSurfaceSample {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const [x, y] = mapPolarToEllipse(
    rNorm,
    theta,
    opts.radiusX,
    opts.radiusY,
    opts.perimeterSeed,
  );

  const { zMid, waveNorm, radialNorm } = evaluateChipMidSurface(x, y, opts);

  const eps = 1e-4;
  const dzdx =
    (evaluateChipMidSurface(x + eps, y, opts).zMid -
      evaluateChipMidSurface(x - eps, y, opts).zMid) /
    (2 * eps);
  const dzdy =
    (evaluateChipMidSurface(x, y + eps, opts).zMid -
      evaluateChipMidSurface(x, y - eps, opts).zMid) /
    (2 * eps);

  const invLen = 1 / Math.hypot(dzdx, dzdy, 1);
  const normal: [number, number, number] = [
    -dzdx * invLen,
    -dzdy * invLen,
    invLen,
  ];

  return { x, y, zMid, waveNorm, radialNorm, normal };
}

/**
 * Builds a closed, watertight BufferGeometry for an Orion Swing Chip potato chip:
 * - Thin elliptical plate with uniform deep wavy ridges and gently curved edges
 * - Front convex ridge aligns cleanly with back concave valley
 * - Rounded perimeter rim bridging front & back surfaces
 */
export function createSwingChipGeometry(
  options: SwingChipGeometryOptions = {},
): THREE.BufferGeometry {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const { radialSegments, angularSegments, thickness } = opts;
  const halfT = thickness * 0.5;

  // Center vertex + radialSegments concentric rings of angularSegments vertices each
  const surfaceCount = 1 + radialSegments * angularSegments;

  const frontPositions = new Float32Array(surfaceCount * 3);
  const backPositions = new Float32Array(surfaceCount * 3);
  const frontUvs = new Float32Array(surfaceCount * 2);
  const backUvs = new Float32Array(surfaceCount * 2);
  const frontColors = new Float32Array(surfaceCount * 3);
  const backColors = new Float32Array(surfaceCount * 3);

  const samples: ChipSurfaceSample[] = new Array(surfaceCount);

  const writeSurfaceVertex = (idx: number, sample: ChipSurfaceSample) => {
    samples[idx] = sample;
    const [nx, ny, nz] = sample.normal;
    const p3 = idx * 3;

    frontPositions[p3] = sample.x + nx * halfT;
    frontPositions[p3 + 1] = sample.y + ny * halfT;
    frontPositions[p3 + 2] = sample.zMid + nz * halfT;

    backPositions[p3] = sample.x - nx * halfT;
    backPositions[p3 + 1] = sample.y - ny * halfT;
    backPositions[p3 + 2] = sample.zMid - nz * halfT;

    const texU = 0.5 + 0.48 * (sample.x / opts.radiusX);
    const texV = 0.5 + 0.48 * (sample.y / opts.radiusY);
    const p2 = idx * 2;
    frontUvs[p2] = texU;
    frontUvs[p2 + 1] = texV;
    backUvs[p2] = 1 - texU * 0.94 - 0.03;
    backUvs[p2 + 1] = texV * 0.94 + 0.03;

    const edgeToast = Math.max(0, sample.radialNorm - 0.68) / 0.35;
    const frontCrest = Math.max(-1, Math.min(1, sample.waveNorm));
    const backCrest = -frontCrest;

    frontColors[p3] = Math.min(1, 0.96 + 0.06 * frontCrest - 0.07 * edgeToast);
    frontColors[p3 + 1] = Math.min(1, 0.92 + 0.07 * frontCrest - 0.14 * edgeToast);
    frontColors[p3 + 2] = Math.min(1, 0.84 + 0.09 * frontCrest - 0.2 * edgeToast);

    backColors[p3] = Math.min(1, 0.95 + 0.06 * backCrest - 0.07 * edgeToast);
    backColors[p3 + 1] = Math.min(1, 0.91 + 0.07 * backCrest - 0.14 * edgeToast);
    backColors[p3 + 2] = Math.min(1, 0.83 + 0.09 * backCrest - 0.2 * edgeToast);
  };

  // Vertex 0: center
  writeSurfaceVertex(0, sampleChipSurfacePolar(0, 0, opts));

  // Concentric rings
  for (let r = 1; r <= radialSegments; r++) {
    const rNorm = r / radialSegments;
    for (let a = 0; a < angularSegments; a++) {
      const theta = (a / angularSegments) * Math.PI * 2;
      const idx = 1 + (r - 1) * angularSegments + a;
      writeSurfaceVertex(idx, sampleChipSurfacePolar(rNorm, theta, opts));
    }
  }

  // Outer perimeter ring sits at r = radialSegments
  const outerRingStart = 1 + (radialSegments - 1) * angularSegments;
  const rimVertCount = angularSegments * 3;
  const rimPositions = new Float32Array(rimVertCount * 3);
  const rimUvs = new Float32Array(rimVertCount * 2);
  const rimColors = new Float32Array(rimVertCount * 3);

  for (let a = 0; a < angularSegments; a++) {
    const gIdx = outerRingStart + a;
    const sample = samples[gIdx];
    const g3 = gIdx * 3;
    const g2 = gIdx * 2;

    const fx = frontPositions[g3];
    const fy = frontPositions[g3 + 1];
    const fz = frontPositions[g3 + 2];

    const bx = backPositions[g3];
    const by = backPositions[g3 + 1];
    const bz = backPositions[g3 + 2];

    const radLen = Math.hypot(sample.x, sample.y) || 1;
    const outX = sample.x / radLen;
    const outY = sample.y / radLen;
    const bevelOut = halfT * 0.42;

    const mx = sample.x + outX * bevelOut;
    const my = sample.y + outY * bevelOut;
    const mz = sample.zMid;

    const base3 = a * 9;
    rimPositions[base3] = fx;
    rimPositions[base3 + 1] = fy;
    rimPositions[base3 + 2] = fz;
    rimPositions[base3 + 3] = mx;
    rimPositions[base3 + 4] = my;
    rimPositions[base3 + 5] = mz;
    rimPositions[base3 + 6] = bx;
    rimPositions[base3 + 7] = by;
    rimPositions[base3 + 8] = bz;

    const base2 = a * 6;
    const u0 = 0.5 + 0.34 * ((frontUvs[g2] - 0.5) * 2);
    const v0 = 0.5 + 0.34 * ((frontUvs[g2 + 1] - 0.5) * 2);
    rimUvs[base2] = u0;
    rimUvs[base2 + 1] = v0;
    rimUvs[base2 + 2] = u0;
    rimUvs[base2 + 3] = v0;
    rimUvs[base2 + 4] = u0;
    rimUvs[base2 + 5] = v0;

    for (let ring = 0; ring < 3; ring++) {
      const cIdx = base3 + ring * 3;
      rimColors[cIdx] = ring === 1 ? 0.94 : 0.92;
      rimColors[cIdx + 1] = ring === 1 ? 0.84 : 0.82;
      rimColors[cIdx + 2] = ring === 1 ? 0.68 : 0.66;
    }
  }

  const totalVertices = surfaceCount * 2 + rimVertCount;
  const positions = new Float32Array(totalVertices * 3);
  const uvs = new Float32Array(totalVertices * 2);
  const colors = new Float32Array(totalVertices * 3);

  positions.set(frontPositions, 0);
  positions.set(backPositions, surfaceCount * 3);
  positions.set(rimPositions, surfaceCount * 6);

  uvs.set(frontUvs, 0);
  uvs.set(backUvs, surfaceCount * 2);
  uvs.set(rimUvs, surfaceCount * 4);

  colors.set(frontColors, 0);
  colors.set(backColors, surfaceCount * 3);
  colors.set(rimColors, surfaceCount * 6);

  // Per face: center fan (angularSegments tris) + (radialSegments - 1) * angularSegments quads (2 tris each)
  const faceTriCount =
    angularSegments + (radialSegments - 1) * angularSegments * 2;
  const rimTriCount = angularSegments * 4;
  const indices = new Uint32Array((faceTriCount * 2 + rimTriCount) * 3);
  let ptr = 0;

  // Front center fan (+Z CCW)
  for (let a = 0; a < angularSegments; a++) {
    const nextA = (a + 1) % angularSegments;
    indices[ptr++] = 0;
    indices[ptr++] = 1 + a;
    indices[ptr++] = 1 + nextA;
  }

  // Front concentric quads (+Z CCW)
  for (let r = 1; r < radialSegments; r++) {
    const innerStart = 1 + (r - 1) * angularSegments;
    const outerStart = 1 + r * angularSegments;
    for (let a = 0; a < angularSegments; a++) {
      const nextA = (a + 1) % angularSegments;
      const i0 = innerStart + a;
      const i1 = innerStart + nextA;
      const o0 = outerStart + a;
      const o1 = outerStart + nextA;

      indices[ptr++] = i0;
      indices[ptr++] = o0;
      indices[ptr++] = o1;

      indices[ptr++] = i0;
      indices[ptr++] = o1;
      indices[ptr++] = i1;
    }
  }

  // Back center fan (-Z CCW when viewed from -Z)
  const backOffset = surfaceCount;
  for (let a = 0; a < angularSegments; a++) {
    const nextA = (a + 1) % angularSegments;
    indices[ptr++] = backOffset;
    indices[ptr++] = backOffset + 1 + nextA;
    indices[ptr++] = backOffset + 1 + a;
  }

  // Back concentric quads (-Z CCW)
  for (let r = 1; r < radialSegments; r++) {
    const innerStart = backOffset + 1 + (r - 1) * angularSegments;
    const outerStart = backOffset + 1 + r * angularSegments;
    for (let a = 0; a < angularSegments; a++) {
      const nextA = (a + 1) % angularSegments;
      const i0 = innerStart + a;
      const i1 = innerStart + nextA;
      const o0 = outerStart + a;
      const o1 = outerStart + nextA;

      indices[ptr++] = i0;
      indices[ptr++] = o1;
      indices[ptr++] = o0;

      indices[ptr++] = i0;
      indices[ptr++] = i1;
      indices[ptr++] = o1;
    }
  }

  // Perimeter rim quads (2 bands around CCW loop)
  const rimOffset = surfaceCount * 2;
  for (let a = 0; a < angularSegments; a++) {
    const nextA = (a + 1) % angularSegments;
    const f0 = rimOffset + a * 3;
    const m0 = f0 + 1;
    const b0 = f0 + 2;

    const f1 = rimOffset + nextA * 3;
    const m1 = f1 + 1;
    const b1 = f1 + 2;

    indices[ptr++] = f0;
    indices[ptr++] = m0;
    indices[ptr++] = m1;
    indices[ptr++] = f0;
    indices[ptr++] = m1;
    indices[ptr++] = f1;

    indices[ptr++] = m0;
    indices[ptr++] = b0;
    indices[ptr++] = b1;
    indices[ptr++] = m0;
    indices[ptr++] = b1;
    indices[ptr++] = m1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  const faceIndexCount = faceTriCount * 2 * 3;
  const rimIndexCount = rimTriCount * 3;
  geometry.clearGroups();
  geometry.addGroup(0, faceIndexCount, 0);
  geometry.addGroup(faceIndexCount, rimIndexCount, 1);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}
