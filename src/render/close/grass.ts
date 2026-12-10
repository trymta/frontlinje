// Grass, weeds and wild flowers near the camera on levels 4 and 5 (docs/kamp.md, section 16):
// instanced tufts in chunks of 64 m around the point the camera looks at, swaying in the wind,
// thinned out towards the edge so the patch melts into the ground texture. Only where the ground
// is grass, gardens, field edges and forest floor; crop fields get stubble or stalks of their own
// colour. The number per chunk comes from the graphics level (grassPerChunk; none on Lav).

import * as THREE from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, cos, positionLocal, sin, time, vec3 } from 'three/tsl';
import { GROUND, hash01, valueNoise, type Ground } from './terrain';

const CHUNK = 64;
/** Radius of the grass patch around the target, in metres; the last 30 % thins out. */
const RADIUS = 260;

export interface GrassEnv {
  height: (x: number, y: number) => number;
  ground: (x: number, y: number) => Ground;
}

type Season = 'summer' | 'autumn' | 'winter' | 'mud';

/** Tuft colours per season: grass, dry grass, flowers (yellow, white, violet), crop stalks. */
const COLORS: Record<Season, { grass: string[]; flowers: string[]; crop: string[] }> = {
  summer: { grass: ['#7a9a40', '#8aa848', '#6a8a36', '#98a850', '#a8a858'], flowers: ['#e8c838', '#f0eee0', '#9a6ac0', '#d8503a'], crop: ['#c8b060', '#b8a050'] },
  autumn: { grass: ['#8a7a42', '#9a8a4a', '#7a6a3a', '#a0904e'], flowers: ['#c8a040'], crop: ['#9a8050', '#8a7048'] },
  winter: { grass: ['#8a8070', '#9a9080'], flowers: [], crop: ['#9a9080'] },
  mud: { grass: ['#5a6a34', '#6a7a3c', '#4f5a2e'], flowers: ['#e8d040'], crop: ['#6a5a40'] },
};

/** A clump of grass: five bent blades in a fan, about 0.9 m high; colour darker at the root. */
export function tuftGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const bend: number[] = [];
  const blades = 7;
  for (let b = 0; b < blades; b++) {
    const a = (b / blades) * Math.PI * 2 + 0.4 * hash01(b, 1, 3);
    const lean = 0.25 + 0.35 * hash01(b, 2, 3);
    const h = 0.6 + 0.45 * hash01(b, 3, 3);
    const w = 0.07 + 0.05 * hash01(b, 4, 3);
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const px = -dy * w;
    const py = dx * w;
    // Two segments per blade, narrowing to a tip.
    const p0 = [dx * 0.05, dy * 0.05, 0];
    const p1 = [dx * (0.05 + lean * 0.45), dy * (0.05 + lean * 0.45), h * 0.55];
    const tip = [dx * (0.05 + lean), dy * (0.05 + lean), h];
    const quad = (a0: number[], a1: number[], wa: number, wb: number, ta: number, tb: number) => {
      const v = [
        [a0[0]! - px * wa, a0[1]! - py * wa, a0[2]!, ta],
        [a0[0]! + px * wa, a0[1]! + py * wa, a0[2]!, ta],
        [a1[0]! + px * wb, a1[1]! + py * wb, a1[2]!, tb],
        [a1[0]! - px * wb, a1[1]! - py * wb, a1[2]!, tb],
      ];
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const [x, y, z, t] = v[k]!;
        pos.push(x!, y!, z!);
        const s = 0.7 + 0.45 * t!;
        col.push(s, s, s);
        bend.push(t! * t!);
      }
    };
    quad(p0, p1, 1, 0.75, 0, 0.55);
    quad(p1, tip, 0.75, 0.05, 0.55, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('bend', new THREE.Float32BufferAttribute(bend, 1));
  g.computeVertexNormals();
  // Normals mostly up: grass lit like a soft surface, not like flat cards.
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i) * 0.35;
    const y = n.getY(i) * 0.35;
    const l = Math.hypot(x, y, 1);
    n.setXYZ(i, x / l, y / l, 1 / l);
  }
  g.computeBoundingSphere();
  return g;
}

/**
 * A material for things that sway in the wind: the vertex attribute `bend` (0 at the root, 1 at
 * the top) scales a slow sway with gusts that run across the land; `strength` is metres at the top.
 */
export function windMaterial(strength: number, roughness: number): THREE.Material {
  const m = new MeshStandardNodeMaterial({ vertexColors: true, roughness, side: THREE.DoubleSide });
  const b = attribute<'float'>('bend', 'float');
  const p = positionLocal;
  const phase = p.x.mul(0.21).add(p.y.mul(0.17));
  const gust = sin(time.mul(0.9).sub(p.x.mul(0.035)).sub(p.y.mul(0.02))).mul(0.5).add(0.6);
  const sx = sin(time.mul(1.7).add(phase)).mul(0.6).add(gust);
  const sy = cos(time.mul(1.3).add(phase.mul(1.3))).mul(0.35);
  m.positionNode = p.add(vec3(sx, sy, 0).mul(b.mul(strength)));
  return m;
}

interface Chunk {
  mesh: THREE.InstancedMesh | null;
  used: number;
}

export class Grass {
  readonly group = new THREE.Group();
  origin: [number, number] = [0, 0];
  season: Season = 'summer';
  /** Tufts per 64 m chunk at full density (graphics level). */
  perChunk = 0;
  /** New chunks per frame (raised by the screenshot scripts, which run at a few frames a second). */
  budget = 1;
  private readonly chunks = new Map<string, Chunk>();
  private readonly geo = tuftGeometry();
  private readonly mat = windMaterial(0.12, 0.95);
  private frame = 0;
  private readonly env: GrassEnv;

  constructor(env: GrassEnv) {
    this.env = env;
  }

  get count(): number {
    let n = 0;
    for (const c of this.chunks.values()) n += c.mesh?.count ?? 0;
    return n;
  }

  clear(): void {
    for (const c of this.chunks.values()) c.mesh?.dispose();
    this.group.clear();
    this.chunks.clear();
  }

  /** Keep the chunks around the target built, one new chunk per frame, nearest first. */
  update(target: { x: number; y: number }, budget = this.budget): void {
    this.frame++;
    if (this.perChunk <= 0) {
      if (this.chunks.size) this.clear();
      return;
    }
    const r = Math.ceil(RADIUS / CHUNK);
    const ci = Math.floor(target.x / CHUNK);
    const cj = Math.floor(target.y / CHUNK);
    const want: [number, number, number][] = [];
    for (let j = cj - r; j <= cj + r; j++)
      for (let i = ci - r; i <= ci + r; i++) {
        const d = Math.hypot((i + 0.5) * CHUNK - target.x, (j + 0.5) * CHUNK - target.y);
        if (d <= RADIUS + CHUNK * 0.7) want.push([i, j, d]);
      }
    want.sort((a, b) => a[2] - b[2]);
    let built = 0;
    for (const [i, j, d] of want) {
      const key = `${i},${j}`;
      let c = this.chunks.get(key);
      if (!c && built < budget) {
        c = { mesh: this.build(i, j, d), used: this.frame };
        if (c.mesh) this.group.add(c.mesh);
        this.chunks.set(key, c);
        built++;
      }
      if (c) c.used = this.frame;
    }
    for (const [key, c] of this.chunks) {
      c.mesh?.position.set(-this.origin[0], -this.origin[1], 0);
      if (this.frame - c.used > 30) {
        if (c.mesh) {
          this.group.remove(c.mesh);
          c.mesh.dispose();
        }
        this.chunks.delete(key);
      }
    }
  }

  private build(i: number, j: number, dist: number): THREE.InstancedMesh | null {
    // Fewer tufts in the outer ring, so the patch has no hard edge.
    const edge = Math.min(1, Math.max(0, (RADIUS - dist) / (RADIUS * 0.3)));
    const n = Math.floor(this.perChunk * (0.15 + 0.85 * edge));
    if (n <= 0) return null;
    const x0 = i * CHUNK;
    const y0 = j * CHUNK;
    const pal = COLORS[this.season];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const z = new THREE.Vector3(0, 0, 1);
    const col = new THREE.Color();
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    for (let k = 0; k < n; k++) {
      const x = x0 + hash01(i * 7919 + k, j, 101) * CHUNK;
      const y = y0 + hash01(i, j * 7907 + k, 102) * CHUNK;
      const g = this.env.ground(x, y);
      const crop = g === GROUND.wheat || g === GROUND.green || g === GROUND.sunflower || g === GROUND.soil;
      if (g === GROUND.road || g === GROUND.track || g === GROUND.water) continue;
      // Patchy: meadows have thick and thin places; fields only a little at random.
      const patch = valueNoise(x, y, 14, 103);
      const keep = crop ? 0.08 : g === GROUND.forest ? 0.35 : g === GROUND.military ? 0.3 : 0.25 + 0.95 * patch;
      if (hash01(Math.floor(x * 13), Math.floor(y * 11), 104) > keep) continue;
      const h = hash01(k, i ^ j, 105);
      const flower = !crop && pal.flowers.length > 0 && h < 0.06;
      const s = (crop ? 0.9 : 0.7 + 0.9 * patch) * (0.7 + 0.6 * hash01(k, 3, 106)) * (flower ? 0.8 : 1);
      q.setFromAxisAngle(z, hash01(k, 4, 107) * Math.PI * 2);
      m.compose(new THREE.Vector3(x, y, this.env.height(x, y) - 0.05), q, new THREE.Vector3(s * 1.4, s * 1.4, s));
      mats.push(m.clone());
      const list = flower ? pal.flowers : crop ? pal.crop : pal.grass;
      col.set(list[Math.floor(hash01(k, 5, 108) * list.length)]!);
      cols.push(col.clone());
    }
    if (!mats.length) return null;
    const mesh = new THREE.InstancedMesh(this.geo, this.mat, mats.length);
    mats.forEach((mm, k) => {
      mesh.setMatrixAt(k, mm);
      mesh.setColorAt(k, cols[k]!);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    mesh.position.set(-this.origin[0], -this.origin[1], 0);
    return mesh;
  }
}
