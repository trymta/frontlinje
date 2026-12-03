// Phase 1 gate (docs/design.md, Fase 1): every province has at least one neighbour,
// neighbourship is symmetric and the areas add up to about the area of Ukraine.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { MapData } from '../../src/sim/mapTypes';
import no from '../../src/data/i18n/no.json';
import en from '../../src/data/i18n/en.json';

const ROOT = path.resolve(import.meta.dirname, '../..');
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
const byId = new Map(map.provinces.map((p) => [p.id, p]));
/** Official area of Ukraine incl. Crimea, km². */
const UKRAINE_KM2 = 603_628;

describe('map.json', () => {
  it('has unique province ids', () => {
    expect(byId.size).toBe(map.provinces.length);
  });

  it('every province has at least one neighbour', () => {
    const lonely = map.provinces.filter((p) => p.neighbors.length === 0).map((p) => p.id);
    expect(lonely).toEqual([]);
  });

  it('neighbourship is symmetric, including the river flag', () => {
    for (const p of map.provinces)
      for (const n of p.neighbors) {
        const back = byId.get(n.id)?.neighbors.find((m) => m.id === p.id);
        expect(back, `${p.id} -> ${n.id}`).toBeDefined();
        expect(back!.river, `${p.id} <-> ${n.id}`).toBe(n.river);
        expect(n.id).not.toBe(p.id);
      }
  });

  it('the areas in Ukraine add up to the area of Ukraine (±2 %)', () => {
    const total = map.provinces.filter((p) => p.country === 'UA').reduce((s, p) => s + p.areaKm2, 0);
    expect(Math.abs(total - UKRAINE_KM2) / UKRAINE_KM2).toBeLessThan(0.02);
  });

  it('neighbours still touch after simplification (no gaps along shared borders)', () => {
    const edgeOwners = new Map<string, Set<string>>();
    for (const p of map.provinces)
      for (const poly of p.polygons)
        for (const ring of poly)
          for (let i = 0; i < ring.length; i += 2) {
            const a = `${ring[i]},${ring[i + 1]}`;
            const b = `${ring[(i + 2) % ring.length]},${ring[(i + 3) % ring.length]}`;
            const k = a < b ? `${a}|${b}` : `${b}|${a}`;
            let s = edgeOwners.get(k);
            if (!s) edgeOwners.set(k, (s = new Set()));
            s.add(p.id);
          }
    const touching = new Set<string>();
    for (const owners of edgeOwners.values()) {
      const ids = [...owners];
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) touching.add([ids[i], ids[j]].sort().join('#'));
    }
    // Pairs from different sources (e.g. OCHA vs geoBoundaries) are matched by distance, not shared edges.
    const sameSource = (a: string, b: string) => byId.get(a)!.country === byId.get(b)!.country;
    for (const p of map.provinces)
      for (const n of p.neighbors)
        if (sameSource(p.id, n.id)) expect(touching.has([p.id, n.id].sort().join('#')), `${p.id} / ${n.id}`).toBe(true);
  });

  it('provinces in Ukraine have a known oblast, a raion and a terrain', () => {
    for (const p of map.provinces.filter((x) => x.country === 'UA')) {
      expect(no[`oblast.${p.oblast}` as keyof typeof no], p.id).toBeDefined();
      expect(p.raion.length).toBeGreaterThan(0);
      expect(['plains', 'forest', 'marsh', 'urban', 'mountain']).toContain(p.terrain);
    }
  });

  it('has the 30 largest cities, each with a name in both languages', () => {
    expect(map.cities).toHaveLength(30);
    for (const c of map.cities) {
      expect(no[`city.${c.id}` as keyof typeof no], c.id).toBeDefined();
      expect(en[`city.${c.id}` as keyof typeof en], c.id).toBeDefined();
    }
  });

  it('crosses the Dnipro somewhere', () => {
    expect(map.provinces.some((p) => p.neighbors.some((n) => n.river === 'Dnipro'))).toBe(true);
  });

  it('Belarus borders Russia (Gomel–Bryansk, Mogilev and Vitebsk–Smolensk)', () => {
    const ruNeighbours = (id: string) => byId.get(id)!.neighbors.filter((n) => n.id.startsWith('ru_')).map((n) => n.id);
    expect(ruNeighbours('by_gomel').some((id) => id.startsWith('ru_bryansk_'))).toBe(true);
    expect(ruNeighbours('by_mogilev')).toContain('ru_smolensk');
    expect(ruNeighbours('by_vitebsk')).toContain('ru_smolensk');
  });

  it('borders across the Dnipro reservoirs count as Dnipro crossings', () => {
    const river = (a: string, b: string) => byId.get(a)!.neighbors.find((n) => n.id === b)?.river;
    expect(river('UA7108047', 'UA7104013')).toBe('Dnipro'); // Kremenchuk reservoir
    expect(river('UA3212013', 'UA3204007')).toBe('Dnipro'); // Kaniv reservoir (override)
    expect(river('UA1208015', 'UA2304011')).toBe('Dnipro'); // Kakhovka reservoir (override)
  });

  it('every province centre is an integer point', () => {
    for (const p of map.provinces) expect(p.center.every((v) => Number.isInteger(v)), p.id).toBe(true);
  });
});

describe('translations', () => {
  it('no and en have the same keys', () => {
    expect(Object.keys(no).sort()).toEqual(Object.keys(en).sort());
  });
});
