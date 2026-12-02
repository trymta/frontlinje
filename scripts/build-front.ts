// Writes src/data/front/<date>.geojson from the hand-drawn lines in scripts/lib/front-sources.ts
// and prints the Russian-held share per oblast next to the table in docs/data.md.
//
//   npm run build-front

import fs from 'node:fs';
import path from 'node:path';
import { FRONT_SOURCES } from './lib/front-sources';
import { oblastSharesPct, ruAreaFromFront, type FrontGeoJson } from './lib/control';
import type { MapData } from '../src/sim/mapTypes';

const ROOT = path.resolve(import.meta.dirname, '..');
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
const CALIBRATION = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/front/calibration.json'), 'utf8')) as Record<
  string,
  Record<string, number>
>;

for (const src of FRONT_SOURCES) {
  const ring = [...src.line, ...src.closure, src.line[0]!];
  const geo: FrontGeoJson = {
    type: 'FeatureCollection',
    properties: { date: src.date, source: 'estimate', method: 'hand-drawn from the points in docs/data.md' },
    features: [
      { type: 'Feature', properties: { kind: 'frontline' }, geometry: { type: 'LineString', coordinates: src.line } },
      { type: 'Feature', properties: { kind: 'ru_side' }, geometry: { type: 'Polygon', coordinates: [ring] } },
      ...(src.pockets ?? []).map((p) => ({
        type: 'Feature' as const,
        properties: { kind: 'pocket' as const },
        geometry: { type: 'Polygon' as const, coordinates: [[...p, p[0]!]] },
      })),
    ],
  };
  const file = path.join(ROOT, `src/data/front/${src.date}.geojson`);
  fs.writeFileSync(file, JSON.stringify(geo, null, 1) + '\n');

  const shares = oblastSharesPct(map, ruAreaFromFront(geo));
  const cal = CALIBRATION[src.date] ?? {};
  const rows = Object.entries(cal).map(([o, target]) => {
    const got = shares[o] ?? 0;
    const flag = Math.abs(got - target) > 2 ? '  <-- off' : '';
    return `  ${o.padEnd(16)} ${got.toFixed(1).padStart(6)} %  target ${target}${flag}`;
  });
  const extra = Object.entries(shares)
    .filter(([o, v]) => !(o in cal) && o !== 'ukraine' && o !== 'sevastopol' && v > 0.05)
    .map(([o, v]) => `  ${o.padEnd(16)} ${v.toFixed(1).padStart(6)} %  target 0  <-- off`);
  console.log(`${src.date} (Ukraine ${shares['ukraine']?.toFixed(1)} %)\n${[...rows, ...extra].join('\n')}`);
}
