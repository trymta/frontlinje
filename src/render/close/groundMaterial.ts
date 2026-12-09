// The ground material for levels 4 and 5: photo textures (Poly Haven, CC0) blended by ground
// class, in TSL so it runs on WebGPU and on its WebGL 2 fallback alike (docs/kamp.md, section 14).
//
// The terrain layers are one texture array per map (albedo, normal, roughness), packed by
// npm run assets:import from src/data/close-materials.json. Each tile has a small class map (which
// layer each pixel is) and a modulation map (large-scale variation, trenches and craters, grey
// 0.5 = no change). The photo repeats every few metres in world space, so it lines up across tiles.

import * as THREE from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, normalMap, positionWorld, texture, uv, vec2, vec3 } from 'three/tsl';
import materials from '../../data/close-materials.json';

export interface GroundTextures {
  albedo: THREE.DataArrayTexture;
  normal: THREE.DataArrayTexture;
  roughness: THREE.DataArrayTexture;
  /** Per layer: metres per repeat, tint rgb, roughness override (or −1), as a 16 × 1 float texture. */
  lut: THREE.DataTexture;
}

export const LAYERS = materials.layers;
export const LAYER_INDEX: Record<string, number> = Object.fromEntries(LAYERS.map((l, i) => [l.id, i]));

/** Layer index per ground class for a season. */
export function layersFor(season: keyof typeof materials.ground): number[] {
  return materials.ground[season].map((id) => LAYER_INDEX[id] ?? 0);
}

async function loadStrip(url: string, layers: number, srgb: boolean): Promise<THREE.DataArrayTexture> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const bmp = await createImageBitmap(await res.blob());
  const size = bmp.width;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size * layers;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0);
  const data = new Uint8Array(ctx.getImageData(0, 0, size, size * layers).data.buffer);
  const t = new THREE.DataArrayTexture(data, size, size, layers);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Load the three texture arrays and the layer table from public/assets/terrain. */
export async function loadGroundTextures(base: string): Promise<GroundTextures> {
  const n = LAYERS.length;
  const [albedo, normal, roughness] = await Promise.all([loadStrip(`${base}assets/terrain/albedo.jpg`, n, true), loadStrip(`${base}assets/terrain/normal.jpg`, n, false), loadStrip(`${base}assets/terrain/roughness.jpg`, n, false)]);
  const lutData = new Float32Array(16 * 2 * 4);
  LAYERS.forEach((l, i) => {
    // gain: brightens a texture whose photo is darker than the ground should look (snow).
    const c = new THREE.Color(l.tint).multiplyScalar((l as { gain?: number }).gain ?? 1);
    // Row 0: metres, r, g, b (tint in linear colour). Row 1: roughness override.
    lutData.set([l.metres, c.r, c.g, c.b], i * 4);
    lutData.set([(l as { roughness?: number }).roughness ?? -1, 0, 0, 0], (16 + i) * 4);
  });
  const lut = new THREE.DataTexture(lutData, 16, 2, THREE.RGBAFormat, THREE.FloatType);
  lut.minFilter = lut.magFilter = THREE.NearestFilter;
  lut.needsUpdate = true;
  return { albedo, normal, roughness, lut };
}

/**
 * A material for one tile: `classMap` holds the layer index per pixel (R, nearest), and
 * `modulation` the tile's variation and war marks (grey 0.5 leaves the photo as it is).
 */
export function groundMaterial(t: GroundTextures, classMap: THREE.Texture, modulation: THREE.Texture): THREE.Material {
  const m = new MeshStandardNodeMaterial();
  const layer = texture(classMap, uv()).r.mul(255).add(0.5).floor();
  const lutU = layer.add(0.5).div(16);
  const row0 = texture(t.lut, vec2(lutU, 0.25));
  const row1 = texture(t.lut, vec2(lutU, 0.75));
  const wuv = positionWorld.xy.div(row0.x);
  // A second, larger repeat breaks up the tiling of the photo.
  const a1 = texture(t.albedo, wuv).depth(layer).rgb;
  const a2 = texture(t.albedo, wuv.mul(0.137).add(vec2(0.31, 0.71))).depth(layer).rgb;
  const albedo = a1.mul(0.7).add(a2.mul(0.3)).mul(vec3(row0.y, row0.z, row0.w));
  const mod = texture(modulation, uv()).rgb.mul(2);
  m.colorNode = albedo.mul(mod);
  m.normalNode = normalMap(texture(t.normal, wuv).depth(layer).rgb, vec2(1.2, 1.2));
  const rough = texture(t.roughness, wuv).depth(layer).r;
  m.roughnessNode = row1.x.lessThan(0).select(rough.mul(0.35).add(0.62), row1.x);
  m.metalnessNode = float(0);
  return m;
}
