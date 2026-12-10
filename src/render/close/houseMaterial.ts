// The material for houses, roofs and fences on levels 4 and 5 (docs/kamp.md, section 16), in TSL
// so it runs on WebGPU and on its WebGL 2 fallback. Walls use the stucco photo (Poly Haven, CC0)
// tinted per house, with windows and a darker plinth drawn in the shader; roofs are drawn as clay
// tiles, ribbed fibre-cement sheets or metal sheets; fences as boards. The geometry carries per
// vertex `uvm` (metres along and up the surface) and `mat` (kind 0 wall, 1 roof, 2 fence; style).

import * as THREE from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, clamp, float, floor, fract, fwidth, mix, sin, smoothstep, step, texture, vec3, vertexColor } from 'three/tsl';

export const HOUSE_KIND = { wall: 0, roof: 1, fence: 2 } as const;
/** Roof styles: clay tiles, ribbed fibre-cement sheets (shifer), metal sheets. */
export const ROOF_STYLE = { tiles: 0, sheets: 1, metal: 2 } as const;

export function houseMaterial(base: string): THREE.Material {
  const load = (name: string) => {
    const t = new THREE.TextureLoader().load(`${base}assets/buildings/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const wallTex = load('wall');
  const roofTex = load('roof');
  const m = new MeshStandardNodeMaterial();
  const uvm = attribute<'vec2'>('uvm', 'vec2');
  const mat = attribute<'vec2'>('mat', 'vec2');
  const kind = mat.x;
  const style = mat.y;
  const tint = vertexColor();
  const u = uvm.x;
  const v = uvm.y;
  // How many metres one pixel covers: fine patterns fade out before they would flicker.
  const px = fwidth(u).add(fwidth(v));
  const fade = (period: number) => clamp(float(1).sub(px.mul(2.5 / period)), 0, 1);

  // Walls: stucco photo, tinted; windows every 3.2 m at 0.95–2.05 m with a light frame.
  const stucco = texture(wallTex, uvm.div(3)).rgb.mul(1.25);
  const wu = fract(u.div(3.2));
  const inWin = step(0.36, wu).mul(step(wu, 0.72)).mul(step(0.95, v)).mul(step(v, 2.05));
  const inGlass = step(0.39, wu).mul(step(wu, 0.69)).mul(step(1.02, v)).mul(step(v, 1.98));
  const winCol = mix(vec3(0.85, 0.83, 0.78), vec3(0.06, 0.08, 0.1), inGlass);
  const plinth = mix(float(0.55), float(1), step(0.45, v));
  const wall = mix(stucco.mul(tint).mul(plinth), winCol, inWin.mul(fade(1.2)));

  // Roofs, by style. v runs down the slope from the ridge, u along it.
  const grain = texture(roofTex, uvm.div(4)).rgb.mul(0.5).add(0.6);
  const row = fract(v.div(0.33));
  const tileRows = smoothstep(0.0, 0.85, row).mul(0.3).add(0.7);
  const stagger = fract(u.div(0.24).add(floor(v.div(0.33)).mul(0.5)));
  const tileCols = mix(float(0.82), float(1), step(0.1, stagger));
  const tiles = mix(float(0.88), tileRows.mul(tileCols), fade(0.3));
  const sheets = mix(float(1), sin(u.mul((Math.PI * 2) / 0.18)).mul(0.13).add(0.95), fade(0.18));
  const metal = mix(float(1), mix(float(0.78), float(1), step(0.07, fract(u.div(0.5)))), fade(0.5));
  const pattern = style.lessThan(0.5).select(tiles, style.lessThan(1.5).select(sheets, metal));
  const roof = tint.mul(grain).mul(pattern);

  // Fences: vertical boards or sheets with gaps.
  const boards = mix(float(0.9), mix(float(0.62), float(1), step(0.18, fract(u.div(0.14)))), fade(0.14));
  const fence = tint.mul(boards);

  m.colorNode = kind.lessThan(0.5).select(wall, kind.lessThan(1.5).select(roof, fence));
  m.roughnessNode = kind.lessThan(0.5).select(inGlass.mul(inWin).mul(-0.75).add(0.92), style.greaterThan(1.5).select(0.55, 0.8));
  m.metalnessNode = float(0);
  m.side = THREE.DoubleSide;
  return m;
}
