// Translation keys (no and en). All text in the game goes through t().

import no from '../data/i18n/no.json';
import en from '../data/i18n/en.json';

export type Lang = 'no' | 'en';
const TABLES: Record<Lang, Record<string, string>> = { no, en };

export function translate(lang: Lang, key: string, params?: Record<string, string | number>): string {
  const raw = TABLES[lang][key] ?? TABLES.en[key] ?? key;
  return params ? raw.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`)) : raw;
}

/** Numbers in game text: space as thousands separator, decimal comma in Norwegian (Navneregler). */
export function formatNumber(lang: Lang, value: number, decimals = 0): string {
  const fixed = value.toFixed(decimals);
  const [int, frac] = fixed.split('.');
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (!frac) return grouped;
  return grouped + (lang === 'no' ? ',' : '.') + frac;
}

/** '2022-02-24T04:00' → '24.02.2022 04:00' (docs/ui.md). */
export function formatGameDate(iso: string): string {
  const [d, t] = iso.split('T');
  const [y, m, day] = d!.split('-');
  return `${day}.${m}.${y} ${t}`;
}
