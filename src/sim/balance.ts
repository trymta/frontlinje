// Tunable numbers from src/data/balance.json (Formler og startverdier in docs/design.md).

import { z } from 'zod';
import raw from '../data/balance.json';

const fx = z.number().int().min(0).max(100_000);
/** Signed fixed-point modifier (basis points). */
const mod = z.number().int().min(-10_000).max(100_000);
const int = z.number().int();
const nonneg = z.number().int().min(0);
const month = z.number().int().min(1).max(12);
const pct = z.number().int().min(0).max(100);
const perSide = z.object({ UA: pct, RU: pct });
const terrainOf = <T extends z.ZodTypeAny>(t: T) => z.object({ plains: t, forest: t, urban: t, mountain: t, marsh: t });
const attackType = z.object({ control: fx, equipmentLoss: fx, menLoss: fx, mineVulnerability: fx, trenchFactor: fx });

export const balanceSchema = z.object({
  balanceVersion: z.number().int().min(1),
  comment: z.string().optional(),
  movement: z.object({
    /** Why the main road factors differ from the design document (CHANGELOG-balance.md). */
    roadReason: z.string().optional(),
    terrain: terrainOf(fx),
    // motorway…secondary: moves along a main road (OSM class) across the border; good/poor/offRoad:
    // the scale for the local roads in a province (roadQuality 100/50/0).
    road: z.object({ motorway: fx, trunk: fx, primary: fx, secondary: fx, good: fx, poor: fx, offRoad: fx }),
    season: z.object({ normal: fx, winter: fx, mud: fx }),
    weather: z.object({ clear: fx }),
    riverHoursNoBridge: nonneg,
    riverHoursPontoon: nonneg,
    mudMonths: z.array(month),
    winterMonths: z.array(month),
  }),
  bridges: z.object({
    comment: z.string().optional(),
    halfBelow: pct,
    repairDaysMin: nonneg,
    repairDaysMax: nonneg,
    capacity: z.object({ motorway: nonneg, trunk: nonneg, primary: nonneg, secondary: nonneg }),
  }),
  combat: z.object({
    comment: z.string().optional(),
    hitChanceUpToDefense: fx,
    hitChanceAboveDefense: fx,
    orgPerHit: nonneg,
    strengthPerHit: nonneg,
    randomSpreadPct: pct,
    controlPerRatio: nonneg,
    cityControlDivisor: z.number().int().min(1),
    emptyControlPerTick: nonneg,
    contestedDecayPerDay: nonneg,
    frontWidth: terrainOf(z.number().int().min(1)),
    extraDirectionWidthPct: nonneg,
    maxExtraWidthPct: nonneg,
    terrainDefense: terrainOf(fx),
    terrainDefenseComment: z.string().optional(),
    riverAttack: mod,
    riverWidthPct: pct,
    riverCrossingOrgPerTick: nonneg,
    riverComment: z.string().optional(),
    trenchDefensePerLevel: nonneg,
    trenchLossReductionPerLevel: nonneg,
    minesAttackPerLevel: mod,
    obstaclesAttackPerLevel: mod,
    urbanDefenderOrgDamage: fx,
    urbanComment: z.string().optional(),
    combinedArmsPer: nonneg,
    combinedArmsMax: nonneg,
    noArtilleryVsDugIn: mod,
    noInfantryInCity: mod,
    nightNoThermal: mod,
    thermalSharePct: perSide,
    droneBonusPct: perSide,
    droneComment: z.string().optional(),
    badWeatherDroneFactor: fx,
    exploitAttack: nonneg,
    exploitSpeed: nonneg,
    exploitHours: nonneg,
    attackerStopOrg: nonneg,
    attackTypes: z.object({ mechanized: attackType, infiltration: attackType, prepared: attackType }),
    attackTypesComment: z.string().optional(),
    preparedHours: nonneg,
    dugInReadyHours: nonneg,
    casualtySplitPct: z.object({ killed: pct, wounded: pct, missing: pct }),
    woundedReturnPct: pct,
    woundedReturnDays: nonneg,
    droneZoneEvacuationPct: pct,
    routEquipmentLossPct: z.tuple([pct, pct]),
    routCapturedPct: pct,
    plannedRetreatEquipmentLossPct: pct,
    moraleRout: int,
    moraleRetreat: int,
    moraleAttackFailed: int,
    moraleVictory: int,
  }),
  recovery: z.object({
    comment: z.string().optional(),
    orgIdle: nonneg,
    orgMoving: nonneg,
    fatigueBattle: int,
    fatigueFront: int,
    fatigueRear: int,
    moraleBase: nonneg,
    moraleDrift: nonneg,
    moraleTiredBelow: nonneg,
    moraleTiredLoss: nonneg,
    desertionBelowMorale: nonneg,
    desertionPerDayPct: pct,
  }),
  fortifications: z.object({
    comment: z.string().optional(),
    combatBattalionPoints: nonneg,
    engineerBattalionPoints: nonneg,
    engineerMinePoints: nonneg,
    engineerObstaclePoints: nonneg,
    ground: z.object({ normal: fx, urban: fx, frozen: fx, marsh: fx }),
    underFire: fx,
    thresholds: z.array(z.number().int().positive()).length(5),
    maxLevel: terrainOf(z.number().int().min(0).max(5)),
    decayPerWeek: nonneg,
    capturedLoss: nonneg,
  }),
  droneZone: z.object({
    comment: z.string().optional(),
    km: nonneg,
    equipmentLossPerDay: nonneg,
    concentration: z.object({
      comment: z.string().optional(),
      limitPctOfWidth: nonneg,
      referenceAreaKm2: z.number().int().positive(),
      orgPerHour: nonneg,
      menPerDayPct: pct,
      concealment: terrainOf(fx),
      foliageForest: fx,
      night: fx,
      badWeather: fx,
    }),
  }),
  weather: z.object({
    comment: z.string().optional(),
    chances: z.object({ clear: pct, rain: pct, fog: pct }),
    minDays: z.number().int().min(1),
    maxDays: z.number().int().min(1),
    daylightHours: z.array(z.number().int().min(0).max(24)).length(12),
    utcOffsetHours: int,
    foliageMonths: z.array(month),
  }),
  intel: z.object({
    comment: z.string().optional(),
    droneRangeKm: nonneg,
    badWeatherRangePct: pct,
    satelliteRangeKm: nonneg,
    satelliteMinBattalions: nonneg,
  }),
});

export type Balance = z.infer<typeof balanceSchema>;
export const BALANCE: Balance = balanceSchema.parse(raw);
