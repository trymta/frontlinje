// Writes src/data/scenarios/<id>.json: start control per province from the front lines,
// the front segments and the population values for each scenario.
//
//   npm run build-scenarios   (after build-map and build-front)
//
// Rules from docs/data.md (Kontroll og frontlinje ved start):
// - a province belongs to the side that holds more than half of its area
// - provinces where the line splits the area between 20 and 80 % are grey zone
// - Crimea and Sevastopol are Russian in every scenario

import fs from 'node:fs';
import path from 'node:path';
import type { MapData } from '../src/sim/mapTypes';
import { scenarioSchema, type Scenario } from '../src/sim/scenario';
import { controlFromShare, provinceShares, ruAreaFromFront, type FrontGeoJson } from './lib/control';
import { GREY_ZONE_KM, POPULATION, SCENARIOS, SEGMENTS } from './lib/scenario-sources';

const ROOT = path.resolve(import.meta.dirname, '..');
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
const calibration = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/front/calibration.json'), 'utf8')) as Record<
  string,
  Record<string, number>
>;

const sharesCache = new Map<string, Map<string, number>>();
for (const meta of SCENARIOS) {
  let shares = sharesCache.get(meta.front);
  if (!shares) {
    const front = JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/front/${meta.front}.geojson`), 'utf8')) as FrontGeoJson;
    shares = provinceShares(map, ruAreaFromFront(front));
    sharesCache.set(meta.front, shares);
  }
  const provinceControl: Scenario['provinceControl'] = {};
  for (const [id, share] of [...shares.entries()].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const c = controlFromShare(share);
    if (c) provinceControl[id] = c;
  }
  const { [meta.front]: cal = {} } = calibration;
  const scenario: Scenario = {
    id: meta.id,
    nameKey: `scenario.${meta.id.replace(/-/g, '_')}.name`,
    startDate: meta.startDate,
    front: {
      date: meta.front,
      file: `front/${meta.front}.geojson`,
      greyZoneKm: GREY_ZONE_KM[meta.front],
      calibration: Object.fromEntries(Object.entries(cal).filter(([, v]) => v > 0)),
      tolerancePp: 2,
      source: 'estimate',
    },
    segments: SEGMENTS[meta.front],
    provinceControl,
    population: POPULATION[meta.front],
  };
  scenarioSchema.parse(scenario);
  const file = path.join(ROOT, `src/data/scenarios/${meta.id}.json`);
  fs.writeFileSync(file, JSON.stringify(scenario, null, 2) + '\n');
  const ru = Object.values(provinceControl).filter((c) => c.owner === 'RU').length;
  const grey = Object.values(provinceControl).filter((c) => c.greyZone).length;
  console.log(`${meta.id}: ${ru} provinces held by Russia, ${grey} in the grey zone`);
}
