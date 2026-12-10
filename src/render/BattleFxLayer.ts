// Battle effects on the map (docs/kamp.md, sections 6 and 7) with placeholder graphics: discs,
// rings, squares and simple icons in one instanced mesh. Effects are drawn below the unit
// markers. The layer also keeps wrecks for six game hours, draws craters, worn ground and ruins
// from the provinces' wear, and puts a marker at the screen edge for battles out of view.
// Reads snapshots from the worker; never changes game state.

import * as THREE from 'three';
import type { MapData } from '../sim/mapTypes';
import type { CombatEvent } from '../sim/types';
import type { WorldSnapshot } from '../worker/protocol';
import { anchorPosition } from './anchorPos';
import { COLORS } from './palette';
import { ICONS, mulberry32, planPlayback, type Fx, type PlaybackContext } from './playback';

const MAX_INSTANCES = 4000;
const WRECK_HOURS = 6;

export type RGBA = [number, number, number, number];

export function rgba(hex: string, a = 1): RGBA {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, a];
}

const SIDE_COLORS: RGBA[] = [rgba(COLORS.ukraine), rgba(COLORS.russia), rgba('#5A4E7A')];
const C = {
  flash: rgba('#FFE7A0'),
  fire: rgba('#F2A23A'),
  earth: rgba('#5B4632'),
  smoke: rgba('#8C8A84'),
  tracer: rgba('#FFD36A'),
  drone: rgba('#1F2421'),
  wreck: rgba('#2B2A27'),
  crater: rgba('#4A3E30'),
  worn: rgba('#6E6250'),
  ruin: rgba('#3A3833'),
};

/** Shapes in the fragment shader: 0 soft disc, 1 ring, 2 square, 3+ icon from the atlas. */
export const SHAPE = { disc: 0, ring: 1, square: 2, icon: 3 };

export interface FxOptions {
  onEdgeMarkerClick: (provinceId: string) => void;
  edgeTitle: (provinceId: string) => string;
}

interface Active extends Fx {
  /** Expiry tick for wrecks. */
  until?: number;
}

export class BattleFxLayer {
  private readonly mesh: THREE.InstancedMesh;
  private readonly staticMesh: THREE.InstancedMesh;
  private readonly colorAttr: THREE.InstancedBufferAttribute;
  private readonly shapeAttr: THREE.InstancedBufferAttribute;
  private readonly sColorAttr: THREE.InstancedBufferAttribute;
  private readonly sShapeAttr: THREE.InstancedBufferAttribute;
  private readonly map: MapData;
  private readonly index = new Map<string, number>();
  private readonly opts: FxOptions;
  private readonly container: HTMLElement;
  private active: Active[] = [];
  private wrecks: Active[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly z = new THREE.Vector3(0, 0, 1);
  private wearKey = '';
  private edgeEls = new Map<string, HTMLDivElement>();
  private battles: { province: string; attacker: 'UA' | 'RU' }[] = [];
  enabled = true;

  constructor(scene: THREE.Scene, map: MapData, container: HTMLElement, opts: FxOptions) {
    this.map = map;
    this.opts = opts;
    this.container = container;
    map.provinces.forEach((p, i) => this.index.set(p.id, i));
    // Craters and ruins lie on the ground below the front line; effects above the front, below units.
    const st = makeShapeMesh(scene, MAX_INSTANCES, 8);
    this.staticMesh = st.mesh;
    this.sColorAttr = st.color;
    this.sShapeAttr = st.shape;
    const fx = makeShapeMesh(scene, MAX_INSTANCES, 14);
    this.mesh = fx.mesh;
    this.colorAttr = fx.color;
    this.shapeAttr = fx.shape;
  }

  private center(id: string): [number, number] | undefined {
    const i = this.index.get(id);
    return i === undefined ? undefined : this.map.provinces[i]!.center;
  }

  /** Anchor position from map.json (the same ids the simulation uses). */
  anchorPos(province: string, anchor: string | null): [number, number] | undefined {
    const i = this.index.get(province);
    return i === undefined ? undefined : anchorPosition(this.map.provinces[i]!, anchor);
  }

  /** Plan a batch of events from the worker and queue the effects. */
  push(events: CombatEvent[], ctx: Omit<PlaybackContext, 'position'>, now: number): void {
    if (!this.enabled || !events.length) return;
    const fx = planPlayback(events, { ...ctx, position: (p, a) => this.anchorPos(p, a) });
    for (const f of fx) {
      if (f.kind === 'wreck') this.wrecks.push({ ...f, until: f.tick + WRECK_HOURS });
      else this.active.push(f);
    }
    // Never let the queue grow without bound (a long pause with the tab hidden).
    if (this.active.length > MAX_INSTANCES * 2) this.active = this.active.filter((f) => f.at + f.dur > now).slice(-MAX_INSTANCES);
    if (this.wrecks.length > 1500) this.wrecks.splice(0, this.wrecks.length - 1500);
  }

  clear(): void {
    this.active = [];
    this.wrecks = [];
  }

  /** Craters, worn ground and ruins from wear (0–100 per province, in map order). */
  setWear(wear: Uint8Array): void {
    let key = '';
    for (let i = 0; i < wear.length; i++) if (wear[i]) key += `${i}:${wear[i]! >> 2};`;
    if (key === this.wearKey) return;
    this.wearKey = key;
    let n = 0;
    const km = this.map.coordUnitsPerKm;
    const put = (x: number, y: number, size: number, color: RGBA, shape: number) => {
      if (n >= MAX_INSTANCES) return;
      this.m.compose(this.v.set(x, y, 0.6), this.q.identity(), this.s.set(size, size, 1));
      this.staticMesh.setMatrixAt(n, this.m);
      this.sColorAttr.setXYZW(n, color[0], color[1], color[2], color[3]);
      this.sShapeAttr.setX(n, shape);
      n++;
    };
    for (let i = 0; i < wear.length; i++) {
      const w = wear[i]!;
      if (!w) continue;
      const p = this.map.provinces[i]!;
      const a = p.anchors;
      const rnd = mulberry32(i * 7919 + 13);
      const spots: [number, number][] = a ? [...Object.values(a.front).flat(), ...a.rear] : [p.center];
      if (!spots.length) spots.push(p.center);
      // Worn ground: a brownish wash over the front places, stronger with wear (thinner forest).
      // Spread evenly over all places (not just the first neighbour's), small and faint so
      // overlapping washes do not pile up into a dark blot.
      if (w >= 20) {
        const step = Math.max(1, spots.length / 16);
        for (let k = 0; k < spots.length && k / step < 16; k += step) {
          const sp = spots[Math.floor(k)]!;
          put(sp[0], sp[1], (1.2 + w / 60) * km, [C.worn[0], C.worn[1], C.worn[2], Math.min(0.22, w / 400)], SHAPE.disc);
        }
      }
      // Craters: more with wear.
      const craters = Math.min(40, Math.ceil(w / 3));
      for (let k = 0; k < craters; k++) {
        const sp = spots[Math.floor(rnd() * spots.length)]!;
        put(sp[0] + (rnd() - 0.5) * 3 * km, sp[1] + (rnd() - 0.5) * 3 * km, (0.15 + rnd() * 0.25) * km, [C.crater[0], C.crater[1], C.crater[2], 0.55], SHAPE.disc);
      }
      // Ruins in the towns from wear 50.
      if (w >= 50 && a)
        for (const t of a.towns)
          for (let k = 0; k < 5; k++) put(t.x + (rnd() - 0.5) * 1.5 * km, t.y + (rnd() - 0.5) * 1.5 * km, (0.2 + rnd() * 0.2) * km, [C.ruin[0], C.ruin[1], C.ruin[2], 0.75], SHAPE.square);
    }
    this.staticMesh.count = n;
    this.staticMesh.instanceMatrix.needsUpdate = true;
    this.sColorAttr.needsUpdate = true;
    this.sShapeAttr.needsUpdate = true;
  }

  setWorld(world: WorldSnapshot): void {
    this.battles = world.battles.map((b) => ({ province: b.province, attacker: b.attacker }));
  }

  /** Draw the effects for this frame. `gameTick` expires wrecks. */
  /** Hidden on levels 4 and 5, where the close view shows the battle itself. */
  setHidden(hidden: boolean): void {
    this.mesh.visible = !hidden;
    this.staticMesh.visible = !hidden;
  }

  update(now: number, gameTick: number, view: readonly [number, number, number, number]): void {
    this.updateEdgeMarkers(view);
    if (!this.enabled) {
      this.mesh.count = 0;
      return;
    }
    this.active = this.active.filter((f) => f.at + f.dur > now);
    this.wrecks = this.wrecks.filter((f) => (f.until ?? 0) > gameTick);
    let n = 0;
    const put = (x: number, y: number, sx: number, sy: number, angle: number, color: RGBA, alpha: number, shape: number) => {
      if (n >= MAX_INSTANCES || alpha <= 0.01) return;
      this.q.setFromAxisAngle(this.z, angle);
      this.m.compose(this.v.set(x, y, 1.5), this.q, this.s.set(sx, sy, 1));
      this.mesh.setMatrixAt(n, this.m);
      this.colorAttr.setXYZW(n, color[0], color[1], color[2], color[3] * alpha);
      this.shapeAttr.setX(n, shape);
      n++;
    };
    for (const w of this.wrecks) put(w.x, w.y, w.size, w.size * 0.7, (w.seed % 628) / 100, C.wreck, 0.9, SHAPE.square);
    for (const f of this.active) {
      if (f.at > now) continue;
      const t = Math.min(1, (now - f.at) / f.dur);
      const x = f.x + (f.x2 - f.x) * t;
      const y = f.y + (f.y2 - f.y) * t;
      switch (f.kind) {
        case 'flash':
          put(x, y, f.size * (1 + t), f.size * (1 + t), 0, C.flash, 1 - t, SHAPE.disc);
          break;
        case 'impact':
          put(x, y, f.size * (0.4 + t), f.size * (0.4 + t), 0, C.earth, 0.9 * (1 - t), SHAPE.disc);
          put(x, y, f.size * 0.5 * (1 - t), f.size * 0.5 * (1 - t), 0, C.fire, 1 - t, SHAPE.disc);
          break;
        case 'smoke':
          put(x, y, f.size * (0.6 + 0.8 * t), f.size * (0.6 + 0.8 * t), 0, C.smoke, 0.5 * (1 - t), SHAPE.disc);
          break;
        case 'burst':
          put(x, y, f.size * (0.5 + t), f.size * (0.5 + t), 0, C.fire, 1 - t * t, SHAPE.disc);
          break;
        case 'tracer': {
          const dx = f.x2 - f.x;
          const dy = f.y2 - f.y;
          const len = Math.hypot(dx, dy);
          // A short streak travelling along the line.
          const seg = Math.min(len, len * 0.25 + f.size * 4);
          put(x, y, seg, f.size, Math.atan2(dy, dx), C.tracer, 1 - t * 0.5, SHAPE.square);
          break;
        }
        case 'rocket':
          put(x, y, f.size, f.size, 0, C.flash, 1, SHAPE.disc);
          break;
        case 'drone':
          put(x, y, f.size, f.size, 0, C.drone, 1, SHAPE.square);
          break;
        case 'droneDown':
          put(x, y, f.size, f.size, t * 6, C.drone, 1 - t, SHAPE.square);
          break;
        case 'ring':
          put(x, y, f.size * (0.3 + t), f.size * (0.3 + t), 0, SIDE_COLORS[f.side]!, 1 - t, SHAPE.ring);
          break;
        case 'pulse': {
          const s = f.size * (0.6 + 0.6 * t);
          put(x, y, s, s, 0, C.fire, 0.6 * (1 - t), SHAPE.ring);
          break;
        }
        case 'capture':
          put(x, y, f.size, f.size, 0, SIDE_COLORS[f.side]!, 1 - t, SHAPE.square);
          break;
        case 'icon': {
          const k = ICONS.indexOf(f.icon ?? 'line');
          const fade = t < 0.8 ? 1 : (1 - t) * 5;
          put(x, y, f.size, f.size, 0, SIDE_COLORS[f.side]!, fade, SHAPE.icon + k);
          break;
        }
        default:
          break;
      }
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.colorAttr.needsUpdate = true;
    this.shapeAttr.needsUpdate = true;
  }

  /** Live effects (for the performance check). */
  activeCount(): number {
    return this.mesh.count;
  }

  /** Battles out of view get a small marker at the screen edge (docs/kamp.md, Regler for avspillingen). */
  private updateEdgeMarkers(view: readonly [number, number, number, number]): void {
    const [x0, y0, x1, y1] = view;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const seen = new Set<string>();
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    for (const b of this.battles) {
      const c = this.center(b.province);
      if (!c) continue;
      if (c[0] >= x0 && c[0] <= x1 && c[1] >= y0 && c[1] <= y1) continue;
      // Too far away to matter on this view: only nearby battles get a marker.
      const dx = c[0] - cx;
      const dy = c[1] - cy;
      if (Math.abs(dx) > (x1 - x0) * 3 || Math.abs(dy) > (y1 - y0) * 3) continue;
      seen.add(b.province);
      let el = this.edgeEls.get(b.province);
      if (!el) {
        el = document.createElement('div');
        el.className = `battle-edge side-${b.attacker}`;
        el.title = this.opts.edgeTitle(b.province);
        const id = b.province;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.opts.onEdgeMarkerClick(id);
        });
        el.addEventListener('pointerdown', (e) => e.stopPropagation());
        this.container.appendChild(el);
        this.edgeEls.set(b.province, el);
      }
      // Where the line from the view centre to the battle leaves the screen.
      const sx = (dx / (x1 - x0)) * w;
      const sy = (-dy / (y1 - y0)) * h;
      const k = Math.min((w / 2 - 14) / Math.max(1e-6, Math.abs(sx)), (h / 2 - 14) / Math.max(1e-6, Math.abs(sy)));
      el.style.left = `${w / 2 + sx * k}px`;
      el.style.top = `${h / 2 + sy * k}px`;
      el.style.transform = `translate(-50%, -50%) rotate(${Math.atan2(sy, sx)}rad)`;
    }
    for (const [id, el] of this.edgeEls)
      if (!seen.has(id)) {
        el.remove();
        this.edgeEls.delete(id);
      }
  }

  dispose(): void {
    for (const el of this.edgeEls.values()) el.remove();
    this.mesh.geometry.dispose();
    this.staticMesh.geometry.dispose();
  }
}

let atlasTex: THREE.Texture | null = null;

/**
 * An instanced mesh of unit quads drawn as discs, rings, squares or icons (aShape), coloured per
 * instance (aColor). Shared by the effects and the figures.
 */
export function makeShapeMesh(scene: THREE.Scene, count: number, order: number) {
  atlasTex ??= buildIconAtlas();
  const geo = new THREE.PlaneGeometry(1, 1);
  const color = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const shape = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  geo.setAttribute('aColor', color);
  geo.setAttribute('aShape', shape);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAtlas: { value: atlasTex } },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  scene.add(mesh);
  return { mesh, color, shape };
}

const VERT = /* glsl */ `
attribute vec4 aColor;
attribute float aShape;
varying vec2 vUv;
varying vec4 vColor;
varying float vShape;
void main() {
  vUv = uv;
  vColor = aColor;
  vShape = aShape;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying vec4 vColor;
varying float vShape;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = 1.0;
  vec3 col = vColor.rgb;
  if (vShape < 0.5) a = smoothstep(1.0, 0.55, r);
  else if (vShape < 1.5) a = smoothstep(0.18, 0.0, abs(r - 0.82));
  else if (vShape < 2.5) a = 1.0;
  else {
    float idx = floor(vShape - 3.0 + 0.5);
    vec4 t = texture2D(uAtlas, vec2((idx + vUv.x) / 8.0, vUv.y));
    // Icon on a disc in the side colour.
    float disc = smoothstep(1.0, 0.9, r);
    col = mix(vColor.rgb, t.rgb, t.a);
    a = max(disc * 0.9, t.a);
  }
  float alpha = vColor.a * a;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}`;

/** Simple icons drawn with canvas paths: breakthrough, line lost, rout, retreat, surrender, detected. */
function buildIconAtlas(): THREE.Texture {
  const S = 64;
  const canvas = document.createElement('canvas');
  canvas.width = S * 8;
  canvas.height = S;
  const g = canvas.getContext('2d');
  if (g) {
    g.strokeStyle = '#F4EFE3';
    g.fillStyle = '#F4EFE3';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const at = (i: number, draw: () => void) => {
      g.save();
      g.translate(i * S + S / 2, S / 2);
      draw();
      g.restore();
    };
    // Canvas y is down; the texture is flipped, so draw upside down where it matters.
    at(0, () => {
      g.beginPath();
      g.moveTo(-18, 0);
      g.lineTo(16, 0);
      g.moveTo(4, -12);
      g.lineTo(18, 0);
      g.lineTo(4, 12);
      g.stroke();
    });
    at(1, () => {
      g.beginPath();
      g.moveTo(-18, -7);
      g.lineTo(18, -7);
      g.moveTo(-18, 7);
      g.lineTo(18, 7);
      g.stroke();
    });
    at(2, () => {
      g.beginPath();
      g.moveTo(-4, -14);
      g.lineTo(-16, 0);
      g.lineTo(-4, 14);
      g.moveTo(10, -14);
      g.lineTo(-2, 0);
      g.lineTo(10, 14);
      g.stroke();
    });
    at(3, () => {
      g.beginPath();
      g.moveTo(4, -14);
      g.lineTo(-8, 0);
      g.lineTo(4, 14);
      g.stroke();
    });
    at(4, () => {
      g.beginPath();
      g.moveTo(-12, 18);
      g.lineTo(-12, -18);
      g.stroke();
      g.fillRect(-12, -18, 26, 16);
    });
    at(5, () => {
      g.beginPath();
      g.moveTo(0, -16);
      g.lineTo(0, 4);
      g.stroke();
      g.beginPath();
      g.arc(0, 14, 3.5, 0, Math.PI * 2);
      g.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = true;
  return tex;
}
