// Adds anchor points (docs/kamp.md, ProvinceAnchors) to src/data/map.json without rebuilding
// the whole map. build-map.ts does the same at the end of a full build.
//
//   npm run build-anchors

import fs from 'node:fs';
import path from 'node:path';
import type { MapData } from '../src/sim/mapTypes';
import { BALANCE } from '../src/sim/balance';
import { computeAnchors } from './lib/anchors';

const FILE = path.resolve(import.meta.dirname, '../src/data/map.json');
const map = JSON.parse(fs.readFileSync(FILE, 'utf8')) as MapData;
const t0 = Date.now();
const anchors = computeAnchors({ map, frontWidth: BALANCE.combat.frontWidth });
for (const p of map.provinces) p.anchors = anchors.get(p.id)!;
fs.writeFileSync(FILE, JSON.stringify(map));
const pts = [...anchors.values()].reduce((s, a) => s + Object.values(a.front).reduce((t, f) => t + f.length, 0) + a.rear.length + a.artillery.length, 0);
console.log(`anchors for ${anchors.size} provinces, ${pts} points, ${Date.now() - t0} ms`);
