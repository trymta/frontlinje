import { describe, expect, it } from 'vitest';
import { cleanRing, polyArea, projectKm, simplifyLine, unprojectKm, type XY } from '../../scripts/lib/geo';
import { controlFromShare } from '../../scripts/lib/control';

describe('map build geometry', () => {
  it('projection round-trips and is equal-area (1°×1° cell near Kyiv matches the spherical area)', () => {
    const p = projectKm([30.5, 50.45]);
    const back = unprojectKm(p);
    expect(back[0]).toBeCloseTo(30.5, 6);
    expect(back[1]).toBeCloseTo(50.45, 6);
    const ring: XY[] = [
      projectKm([30, 50]),
      projectKm([31, 50]),
      projectKm([31, 51]),
      projectKm([30, 51]),
    ];
    const area = polyArea([ring]);
    // Exact area on the sphere: R² · Δλ · (sin φ2 − sin φ1).
    const R = 6371.0088;
    const rad = Math.PI / 180;
    const exact = R * R * rad * (Math.sin(51 * rad) - Math.sin(50 * rad));
    expect(Math.abs(area - exact) / exact).toBeLessThan(0.002);
  });

  it('simplification keeps endpoints and drops points within tolerance', () => {
    const line: XY[] = [[0, 0], [1, 0.1], [2, -0.1], [3, 0], [3, 5]];
    expect(simplifyLine(line, 0.5)).toEqual([[0, 0], [3, 0], [3, 5]]);
  });

  it('cleans closing and repeated points', () => {
    expect(cleanRing([[0, 0], [1, 0], [1, 0], [1, 1], [0, 0]])).toEqual([[0, 0], [1, 0], [1, 1]]);
  });
});

describe('start control from the line (docs/data.md)', () => {
  it('the side holding more than half owns the province', () => {
    expect(controlFromShare(0)).toBeNull();
    expect(controlFromShare(0.1)).toBeNull();
    expect(controlFromShare(0.95)).toEqual({ owner: 'RU', controlPct: 0, greyZone: false });
  });

  it('20–80 % split is grey zone, with the minority share as control percentage', () => {
    expect(controlFromShare(0.3)).toEqual({ owner: 'UA', controlPct: 30, greyZone: true });
    expect(controlFromShare(0.7)).toEqual({ owner: 'RU', controlPct: 30, greyZone: true });
    expect(controlFromShare(0.2)).toEqual({ owner: 'UA', controlPct: 20, greyZone: true });
    expect(controlFromShare(0.81)).toEqual({ owner: 'RU', controlPct: 0, greyZone: false });
  });
});
