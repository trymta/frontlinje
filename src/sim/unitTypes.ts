// Unit types and the template → type table (src/data/unit-types.json).
// Stats are fixed per type in phase 2; phase 4 derives them from the equipment a unit has.

import { z } from 'zod';
import raw from '../data/unit-types.json';
import { UNIT_TYPES, type UnitTypeId } from './types';

const unitTypeId = z.enum(UNIT_TYPES as unknown as [UnitTypeId, ...UnitTypeId[]]);

export const unitTypeSchema = z.object({
  symbol: z.string(),
  speedKmDay: z.number().int().positive(),
  softAttack: z.number().int().min(0),
  hardAttack: z.number().int().min(0),
  defense: z.number().int().min(0),
  hardness: z.number().int().min(0).max(100),
  supplyPerDay: z.number().int().min(0),
  droneExposure: z.number().int().min(0).max(100),
  heavy: z.boolean(),
});

export const templateSchema = z.object({
  type: unitTypeId,
  echelon: z.enum(['battalion', 'btg', 'regiment', 'brigade', 'division']),
  men: z.number().int().positive(),
  side: z.enum(['UA', 'RU']),
  symbol: z.string().optional(),
  /** Battalions in the formation (front width, dig points), engineer battalions among them. */
  battalions: z.number().int().min(1),
  engineers: z.number().int().min(0),
});

export const unitTypesFileSchema = z.object({
  comment: z.string().optional(),
  types: z.record(unitTypeId, unitTypeSchema),
  templates: z.record(z.string(), templateSchema),
  source: z.enum(['estimate', 'data']),
});

export type UnitTypeStats = z.infer<typeof unitTypeSchema>;
export type TemplateInfo = z.infer<typeof templateSchema>;

const parsed = unitTypesFileSchema.parse(raw);
for (const t of UNIT_TYPES) if (!parsed.types[t]) throw new Error(`unit-types.json: missing type ${t}`);

export const UNIT_TYPE_STATS = parsed.types as Record<UnitTypeId, UnitTypeStats>;
export const TEMPLATES: Record<string, TemplateInfo> = parsed.templates;

export function templateInfo(code: string): TemplateInfo {
  const t = TEMPLATES[code];
  if (!t) throw new Error(`unknown template ${code}`);
  return t;
}
