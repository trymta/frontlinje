// The data checklist K01–K21 (docs/data.md, Kontrolliste for datafilene).
// Each rule is a function from the loaded data to a list of findings. A rule is switched
// on in the phase where its data arrives (docs/design.md, Faseplan og porter); see
// CURRENT_PHASE in validation-config.json.
//
// Rules for data that does not exist yet are written against the formats in docs/data.md
// and tested with small fixtures; they will be revisited when the data is added.

import type { DataContext, ScenarioFile } from './context';
import { lineToMap, oblastSharesPct, ruAreaFromFront, ALWAYS_RU_OBLASTS } from '../lib/control';
import { pointInMulti, segDist2, unprojectKm as unprojectKmLocal, type XY } from '../lib/geo';
import type { MapData, MapProvince } from '../../src/sim/mapTypes';

/** finding.severity: 'error' stops the build, 'warning' is only reported ("feil"/"advarsel"). */
export interface Finding {
  rule: RuleId;
  severity: 'error' | 'warning';
  file: string;
  path: string;
  message: string;
}

export type RuleId =
  | 'K01' | 'K02' | 'K03' | 'K04' | 'K05' | 'K06' | 'K07' | 'K08' | 'K09' | 'K10' | 'K11'
  | 'K12' | 'K13' | 'K14' | 'K15' | 'K16' | 'K17' | 'K18' | 'K19' | 'K20' | 'K21';

export interface Rule {
  id: RuleId;
  /** Development phase where the data for the rule arrives and the rule is switched on. */
  phase: number;
  description: string;
  check: (ctx: DataContext) => Finding[];
}

const scenarioFile = (id: string) => `src/data/scenarios/${id}.json`;

type Rec = Record<string, unknown>;
const asRec = (v: unknown): Rec => (v && typeof v === 'object' ? (v as Rec) : {});
const asArr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

interface UnitRow {
  id?: string;
  side?: string;
  name?: string;
  template?: string;
  province?: string;
  commander?: string | null;
  equipmentFill?: number;
}

function units(s: ScenarioFile): UnitRow[] {
  return asArr(s['units']) as UnitRow[];
}

function ownerOf(ctx: DataContext, s: ScenarioFile, provinceId: string): { owner: 'UA' | 'RU'; greyZone: boolean } | null {
  const p = ctx.map.provinces.find((x) => x.id === provinceId);
  if (!p) return null;
  const c = s.provinceControl[provinceId];
  return { owner: c?.owner ?? (p.country === 'UA' ? 'UA' : 'RU'), greyZone: c?.greyZone ?? false };
}

// ---------------------------------------------------------------------------

const K01: Rule = {
  id: 'K01',
  phase: 4,
  description: 'Each formation uses a template that exists, and the template equipment exists in the equipment list',
  check(ctx) {
    const out: Finding[] = [];
    const templates = asRec(ctx.optional['unit-templates']);
    const equipment = asRec(ctx.optional['equipment']);
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      units(s).forEach((u, i) => {
        if (!u.template || !(u.template in templates))
          out.push({ rule: 'K01', severity: 'error', file: scenarioFile(id), path: `units[${i}].template`, message: `template '${u.template}' does not exist` });
      });
    }
    for (const [tid, t] of Object.entries(templates)) {
      for (const eq of Object.keys(asRec(asRec(t)['equipment'])))
        if (!(eq in equipment))
          out.push({ rule: 'K01', severity: 'error', file: 'src/data/unit-templates.json', path: `${tid}.equipment.${eq}`, message: `equipment '${eq}' is not in equipment.json` });
    }
    return out;
  },
};

const K02: Rule = {
  id: 'K02',
  phase: 4,
  description: 'Equipment in formations plus stock equals the total in Lager ved start, ±1 %',
  check(ctx) {
    const out: Finding[] = [];
    const templates = asRec(ctx.optional['unit-templates']);
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const totals = asRec(s['stockTotals']);
      const stocks = asRec(s['stocks']);
      for (const side of ['UA', 'RU']) {
        const sum = new Map<string, number>();
        for (const u of units(s).filter((x) => x.side === side)) {
          const eq = asRec(asRec(templates[u.template ?? ''])['equipment']);
          for (const [k, v] of Object.entries(eq)) sum.set(k, (sum.get(k) ?? 0) + ((num(v) ?? 0) * (u.equipmentFill ?? 100)) / 100);
        }
        for (const [k, v] of Object.entries(asRec(stocks[side]))) {
          const r = asRec(v);
          sum.set(k, (sum.get(k) ?? 0) + (num(r['storage']) ?? 0) + (num(r['reserve']) ?? 0));
        }
        for (const [k, total] of Object.entries(asRec(totals[side]))) {
          const t = num(total) ?? 0;
          const got = sum.get(k) ?? 0;
          if (Math.abs(got - t) > Math.max(1, t * 0.01))
            out.push({ rule: 'K02', severity: 'error', file: scenarioFile(id), path: `stockTotals.${side}.${k}`, message: `formations + stock = ${Math.round(got)}, total says ${t}` });
        }
      }
    }
    return out;
  },
};

const K03: Rule = {
  id: 'K03',
  phase: 2,
  description: 'Each formation stands in a province its side holds, or in the grey zone along the front',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      units(s).forEach((u, i) => {
        const o = u.province ? ownerOf(ctx, s, u.province) : null;
        if (!o) out.push({ rule: 'K03', severity: 'error', file: scenarioFile(id), path: `units[${i}].province`, message: `province '${u.province}' does not exist` });
        else if (o.owner !== u.side && !o.greyZone)
          out.push({ rule: 'K03', severity: 'error', file: scenarioFile(id), path: `units[${i}].province`, message: `${u.id} (${u.side}) stands in ${u.province}, held by ${o.owner}` });
      });
    }
    return out;
  },
};

const K04: Rule = {
  id: 'K04',
  phase: 1,
  description: 'The front line is continuous from the border with Belarus or Russia in the north to the Dnipro mouth or the Sea of Azov in the south',
  check(ctx) {
    const out: Finding[] = [];
    const ua = ctx.map.provinces.filter((p) => p.country === 'UA');
    const foreign = ctx.map.provinces.filter((p) => p.country !== 'UA');
    const uaPolys = ua.flatMap(polysOf);
    const foreignPolys = foreign.flatMap(polysOf);
    const u = ctx.map.coordUnitsPerKm;
    for (const [date, front] of Object.entries(ctx.fronts)) {
      const file = `src/data/front/${date}.geojson`;
      const lines = front.features.filter((f) => f.properties.kind === 'frontline');
      if (lines.length !== 1) {
        out.push({ rule: 'K04', severity: 'error', file, path: 'features', message: `expected exactly one continuous frontline, found ${lines.length}` });
        continue;
      }
      const line = lineToMap(front)!;
      const start = line[0]!;
      const end = line[line.length - 1]!;
      const nearForeign = pointInMulti(start, foreignPolys) || distanceToPolys(start, foreignPolys) <= 30 * u;
      if (pointInMulti(start, uaPolys) || !nearForeign)
        out.push({ rule: 'K04', severity: 'error', file, path: 'frontline[0]', message: 'the line does not start at the border with Russia or Belarus' });
      const inSea = !pointInMulti(end, uaPolys) && !pointInMulti(end, foreignPolys);
      const [, lat] = unprojectForCheck(end, ctx.map);
      if (!inSea || lat > 47.3 || distanceToPolys(end, uaPolys) > 40 * u)
        out.push({ rule: 'K04', severity: 'error', file, path: 'frontline[-1]', message: 'the line does not end in the Dnipro mouth or the Sea of Azov' });
      if (selfIntersects(line))
        out.push({ rule: 'K04', severity: 'error', file, path: 'frontline', message: 'the line crosses itself' });
      const gap = maxStepKm(line, u);
      if (gap > 120)
        out.push({ rule: 'K04', severity: 'error', file, path: 'frontline', message: `the line has a ${Math.round(gap)} km jump between two points` });
    }
    return out;
  },
};

const K05: Rule = {
  id: 'K05',
  phase: 1,
  description: 'The Russian-held share per oblast computed from the front line is within ±2 percentage points of the table',
  check(ctx) {
    const out: Finding[] = [];
    const cache = new Map<string, Record<string, number>>();
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      let shares = cache.get(s.front.date);
      const front = ctx.fronts[s.front.date];
      if (!front) {
        out.push({ rule: 'K05', severity: 'error', file: scenarioFile(id), path: 'front.date', message: `no front file for ${s.front.date}` });
        continue;
      }
      if (!shares) cache.set(s.front.date, (shares = oblastSharesPct(ctx.map, ruAreaFromFront(front))));
      const oblasts = new Set(ctx.map.provinces.filter((p) => p.country === 'UA').map((p) => p.oblast));
      for (const oblast of oblasts) {
        if (oblast === 'sevastopol') continue; // listed together with Crimea
        const target = s.front.calibration[oblast] ?? 0;
        const got = shares[oblast] ?? 0;
        if (Math.abs(got - target) > s.front.tolerancePp)
          out.push({
            rule: 'K05',
            severity: 'error',
            file: scenarioFile(id),
            path: `front.calibration.${oblast}`,
            message: `${oblast}: ${got.toFixed(1)} % Russian-held from the line, table says ${target} % (±${s.front.tolerancePp})`,
          });
      }
    }
    return out;
  },
};

interface CommanderRow {
  hq?: string;
  person?: string | null;
  role?: 'staff' | 'field';
  traits?: string[];
}

const K06: Rule = {
  id: 'K06',
  phase: 2,
  description: 'Each commander exists in chapter 34 or in Kommandører ved start, with traits from chapter 34 only',
  check(ctx) {
    const out: Finding[] = [];
    const people = { ...asRec(ctx.optional['generals']), ...asRec(ctx.optional['advisors']) };
    const traits = new Set(asArr(asRec(ctx.optional['generals'])['_traits']).map(String));
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      (asArr(s['commanders']) as CommanderRow[]).forEach((c, i) => {
        if (c.person && (c.person.startsWith('_') || !(c.person in people)))
          out.push({ rule: 'K06', severity: 'error', file: scenarioFile(id), path: `commanders[${i}].person`, message: `unknown person '${c.person}'` });
        for (const t of c.traits ?? [])
          if (traits.size && !traits.has(t))
            out.push({ rule: 'K06', severity: 'error', file: scenarioFile(id), path: `commanders[${i}].traits`, message: `unknown trait '${t}'` });
      });
    }
    // The people's own traits must come from chapter 34 as well.
    if (traits.size)
      for (const [pid, p] of Object.entries(asRec(ctx.optional['generals']))) {
        if (pid.startsWith('_')) continue;
        for (const t of asArr(asRec(p)['traits']).map(String))
          if (!traits.has(t))
            out.push({ rule: 'K06', severity: 'error', file: 'src/data/generals.json', path: `${pid}.traits`, message: `unknown trait '${t}'` });
      }
    return out;
  },
};

const K07: Rule = {
  id: 'K07',
  phase: 2,
  description: 'No person leads two formations, and nobody is both in a staff and in the field',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const seen = new Map<string, { hq: string; role: string }>();
      (asArr(s['commanders']) as CommanderRow[]).forEach((c, i) => {
        if (!c.person) return;
        const prev = seen.get(c.person);
        if (prev)
          out.push({ rule: 'K07', severity: 'error', file: scenarioFile(id), path: `commanders[${i}]`, message: `${c.person} leads both ${prev.hq} and ${c.hq}` });
        else seen.set(c.person, { hq: c.hq ?? '?', role: c.role ?? 'field' });
      });
      units(s).forEach((u, i) => {
        if (u.commander && seen.has(u.commander))
          out.push({ rule: 'K07', severity: 'error', file: scenarioFile(id), path: `units[${i}].commander`, message: `${u.commander} is both in a staff and leading ${u.id}` });
      });
    }
    return out;
  },
};

const K08: Rule = {
  id: 'K08',
  phase: 2,
  description: 'Every unit name is in the name list for the right side, and its since date is before the start date',
  check(ctx) {
    const out: Finding[] = [];
    const names = asRec(ctx.optional['unit-names']);
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      units(s).forEach((u, i) => {
        const lists = Object.values(asRec(names[u.side ?? ''])).map(asRec);
        const match = lists.find((l) => {
          const pattern = str(l['pattern']) ?? '';
          if (asArr(l['names']).some((n) => pattern.replace('{n}', String(n)) === u.name)) return true;
          // A list with a range accepts any number in it (generated names, e.g. regiments 1001–1999).
          const range = asArr(l['range']).map(num);
          if (range.length !== 2 || !pattern.includes('{n}')) return false;
          const [pre, post] = pattern.split('{n}') as [string, string];
          const name = u.name ?? '';
          if (!name.startsWith(pre) || !name.endsWith(post)) return false;
          const n = name.slice(pre.length, name.length - post.length);
          return /^\d+$/.test(n) && Number(n) >= range[0]! && Number(n) <= range[1]!;
        });
        if (!match) {
          out.push({ rule: 'K08', severity: 'error', file: scenarioFile(id), path: `units[${i}].name`, message: `'${u.name}' is not in the ${u.side} name list` });
          return;
        }
        const n = (u.name ?? '').split('.')[0] ?? '';
        const since = str(asRec(match['since'])[n]);
        if (since && since > s.startDate.slice(0, since.length))
          out.push({ rule: 'K08', severity: 'error', file: scenarioFile(id), path: `units[${i}].name`, message: `'${u.name}' exists only from ${since}` });
      });
    }
    return out;
  },
};

const K09: Rule = {
  id: 'K09',
  phase: 5,
  description: 'Days of ammunition = stock / use per day at full fire level, and the start fire level follows the rules',
  check(ctx) {
    const out: Finding[] = [];
    const levels = ['full', 'normal', 'rationed', 'critical'];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      for (const [side, v] of Object.entries(asRec(s['ammo']))) {
        const r = asRec(v);
        const level = str(r['fireLevel']);
        if (level && !levels.includes(level))
          out.push({ rule: 'K09', severity: 'error', file: scenarioFile(id), path: `ammo.${side}.fireLevel`, message: `unknown fire level '${level}'` });
        for (const [k, a] of Object.entries(r)) {
          const ar = asRec(a);
          const stock = num(ar['stock']);
          const use = num(ar['usePerDay']);
          const days = num(ar['days']);
          if (stock !== undefined && use && days !== undefined && Math.abs(stock / use - days) > 1)
            out.push({ rule: 'K09', severity: 'error', file: scenarioFile(id), path: `ammo.${side}.${k}.days`, message: `days ${days} ≠ stock/usePerDay ${(stock / use).toFixed(1)}` });
        }
      }
    }
    return out;
  },
};

const K10: Rule = {
  id: 'K10',
  phase: 5,
  description: 'Air defence missiles exist only for systems the side has at the start',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const stocks = asRec(s['stocks']);
      for (const [side, v] of Object.entries(asRec(s['airDefenceAmmo']))) {
        const has = new Set(Object.keys(asRec(stocks[side])));
        for (const sys of Object.keys(asRec(v)))
          if (!sys.startsWith('interceptor_') && !has.has(sys))
            out.push({ rule: 'K10', severity: 'error', file: scenarioFile(id), path: `airDefenceAmmo.${side}.${sys}`, message: `${side} has missiles for ${sys} but no ${sys} systems` });
      }
    }
    return out;
  },
};

const K11: Rule = {
  id: 'K11',
  phase: 5,
  description: 'Ships in port lie in a port the side holds, and no ship listed as outside is in the Black Sea',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      for (const [side, v] of Object.entries(asRec(s['naval']))) {
        const r = asRec(v);
        const outside = new Set(asArr(r['outsideBlackSea']).map(String));
        (asArr(r['ships']) as Rec[]).forEach((ship, i) => {
          const name = str(ship['name']) ?? '?';
          if (outside.has(name))
            out.push({ rule: 'K11', severity: 'error', file: scenarioFile(id), path: `naval.${side}.ships[${i}]`, message: `${name} is both in the Black Sea and listed as outside` });
          const port = str(ship['port']);
          const prov = port ? portProvince(ctx.map, port) : null;
          if (prov) {
            const o = ownerOf(ctx, s, prov.id);
            if (o && o.owner !== side)
              out.push({ rule: 'K11', severity: 'error', file: scenarioFile(id), path: `naval.${side}.ships[${i}].port`, message: `${name} lies in ${port}, held by ${o.owner}` });
          }
        });
      }
    }
    return out;
  },
};

const K12: Rule = {
  id: 'K12',
  phase: 5,
  description: 'Russian and Ukrainian control of a sea zone add up to at most 100',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const ru = asRec(s['seaControlRU']);
      const ua = asRec(s['seaControlUA']);
      for (const zone of new Set([...Object.keys(ru), ...Object.keys(ua)])) {
        const total = (num(ru[zone]) ?? 0) + (num(ua[zone]) ?? 0);
        if (total > 100)
          out.push({ rule: 'K12', severity: 'error', file: scenarioFile(id), path: `seaControl.${zone}`, message: `control adds up to ${total}` });
      }
    }
    return out;
  },
};

const K13: Rule = {
  id: 'K13',
  phase: 7,
  description: 'War support ≤ 100 − war weariness × 0.5 for both sides',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      for (const [side, v] of Object.entries(asRec(s['politics']))) {
        const r = asRec(v);
        const ws = num(r['warSupport']);
        const ww = num(r['warWeariness']);
        if (ws !== undefined && ww !== undefined && ws > 100 - ww * 0.5)
          out.push({ rule: 'K13', severity: 'error', file: scenarioFile(id), path: `politics.${side}.warSupport`, message: `war support ${ws} is above the cap ${100 - ww * 0.5}` });
      }
    }
    return out;
  },
};

const K14: Rule = {
  id: 'K14',
  phase: 7,
  description: 'Spending − revenue = deficit, ±0.1 bn',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      for (const [side, v] of Object.entries(asRec(s['economy']))) {
        const r = asRec(v);
        const spend = num(r['spendingMonthBn']);
        const rev = num(r['revenueMonthBn']);
        const deficit = num(r['deficitMonthBn']);
        if (spend !== undefined && rev !== undefined && deficit !== undefined && Math.abs(spend - rev - deficit) > 0.1)
          out.push({ rule: 'K14', severity: 'error', file: scenarioFile(id), path: `economy.${side}`, message: `spending − revenue = ${(spend - rev).toFixed(2)}, deficit says ${deficit}` });
      }
    }
    return out;
  },
};

const K15: Rule = {
  id: 'K15',
  phase: 8,
  description: 'A sanction in force is in the list in chapter 13 or is its own entry with a source',
  check(ctx) {
    const out: Finding[] = [];
    const known = new Set(Object.keys(asRec(ctx.optional['sanctions'])));
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      asArr(s['sanctions']).forEach((x, i) => {
        if (typeof x === 'string' && !known.has(x))
          out.push({ rule: 'K15', severity: 'error', file: scenarioFile(id), path: `sanctions[${i}]`, message: `unknown sanction '${x}'` });
        else if (typeof x === 'object' && !str(asRec(x)['source']))
          out.push({ rule: 'K15', severity: 'error', file: scenarioFile(id), path: `sanctions[${i}]`, message: 'custom sanction without a source' });
      });
    }
    return out;
  },
};

const K16: Rule = {
  id: 'K16',
  phase: 1,
  description: 'Attitude per oblast is between −100 and +100, and occupied oblasts have values for integration and resistance',
  check(ctx) {
    const out: Finding[] = [];
    const popFile = 'src/data/population.json';
    const inRange = (v: number) => v >= -100 && v <= 100;
    const uaOblasts = new Set(ctx.map.provinces.filter((p) => p.country === 'UA').map((p) => p.oblast));
    const listed = new Set(ctx.population.oblasts.map((o) => o.oblast));
    for (const o of uaOblasts)
      if (!listed.has(o) && !ALWAYS_RU_OBLASTS.includes(o))
        out.push({ rule: 'K16', severity: 'error', file: popFile, path: 'oblasts', message: `no attitude for oblast '${o}'` });
    ctx.population.oblasts.forEach((o, i) => {
      if (!inRange(o.attitude))
        out.push({ rule: 'K16', severity: 'error', file: popFile, path: `oblasts[${i}].attitude`, message: `${o.oblast}: ${o.attitude} is outside −100..100` });
    });
    ctx.population.occupied.forEach((o, i) => {
      if (!inRange(o.attitude))
        out.push({ rule: 'K16', severity: 'error', file: popFile, path: `occupied[${i}].attitude`, message: `${o.area}: ${o.attitude} is outside −100..100` });
    });
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      for (const [region, v] of Object.entries(s.population.attitudeByRegion))
        if (!inRange(v))
          out.push({ rule: 'K16', severity: 'error', file: scenarioFile(id), path: `population.attitudeByRegion.${region}`, message: `${v} is outside −100..100` });
      // Provinces held by Russia outside Crimea, Sevastopol and the pre-2022 Donbas need occupied2022.
      const pre2022 = s.front.date === '2022-02';
      const ruHeldOutsideOld = Object.entries(s.provinceControl).some(([pid, c]) => {
        if (c.owner !== 'RU') return false;
        const p = ctx.map.provinces.find((x) => x.id === pid);
        return p && !ALWAYS_RU_OBLASTS.includes(p.oblast) && !(pre2022 && ['donetsk', 'luhansk'].includes(p.oblast));
      });
      if (!pre2022 && ruHeldOutsideOld && !s.population.occupied.occupied2022)
        out.push({ rule: 'K16', severity: 'error', file: scenarioFile(id), path: 'population.occupied.occupied2022', message: 'areas occupied after 2022 have no integration and resistance values' });
    }
    return out;
  },
};

const K17: Rule = {
  id: 'K17',
  phase: 7,
  description: 'Population in controlled + occupied areas + refugees is at most the 2022 population (41.2 million + Crimea)',
  check(ctx) {
    const out: Finding[] = [];
    const max = 41.2 + 2.4;
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const p = asRec(s.population);
      const c = num(p['controlledM']);
      const o = num(p['occupiedM']);
      const r = num(p['refugeesAbroadM']);
      if (c !== undefined && o !== undefined && r !== undefined && c + o + r > max)
        out.push({ rule: 'K17', severity: 'warning', file: scenarioFile(id), path: 'population', message: `${(c + o + r).toFixed(1)} M is above ${max} M` });
    }
    return out;
  },
};

const K18: Rule = {
  id: 'K18',
  phase: 5,
  description: 'Available power capacity is at most installed capacity minus occupied and destroyed plants',
  check(ctx) {
    const out: Finding[] = [];
    const energy = asRec(ctx.optional['energy']);
    const installed = num(energy['installedGw']);
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const g = asRec(s['grid']);
      const avail = num(g['availableGw']);
      const lost = num(g['lostGw']) ?? 0;
      if (installed !== undefined && avail !== undefined && avail > installed - lost)
        out.push({ rule: 'K18', severity: 'error', file: scenarioFile(id), path: 'grid.availableGw', message: `${avail} GW available > ${installed} − ${lost} GW` });
    }
    return out;
  },
};

interface EventRow {
  id?: string;
  historicalDate?: string;
}

function eventsList(ctx: DataContext): EventRow[] {
  const e = ctx.optional['events'];
  return (Array.isArray(e) ? e : asArr(asRec(e)['events'])) as EventRow[];
}

const K19: Rule = {
  id: 'K19',
  phase: 9,
  description: 'An event that has already happened on the start date is marked as fired and cannot come again',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const fired = new Set(asArr(s['firedEvents']).map(String));
      for (const e of eventsList(ctx))
        if (e.id && e.historicalDate && e.historicalDate < s.startDate.slice(0, 10) && !fired.has(e.id))
          out.push({ rule: 'K19', severity: 'error', file: scenarioFile(id), path: 'firedEvents', message: `${e.id} happened ${e.historicalDate} but is not marked as fired` });
    }
    return out;
  },
};

const K20: Rule = {
  id: 'K20',
  phase: 9,
  description: 'An event after the start date is not fired, and its effect is not in the start values',
  check(ctx) {
    const out: Finding[] = [];
    for (const [id, s] of Object.entries(ctx.scenarios)) {
      const fired = new Set(asArr(s['firedEvents']).map(String));
      for (const e of eventsList(ctx))
        if (e.id && e.historicalDate && e.historicalDate >= s.startDate.slice(0, 10) && fired.has(e.id))
          out.push({ rule: 'K20', severity: 'error', file: scenarioFile(id), path: 'firedEvents', message: `${e.id} is dated ${e.historicalDate}, after the start, but is marked as fired` });
    }
    return out;
  },
};

const K21: Rule = {
  id: 'K21',
  phase: 1,
  description: "All values with source: 'estimate' are listed in a report so they can be checked before release",
  check(ctx) {
    const out: Finding[] = [];
    const walk = (v: unknown, file: string, p: string) => {
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, file, `${p}[${i}]`));
      else if (v && typeof v === 'object')
        for (const [k, x] of Object.entries(v)) {
          if (k === 'source' && typeof x === 'string' && x.startsWith('estimate'))
            out.push({ rule: 'K21', severity: 'warning', file, path: p || '(root)', message: `estimate (${x})` });
          else if (k !== 'provinceControl' && k !== 'polygons') walk(x, file, p ? `${p}.${k}` : k);
        }
    };
    for (const [id, s] of Object.entries(ctx.scenarios)) walk(s, scenarioFile(id), '');
    for (const [date, f] of Object.entries(ctx.fronts)) walk({ properties: f.properties }, `src/data/front/${date}.geojson`, '');
    walk(ctx.population, 'src/data/population.json', '');
    for (const [name, v] of Object.entries(ctx.optional)) walk(v, `src/data/${name}.json`, '');
    ctx.map.estimates.forEach((e, i) =>
      out.push({ rule: 'K21', severity: 'warning', file: 'src/data/map.json', path: `estimates[${i}]`, message: e }),
    );
    return out;
  },
};

export const RULES: Rule[] = [K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21];

// ---------------------------------------------------------------------------
// Geometry helpers for the rules

function polysOf(p: MapProvince): XY[][][] {
  return p.polygons.map((poly) =>
    poly.map((ring) => {
      const pts: XY[] = [];
      for (let i = 0; i < ring.length; i += 2) pts.push([ring[i]!, ring[i + 1]!]);
      return pts;
    }),
  );
}

function distanceToPolys(pt: XY, polys: XY[][][]): number {
  let best = Infinity;
  for (const poly of polys)
    for (const ring of poly)
      for (let i = 0; i < ring.length; i++) {
        const d = segDist2(pt, ring[i]!, ring[(i + 1) % ring.length]!);
        if (d < best) best = d;
      }
  return Math.sqrt(best);
}

function unprojectForCheck(pt: XY, map: MapData): [number, number] {
  return unprojectKmLocal([pt[0] / map.coordUnitsPerKm, pt[1] / map.coordUnitsPerKm]);
}


function selfIntersects(line: XY[]): boolean {
  const cross = (a: XY, b: XY, c: XY) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i + 1 < line.length; i++)
    for (let j = i + 2; j + 1 < line.length; j++) {
      const a = line[i]!;
      const b = line[i + 1]!;
      const c = line[j]!;
      const d = line[j + 1]!;
      const d1 = cross(c, d, a);
      const d2 = cross(c, d, b);
      const d3 = cross(a, b, c);
      const d4 = cross(a, b, d);
      if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    }
  return false;
}

function maxStepKm(line: XY[], unitsPerKm: number): number {
  let m = 0;
  for (let i = 0; i + 1 < line.length; i++)
    m = Math.max(m, Math.hypot(line[i + 1]![0] - line[i]![0], line[i + 1]![1] - line[i]![1]) / unitsPerKm);
  return m;
}

function portProvince(map: MapData, port: string): MapProvince | null {
  const city = map.cities.find((c) => c.id === port);
  return city?.provinceId ? (map.provinces.find((p) => p.id === city.provinceId) ?? null) : null;
}
