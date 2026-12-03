// Movement time (docs/design.md, Formler og startverdier: Bevegelse). The expected numbers
// are worked out by hand from the formula:
//   hours = distance_km / (speed × terrain × road × season × weather) × 24, river +48 h
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import fs from 'node:fs';
import path from 'node:path';
import { isqrt } from '../../src/sim/fixed';
import {
  COORD_UNITS_PER_KM,
  distanceKm10,
  legCentihours,
  localRoadFactor,
  mainRoadFactor,
  maxFactor,
  minCentihours,
  roadFactor,
  type Edge,
  seasonFactor,
  seasonOfMonth,
} from '../../src/sim/movement';
import type { Terrain } from '../../src/sim/types';
import { BALANCE } from '../../src/sim/balance';
import { UNIT_TYPE_STATS } from '../../src/sim/unitTypes';
import type { MapData } from '../../src/sim/mapTypes';

const ROOT = path.resolve(import.meta.dirname, '../..');

/** A province `km` kilometres east of the origin. */
const at = (km: number, terrain: Terrain = 'plains', roadQuality = 100) => ({
  center: [km * COORD_UNITS_PER_KM, 0] as [number, number],
  terrain,
  roadQuality,
});
const A = at(0);
/** A border with a good road across it (OSM secondary = "god vei" 1.0 in the design document). */
const GOOD: Edge = { road: 'secondary' };

describe('integer square root', () => {
  it('is the floor of the root', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 40 }), (n) => {
        const r = isqrt(n);
        return r * r <= n && (r + 1) * (r + 1) > n;
      }),
    );
    expect(isqrt(0)).toBe(0);
    expect(isqrt(1)).toBe(1);
    expect(isqrt(99)).toBe(9);
    expect(isqrt(100)).toBe(10);
  });
});

describe('distance and factors', () => {
  it('uses the map scale from map.json', () => {
    const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
    expect(map.coordUnitsPerKm).toBe(COORD_UNITS_PER_KM);
  });

  it('measures centre to centre in tenths of a km', () => {
    expect(distanceKm10(A, at(30))).toBe(300);
    expect(distanceKm10({ center: [0, 0] }, { center: [30, 40] })).toBe(50); // 3-4-5 triangle: 5 km
  });

  it('road factor: off road 0.5, poor road 0.7, good road 1.0', () => {
    expect(roadFactor(0)).toBe(5000);
    expect(roadFactor(50)).toBe(7000);
    expect(roadFactor(100)).toBe(10000);
    expect(roadFactor(75)).toBe(8500);
  });

  it('mud season in March–April and October–November, winter December–February', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => seasonOfMonth(m))).toEqual([
      'winter', 'winter', 'mud', 'mud', 'normal', 'normal', 'normal', 'normal', 'normal', 'mud', 'mud', 'winter',
    ]);
  });

  it('mud only slows the part of the move that is off road', () => {
    expect(seasonFactor('mud', 100)).toBe(10000);
    expect(seasonFactor('mud', 0)).toBe(5000);
    expect(seasonFactor('mud', 50)).toBe(7500);
    expect(seasonFactor('winter', 50)).toBe(8000);
    expect(seasonFactor('normal', 0)).toBe(10000);
  });
});

describe('time for one leg (hundredths of an hour)', () => {
  const v = 60;
  it('30 km on plains on a good road at 60 km/day takes 12 h', () => {
    expect(legCentihours(A, at(30), v, 'normal', GOOD)).toBe(1200);
  });

  it('a poor road (0.7): 30 / (60 × 0.7) × 24 = 17.14 h', () => {
    expect(legCentihours(at(0, 'plains', 50), at(30, 'plains', 50), v, 'normal', undefined)).toBe(1714);
  });

  it('marsh (0.4): 30 / (60 × 0.4) × 24 = 30 h, two and a half times plains', () => {
    expect(legCentihours(at(0, 'marsh'), at(30, 'marsh'), v, 'normal', GOOD)).toBe(3000);
  });

  it('half the distance in each province: forest to plains = 15/(60×0.7)×24 + 15/60×24 = 14.57 h', () => {
    expect(legCentihours(at(0, 'forest'), at(30), v, 'normal', GOOD)).toBe(1457);
  });

  it('terrain factors from the design document', () => {
    const t = (terrain: Terrain) => legCentihours(at(0, terrain), at(30, terrain), v, 'normal', GOOD);
    expect([t('plains'), t('forest'), t('urban'), t('mountain'), t('marsh')]).toEqual([1200, 1714, 2000, 2400, 3000]);
  });

  it('a river without a bridge adds 48 hours', () => {
    expect(legCentihours(A, at(30), v, 'normal', { ...GOOD, river: 'Dnipro' })).toBe(1200 + 4800);
    expect(BALANCE.movement.riverHoursNoBridge).toBe(48);
  });

  it('a river with a bridge or dam adds nothing', () => {
    expect(legCentihours(A, at(30), v, 'normal', { ...GOOD, river: 'Dnipro', bridge: 'Kriukiv bridge' })).toBe(1200);
  });

  it('winter (0.8): 12 h becomes 15 h', () => {
    expect(legCentihours(A, at(30), v, 'winter', GOOD)).toBe(1500);
  });

  it('mud season: no effect on a good road, 4 × slower off road, 22.86 h on a poor road', () => {
    expect(legCentihours(A, at(30), v, 'mud', GOOD)).toBe(1200);
    expect(legCentihours(at(0, 'plains', 0), at(30, 'plains', 0), v, 'mud', undefined)).toBe(4800);
    expect(legCentihours(at(0, 'plains', 50), at(30, 'plains', 50), v, 'mud', undefined)).toBe(2286);
  });

  it('main roads from OpenStreetMap: motorway and trunk 2.0, primary 1.5, secondary 1.0', () => {
    expect([mainRoadFactor('motorway'), mainRoadFactor('trunk'), mainRoadFactor('primary'), mainRoadFactor('secondary')]).toEqual([20000, 20000, 15000, 10000]);
    // 30 km on a trunk road at 60 km/day: 30 / (60 × 2) × 24 = 6 h; primary 30 / 90 × 24 = 8 h.
    expect(legCentihours(A, at(30), v, 'normal', { road: 'trunk' })).toBe(600);
    expect(legCentihours(A, at(30), v, 'normal', { road: 'primary' })).toBe(800);
  });

  it('without a main road the local roads count at most as a poor road (0.7)', () => {
    expect(localRoadFactor(100)).toBe(7000);
    expect(localRoadFactor(50)).toBe(7000);
    expect(localRoadFactor(0)).toBe(5000);
    expect(legCentihours(A, at(30), v, 'normal', undefined)).toBe(1714);
  });

  it('the mud season does not slow a move along a main road', () => {
    const q0 = at(30, 'plains', 0);
    expect(legCentihours(at(0, 'plains', 0), q0, v, 'mud', { road: 'secondary' })).toBe(1200);
    expect(legCentihours(at(0, 'plains', 0), q0, v, 'mud', undefined)).toBe(4800);
  });

  it('the main road factors above the design document are explained and logged', () => {
    expect(BALANCE.movement.roadReason).toContain('Kyiv');
    const log = fs.readFileSync(path.join(ROOT, 'CHANGELOG-balance.md'), 'utf8');
    expect(log).toMatch(new RegExp(`^\\| ${BALANCE.balanceVersion} \\|`, 'm'));
  });

  it('the best factor for the A* bound is plains on a motorway (2.0)', () => {
    expect(maxFactor()).toBe(20000);
  });

  it('slower units take longer: territorial defence on foot vs mechanised', () => {
    const mech = legCentihours(A, at(30), UNIT_TYPE_STATS.mech.speedKmDay, 'normal', undefined);
    const ter = legCentihours(A, at(30), UNIT_TYPE_STATS.territorial.speedKmDay, 'normal', undefined);
    expect(ter).toBeGreaterThan(mech);
  });

  it('the A* lower bound never exceeds the real time', () => {
    const terrain = fc.constantFrom<Terrain>('plains', 'forest', 'urban', 'mountain', 'marsh');
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5000 }),
        fc.integer({ min: -5000, max: 5000 }),
        terrain,
        terrain,
        fc.integer({ min: 0, max: 100 }),
        fc.constantFrom('normal', 'winter', 'mud') as fc.Arbitrary<'normal' | 'winter' | 'mud'>,
        fc.integer({ min: 20, max: 80 }),
        fc.constantFrom<Edge | undefined>(undefined, { road: 'motorway' }, { road: 'trunk' }, { road: 'primary' }, { road: 'secondary' }),
        (x, y, t1, t2, q, season, speed, edge) => {
          const a = { center: [0, 0] as [number, number], terrain: t1, roadQuality: q };
          const b = { center: [x, y] as [number, number], terrain: t2, roadQuality: q };
          return minCentihours(a, b, speed) <= legCentihours(a, b, speed, season, edge);
        },
      ),
    );
  });
});
