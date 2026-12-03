// Shape of src/data/map.json, produced by scripts/build-map.ts.
// Coordinates are integers in a Lambert azimuthal equal-area projection
// (see `projection`), `coordUnitsPerKm` units per kilometre. The simulation reads only
// the non-geometry fields; the renderer reads the geometry.

import type { ProvinceStatic, RoadClass } from './types';

/** A ring as a flat list [x0, y0, x1, y1, ...] without the closing point. */
export type FlatRing = number[];
/** A polygon: outer ring first, then holes. */
export type FlatPolygon = FlatRing[];

export interface MapProvince extends ProvinceStatic {
  /** Polygons of the province in map units. */
  polygons: FlatPolygon[];
  /** Display name of the raion (the `raion` field holds its id). */
  raionName?: string;
}

export interface MapRiver {
  /** Canonical name for the rivers that matter to the rules, otherwise the source name. */
  name: string;
  /** 1 = largest (Dnipro), 3 = small. Drives drawn width. */
  rank: 1 | 2 | 3;
  points: number[];
}

export interface MapRoad {
  cls: RoadClass;
  points: number[];
}

export interface MapCity {
  id: string;
  population: number;
  x: number;
  y: number;
  provinceId: string | null;
}

export interface MapLand {
  country: string;
  polygons: FlatPolygon[];
}

export interface MapData {
  version: number;
  /** Which raw data the map was built from. */
  source: 'ocha' | 'natural-earth-placeholder';
  projection: { type: 'laea'; lon0: number; lat0: number; earthRadiusKm: number };
  coordUnitsPerKm: number;
  bounds: [number, number, number, number];
  provinces: MapProvince[];
  rivers: MapRiver[];
  /** Main roads for drawing (motorway, trunk, primary), from OpenStreetMap. */
  roads?: MapRoad[];
  lakes: FlatPolygon[];
  coastline: number[][];
  land: MapLand[];
  cities: MapCity[];
  /** Fields that are estimates rather than data (listed by validate-data, K21). */
  estimates: string[];
  attribution: string[];
}
