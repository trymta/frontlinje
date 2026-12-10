// Graphics levels Lav, Middels and Høy (docs/kamp.md, section 14, Ytelse og grafikknivåer).
// Pure, no Three.js: the choice at first start and the automatic lowering are testable. The
// simulation is the same on every level.

import display from '../../data/display.json';

export type TierId = 'low' | 'medium' | 'high';
export const TIERS: readonly TierId[] = ['low', 'medium', 'high'];

export interface Tier {
  targetFps: number;
  soldiers: number;
  vehicles: number;
  particles: number;
  shadows: 'off' | 'level5' | 'level4';
  post: 'off' | 'glow' | 'all';
  sprites: boolean;
  grassPerChunk: number;
  treeDensity: number;
}

const G = display.graphics;

export function tier(id: TierId): Tier {
  return G.tiers[id] as Tier;
}

export interface GpuInfo {
  /** 'webgpu' or 'webgl2'. */
  backend: string;
  /** Unmasked renderer string where the browser gives it, else ''. */
  renderer: string;
  cores: number;
  /** navigator.deviceMemory in GB where known, else 0. */
  memoryGb: number;
  mobile: boolean;
}

const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;
const INTEGRATED = /intel|uhd|iris|mali|adreno|powervr|apple m1(?! (pro|max|ultra))|radeon\(tm\) graphics|vega \d graphics/i;
const DISCRETE = /rtx|gtx|radeon rx|arc a|apple m\d (pro|max|ultra)|apple m[2-9]/i;

/** The level picked at first start from what the browser says about the machine. */
export function autoTier(g: GpuInfo): TierId {
  if (SOFTWARE.test(g.renderer) || g.mobile) return 'low';
  if (DISCRETE.test(g.renderer) && g.cores >= 6 && (g.memoryGb === 0 || g.memoryGb >= 8)) return 'high';
  if (INTEGRATED.test(g.renderer) && g.cores < 4) return 'low';
  return 'medium';
}

/**
 * Lowers the level when the frame rate stays under the target for a while (the player can still
 * raise it again by hand). Feed it one frame time per frame.
 */
export class TierGovernor {
  current: TierId;
  /** Real seconds the frame rate has been too low. */
  private lowFor = 0;
  private readonly frames: number[] = [];
  auto = true;

  constructor(start: TierId) {
    this.current = start;
  }

  /** Record a frame (dt in seconds). Returns the new level if it was lowered. */
  frame(dt: number): TierId | null {
    this.frames.push(dt);
    if (this.frames.length > 60) this.frames.shift();
    if (!this.auto || this.frames.length < 30) return null;
    const avg = this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
    const fps = 1 / Math.max(1e-6, avg);
    const want = tier(this.current).targetFps * G.lowerBelowShare;
    this.lowFor = fps < want ? this.lowFor + dt : 0;
    if (this.lowFor >= G.lowerAfterS) {
      const i = TIERS.indexOf(this.current);
      if (i > 0) {
        this.current = TIERS[i - 1]!;
        this.lowFor = 0;
        this.frames.length = 0;
        return this.current;
      }
    }
    return null;
  }
}

/** Shadows on at this zoom level for the tier. */
export function shadowsOn(t: Tier, level: number): boolean {
  return t.shadows === 'level4' ? level >= 3.8 : t.shadows === 'level5' ? level >= 4.5 : false;
}
