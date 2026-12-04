// Builds src/data/map.json from the raw files in data-raw/ (see data-raw/README.md).
//
//   npm run build-map
//
// Sources, in order of preference:
//   Ukraine:  data-raw/ocha/*adm3*.(geojson|json|shp)  (hromadas, OCHA COD-AB)
//             fallback: Natural Earth admin-1 (oblasts) as a placeholder map
//   Russia:   data-raw/geoboundaries/*RUS*ADM2*  for the five border oblasts (raions)
//             data-raw/geoboundaries/*RUS*ADM1*  for the rest (coarse provinces)
//             fallback: Natural Earth admin-1
//   Belarus:  data-raw/geoboundaries/*BLR*ADM1*, fallback Natural Earth admin-1
//   Rivers, lakes, coastline, cities, background land: data-raw/natural-earth/
//
// Polygons are simplified per shared arc (topology-preserving), so neighbours never get
// gaps between them. Areas are computed from the unsimplified projected geometry.

import fs from 'node:fs';
import path from 'node:path';
import * as shapefile from 'shapefile';
import polygonClipping, { type MultiPolygon as PcMulti } from 'polygon-clipping';
import {
  COORD_UNITS_PER_KM,
  PROJECTION,
  bboxOf,
  cleanRing,
  geoLines,
  geoPolygons,
  interiorPoint,
  pointInMulti,
  pointInPoly,
  polyArea,
  projectQ,
  segDist2,
  simplifyLine,
  slug,
  unprojectKm,
  type LonLat,
  type Poly,
  type XY,
} from './lib/geo';
import { OBLAST_BY_CODE, OBLAST_BY_ISO, RU_BORDER_OBLASTS, UA_OBLASTS } from './lib/oblasts';
import type { MapBridge, MapData, MapProvince, MapRiver, MapCity, FlatPolygon } from '../src/sim/mapTypes';
import type { Country, Neighbor, ProvinceLevel, RoadClass, Terrain } from '../src/sim/types';
import { computeAnchors } from './lib/anchors';
import { BALANCE } from '../src/sim/balance';
import { analyseRoads, borderBanks, drawRoads, loadRoads, ProvinceRaster, westRaster, type RiverCrossing, type RoadAnalysis, type RoadFeature } from './lib/roads';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'data-raw');
const NE = path.join(RAW, 'natural-earth');
const OUT = path.join(ROOT, 'src/data/map.json');

/** Operative map extent from chapter 27: 20–50°E, 43–58°N. */
const EXTENT = { minLon: 20, maxLon: 50, minLat: 43, maxLat: 58 };

/** Rivers whose crossing matters (docs/design.md, Kart og data). Source spellings → canonical. */
const RULE_RIVERS: Record<string, string> = {
  dnipro: 'Dnipro',
  dnieper: 'Dnipro',
  dnepr: 'Dnipro',
  desna: 'Desna',
  pripyat: 'Pripyat',
  prypyat: 'Pripyat',
  pripiat: 'Pripyat',
  donets: 'Siverskyi Donets',
  seversky_donets: 'Siverskyi Donets',
  siverskyi_donets: 'Siverskyi Donets',
  severskiy_donets: 'Siverskyi Donets',
  oskol: 'Oskil',
  oskil: 'Oskil',
  inhulets: 'Inhulets',
  ingulets: 'Inhulets',
};

/** Simplification tolerance in km by province level. */
const TOLERANCE_KM: Record<ProvinceLevel, number> = { hromada: 0.25, raion: 0.5, oblast: 1.0 };
const COARSE_TOLERANCE_KM = 2.0;

interface RawFeature {
  properties: Record<string, unknown>;
  geometry: { type: string; coordinates: unknown } | null;
}

interface SourceProvince {
  id: string;
  name: string;
  oblast: string;
  raion: string;
  raionName?: string;
  country: Country;
  level: ProvinceLevel;
  coarse: boolean;
  source: string;
  polys: Poly[];
  /** Set on the two parts of a province split at the Dnipro (see splitAtDnipro). */
  bank?: 'left' | 'right';
  /** Id of the province a split part came from (for the override files). */
  parent?: string;
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

function findFiles(dir: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findFiles(p, pattern));
    else if (pattern.test(entry.name)) out.push(p);
  }
  return out.sort();
}

async function readFeatures(file: string): Promise<RawFeature[]> {
  if (file.toLowerCase().endsWith('.shp')) {
    const source = await shapefile.open(file, undefined, { encoding: 'utf-8' });
    const features: RawFeature[] = [];
    for (;;) {
      const r = await source.read();
      if (r.done) break;
      features.push(r.value as unknown as RawFeature);
    }
    return features;
  }
  const json = JSON.parse(fs.readFileSync(file, 'utf8')) as { features: RawFeature[] };
  return json.features;
}

function prop(f: RawFeature, ...names: string[]): string {
  for (const n of names) {
    const v = f.properties[n] ?? f.properties[n.toLowerCase()] ?? f.properties[n.toUpperCase()];
    if (v !== undefined && v !== null && v !== '') return String(v);
  }
  return '';
}

function toPolys(geom: RawFeature['geometry']): Poly[] {
  const polys: Poly[] = [];
  for (const p of geoPolygons(geom)) {
    const rings = p.map((ring) => cleanRing(ring.map((c) => projectQ(c as LonLat)))).filter((r) => r.length >= 3);
    if (rings.length) polys.push(rings);
  }
  return polys;
}

function lonLatCentroid(geom: RawFeature['geometry']): LonLat {
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (const p of geoPolygons(geom)) {
    for (const c of p[0] ?? []) {
      sx += c[0];
      sy += c[1];
      n++;
    }
  }
  return n ? [sx / n, sy / n] : [0, 0];
}

function inExtent([lon, lat]: LonLat): boolean {
  return lon >= EXTENT.minLon && lon <= EXTENT.maxLon && lat >= EXTENT.minLat && lat <= EXTENT.maxLat;
}

async function loadUkraine(neAdmin1: RawFeature[]): Promise<{ provinces: SourceProvince[]; source: MapData['source'] }> {
  const ochaFiles = findFiles(path.join(RAW, 'ocha'), /adm(in)?3[^0-9]*\.(geojson|json|shp)$/i);
  const ochaAdm2 = findFiles(path.join(RAW, 'ocha'), /adm(in)?2[^0-9]*\.(geojson|json|shp)$/i)[0];
  if (ochaFiles.length) {
    const file = ochaFiles[0]!;
    console.log(`Ukraine: OCHA hromadas from ${path.relative(ROOT, file)}`);
    const provinces: SourceProvince[] = [];
    const add = (f: RawFeature, level: ProvinceLevel) => {
      const isRaion = level === 'raion';
      const id = isRaion ? prop(f, 'ADM2_PCODE', 'admin2Pcode') : prop(f, 'ADM3_PCODE', 'admin3Pcode');
      const adm1 = prop(f, 'ADM1_PCODE', 'admin1Pcode');
      const oblast = OBLAST_BY_CODE.get(adm1.slice(2, 4));
      if (!id || !oblast) {
        console.warn(`  skipped feature without known P-code: ${id || '?'} / ${adm1}`);
        return;
      }
      const raionName = prop(f, 'ADM2_EN', 'adm2_name', 'admin2Name_en');
      provinces.push({
        id,
        name: isRaion ? raionName : prop(f, 'ADM3_EN', 'adm3_name', 'admin3Name_en'),
        oblast: oblast.id,
        raion: prop(f, 'ADM2_PCODE', 'admin2Pcode') || oblast.id,
        raionName,
        country: 'UA',
        level,
        coarse: false,
        source: 'ocha',
        polys: toPolys(f.geometry),
      });
    };
    // Crimea was not part of the 2020 hromada reform: OCHA lists about 300 small village
    // councils there. Use its 10 raions instead, closer to hromada size elsewhere.
    const crimeaAsRaions = Boolean(ochaAdm2);
    for (const f of await readFeatures(file)) {
      if (crimeaAsRaions && prop(f, 'ADM1_PCODE', 'admin1Pcode') === 'UA01') continue;
      add(f, 'hromada');
    }
    if (ochaAdm2) {
      for (const f of await readFeatures(ochaAdm2)) if (prop(f, 'ADM1_PCODE', 'admin1Pcode') === 'UA01') add(f, 'raion');
    }
    return { provinces, source: 'ocha' };
  }

  console.log('Ukraine: no OCHA file in data-raw/ocha, using Natural Earth oblasts as a PLACEHOLDER map');
  const provinces: SourceProvince[] = [];
  for (const f of neAdmin1) {
    const iso = prop(f, 'iso_3166_2');
    if (!iso.startsWith('UA-')) continue;
    const oblast = OBLAST_BY_ISO.get(iso.slice(3));
    if (!oblast) continue;
    provinces.push({
      id: `UA${oblast.code}`,
      name: oblast.nameEn,
      oblast: oblast.id,
      raion: oblast.id,
      country: 'UA',
      level: 'oblast',
      coarse: false,
      source: 'natural-earth',
      polys: toPolys(f.geometry),
    });
  }
  return { provinces, source: 'natural-earth-placeholder' };
}

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/** geoBoundaries mixes English and Russian raion names: 'Пролетарский район' → 'Proletarsky'. */
export function latinRaionName(raw: string): string {
  let name = raw
    .replace(/^городской округ\s+/i, '')
    .replace(/\s+(район|городской округ)$/i, '')
    .replace(/\s+(Rayon|District|Raion)$/i, '');
  if (/[а-яё]/i.test(name)) {
    name = [...name]
      .map((ch) => {
        const lower = ch.toLowerCase();
        const t = CYR[lower];
        if (t === undefined) return ch;
        return ch === lower ? t : t.charAt(0).toUpperCase() + t.slice(1);
      })
      .join('')
      .replace(/iy\b/g, 'y')
      .replace(/yy\b/g, 'y');
  }
  return name.trim();
}

/** 'Belgorod Oblast' → 'Belgorod', 'Republic of Karelia' → 'Karelia'. */
function adm1Name(name: string): string {
  return name
    .replace(/^Republic of\s+/i, '')
    .replace(/\s+(Oblast|Krai|Republic|Autonomous Okrug.*)$/i, '')
    .trim();
}

async function loadRussiaBelarus(neAdmin1: RawFeature[]): Promise<SourceProvince[]> {
  const provinces: SourceProvince[] = [];
  const borderNeIso = new Map(Object.values(RU_BORDER_OBLASTS).map((o) => [o.neIso, o]));

  const gbRu1 = findFiles(path.join(RAW, 'geoboundaries'), /RUS.*ADM1.*\.(geojson|json|shp)$/i)[0];
  const gbRu2 = findFiles(path.join(RAW, 'geoboundaries'), /RUS.*ADM2.*\.(geojson|json|shp)$/i)[0];
  const gbBy1 = findFiles(path.join(RAW, 'geoboundaries'), /BLR.*ADM1.*\.(geojson|json|shp)$/i)[0];

  // Border oblasts at raion level when geoBoundaries ADM2 is present.
  const borderOblastPolys = new Map<string, Poly[]>();
  for (const f of neAdmin1) {
    const o = borderNeIso.get(prop(f, 'iso_3166_2'));
    if (o) borderOblastPolys.set(o.id, toPolys(f.geometry));
  }
  const haveRaions = Boolean(gbRu2);
  if (gbRu2) {
    console.log(`Russia border raions from ${path.relative(ROOT, gbRu2)}`);
    for (const f of await readFeatures(gbRu2)) {
      const polys = toPolys(f.geometry);
      if (!polys.length) continue;
      const c = interiorPoint(polys);
      const oblast = [...borderOblastPolys.entries()].find(([, p]) => pointInMulti(c, p))?.[0];
      if (!oblast) continue;
      const name = latinRaionName(prop(f, 'shapeName'));
      let rid = `ru_${oblast}_${slug(name) || slug(prop(f, 'shapeID'))}`;
      if (provinces.some((x) => x.id === rid)) rid = `${rid}_${slug(prop(f, 'shapeID')).slice(-6)}`;
      provinces.push({
        id: rid,
        name,
        oblast,
        raion: rid,
        raionName: name,
        country: 'RU',
        level: 'raion',
        coarse: false,
        source: 'geoboundaries',
        polys,
      });
    }
  }

  const addAdm1 = (features: RawFeature[], country: 'RU' | 'BY', source: string, nameOf: (f: RawFeature) => string) => {
    for (const f of features) {
      if (!inExtent(lonLatCentroid(f.geometry))) continue;
      const name = nameOf(f);
      // Kaliningrad is an exclave without land neighbours on the operative map.
      if (/kaliningrad/i.test(name)) continue;
      let id = `${country.toLowerCase()}_${slug(name)}`;
      if (provinces.some((p) => p.id === id)) id = `${id}_${slug(prop(f, 'iso_3166_2', 'shapeISO', 'shapeID'))}`;
      const isBorder = country === 'RU' && Object.values(RU_BORDER_OBLASTS).some((o) => id === `ru_${o.id}`);
      if (isBorder && haveRaions) continue;
      provinces.push({
        id,
        name,
        oblast: id.slice(3),
        raion: id,
        country,
        level: 'oblast',
        coarse: !isBorder,
        source,
        polys: toPolys(f.geometry),
      });
    }
  };

  if (gbRu1) {
    console.log(`Russia oblasts from ${path.relative(ROOT, gbRu1)}`);
    // geoBoundaries also lists the annexed Ukrainian regions as Russian (shapeISO 'NA'); skip them.
    const ru1 = (await readFeatures(gbRu1)).filter((f) => prop(f, 'shapeISO').startsWith('RU-'));
    addAdm1(ru1, 'RU', 'geoboundaries', (f) => adm1Name(prop(f, 'shapeName')));
  } else {
    addAdm1(
      neAdmin1.filter((f) => prop(f, 'adm0_a3') === 'RUS' && !prop(f, 'iso_3166_2').startsWith('UA-')),
      'RU',
      'natural-earth',
      (f) => {
        const border = borderNeIso.get(prop(f, 'iso_3166_2'));
        return border ? border.id : prop(f, 'name_en', 'name');
      },
    );
  }
  if (gbBy1) {
    console.log(`Belarus oblasts from ${path.relative(ROOT, gbBy1)}`);
    // Its own source label: the Belarus and Russia files do not share vertices, so their common
    // border has to be found by distance (nearBorders), like the borders with Ukraine.
    addAdm1(await readFeatures(gbBy1), 'BY', 'geoboundaries-blr', (f) => prop(f, 'shapeName'));
  } else {
    addAdm1(
      neAdmin1.filter((f) => prop(f, 'adm0_a3') === 'BLR'),
      'BY',
      'natural-earth',
      (f) => prop(f, 'name_en', 'name'),
    );
  }
  return provinces;
}

// ---------------------------------------------------------------------------
// Topology: shared arcs, neighbours and simplification
// ---------------------------------------------------------------------------

const pk = (p: XY) => `${p[0]},${p[1]}`;
const ek = (a: XY, b: XY) => {
  const ka = pk(a);
  const kb = pk(b);
  return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
};

interface Topology {
  /** edge key → indices of provinces that have this edge */
  edgeOwners: Map<string, number[]>;
}

function buildTopology(provs: SourceProvince[]): Topology {
  const edgeOwners = new Map<string, number[]>();
  provs.forEach((prov, i) => {
    for (const poly of prov.polys) {
      for (const ring of poly) {
        for (let j = 0; j < ring.length; j++) {
          const key = ek(ring[j]!, ring[(j + 1) % ring.length]!);
          const owners = edgeOwners.get(key);
          if (!owners) edgeOwners.set(key, [i]);
          else if (!owners.includes(i)) owners.push(i);
        }
      }
    }
  });
  return { edgeOwners };
}

/** Shared border edges between each pair of provinces, from exactly matching edges. */
function sharedEdges(provs: SourceProvince[], topo: Topology): Map<string, [XY, XY][]> {
  const pairs = new Map<string, [XY, XY][]>();
  for (const [key, owners] of topo.edgeOwners) {
    if (owners.length < 2) continue;
    const [a, b] = key.split('|').map((s) => s.split(',').map(Number) as XY) as [XY, XY];
    for (let i = 0; i < owners.length; i++) {
      for (let j = i + 1; j < owners.length; j++) {
        const pid = pairKey(provs[owners[i]!]!.id, provs[owners[j]!]!.id);
        let list = pairs.get(pid);
        if (!list) pairs.set(pid, (list = []));
        list.push([a, b]);
      }
    }
  }
  return pairs;
}

const pairKey = (a: string, b: string) => (a < b ? `${a}#${b}` : `${b}#${a}`);

/**
 * Provinces from different sources (e.g. OCHA vs geoBoundaries at the state border) do not
 * share vertices. Pairs whose borders run within `tolKm` of each other for at least
 * `minKm` are neighbours too.
 */
function nearBorders(provs: SourceProvince[], pairs: Map<string, [XY, XY][]>, tolKm: number, minKm: number) {
  const tol = tolKm * COORD_UNITS_PER_KM;
  const boxes = provs.map((p) => bboxOf(p.polys.flatMap((poly) => poly[0]!)));
  const cell = 20 * COORD_UNITS_PER_KM;
  // Grid of boundary segments per province.
  const grids = provs.map((p) => {
    const g = new Map<string, [XY, XY][]>();
    for (const poly of p.polys)
      for (const ring of poly)
        for (let j = 0; j < ring.length; j++) {
          const a = ring[j]!;
          const b = ring[(j + 1) % ring.length]!;
          const k = `${Math.floor(a[0] / cell)},${Math.floor(a[1] / cell)}`;
          let l = g.get(k);
          if (!l) g.set(k, (l = []));
          l.push([a, b]);
        }
    return g;
  });
  let added = 0;
  for (let i = 0; i < provs.length; i++) {
    for (let j = i + 1; j < provs.length; j++) {
      if (provs[i]!.source === provs[j]!.source) continue;
      const a = boxes[i]!;
      const b = boxes[j]!;
      if (a[0] > b[2] + tol || b[0] > a[2] + tol || a[1] > b[3] + tol || b[1] > a[3] + tol) continue;
      const key = pairKey(provs[i]!.id, provs[j]!.id);
      if (pairs.has(key)) continue;
      const near: [XY, XY][] = [];
      let lengthKm = 0;
      for (const [cellKey, segs] of grids[i]!) {
        const [cx, cy] = cellKey.split(',').map(Number) as [number, number];
        const candidates: [XY, XY][] = [];
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++) candidates.push(...(grids[j]!.get(`${cx + dx},${cy + dy}`) ?? []));
        if (!candidates.length) continue;
        for (const [p, q] of segs) {
          const mid: XY = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          if (candidates.some(([c, d]) => segDist2(mid, c, d) <= tol * tol)) {
            near.push([p, q]);
            lengthKm += Math.hypot(q[0] - p[0], q[1] - p[1]) / COORD_UNITS_PER_KM;
          }
        }
      }
      if (lengthKm >= minKm) {
        pairs.set(key, near);
        added++;
      }
    }
  }
  return added;
}

/** Topology-preserving simplification: every shared arc is simplified once and reused. */
function simplifyAll(provs: SourceProvince[], topo: Topology): Poly[][] {
  const tolOf = (i: number) =>
    (provs[i]!.coarse ? COARSE_TOLERANCE_KM : TOLERANCE_KM[provs[i]!.level]) * COORD_UNITS_PER_KM;
  const ownersKey = (a: XY, b: XY) => (topo.edgeOwners.get(ek(a, b)) ?? []).slice().sort((x, y) => x - y).join(',');

  const pinned = new Set<string>();
  for (let pass = 0; pass < 3; pass++) {
    const arcCache = new Map<string, XY[]>();
    const degenerateArcs: string[] = [];
    const result: Poly[][] = provs.map((prov) =>
      prov.polys.map((poly) =>
        poly.map((ring) => {
          const n = ring.length;
          const junction = ring.map((p, j) => ownersKey(ring[(j - 1 + n) % n]!, p) !== ownersKey(p, ring[(j + 1) % n]!));
          const starts = junction.flatMap((isJ, j) => (isJ ? [j] : []));
          const arcs: { pts: XY[]; key: string; reversed: boolean }[] = [];
          if (starts.length === 0) {
            // Closed arc: canonical start at the lexicographically smallest point.
            let s = 0;
            for (let j = 1; j < n; j++) if (pk(ring[j]!) < pk(ring[s]!)) s = j;
            const rot = [...ring.slice(s), ...ring.slice(0, s)];
            const fwd = [...rot, rot[0]!];
            const ck = canonicalKey(fwd);
            arcs.push({ pts: fwd, key: 'c' + ck.key, reversed: ck.reversed });
          } else {
            for (let k = 0; k < starts.length; k++) {
              const a = starts[k]!;
              const b = starts[(k + 1) % starts.length]!;
              const pts: XY[] = [];
              for (let j = a; ; j = (j + 1) % n) {
                pts.push(ring[j]!);
                if (j === b && pts.length > 1) break;
              }
              const ck = canonicalKey(pts);
              arcs.push({ pts, key: ck.key, reversed: ck.reversed });
            }
          }
          const out: XY[] = [];
          for (const arc of arcs) {
            const reversed = arc.reversed;
            let simp = arcCache.get(arc.key);
            if (!simp) {
              const base = reversed ? arc.pts.slice().reverse() : arc.pts;
              const owners = (topo.edgeOwners.get(ek(base[0]!, base[1]!)) ?? []).filter((x) => x >= 0);
              const tol = Math.min(...owners.map(tolOf));
              if (pinned.has(arc.key) || base.length <= 3) simp = base;
              else if (arc.key.startsWith('c')) {
                // Split closed arcs at the farthest point so both halves keep their shape.
                let far = 1;
                let farD = -1;
                for (let j = 1; j < base.length - 1; j++) {
                  const d = (base[j]![0] - base[0]![0]) ** 2 + (base[j]![1] - base[0]![1]) ** 2;
                  if (d > farD) {
                    farD = d;
                    far = j;
                  }
                }
                const h1 = simplifyLine(base.slice(0, far + 1), tol);
                const h2 = simplifyLine(base.slice(far), tol);
                simp = [...h1, ...h2.slice(1)];
              } else simp = simplifyLine(base, tol);
              arcCache.set(arc.key, simp);
            }
            const use = reversed ? simp.slice().reverse() : simp;
            out.push(...use.slice(0, -1));
          }
          if (out.length < 3 || Math.abs(polyArea([out])) < 1) degenerateArcs.push(...arcs.map((a) => a.key));
          return out;
        }),
      ),
    );
    if (!degenerateArcs.length || pass === 2) {
      // Rings that are degenerate even unsimplified (slivers below the 100 m grid) are dropped.
      let dropped = 0;
      const cleaned = result.map((polys) =>
        polys
          .map((poly) => poly.filter((ring, k) => {
            const ok = ring.length >= 3 && Math.abs(polyArea([ring])) >= 1;
            if (!ok) dropped++;
            return ok || k > 0 ? ok : false;
          }))
          .filter((poly) => poly.length > 0 && poly[0]!.length >= 3),
      );
      if (dropped) console.log(`  dropped ${dropped} sliver rings below the coordinate grid`);
      return cleaned;
    }
    degenerateArcs.forEach((k) => pinned.add(k));
  }
  throw new Error('unreachable');
}

/** Direction-independent key for an open arc; encodes which direction is canonical. */
function canonicalKey(pts: XY[]): { key: string; reversed: boolean } {
  const f = pk(pts[0]!) + '>' + pk(pts[pts.length - 1]!) + '>' + pts.length + '>' + pk(pts[1]!);
  const r = pk(pts[pts.length - 1]!) + '>' + pk(pts[0]!) + '>' + pts.length + '>' + pk(pts[pts.length - 2]!);
  return f <= r ? { key: f, reversed: false } : { key: r, reversed: true };
}

// ---------------------------------------------------------------------------
// Rivers, terrain, cities
// ---------------------------------------------------------------------------

interface RiverLine {
  name: string;
  rule: string | null;
  rank: 1 | 2 | 3;
  pts: XY[];
}

function loadRivers(): RiverLine[] {
  const out: RiverLine[] = [];
  for (const file of ['ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_europe.geojson']) {
    const p = path.join(NE, file);
    if (!fs.existsSync(p)) continue;
    for (const f of JSON.parse(fs.readFileSync(p, 'utf8')).features as RawFeature[]) {
      const name = prop(f, 'name_en', 'name');
      const scalerank = Number(prop(f, 'scalerank') || 10);
      for (const line of geoLines(f.geometry)) {
        if (!line.some((c) => inExtent(c))) continue;
        const rule = RULE_RIVERS[slug(name)] ?? null;
        const rank: 1 | 2 | 3 = rule === 'Dnipro' || scalerank <= 2 ? 1 : rule || scalerank <= 6 ? 2 : 3;
        out.push({ name: rule ?? name, rule, rank, pts: line.map((c) => projectQ(c)) });
      }
    }
  }
  return out;
}

/** A reservoir on a rule river (the Dnipro cascade): borders through it cross the river. */
interface Reservoir {
  river: string;
  poly: Poly;
  box: [number, number, number, number];
}

/**
 * Lakes that a rule river's lake centreline runs through. The hromada borders across the
 * Dnipro reservoirs are often far from the centreline (Kremenchuk is 20 km wide), so they
 * would otherwise not count as a river crossing.
 */
function loadReservoirs(rivers: RiverLine[]): Reservoir[] {
  const file = path.join(NE, 'ne_10m_lakes.geojson');
  if (!fs.existsSync(file)) return [];
  const out: Reservoir[] = [];
  for (const f of JSON.parse(fs.readFileSync(file, 'utf8')).features as RawFeature[]) {
    for (const lonLatPoly of geoPolygons(f.geometry)) {
      if (!lonLatPoly[0]!.some((c) => inExtent(c))) continue;
      const poly = lonLatPoly.map((ring) => ring.map((c) => projectQ(c)));
      const box = bboxOf(poly[0]!);
      const river = rivers.find(
        (r) => r.rule && r.pts.some((pt) => pt[0] >= box[0] && pt[0] <= box[2] && pt[1] >= box[1] && pt[1] <= box[3] && pointInPoly(pt, poly)),
      )?.rule;
      if (river) out.push({ river, poly, box });
    }
  }
  return out;
}

/** Share of the shared border that runs along a rule river → that river's name. */
function riverOnBorder(
  edges: [XY, XY][],
  rivers: RiverLine[],
  riverGrid: Map<string, [XY, XY, string][]>,
  reservoirs: Reservoir[] = [],
): string | undefined {
  const cell = 10 * COORD_UNITS_PER_KM;
  const tol = 3 * COORD_UNITS_PER_KM;
  const lenBy = new Map<string, number>();
  let total = 0;
  for (const [a, b] of edges) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    total += len;
    const mid: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const cx = Math.floor(mid[0] / cell);
    const cy = Math.floor(mid[1] / cell);
    let best: string | null = null;
    for (let dx = -1; dx <= 1 && !best; dx++)
      for (let dy = -1; dy <= 1 && !best; dy++)
        for (const [p, q, name] of riverGrid.get(`${cx + dx},${cy + dy}`) ?? [])
          if (segDist2(mid, p, q) <= tol * tol) {
            best = name;
            break;
          }
    if (!best)
      best =
        reservoirs.find((r) => mid[0] >= r.box[0] && mid[0] <= r.box[2] && mid[1] >= r.box[1] && mid[1] <= r.box[3] && pointInPoly(mid, r.poly))
          ?.river ?? null;
    if (best) lenBy.set(best, (lenBy.get(best) ?? 0) + len);
  }
  void rivers;
  for (const [name, len] of lenBy) if (len >= total * 0.5 && len >= 2 * COORD_UNITS_PER_KM) return name;
  return undefined;
}

interface TerrainOverrides {
  provinces?: Record<string, Terrain>;
}

function terrainRule(center: XY, density: number): Terrain {
  // Simple, documented rule; data-raw/terrain-overrides.json wins over it.
  // Proper land-cover (ESA WorldCover) comes in a later phase.
  const lonLat = unprojectQ(center);
  const [lon, lat] = lonLat;
  if (density >= 1000) return 'urban';
  if (lat < 44.85 && lon > 33.4 && lon < 35.4) return 'mountain'; // southern Crimea
  if (lat > 51.3 && lon < 31.0) return 'marsh'; // Polesia
  if ((lat > 50.7 && lon < 32.5) || (lat < 48.9 && lon < 25.2)) return 'forest'; // Polesia rim, Carpathians
  return 'plains';
}

function unprojectQ(p: XY): LonLat {
  return unprojectKm([p[0] / COORD_UNITS_PER_KM, p[1] / COORD_UNITS_PER_KM]);
}

/** Natural Earth spellings → ids in English transliteration (Navneregler, docs/design.md). */
const CITY_ID_FIXES: Record<string, string> = {
  odessa: 'odesa',
  zaporizhzhya: 'zaporizhzhia',
  kryvyy_rih: 'kryvyi_rih',
  mykolayiv: 'mykolaiv',
  khmelnytskyy: 'khmelnytskyi',
  makiyivka: 'makiivka',
  vinnytsya: 'vinnytsia',
  kirovohrad: 'kropyvnytskyi',
  kiev: 'kyiv',
};

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function flat(poly: Poly): FlatPolygon {
  return poly.map((ring) => ring.flatMap((p) => [p[0], p[1]]));
}

async function main() {
  const neAdmin1 = JSON.parse(fs.readFileSync(path.join(NE, 'ne_10m_admin_1_states_provinces.geojson'), 'utf8'))
    .features as RawFeature[];
  const ua = await loadUkraine(neAdmin1);
  const others = await loadRussiaBelarus(neAdmin1);
  const provs = [...ua.provinces, ...others].filter((p) => p.polys.length);
  console.log(`Provinces: ${ua.provinces.length} in Ukraine, ${others.length} in Russia and Belarus`);

  const rivers = loadRivers();
  const roadsFile = path.join(RAW, 'osm', 'roads.geojson');
  const roads = fs.existsSync(roadsFile) ? loadRoads(roadsFile) : [];
  splitAtDnipro(provs, dniproLine(rivers), roads);

  const topo = buildTopology(provs);
  const pairs = sharedEdges(provs, topo);
  const added = nearBorders(provs, pairs, 2.0, 2.0);
  console.log(`Neighbour pairs: ${pairs.size} (${added} found by distance across sources)`);

  const simplified = simplifyAll(provs, topo);

  const riverGrid = new Map<string, [XY, XY, string][]>();
  const cell = 10 * COORD_UNITS_PER_KM;
  for (const r of rivers) {
    if (!r.rule) continue;
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const a = r.pts[i]!;
      const b = r.pts[i + 1]!;
      const x0 = Math.floor(Math.min(a[0], b[0]) / cell);
      const x1 = Math.floor(Math.max(a[0], b[0]) / cell);
      const y0 = Math.floor(Math.min(a[1], b[1]) / cell);
      const y1 = Math.floor(Math.max(a[1], b[1]) / cell);
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++) {
          const k = `${x},${y}`;
          let l = riverGrid.get(k);
          if (!l) riverGrid.set(k, (l = []));
          l.push([a, b, r.rule]);
        }
    }
  }

  // Cities (Natural Earth populated places) for population, labels and terrain.
  const placesFile = path.join(NE, 'ne_10m_populated_places_simple.geojson');
  const places = (JSON.parse(fs.readFileSync(placesFile, 'utf8')).features as RawFeature[])
    .map((f) => {
      const c = (f.geometry?.coordinates ?? [0, 0]) as LonLat;
      return { name: prop(f, 'name_en', 'name'), pop: Number(prop(f, 'pop_max') || 0), lonLat: c, xy: projectQ(c) };
    })
    .filter((p) => inExtent(p.lonLat));

  const overridesFile = path.join(RAW, 'terrain-overrides.json');
  const overrides: TerrainOverrides = fs.existsSync(overridesFile)
    ? (JSON.parse(fs.readFileSync(overridesFile, 'utf8')) as TerrainOverrides)
    : {};

  const reservoirs = loadReservoirs(rivers);
  console.log(`Reservoirs on rule rivers: ${reservoirs.length} (${[...new Set(reservoirs.map((r) => r.river))].join(', ')})`);
  // data-raw/river-overrides.json flags crossings the automatic check misses.
  const riverOverridesFile = path.join(RAW, 'river-overrides.json');
  const riverOverrides = new Map<string, string>();
  const riverOverridesJson = fs.existsSync(riverOverridesFile)
    ? (JSON.parse(fs.readFileSync(riverOverridesFile, 'utf8')) as { pairs: { a: string; b: string; river: string }[]; dniproBanks?: Record<string, 'west' | 'east'> })
    : { pairs: [] };
  if (riverOverridesJson)
    for (const o of riverOverridesJson.pairs) {
      if (!pairs.has(pairKey(o.a, o.b))) throw new Error(`river-overrides.json: ${o.a} and ${o.b} are not neighbours`);
      riverOverrides.set(pairKey(o.a, o.b), o.river);
    }
  const riverByPair = new Map<string, string>();
  for (const [key, edges] of pairs) {
    const river = riverOverrides.get(key) ?? riverOnBorder(edges, rivers, riverGrid, reservoirs);
    if (river) riverByPair.set(key, river);
  }

  // Province raster for the bank test and the roads.
  const uaBox = bboxOf(provs.filter((p) => p.country === 'UA').flatMap((p) => p.polys.map((poly) => poly[0]!)).flat());
  const margin = 150 * COORD_UNITS_PER_KM;
  const raster = new ProvinceRaster(
    provs.map((p) => p.polys),
    [uaBox[0] - margin, uaBox[1] - margin, uaBox[2] + margin, uaBox[3] + margin],
  );
  const idIndex = new Map(provs.map((p, i) => [p.id, i]));

  // Dnipro banks. The land within a few km on each side of a border is tested against the
  // Dnipro line: if the two sides are on opposite banks, the border is a Dnipro crossing,
  // whatever its shape; a Dnipro flag where both sides are on the same bank is dropped. This
  // also handles provinces that span both banks (Kyiv, Kremenchuk, Kherson, ...).
  const dniproOpposite = new Set<string>();
  const line = dniproLine(rivers);
  if (line.length) {
    const west = westRaster(raster, line);
    let bankAdded = 0;
    let bankDropped = 0;
    for (const [key, edges] of pairs) {
      const [a, b] = key.split('#') as [string, string];
      const nearLine = edges.some(([p]) => segDistToLine2(p, line) < (15 * COORD_UNITS_PER_KM) ** 2);
      if (!nearLine) continue;
      const s = borderBanks(raster, west, edges, idIndex.get(a)!, idIndex.get(b)!, BANK_DEPTH_KM);
      if (!s) continue;
      const opposite = Math.abs(s[0] - s[1]) >= 0.5 && (s[0] - 0.5) * (s[1] - 0.5) < 0;
      if (opposite) {
        dniproOpposite.add(key);
        if (riverByPair.get(key) !== 'Dnipro') bankAdded++;
        riverByPair.set(key, 'Dnipro');
      } else if (riverByPair.get(key) === 'Dnipro' && Math.abs(s[0] - s[1]) < 0.2) {
        riverByPair.delete(key);
        bankDropped++;
      }
    }
    console.log(`Dnipro banks: ${dniproOpposite.size} borders between opposite banks (${bankAdded} added), ${bankDropped} flags dropped`);
    // A province with land on both banks and no road across the river inside it belongs to
    // its larger bank: its borders with provinces on the other bank are Dnipro crossings.
    // (Mostly the coarse river line cutting a hromada on a reservoir shore; also Ochakiv,
    // whose hromada includes the Kinburn spit across the estuary.)
    const westShare = westShares(raster, west, provs.length);
    const bankOverride = riverOverridesJson.dniproBanks ?? {};
    const bankOf = (i: number) => {
      const o = bankOverride[provs[i]!.id];
      return o ? (o === 'west' ? -1 : 1) : westShare[i]! >= 0.5 ? -1 : 1;
    };
    const inside = roads.length ? internalCrossings(roads, raster, line) : new Map<number, string>();
    let majority = 0;
    for (let i = 0; i < provs.length; i++) {
      const w = westShare[i]!;
      if (!(w >= 0.1 && w <= 0.9) || provs[i]!.country !== 'UA') continue;
      const c = inside.get(i);
      if (c) {
        console.log(`  On both banks: ${provs[i]!.name}, crossing inside (${c})`);
        continue;
      }
      for (const key of pairs.keys()) {
        const [a, b] = key.split('#') as [string, string];
        const other = a === provs[i]!.id ? b : b === provs[i]!.id ? a : null;
        if (!other) continue;
        const j = idIndex.get(other)!;
        if (westShare[j]! < 0 || bankOf(j) === bankOf(i) || dniproOpposite.has(key)) continue;
        dniproOpposite.add(key);
        riverByPair.set(key, 'Dnipro');
        majority++;
      }
    }
    console.log(`Dnipro banks: ${majority} more crossings from provinces on both banks without a road across inside`);
  }

  // Main roads and bridges from OpenStreetMap (data-raw/osm/roads.geojson).
  let roadInfo: RoadAnalysis = { edgeRoad: new Map(), edgeBridge: new Map(), edgeCrossings: new Map(), roadKm: new Map() };
  if (roads.length) {
    roadInfo = analyseRoads({
      roads,
      ids: provs.map((p) => p.id),
      raster,
      pairKey,
      isNeighbour: (k) => pairs.has(k),
      riverOf: (k) => riverByPair.get(k),
      opposite: (k) => dniproOpposite.has(k),
    });
    const bridged = [...riverByPair.keys()].filter((k) => roadInfo.edgeRoad.has(k));
    console.log(`Roads: ${roads.length} parts, ${roadInfo.edgeRoad.size} borders with a main road, ${bridged.length} of ${riverByPair.size} river borders bridged`);
    const nameOf = (id: string) => provs[idIndex.get(id)!]!.name;
    for (const k of bridged.filter((k) => riverByPair.get(k) === 'Dnipro').sort()) {
      const [a, b] = k.split('#') as [string, string];
      console.log(`  Dnipro crossing ${nameOf(a)} – ${nameOf(b)}: ${roadInfo.edgeBridge.get(k) || '(unnamed)'} (${roadInfo.edgeRoad.get(k)})`);
    }
  } else console.log('Roads: data-raw/osm/roads.geojson missing, no roads or bridges (run scripts/fetch-osm-roads.py)');

  const bridges = buildBridges(riverByPair, roadInfo);
  const bridgesByPair = new Map<string, string[]>();
  for (const br of bridges) {
    const k = pairKey(br.a, br.b);
    bridgesByPair.set(k, [...(bridgesByPair.get(k) ?? []), br.id]);
  }
  console.log(`Bridges: ${bridges.length} on ${bridgesByPair.size} river borders`);
  for (const br of bridges.filter((b) => b.river === 'Dnipro'))
    console.log(`  ${br.id}: ${br.osmName || '(unnamed)'} (${br.road}) ${provs[idIndex.get(br.a)!]!.name} – ${provs[idIndex.get(br.b)!]!.name}`);

  const neighborsOf = new Map<string, Neighbor[]>();
  for (const key of pairs.keys()) {
    const [a, b] = key.split('#') as [string, string];
    const river = riverByPair.get(key);
    const road = roadInfo.edgeRoad.get(key);
    const onBridges = river && road ? bridgesByPair.get(key) : undefined;
    const add = (x: string, y: string) => {
      let l = neighborsOf.get(x);
      if (!l) neighborsOf.set(x, (l = []));
      l.push({ id: y, ...(river ? { river } : {}), ...(road ? { road } : {}), ...(onBridges ? { bridges: [...onBridges] } : {}) });
    };
    add(a, b);
    add(b, a);
  }

  // Crossings over water that is not a shared border (the Kerch bridge).
  const extraFile = path.join(RAW, 'extra-crossings.json');
  if (fs.existsSync(extraFile)) {
    type Extra = { id: string; kind: 'bridge' | 'dam'; a: string; b: string; river: string; road: RoadClass; lonLat: LonLat; osmName: string };
    for (const x of (JSON.parse(fs.readFileSync(extraFile, 'utf8')) as { crossings: Extra[] }).crossings) {
      if (!idIndex.has(x.a) || !idIndex.has(x.b)) throw new Error(`extra-crossings.json: unknown province in ${x.id}`);
      if (pairs.has(pairKey(x.a, x.b))) throw new Error(`extra-crossings.json: ${x.a} and ${x.b} are already neighbours`);
      const [a, b] = x.a < x.b ? [x.a, x.b] : [x.b, x.a];
      const [px, py] = projectQ(x.lonLat);
      bridges.push({ id: x.id, kind: x.kind, river: x.river, a, b, x: px, y: py, road: x.road, osmName: x.osmName });
      for (const [p, q] of [[a, b], [b, a]] as const) {
        let l = neighborsOf.get(p);
        if (!l) neighborsOf.set(p, (l = []));
        l.push({ id: q, river: x.river, road: x.road, bridges: [x.id] });
      }
      console.log(`Extra crossing: ${x.id} ${x.a} – ${x.b}`);
    }
  }

  const provinceOfPoint = (xy: XY): string | null => provs.find((p) => pointInMulti(xy, p.polys))?.id ?? null;
  const popBy = new Map<string, number>();
  const cityProvince = new Map<string, string | null>();
  for (const pl of places) {
    const id = provinceOfPoint(pl.xy);
    cityProvince.set(pl.name, id);
    if (id) popBy.set(id, (popBy.get(id) ?? 0) + pl.pop);
  }

  const centersFile = path.join(RAW, 'center-overrides.json');
  const centerOverrides: Record<string, LonLat> = fs.existsSync(centersFile)
    ? (JSON.parse(fs.readFileSync(centersFile, 'utf8')) as { centers: Record<string, LonLat> }).centers
    : {};
  const provinces: MapProvince[] = provs.map((p, i) => {
    const areaKm2 = p.polys.reduce((s, poly) => s + polyArea(poly), 0) / (COORD_UNITS_PER_KM * COORD_UNITS_PER_KM);
    const override = centerOverrides[p.id];
    const center = override ? projectQ(override) : interiorPoint(simplified[i]!);
    if (override && !pointInMulti(center, p.polys)) throw new Error(`center-overrides.json: ${p.id} centre is outside the province`);
    const population = popBy.get(p.id) ?? 0;
    const terrain = overrides.provinces?.[p.id] ?? (p.parent ? overrides.provinces?.[p.parent] : undefined) ?? terrainRule(center, population / Math.max(areaKm2, 1));
    const neighbors = (neighborsOf.get(p.id) ?? []).sort((x, y) => (x.id < y.id ? -1 : 1));
    return {
      id: p.id,
      name: p.name,
      oblast: p.oblast,
      raion: p.raion,
      ...(p.raionName ? { raionName: p.raionName } : {}),
      country: p.country,
      level: p.level,
      ...(p.bank ? { bank: p.bank } : {}),
      terrain,
      areaKm2: Math.round(areaKm2 * 10) / 10,
      population,
      neighbors,
      victoryPoints: 0,
      hasRail: false,
      roadQuality: roadQualityOf(roadInfo.roadKm.get(p.id), areaKm2, roads.length > 0),
      factoryIds: [],
      polygons: simplified[i]!.map(flat),
      center: [Math.round(center[0]), Math.round(center[1])],
    };
  });

  // Merge provinces that came in several features (same id) is not expected; guard it.
  const ids = new Set<string>();
  for (const p of provinces) {
    if (ids.has(p.id)) throw new Error(`duplicate province id ${p.id}`);
    ids.add(p.id);
  }

  const uaPolys = provs.filter((p) => p.country === 'UA').flatMap((p) => p.polys);
  const bounds = bboxOf(uaPolys.flatMap((poly) => poly[0]!));

  // The 30 largest cities in Ukraine get labels.
  const cities: MapCity[] = places
    .filter((pl) => pointInMulti(pl.xy, uaPolys))
    .sort((a, b) => b.pop - a.pop)
    .slice(0, 30)
    .map((pl) => ({
      id: CITY_ID_FIXES[slug(pl.name)] ?? slug(pl.name),
      population: pl.pop,
      x: pl.xy[0],
      y: pl.xy[1],
      provinceId: cityProvince.get(pl.name) ?? null,
    }));

  const view = [bounds[0] - 6000, bounds[1] - 5000, bounds[2] + 6000, bounds[3] + 5000] as const;
  const inView = (pts: XY[]) => pts.some((p) => p[0] > view[0] && p[0] < view[2] && p[1] > view[1] && p[1] < view[3]);

  const mapRivers: MapRiver[] = rivers
    .filter((r) => inView(r.pts))
    .map((r) => ({
      name: r.name,
      rank: r.rank,
      points: simplifyLine(r.pts, 0.4 * COORD_UNITS_PER_KM).flatMap((p) => [p[0], p[1]]),
    }));

  const lakes: FlatPolygon[] = [];
  for (const f of JSON.parse(fs.readFileSync(path.join(NE, 'ne_10m_lakes.geojson'), 'utf8')).features as RawFeature[]) {
    for (const poly of toPolys(f.geometry)) {
      if (!inView(poly[0]!)) continue;
      lakes.push(flat(poly.map((ring) => closedSimplify(ring, 0.3 * COORD_UNITS_PER_KM))));
    }
  }

  const coastline: number[][] = [];
  for (const f of JSON.parse(fs.readFileSync(path.join(NE, 'ne_10m_coastline.geojson'), 'utf8')).features as RawFeature[]) {
    for (const line of geoLines(f.geometry)) {
      const pts = line.map((c) => projectQ(c));
      if (!inView(pts)) continue;
      coastline.push(simplifyLine(pts, 0.4 * COORD_UNITS_PER_KM).flatMap((p) => [p[0], p[1]]));
    }
  }

  const land: MapData['land'] = [];
  for (const f of JSON.parse(fs.readFileSync(path.join(NE, 'ne_10m_admin_0_countries.geojson'), 'utf8')).features as RawFeature[]) {
    const iso = prop(f, 'ADM0_A3', 'adm0_a3');
    const polys = toPolys(f.geometry).filter((poly) => inView(poly[0]!));
    if (!polys.length) continue;
    land.push({ country: iso, polygons: polys.map((poly) => flat(poly.map((ring) => closedSimplify(ring, 2 * COORD_UNITS_PER_KM)))) });
  }

  const map: MapData = {
    version: 1,
    source: ua.source,
    projection: { ...PROJECTION },
    coordUnitsPerKm: COORD_UNITS_PER_KM,
    bounds,
    provinces,
    rivers: mapRivers,
    bridges,
    roads: drawRoads(roads, ['motorway', 'trunk', 'primary'], 0.5, 0.3, inView),
    lakes,
    coastline,
    land,
    cities,
    estimates: [
      'provinces[].population: sum of Natural Earth populated places inside the province, not a census',
      'provinces[].terrain: simple rule in scripts/build-map.ts until land cover data is added',
      'provinces[].hasRail: default until OpenStreetMap rail data is added (phase 5)',
      'provinces[].roadQuality: weighted density of OpenStreetMap main roads, scaled by a rule in scripts/build-map.ts',
      ...(ua.source === 'natural-earth-placeholder' ? ['provinces: Ukraine at oblast level, placeholder until OCHA COD-AB hromadas are in data-raw/ocha'] : []),
    ],
    attribution: [
      'Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.',
      ...(roads.length ? ['Roads and bridges © OpenStreetMap contributors (ODbL), via Overture Maps.'] : []),
      ...(ua.source === 'ocha' ? ['Ukraine administrative boundaries: OCHA COD-AB (CC BY-IGO).'] : []),
      ...(others.some((o) => o.source.startsWith('geoboundaries')) ? ['geoBoundaries (CC BY 4.0), Runfola et al. 2020.'] : []),
    ],
  };

  // Anchor points for battalions (docs/kamp.md, ProvinceAnchors).
  const anchors = computeAnchors({ map, frontWidth: BALANCE.combat.frontWidth });
  for (const p of map.provinces) p.anchors = anchors.get(p.id)!;

  fs.writeFileSync(OUT, JSON.stringify(map));
  const totalUa = provinces.filter((p) => p.country === 'UA').reduce((s, p) => s + p.areaKm2, 0);
  const noNeighbors = provinces.filter((p) => !p.neighbors.length).map((p) => p.id);
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB`);
  console.log(`Ukraine area: ${Math.round(totalUa)} km² (official 603 628 km²)`);
  console.log(`River borders: ${provinces.reduce((s, p) => s + p.neighbors.filter((n) => n.river).length, 0) / 2}`);
  if (noNeighbors.length) console.log(`Provinces without neighbours: ${noNeighbors.join(', ')}`);
  void UA_OBLASTS;
}

/**
 * The Dnipro as one line from north to south: the Natural Earth pieces chained end to end,
 * starting at the northernmost end. Per province: -1 west bank, 1 east bank, 0 both
 * (or outside the raster). A province counts as one bank when 95 % of it is on that side.
 */
/**
 * The Dnipro from the Dnipro–Bug estuary's mouth (Kinburn strait) into the Black Sea. Natural
 * Earth ends the river at Kherson; the bank test needs the line to reach the sea.
 */
const DNIPRO_ESTUARY: LonLat[] = [
  [32.4, 46.58],
  [32.0, 46.57],
  [31.55, 46.57],
  [31.5, 46.3],
];

/**
 * The Dnipro as one line from north to south: the Natural Earth pieces chained end to end
 * (each time to the nearest free end within 30 km), keeping the longest chain, then the
 * estuary out to the sea.
 */
function dniproLine(rivers: RiverLine[]): XY[] {
  const pieces = rivers.filter((r) => r.rule === 'Dnipro').map((r) => r.pts);
  if (!pieces.length) return [];
  const ends = pieces.flatMap((pts, i) => [
    { i, rev: false, p: pts[0]! },
    { i, rev: true, p: pts[pts.length - 1]! },
  ]);
  const chain = (start: (typeof ends)[number]): XY[] => {
    const used = new Set<number>([start.i]);
    const line: XY[] = start.rev ? [...pieces[start.i]!].reverse() : [...pieces[start.i]!];
    for (;;) {
      const end = line[line.length - 1]!;
      let best: { i: number; rev: boolean; d: number } | null = null;
      for (const e of ends) {
        if (used.has(e.i)) continue;
        const d = Math.hypot(e.p[0] - end[0], e.p[1] - end[1]);
        if (!best || d < best.d) best = { i: e.i, rev: e.rev, d };
      }
      if (!best || best.d > 30 * COORD_UNITS_PER_KM) return line;
      used.add(best.i);
      line.push(...(best.rev ? [...pieces[best.i]!].reverse() : pieces[best.i]!));
    }
  };
  let line: XY[] = [];
  for (const e of ends) {
    const c = chain(e);
    if (c.length > line.length) line = c;
  }
  // North to south.
  if (line[0]![1] < line[line.length - 1]![1]) line.reverse();
  return [...line, ...DNIPRO_ESTUARY.map((c) => projectQ(c))];
}

/** Share of each province's land west of the Dnipro line (-1 if outside the raster). */
function westShares(raster: ProvinceRaster, west: ProvinceRaster, n: number): Float64Array {
  const cnt = new Int32Array(n * 2);
  for (let i = 0; i < raster.data.length; i++) {
    const idx = raster.data[i]!;
    if (idx < 0) continue;
    cnt[idx * 2 + 1] = cnt[idx * 2 + 1]! + 1;
    if (west.data[i] === 0) cnt[idx * 2] = cnt[idx * 2]! + 1;
  }
  const out = new Float64Array(n).fill(-1);
  for (let i = 0; i < n; i++) if (cnt[i * 2 + 1]) out[i] = cnt[i * 2]! / cnt[i * 2 + 1]!;
  return out;
}

/** Roads that cross the Dnipro line inside one province: province index → road name or class. */
function internalCrossings(roads: RoadFeature[], raster: ProvinceRaster, line: XY[]): Map<number, string> {
  const out = new Map<number, string>();
  const box = bboxOf(line);
  for (const r of roads) {
    for (let i = 1; i < r.pts.length; i++) {
      const p = r.pts[i - 1]!;
      const q = r.pts[i]!;
      if (Math.max(p[0], q[0]) < box[0] || Math.min(p[0], q[0]) > box[2] || Math.max(p[1], q[1]) < box[1] || Math.min(p[1], q[1]) > box[3]) continue;
      for (let k = 1; k < line.length; k++) {
        if (!crosses(p, q, line[k - 1]!, line[k]!)) continue;
        const a = raster.at(p);
        if (a >= 0 && a === raster.at(q) && !out.has(a)) out.set(a, r.name ?? r.cls);
      }
    }
  }
  return out;
}

function crosses(p: XY, q: XY, a: XY, b: XY): boolean {
  const o = (u: XY, v: XY, w: XY) => Math.sign((v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]));
  return o(p, q, a) !== o(p, q, b) && o(a, b, p) !== o(a, b, q);
}

/** Road crossings of one river border closer than this are one bridge (both carriageways, ramps). */
const BRIDGE_CLUSTER_KM = 0.8;

/**
 * Bridges and dams as objects (chapter 5 and 62): every cluster of road crossings on a river
 * border is one bridge, placed where the road crosses. Known bridges get a fixed id and a
 * name from data-raw/bridge-names.json (matched on the OSM name); the rest are numbered per
 * river from north to south.
 */
function buildBridges(riverByPair: Map<string, string>, roads: RoadAnalysis): MapBridge[] {
  const namesFile = path.join(RAW, 'bridge-names.json');
  type Known = { osm: string[]; id: string; province?: string; kind?: 'bridge' | 'dam' };
  const known: Known[] = fs.existsSync(namesFile) ? (JSON.parse(fs.readFileSync(namesFile, 'utf8')) as { bridges: Known[] }).bridges : [];
  const RANK: Record<string, number> = { secondary: 1, primary: 2, trunk: 3, motorway: 4 };
  const raw: Omit<MapBridge, 'id'>[] = [];
  for (const key of [...roads.edgeCrossings.keys()].sort()) {
    const river = riverByPair.get(key);
    if (!river) continue;
    const [a, b] = key.split('#') as [string, string];
    const clusters: RiverCrossing[][] = [];
    const all = roads.edgeCrossings.get(key)!;
    const onBridges = all.filter((c) => c.onBridge);
    for (const c of onBridges.length ? onBridges : all) {
      const near = clusters.find((cl) => cl.some((d) => Math.hypot(d.p[0] - c.p[0], d.p[1] - c.p[1]) <= BRIDGE_CLUSTER_KM * COORD_UNITS_PER_KM));
      if (near) near.push(c);
      else clusters.push([c]);
    }
    for (const cl of clusters) {
      const best = cl.reduce((x, y) => (RANK[y.cls]! > RANK[x.cls]! ? y : x));
      const names = cl.map((c) => c.name).filter(Boolean);
      const osmName = names.find((n) => /міст|дамба|гребл|ГЕС|bridge|мост/i.test(n)) ?? names[0] ?? '';
      const x = Math.round(cl.reduce((s2, c) => s2 + c.p[0], 0) / cl.length);
      const y = Math.round(cl.reduce((s2, c) => s2 + c.p[1], 0) / cl.length);
      raw.push({ river, a, b, x, y, road: best.cls, osmName, kind: /дамба|гребл|ГЕС/i.test(osmName) ? 'dam' : 'bridge' });
    }
  }
  // North to south (larger y is further north), then west to east, for stable numbering.
  raw.sort((p, q) => q.y - p.y || p.x - q.x);
  const used = new Set<string>();
  const perRiver = new Map<string, number>();
  const out: MapBridge[] = [];
  for (const r of raw) {
    const k = known.find(
      (kb) =>
        !used.has(kb.id) &&
        (!kb.province || kb.province === r.a || kb.province === r.b) &&
        kb.osm.some((n) => (n === '' ? r.osmName === '' : r.osmName.toLowerCase().includes(n.toLowerCase()))),
    );
    let id = k ? k.id : '';
    if (!id) {
      const n = (perRiver.get(r.river) ?? 0) + 1;
      perRiver.set(r.river, n);
      id = `inf_br_${slug(r.river)}_${n}`;
    }
    used.add(id);
    out.push({ id, ...r, ...(k?.kind ? { kind: k.kind } : {}) });
  }
  return out;
}

/** A part of a split province smaller than this stays with the other part. */
const SPLIT_MIN_KM2 = 2;

/**
 * Hromadas with land on both banks of the Dnipro and a road across the river inside them
 * (Kyiv, Dnipro, Zaporizhzhia, Kremenchuk, Kherson, and the dams at Vyshhorod, Kaniv and Nova
 * Kakhovka) are split along the Dnipro line into one province per bank. The bridges inside them
 * then lie on a border between two provinces, like every other crossing, so a blown bridge
 * closes the river there too. The larger part keeps the id; the other part gets the suffix
 * _lb (left bank, east) or _rb (right bank, west).
 *
 * The cut adds vertices where it meets the outer border; those are inserted into the
 * neighbours' rings too, so the shared borders still match exactly.
 */
function splitAtDnipro(provs: SourceProvince[], line: XY[], roads: RoadFeature[]): void {
  if (!line.length || !roads.length) return;
  const uaBox = bboxOf(provs.filter((p) => p.country === 'UA').flatMap((p) => p.polys.map((poly) => poly[0]!)).flat());
  const margin = 150 * COORD_UNITS_PER_KM;
  const raster = new ProvinceRaster(provs.map((p) => p.polys), [uaBox[0] - margin, uaBox[1] - margin, uaBox[2] + margin, uaBox[3] + margin]);
  const west = westRaster(raster, line);
  const shares = westShares(raster, west, provs.length);
  const inside = internalCrossings(roads, raster, line);
  const westPoly = westPolygon(line);
  const toPc = (polys: Poly[]): PcMulti => polys.map((poly) => poly.map((ring) => ring.map((p) => [p[0], p[1]] as [number, number])));
  const fromPc = (m: PcMulti): Poly[] =>
    m
      .map((poly) => poly.map((ring) => cleanRing(ring.map((p) => [Math.round(p[0]), Math.round(p[1])] as XY))).filter((r) => r.length >= 3))
      .filter((poly) => poly.length > 0 && Math.abs(polyArea(poly)) >= 1);

  // Edge → rings that have it, for inserting the new vertices into the neighbours.
  const ringsByEdge = new Map<string, XY[][]>();
  for (const p of provs)
    for (const poly of p.polys)
      for (const ring of poly)
        for (let j = 0; j < ring.length; j++) {
          const k = ek(ring[j]!, ring[(j + 1) % ring.length]!);
          const l = ringsByEdge.get(k);
          if (l) l.push(ring);
          else ringsByEdge.set(k, [ring]);
        }

  const added: SourceProvince[] = [];
  for (let i = 0; i < provs.length; i++) {
    const prov = provs[i]!;
    const w = shares[i]!;
    const crossing = inside.get(i);
    if (prov.country !== 'UA' || !crossing || !(w > 0.01 && w < 0.99)) continue;
    const westPart = fromPc(polygonClipping.intersection(toPc(prov.polys), westPoly));
    const eastPart = fromPc(polygonClipping.difference(toPc(prov.polys), westPoly));
    const areaW = westPart.reduce((s, poly) => s + polyArea(poly), 0) / COORD_UNITS_PER_KM ** 2;
    const areaE = eastPart.reduce((s, poly) => s + polyArea(poly), 0) / COORD_UNITS_PER_KM ** 2;
    if (Math.min(areaW, areaE) < SPLIT_MIN_KM2) {
      console.log(`  Not split: ${prov.name} (${areaW.toFixed(1)} km² west, ${areaE.toFixed(1)} km² east)`);
      continue;
    }
    // New vertices on the old outer border go into the neighbours' rings as well.
    const oldPts = new Set(prov.polys.flatMap((poly) => poly.flatMap((ring) => ring.map(pk))));
    const oldEdges: [XY, XY][] = prov.polys.flatMap((poly) => poly.flatMap((ring) => ring.map((p, j) => [p, ring[(j + 1) % ring.length]!] as [XY, XY])));
    for (const part of [westPart, eastPart])
      for (const poly of part)
        for (const ring of poly)
          for (const x of ring) {
            if (oldPts.has(pk(x))) continue;
            let best: [XY, XY] | null = null;
            let bestD = 2.25; // within 1.5 units (150 m) of an old edge
            for (const [a, b] of oldEdges) {
              const d = segDist2(x, a, b);
              if (d < bestD) {
                bestD = d;
                best = [a, b];
              }
            }
            if (!best) continue;
            for (const r of ringsByEdge.get(ek(best[0], best[1])) ?? []) {
              for (let j = 0; j < r.length; j++) {
                const a = r[j]!;
                const b = r[(j + 1) % r.length]!;
                if (ek(a, b) !== ek(best[0], best[1])) continue;
                r.splice(j + 1, 0, x);
                break;
              }
            }
            oldPts.add(pk(x));
            // The old edge is now two edges; later points on it must find the right half.
            const idx = oldEdges.findIndex(([a, b]) => a === best![0] && b === best![1]);
            oldEdges.splice(idx, 1, [best[0], x], [x, best[1]]);
            const l1 = ringsByEdge.get(ek(best[0], best[1])) ?? [];
            ringsByEdge.delete(ek(best[0], best[1]));
            ringsByEdge.set(ek(best[0], x), [...(ringsByEdge.get(ek(best[0], x)) ?? []), ...l1]);
            ringsByEdge.set(ek(x, best[1]), [...(ringsByEdge.get(ek(x, best[1])) ?? []), ...l1]);
          }
    const westMain = areaW >= areaE;
    const make = (polys: Poly[], bank: 'left' | 'right', keep: boolean): SourceProvince => ({
      ...prov,
      id: keep ? prov.id : `${prov.id}_${bank === 'left' ? 'lb' : 'rb'}`,
      bank,
      parent: prov.id,
      polys,
    });
    provs[i] = make(westMain ? westPart : eastPart, westMain ? 'right' : 'left', true);
    added.push(make(westMain ? eastPart : westPart, westMain ? 'left' : 'right', false));
    console.log(`  Split at the Dnipro: ${prov.name} (${areaW.toFixed(1)} km² right bank, ${areaE.toFixed(1)} km² left bank; ${crossing})`);
  }
  provs.push(...added);
}

/** The land west of the Dnipro line as a polygon (as in westRaster). */
function westPolygon(line: XY[]): PcMulti {
  const far = 1e6;
  const north = line[0]!;
  const south = line[line.length - 1]!;
  const ring: [number, number][] = [[north[0], far], ...line.map((p) => [p[0], p[1]] as [number, number]), [south[0], -far], [-far, -far], [-far, far]];
  return [[ring]];
}

/** Depth of the strip on each side of a border that the bank test looks at. */
const BANK_DEPTH_KM = 3;

/** Squared distance from a point to the nearest segment of a line. */
function segDistToLine2(p: XY, line: XY[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) best = Math.min(best, segDist2(p, line[i - 1]!, line[i]!));
  return best;
}

/**
 * roadQuality 0–100 from the main road km in a province: motorway and trunk count 3, primary 2,
 * secondary 1, per km². 0.6 weighted km per km² or more is 100. Without road data: 50.
 */
function roadQualityOf(km: Record<string, number> | undefined, areaKm2: number, haveRoads: boolean): number {
  if (!haveRoads) return 50;
  if (!km) return 0;
  const w = 3 * (km.motorway ?? 0) + 3 * (km.trunk ?? 0) + 2 * (km.primary ?? 0) + (km.secondary ?? 0);
  return Math.min(100, Math.round((w / Math.max(areaKm2, 1) / 0.6) * 100));
}

function closedSimplify(ring: XY[], tol: number): XY[] {
  if (ring.length < 8) return ring;
  const half = Math.floor(ring.length / 2);
  const a = simplifyLine(ring.slice(0, half + 1), tol);
  const b = simplifyLine([...ring.slice(half), ring[0]!], tol);
  const out = [...a, ...b.slice(1, -1)];
  return out.length >= 3 ? out : ring;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
