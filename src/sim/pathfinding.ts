// A* over the province graph. Costs are integers (hundredths of an hour for movement), and
// ties are broken by province id, so the same query always gives the same route.

import type { Neighbor } from './types';

export interface PathQuery {
  /** Neighbour list of a province. */
  neighbors: (id: string) => readonly Neighbor[];
  /** Whether a route may enter the province. The start is always allowed. */
  passable: (id: string) => boolean;
  /** Integer cost of the step from `from` into `to` (> 0). */
  cost: (from: string, to: string, river: string | undefined) => number;
  /**
   * Lower bound on the cost from a province to the goal. Must never overestimate,
   * or the route may not be the fastest. Use () => 0 for Dijkstra.
   */
  heuristic: (id: string) => number;
}

export interface PathResult {
  /** Provinces to enter, in order. Excludes the start, ends with the goal. */
  path: string[];
  /** Total cost of the route. */
  cost: number;
}

interface HeapNode {
  id: string;
  f: number;
  g: number;
  h: number;
}

function less(a: HeapNode, b: HeapNode): boolean {
  if (a.f !== b.f) return a.f < b.f;
  if (a.h !== b.h) return a.h < b.h;
  return a.id < b.id;
}

function push(heap: HeapNode[], node: HeapNode): void {
  heap.push(node);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!less(heap[i]!, heap[p]!)) break;
    [heap[i], heap[p]] = [heap[p]!, heap[i]!];
    i = p;
  }
}

function pop(heap: HeapNode[]): HeapNode {
  const top = heap[0]!;
  const last = heap.pop()!;
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < heap.length && less(heap[l]!, heap[m]!)) m = l;
      if (r < heap.length && less(heap[r]!, heap[m]!)) m = r;
      if (m === i) break;
      [heap[i], heap[m]] = [heap[m]!, heap[i]!];
      i = m;
    }
  }
  return top;
}

/**
 * Fastest route from `from` to `to`, or null if the goal cannot be reached.
 * Nodes are reopened when a cheaper way to them turns up, so the route is the fastest as
 * long as the heuristic never overestimates (it need not be consistent).
 */
export function findPath(from: string, to: string, q: PathQuery): PathResult | null {
  if (from === to) return { path: [], cost: 0 };
  if (!q.passable(to)) return null;
  const g = new Map<string, number>([[from, 0]]);
  const came = new Map<string, string>();
  const heap: HeapNode[] = [];
  const h0 = q.heuristic(from);
  push(heap, { id: from, f: h0, g: 0, h: h0 });
  while (heap.length) {
    const cur = pop(heap);
    if (cur.g !== g.get(cur.id)) continue; // a cheaper entry for this province was pushed later
    if (cur.id === to) {
      const path: string[] = [];
      for (let id = to; id !== from; id = came.get(id)!) path.push(id);
      path.reverse();
      return { path, cost: cur.g };
    }
    for (const nb of q.neighbors(cur.id)) {
      if (nb.id === from || !q.passable(nb.id)) continue;
      const step = q.cost(cur.id, nb.id, nb.river);
      if (!(step > 0)) throw new RangeError(`findPath: step cost must be positive (${cur.id} → ${nb.id}: ${step})`);
      const ng = cur.g + step;
      const old = g.get(nb.id);
      if (old !== undefined && old <= ng) continue;
      g.set(nb.id, ng);
      came.set(nb.id, cur.id);
      const h = q.heuristic(nb.id);
      push(heap, { id: nb.id, f: ng + h, g: ng, h });
    }
  }
  return null;
}
