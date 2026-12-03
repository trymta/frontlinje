// Display names for formations from src/data/unit-names.json, in Norwegian or English.

import names from '../data/unit-names.json';
import type { UnitName } from '../sim/types';
import { translate, type Lang } from './i18n';

interface NameList {
  pattern: string;
  patternEn: string;
}
const LISTS = names as unknown as Record<string, Record<string, NameList>>;

/** English ordinal: 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st … */
export function ordinalEn(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

export function formationName(lang: Lang, side: 'UA' | 'RU', name: UnitName): string {
  const list = LISTS[side]?.[name.list];
  if (!list) return `${name.n}`;
  return lang === 'en' ? list.patternEn.replace('{ord}', ordinalEn(name.n)).replace('{n}', String(name.n)) : list.pattern.replace('{n}', String(name.n));
}

/** Full name, with the battalion group or group number for Russian BTGs and split brigades. */
export function unitName(lang: Lang, side: 'UA' | 'RU', name: UnitName, template: string): string {
  const base = formationName(lang, side, name);
  if (!name.sub) return base;
  const key = template.startsWith('BTG') ? 'unit.btgName' : 'unit.groupName';
  return translate(lang, key, { sub: lang === 'en' ? ordinalEn(name.sub) : `${name.sub}.`, name: base });
}
