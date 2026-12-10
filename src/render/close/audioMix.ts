// Sound that follows the zoom (docs/kamp.md, section 14, Lyd som følger zoomen). Pure: the gain
// of each sound layer at a zoom level, interpolated between the whole levels like the picture.

import display from '../../data/display.json';

export const AUDIO_LAYERS = ['staff', 'rumble', 'distant', 'near', 'radio'] as const;
export type AudioLayer = (typeof AUDIO_LAYERS)[number];

const LAYERS = display.audio.layers as Record<AudioLayer, number[]>;

/** Gain 0–1 of a layer at a continuous zoom level 1–5. */
export function layerGain(layer: AudioLayer, level: number): number {
  const g = LAYERS[layer];
  const l = Math.min(5, Math.max(1, level)) - 1;
  const i = Math.min(3, Math.floor(l));
  const t = l - i;
  return g[i]! * (1 - t) + g[i + 1]! * t;
}

/**
 * How loud a sound at distance d (metres) from the centre of the view is, for the layer that
 * places sounds where they happen (levels 4 and 5). viewM is the visible width in metres.
 */
export function distanceGain(d: number, viewM: number): number {
  const ref = Math.max(50, viewM * 0.5);
  return 1 / (1 + (d / ref) ** 2);
}

/** Stereo pan −1 (left) to 1 (right) of a sound at screen x 0–1. */
export function pan(screenX: number): number {
  return Math.max(-1, Math.min(1, (screenX - 0.5) * 1.6));
}
