// Game calendar. 1 tick = 1 hour. Pure integer calendar arithmetic (proleptic Gregorian,
// UTC), so dates are identical on every machine and need no Date object.

export const HOURS_PER_DAY = 24;

export interface GameDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
  hour: number; // 0–23
  minute: number; // 0–59
}

/** Days since 1970-01-01 (H. Hinnant's days_from_civil). */
export function daysFromCivil(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function civilFromDays(z: number): { year: number; month: number; day: number } {
  const zz = z + 719468;
  const era = Math.floor(zz / 146097);
  const doe = zz - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: yoe + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/;

export function parseIsoDate(s: string): GameDate {
  const m = ISO.exec(s);
  if (!m) throw new Error(`bad date '${s}', expected YYYY-MM-DD or YYYY-MM-DDTHH:MM`);
  return { year: +m[1]!, month: +m[2]!, day: +m[3]!, hour: m[4] ? +m[4] : 0, minute: m[5] ? +m[5] : 0 };
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export function formatIsoDate(d: GameDate): string {
  return `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}T${pad(d.hour)}:${pad(d.minute)}`;
}

/** Date and time at a tick, given the scenario start. */
export function dateAtTick(startDate: string, tick: number): GameDate {
  const s = parseIsoDate(startDate);
  const totalHours = daysFromCivil(s.year, s.month, s.day) * HOURS_PER_DAY + s.hour + tick;
  const days = Math.floor(totalHours / HOURS_PER_DAY);
  const { year, month, day } = civilFromDays(days);
  return { year, month, day, hour: totalHours - days * HOURS_PER_DAY, minute: s.minute };
}
