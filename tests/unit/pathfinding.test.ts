// A* over the province graph.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import fs from 'node:fs';
import path from 'node:path';
import { findPath, type PathQuery } from '../../src/sim/pathfinding';
import { legCentihours, minCentihours } from '../../src/sim/movement';
import type { MapData } from '../../src/sim/mapTypes';
import type { Neighbor } from '../../src/sim/types';

/**
 * A 5 × 5 grid. Nodes are 'r,c'; each step costs 10, or 40 into a node in `slow`.
 * The heuristic is the Manhattan distance × 10.
 */
function grid(slow: string[] = [], blocked: string[] = []): PathQuery {
  const n = 5;
  const nb = new Map<string, Neighbor[]>();
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const list: Neighbor[] = [];
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n) list.push({ id: `${rr},${cc}` });
      }
      nb.set(`${r},${c}`, list);
    }
  const goal = { r: 4, c: 4 };
  return {
    neighbors: (id) => nb.get(id)!,
    passable: (id) => !blocked.includes(id),
    cost: (_a, b) => (slow.includes(b) ? 40 : 10),
    heuristic: (id) => {
      const [r, c] = id.split(',').map(Number) as [number, number];
      return (Math.abs(goal.r - r) + Math.abs(goal.c - c)) * 10;
    },
  };
}

describe('A* on a small grid', () => {
  it('finds a shortest route', () => {
    const r = findPath('0,0', '4,4', grid())!;
    expect(r.cost).toBe(80);
    expect(r.path).toHaveLength(8);
    expect(r.path.at(-1)).toBe('4,4');
    expect(r.path[0]).not.toBe('0,0');
  });

  it('goes round slow ground when that is quicker', () => {
    // A wall of slow nodes in column 2 except the bottom row.
    const slow = ['0,2', '1,2', '2,2', '3,2'];
    const r = findPath('0,0', '0,4', { ...grid(slow), heuristic: () => 0 })!;
    // Through the slow node: 4 steps, one of them 40 → 70. Round the wall: 12 steps → 120.
    expect(r.cost).toBe(70);
    const r2 = findPath('0,0', '0,4', { ...grid(slow), cost: (_a, b) => (slow.includes(b) ? 100 : 10), heuristic: () => 0 })!;
    expect(r2.cost).toBe(120);
    expect(r2.path).toContain('4,2');
  });

  it('never enters blocked provinces', () => {
    const blocked = ['1,0', '1,1', '1,2', '1,3'];
    const r = findPath('0,0', '4,4', grid([], blocked))!;
    for (const b of blocked) expect(r.path).not.toContain(b);
    expect(r.path).toContain('1,4');
  });

  it('returns null when the goal cannot be reached, and an empty route to itself', () => {
    expect(findPath('0,0', '4,4', grid([], ['1,0', '1,1', '1,2', '1,3', '1,4']))).toBeNull();
    expect(findPath('0,0', '4,4', grid([], ['4,4']))).toBeNull();
    expect(findPath('2,2', '2,2', grid())).toEqual({ path: [], cost: 0 });
  });

  it('gives the same route every time (ties broken by id)', () => {
    const a = findPath('0,0', '4,4', grid())!;
    for (let i = 0; i < 5; i++) expect(findPath('0,0', '4,4', grid())).toEqual(a);
  });
});

describe('A* on the real map', () => {
  const ROOT = path.resolve(import.meta.dirname, '../..');
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
  const ua = map.provinces.filter((p) => p.country === 'UA' && p.oblast !== 'crimea' && p.oblast !== 'sevastopol');
  const byId = new Map(map.provinces.map((p) => [p.id, p]));
  const query = (goal: string, heuristic: boolean): PathQuery => ({
    neighbors: (id) => byId.get(id)!.neighbors,
    passable: (id) => byId.get(id)!.country === 'UA',
    cost: (a, b, river) => legCentihours(byId.get(a)!, byId.get(b)!, 60, 'normal', river),
    heuristic: heuristic ? (id) => minCentihours(byId.get(id)!, byId.get(goal)!, 60) : () => 0,
  });

  it('finds the same cost as Dijkstra', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: ua.length - 1 }), fc.integer({ min: 0, max: ua.length - 1 }), (i, j) => {
        const a = ua[i]!.id;
        const b = ua[j]!.id;
        const astar = findPath(a, b, query(b, true));
        const dijkstra = findPath(a, b, query(b, false));
        expect(astar?.cost).toBe(dijkstra?.cost);
      }),
      { numRuns: 25, seed: 2022 },
    );
  });

  it('routes go from neighbour to neighbour', () => {
    const lviv = map.cities.find((c) => c.id === 'lviv')!.provinceId!;
    const kharkiv = map.cities.find((c) => c.id === 'kharkiv')!.provinceId!;
    const r = findPath(lviv, kharkiv, query(kharkiv, true))!;
    let at = lviv;
    for (const next of r.path) {
      expect(byId.get(at)!.neighbors.some((n) => n.id === next)).toBe(true);
      at = next;
    }
    expect(at).toBe(kharkiv);
  });
});
