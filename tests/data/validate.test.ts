// scripts/validate-data.ts: one test per rule with a small change that breaks it, and one
// test that runs the rules that are on for this phase against the real data files.
import { beforeAll, describe, expect, it } from 'vitest';
import path from 'node:path';
import { loadContext, type DataContext, type ScenarioFile } from '../../scripts/validate/context';
import { RULES, type RuleId } from '../../scripts/validate/rules';
import { runRules } from '../../scripts/validate/run';
import config from '../../scripts/validate/validation-config.json';

const DATA = path.resolve(import.meta.dirname, '../../src/data');
let real: DataContext;

beforeAll(() => {
  real = loadContext(DATA);
});

const rule = (id: RuleId) => RULES.find((r) => r.id === id)!;
const clone = (): DataContext => structuredClone(real);
const firstUA = () => real.map.provinces.find((p) => p.country === 'UA' && p.oblast === 'lviv')!.id;

/** A copy of the data with extra fields added to one scenario. */
function withScenario(patch: Record<string, unknown>, id = 'invasjonen-2022'): DataContext {
  const ctx = clone();
  ctx.scenarios[id] = { ...ctx.scenarios[id]!, ...patch } as ScenarioFile;
  return ctx;
}

const errorsOf = (id: RuleId, ctx: DataContext) => rule(id).check(ctx).filter((f) => f.severity === 'error');

describe('the real data', () => {
  it('passes every rule that is on in this phase', () => {
    const result = runRules(real, config.currentPhase);
    expect(result.enabled.map((r) => r.id)).toEqual(['K03', 'K04', 'K05', 'K06', 'K07', 'K08', 'K16', 'K21']);
    expect(result.errors).toEqual([]);
  });

  it('every rule runs on the real data without throwing', () => {
    for (const r of RULES) expect(() => r.check(real), r.id).not.toThrow();
  });
});

describe('each rule catches a file that breaks it', () => {
  it('K01 unknown template', () => {
    const ctx = withScenario({ units: [{ id: 'ua_1', side: 'UA', name: 'x', template: 'NOPE', province: firstUA() }] });
    ctx.optional['unit-templates'] = { MEK22: { equipment: { t64bv: 31 } } };
    ctx.optional['equipment'] = { t64bv: {} };
    expect(errorsOf('K01', ctx)).toHaveLength(1);
  });

  it('K02 formations + stock do not add up to the total', () => {
    const ctx = withScenario({
      units: [{ id: 'ua_1', side: 'UA', template: 'MEK22', equipmentFill: 100 }],
      stocks: { UA: { t64bv: { active: 0, storage: 100 } }, RU: {} },
      stockTotals: { UA: { t64bv: 500 }, RU: {} },
    });
    ctx.optional['unit-templates'] = { MEK22: { equipment: { t64bv: 31 } } };
    expect(errorsOf('K02', ctx)).toHaveLength(1);
  });

  it('K03 formation in a province the other side holds', () => {
    const crimea = real.map.provinces.find((p) => p.oblast === 'crimea')!.id;
    const ctx = withScenario({ units: [{ id: 'ua_1', side: 'UA', name: 'x', template: 'MEK22', province: crimea }] });
    expect(errorsOf('K03', ctx)).toHaveLength(1);
  });

  it('K04 line that ends on land', () => {
    const ctx = clone();
    const line = ctx.fronts['2022-02']!.features.find((f) => f.properties.kind === 'frontline')!;
    (line.geometry.coordinates as [number, number][]).push([37.0, 48.0]);
    expect(errorsOf('K04', ctx).some((f) => f.path === 'frontline[-1]')).toBe(true);
  });

  it('K04 line split in two', () => {
    const ctx = clone();
    const f = ctx.fronts['2023-06']!.features;
    f.push(structuredClone(f.find((x) => x.properties.kind === 'frontline')!));
    expect(errorsOf('K04', ctx)).toHaveLength(1);
  });

  it('K05 share outside ±2 percentage points', () => {
    const ctx = clone();
    ctx.scenarios['motoffensivene-2022']!.front.calibration['kharkiv'] = 60;
    const errs = errorsOf('K05', ctx);
    expect(errs).toHaveLength(1);
    expect(errs[0]!.path).toBe('front.calibration.kharkiv');
  });

  it('K06 unknown commander', () => {
    const ctx = withScenario({ commanders: [{ hq: 'ua_osg_tavria', person: 'ua_nobody' }] });
    ctx.optional['generals'] = { ua_tarnavskyi: {} };
    expect(errorsOf('K06', ctx)).toHaveLength(1);
  });

  it('K07 one person leads two formations', () => {
    const ctx = withScenario({
      commanders: [
        { hq: 'a', person: 'ua_x' },
        { hq: 'b', person: 'ua_x' },
      ],
    });
    expect(errorsOf('K07', ctx)).toHaveLength(1);
  });

  it('K08 unit name not in the name list, or too new', () => {
    const ctx = withScenario({
      units: [
        { id: 'ua_999', side: 'UA', name: '999. mekaniserte brigade' },
        { id: 'ua_156', side: 'UA', name: '156. mekaniserte brigade' },
      ],
    });
    ctx.optional['unit-names'] = {
      UA: { mech_brigade: { pattern: '{n}. mekaniserte brigade', names: [92, 156], since: { '156': '2024-01' } } },
    };
    expect(errorsOf('K08', ctx)).toHaveLength(2);
  });

  it('K08 accepts generated names in a range, and refuses numbers outside it', () => {
    const ctx = withScenario({
      units: [
        { id: 'ru_1001', side: 'RU', name: '1001. motoriserte rifleregiment' },
        { id: 'ru_2500', side: 'RU', name: '2500. motoriserte rifleregiment' },
      ],
    });
    ctx.optional['unit-names'] = { RU: { mr_regiment: { pattern: '{n}. motoriserte rifleregiment', names: [], range: [1001, 1999] } } };
    const errs = errorsOf('K08', ctx);
    expect(errs).toHaveLength(1);
    expect(errs[0]!.message).toContain('2500');
  });

  it('K06 a general with a trait that is not in chapter 34', () => {
    const ctx = clone();
    ctx.optional['generals'] = { ...(real.optional['generals'] as object), ua_x: { traits: ['planner', 'wizard'] } };
    const errs = errorsOf('K06', ctx);
    expect(errs).toHaveLength(1);
    expect(errs[0]!.path).toBe('ua_x.traits');
  });

  it('K09 days of ammunition do not match stock / use', () => {
    const ctx = withScenario({ ammo: { UA: { shell_soviet: { stock: 1000, usePerDay: 100, days: 30 }, fireLevel: 'full' } } });
    expect(errorsOf('K09', ctx)).toHaveLength(1);
  });

  it('K10 missiles for a system the side does not have', () => {
    const ctx = withScenario({ stocks: { UA: { s300: { active: 100 } } }, airDefenceAmmo: { UA: { patriot: { stock: 10 } } } });
    expect(errorsOf('K10', ctx)).toHaveLength(1);
  });

  it('K11 ship both in the Black Sea and listed as outside', () => {
    const ctx = withScenario({ naval: { RU: { ships: [{ name: 'Admiral Essen' }], outsideBlackSea: ['Admiral Essen'] } } });
    expect(errorsOf('K11', ctx)).toHaveLength(1);
  });

  it('K12 sea control above 100', () => {
    const ctx = withScenario({ seaControlRU: { odesa_bay: 70 }, seaControlUA: { odesa_bay: 40 } });
    expect(errorsOf('K12', ctx)).toHaveLength(1);
  });

  it('K13 war support above the war weariness cap', () => {
    const ctx = withScenario({ politics: { UA: { warSupport: 90, warWeariness: 40 } } });
    expect(errorsOf('K13', ctx)).toHaveLength(1);
  });

  it('K14 budget does not add up', () => {
    const ctx = withScenario({ economy: { UA: { spendingMonthBn: 8.9, revenueMonthBn: 5.4, deficitMonthBn: 3.0 } } });
    expect(errorsOf('K14', ctx)).toHaveLength(1);
  });

  it('K15 unknown sanction, and custom sanction without a source', () => {
    const ctx = withScenario({ sanctions: ['swift', 'made_up', { id: 'custom' }] });
    ctx.optional['sanctions'] = { swift: {} };
    expect(errorsOf('K15', ctx)).toHaveLength(2);
  });

  it('K16 attitude out of range, and occupied areas without integration and resistance', () => {
    const ctx = clone();
    ctx.population.oblasts[0]!.attitude = 140;
    delete ctx.scenarios['motoffensivene-2022']!.population.occupied.occupied2022;
    const errs = errorsOf('K16', ctx);
    expect(errs.map((e) => e.path).sort()).toEqual(['oblasts[0].attitude', 'population.occupied.occupied2022']);
  });

  it('K16 missing oblast', () => {
    const ctx = clone();
    ctx.population.oblasts = ctx.population.oblasts.filter((o) => o.oblast !== 'kharkiv');
    expect(errorsOf('K16', ctx)).toHaveLength(1);
  });

  it('K17 more people than the country had (warning)', () => {
    const ctx = clone();
    Object.assign(ctx.scenarios['invasjonen-2022']!.population, { controlledM: 40, occupiedM: 6, refugeesAbroadM: 5 });
    const f = rule('K17').check(ctx);
    expect(f).toHaveLength(1);
    expect(f[0]!.severity).toBe('warning');
  });

  it('K18 more power available than installed', () => {
    const ctx = withScenario({ grid: { availableGw: 50, lostGw: 0 } });
    ctx.optional['energy'] = { installedGw: 44 };
    expect(errorsOf('K18', ctx)).toHaveLength(1);
  });

  it('K19 past event not marked as fired', () => {
    const ctx = withScenario({ firedEvents: [] }, 'sommeroffensiven-2023');
    ctx.optional['events'] = [{ id: 'h13', historicalDate: '2022-09-30' }];
    expect(errorsOf('K19', ctx).filter((f) => f.file.includes('sommeroffensiven'))).toHaveLength(1);
  });

  it('K20 future event marked as fired', () => {
    const ctx = withScenario({ firedEvents: ['h20'] }, 'sommeroffensiven-2023');
    ctx.optional['events'] = [{ id: 'h20', historicalDate: '2023-06-06' }];
    expect(errorsOf('K20', ctx)).toHaveLength(1);
  });

  it('K21 lists estimates as warnings', () => {
    const f = rule('K21').check(real);
    expect(f.length).toBeGreaterThan(0);
    expect(f.every((x) => x.severity === 'warning')).toBe(true);
    expect(f.some((x) => x.file.endsWith('invasjonen-2022.json') && x.path === 'front')).toBe(true);
  });
});
