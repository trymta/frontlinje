import type { Mesh } from 'three/webgpu';

/** Physical sky with clouds, Z up (see SkyDome.js). */
export declare class SkyDome extends Mesh {
  turbidity: { value: number };
  rayleigh: { value: number };
  mieCoefficient: { value: number };
  mieDirectionalG: { value: number };
  sunPosition: { value: import('three').Vector3 };
  cloudScale: { value: number };
  cloudSpeed: { value: number };
  cloudCoverage: { value: number };
  cloudDensity: { value: number };
  cloudElevation: { value: number };
  showSunDisc: { value: number };
  exposure: { value: number };
}
