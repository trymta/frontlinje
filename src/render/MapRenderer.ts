// The strategic map in Three.js, seen from above (zoom levels 1–3, chapter 27 and 49).
// Reads map.json and control snapshots; never changes game state. User input is reported
// through callbacks so the UI can turn it into selections or orders.

import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { MapData, FlatPolygon } from '../sim/mapTypes';
import type { Terrain } from '../sim/types';
import type { ControlSnapshot, RouteView, UnitView, WorldSnapshot } from '../worker/protocol';
import { COLORS, TERRAIN_COLORS } from './palette';
import { PickGrid } from './pickGrid';
import { UnitLayer, type UnitLayerOptions } from './UnitLayer';
import { OverlayLayer, type OverlayOptions } from './OverlayLayer';
import { BattleFxLayer, type FxOptions } from './BattleFxLayer';
import { FigureLayer } from './FigureLayer';
import type { CombatEvent } from '../sim/types';
import { closeActive, closeAmount, fovDeg, frontWidthPx, MAX_VIEW_KM, MIN_CAMERA_HEIGHT_M, MIN_VIEW_KM, paperAmount, terrainDetail, tiltDeg, zoomLevel } from './zoom';
import type { CloseView, CloseSettings } from './close/CloseView';
import type { TierId } from './close/graphicsTier';

/** Real milliseconds one tick takes at speeds 0–5 (the worker's ticks per second). */
const TICK_MS = [1000, 1000, 500, 250, 125, 1000 / 24];

export interface MapRendererOptions {
  /** Label text for a city id (the UI owns translations). */
  cityLabel: (cityId: string) => string;
  onHover?: (provinceId: string | null) => void;
  /** Left click on the map (not on a unit). Shift is passed so the UI can keep the selection. */
  onSelect?: (provinceId: string | null, shift: boolean) => void;
  /** Box drawn with the left button: own units inside it. */
  onBoxSelect?: (unitIds: string[], additive: boolean) => void;
  /** Right button pressed, moved to another province while held, and released (chapter 1). */
  onRightDown?: (provinceId: string | null) => void;
  onRightDrag?: (provinceId: string | null) => void;
  onRightUp?: (provinceId: string | null) => void;
  units: Omit<UnitLayerOptions, 'forwardPointer' | 'forwardWheel'>;
  overlay: OverlayOptions;
  fx: FxOptions;
  /** The player dropped a battalion on another anchor in its province. */
  onMoveBattalion?: (unitId: string, battalion: number, anchor: string) => void;
  /** Tooltip of the compass on levels 4 and 5. */
  compassTitle?: string;
}

/** Field colours on level 3: wheat, green crop, ploughed earth, sunflower stubble. */
const FIELD_COLORS = ['#CDBF8E', '#A9AC6E', '#9C8462', '#C2B276'];

const TERRAIN_INDEX: Record<Terrain, number> = { plains: 0, forest: 1, marsh: 2, urban: 3, mountain: 4 };
const DATA_TEX_WIDTH = 256;

/** View width (km) below which hromada borders start to show, and where they are fully shown. */
const HROMADA_FADE_KM: [number, number] = [450, 220];

export class MapRenderer {
  readonly renderer: THREE.WebGLRenderer;
  private readonly labelRenderer: CSS2DRenderer;
  private readonly scene = new THREE.Scene();
  /** Perspective camera over the ground plane z = 0, tilted on levels 2–3 (chapter 27). */
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 1, 1000);
  private readonly raycaster = new THREE.Raycaster();
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  /** The visible ground area in map units, updated with the camera. */
  private view: [number, number, number, number] = [0, 0, 1, 1];
  /** Continuous zoom level 1–5 (docs/kamp.md, section 14). */
  private level = 1;
  private readonly map: MapData;
  private readonly provinceIndex = new Map<string, number>();
  private readonly dataTex: THREE.DataTexture;
  private readonly dataBytes: Uint8Array;
  /** Per province, two texels: (origin x, origin y, direction x, direction y), (wash start s, radius, 0, 0). */
  private readonly animTex: THREE.DataTexture;
  private readonly animData: Float32Array;
  private readonly t0 = performance.now();
  private controlSeen = false;
  /** Camera heading in radians (0 = north up), turned on levels 4 and 5 (docs/kamp.md, section 14). */
  private heading = 0;
  /** Levels 4 and 5: created the first time the player zooms that far (loaded on demand). */
  private close: CloseView | null = null;
  private closeLoading = false;
  /** How the close view runs: 'loading', 'webgpu', 'webgl2', or 'failed: …' (shown in the View menu). */
  closeStatus = 'not started';
  private closeOptions: { tier: TierId | 'auto'; settings: Partial<CloseSettings>; forceWebGL: boolean } = { tier: 'auto', settings: {}, forceWebGL: false };
  private groundObjects: THREE.Object3D[] = [];
  private landMaterials: THREE.MeshBasicMaterial[] = [];
  private lastUnits: UnitView[] = [];
  private lastBattles: WorldSnapshot['battles'] = [];
  private lastNight = false;
  private lastControl: ControlSnapshot | null = null;
  private clockIso = '';
  private followUnitId: string | null = null;
  private readonly compassEl: HTMLButtonElement;
  private photoRequest: ((b: Blob | null) => void) | null = null;
  /** The previous front line, faded out while the new one fades in (MAP-04). */
  private frontOld!: LineSegments2;
  private frontFadeStart = -1e9;
  private frontSegs: number[] = [];
  private readonly fillMaterial: THREE.ShaderMaterial;
  private readonly lineMaterials: { mat: LineMaterial; px: number }[] = [];
  private readonly hromadaMaterial: LineMaterial;
  private readonly pick: PickGrid;
  private readonly frontLines: LineSegments2;
  /** Shared border segments per province pair, used to draw the front line. */
  private readonly pairSegments: { a: number; b: number; segs: number[] }[] = [];
  private readonly cityObjects: { obj: CSS2DObject; population: number }[] = [];
  private readonly ownerSide: Uint8Array;
  private center = new THREE.Vector2();
  /** Visible width in map units. */
  private viewWidth = 1;
  private hover = -1;
  private selected = -1;
  private raf = 0;
  private dirty = true;
  private frameTimes: number[] = [];
  private readonly container: HTMLElement;
  private readonly opts: MapRendererOptions;
  private readonly cleanup: (() => void)[] = [];
  readonly units: UnitLayer;
  readonly overlay: OverlayLayer;
  readonly fx: BattleFxLayer;
  readonly figures: FigureLayer;
  private gameTick = 0;
  private speed = 1;
  /** Province the camera follows (Følg slaget), or null. */
  private follow: string | null = null;
  private readonly boxEl: HTMLDivElement;
  private pointerDown: ((e: PointerEvent) => void) | null = null;
  private pointerMove: ((e: PointerEvent) => void) | null = null;
  private pointerUp: ((e: PointerEvent) => void) | null = null;
  private wheel: ((e: WheelEvent) => void) | null = null;

  constructor(container: HTMLElement, map: MapData, opts: MapRendererOptions) {
    this.container = container;
    this.map = map;
    this.opts = opts;
    map.provinces.forEach((p, i) => this.provinceIndex.set(p.id, i));

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(COLORS.waterPaper);
    container.appendChild(this.renderer.domElement);
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.domElement.className = 'map-labels';
    container.appendChild(this.labelRenderer.domElement);

    // Per-province data: R side, G controlPct, B flags, A terrain.
    const n = map.provinces.length;
    const rows = Math.ceil(n / DATA_TEX_WIDTH);
    this.dataBytes = new Uint8Array(DATA_TEX_WIDTH * rows * 4);
    this.ownerSide = new Uint8Array(n);
    map.provinces.forEach((p, i) => {
      const side = p.country === 'UA' ? 0 : p.country === 'RU' ? 1 : 2;
      this.ownerSide[i] = side;
      this.dataBytes[i * 4] = side;
      this.dataBytes[i * 4 + 3] = TERRAIN_INDEX[p.terrain];
    });
    this.dataTex = new THREE.DataTexture(this.dataBytes, DATA_TEX_WIDTH, rows, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.dataTex.needsUpdate = true;
    this.animData = new Float32Array(DATA_TEX_WIDTH * 2 * rows * 4);
    this.animTex = new THREE.DataTexture(this.animData, DATA_TEX_WIDTH * 2, rows, THREE.RGBAFormat, THREE.FloatType);
    this.animTex.needsUpdate = true;

    const land = this.buildLand();
    this.scene.add(land);
    const fill = this.buildProvinceFill();
    this.fillMaterial = fill.material as THREE.ShaderMaterial;
    this.scene.add(fill);
    const lakes = this.buildLakes();
    this.scene.add(lakes);
    this.landMaterials = [land.material as THREE.MeshBasicMaterial, lakes.material as THREE.MeshBasicMaterial];
    this.pick = new PickGrid(fill.geometry as THREE.BufferGeometry, 20 * map.coordUnitsPerKm);

    const borders = this.buildBorders();
    this.hromadaMaterial = borders.hromada.material as LineMaterial;
    for (const l of [borders.hromada, borders.raion, borders.oblast, borders.country]) this.scene.add(l);
    const roads = this.buildRoads();
    const rivers = this.buildRivers();
    const coast = this.buildCoast();
    this.scene.add(roads, rivers, coast);
    // Drawn for real by the close view on levels 4 and 5 (borders and the front line would float
    // flat over the relief there; the trenches mark the front instead).
    this.groundObjects = [borders.hromada, borders.raion, borders.oblast, borders.country, roads, rivers, coast];
    this.frontOld = this.addLines([], COLORS.grease, 3.0, 9, 0);
    this.frontOld.material.transparent = true;
    this.scene.add(this.frontOld);
    this.frontLines = this.addLines([], COLORS.grease, 3.0, 9, 1);
    this.frontLines.material.transparent = true;
    this.scene.add(this.frontLines);
    this.buildCities();
    this.updateFront();
    this.overlay = new OverlayLayer(this.scene, map, opts.overlay);
    this.fx = new BattleFxLayer(this.scene, map, container, opts.fx);
    this.figures = new FigureLayer(this.scene, map);
    this.units = new UnitLayer(this.scene, map, {
      ...opts.units,
      forwardPointer: (e) => {
        if (e.type === 'pointerdown') this.pointerDown?.(e);
        else if (e.type === 'pointermove') this.pointerMove?.(e);
        else if (e.type === 'pointerup') this.pointerUp?.(e);
      },
      forwardWheel: (e) => this.wheel?.(e),
    });
    this.boxEl = document.createElement('div');
    this.boxEl.className = 'select-box';
    container.appendChild(this.boxEl);
    // Compass (levels 4 and 5): shows north, a click turns north up again.
    this.compassEl = document.createElement('button');
    this.compassEl.className = 'compass';
    this.compassEl.type = 'button';
    this.compassEl.innerHTML = '<svg viewBox="-20 -20 40 40" width="40" height="40"><circle r="18" class="compass-ring"/><path d="M0,-15 L5,0 L0,3 L-5,0 Z" class="compass-n"/><path d="M0,15 L5,0 L0,-3 L-5,0 Z" class="compass-s"/><text y="-6.5" class="compass-t">N</text></svg>';
    this.compassEl.title = opts.compassTitle ?? 'N';
    this.compassEl.addEventListener('click', () => this.setHeading(0));
    container.appendChild(this.compassEl);

    const [minX, minY, maxX, maxY] = map.bounds;
    this.center.set((minX + maxX) / 2, (minY + maxY) / 2);
    this.viewWidth = (maxX - minX) * 1.15;
    this.resize();
    this.bindInput();
    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    this.cleanup.push(() => window.removeEventListener('resize', onResize));
    this.loop();
  }

  // -------------------------------------------------------------------------
  // Public API

  setControl(c: ControlSnapshot): void {
    this.lastControl = c;
    this.close?.setControl(c);
    const n = this.map.provinces.length;
    const now = this.seconds();
    for (let i = 0; i < n; i++) {
      const country = this.map.provinces[i]!.country;
      // Belarus keeps its own colour until it becomes an active actor.
      const side = country === 'BY' && c.owner[i] === 1 ? 2 : c.owner[i]!;
      const before = this.ownerSide[i]!;
      let flags = (this.dataBytes[i * 4 + 2]! & ~1) | (c.greyZone[i] ? 1 : 0);
      if (this.controlSeen && side !== before && side < 2 && before < 2) {
        // Owner change: wash in from the new owner's neighbours (MAP-05).
        if (this.setOrigin(i, c.owner, side)) {
          this.animData[(i * 2 + 1) * 4] = now;
          flags = (flags & ~(32 | 24)) | 32 | (before << 3);
        }
      } else if (c.controlPct[i]! > 0 && side < 2) {
        // Contested: the attacker's colour comes from its neighbours (chapter 27).
        if (this.setOrigin(i, c.owner, 1 - side)) flags |= 32;
        else flags &= ~32;
      } else if (now - this.animData[(i * 2 + 1) * 4]! > 1) flags &= ~32;
      this.ownerSide[i] = side;
      this.dataBytes[i * 4] = side;
      this.dataBytes[i * 4 + 1] = c.controlPct[i]!;
      this.dataBytes[i * 4 + 2] = flags;
    }
    this.controlSeen = true;
    this.dataTex.needsUpdate = true;
    this.animTex.needsUpdate = true;
    this.updateFront();
    this.figures.setOwners(c.owner);
    this.fx.setWear(c.wear);
    this.dirty = true;
  }

  setUnits(units: UnitView[], playerSide: 'UA' | 'RU'): void {
    this.lastUnits = units;
    this.close?.setUnits(units);
    this.units.setUnits(units, playerSide);
    this.overlay.setUnits(units);
    this.figures.setUnits(units, playerSide);
    this.dirty = true;
  }

  /** Game clock, for playback timing and wrecks (and the sun and season on levels 4 and 5). */
  setClock(tick: number, speed: number, iso?: string): void {
    this.gameTick = tick;
    this.speed = speed;
    if (iso) this.clockIso = iso;
    this.close?.setClock(tick, this.clockIso, TICK_MS[speed] ?? 1000);
  }

  /** Combat events from the worker: played over the next tick (docs/kamp.md, section 6). */
  playEvents(events: CombatEvent[]): void {
    if (!events.length) return;
    const now = performance.now();
    this.close?.playEvents(events, now);
    const tickMs = TICK_MS[this.speed] ?? 1000;
    const firstTick = events.reduce((m, e) => Math.min(m, e.tick), Infinity);
    const lastTick = events.reduce((m, e) => Math.max(m, e.tick), -Infinity);
    // A batch can hold several ticks; play them back to back, starting now.
    const span = (lastTick - firstTick + 1) * tickMs;
    const start = now + Math.max(0, tickMs - span);
    this.fx.push(
      events,
      {
        speed: Math.max(1, this.speed),
        tickMs,
        start,
        firstTick,
        view: this.visibleRect(),
        unitsPerKm: this.map.coordUnitsPerKm,
        unitPosition: (id, salt) => this.figures.positionOf(id, salt),
        sideOf: (id) => this.figures.sideOf(id),
      },
      now,
    );
  }

  /** Følg slaget: zoom in close over a province and keep the camera there; null stops. */
  followProvince(id: string | null): void {
    this.follow = id;
    if (!id) return;
    const i = this.provinceIndex.get(id);
    if (i === undefined) return;
    const c = this.map.provinces[i]!.center;
    this.viewWidth = 30 * this.map.coordUnitsPerKm;
    this.center.set(c[0], c[1]);
    this.updateCamera();
  }

  get following(): string | null {
    return this.follow;
  }

  /** Colour-blind mode for the battle meters (blue and orange, dashed ring for losing). */
  setColorBlind(on: boolean): void {
    this.overlay.setColorBlind(on);
    this.dirty = true;
  }

  setUnitSelection(ids: ReadonlySet<string>): void {
    this.units.setSelection(ids);
    this.dirty = true;
  }

  /** Battles, bridges and battle plans. */
  setWorld(world: WorldSnapshot, playerSide: 'UA' | 'RU'): void {
    this.lastBattles = world.battles;
    this.lastNight = world.night;
    this.close?.setBattles(world.battles, world.night);
    this.overlay.setWorld(world, playerSide);
    this.fx.setWorld(world);
    this.dirty = true;
  }

  /** The battle plan being drawn, or null. */
  setPlanDraft(draft: { front: string[]; arrow: string[] } | null): void {
    this.overlay.setDraft(draft);
    this.dirty = true;
  }

  setRoutePreview(preview: { routes: RouteView[]; target: string } | null): void {
    this.units.setPreview(preview);
    this.dirty = true;
  }

  /** Move the view by a number of screen pixels (arrow keys and WASD). */
  panBy(dxPx: number, dyPx: number): void {
    this.follow = null;
    const unitsPerPx = this.viewWidth / (this.container.clientWidth || 1);
    // Screen right and up on the ground, turned with the heading.
    const c = Math.cos(this.heading);
    const sn = Math.sin(this.heading);
    this.center.x += (dxPx * c - dyPx * sn) * unitsPerPx;
    this.center.y += (-dxPx * sn - dyPx * c) * unitsPerPx;
    this.updateCamera();
  }

  /** Centre the view on a point in map units. */
  centerOn(x: number, y: number): void {
    this.center.set(x, y);
    this.updateCamera();
  }

  /** The visible map area in map units: [x0, y0, x1, y1]. */
  visibleRect(): [number, number, number, number] {
    return this.view;
  }

  /** Screen position (client pixels) of a ground point in map units. */
  worldToScreen(x: number, y: number): { x: number; y: number } {
    const v = new THREE.Vector3(x, y, 0).project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
  }

  /** Continuous zoom level 1–5. */
  zoomLevel(): number {
    return this.level;
  }

  select(provinceId: string | null): void {
    this.setFlag(this.selected, 4, false);
    this.selected = provinceId ? (this.provinceIndex.get(provinceId) ?? -1) : -1;
    this.setFlag(this.selected, 4, true);
  }

  /** Measured frames per second over the last second (for the performance check). */
  fps(): number {
    const t = this.frameTimes;
    if (t.length < 2) return 0;
    return ((t.length - 1) * 1000) / (t[t.length - 1]! - t[0]!);
  }

  /** Visible width of the map in km. */
  viewWidthKm(): number {
    return this.viewWidth / this.map.coordUnitsPerKm;
  }

  /** Zoom by a factor around a screen point (used by the wheel and by tests). */
  zoomAt(factor: number, clientX: number, clientY: number): void {
    const before = this.screenToWorld(clientX, clientY);
    // The camera never comes lower than MIN_CAMERA_HEIGHT_M over the ground (section 17).
    const minW = Math.max(MIN_VIEW_KM * this.map.coordUnitsPerKm, this.widthForHeight(MIN_CAMERA_HEIGHT_M / 1000) );
    const maxW = MAX_VIEW_KM * this.map.coordUnitsPerKm;
    this.viewWidth = Math.min(maxW, Math.max(minW, this.viewWidth * factor));
    this.updateCamera();
    const after = this.screenToWorld(clientX, clientY);
    this.center.x += before.x - after.x;
    this.center.y += before.y - after.y;
    this.updateCamera();
  }

  // -------------------------------------------------------------------------
  // Levels 4 and 5 (docs/kamp.md, sections 14 and 17)

  /** Turn the camera (radians, 0 = north up). Only on the close levels; it turns back above them. */
  setHeading(rad: number): void {
    this.heading = ((rad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    this.updateCamera();
  }

  rotateBy(rad: number): void {
    if (this.level < 3.5) return;
    this.setHeading(this.heading + rad);
  }

  get cameraHeading(): number {
    return this.heading;
  }

  /** Lock the camera on a unit and follow it (null stops). */
  followUnit(id: string | null): void {
    this.followUnitId = id;
    if (id) this.follow = null;
  }

  get followingUnit(): string | null {
    return this.followUnitId;
  }

  /** Graphics level for the close view ('auto' chooses and lowers by itself). */
  setGraphicsTier(t: TierId | 'auto'): void {
    this.closeOptions.tier = t;
    this.close?.setTier(t);
  }

  /** Blood, wounded and fallen, and the side rings (Alt) on levels 4 and 5 (section 28.6). */
  setCloseSettings(s: Partial<CloseSettings>): void {
    this.closeOptions.settings = { ...this.closeOptions.settings, ...s };
    this.close?.setSettings(s);
  }

  /** Sound on or off (needs a click first in the browser). */
  setSound(on: boolean): void {
    if (!this.close) {
      this.soundWanted = on;
      return;
    }
    if (on) this.close.audio.start();
    else this.close.audio.stop();
  }

  private soundWanted = false;

  /** The close view, once loaded (for tests, screenshots and the performance check). */
  get closeView(): CloseView | null {
    return this.close;
  }

  /** Photo mode: the next frame as an image with both layers (the close view and the map). */
  takePhoto(): Promise<Blob | null> {
    return new Promise((resolve) => {
      this.photoRequest = resolve;
    });
  }

  private ensureClose(): void {
    if (this.close || this.closeLoading) return;
    this.closeLoading = true;
    this.closeStatus = 'loading';
    void import('./close/CloseView')
      .then(async ({ CloseView }) => {
        const make = (forceWebGL: boolean) =>
          CloseView.create(this.container, {
            map: this.map,
            base: import.meta.env.BASE_URL,
            provinceAt: (x, y) => this.pick.find(x, y),
            tier: this.closeOptions.tier,
            forceWebGL,
          });
        let cv;
        try {
          cv = await make(this.closeOptions.forceWebGL);
        } catch (e) {
          // WebGPU can be there but refuse an adapter (an embedded page, a blocked GPU): WebGL 2.
          console.warn('close view: WebGPU failed, trying WebGL 2', e);
          cv = await make(true);
        }
        cv.setSettings(this.closeOptions.settings);
        if (this.lastControl) cv.setControl(this.lastControl);
        cv.setBattles(this.lastBattles, this.lastNight);
        cv.setClock(this.gameTick, this.clockIso, TICK_MS[this.speed] ?? 1000);
        cv.setUnits(this.lastUnits);
        if (this.soundWanted) cv.audio.start();
        this.close = cv;
        this.closeStatus = cv.stats().backend;
        this.applyCloseFade();
        this.dirty = true;
      })
      .catch((e: unknown) => {
        this.closeStatus = `failed: ${e instanceof Error ? e.message : String(e)}`.slice(0, 200);
        console.warn('close view not available', e);
      });
  }

  dispose(): void {
    this.close?.dispose();
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((f) => f());
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelRenderer.domElement.remove();
    this.units.dispose();
    this.overlay.dispose();
    this.fx.dispose();
    this.figures.dispose();
    this.boxEl.remove();
  }

  /** Seconds since the renderer started (the shader clock). */
  private seconds(): number {
    return (performance.now() - this.t0) / 1000;
  }

  /**
   * Where a colour comes into province i from: the middle between its centre and the mean
   * centre of its neighbours held by `side`, pointing inwards. False if it has none.
   */
  private setOrigin(i: number, owner: Uint8Array, side: number): boolean {
    const p = this.map.provinces[i]!;
    let sx = 0;
    let sy = 0;
    let k = 0;
    for (const nb of p.neighbors) {
      const j = this.provinceIndex.get(nb.id);
      if (j === undefined || owner[j] !== side) continue;
      const q = this.map.provinces[j]!;
      sx += q.center[0];
      sy += q.center[1];
      k++;
    }
    if (!k) return false;
    const nx = sx / k;
    const ny = sy / k;
    let dx = p.center[0] - nx;
    let dy = p.center[1] - ny;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const radius = Math.sqrt(Math.max(1, p.areaKm2) / Math.PI) * this.map.coordUnitsPerKm;
    const o = i * 2 * 4;
    // The near border is about one radius back from the centre along the direction.
    this.animData[o] = p.center[0] - dx * radius;
    this.animData[o + 1] = p.center[1] - dy * radius;
    this.animData[o + 2] = dx;
    this.animData[o + 3] = dy;
    this.animData[o + 5] = radius;
    return true;
  }

  // -------------------------------------------------------------------------
  // Building the scene

  private buildLand(): THREE.Mesh {
    const positions: number[] = [];
    for (const land of this.map.land) for (const poly of land.polygons) triangulateInto(poly, positions, null, 0);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLORS.neighbour }));
    m.renderOrder = 0;
    return m;
  }

  private buildLakes(): THREE.Mesh {
    const positions: number[] = [];
    for (const poly of this.map.lakes) triangulateInto(poly, positions, null, 0.2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLORS.waterPaper }));
    m.renderOrder = 2;
    return m;
  }

  private buildProvinceFill(): THREE.Mesh {
    const positions: number[] = [];
    const prov: number[] = [];
    this.map.provinces.forEach((p, i) => {
      for (const poly of p.polygons) triangulateInto(poly, positions, prov, 0.1, i);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('aProv', new THREE.Float32BufferAttribute(prov, 1));
    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: {
        uData: { value: this.dataTex },
        uAnim: { value: this.animTex },
        uTexWidth: { value: DATA_TEX_WIDTH },
        uUnitsPerPx: { value: 1 },
        uKm: { value: this.map.coordUnitsPerKm },
        uTime: { value: 0 },
        uPaper: { value: 1 },
        uGround: { value: 1 },
        uDetail: { value: 0 },
        // Colours are blended in sRGB like a printed map, so they are passed and written as sRGB.
        uTerrain: { value: TERRAIN_COLORS.map(srgb) },
        uSides: { value: [srgb(COLORS.ukraine), srgb(COLORS.russia), srgb(COLORS.neighbour)] },
        uGrease: { value: srgb(COLORS.grease) },
        uBrass: { value: srgb(COLORS.brass) },
        uPaperTint: { value: srgb(COLORS.paper) },
        uFields: { value: FIELD_COLORS.map(srgb) },
        uForest: { value: srgb('#56653F') },
      },
      vertexShader: /* glsl */ `
        in float aProv;
        flat out int vProv;
        out vec2 vWorld;
        void main() {
          vProv = int(aProv + 0.5);
          vWorld = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uData;
        uniform sampler2D uAnim;
        uniform int uTexWidth;
        uniform float uUnitsPerPx;
        uniform float uKm;
        uniform float uTime;
        uniform float uPaper;
        uniform float uGround;
        uniform float uDetail;
        uniform vec3 uTerrain[5];
        uniform vec3 uSides[3];
        uniform vec3 uGrease;
        uniform vec3 uBrass;
        uniform vec3 uPaperTint;
        uniform vec3 uFields[4];
        uniform vec3 uForest;
        flat in int vProv;
        in vec2 vWorld;
        out vec4 fragColor;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
        }
        float fbm(vec2 p) { return 0.5 * noise(p) + 0.3 * noise(p * 2.1 + 7.0) + 0.2 * noise(p * 4.3 + 3.0); }

        // Level 3 terrain (section 14): fields with forest belts on the plains, woods in the
        // forest, blocks in towns. Procedural placeholders until the terrain tiles come.
        vec3 terrainDetail(int terrain, vec3 base) {
          vec2 km = vWorld / uKm;
          if (terrain == 0 || terrain == 4) {
            // Fields of 1–2 km in a grid turned per province, with tree belts on some edges.
            float region = hash(vec2(float(vProv), 17.0));
            float a = region * 3.1;
            mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
            vec2 q = r * km / vec2(1.4, 0.9);
            vec2 cell = floor(q);
            vec2 f = fract(q);
            float h = hash(cell + region * 31.0);
            vec3 field = mix(base, uFields[int(h * 3.99)], 0.55);
            field *= 0.96 + 0.08 * noise(km * 3.0);
            float edge = min(min(f.x, 1.0 - f.x) * 1.4, min(f.y, 1.0 - f.y) * 0.9);
            float belt = step(0.6, hash(cell * 1.7 + 3.1));
            field = mix(field, uForest, 0.8 * belt * (1.0 - smoothstep(0.015, 0.04, edge)));
            if (terrain == 4) field = mix(field, base, 0.5);
            return field;
          }
          if (terrain == 1) {
            float n = fbm(km * 1.4);
            return mix(uForest * 0.85, uForest * 1.15, n) * (0.9 + 0.2 * step(0.7, noise(km * 6.0)));
          }
          if (terrain == 2) {
            float n = fbm(km * 2.0);
            return mix(base, vec3(0.42, 0.5, 0.48), smoothstep(0.55, 0.7, n));
          }
          // Urban: blocks of about 300 m with streets.
          vec2 b = fract(km / 0.32);
          float street = step(0.88, max(b.x, b.y));
          return mix(base * (0.93 + 0.12 * hash(floor(km / 0.32))), base * 0.82, street);
        }

        void main() {
          vec4 d = texelFetch(uData, ivec2(vProv % uTexWidth, vProv / uTexWidth), 0) * 255.0;
          int ai = vProv * 2;
          vec4 a0 = texelFetch(uAnim, ivec2(ai % (uTexWidth * 2), ai / (uTexWidth * 2)), 0);
          vec4 a1 = texelFetch(uAnim, ivec2((ai + 1) % (uTexWidth * 2), (ai + 1) / (uTexWidth * 2)), 0);
          int side = int(d.r + 0.5);
          float controlPct = d.g;
          int flags = int(d.b + 0.5);
          int terrain = int(d.a + 0.5);
          vec3 base = uTerrain[terrain];
          // Paper (level 1) gives way to the terrain (level 3).
          if (uDetail > 0.001) base = mix(base, terrainDetail(terrain, base), uDetail);
          float sideAlpha = (side == 2 ? 0.6 : 0.45) - 0.1 * uDetail;
          int shown = side;
          // Owner change (MAP-05): the new colour washes in from where the attack came.
          float since = uTime - a1.x;
          float wet = 0.0;
          if (a1.x > 0.0 && since < 0.8 && (flags & 32) != 0) {
            float prog = since / 0.8;
            float dist = length(vWorld - a0.xy) / (2.2 * a1.y) + 0.06 * (noise(vWorld / (0.35 * a1.y)) - 0.5);
            if (dist > prog) shown = (flags >> 3) & 3;
            else wet = 1.0 - smoothstep(0.0, 0.08, prog - dist);
          }
          vec3 col = mix(base, uSides[shown], sideAlpha);
          if (controlPct > 0.5 && side < 2) {
            if ((flags & 32) != 0) {
              // Contested (chapter 27): the attacker's colour glides in from the border it attacks
              // from, as far as the control percentage, with a ragged grease-pencil edge.
              float s = dot(vWorld - a0.xy, a0.zw) / (2.0 * a1.y);
              s += 0.06 * (noise(vWorld / (0.35 * a1.y)) - 0.5);
              if (s < controlPct / 100.0) col = mix(base, uSides[1 - side], 0.45);
              if (abs(s - controlPct / 100.0) < 1.2 * uUnitsPerPx / a1.y) col = mix(col, uGrease, 0.6);
            } else {
              float stripe = fract((vWorld.x + vWorld.y) / (14.0 * uUnitsPerPx));
              if (stripe < controlPct / 100.0) col = mix(base, uSides[1 - side], 0.45);
            }
          }
          col = mix(col, uGrease, 0.35 * wet);
          // Grey zone: fine hatching in grease pencil at 20 %.
          if ((flags & 1) != 0) {
            float h = fract((vWorld.x - vWorld.y) / (6.0 * uUnitsPerPx));
            if (h < 0.35) col = mix(col, uGrease, 0.2);
          }
          // Printed paper: a yellowed tint and grain at screen scale, fading out towards level 3.
          if (uPaper > 0.001) {
            float grain = hash(floor(vWorld / (1.5 * uUnitsPerPx))) - 0.5;
            float fibre = noise(vWorld / (40.0 * uUnitsPerPx)) - 0.5;
            vec3 paper = col * mix(vec3(1.0), uPaperTint * 1.06, 0.5) + 0.045 * grain + 0.05 * fibre;
            col = mix(col, paper, uPaper);
          }
          if ((flags & 2) != 0) col = mix(col, vec3(1.0), 0.22);
          if ((flags & 4) != 0) col = mix(col, uBrass, 0.35);
          fragColor = vec4(col, uGround);
        }`,
    });
    const mesh = new THREE.Mesh(g, material);
    mesh.renderOrder = 1;
    return mesh;
  }

  private buildBorders() {
    // Collect every edge with the provinces on each side.
    const edges = new Map<string, { a: number; b: number; x1: number; y1: number; x2: number; y2: number }>();
    this.map.provinces.forEach((p, i) => {
      for (const poly of p.polygons)
        for (const ring of poly)
          for (let k = 0; k < ring.length; k += 2) {
            const x1 = ring[k]!;
            const y1 = ring[k + 1]!;
            const x2 = ring[(k + 2) % ring.length]!;
            const y2 = ring[(k + 3) % ring.length]!;
            const key = x1 < x2 || (x1 === x2 && y1 < y2) ? `${x1},${y1},${x2},${y2}` : `${x2},${y2},${x1},${y1}`;
            const e = edges.get(key);
            if (e) e.b = i;
            else edges.set(key, { a: i, b: -1, x1, y1, x2, y2 });
          }
    });
    const hromada: number[] = [];
    const raion: number[] = [];
    const oblast: number[] = [];
    const country: number[] = [];
    const pairs = new Map<string, number[]>();
    for (const e of edges.values()) {
      const seg = [e.x1, e.y1, 0, e.x2, e.y2, 0];
      const pa = this.map.provinces[e.a]!;
      if (e.b < 0) {
        if (pa.country === 'UA') country.push(...seg);
        continue;
      }
      const pb = this.map.provinces[e.b]!;
      const key = e.a < e.b ? `${e.a}:${e.b}` : `${e.b}:${e.a}`;
      let list = pairs.get(key);
      if (!list) pairs.set(key, (list = []));
      list.push(...seg);
      if (pa.country !== pb.country) country.push(...seg);
      else if (pa.oblast !== pb.oblast) oblast.push(...seg);
      else if (pa.raion !== pb.raion) raion.push(...seg);
      else if (pa.country === 'UA') hromada.push(...seg);
    }
    for (const [key, segs] of pairs) {
      const [a, b] = key.split(':').map(Number) as [number, number];
      this.pairSegments.push({ a, b, segs });
    }
    return {
      hromada: this.addLines(hromada, COLORS.inkMuted, 0.7, 3, 0.55),
      raion: this.addLines(raion, COLORS.inkMuted, 1.0, 4, 0.7),
      oblast: this.addLines(oblast, COLORS.ink, 1.6, 5, 0.75),
      country: this.addLines(country, COLORS.ink, 2.2, 6, 0.9),
    };
  }

  /** Main roads from OpenStreetMap: motorway and trunk thicker than primary roads. */
  private buildRoads(): THREE.Group {
    const group = new THREE.Group();
    const major: number[] = [];
    const minor: number[] = [];
    for (const r of this.map.roads ?? []) {
      const out = r.cls === 'primary' ? minor : major;
      const pts = r.points;
      for (let i = 0; i + 3 < pts.length; i += 2) out.push(pts[i]!, pts[i + 1]!, 0, pts[i + 2]!, pts[i + 3]!, 0);
    }
    group.add(this.addLines(minor, COLORS.road, 1.0, 6, 0.6));
    group.add(this.addLines(major, COLORS.road, 1.8, 6, 0.85));
    return group;
  }

  private buildRivers(): THREE.Group {
    const group = new THREE.Group();
    const byRank: Record<number, number[]> = { 1: [], 2: [], 3: [] };
    for (const r of this.map.rivers) {
      const pts = r.points;
      for (let i = 0; i + 3 < pts.length; i += 2) byRank[r.rank]!.push(pts[i]!, pts[i + 1]!, 0, pts[i + 2]!, pts[i + 3]!, 0);
    }
    group.add(this.addLines(byRank[1]!, COLORS.water, 2.4, 7, 1));
    group.add(this.addLines(byRank[2]!, COLORS.water, 1.4, 7, 0.95));
    group.add(this.addLines(byRank[3]!, COLORS.water, 0.8, 7, 0.8));
    return group;
  }

  private buildCoast(): LineSegments2 {
    const segs: number[] = [];
    for (const line of this.map.coastline)
      for (let i = 0; i + 3 < line.length; i += 2) segs.push(line[i]!, line[i + 1]!, 0, line[i + 2]!, line[i + 3]!, 0);
    return this.addLines(segs, COLORS.water, 1.2, 7, 1);
  }

  private addLines(segs: number[], color: string, px: number, order: number, opacity: number): LineSegments2 {
    const g = new LineSegmentsGeometry();
    g.setPositions(segs.length ? segs : [0, 0, 0, 0, 0, 0]);
    const mat = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: px, transparent: opacity < 1, opacity });
    mat.depthTest = false;
    this.lineMaterials.push({ mat, px });
    const l = new LineSegments2(g, mat);
    l.renderOrder = order;
    l.frustumCulled = false;
    return l;
  }

  private updateFront(): void {
    const segs: number[] = [];
    for (const { a, b, segs: s } of this.pairSegments) {
      const sa = this.ownerSide[a]!;
      const sb = this.ownerSide[b]!;
      if (sa !== sb && sa < 2 && sb < 2) segs.push(...s);
    }
    if (segs.length === this.frontSegs.length && segs.every((v, k) => v === this.frontSegs[k])) return;
    // The old line fades out while the new fades in over a second (MAP-04).
    if (this.controlSeen && this.frontSegs.length) {
      (this.frontOld.geometry as LineSegmentsGeometry).setPositions(this.frontSegs);
      this.frontFadeStart = performance.now();
    }
    this.frontSegs = segs;
    const g = this.frontLines.geometry as LineSegmentsGeometry;
    g.setPositions(segs.length ? segs : [0, 0, 0, 0, 0, 0]);
    this.dirty = true;
  }

  private buildCities(): void {
    for (const c of this.map.cities) {
      const el = document.createElement('div');
      el.className = 'city-label';
      el.innerHTML = '<span class="city-dot"></span><span class="city-name"></span>';
      (el.querySelector('.city-name') as HTMLElement).textContent = this.opts.cityLabel(c.id);
      el.dataset['cityId'] = c.id;
      const obj = new CSS2DObject(el);
      obj.position.set(c.x, c.y, 1);
      obj.center.set(0, 0.5);
      this.scene.add(obj);
      this.cityObjects.push({ obj, population: c.population });
    }
  }

  /** Re-read city names (after a language change). */
  refreshLabels(): void {
    for (const { obj } of this.cityObjects) {
      const el = obj.element;
      (el.querySelector('.city-name') as HTMLElement).textContent = this.opts.cityLabel(el.dataset['cityId'] ?? '');
    }
    this.overlay.refreshLabels();
    this.dirty = true;
  }

  // -------------------------------------------------------------------------
  // Camera, input and the frame loop

  private resize(): void {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    for (const { mat } of this.lineMaterials) mat.resolution.set(w, h);
    this.updateCamera();
  }

  private updateCamera(): void {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    const km = this.viewWidthKm();
    this.level = zoomLevel(km);
    // The camera looks at the ground point in the middle of the screen from the distance where
    // the ground there is viewWidth wide, tilted towards the north as the player zooms in.
    const cam = this.camera;
    cam.aspect = w / h;
    cam.fov = fovDeg(this.level);
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = this.viewWidth / (2 * halfH * cam.aspect);
    const tilt = THREE.MathUtils.degToRad(tiltDeg(this.level));
    // Above the close levels the camera turns back to north up.
    if (this.level < 3.3 && this.heading !== 0) this.heading = 0;
    const hd = this.heading;
    cam.near = dist * 0.05;
    cam.far = dist * 6;
    // Looking towards the heading: the camera stands behind the centre, opposite to it.
    const back = dist * Math.sin(tilt);
    cam.position.set(this.center.x - Math.sin(hd) * back, this.center.y - Math.cos(hd) * back, dist * Math.cos(tilt));
    cam.up.set(Math.sin(hd), Math.cos(hd), 0);
    cam.lookAt(this.center.x, this.center.y, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.view = this.groundRect();
    const unitsPerPx = this.viewWidth / w;
    const u = this.fillMaterial.uniforms;
    u['uUnitsPerPx']!.value = unitsPerPx;
    u['uPaper']!.value = paperAmount(this.level);
    u['uDetail']!.value = terrainDetail(this.level);
    u['uKm']!.value = this.map.coordUnitsPerKm;
    const frontPx = frontWidthPx(this.level);
    for (const lm of this.lineMaterials) if (lm.mat === this.frontLines.material) lm.mat.linewidth = frontPx;
    const [far, near] = HROMADA_FADE_KM;
    const t = Math.min(1, Math.max(0, (far - km) / (far - near)));
    this.hromadaMaterial.opacity = 0.55 * t;
    this.hromadaMaterial.visible = t > 0.01;
    // Smaller cities only when zoomed in (chapter 49: names for big cities on level 1).
    const minPop = km > 1300 ? 500_000 : km > 700 ? 250_000 : 0;
    for (const { obj, population } of this.cityObjects) obj.visible = population >= minPop;
    this.units?.setResolution(w, h, unitsPerPx);
    this.units?.setLevel(this.level);
    this.overlay?.setResolution(w, h, unitsPerPx, km);
    this.overlay?.setLevel(this.level);
    this.figures?.setView(km, unitsPerPx, performance.now(), this.level);
    // CSS hooks for the plates: level classes and the continuous level as a variable.
    this.container.style.setProperty('--zoom-level', this.level.toFixed(3));
    for (let l = 1; l <= 5; l++) this.container.classList.toggle(`zoom-l${l}`, Math.round(this.level) === l);
    this.container.classList.toggle('zoom-tactical', this.level >= 2.4);
    this.container.classList.toggle('zoom-close', this.level >= 3.4);
    this.container.classList.toggle('zoom-battlefield', closeAmount(this.level) > 0.5);
    this.compassEl.style.display = this.level >= 3.5 || this.heading !== 0 ? 'block' : 'none';
    this.compassEl.style.setProperty('--heading', `${(-this.heading * 180) / Math.PI}deg`);
    this.applyCloseFade();
    this.dirty = true;
  }

  /** Bounding box of the ground seen through the four screen corners. */
  private groundRect(): [number, number, number, number] {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const [nx, ny] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const p = this.groundAtNdc(nx, ny);
      x0 = Math.min(x0, p.x);
      y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x);
      y1 = Math.max(y1, p.y);
    }
    return [x0, y0, x1, y1];
  }

  /** Where a ray through normalised device coordinates meets the ground. */
  private groundAtNdc(nx: number, ny: number): THREE.Vector2 {
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.ground, hit)) {
      // Above the horizon (never at 35°): fall back to the far plane straight ahead.
      this.raycaster.ray.at(this.camera.far, hit);
    }
    return new THREE.Vector2(hit.x, hit.y);
  }

  /** View width (map units) at which the camera stands `km` over the ground at the current tilt. */
  private widthForHeight(km: number): number {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const tilt = THREE.MathUtils.degToRad(tiltDeg(5));
    const dist = (km * this.map.coordUnitsPerKm) / Math.cos(tilt);
    return dist * 2 * halfH * (w / h);
  }

  /** Fade the paper map's ground out over the close view (levels 4 and 5). */
  private applyCloseFade(): void {
    // Without a close view (it failed or is still loading) the paper map stays.
    const a = this.close ? closeAmount(this.level) : 0;
    const ground = 1 - a;
    const u = this.fillMaterial.uniforms['uGround']!;
    if (u.value !== ground) {
      u.value = ground;
      const transparent = ground < 1;
      if (this.fillMaterial.transparent !== transparent) {
        this.fillMaterial.transparent = transparent;
        this.fillMaterial.needsUpdate = true;
      }
      for (const m of this.landMaterials) {
        m.transparent = transparent;
        m.opacity = ground;
        m.needsUpdate = true;
      }
      for (const o of this.groundObjects) o.visible = a < 0.6;
      this.frontLines.visible = a < 0.6;
      if (a >= 0.6) this.frontOld.visible = false;
      this.renderer.setClearColor(COLORS.waterPaper, closeActive(this.level) ? ground : 1);
    }
    // The figures and effects of the map give way to the close view's soldiers and vehicles.
    this.figures.setHidden(a > 0.5);
    this.fx.setHidden(a > 0.5);
  }

  private screenToWorld(clientX: number, clientY: number): THREE.Vector2 {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
    return this.groundAtNdc(nx, ny);
  }

  private provinceAt(clientX: number, clientY: number): number {
    const w = this.screenToWorld(clientX, clientY);
    return this.pick.find(w.x, w.y);
  }

  private setFlag(i: number, bit: number, on: boolean): void {
    if (i < 0) return;
    const k = i * 4 + 2;
    this.dataBytes[k] = on ? this.dataBytes[k]! | bit : this.dataBytes[k]! & ~bit;
    this.dataTex.needsUpdate = true;
    this.dirty = true;
  }

  /**
   * Mouse on the map (chapter 1): left click selects, left drag draws a selection box,
   * middle drag (or Alt + left drag) pans, the wheel zooms, and the right button gives move
   * orders with a route preview while it is held.
   */
  private bindInput(): void {
    const el = this.renderer.domElement;
    let drag: { mode: 'pan' | 'box' | 'click'; x: number; y: number; x0: number; y0: number; moved: boolean; shift: boolean } | null = null;
    let right: { province: number } | null = null;
    const provinceIdAt = (e: PointerEvent): string | null => {
      const i = this.provinceAt(e.clientX, e.clientY);
      return i >= 0 ? this.map.provinces[i]!.id : null;
    };
    const showBox = (x0: number, y0: number, x1: number, y1: number) => {
      const rect = this.container.getBoundingClientRect();
      Object.assign(this.boxEl.style, {
        display: 'block',
        left: `${Math.min(x0, x1) - rect.left}px`,
        top: `${Math.min(y0, y1) - rect.top}px`,
        width: `${Math.abs(x1 - x0)}px`,
        height: `${Math.abs(y1 - y0)}px`,
      });
    };
    const onDown = (e: PointerEvent) => {
      if (e.button === 2) {
        const i = this.provinceAt(e.clientX, e.clientY);
        right = { province: i };
        this.opts.onRightDown?.(provinceIdAt(e));
        return;
      }
      if (e.button !== 0 && e.button !== 1) return;
      if (e.button === 0 && !e.altKey && !e.shiftKey && this.figures.detail > 0) {
        // Grab one of the player's battalions (tactical zoom) to put it on another anchor.
        const w = this.screenToWorld(e.clientX, e.clientY);
        const f = this.figures.pick(w.x, w.y, 9 * (this.viewWidth / el.clientWidth));
        if (f) {
          this.figures.startDrag(f);
          if (e.target === el) el.setPointerCapture(e.pointerId);
          return;
        }
      }
      const pan = e.button === 1 || e.altKey;
      drag = { mode: pan ? 'pan' : 'click', x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, shift: e.shiftKey };
      if (e.target === el) el.setPointerCapture(e.pointerId);
      if (e.button === 1) e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      if (this.figures.dragging) {
        const w = this.screenToWorld(e.clientX, e.clientY);
        this.figures.moveDrag(w.x, w.y);
        return;
      }
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 4) drag.moved = true;
        if (drag.moved && drag.mode === 'click') drag.mode = 'box';
        if (drag.mode === 'pan' && drag.moved) {
          this.follow = null;
          // Keep the ground point under the pointer (the view may be tilted).
          const a = this.screenToWorld(drag.x, drag.y);
          const b = this.screenToWorld(drag.x + dx, drag.y + dy);
          this.center.x -= b.x - a.x;
          this.center.y -= b.y - a.y;
          this.updateCamera();
        }
        if (drag.mode === 'box') showBox(drag.x0, drag.y0, e.clientX, e.clientY);
        drag.x = e.clientX;
        drag.y = e.clientY;
      }
      const i = this.provinceAt(e.clientX, e.clientY);
      if (i !== this.hover) {
        this.setFlag(this.hover, 2, false);
        this.hover = i;
        this.setFlag(this.hover, 2, true);
        this.opts.onHover?.(i >= 0 ? this.map.provinces[i]!.id : null);
      }
      if (right && i !== right.province) {
        right.province = i;
        this.opts.onRightDrag?.(i >= 0 ? this.map.provinces[i]!.id : null);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.button === 2 && right) {
        right = null;
        this.opts.onRightUp?.(provinceIdAt(e));
        return;
      }
      if (this.figures.dragging) {
        const r = this.figures.endDrag();
        if (r) this.opts.onMoveBattalion?.(r.unitId, r.battalion, r.anchor);
        return;
      }
      if (!drag) return;
      if (drag.mode === 'click' && !drag.moved) this.opts.onSelect?.(provinceIdAt(e), e.shiftKey);
      if (drag.mode === 'box') {
        const a = this.screenToWorld(drag.x0, drag.y0);
        const b = this.screenToWorld(e.clientX, e.clientY);
        this.opts.onBoxSelect?.(this.units.unitsInRect(a.x, a.y, b.x, b.y), drag.shift || e.shiftKey);
        this.boxEl.style.display = 'none';
      }
      drag = null;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015));
      this.zoomAt(factor, e.clientX, e.clientY);
    };
    const onLeave = () => {
      this.setFlag(this.hover, 2, false);
      this.hover = -1;
      this.opts.onHover?.(null);
    };
    const onContext = (e: Event) => e.preventDefault();
    this.pointerDown = onDown;
    this.pointerMove = onMove;
    this.pointerUp = onUp;
    this.wheel = onWheel;
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('contextmenu', onContext);
    this.cleanup.push(() => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('contextmenu', onContext);
    });
  }

  private loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    this.frameTimes.push(now);
    while (this.frameTimes.length && now - this.frameTimes[0]! > 1000) this.frameTimes.shift();
    const view = this.visibleRect();
    this.fillMaterial.uniforms['uTime']!.value = this.seconds();
    const ft = Math.min(1, (now - this.frontFadeStart) / 1000);
    this.frontOld.material.opacity = 1 - ft;
    this.frontOld.visible = ft < 1 && closeAmount(this.level) < 0.6;
    this.frontLines.material.opacity = this.controlSeen ? 0.25 + 0.75 * ft : 1;
    if (this.followUnitId) {
      const c = this.close?.unitCentre(this.followUnitId) ?? this.figures.positionOf(this.followUnitId, 0) ?? null;
      if (c) {
        this.center.x += (c[0] - this.center.x) * 0.15;
        this.center.y += (c[1] - this.center.y) * 0.15;
        this.updateCamera();
      }
    }
    if (closeActive(this.level)) this.ensureClose();
    if (this.close) {
      const cam = this.camera;
      this.close.frame(
        { position: cam.position, quaternion: cam.quaternion, fov: cam.fov, aspect: cam.aspect, target: this.center },
        this.level,
        this.viewWidth,
        closeActive(this.level),
        now,
        { w: this.container.clientWidth || 1, h: this.container.clientHeight || 1 },
      );
    }
    if (this.units.animate(now)) this.dirty = true;
    if (this.overlay.animate(now)) this.dirty = true;
    this.figures.update(now, view);
    this.fx.update(now, this.gameTick, view);
    // The map is redrawn every frame so the battle effects and the figures move smoothly.
    this.renderer.render(this.scene, this.camera);
    if (this.photoRequest) {
      const done = this.photoRequest;
      this.photoRequest = null;
      const out = document.createElement('canvas');
      out.width = this.renderer.domElement.width;
      out.height = this.renderer.domElement.height;
      const ctx = out.getContext('2d')!;
      if (this.close && closeActive(this.level)) ctx.drawImage(this.close.canvas, 0, 0, out.width, out.height);
      ctx.drawImage(this.renderer.domElement, 0, 0);
      out.toBlob((b) => done(b), 'image/png');
    }
    if (this.dirty) {
      this.labelRenderer.render(this.scene, this.camera);
      this.dirty = false;
    }
  };
}

/** A CSS colour as raw sRGB components (no conversion to linear). */
function srgb(hex: string): THREE.Vector3 {
  const v = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
}

/** Triangulate a flat polygon and append xyz positions (and province ids) to the arrays. */
function triangulateInto(poly: FlatPolygon, positions: number[], prov: number[] | null, z: number, provIndex = 0): void {
  const toVecs = (ring: number[]) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < ring.length; i += 2) pts.push(new THREE.Vector2(ring[i]!, ring[i + 1]!));
    return pts;
  };
  const contour = toVecs(poly[0]!);
  const holes = poly.slice(1).map(toVecs);
  if (contour.length < 3) return;
  const faces = THREE.ShapeUtils.triangulateShape(contour, holes);
  const all = [...contour, ...holes.flat()];
  for (const f of faces)
    for (const idx of f) {
      const v = all[idx]!;
      positions.push(v.x, v.y, z);
      prov?.push(provIndex);
    }
}
