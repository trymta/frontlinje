// The ground material for levels 4 and 5: photo textures (Poly Haven, CC0) blended by ground
// class, in TSL so it runs on WebGPU and on its WebGL 2 fallback alike (docs/kamp.md, section 14).
//
// The terrain layers are one texture array per map (albedo, normal, roughness), packed by
// npm run assets:import from src/data/close-materials.json. Each tile has a small class map (which
// layer each pixel is) and a modulation map (large-scale variation, trenches and craters, grey
// 0.5 = no change). The photo repeats every few metres in world space, so it lines up across tiles.

import * as THREE from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { cameraPosition, clamp, cos, float, fract, floor, fwidth, mix, normalMap, positionWorld, pow, sin, smoothstep, texture, time, uniform, uv, vec2, vec3 } from 'three/tsl';
import materials from '../../data/close-materials.json';

export interface GroundTextures {
  albedo: THREE.DataArrayTexture;
  normal: THREE.DataArrayTexture;
  roughness: THREE.DataArrayTexture;
  /** Per layer: metres per repeat, tint rgb (row 0); roughness override or −1, row strength (row 1). */
  lut: THREE.DataTexture;
  /** 256 × 256 smooth tileable fractal noise, four independent channels (see smoothNoiseTexture). */
  noise: THREE.DataTexture;
}

export const LAYERS = materials.layers;
/** The colour the water mirrors (sky by day, dark at night); CloseView sets it with the light. */
export const waterSky = uniform(new THREE.Color(0x8a9aa8));
/** How dark the drifting cloud shadows are (0 at night or under full overcast). */
export const cloudShadow = uniform(0.3);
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
    lutData.set([(l as { roughness?: number }).roughness ?? -1, (l as { rows?: number }).rows ?? 0, 0, 0], (16 + i) * 4);
  });
  const lut = new THREE.DataTexture(lutData, 16, 2, THREE.RGBAFormat, THREE.FloatType);
  lut.minFilter = lut.magFilter = THREE.NearestFilter;
  lut.needsUpdate = true;
  const noise = smoothNoiseTexture();
  return { albedo, normal, roughness, lut, noise };
}

/**
 * Smooth fractal noise that tiles, 256 × 256, four independent channels: octaves on grids of
 * 32, 16, 8 and 4 pixels with smooth interpolation. A world lookup at scale S has features from
 * S/8 down to S/64. Fixed seed (render only), so the land looks the same every time.
 */
export function smoothNoiseData(size = 256): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  let r = 0x2545f491;
  const rnd = () => {
    r ^= r << 13;
    r ^= r >>> 17;
    r ^= r << 5;
    return (r >>> 0) / 4294967296;
  };
  const octaves: [number, number][] = [
    [32, 0.5],
    [16, 0.25],
    [8, 0.15],
    [4, 0.1],
  ];
  const acc = new Float32Array(size * size * 4);
  for (const [cell, w] of octaves) {
    const g = size / cell;
    for (let ch = 0; ch < 4; ch++) {
      const grid = Array.from({ length: g * g }, rnd);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const fx = x / cell;
          const fy = y / cell;
          const ix = Math.floor(fx);
          const iy = Math.floor(fy);
          const tx = fx - ix;
          const ty = fy - iy;
          const sx = tx * tx * (3 - 2 * tx);
          const sy = ty * ty * (3 - 2 * ty);
          const at = (i: number, j: number) => grid[((j + g) % g) * g + ((i + g) % g)]!;
          const v = at(ix, iy) * (1 - sx) * (1 - sy) + at(ix + 1, iy) * sx * (1 - sy) + at(ix, iy + 1) * (1 - sx) * sy + at(ix + 1, iy + 1) * sx * sy;
          acc[(y * size + x) * 4 + ch]! += v * w;
        }
    }
  }
  // Stretch to the full byte range around 0.5, so thresholds in the shader have room.
  for (let k = 0; k < acc.length; k++) out[k] = Math.max(0, Math.min(255, Math.round(((acc[k]! - 0.5) * 2.2 + 0.5) * 255)));
  return out;
}

function smoothNoiseTexture(): THREE.DataTexture {
  const noise = new THREE.DataTexture(smoothNoiseData(), 256, 256, THREE.RGBAFormat, THREE.UnsignedByteType);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = THREE.LinearMipmapLinearFilter;
  noise.magFilter = THREE.LinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  return noise;
}

/**
 * A material for one tile: `classMap` (n × n, nearest) holds per pixel the layer (R), a hash per
 * field (G, 0 outside fields) and the direction of the field's rows (B, 0–1 for 0–180 degrees);
 * `modulation` the tile's variation, road ditches and war marks (grey 0.5 leaves the photo).
 *
 * Class edges are blended over the four nearest class pixels, with the lookup bent by a little
 * noise, so field and road edges are soft and wavy instead of stair steps. Fields get stripes
 * along their rows (broad mowing bands, tramlines and fine rows that fade with distance) and a
 * colour of their own.
 */
export function groundMaterial(t: GroundTextures, classMap: THREE.Texture, modulation: THREE.Texture, n: number, sizeM: number): THREE.Material {
  const m = new MeshStandardNodeMaterial();
  const texel = 1 / n;
  const world = positionWorld.xy;
  // Class edges bent by noise in metres (±3 m in 20 m waves, ±1.2 m in 5 m waves), so field,
  // road and garden borders wander like real ones instead of running ruler straight.
  const w1 = texture(t.noise, world.div(180)).xy.sub(0.5).mul(6);
  const w2 = texture(t.noise, world.div(40)).zw.sub(0.5).mul(2.5);
  // Roads and tracks keep their line: no bending where the unbent class is a road or a track.
  const straight = texture(classMap, uv()).r.mul(255).add(0.5).floor();
  const isLine = straight.equal(float(LAYER_INDEX.asphalt ?? 7)).or(straight.equal(float(LAYER_INDEX.track ?? 8)));
  const warp = isLine.select(vec2(0, 0), w1.add(w2).div(sizeM));
  const patch = texture(t.noise, world.div(400)).z;
  const cuv = uv().add(warp);
  const p = cuv.mul(n).sub(0.5);
  // A ragged blend across the cell edge: fine noise pushes the crossover point back and forth.
  const rag = texture(t.noise, world.div(9)).x.sub(0.5).mul(0.7);
  const f = smoothstep(0.1, 0.9, clamp(fract(p).add(rag), 0, 1));
  const base = floor(p).add(0.5).mul(texel);
  const layerAt = (at: typeof base) => texture(classMap, at).r.mul(255).add(0.5).floor();
  const lutAt = (layer: ReturnType<typeof layerAt>, row: number) => texture(t.lut, vec2(layer.add(0.5).div(16), row));
  const albedoOf = (layer: ReturnType<typeof layerAt>) => {
    const row0 = lutAt(layer, 0.25);
    const wuv = world.div(row0.x);
    // A second, larger repeat breaks up the tiling of the photo.
    // Against visible repeats: a second copy turned 37 degrees and shifted, blended in by a
    // patchy noise mask, plus a much larger repeat for slow variation.
    const a1 = texture(t.albedo, wuv).depth(layer).rgb;
    const turned = vec2(wuv.x.mul(0.799).sub(wuv.y.mul(0.602)), wuv.x.mul(0.602).add(wuv.y.mul(0.799))).mul(1.17).add(vec2(0.43, 0.19));
    const a3 = texture(t.albedo, turned).depth(layer).rgb;
    const a2 = texture(t.albedo, wuv.mul(0.137).add(vec2(0.31, 0.71))).depth(layer).rgb;
    const near = mix(a1, a3, smoothstep(0.35, 0.65, patch));
    return near.mul(0.7).add(a2.mul(0.3)).mul(vec3(row0.y, row0.z, row0.w));
  };
  const bottom = mix(albedoOf(layerAt(base)), albedoOf(layerAt(base.add(vec2(texel, 0)))), f.x);
  const top = mix(albedoOf(layerAt(base.add(vec2(0, texel)))), albedoOf(layerAt(base.add(vec2(texel, texel)))), f.x);
  const mixed = mix(bottom, top, f.y);

  // The nearest class pixel decides the field, its rows, the normal and the roughness.
  const near = texture(classMap, cuv);
  const layer = near.r.mul(255).add(0.5).floor();
  const row0 = lutAt(layer, 0.25);
  const row1 = lutAt(layer, 0.75);
  const rows = row1.y.mul(near.g.greaterThan(0).select(1, 0));
  const h = near.g;
  const ang = near.b.mul(Math.PI);
  const across = world.x.mul(sin(ang).negate()).add(world.y.mul(cos(ang)));
  const px = fwidth(across);
  // Wide strips of slightly different growth that still read from far away, and the narrower
  // mowing or spraying bands inside them.
  const wide = sin(across.div(h.mul(30).add(28)).mul(Math.PI * 2).add(sin(across.div(173)).mul(2)));
  const band = sin(across.div(h.mul(8).add(10)).mul(Math.PI * 2));
  const fine = sin(across.mul((Math.PI * 2) / 0.9)).mul(clamp(float(1).sub(px.mul(1.6)), 0, 1));
  const d = fract(across.div(24)).sub(0.5).abs().mul(24);
  const tram = smoothstep(0.45, 0.15, d.sub(0.9).abs()).mul(clamp(float(1).sub(px.mul(2.5)), 0, 1));
  const stripe = float(1).add(rows.mul(wide.mul(0.11).add(band.mul(0.06)).add(fine.mul(0.09)).sub(tram.mul(0.22))));
  // A colour per field: brighter or darker, greener or more yellow.
  const tint = mix(vec3(0.84, 1.04, 0.9), vec3(1.14, 1.0, 0.8), fract(h.mul(7.31)));
  const fieldCol = mix(vec3(1, 1, 1), tint.mul(h.sub(0.5).mul(0.45).add(1)), rows.min(1));
  // Large patches of lusher and drier ground (moisture, soil), about 100 m and 30 m across.
  const m1 = texture(t.noise, world.div(900)).x;
  const m2 = texture(t.noise, world.div(250)).y;
  const moist = m1.mul(0.6).add(m2.mul(0.4));
  const macro = mix(vec3(1.1, 1.04, 0.86), vec3(0.84, 0.94, 0.86), moist).mul(moist.sub(0.5).mul(-0.18).add(1));
  const albedo = mixed.mul(fieldCol).mul(stripe).mul(macro);

  const mod = texture(modulation, uv()).rgb.mul(2);
  const wuv = world.div(row0.x);
  // Water: small waves from two drifting noise layers, dark below and the sky mirrored at a
  // grazing angle (Fresnel), and a sharp sun glint from the low roughness.
  const isWater = layer.equal(float(LAYER_INDEX.water ?? 9));
  const n1 = texture(t.noise, world.div(40).add(vec2(time.mul(0.003), time.mul(0.002)))).xy;
  const n2 = texture(t.noise, world.div(17).sub(vec2(time.mul(0.0025), time.mul(-0.0035)))).xy;
  const wave = n1.add(n2).sub(1).mul(0.3).add(0.5);
  const view = cameraPosition.sub(positionWorld).normalize();
  const fresnel = pow(float(1).sub(view.z.abs()), 4).mul(0.85).add(0.06);
  // Shadows of clouds drifting over the land with the wind, a few hundred metres across.
  const drift = vec2(time.mul(4.5), time.mul(1.8));
  const c1 = texture(t.noise, world.add(drift).div(6000)).w;
  const c2 = texture(t.noise, world.add(drift.mul(1.3)).div(2200).add(vec2(0.37, 0.11))).w;
  const cloud = float(1).sub(smoothstep(0.52, 0.72, c1.mul(0.65).add(c2.mul(0.35))).mul(cloudShadow));
  m.colorNode = isWater.select(vec3(0.03, 0.055, 0.06), albedo.mul(mod).mul(cloud));
  m.emissiveNode = isWater.select(waterSky.mul(fresnel), vec3(0, 0, 0));
  // Gentle: a strong normal map under a low sun shows the repeat as a grid of bumps.
  m.normalNode = normalMap(isWater.select(vec3(wave.x, wave.y, 1), texture(t.normal, wuv).depth(layer).rgb), vec2(0.6, 0.6));
  const rough = texture(t.roughness, wuv).depth(layer).r;
  m.roughnessNode = isWater.select(0.07, row1.x.lessThan(0).select(rough.mul(0.35).add(0.62), row1.x));
  m.metalnessNode = float(0);
  return m;
}
