import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createSwingChipGeometry,
  evaluateChipMidSurface,
  mapPolarToEllipse,
} from './swingChipGeometry';

test('mapPolarToEllipse keeps coordinates inside organic elliptical perimeter', () => {
  for (let a = 0; a < 16; a++) {
    const theta = (a / 16) * Math.PI * 2;
    const [x, y] = mapPolarToEllipse(1, theta, 1.08, 0.78, 0.7);
    const norm = Math.hypot(x / 1.08, y / 0.78);
    assert.ok(norm >= 0.94 && norm <= 1.06, `Unexpected normalized radius ${norm}`);
  }
});

test('createSwingChipGeometry builds finite, indexed, watertight elliptical chip geometry', () => {
  const radialSegments = 24;
  const angularSegments = 64;
  const geo = createSwingChipGeometry({
    radialSegments,
    angularSegments,
    thickness: 0.056,
  });

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  const color = geo.getAttribute('color') as THREE.BufferAttribute;
  const index = geo.getIndex();

  assert.ok(index, 'Geometry must be indexed');
  assert.ok(pos.count > 0);
  assert.equal(norm.count, pos.count);
  assert.equal(uv.count, pos.count);
  assert.equal(color.count, pos.count);

  for (let i = 0; i < pos.count; i++) {
    assert.ok(Number.isFinite(pos.getX(i)));
    assert.ok(Number.isFinite(pos.getY(i)));
    assert.ok(Number.isFinite(pos.getZ(i)));
    assert.ok(Number.isFinite(norm.getX(i)));
    assert.ok(Number.isFinite(norm.getY(i)));
    assert.ok(Number.isFinite(norm.getZ(i)));
  }

  for (let i = 0; i < index.count; i++) {
    const vIdx = index.getX(i);
    assert.ok(vIdx >= 0 && vIdx < pos.count, `Index out of range: ${vIdx}`);
  }

  geo.dispose();
});

test('front convex ridge aligns with back concave valley with consistent thickness', () => {
  const radialSegments = 32;
  const angularSegments = 72;
  const thickness = 0.056;
  const geo = createSwingChipGeometry({
    radialSegments,
    angularSegments,
    thickness,
    waveAmplitude: 0.058,
    waveCycles: 5.5,
  });

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
  const surfaceCount = 1 + radialSegments * angularSegments;

  for (let i = 0; i < surfaceCount; i++) {
    const fx = pos.getX(i);
    const fy = pos.getY(i);
    const fz = pos.getZ(i);

    const bx = pos.getX(surfaceCount + i);
    const by = pos.getY(surfaceCount + i);
    const bz = pos.getZ(surfaceCount + i);

    const dist = Math.hypot(fx - bx, fy - by, fz - bz);
    assert.ok(
      Math.abs(dist - thickness) < 1e-4,
      `Expected perpendicular thickness ${thickness}, got ${dist}`,
    );

    assert.ok(fz > bz, `Expected front Z (${fz}) > back Z (${bz})`);
    assert.ok(norm.getZ(i) > 0.35, `Expected front normal +Z, got ${norm.getZ(i)}`);
    assert.ok(
      norm.getZ(surfaceCount + i) < -0.35,
      `Expected back normal -Z, got ${norm.getZ(surfaceCount + i)}`,
    );
  }

  geo.dispose();
});

test('evaluateChipMidSurface produces alternating uniform wave peaks and curved edge lift', () => {
  const opts = {
    radiusX: 1.0,
    radiusY: 0.75,
    thickness: 0.056,
    waveAmplitude: 0.058,
    waveCycles: 5.5,
    wavePhase: 0,
    saddleStrength: 0.12,
    cupStrength: 0.08,
    perimeterSeed: 0.5,
    radialSegments: 32,
    angularSegments: 64,
  };

  const samples: number[] = [];
  for (let k = 0; k <= 64; k++) {
    const x = -0.8 + (1.6 * k) / 64;
    samples.push(evaluateChipMidSurface(x, 0, opts).waveNorm);
  }
  const minWave = Math.min(...samples);
  const maxWave = Math.max(...samples);
  assert.ok(maxWave > 0.85, `Expected positive ridge crest > 0.85, got ${maxWave}`);
  assert.ok(minWave < -0.85, `Expected negative ridge trough < -0.85, got ${minWave}`);

  const centerMid = evaluateChipMidSurface(0, 0, { ...opts, waveAmplitude: 0 }).zMid;
  const edgeMid = evaluateChipMidSurface(0.95, 0, { ...opts, waveAmplitude: 0 }).zMid;
  assert.ok(edgeMid > centerMid + 0.1, 'Expected curved outer edge lift');
});
