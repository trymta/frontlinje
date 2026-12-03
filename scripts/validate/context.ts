// Loads every data file that validate-data checks and validates it against its Zod schema.
// Files that later phases add (equipment, unit templates, …) are optional here.

import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { SCENARIO_IDS, FRONT_DATES, scenarioSchema } from '../../src/sim/scenario';
import type { MapData } from '../../src/sim/mapTypes';
import type { FrontGeoJson } from '../lib/control';

const lonLat = z.tuple([z.number(), z.number()]);

export const frontSchema = z.object({
  type: z.literal('FeatureCollection'),
  properties: z.record(z.string(), z.unknown()).optional(),
  features: z.array(
    z.object({
      type: z.literal('Feature'),
      properties: z.looseObject({ kind: z.enum(['frontline', 'ru_side', 'pocket']) }),
      geometry: z.discriminatedUnion('type', [
        z.object({ type: z.literal('LineString'), coordinates: z.array(lonLat).min(2) }),
        z.object({ type: z.literal('Polygon'), coordinates: z.array(z.array(lonLat).min(4)).min(1) }),
      ]),
    }),
  ),
});

const terrain = z.enum(['plains', 'forest', 'marsh', 'urban', 'mountain']);
export const mapSchema = z.object({
  version: z.number().int(),
  source: z.enum(['ocha', 'natural-earth-placeholder']),
  projection: z.object({ type: z.literal('laea'), lon0: z.number(), lat0: z.number(), earthRadiusKm: z.number() }),
  coordUnitsPerKm: z.number().positive(),
  bounds: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  provinces: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string(),
        oblast: z.string().min(1),
        raion: z.string().min(1),
        country: z.enum(['UA', 'RU', 'BY']),
        level: z.enum(['hromada', 'raion', 'oblast']),
        terrain,
        areaKm2: z.number().positive(),
        population: z.number().int().min(0),
        neighbors: z.array(z.object({ id: z.string(), river: z.string().optional() })),
        victoryPoints: z.number().int().min(0),
        hasRail: z.boolean(),
        roadQuality: z.number().int().min(0).max(100),
        factoryIds: z.array(z.string()),
        special: z.enum(['nuclear_plant', 'bridge', 'capital', 'port']).optional(),
        polygons: z.array(z.array(z.array(z.number().int()))).min(1),
        center: z.tuple([z.number(), z.number()]),
        raionName: z.string().optional(),
      }),
    )
    .min(1),
  rivers: z.array(z.object({ name: z.string(), rank: z.union([z.literal(1), z.literal(2), z.literal(3)]), points: z.array(z.number()) })),
  lakes: z.array(z.array(z.array(z.number()))),
  coastline: z.array(z.array(z.number())),
  land: z.array(z.object({ country: z.string(), polygons: z.array(z.array(z.array(z.number()))) })),
  cities: z.array(
    z.object({ id: z.string(), population: z.number(), x: z.number(), y: z.number(), provinceId: z.string().nullable() }),
  ),
  estimates: z.array(z.string()),
  attribution: z.array(z.string()),
});

export const populationSchema = z.object({
  description: z.string().optional(),
  regions: z.record(z.string(), z.number()),
  oblasts: z.array(
    z.object({
      oblast: z.string(),
      region: z.string(),
      attitude: z.number(),
      source: z.string(),
      surveys: z.array(z.string()),
    }),
  ),
  occupied: z.array(z.looseObject({ area: z.string(), attitude: z.number(), source: z.string() })),
  rallyEffect: z.record(z.string(), z.unknown()).optional(),
});

/** Scenario files grow phase by phase: known parts are checked strictly, the rest loosely. */
export const scenarioFileSchema = scenarioSchema.loose();

export type ScenarioFile = z.infer<typeof scenarioFileSchema> & Record<string, unknown>;
export type PopulationFile = z.infer<typeof populationSchema>;

export interface DataContext {
  map: MapData;
  scenarios: Record<string, ScenarioFile>;
  fronts: Record<string, FrontGeoJson>;
  population: PopulationFile;
  /** Files from later phases, keyed by file name without extension, when present. */
  optional: Record<string, unknown>;
}

export class SchemaError extends Error {}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function parse<T>(schema: z.ZodType<T>, value: unknown, file: string): T {
  const r = schema.safeParse(value);
  if (!r.success) {
    const issues = r.error.issues
      .slice(0, 10)
      .map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n');
    throw new SchemaError(`${file} does not match its schema:\n${issues}`);
  }
  return r.data;
}

export const OPTIONAL_FILES = [
  'equipment',
  'unit-templates',
  'unit-names',
  'generals',
  'advisors',
  'sea-zones',
  'events',
  'energy',
  'sanctions',
  'balance',
];

export function loadContext(dataDir: string): DataContext {
  const rel = (p: string) => path.relative(path.dirname(dataDir), p);
  const mapFile = path.join(dataDir, 'map.json');
  const map = parse(mapSchema, readJson(mapFile), rel(mapFile)) as MapData;

  const scenarios: Record<string, ScenarioFile> = {};
  for (const id of SCENARIO_IDS) {
    const f = path.join(dataDir, 'scenarios', `${id}.json`);
    if (!fs.existsSync(f)) throw new SchemaError(`missing scenario file ${rel(f)}`);
    scenarios[id] = parse(scenarioFileSchema, readJson(f), rel(f)) as ScenarioFile;
  }

  const fronts: Record<string, FrontGeoJson> = {};
  for (const date of FRONT_DATES) {
    const f = path.join(dataDir, 'front', `${date}.geojson`);
    if (!fs.existsSync(f)) throw new SchemaError(`missing front line file ${rel(f)}`);
    fronts[date] = parse(frontSchema, readJson(f), rel(f)) as FrontGeoJson;
  }

  const popFile = path.join(dataDir, 'population.json');
  const population = parse(populationSchema, readJson(popFile), rel(popFile));

  const optional: Record<string, unknown> = {};
  for (const name of OPTIONAL_FILES) {
    const f = path.join(dataDir, `${name}.json`);
    if (fs.existsSync(f)) optional[name] = readJson(f);
  }
  return { map, scenarios, fronts, population, optional };
}
