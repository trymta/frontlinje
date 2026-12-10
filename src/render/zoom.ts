// The five zoom levels (docs/kamp.md, section 14) as one continuous number. Pure functions with
// no Three.js, so the transitions can be tested. Level 1 is the paper staff map of the whole
// war, 2 a front section, 3 tactical terrain, 4 close and 5 the battlefield. Between the levels
// the value is fractional, and every transition (paper fading, plates splitting, camera tilt)
// is a function of it, so zooming never jumps.

import display from '../data/display.json';

const Z = display.zoom;
const LEVEL_KM = Z.levelKm;

export const MIN_VIEW_KM = Z.minKm;
export const MAX_VIEW_KM = Z.maxKm;

/** Continuous zoom level 1–5 from the visible width in km (log interpolation between levels). */
export function zoomLevel(km: number): number {
  if (km >= LEVEL_KM[0]!) return 1;
  if (km <= LEVEL_KM[LEVEL_KM.length - 1]!) return LEVEL_KM.length;
  for (let i = 0; i + 1 < LEVEL_KM.length; i++) {
    const a = LEVEL_KM[i]!;
    const b = LEVEL_KM[i + 1]!;
    if (km <= a && km >= b) return i + 1 + Math.log(a / km) / Math.log(a / b);
  }
  return 1;
}

/** Visible width in km for a (fractional) zoom level. Inverse of zoomLevel within 1–5. */
export function kmForLevel(level: number): number {
  const l = Math.min(LEVEL_KM.length, Math.max(1, level));
  const i = Math.min(LEVEL_KM.length - 2, Math.floor(l) - 1);
  const a = LEVEL_KM[i]!;
  const b = LEVEL_KM[i + 1]!;
  return a * Math.pow(b / a, l - (i + 1));
}

/** The whole level the player is on (1–5), as shown in the interface. */
export function wholeLevel(level: number): number {
  return Math.min(5, Math.max(1, Math.round(level)));
}

/** Smooth 0→1 ramp between two levels (smoothstep). */
export function ramp(level: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (level - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/**
 * Camera tilt in degrees: straight down on levels 1–2, rising to 35° at level 3 (chapter 27), and
 * from level 4 on up to 45° on level 5, the most the battlefield allows (docs/kamp.md, section 17).
 */
export function tiltDeg(level: number): number {
  const T = Z.tiltDeg;
  return T.max * ramp(level, T.flatUntilLevel, T.fullAtLevel) + (T.closeMax - T.max) * ramp(level, T.closeFromLevel, T.closeFullAtLevel);
}

/** The camera never goes lower than this over the ground (docs/kamp.md, section 17), in metres. */
/**
 * Vertical field of view: narrow over the map, wider on the close levels so the horizon and the
 * sky come into the top of the picture at the full tilt.
 */
export function fovDeg(level: number): number {
  const F = Z.fovDeg;
  return F.map + (F.close - F.map) * ramp(level, Z.tiltDeg.closeFromLevel, Z.tiltDeg.closeFullAtLevel);
}

export const MIN_CAMERA_HEIGHT_M = Z.minCameraHeightM;

/**
 * The close view (levels 4 and 5): 0 while it is not drawn, 1 from where the paper map's ground
 * is gone. Between fadeFrom and fadeTo the map's ground fades so the close view shows through.
 */
export function closeAmount(level: number): number {
  if (level < Z.close.fromLevel) return 0;
  return ramp(level, Z.close.fadeFrom, Z.close.fadeTo);
}

/** Whether the close view is drawn at all (it loads a little before it shows). */
export function closeActive(level: number): boolean {
  return level >= Z.close.fromLevel;
}

/** How much of the printed paper look is left: 1 on level 1, fading out until level 3. */
export function paperAmount(level: number): number {
  return 1 - ramp(level, Z.paper.fullUntilLevel, Z.paper.goneAtLevel);
}

/** Terrain detail (fields, forest belts, blocks): the opposite of the paper. */
export function terrainDetail(level: number): number {
  return ramp(level, 2, 3);
}

/** Operational-group markers on level 1 instead of formation plates: 1 = groups only. */
export function opGroupAmount(level: number): number {
  return 1 - ramp(level, Z.opGroupsBelowLevel - 0.2, Z.opGroupsBelowLevel + 0.2);
}

/** Formation plates: faded in from level 1 and out between level 3 and 4 (MAP-14). */
export function plateOpacity(level: number): number {
  const fadeOut = ramp(level, Z.platesFadeFromLevel, Z.platesFadeToLevel);
  return (1 - opGroupAmount(level)) * (1 - 0.7 * fadeOut);
}

/** Figure detail: 0 formations only, 1 battalions, 2 companies (docs/kamp.md, section 2). */
export function figureDetail(level: number): 0 | 1 | 2 {
  return level >= Z.companiesFromLevel ? 2 : level >= Z.battalionsFromLevel ? 1 : 0;
}

/**
 * Battle meters: per battle on levels 2 and 3, one per front section on level 1, gone on
 * levels 4 and 5 where the player sees the battle itself.
 */
export function meterMode(level: number): 'sector' | 'battle' | 'none' {
  if (level < Z.meterFromLevel) return 'sector';
  if (level < Z.meterToLevel) return 'battle';
  return 'none';
}

/** Front line width in px: a thick grease-pencil stroke on paper, thinner on the terrain. */
export function frontWidthPx(level: number): number {
  return 4.5 - 2.3 * ramp(level, 1, 3);
}
