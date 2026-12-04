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
}

const TERRAIN_INDEX: Record<Terrain, number> = { plains: 0, forest: 1, marsh: 2, urban: 3, mountain: 4 };
const DATA_TEX_WIDTH = 256;

/** View width (km) below which hromada borders start to show, and where they are fully shown. */
const HROMADA_FADE_KM: [number, number] = [450, 220];

export class MapRenderer {
  readonly renderer: THREE.WebGLRenderer;
  private readonly labelRenderer: CSS2DRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
  private readonly map: MapData;
  private readonly provinceIndex = new Map<string, number>();
  private readonly dataTex: THREE.DataTexture;
  private readonly dataBytes: Uint8Array;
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

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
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

    this.scene.add(this.buildLand());
    const fill = this.buildProvinceFill();
    this.fillMaterial = fill.material as THREE.ShaderMaterial;
    this.scene.add(fill);
    this.scene.add(this.buildLakes());
    this.pick = new PickGrid(fill.geometry as THREE.BufferGeometry, 20 * map.coordUnitsPerKm);

    const borders = this.buildBorders();
    this.hromadaMaterial = borders.hromada.material as LineMaterial;
    for (const l of [borders.hromada, borders.raion, borders.oblast, borders.country]) this.scene.add(l);
    this.scene.add(this.buildRoads());
    this.scene.add(this.buildRivers());
    this.scene.add(this.buildCoast());
    this.frontLines = this.addLines([], COLORS.grease, 3.0, 9, 1);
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
    const n = this.map.provinces.length;
    for (let i = 0; i < n; i++) {
      const country = this.map.provinces[i]!.country;
      // Belarus keeps its own colour until it becomes an active actor.
      const side = country === 'BY' && c.owner[i] === 1 ? 2 : c.owner[i]!;
      this.ownerSide[i] = side;
      this.dataBytes[i * 4] = side;
      this.dataBytes[i * 4 + 1] = c.controlPct[i]!;
      this.dataBytes[i * 4 + 2] = (this.dataBytes[i * 4 + 2]! & ~1) | (c.greyZone[i] ? 1 : 0);
    }
    this.dataTex.needsUpdate = true;
    this.updateFront();
    this.figures.setOwners(c.owner);
    this.fx.setWear(c.wear);
    this.dirty = true;
  }

  setUnits(units: UnitView[], playerSide: 'UA' | 'RU'): void {
    this.units.setUnits(units, playerSide);
    this.figures.setUnits(units, playerSide);
    this.dirty = true;
  }

  /** Game clock, for playback timing and wrecks. */
  setClock(tick: number, speed: number): void {
    this.gameTick = tick;
    this.speed = speed;
  }

  /** Combat events from the worker: played over the next tick (docs/kamp.md, section 6). */
  playEvents(events: CombatEvent[]): void {
    if (!events.length) return;
    const now = performance.now();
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

  setUnitSelection(ids: ReadonlySet<string>): void {
    this.units.setSelection(ids);
    this.dirty = true;
  }

  /** Battles, bridges and battle plans. */
  setWorld(world: WorldSnapshot, playerSide: 'UA' | 'RU'): void {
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
    this.center.x += dxPx * unitsPerPx;
    this.center.y -= dyPx * unitsPerPx;
    this.updateCamera();
  }

  /** Centre the view on a point in map units. */
  centerOn(x: number, y: number): void {
    this.center.set(x, y);
    this.updateCamera();
  }

  /** The visible map area in map units: [x0, y0, x1, y1]. */
  visibleRect(): [number, number, number, number] {
    return [this.camera.left, this.camera.bottom, this.camera.right, this.camera.top];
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
    const minW = 15 * this.map.coordUnitsPerKm;
    const maxW = 3500 * this.map.coordUnitsPerKm;
    this.viewWidth = Math.min(maxW, Math.max(minW, this.viewWidth * factor));
    this.updateCamera();
    const after = this.screenToWorld(clientX, clientY);
    this.center.x += before.x - after.x;
    this.center.y += before.y - after.y;
    this.updateCamera();
  }

  dispose(): void {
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
        uTexWidth: { value: DATA_TEX_WIDTH },
        uUnitsPerPx: { value: 1 },
        // Colours are blended in sRGB like a printed map, so they are passed and written as sRGB.
        uTerrain: { value: TERRAIN_COLORS.map(srgb) },
        uSides: { value: [srgb(COLORS.ukraine), srgb(COLORS.russia), srgb(COLORS.neighbour)] },
        uGrease: { value: srgb(COLORS.grease) },
        uBrass: { value: srgb(COLORS.brass) },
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
        uniform int uTexWidth;
        uniform float uUnitsPerPx;
        uniform vec3 uTerrain[5];
        uniform vec3 uSides[3];
        uniform vec3 uGrease;
        uniform vec3 uBrass;
        flat in int vProv;
        in vec2 vWorld;
        out vec4 fragColor;
        void main() {
          vec4 d = texelFetch(uData, ivec2(vProv % uTexWidth, vProv / uTexWidth), 0) * 255.0;
          int side = int(d.r + 0.5);
          float controlPct = d.g;
          int flags = int(d.b + 0.5);
          int terrain = int(d.a + 0.5);
          vec3 base = uTerrain[terrain];
          float sideAlpha = side == 2 ? 0.6 : 0.45;
          vec3 col = mix(base, uSides[side], sideAlpha);
          // Contested: the attacker's colour in stripes, as wide as the control percentage.
          if (controlPct > 0.5 && side < 2) {
            float stripe = fract((vWorld.x + vWorld.y) / (14.0 * uUnitsPerPx));
            if (stripe < controlPct / 100.0) col = mix(base, uSides[1 - side], 0.45);
          }
          // Grey zone: fine hatching in grease pencil at 20 %.
          if ((flags & 1) != 0) {
            float h = fract((vWorld.x - vWorld.y) / (6.0 * uUnitsPerPx));
            if (h < 0.35) col = mix(col, uGrease, 0.2);
          }
          if ((flags & 2) != 0) col = mix(col, vec3(1.0), 0.22);
          if ((flags & 4) != 0) col = mix(col, uBrass, 0.35);
          fragColor = vec4(col, 1.0);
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
    const halfW = this.viewWidth / 2;
    const halfH = (halfW * h) / w;
    this.camera.left = this.center.x - halfW;
    this.camera.right = this.center.x + halfW;
    this.camera.top = this.center.y + halfH;
    this.camera.bottom = this.center.y - halfH;
    this.camera.updateProjectionMatrix();
    const unitsPerPx = this.viewWidth / w;
    this.fillMaterial.uniforms['uUnitsPerPx']!.value = unitsPerPx;
    const km = this.viewWidthKm();
    const [far, near] = HROMADA_FADE_KM;
    const t = Math.min(1, Math.max(0, (far - km) / (far - near)));
    this.hromadaMaterial.opacity = 0.55 * t;
    this.hromadaMaterial.visible = t > 0.01;
    // Smaller cities only when zoomed in (chapter 49: names for big cities on level 1).
    const minPop = km > 1300 ? 500_000 : km > 700 ? 250_000 : 0;
    for (const { obj, population } of this.cityObjects) obj.visible = population >= minPop;
    this.units?.setResolution(w, h, unitsPerPx);
    this.overlay?.setResolution(w, h, unitsPerPx, km);
    this.figures?.setView(km, unitsPerPx, performance.now());
    // Close zoom: the plates shrink so the figures underneath can be seen.
    this.container.classList.toggle('zoom-tactical', km < 150);
    this.container.classList.toggle('zoom-close', km < 50);
    this.dirty = true;
  }

  private screenToWorld(clientX: number, clientY: number): THREE.Vector2 {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    return new THREE.Vector2(
      this.camera.left + nx * (this.camera.right - this.camera.left),
      this.camera.top - ny * (this.camera.top - this.camera.bottom),
    );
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
      if (e.button === 0 && !e.altKey && !e.shiftKey && this.figures.zoomLevel > 0) {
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
          const unitsPerPx = this.viewWidth / el.clientWidth;
          this.center.x -= dx * unitsPerPx;
          this.center.y += dy * unitsPerPx;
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
    this.figures.update(now, view);
    this.fx.update(now, this.gameTick, view);
    // The map is redrawn every frame so the battle effects and the figures move smoothly.
    this.renderer.render(this.scene, this.camera);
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
