// Lines that are drawn in like a pencil stroke when they first appear (docs/kamp.md, 25.14:
// MAP-02 attack arrows grow along the route in 0.6 s, MAP-12 orders in 0.4 s).

export type Pt = [number, number];

/** The first `frac` (0–1) of a polyline by length. */
export function truncatePolyline(pts: Pt[], frac: number): Pt[] {
  if (frac >= 1 || pts.length < 2) return pts;
  if (frac <= 0) return pts.slice(0, 1);
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  let left = total * frac;
  const out: Pt[] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len >= left) {
      const t = len > 0 ? left / len : 0;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      return out;
    }
    out.push(b);
    left -= len;
  }
  return out;
}

/** Remembers when each line (by key) first appeared and how far it is drawn. */
export class DrawIn {
  private readonly started = new Map<string, number>();
  private readonly ms: number;

  constructor(ms: number) {
    this.ms = ms;
  }

  /** Fraction drawn (0–1, eased) for a key seen now; new keys start at 0. */
  progress(key: string, now: number, animate = true): number {
    let t0 = this.started.get(key);
    if (t0 === undefined) {
      t0 = animate ? now : now - this.ms;
      this.started.set(key, t0);
    }
    const t = Math.min(1, (now - t0) / this.ms);
    return 1 - (1 - t) * (1 - t);
  }

  /** Forget keys that are no longer shown. */
  keep(keys: Set<string>): void {
    for (const k of this.started.keys()) if (!keys.has(k)) this.started.delete(k);
  }

  /** Whether any kept line is still being drawn. */
  busy(now: number): boolean {
    for (const t0 of this.started.values()) if (now - t0 < this.ms) return true;
    return false;
  }
}
