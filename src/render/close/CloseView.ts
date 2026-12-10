// Levels 4 and 5 (docs/kamp.md, sections 14 to 17): the battlefield under the staff map.
//
// A second canvas lies under the map's canvas and is drawn with Three.js' WebGPU renderer, which
// falls back to WebGL 2 where WebGPU is missing. From level 3.55 it follows the map camera
// exactly (in metres, with the ground's real height), and the map fades its paper ground away so
// the terrain, buildings, trees and figures show through; the map's front line, arrows, plates
// and routes stay on top. It reads snapshots and events and never changes the game state.

import * as THREE from 'three';
import { RenderPipeline, WebGPURenderer } from 'three/webgpu';
import { pass, vec3, vec4, float, dot, mix, uniform } from 'three/tsl';
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { CSMShadowNode } from 'three/examples/jsm/csm/CSMShadowNode.js';
import display from '../../data/display.json';
import type { MapData } from '../../sim/mapTypes';
import type { CombatEvent } from '../../sim/types';
import type { BattleView, ControlSnapshot, UnitView } from '../../worker/protocol';
import { Choreography, type Caps } from './choreography';
import { FigureMeshes } from './FigureMeshes';
import { autoTier, shadowsOn, tier, TierGovernor, type GpuInfo, type Tier, type TierId } from './graphicsTier';
import { cloudShadow, loadGroundTextures, waterSky } from './groundMaterial';
import { Props } from './Props';
import { demFromRgba, heightAt, makeSlice, type Slice, type SliceData } from './terrain';
import { TerrainTiles, type ProvinceInfo, type Season } from './TerrainTiles';
import { SkyDome } from './SkyDome';
import { ZoomAudio } from './ZoomAudio';

export interface CloseViewOptions {
  map: MapData;
  /** Base URL of the public folder (import.meta.env.BASE_URL). */
  base: string;
  /** Province index at a point in map units, or −1. */
  provinceAt: (x: number, y: number) => number;
  /** Graphics level chosen in the settings, or 'auto'. */
  tier: TierId | 'auto';
  forceWebGL?: boolean;
}

export interface CameraState {
  /** Map camera in map units. */
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  fov: number;
  aspect: number;
  /** Ground point the camera looks at (map units). */
  target: THREE.Vector2;
}

export type CloseSettings = { blood: boolean; casualties: 'full' | 'simplified'; rings: boolean };

const SLICES: string[] = (display as unknown as { slices?: string[] }).slices ?? ['robotyne'];

export class CloseView {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: WebGPURenderer;
  backend: 'webgpu' | 'webgl2' = 'webgl2';
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 1, 50_000);
  private readonly sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
  private readonly csm: CSMShadowNode;
  private readonly post: RenderPipeline;
  /** 0: no grading or bloom (Lav), 1: full. */
  private readonly gradeAmount = uniform(1);
  /** Physical sky with clouds; follows the camera. */
  private readonly sky = new SkyDome();
  private readonly hemi = new THREE.HemisphereLight(0xc8d4e0, 0x5a4a38, 1.1);
  private readonly opts: CloseViewOptions;
  private readonly map: MapData;
  private readonly M: number;
  private slices: Slice[] = [];
  readonly terrain: TerrainTiles;
  readonly props: Props;
  readonly figures: FigureMeshes;
  readonly choreo: Choreography;
  readonly audio = new ZoomAudio();
  private readonly governor: TierGovernor;
  private tierId: TierId;
  private tierAuto: boolean;
  private origin: [number, number] | null = null;
  private hRef = 0;
  private control: ControlSnapshot | null = null;
  private units: UnitView[] = [];
  private battles: BattleView[] = [];
  private night = false;
  private date = new Date('2023-06-08T04:30:00Z');
  private gameTick = 0;
  private tickMs = 1000;
  private readonly provInfo = new Map<number, ProvinceInfo>();
  private ready = false;
  private visible = false;
  private lastFrame = 0;
  /** Smoothed frames per second, for the performance check (72.7). */
  private fps = 0;
  private viewM = 1000;
  private level = 4;
  private readonly frustum = new THREE.Frustum();
  private readonly pv = new THREE.Matrix4();
  settings: CloseSettings = { blood: true, casualties: 'full', rings: false };

  private constructor(container: HTMLElement, opts: CloseViewOptions) {
    this.opts = opts;
    this.map = opts.map;
    this.M = 1000 / opts.map.coordUnitsPerKm;
    this.renderer = new WebGPURenderer({ antialias: true, forceWebGL: !!opts.forceWebGL, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'close-view';
    container.insertBefore(this.canvas, container.firstChild);
    this.canvas.style.display = 'none';

    const env = {
      slices: this.slices,
      provinceAt: (x: number, y: number) => this.provinceInfo(x, y),
    };
    this.terrain = new TerrainTiles(env);
    this.props = new Props({ ...env, height: (x, y) => this.terrain.height(x, y), towns: () => this.townsNear() });
    this.scene.add(this.terrain.group, this.props.group);
    this.tierAuto = opts.tier === 'auto';
    this.tierId = opts.tier === 'auto' ? 'medium' : opts.tier;
    this.governor = new TierGovernor(this.tierId);
    this.governor.auto = this.tierAuto;
    const t = tier('high');
    this.figures = new FigureMeshes(t.soldiers, t.vehicles, t.particles);
    this.scene.add(this.figures.group);
    this.choreo = new Choreography({
      anchor: (p, a) => this.anchorM(p, a),
      center: (p) => {
        const i = this.provinceIndex.get(p);
        const c = i === undefined ? undefined : this.map.provinces[i]!.center;
        return c ? [c[0] * this.M, c[1] * this.M] : undefined;
      },
    });
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.6;
    // Cascaded shadow maps: sharp shadows near the camera and long ones to the horizon.
    this.csm = new CSMShadowNode(this.sun, { cascades: 3, maxFar: 6000, mode: 'practical', lightMargin: 600 });
    this.csm.fade = true;
    this.sun.shadow.shadowNode = this.csm;
    // Warm grading and a little bloom (section 16: light and colour), on Middels and Høy.
    const scenePass = pass(this.scene, this.camera);
    const col = scenePass.getTextureNode('output');
    const glow = bloom(col, 0.22, 0.35, 0.9);
    const lit = col.add(glow);
    const luma = dot(lit.rgb, vec3(0.2126, 0.7152, 0.0722));
    // A touch more colour, warmer highlights, slightly cooler shadows.
    const sat = mix(vec3(luma), lit.rgb, float(1.12));
    const graded = sat.mul(mix(vec3(0.97, 0.99, 1.03), vec3(1.06, 1.0, 0.9), luma.clamp(0, 1)));
    this.post = new RenderPipeline(this.renderer);
    this.post.outputNode = vec4(mix(lit.rgb, graded, this.gradeAmount), 1);
    this.scene.add(this.sun, this.sun.target, this.hemi);
    this.scene.fog = new THREE.Fog(0xb9c2c6, 4000, 30_000);
    this.scene.background = new THREE.Color(0xb9c2c6);
    this.sky.turbidity.value = 4;
    this.sky.rayleigh.value = 1.4;
    this.sky.mieCoefficient.value = 0.006;
    this.sky.mieDirectionalG.value = 0.85;
    this.sky.cloudCoverage.value = 0.35;
    this.sky.cloudDensity.value = 0.5;
    this.sky.cloudElevation.value = 0.6;
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -1;
    this.scene.add(this.sky);
    this.map.provinces.forEach((p, i) => this.provinceIndex.set(p.id, i));
  }

  private readonly provinceIndex = new Map<string, number>();

  /** Create the view; the renderer, the slices and the photo textures load in the background. */
  static async create(container: HTMLElement, opts: CloseViewOptions): Promise<CloseView> {
    const v = new CloseView(container, opts);
    await v.renderer.init();
    const backend = (v.renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2';
    v.backend = backend;
    if (v.tierAuto) {
      v.tierId = autoTier(await gpuInfo(backend));
      v.governor.current = v.tierId;
    }
    await Promise.all(
      SLICES.map(async (name) => {
        try {
          const meta = (await (await fetch(`${opts.base}slices/${name}.json`)).json()) as SliceData;
          const blob = await (await fetch(`${opts.base}slices/${meta.dem.file}`)).blob();
          const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
          const cv = new OffscreenCanvas(bmp.width, bmp.height);
          const ctx = cv.getContext('2d', { colorSpace: 'srgb' })!;
          ctx.drawImage(bmp, 0, 0);
          const px = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
          v.slices.push(makeSlice(meta, demFromRgba(px, meta.dem.n)));
        } catch (e) {
          console.warn(`slice ${name} not loaded`, e);
        }
      }),
    );
    v.props.useHouseTextures(opts.base);
    // Photo textures come when they are loaded; the tiles before that are painted.
    loadGroundTextures(opts.base)
      .then((t) => {
        v.terrain.textures = t;
        v.terrain.clear();
      })
      .catch((e) => console.warn('ground textures not loaded', e));
    v.ready = true;
    return v;
  }

  get tierName(): TierId {
    return this.tierId;
  }

  get currentTier(): Tier {
    return tier(this.tierId);
  }

  /** Choose the graphics level ('auto' picks from the machine and lowers when slow). */
  setTier(id: TierId | 'auto'): void {
    this.tierAuto = id === 'auto';
    this.governor.auto = this.tierAuto;
    if (id !== 'auto') {
      this.tierId = id;
      this.governor.current = id;
    }
    this.props.clear();
  }

  setUnits(units: UnitView[]): void {
    this.units = units;
    this.syncChoreo();
  }

  setBattles(battles: BattleView[], night: boolean): void {
    this.battles = battles;
    this.night = night;
  }

  setControl(c: ControlSnapshot): void {
    const before = this.control;
    this.control = c;
    // New trenches or more wear change the ground: repaint (rarely, only when it changed).
    if (before && this.provInfo.size) {
      let changed = false;
      for (const [i, p] of this.provInfo) {
        const tr = (c.trenches[i] ?? 0) / 100;
        const w = c.wear[i] ?? 0;
        if (Math.floor(tr) !== Math.floor(p.trenches) || Math.abs(w - p.wear) >= 5) {
          changed = true;
          break;
        }
      }
      if (changed) {
        this.provInfo.clear();
        this.terrain.clear();
        this.props.clear();
      }
    }
  }

  setClock(tick: number, iso: string, tickMs: number): void {
    this.gameTick = tick;
    this.tickMs = tickMs;
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) {
      const season = seasonOf(d);
      if (season !== this.terrain.season) {
        this.terrain.season = season;
        this.props.season = season;
        this.terrain.clear();
        this.props.clear();
      }
      this.date = d;
    }
  }

  playEvents(events: CombatEvent[], now: number): void {
    if (!this.visible) return;
    this.choreo.play(events, now, this.tickMs);
  }

  setSettings(s: Partial<CloseSettings>): void {
    this.settings = { ...this.settings, ...s };
    this.choreo.settings = { blood: this.settings.blood, casualties: this.settings.casualties };
  }

  private caps(): Caps {
    const t = this.currentTier;
    return { soldiers: t.soldiers, vehicles: t.vehicles, effects: t.particles };
  }

  private target = { x: 0, y: 0 };

  private syncChoreo(): void {
    if (!this.visible) return;
    this.choreo.sync(this.units, this.battles, { x: this.target.x, y: this.target.y, r: Math.max(900, this.viewM * 0.9) }, performance.now(), this.caps(), this.tickMs);
  }

  /** Centre of a unit's figures in map units (for locking the camera on it), or null. */
  unitCentre(id: string): [number, number] | null {
    let x = 0;
    let y = 0;
    let n = 0;
    for (const s of this.choreo.soldiers) {
      if (s.unit !== id || s.state === 'fallen') continue;
      x += s.x;
      y += s.y;
      n++;
    }
    for (const v of this.choreo.vehicles) {
      if (v.unit !== id || v.state === 'wreck') continue;
      x += v.x;
      y += v.y;
      n++;
    }
    return n ? [x / n / this.M, y / n / this.M] : null;
  }

  private anchorM(province: string, anchor: string | null): [number, number] | undefined {
    const i = this.provinceIndex.get(province);
    if (i === undefined) return undefined;
    const p = this.map.provinces[i]!;
    const a = p.anchors;
    let pt: readonly [number, number] | undefined;
    if (anchor && a) {
      const parts = anchor.split(':');
      const k = Number(parts[parts.length - 1]);
      if (parts[0] === 'f') pt = a.front[parts[1]!]?.[k];
      else if (parts[0] === 'r') pt = a.rear[k];
      else if (parts[0] === 'a') pt = a.artillery[k];
      else if (parts[0] === 't') pt = a.towns[k] ? [a.towns[k]!.x, a.towns[k]!.y] : undefined;
      else if (parts[0] === 'j') pt = a.junctions[k] ? [a.junctions[k]!.x, a.junctions[k]!.y] : undefined;
      else if (parts[0] === 's') pt = a.strongpoints[k] ? [a.strongpoints[k]!.x, a.strongpoints[k]!.y] : undefined;
    }
    pt ??= p.center;
    return [pt[0] * this.M, pt[1] * this.M];
  }

  private provinceInfo(x: number, y: number): ProvinceInfo | undefined {
    const i = this.opts.provinceAt(x / this.M, y / this.M);
    if (i < 0) return undefined;
    let info = this.provInfo.get(i);
    if (!info) {
      const p = this.map.provinces[i]!;
      const c = this.control;
      info = {
        terrain: p.terrain,
        trenches: c ? (c.trenches[i] ?? 0) / 100 : 0,
        wear: c ? (c.wear[i] ?? 0) : 0,
        frontLines: p.anchors ? Object.values(p.anchors.front).map((pts) => pts.flatMap((q) => [q[0] * this.M, q[1] * this.M])) : [],
        center: [p.center[0] * this.M, p.center[1] * this.M],
      };
      this.provInfo.set(i, info);
    }
    return info;
  }

  private towns: { x: number; y: number }[] = [];
  private townsNear(): readonly { x: number; y: number }[] {
    return this.towns;
  }

  private rebase(x: number, y: number): void {
    const ox = Math.round(x / 1000) * 1000;
    const oy = Math.round(y / 1000) * 1000;
    if (!this.origin) {
      this.terrain.base = heightAt(this.slices, ox, oy);
    }
    this.origin = [ox, oy];
    this.terrain.origin = this.origin;
    this.props.origin = this.origin;
    // Villages within 40 km.
    this.towns = [];
    for (const p of this.map.provinces) {
      if (Math.hypot(p.center[0] * this.M - ox, p.center[1] * this.M - oy) > 60_000) continue;
      for (const t of p.anchors?.towns ?? []) this.towns.push({ x: t.x * this.M, y: t.y * this.M });
    }
  }

  /** Whether a point in metres is on screen now. */
  private inView = (x: number, y: number): boolean => {
    if (!this.origin) return false;
    const z = this.terrain.height(x, y);
    return this.frustum.containsPoint(new THREE.Vector3(x - this.origin[0], y - this.origin[1], z));
  };

  /** Screen x (0–1) and distance to the view centre of a point, for placing sounds. */
  private where = (x: number, y: number): { sx: number; d: number } | null => {
    if (!this.origin) return null;
    const v = new THREE.Vector3(x - this.origin[0], y - this.origin[1], this.terrain.height(x, y)).project(this.camera);
    if (v.z > 1 || Math.abs(v.x) > 1.3) return null;
    return { sx: (v.x + 1) / 2, d: Math.hypot(x - this.target.x, y - this.target.y) };
  };

  /**
   * Draw a frame for the map camera at a zoom level. amount 0 hides the view (the map's paper is
   * on top anyway); from the close view's start level it draws under the fading map.
   */
  frame(cam: CameraState, level: number, viewWidthUnits: number, show: boolean, now: number, size: { w: number; h: number }): void {
    this.level = level;
    this.audio.setLevel(level);
    if (!show || !this.ready) {
      if (this.visible) {
        this.canvas.style.display = 'none';
        this.visible = false;
      }
      this.audio.update(now, [], () => null, this.viewM);
      return;
    }
    if (!this.visible) {
      this.canvas.style.display = 'block';
      this.visible = true;
    }
    const M = this.M;
    if (this.canvas.width !== Math.floor(size.w * this.renderer.getPixelRatio()) || this.canvas.height !== Math.floor(size.h * this.renderer.getPixelRatio())) this.renderer.setSize(size.w, size.h, false);
    this.canvas.style.width = `${size.w}px`;
    this.canvas.style.height = `${size.h}px`;
    const tx = cam.target.x * M;
    const ty = cam.target.y * M;
    if (!this.origin || Math.hypot(tx - this.origin[0], ty - this.origin[1]) > 4000) {
      this.rebase(tx, ty);
      this.props.clear();
    }
    const [ox, oy] = this.origin!;
    const moved = Math.hypot(tx - this.target.x, ty - this.target.y) > Math.max(150, this.viewM * 0.25);
    this.target = { x: tx, y: ty };
    this.viewM = viewWidthUnits * M;
    // The map camera looks at z = 0; here the ground under the view centre is at hRef.
    const hc = this.terrain.height(tx, ty);
    this.hRef += (hc - this.hRef) * (this.lastFrame ? 0.2 : 1);
    const c = this.camera;
    c.fov = cam.fov;
    c.aspect = cam.aspect;
    c.position.set(cam.position.x * M - ox, cam.position.y * M - oy, cam.position.z * M + this.hRef);
    // Never under the minimum height above the ground right below the camera.
    const below = this.terrain.height(cam.position.x * M, cam.position.y * M);
    c.position.z = Math.max(c.position.z, below + display.zoom.minCameraHeightM);
    c.quaternion.copy(cam.quaternion);
    const dist = Math.hypot(cam.position.x - cam.target.x, cam.position.y - cam.target.y, cam.position.z) * M;
    c.near = Math.max(0.5, dist * 0.02);
    // Far enough for the horizon at the full tilt; the sky box sits just inside it.
    c.far = dist * 30 + 60_000;
    this.sky.position.copy(c.position);
    this.sky.scale.setScalar(c.far * 1.1);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.pv);
    const t = this.currentTier;
    // Fog and haze: distance becomes visible (section 16), more at night and in bad weather.
    // Haze takes over colour and contrast with distance: little near the view centre, the
    // horizon fully in haze.
    const fog = this.scene.fog as THREE.Fog;
    fog.near = dist * 0.8;
    fog.far = dist * 9 + 9000;

    this.terrain.update({ x: cam.position.x * M, y: cam.position.y * M, z: Math.max(1, c.position.z - hc) }, { x: tx, y: ty });
    this.props.density = t.treeDensity;
    this.props.grass.perChunk = t.grassPerChunk;
    const shadows = shadowsOn(t, level);
    if (shadows !== this.props.shadows) {
      this.props.shadows = shadows;
      this.props.clear();
    }
    this.props.update({ x: tx, y: ty }, Math.min(6000, Math.max(1500, dist * 2.5)));
    this.lightFor(tx, ty, dist, shadows);
    // Cascades out to a few times the view distance (long shadows towards the horizon).
    const maxFar = Math.min(12_000, Math.max(1500, dist * 5));
    if (Math.abs(maxFar - this.csm.maxFar) > this.csm.maxFar * 0.2) {
      this.csm.maxFar = maxFar;
      if (this.csm.mainFrustum) this.csm.updateFrustums();
    }
    // Figures: from the choreography, with the game time for the rule on the fallen.
    if (moved) this.syncChoreo();
    const gameMin = this.gameTick * 60;
    this.choreo.update(now, gameMin, this.inView, this.caps());
    const scale = Math.pow(Math.min(3, Math.max(1, this.viewM / 250)), 0.7);
    this.figures.setShadows(shadows);
    this.figures.draw(this.choreo, { origin: [ox, oy], height: (x, y) => this.terrain.height(x, y), camera: c, now, scale, rings: this.settings.rings, blood: this.settings.blood, night: this.night });
    this.audio.update(now, this.choreo.effects, this.where, this.viewM);
    if (t.post === 'off') this.renderer.render(this.scene, c);
    else this.post.render();
    const dt = this.lastFrame ? (now - this.lastFrame) / 1000 : 0;
    this.lastFrame = now;
    if (dt > 0 && dt < 1) this.fps += (1 / dt - this.fps) * 0.05;
    if (dt > 0 && dt < 1) {
      const lowered = this.governor.frame(dt);
      if (lowered) {
        this.tierId = lowered;
        this.props.clear();
      }
    }
  }

  /** Sun for the date, time and place (section 16: physically placed sun), moon at night. */
  private lightFor(x: number, y: number, dist: number, shadows: boolean): void {
    const [lon, lat] = unprojectMetres(x, y, this.map.projection);
    const { elevation, azimuth } = sunPosition(this.date, lat, lon);
    const night = this.night || elevation < -2;
    const el = Math.max(4, elevation) * (Math.PI / 180);
    const az = azimuth * (Math.PI / 180);
    const d = Math.max(800, dist * 1.5);
    const [ox, oy] = this.origin!;
    this.sun.position.set(x - ox + Math.sin(az) * Math.cos(el) * d, y - oy + Math.cos(az) * Math.cos(el) * d, this.terrain.height(x, y) + Math.sin(el) * d);
    this.sun.target.position.set(x - ox, y - oy, this.terrain.height(x, y));
    this.sun.target.updateMatrixWorld();
    const low = Math.min(1, Math.max(0, elevation / 25));
    // The sky's sun from the real elevation (below the horizon at night).
    const re = elevation * (Math.PI / 180);
    this.sky.sunPosition.value.set(Math.sin(az) * Math.cos(re), Math.cos(az) * Math.cos(re), Math.sin(re));
    this.sky.visible = !night;
    if (night) {
      this.sun.color.set(0x8fa4c8);
      this.sun.intensity = 0.25;
      this.hemi.intensity = 0.25;
      (this.scene.background as THREE.Color).set(0x1c222b);
      (this.scene.fog as THREE.Fog).color.set(0x1c222b);
      waterSky.value.set(0x0c1016);
      cloudShadow.value = 0;
    } else {
      // Warmer and weaker near the horizon (morning light).
      this.sun.color.setRGB(1, 0.82 + 0.15 * low, 0.66 + 0.28 * low);
      this.sun.intensity = 2.2 + 1.4 * low;
      this.hemi.intensity = 0.55 + 0.25 * low;
      // Haze close to the sky's colour at the horizon, so the ground melts into it.
      const haze = this.terrain.season === 'winter' ? 0xc4ccd4 : low < 0.5 ? 0xc9c4b8 : 0xb4c0cb;
      (this.scene.background as THREE.Color).set(haze);
      (this.scene.fog as THREE.Fog).color.set(haze);
      // What the water mirrors: the sky, bluer overhead than the haze at the horizon.
      waterSky.value.set(haze).lerp(new THREE.Color(0x7d9ab8), 0.35).multiplyScalar(0.55);
      cloudShadow.value = 0.32 * Math.min(1, low * 3 + 0.4);
    }
    this.sun.castShadow = shadows;
    const s = this.sun.shadow.camera;
    const half = Math.min(2500, Math.max(300, dist * 0.9));
    s.left = -half;
    s.right = half;
    s.top = half;
    s.bottom = -half;
    s.near = 1;
    s.far = d * 3;
    s.updateProjectionMatrix();
  }

  /** Numbers for the performance check and the screenshots. */
  stats(): { soldiers: number; vehicles: number; effects: number; tiles: number; settled: boolean; backend: string; tier: TierId; fps: number } {
    return { ...this.figures.drawn, fps: Math.round(this.fps), tiles: this.terrain.tileCount, settled: this.terrain.settled, backend: this.backend, tier: this.tierId };
  }

  dispose(): void {
    this.terrain.clear();
    this.props.clear();
    this.renderer.dispose();
    this.canvas.remove();
  }
}

function seasonOf(d: Date): Season {
  const m = d.getUTCMonth() + 1;
  if (m === 12 || m <= 2) return 'winter';
  if (m === 3 || m === 4 || m === 11) return 'mud';
  if (m === 10) return 'autumn';
  return 'summer';
}

/** Inverse of the map's Lambert azimuthal equal-area projection, metres to degrees. */
function unprojectMetres(xm: number, ym: number, p: MapData['projection']): [number, number] {
  const D = Math.PI / 180;
  const x = xm / 1000;
  const y = ym / 1000;
  const rho = Math.hypot(x, y);
  if (rho === 0) return [p.lon0, p.lat0];
  const c = 2 * Math.asin(rho / (2 * p.earthRadiusKm));
  const lat = Math.asin(Math.cos(c) * Math.sin(p.lat0 * D) + (y * Math.sin(c) * Math.cos(p.lat0 * D)) / rho);
  const lon = p.lon0 * D + Math.atan2(x * Math.sin(c), rho * Math.cos(p.lat0 * D) * Math.cos(c) - y * Math.sin(p.lat0 * D) * Math.sin(c));
  return [lon / D, lat / D];
}

/** Solar elevation and azimuth (degrees, azimuth from north clockwise), NOAA approximation. */
export function sunPosition(date: Date, lat: number, lon: number): { elevation: number; azimuth: number } {
  const D = Math.PI / 180;
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const doy = (date.getTime() - start) / 86_400_000;
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60;
  const g = ((2 * Math.PI) / 365) * (doy + (hour - 12) / 24);
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const tst = hour * 60 + eqt + 4 * lon;
  const ha = (tst / 4 - 180) * D;
  const phi = lat * D;
  const cosZ = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(ha);
  const zen = Math.acos(Math.max(-1, Math.min(1, cosZ)));
  const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));
  return { elevation: 90 - zen / D, azimuth: (az / D + 180 + 360) % 360 };
}

/** What the browser tells about the graphics card, for the first choice of graphics level. */
async function gpuInfo(backend: string): Promise<GpuInfo> {
  let renderer = '';
  try {
    const gpu = (navigator as unknown as { gpu?: { requestAdapter: () => Promise<{ info?: { vendor?: string; architecture?: string; description?: string } } | null> } }).gpu;
    const a = gpu ? await gpu.requestAdapter() : null;
    if (a?.info) renderer = `${a.info.vendor ?? ''} ${a.info.architecture ?? ''} ${a.info.description ?? ''}`;
  } catch {
    /* no WebGPU */
  }
  if (!renderer) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      if (gl && ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    } catch {
      /* none */
    }
  }
  const nav = navigator as unknown as { deviceMemory?: number; userAgentData?: { mobile?: boolean } };
  return { backend, renderer, cores: navigator.hardwareConcurrency || 4, memoryGb: nav.deviceMemory ?? 0, mobile: !!nav.userAgentData?.mobile || /Mobi|Android/i.test(navigator.userAgent) };
}
