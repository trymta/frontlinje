// Finds the province under a point: a uniform grid over the fill triangles.

import type * as THREE from 'three';

export class PickGrid {
  private readonly cells = new Map<number, number[]>();
  private readonly pos: ArrayLike<number>;
  private readonly prov: ArrayLike<number>;
  private readonly size: number;

  constructor(geometry: THREE.BufferGeometry, cellSize: number) {
    this.size = cellSize;
    this.pos = geometry.getAttribute('position')!.array;
    this.prov = geometry.getAttribute('aProv')!.array;
    const triCount = this.pos.length / 9;
    for (let t = 0; t < triCount; t++) {
      const o = t * 9;
      const xs = [this.pos[o]!, this.pos[o + 3]!, this.pos[o + 6]!];
      const ys = [this.pos[o + 1]!, this.pos[o + 4]!, this.pos[o + 7]!];
      const x0 = Math.floor(Math.min(...xs) / cellSize);
      const x1 = Math.floor(Math.max(...xs) / cellSize);
      const y0 = Math.floor(Math.min(...ys) / cellSize);
      const y1 = Math.floor(Math.max(...ys) / cellSize);
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++) {
          const k = this.key(x, y);
          let l = this.cells.get(k);
          if (!l) this.cells.set(k, (l = []));
          l.push(t);
        }
    }
  }

  private key(x: number, y: number): number {
    return (x + 32768) * 65536 + (y + 32768);
  }

  /** Province index at (x, y) in map units, or -1. */
  find(x: number, y: number): number {
    const tris = this.cells.get(this.key(Math.floor(x / this.size), Math.floor(y / this.size)));
    if (!tris) return -1;
    const p = this.pos;
    for (const t of tris) {
      const o = t * 9;
      const ax = p[o]!, ay = p[o + 1]!, bx = p[o + 3]!, by = p[o + 4]!, cx = p[o + 6]!, cy = p[o + 7]!;
      const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by);
      const d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy);
      const d3 = (x - ax) * (cy - ay) - (cx - ax) * (y - ay);
      const neg = d1 < 0 || d2 < 0 || d3 < 0;
      const pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) return this.prov[t * 3]!;
    }
    return -1;
  }
}
