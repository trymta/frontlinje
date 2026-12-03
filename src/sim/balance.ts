// Tunable numbers from src/data/balance.json (Formler og startverdier in docs/design.md).

import { z } from 'zod';
import raw from '../data/balance.json';

const fx = z.number().int().min(0).max(100_000);
const month = z.number().int().min(1).max(12);

export const balanceSchema = z.object({
  comment: z.string().optional(),
  movement: z.object({
    terrain: z.object({ plains: fx, forest: fx, urban: fx, mountain: fx, marsh: fx }),
    road: z.object({ good: fx, poor: fx, offRoad: fx }),
    season: z.object({ normal: fx, winter: fx, mud: fx }),
    weather: z.object({ clear: fx }),
    riverHoursNoBridge: z.number().int().min(0),
    riverHoursPontoon: z.number().int().min(0),
    mudMonths: z.array(month),
    winterMonths: z.array(month),
  }),
});

export type Balance = z.infer<typeof balanceSchema>;
export const BALANCE: Balance = balanceSchema.parse(raw);
