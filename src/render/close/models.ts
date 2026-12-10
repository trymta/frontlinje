// Placeholder models for levels 4 and 5 (docs/kamp.md, section 15, step 7): low-poly soldiers,
// vehicles, trees and houses built in code, in metres with z up. Phase 3d and the model builder
// (section 19) replace them with real models; the names and the split into hull and turret stay.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { VehicleClass } from './kit';
import type { Pose } from './choreography';

/** A box from its size and centre, with one vertex colour. */
function box(w: number, d: number, h: number, x: number, y: number, z: number, color: number, rx = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, d, h);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  return paint(g, color);
}

function cyl(r: number, len: number, x: number, y: number, z: number, color: number, along: 'x' | 'y' | 'z' = 'y', seg = 6): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  // CylinderGeometry runs along y.
  if (along === 'z') g.rotateX(Math.PI / 2);
  if (along === 'x') g.rotateZ(Math.PI / 2);
  g.translate(x, y, z);
  return paint(g, color);
}

function ball(r: number, x: number, y: number, z: number, color: number, detail = 0): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, detail);
  g.translate(x, y, z);
  return paint(g, color);
}

function paint(g: THREE.BufferGeometry, color: number): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(color);
  const n = ng.getAttribute('position').count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  ng.setAttribute('color', new THREE.BufferAttribute(a, 3));
  ng.deleteAttribute('uv');
  return ng;
}

function merge(parts: THREE.BufferGeometry[], keepNormals = false): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false)!;
  if (!keepNormals) g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

// Part colours are multiplied by the instance colour (the side's uniform or paint).
const CLOTH = 0xffffff;
const GEAR = 0xb8b8a8;
const HELMET = 0x9a9a88;
const SKIN = 0xd7b49a;
const DARK = 0x2a2a28;

/** A soldier in one of the four poses, facing +y, 1.8 m tall when standing. */
export function soldierGeometry(pose: Pose): THREE.BufferGeometry {
  switch (pose) {
    case 'stand':
      return merge([
        box(0.14, 0.16, 0.85, -0.1, 0, 0.43, CLOTH),
        box(0.14, 0.16, 0.85, 0.1, 0, 0.43, CLOTH),
        box(0.42, 0.26, 0.6, 0, 0, 1.15, CLOTH),
        box(0.44, 0.3, 0.42, 0, 0.01, 1.2, GEAR),
        box(0.3, 0.22, 0.35, 0, -0.24, 1.15, GEAR),
        ball(0.11, 0, 0.02, 1.58, SKIN),
        ball(0.135, 0, 0, 1.64, HELMET),
        box(0.06, 0.8, 0.07, 0.16, 0.35, 1.2, DARK),
      ]);
    case 'kneel':
      return merge([
        box(0.14, 0.45, 0.14, -0.1, 0.18, 0.5, CLOTH),
        box(0.14, 0.14, 0.45, -0.1, 0.38, 0.22, CLOTH),
        box(0.14, 0.5, 0.14, 0.1, -0.2, 0.08, CLOTH),
        box(0.4, 0.26, 0.55, 0, 0, 0.85, CLOTH),
        box(0.42, 0.3, 0.38, 0, 0.01, 0.9, GEAR),
        ball(0.11, 0, 0.06, 1.25, SKIN),
        ball(0.135, 0, 0.04, 1.31, HELMET),
        box(0.06, 0.8, 0.07, 0.14, 0.4, 1.0, DARK),
      ]);
    case 'prone':
      return merge([
        box(0.36, 1.6, 0.22, 0, -0.35, 0.13, CLOTH),
        box(0.38, 0.5, 0.18, 0, 0.1, 0.3, GEAR),
        ball(0.11, 0, 0.55, 0.22, SKIN),
        ball(0.135, 0, 0.55, 0.27, HELMET),
        box(0.06, 0.8, 0.07, 0.12, 0.95, 0.15, DARK),
      ]);
    case 'down':
      return merge([box(0.5, 1.7, 0.2, 0, -0.3, 0.1, CLOTH), box(0.4, 0.45, 0.16, 0.05, 0, 0.25, GEAR), ball(0.12, 0.05, 0.62, 0.12, SKIN), ball(0.14, 0.2, 0.7, 0.1, HELMET)]);
  }
}

/** Ring under a figure in its side's colour, shown with Alt held (docs/kamp.md, section 16). */
export function ringGeometry(): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(0.7, 0.95, 16);
  return g;
}

export interface VehicleModel {
  hull: THREE.BufferGeometry;
  /** Turret with gun, turning around its origin; null for vehicles without one. */
  turret: THREE.BufferGeometry | null;
  /** Turret pivot above the hull origin. */
  turretZ: number;
  turretY: number;
  length: number;
}

const PAINT = 0xffffff;
const TRACK = 0x3a3a34;
const GLASS = 0x334048;

function tracked(len: number, w: number, h: number): THREE.BufferGeometry[] {
  return [box(w, len, h, 0, 0, 0.45 + h / 2, PAINT), box(0.55, len * 1.02, 0.85, -w / 2 + 0.1, 0, 0.43, TRACK), box(0.55, len * 1.02, 0.85, w / 2 - 0.1, 0, 0.43, TRACK), box(w * 0.9, 0.5, h * 0.6, 0, len / 2 - 0.2, 0.45 + h * 0.7, PAINT, -0.5)];
}

function wheeled(len: number, w: number, h: number, axles: number): THREE.BufferGeometry[] {
  const parts = [box(w, len, h, 0, 0, 0.75 + h / 2, PAINT)];
  for (let i = 0; i < axles; i++) {
    const y = -len / 2 + 0.9 + (i * (len - 1.8)) / Math.max(1, axles - 1);
    parts.push(cyl(0.55, 0.4, -w / 2, y, 0.55, TRACK, 'x', 8), cyl(0.55, 0.4, w / 2, y, 0.55, TRACK, 'x', 8));
  }
  return parts;
}

/** Vehicle models by class, facing +y. Sizes are close to the real ones. */
export function vehicleModel(cls: VehicleClass): VehicleModel {
  switch (cls) {
    case 'mbt':
      return {
        hull: merge(tracked(6.9, 3.5, 1.0)),
        turret: merge([box(2.2, 2.6, 0.75, 0, -0.2, 0.37, PAINT), cyl(0.09, 5.4, 0, 3.6, 0.45, PAINT, 'y'), box(0.5, 0.4, 0.25, 0.5, -0.4, 0.85, GEAR)]),
        turretZ: 1.45,
        turretY: -0.4,
        length: 6.9,
      };
    case 'ifv':
      return {
        hull: merge(tracked(6.7, 3.15, 1.2)),
        turret: merge([box(1.4, 1.6, 0.6, 0, 0, 0.3, PAINT), cyl(0.05, 2.4, 0.15, 1.9, 0.35, PAINT, 'y')]),
        turretZ: 1.65,
        turretY: 0.4,
        length: 6.7,
      };
    case 'apc':
      return { hull: merge([...wheeled(7.6, 2.9, 1.5, 4), box(0.9, 0.9, 0.45, 0, 1.2, 2.45, PAINT)]), turret: null, turretZ: 0, turretY: 0, length: 7.6 };
    case 'spg':
      return {
        hull: merge(tracked(7.2, 3.3, 1.0)),
        turret: merge([box(2.9, 3.4, 1.4, 0, -0.6, 0.7, PAINT), cyl(0.1, 6.5, 0, 4.0, 0.95, PAINT, 'y')]),
        turretZ: 1.45,
        turretY: -0.8,
        length: 7.2,
      };
    case 'mlrs':
      return { hull: merge([...wheeled(9.5, 2.5, 1.0, 3), box(2.4, 2.2, 1.9, 0, 3.3, 2.0, PAINT), box(2.0, 0.2, 0.6, 0, 4.4, 2.3, GLASS), box(2.3, 5.0, 1.2, 0, -1.6, 2.4, GEAR, 0.18)]), turret: null, turretZ: 0, turretY: 0, length: 9.5 };
    case 'truck':
      return { hull: merge([...wheeled(8.0, 2.5, 0.9, 3), box(2.4, 2.0, 1.8, 0, 2.8, 2.0, PAINT), box(2.0, 0.2, 0.6, 0, 3.8, 2.4, GLASS), box(2.5, 5.2, 1.7, 0, -1.2, 2.4, GEAR)]), turret: null, turretZ: 0, turretY: 0, length: 8.0 };
    case 'light':
      return { hull: merge([...wheeled(4.9, 1.9, 0.6, 2), box(1.8, 2.2, 0.8, 0, 0.6, 1.6, PAINT), box(1.7, 0.2, 0.5, 0, 1.75, 1.7, GLASS)]), turret: null, turretZ: 0, turretY: 0, length: 4.9 };
    case 'engineer':
      return { hull: merge([...tracked(7.5, 3.4, 1.3), box(3.8, 0.4, 1.1, 0, 4.0, 0.6, TRACK), box(0.4, 3.5, 0.4, 0, 0.5, 2.6, GEAR, 0.4)]), turret: null, turretZ: 0, turretY: 0, length: 7.5 };
  }
}

/** Tree models: 0 poplar (tall and narrow), 1 acacia or oak (broad), 2 broken trunk. */
export function treeGeometry(kind: 0 | 1 | 2): THREE.BufferGeometry {
  const trunk = 0x5a4a38;
  if (kind === 0) {
    // Poplar: a tall column of lumps, as along the roads of the south.
    const lumps: Lump[] = [
      [1.5, 0, 0, 5.2, 1.2],
      [1.7, 0.2, -0.1, 7.6, 1.5],
      [1.6, -0.15, 0.15, 10, 1.5],
      [1.2, 0.1, 0, 12.3, 1.4],
      [0.8, 0, 0.05, 14, 1.3],
    ];
    return merge([cyl(0.18, 4.5, 0, 0, 2.25, trunk, 'z', 5), crown(lumps, 1)], true);
  }
  if (kind === 1) {
    // Broad tree (oak, walnut, acacia): a wide crown of overlapping lumps.
    const lumps: Lump[] = [
      [2.6, 0, 0, 7.6, 1],
      [2.1, 1.9, 0.7, 6.6, 1],
      [2.0, -1.7, -0.9, 6.9, 1],
      [1.9, 0.5, -1.9, 6.4, 1],
      [1.8, -0.7, 1.8, 7.0, 1],
      [1.7, 0.3, 0.2, 9.3, 1],
    ];
    return merge([cyl(0.25, 5.5, 0, 0, 2.75, trunk, 'z', 5), crown(lumps, 2)], true);
  }
  return merge([cyl(0.22, 3.2, 0, 0, 1.6, 0x3c342a, 'z', 5), box(0.15, 2.4, 0.15, 0.4, 0.8, 2.6, 0x3c342a, 0.9)]);
}

/** A low shrub or bush for hedges and the edges of the belts. */
export function bushGeometry(): THREE.BufferGeometry {
  return crown(
    [
      [1.0, 0, 0, 0.8, 1],
      [0.8, 0.8, 0.3, 0.6, 1],
      [0.75, -0.6, -0.4, 0.65, 1],
    ],
    3,
  );
}

/** A crown lump: radius, x, y, z, vertical stretch. */
type Lump = [number, number, number, number, number];

/**
 * A crown of foliage from lumps: each lump a low icosahedron with its corners pushed in and out a
 * little, normals pointing away from the crown's centre so light falls on it softly like on a
 * real crown instead of on facets, and darker colour low and inside (where leaves shade leaves).
 */
function crown(lumps: Lump[], seed: number): THREE.BufferGeometry {
  const parts = lumps.map(([r, x, y, z, sz]) => {
    const g = new THREE.IcosahedronGeometry(r, 0);
    g.scale(1, 1, sz);
    g.translate(x, y, z);
    return g.toNonIndexed();
  });
  const g = mergeGeometries(parts, false)!;
  g.deleteAttribute('uv');
  const pos = g.getAttribute('position');
  let zmin = Infinity;
  let zmax = -Infinity;
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (let i = 0; i < pos.count; i++) {
    zmin = Math.min(zmin, pos.getZ(i));
    zmax = Math.max(zmax, pos.getZ(i));
    cx += pos.getX(i);
    cy += pos.getY(i);
    cz += pos.getZ(i);
  }
  cx /= pos.count;
  cy /= pos.count;
  cz /= pos.count;
  // Push each corner in or out (same corner position, same push, so the lump stays closed).
  const jitter = (x: number, y: number, z: number) => {
    let h = Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(y * 100), 19349663) ^ Math.imul(Math.round(z * 100), 83492791) ^ seed;
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 0.86 + 0.28 * jitter(x, y, z);
    pos.setXYZ(i, cx + (x - cx) * k, cy + (y - cy) * k, cz + (z - cz) * k);
  }
  const nrm = new Float32Array(pos.count * 3);
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - cx;
    const dy = pos.getY(i) - cy;
    const dz = (pos.getZ(i) - cz) * 0.8 + 0.6;
    const len = Math.hypot(dx, dy, dz) || 1;
    nrm.set([dx / len, dy / len, dz / len], i * 3);
    const t = (pos.getZ(i) - zmin) / Math.max(0.01, zmax - zmin);
    const out = Math.min(1, Math.hypot(dx, dy) / 2.5);
    const shade = 0.5 + 0.42 * t + 0.16 * out + 0.12 * (jitter(pos.getX(i), pos.getY(i), 1) - 0.5);
    col.set([shade, shade * 1.02, shade * 0.95], i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** A round straw bale lying on its side, 1.5 m across and 1.2 m wide, along x. */
export function baleGeometry(): THREE.BufferGeometry {
  const body = new THREE.CylinderGeometry(0.75, 0.75, 1.2, 12);
  body.rotateZ(Math.PI / 2);
  return merge([paint(body, 0xc8a860)]);
}

/** A haystack: a rounded heap of hay about 3 m high, darker at the foot. */
export function haystackGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1.8, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.62);
  g.rotateX(Math.PI / 2);
  g.scale(1, 1, 1.5);
  const base = new THREE.CylinderGeometry(1.75, 1.85, 0.8, 10);
  base.rotateX(Math.PI / 2);
  base.translate(0, 0, 0.4);
  return merge([paint(g, 0xa89058), paint(base, 0x8a7448)]);
}

/** A wooden power pole, 8.5 m, with a cross arm for three wires (arm along y). */
export function poleGeometry(): THREE.BufferGeometry {
  return merge([cyl(0.13, 8.6, 0, 0, 4.3, 0x5a4a3a, 'z', 6), box(0.12, 1.8, 0.12, 0, 0, 8.1, 0x4a3e32, 0)]);
}

/** One blade tuft for grass (a crossed pair of thin quads), 0.5 m high. */
export function grassGeometry(): THREE.BufferGeometry {
  const a = new THREE.PlaneGeometry(0.5, 0.5);
  a.rotateX(Math.PI / 2);
  a.translate(0, 0, 0.25);
  const b = a.clone();
  b.rotateZ(Math.PI / 2);
  const g = mergeGeometries([paint(a, 0xffffff), paint(b, 0xffffff)], false)!;
  g.computeVertexNormals();
  return g;
}

/** Billboard quad facing +z for smoke, fire and flashes (turned to the camera per frame). */
export function quadGeometry(): THREE.BufferGeometry {
  return new THREE.PlaneGeometry(1, 1);
}

/** Soft round texture for smoke and fire. */
export function softTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
