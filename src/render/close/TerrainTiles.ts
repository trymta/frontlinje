// Terrain in tiles with levels of detail (a quadtree) for levels 4 and 5 (docs/kamp.md,
// section 14, Teknisk løsning). Tiles near the camera are small and fine, far ones large and
// coarse; each has a height mesh with skirts (no cracks between levels) and a ground texture
// painted on a canvas: fields with rows, forest floor, yards, roads, tracks, water, trenches from
// the province's fortifications and craters from its wear. Painted, not photographs: phase 3d
// blends CC0 photo textures (Poly Haven, ambientCG) into the same classes.

import * as THREE from 'three';
import { fieldAt, GROUND, heightAt, proceduralGround, rasterizeSlice, type Ground, type Slice, hash01, valueNoise } from './terrain';
import { groundMaterial, layersFor, type GroundTextures } from './groundMaterial';

const GRID = 32;
const TEX = 256;
/** Class map resolution per tile (the photo layers switch at this grid). */
const CLS = 256;
const MIN_TILE = 250;
const ROOT = 65_536;
const SPLIT = 1.7;
/** At most this many new tiles are built per frame, so the zoom never stalls. */
const BUILD_PER_FRAME = 3;

export type Season = 'summer' | 'autumn' | 'winter' | 'mud';

/** Ground colours by class and season (muted, after photographs of the steppe). */
const COLORS: Record<Season, Record<Ground, string>> = {
  summer: { 0: '#4b3d2e', 1: '#b8a46c', 2: '#6f7f3e', 3: '#7d7a34', 4: '#7b8552', 5: '#3d4529', 6: '#6c6a4f', 7: '#5a5853', 8: '#8a7658', 9: '#3e5560', 10: '#6a604a' },
  autumn: { 0: '#3f3227', 1: '#9b8a63', 2: '#6a6a3e', 3: '#4e4437', 4: '#857d55', 5: '#4a4230', 6: '#66604a', 7: '#53514c', 8: '#6c5a44', 9: '#3a4f58', 10: '#5e5444' },
  winter: { 0: '#cfd2d4', 1: '#d9dbdc', 2: '#d6d9da', 3: '#cdd0d1', 4: '#d8dadb', 5: '#a9aea9', 6: '#c4c6c6', 7: '#6b6b6a', 8: '#b9b6b0', 9: '#9aa8ae', 10: '#b8b6ae' },
  mud: { 0: '#2f261e', 1: '#6f6446', 2: '#55603a', 3: '#4a4232', 4: '#5f6644', 5: '#353a26', 6: '#4f4b3b', 7: '#4a4844', 8: '#4a3c2e', 9: '#34474f', 10: '#4b4436' },
};

export interface ProvinceInfo {
  terrain: string;
  /** Fortification level of the trenches 0–5 and wear 0–100. */
  trenches: number;
  wear: number;
  /** Front anchors as lines in metres, per neighbour (where trenches are dug). */
  frontLines: number[][];
  center: [number, number];
}

export interface TerrainEnv {
  slices: readonly Slice[];
  /** Province info at a point in metres, or undefined at sea. */
  provinceAt: (x: number, y: number) => ProvinceInfo | undefined;
}

interface Tile {
  key: string;
  x: number;
  y: number;
  size: number;
  mesh: THREE.Mesh;
  used: number;
}

export class TerrainTiles {
  readonly group = new THREE.Group();
  private readonly tiles = new Map<string, Tile>();
  private readonly env: TerrainEnv;
  /** Heights are drawn relative to this (the height at the origin), so z stays near 0. */
  base = 0;
  /** Origin of the scene in metres (all meshes are placed relative to it). */
  origin: [number, number] = [0, 0];
  season: Season = 'summer';
  /** Tiles built per frame; photo mode and the screenshots raise it to build everything at once. */
  budget = BUILD_PER_FRAME;
  private frame = 0;
  private readonly material: THREE.MeshStandardMaterial;
  private patterns: Record<string, HTMLCanvasElement> | null = null;
  /** Photo textures once loaded; until then tiles are painted in flat colours. */
  textures: GroundTextures | null = null;

  constructor(env: TerrainEnv) {
    this.env = env;
    this.material = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  }

  height(x: number, y: number): number {
    return heightAt(this.env.slices, x, y) - this.base;
  }

  /** Drop every tile (new origin, new season or new fortifications). */
  clear(): void {
    for (const t of this.tiles.values()) this.dispose(t);
    this.tiles.clear();
    this.dropBase();
  }

  /**
   * A coarse ground under the tiles, 120 km across, built at once: no holes to the sky while
   * the tiles are still being built, and ground out to the horizon at the full tilt.
   */
  private baseMesh: THREE.Mesh | null = null;
  private baseAt: [number, number] = [0, 0];

  private dropBase(): void {
    if (!this.baseMesh) return;
    this.group.remove(this.baseMesh);
    this.baseMesh.geometry.dispose();
    this.baseMesh = null;
  }

  private buildBase(cx: number, cy: number): void {
    this.dropBase();
    const N = 96;
    const SIZE = 120_000;
    const step = SIZE / N;
    const x0 = Math.round(cx / 4000) * 4000 - SIZE / 2;
    const y0 = Math.round(cy / 4000) * 4000 - SIZE / 2;
    this.baseAt = [x0 + SIZE / 2, y0 + SIZE / 2];
    const pos = new Float32Array((N + 1) * (N + 1) * 3);
    const col = new Float32Array((N + 1) * (N + 1) * 3);
    const pal = COLORS[this.season];
    const c = new THREE.Color();
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const x = x0 + i * step;
        const y = y0 + j * step;
        const k = (j * (N + 1) + i) * 3;
        pos[k] = x - this.origin[0];
        pos[k + 1] = y - this.origin[1];
        // A little under the tiles, so they always win where they exist.
        pos[k + 2] = this.height(x, y) - 4;
        let g: Ground | undefined;
        for (const sl of this.env.slices) g ??= sliceGroundAt(sl, x, y);
        if (g === undefined) {
          const prov = this.env.provinceAt(x, y);
          g = prov ? proceduralGround(x, y, prov.terrain) : GROUND.water;
        }
        c.set(pal[g]);
        col[k] = c.r;
        col[k + 1] = c.g;
        col[k + 2] = c.b;
      }
    const idx: number[] = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i;
        idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.baseMesh = new THREE.Mesh(g, this.baseMaterial);
    this.baseMesh.receiveShadow = false;
    this.baseMesh.frustumCulled = false;
    this.group.add(this.baseMesh);
  }

  private readonly baseMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });

  /** Choose the tiles for a camera at (cx, cy, cz) looking at (tx, ty), metres. */
  update(cam: { x: number; y: number; z: number }, target: { x: number; y: number }): void {
    this.frame++;
    if (!this.baseMesh || Math.hypot(target.x - this.baseAt[0], target.y - this.baseAt[1]) > 20_000) this.buildBase(target.x, target.y);
    const want: { x: number; y: number; size: number }[] = [];
    const rx = Math.floor(target.x / ROOT) * ROOT;
    const ry = Math.floor(target.y / ROOT) * ROOT;
    const roots: [number, number][] = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) roots.push([rx + i * ROOT, ry + j * ROOT]);
    const visit = (x: number, y: number, size: number) => {
      const cxn = x + size / 2;
      const cyn = y + size / 2;
      const d = Math.hypot(Math.max(0, Math.abs(cam.x - cxn) - size / 2), Math.max(0, Math.abs(cam.y - cyn) - size / 2), cam.z);
      // Far away and outside a disc of 40 km around the target: not needed.
      if (Math.hypot(cxn - target.x, cyn - target.y) - size * 0.71 > 40_000) return;
      if (size > MIN_TILE && d < size * SPLIT) {
        const h = size / 2;
        visit(x, y, h);
        visit(x + h, y, h);
        visit(x, y + h, h);
        visit(x + h, y + h, h);
      } else want.push({ x, y, size });
    };
    for (const [x, y] of roots) visit(x, y, ROOT);
    // Build the nearest missing tiles first; until a tile exists its parent stays.
    want.sort((a, b) => Math.hypot(a.x + a.size / 2 - cam.x, a.y + a.size / 2 - cam.y) - Math.hypot(b.x + b.size / 2 - cam.x, b.y + b.size / 2 - cam.y));
    let built = 0;
    const show = new Set<string>();
    for (const w of want) {
      const key = `${w.x},${w.y},${w.size}`;
      let t = this.tiles.get(key);
      if (!t && built < this.budget) {
        t = this.build(w.x, w.y, w.size);
        this.tiles.set(key, t);
        built++;
      }
      if (t) {
        t.used = this.frame;
        show.add(key);
      } else {
        // Fall back to the nearest built ancestor.
        let s = w.size * 2;
        while (s <= ROOT) {
          const ax = Math.floor(w.x / s) * s;
          const ay = Math.floor(w.y / s) * s;
          const k = `${ax},${ay},${s}`;
          const a = this.tiles.get(k);
          if (a) {
            a.used = this.frame;
            show.add(k);
            break;
          }
          s *= 2;
        }
      }
    }
    this.pending = want.filter((w) => !this.tiles.has(`${w.x},${w.y},${w.size}`)).length;
    // Hide an ancestor when all of its children are shown (avoids double drawing).
    for (const [key, t] of this.tiles) {
      t.mesh.visible = show.has(key);
      if (t.mesh.visible) t.mesh.position.set(t.x - this.origin[0], t.y - this.origin[1], 0);
    }
    for (const t of this.tiles.values()) {
      if (!t.mesh.visible) continue;
      const h = t.size / 2;
      const kids = [`${t.x},${t.y},${h}`, `${t.x + h},${t.y},${h}`, `${t.x},${t.y + h},${h}`, `${t.x + h},${t.y + h},${h}`];
      if (kids.every((k) => show.has(k))) t.mesh.visible = false;
    }
    // Forget tiles not used for a while.
    for (const [key, t] of this.tiles) {
      if (this.frame - t.used > 120) {
        this.dispose(t);
        this.tiles.delete(key);
      }
    }
  }

  get tileCount(): number {
    return this.tiles.size;
  }

  /** Whether every tile the camera needs is built (for screenshots and tests). */
  get settled(): boolean {
    return this.pending === 0;
  }

  private pending = 0;

  private dispose(t: Tile): void {
    this.group.remove(t.mesh);
    t.mesh.geometry.dispose();
    const m = t.mesh.material as THREE.MeshStandardMaterial;
    m.map?.dispose();
    const own = (m as unknown as { ownTextures?: THREE.Texture[] }).ownTextures;
    own?.forEach((x) => x.dispose());
    m.dispose();
  }

  /**
   * Per pixel for the photo textures (row 0 at the tile's south edge): R the layer, G a hash per
   * field (0 = not a field) and B the direction its rows run (0–255 for 0–180 degrees).
   */
  private classMap(x0: number, y0: number, size: number): THREE.DataTexture {
    // Finer for the small tiles near the camera, so field and road edges stay sharp.
    const n = size <= 2000 ? CLS * 2 : CLS;
    const cell = size / n;
    const cls = new Uint8Array(n * n);
    const field = new Uint8Array(n * n * 2);
    const layer = layersFor(this.season);
    let done = false;
    for (const s of this.env.slices) {
      const h = s.sizeM / 2;
      // A tile wholly inside the slice is drawn from its vectors at tile resolution.
      if (x0 >= s.origin[0] - h && x0 + size <= s.origin[0] + h && y0 >= s.origin[1] - h && y0 + size <= s.origin[1] + h && size <= 4000) {
        rasterizeSlice(s, cls, n, x0 - s.origin[0], y0 - s.origin[1], cell, field);
        done = true;
      }
    }
    if (!done) {
      const centre = this.env.provinceAt(x0 + size / 2, y0 + size / 2);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const x = x0 + (i + 0.5) * cell;
          const y = y0 + (j + 0.5) * cell;
          let c: Ground | undefined;
          for (const s of this.env.slices) c ??= sliceGroundAt(s, x, y);
          if (c === undefined) {
            const prov = size > 4000 ? centre : this.env.provinceAt(x, y);
            c = prov ? proceduralGround(x, y, prov.terrain) : GROUND.water;
          }
          cls[j * n + i] = c;
          const f = fieldAt(x, y);
          let a = f.angle + Math.PI / 2;
          if (a < 0) a += Math.PI;
          if (a >= Math.PI) a -= Math.PI;
          field[(j * n + i) * 2] = 1 + Math.floor(hash01(f.i, f.j, 42) * 254);
          field[(j * n + i) * 2 + 1] = Math.round((a / Math.PI) * 255);
        }
    }
    const data = new Uint8Array(n * n * 4);
    for (let k = 0; k < n * n; k++) {
      data[k * 4] = layer[cls[k]!] ?? 0;
      data[k * 4 + 1] = field[k * 2]!;
      data[k * 4 + 2] = field[k * 2 + 1]!;
      data[k * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  private build(x0: number, y0: number, size: number): Tile {
    const n = GRID + 1;
    const step = size / GRID;
    // Grid plus a skirt ring hanging down 8 m (hides cracks between tile sizes).
    const pos: number[] = [];
    const uv: number[] = [];
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = x0 + i * step;
        const y = y0 + j * step;
        pos.push(i * step, j * step, this.height(x, y));
        uv.push(i / GRID, j / GRID);
      }
    const idx: number[] = [];
    for (let j = 0; j < GRID; j++)
      for (let i = 0; i < GRID; i++) {
        const a = j * n + i;
        idx.push(a, a + 1, a + n + 1, a, a + n + 1, a + n);
      }
    const edge: number[] = [];
    for (let i = 0; i < GRID; i++) edge.push(i);
    for (let j = 0; j < GRID; j++) edge.push(j * n + GRID);
    for (let i = GRID; i > 0; i--) edge.push(GRID * n + i);
    for (let j = GRID; j > 0; j--) edge.push(j * n);
    const skirt0 = pos.length / 3;
    for (const e of edge) {
      pos.push(pos[e * 3]!, pos[e * 3 + 1]!, pos[e * 3 + 2]! - 8);
      uv.push(uv[e * 2]!, uv[e * 2 + 1]!);
    }
    for (let k = 0; k < edge.length; k++) {
      const a = edge[k]!;
      const b = edge[(k + 1) % edge.length]!;
      const sa = skirt0 + k;
      const sb = skirt0 + ((k + 1) % edge.length);
      idx.push(a, sa, b, b, sa, sb);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    // Normals from the height field itself (central differences), so tile edges and skirts
    // shade exactly like their neighbours and no seams show.
    const nrm = new Float32Array(pos.length);
    const e = Math.max(1, step * 0.5);
    for (let v = 0; v < pos.length / 3; v++) {
      const x = x0 + pos[v * 3]!;
      const y = y0 + pos[v * 3 + 1]!;
      const dx = this.height(x + e, y) - this.height(x - e, y);
      const dy = this.height(x, y + e) - this.height(x, y - e);
      const len = Math.hypot(dx, dy, 2 * e);
      nrm[v * 3] = -dx / len;
      nrm[v * 3 + 1] = -dy / len;
      nrm[v * 3 + 2] = (2 * e) / len;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    let mat: THREE.Material;
    if (this.textures) {
      const mod = new THREE.CanvasTexture(this.paint(x0, y0, size, true));
      mod.wrapS = mod.wrapT = THREE.ClampToEdgeWrapping;
      const cm = this.classMap(x0, y0, size);
      mat = groundMaterial(this.textures, cm, mod, cm.image.width, size);
      (mat as unknown as { ownTextures: THREE.Texture[] }).ownTextures = [cm, mod];
    } else {
      const tex = new THREE.CanvasTexture(this.paint(x0, y0, size));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      const sm = this.material.clone();
      sm.map = tex;
      mat = sm;
    }
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.position.set(x0 - this.origin[0], y0 - this.origin[1], 0);
    this.group.add(mesh);
    return { key: `${x0},${y0},${size}`, x: x0, y: y0, size, mesh, used: this.frame };
  }

  /** Small repeating canvases for the rows and textures of each ground class. */
  private pattern(cls: Ground, season: Season): HTMLCanvasElement {
    const key = `${cls}:${season}`;
    this.patterns ??= {};
    const hit = this.patterns[key];
    if (hit) return hit;
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const ctx = c.getContext('2d')!;
    const base = COLORS[season][cls];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 32, 32);
    const img = ctx.getImageData(0, 0, 32, 32);
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        let v = (hash01(i, j, cls * 7 + 1) - 0.5) * 22;
        // Rows in crops and furrows in ploughed land, 4 px apart.
        if (cls === GROUND.soil || cls === GROUND.wheat || cls === GROUND.green || cls === GROUND.sunflower) v += j % 4 === 0 ? -14 : j % 4 === 2 ? 6 : 0;
        if (cls === GROUND.forest) v += (hash01(i >> 2, j >> 2, 9) - 0.5) * 30;
        const k = (j * 32 + i) * 4;
        img.data[k] = clamp(img.data[k]! + v);
        img.data[k + 1] = clamp(img.data[k + 1]! + v);
        img.data[k + 2] = clamp(img.data[k + 2]! + v * 0.8);
      }
    ctx.putImageData(img, 0, 0);
    this.patterns[key] = c;
    return c;
  }

  /** Paint the ground of a tile (TEX × TEX px). */
  private paint(x0: number, y0: number, size: number, modulate = false): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = TEX;
    const ctx = c.getContext('2d')!;
    const mpp = size / TEX;
    const season = this.season;
    // 1. Class per pixel block (procedural, or the slice's grid).
    const block = Math.max(1, Math.round(10 / mpp));
    const img = ctx.createImageData(TEX, TEX);
    const rgb = (hex: string) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)] as const;
    const pal = Object.fromEntries(Object.entries(COLORS[season]).map(([k, v]) => [k, rgb(v)])) as unknown as Record<number, readonly [number, number, number]>;
    const centre = this.env.provinceAt(x0 + size / 2, y0 + size / 2);
    const inSlice = this.env.slices.some((s) => Math.abs(x0 + size / 2 - s.origin[0]) < s.sizeM / 2 + size / 2 && Math.abs(y0 + size / 2 - s.origin[1]) < s.sizeM / 2 + size / 2);
    for (let py = 0; py < TEX; py += block)
      for (let px = 0; px < TEX; px += block) {
        const x = x0 + (px + block / 2) * mpp;
        const y = y0 + (TEX - py - block / 2) * mpp;
        const prov = size > 4000 ? centre : this.env.provinceAt(x, y);
        let cls: Ground | undefined;
        if (inSlice) for (const s of this.env.slices) cls ??= sliceGroundAt(s, x, y);
        cls ??= prov ? proceduralGround(x, y, prov.terrain) : GROUND.water;
        const col = modulate ? ([128, 128, 128] as const) : pal[cls]!;
        // Large-scale variation so fields are not flat colour.
        // (For the photo ground the shader makes the large-scale variation itself, smoothly; painted
        // here in 10 m blocks it showed as squares.)
        const v = modulate ? 0 : (valueNoise(x, y, 180, 41) - 0.5) * 26 + (hash01(fieldAt(x, y).i, fieldAt(x, y).j, 42) - 0.5) * 18;
        for (let j = py; j < Math.min(TEX, py + block); j++)
          for (let i = px; i < Math.min(TEX, px + block); i++) {
            const k = (j * TEX + i) * 4;
            img.data[k] = clamp(col[0] + v);
            img.data[k + 1] = clamp(col[1] + v);
            img.data[k + 2] = clamp(col[2] + v * 0.8);
            img.data[k + 3] = 255;
          }
      }
    ctx.putImageData(img, 0, 0);
    // World metres to canvas pixels (y flipped: canvas rows run south from the top).
    const toPx = (x: number, y: number): [number, number] => [(x - x0) / mpp, TEX - (y - y0) / mpp];
    // 2. Fine texture: rows and grain, only where a pixel is under 2 m.
    if (mpp < 2 && !modulate) {
      ctx.globalAlpha = 0.55;
      ctx.globalCompositeOperation = 'overlay';
      const pat = ctx.createPattern(this.pattern(GROUND.wheat, season), 'repeat');
      if (pat) {
        const f = fieldAt(x0 + size / 2, y0 + size / 2);
        pat.setTransform(new DOMMatrix().translateSelf(-x0 / mpp, (y0 + size) / mpp).rotateSelf((-f.angle * 180) / Math.PI).scaleSelf(1.2 / mpp, 1.2 / mpp));
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, TEX, TEX);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    // 3. The slice's lines drawn crisp: roads, tracks and streams.
    if (inSlice && mpp < 20 && !modulate) {
      for (const s of this.env.slices) {
        const ox = s.origin[0];
        const oy = s.origin[1];
        const stroke = (pts: number[], w: number, color: string) => {
          ctx.beginPath();
          for (let k = 0; k + 1 < pts.length; k += 2) {
            const [px, py] = toPx(ox + pts[k]!, oy + pts[k + 1]!);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(0.6, w / mpp);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        };
        for (const w of s.water) if (w.l) stroke(w.l, w.c === 'stream' ? 8 : 8, w.c === 'stream' ? COLORS[season][GROUND.grass] : COLORS[season][GROUND.water]);
        const W: Record<string, number> = { primary: 10, secondary: 8, tertiary: 7, residential: 6, unclassified: 5, service: 4, track: 3.5 };
        for (const r of s.roads) {
          if (r.c === 'rail' || r.c === 'footway' || r.c === 'path') continue;
          const track = r.c === 'track';
          if (!track) stroke(r.l, (W[r.c] ?? 5) + 2, '#7c7262');
          stroke(r.l, W[r.c] ?? 5, track ? COLORS[season][GROUND.track] : COLORS[season][GROUND.road]);
          if (track && mpp < 1.5) {
            // Two wheel ruts.
            ctx.globalAlpha = 0.35;
            stroke(r.l, 0.6, '#3e3226');
            ctx.globalAlpha = 1;
          }
        }
      }
    }
    // 3b. For the photo ground: darker ditches and lighter shoulders along the roads, worn edges
    // along the tracks (grey 128 leaves the photo as it is).
    if (inSlice && mpp < 8 && modulate) {
      const W: Record<string, number> = { primary: 12, secondary: 10, tertiary: 8, residential: 7, unclassified: 6, service: 5, track: 4 };
      for (const s of this.env.slices) {
        const stroke = (pts: number[], w: number, grey: number) => {
          ctx.beginPath();
          for (let k = 0; k + 1 < pts.length; k += 2) {
            const [px, py] = toPx(s.origin[0] + pts[k]!, s.origin[1] + pts[k + 1]!);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgb(${grey},${grey},${Math.round(grey * 0.97)})`;
          ctx.lineWidth = Math.max(0.6, w / mpp);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        };
        for (const r of s.roads) {
          if (r.c === 'rail' || r.c === 'footway' || r.c === 'path') continue;
          const w = W[r.c] ?? 5;
          if (r.c === 'track') {
            stroke(r.l, w + 1.5, 112);
            stroke(r.l, w - 0.5, 128);
          } else {
            stroke(r.l, w + 8, 98);
            stroke(r.l, w + 3, 150);
            stroke(r.l, w, 128);
          }
        }
      }
    }
    // 3c. Vegetable plots behind the village houses: dug soil in rows (section 16, gardens).
    if (inSlice && mpp < 8 && modulate && this.season !== 'winter') {
      for (const s of this.env.slices)
        for (const b of s.buildings) {
          const r = b.r[0]!;
          const m = r.length / 2;
          if (m < 3) continue;
          let cx = 0;
          let cy = 0;
          for (let k = 0; k < m; k++) {
            cx += r[2 * k]!;
            cy += r[2 * k + 1]!;
          }
          cx = s.origin[0] + cx / m;
          cy = s.origin[1] + cy / m;
          if (cx < x0 - 60 || cx > x0 + size + 60 || cy < y0 - 60 || cy > y0 + size + 60) continue;
          let best = -1;
          let ang = 0;
          for (let k = 0; k < m; k++) {
            const dx = r[2 * ((k + 1) % m)]! - r[2 * k]!;
            const dy = r[2 * ((k + 1) % m) + 1]! - r[2 * k + 1]!;
            if (dx * dx + dy * dy > best) {
              best = dx * dx + dy * dy;
              ang = Math.atan2(dy, dx);
            }
          }
          if (best > 900 || hash01(Math.floor(cx), Math.floor(cy), 91) < 0.25) continue;
          const side = hash01(Math.floor(cx), Math.floor(cy), 92) < 0.5 ? -1 : 1;
          const len = 14 + 16 * hash01(Math.floor(cx), Math.floor(cy), 93);
          const wid = 12 + 10 * hash01(Math.floor(cx), Math.floor(cy), 94);
          const [px, py] = toPx(cx - Math.sin(ang) * side * (wid / 2 + 9), cy + Math.cos(ang) * side * (wid / 2 + 9));
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-ang);
          ctx.fillStyle = hash01(Math.floor(cx), 5, 95) < 0.7 ? 'rgb(92,72,56)' : 'rgb(84,112,62)';
          ctx.fillRect(-len / 2 / mpp, -wid / 2 / mpp, len / mpp, wid / mpp);
          if (mpp < 1.2) {
            ctx.fillStyle = 'rgba(50,40,30,0.4)';
            for (let y = -wid / 2; y < wid / 2; y += 0.9) ctx.fillRect(-len / 2 / mpp, y / mpp, len / mpp, Math.max(0.5, 0.3 / mpp));
          }
          ctx.restore();
        }
    }
    // 4. Trenches from the fortifications, and craters from the wear.
    if (mpp < 30) this.paintWar(ctx, x0, y0, size, mpp, toPx);
    return c;
  }

  private paintWar(ctx: CanvasRenderingContext2D, x0: number, y0: number, size: number, mpp: number, toPx: (x: number, y: number) => [number, number]): void {
    const seen = new Set<ProvinceInfo>();
    for (const [fx, fy] of [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]] as const) {
      const p = this.env.provinceAt(x0 + size * fx, y0 + size * fy);
      if (p) seen.add(p);
    }
    for (const p of seen) {
      // Craters: density with the wear, as many as the wear says (a hash, so they stay put).
      if (p.wear > 2) {
        const perKm2 = p.wear * 6;
        const n = Math.min(4000, Math.round((perKm2 * size * size) / 1e6));
        for (let k = 0; k < n; k++) {
          const x = x0 + hash01(Math.floor(x0), k, 51) * size;
          const y = y0 + hash01(Math.floor(y0), k, 52) * size;
          if (this.env.provinceAt(x, y) !== p) continue;
          const r = (1.5 + 4 * hash01(k, 3, 53) ** 2) / mpp;
          const [px, py] = toPx(x, y);
          ctx.fillStyle = 'rgba(105,88,66,0.55)';
          ctx.beginPath();
          ctx.arc(px, py, r * 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(32,26,20,0.85)';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.5, r), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Trenches: zigzag lines along the front anchors, more lines with higher levels.
      const lines = Math.ceil(p.trenches);
      if (lines <= 0) continue;
      for (const pts of p.frontLines) {
        for (let l = 0; l < Math.min(3, lines); l++) {
          // Each line lies further back towards the province centre.
          const back = 120 + l * 450;
          ctx.beginPath();
          let first = true;
          let zig = 0;
          for (let k = 0; k + 3 < pts.length; k += 2) {
            const ax = pts[k]!;
            const ay = pts[k + 1]!;
            const bx = pts[k + 2]!;
            const by = pts[k + 3]!;
            // Skip segments far from this tile.
            if (Math.max(ax, bx) < x0 - 2000 || Math.min(ax, bx) > x0 + size + 2000 || Math.max(ay, by) < y0 - 2000 || Math.min(ay, by) > y0 + size + 2000) {
              first = true;
              continue;
            }
            const len = Math.hypot(bx - ax, by - ay);
            const steps = Math.max(1, Math.round(len / 20));
            for (let q = 0; q <= steps; q++) {
              const t = q / steps;
              const sx = ax + (bx - ax) * t;
              const sy = ay + (by - ay) * t;
              const dx = p.center[0] - sx;
              const dy = p.center[1] - sy;
              const d = Math.hypot(dx, dy) || 1;
              // Zigzag every 20 m, so a shell only hits one bay.
              const z = zig++ % 2 === 0 ? 6 : -6;
              const [px, py] = toPx(sx + (dx / d) * (back + z), sy + (dy / d) * (back + z));
              if (first) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
              first = false;
            }
          }
          ctx.lineJoin = 'miter';
          ctx.strokeStyle = 'rgba(150,130,96,0.9)';
          ctx.lineWidth = Math.max(0.8, 4.5 / mpp);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(30,24,18,0.95)';
          ctx.lineWidth = Math.max(0.5, 1.6 / mpp);
          ctx.stroke();
        }
      }
    }
  }
}

function sliceGroundAt(s: Slice, x: number, y: number): Ground | undefined {
  const h = s.sizeM / 2;
  if (Math.abs(x - s.origin[0]) >= h || Math.abs(y - s.origin[1]) >= h) return undefined;
  const i = Math.floor((x - s.origin[0] + h) / 10);
  const j = Math.floor((y - s.origin[1] + h) / 10);
  return s.ground[j * s.groundN + i] as Ground;
}

function clamp(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}
