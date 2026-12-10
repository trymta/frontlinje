import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import mapUrl from '../data/map.json?url';
import type { MapData, MapProvince } from '../sim/mapTypes';
import type { AttackType, Command, ProvinceStatic, Side } from '../sim/types';
import { SCENARIO_IDS } from '../sim/scenario';
import type { DebugAction, BridgeView, ClockSnapshot, ControlSnapshot, EventView, FromWorker, RouteView, ToWorker, UnitView, WorldSnapshot } from '../worker/protocol';
import { MapRenderer } from '../render/MapRenderer';
import { formatNumber, translate, type Lang } from './i18n';
import { TopBar } from './TopBar';
import { ProvincePanel } from './ProvincePanel';
import { OrderPanel } from './OrderPanel';
import { BattlePanel } from './BattlePanel';
import { unpackEvents } from '../sim/combatEvents';
import { PlanPanel } from './PlanPanel';
import { unitName } from './unitNames';
import { UnitHoverCard } from './UnitHoverCard';
import { loadViewPrefs, saveViewPrefs, ViewSettings, type ViewPrefs } from './ViewSettings';
import type { MeterReading } from '../render/battleMeter';

declare global {
  interface Window {
    /** Hooks for the performance check and tests (scripts/perf-map.ts, scripts/screenshots.ts). */
    __frontlinje?: {
      loadMs: number;
      renderer: MapRenderer;
      select?: (ids: string[]) => void;
      order?: (c: Command) => void;
      units?: () => UnitView[];
      world?: () => WorldSnapshot | null;
      selectProvince?: (id: string | null) => void;
      openBattle?: (id: string | null) => void;
      setPlanDraft?: (draft: PlanDraft | null) => void;
      map?: () => MapData;
      ownerOf?: (id: string) => Side | null;
      /** Only works with ?debug in the address (see DebugAction). */
      debug?: (action: DebugAction) => void;
      following?: (id: string | null) => void;
    };
  }
}

interface PlanDraft {
  front: string[];
  arrow: string[];
}

const START = performance.now();
const PAN_STEP_PX = 90;

/** A bridge's name: its own translation, or "Bridge over <river> (n)". */
function bridgeLabel(lang: Lang, b: BridgeView): string {
  const key = `bridge.${b.id}`;
  const own = translate(lang, key);
  return own !== key ? own : translate(lang, 'bridge.generic', { river: b.river, n: /_(\d+)$/.exec(b.id)?.[1] ?? '' });
}

function staticFields(p: MapProvince): ProvinceStatic {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { polygons, raionName, ...rest } = p;
  return rest;
}

export function App() {
  const [lang, setLang] = useState<Lang>('no');
  const [map, setMap] = useState<MapData | null>(null);
  const [scenarioId, setScenarioId] = useState<string>('invasjonen-2022');
  const [playerSide, setPlayerSide] = useState<Side>('UA');
  const [clock, setClock] = useState<ClockSnapshot | null>(null);
  const [following, setFollowing] = useState<string | null>(null);
  const [control, setControl] = useState<ControlSnapshot | null>(null);
  const [units, setUnits] = useState<UnitView[]>([]);
  const [selectedUnits, setSelectedUnits] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [plateHover, setPlateHover] = useState<{ units: UnitView[]; box: DOMRect; container: DOMRect } | null>(null);
  const [colorBlind, setColorBlind] = useState<boolean>(() => localStorage.getItem('frontlinje.colorBlind') === '1');
  const [viewPrefs, setViewPrefs] = useState<ViewPrefs>(loadViewPrefs);
  /** Photo mode (docs/kamp.md, section 14): paused, interface hidden, free camera. */
  const [photoMode, setPhotoMode] = useState(false);
  const [lockedUnit, setLockedUnit] = useState<string | null>(null);
  const photoRef = useRef<{ on: boolean; wasPaused: boolean }>({ on: false, wasPaused: true });
  const [moveMode, setMoveMode] = useState(false);
  const [attackMode, setAttackMode] = useState<AttackType | null>(null);
  const [planDraft, setPlanDraft] = useState<PlanDraft | null>(null);
  const [world, setWorld] = useState<WorldSnapshot | null>(null);
  const [battleOpen, setBattleOpen] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MapRenderer | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const langRef = useRef(lang);
  const groupsRef = useRef<Record<string, string[]>>({});
  const lastGroupKey = useRef<{ key: string; at: number } | null>(null);
  const queryRef = useRef(0);
  const previewRef = useRef<{ target: string; routes: RouteView[]; unreachable: string[] } | null>(null);
  // Latest values for the renderer callbacks, which are created once per map.
  // The attack and plan modes only last while own units are selected.
  const hasOwnSelected = units.some((u) => selectedUnits.has(u.id) && u.side === playerSide);
  const activeAttack = hasOwnSelected ? attackMode : null;
  const activeDraft = hasOwnSelected ? planDraft : null;
  const live = useRef({ selectedUnits, units, moveMode, playerSide, attackMode: activeAttack, planDraft: activeDraft, control, world, clock });
  useEffect(() => {
    live.current = { selectedUnits, units, moveMode, playerSide, attackMode: activeAttack, planDraft: activeDraft, control, world, clock };
  }, [selectedUnits, units, moveMode, playerSide, activeAttack, activeDraft, control, world, clock]);

  const t = useCallback((key: string, params?: Record<string, string | number>) => translate(lang, key, params), [lang]);

  const etaLabel = useCallback(
    (hours: number) => {
      const d = Math.floor(hours / 24);
      const h = hours % 24;
      return d > 0 ? translate(langRef.current, 'eta.days', { d, h }) : translate(langRef.current, 'eta.hours', { h });
    },
    [],
  );

  const sendOrder = useCallback((command: Command) => {
    const msg: ToWorker = { type: 'order', command };
    workerRef.current?.postMessage(msg);
  }, []);

  const ownSelected = useCallback(() => {
    const { selectedUnits: sel, units: all, playerSide: side } = live.current;
    return all.filter((u) => sel.has(u.id) && u.side === side).map((u) => u.id);
  }, []);

  const orderMoveTo = useCallback(
    (target: string | null) => {
      const ids = ownSelected();
      setMoveMode(false);
      rendererRef.current?.setRoutePreview(null);
      if (!target || !ids.length) return;
      const preview = previewRef.current;
      if (preview && preview.target === target && preview.unreachable.length === ids.length) {
        setMessage(translate(langRef.current, 'orders.noRoute'));
        return;
      }
      setMessage(null);
      sendOrder({ type: 'move', unitIds: ids, target });
    },
    [ownSelected, sendOrder],
  );

  const provinceIdx = useRef(new Map<string, number>());
  const ownerOf = useCallback((id: string): Side | null => {
    const c = live.current.control;
    const i = provinceIdx.current.get(id);
    if (!c || i === undefined) return null;
    return c.owner[i] ? 'RU' : 'UA';
  }, []);

  const orderAttackAt = useCallback(
    (target: string | null) => {
      const ids = ownSelected();
      const type = live.current.attackMode;
      if (!target || !ids.length || !type) return;
      if (ownerOf(target) === live.current.playerSide) {
        setMessage(translate(langRef.current, 'orders.attackNotEnemy'));
        return;
      }
      setAttackMode(null);
      setMessage(null);
      sendOrder({ type: 'attack', unitIds: ids, target, attackType: type });
    },
    [ownSelected, ownerOf, sendOrder],
  );

  /** In plan mode a click adds or removes a province: own ones on the front, enemy ones on the arrow. */
  const togglePlanProvince = useCallback(
    (id: string | null) => {
      if (!id) return;
      const own = ownerOf(id) === live.current.playerSide;
      setPlanDraft((d) => {
        if (!d) return d;
        const key = own ? 'front' : 'arrow';
        const list = d[key].includes(id) ? d[key].filter((x) => x !== id) : [...d[key], id];
        return { ...d, [key]: list };
      });
    },
    [ownerOf],
  );

  const savePlan = useCallback(() => {
    const d = live.current.planDraft;
    const ids = ownSelected();
    if (!d || !d.front.length || !ids.length) return;
    const plans = live.current.world?.plans ?? [];
    const sel = live.current.units.filter((u) => ids.includes(u.id));
    const shared = sel[0]?.plan && sel.every((u) => u.plan === sel[0]!.plan) ? sel[0]!.plan : null;
    const next = plans.reduce((m, p) => Math.max(m, Number(/\d+$/.exec(p.id)?.[0] ?? 0)), 0) + 1;
    sendOrder({ type: 'setPlan', planId: shared ?? `plan_${next}`, unitIds: ids, front: d.front, arrow: d.arrow });
    setPlanDraft(null);
  }, [ownSelected, sendOrder]);

  const queryRoute = useCallback(
    (target: string | null) => {
      const ids = ownSelected();
      if (!target || !ids.length) {
        rendererRef.current?.setRoutePreview(null);
        return;
      }
      const msg: ToWorker = { type: 'routeQuery', queryId: ++queryRef.current, unitIds: ids, target };
      workerRef.current?.postMessage(msg);
    },
    [ownSelected],
  );

  const selectUnits = useCallback((ids: string[], additive = false) => {
    setSelectedUnits((prev) => {
      if (!additive) return new Set(ids);
      const next = new Set(prev);
      const allIn = ids.every((id) => next.has(id));
      for (const id of ids) {
        if (allIn) next.delete(id);
        else next.add(id);
      }
      return next;
    });
    setMessage(null);
  }, []);

  useEffect(() => {
    fetch(mapUrl)
      .then((r) => r.json() as Promise<MapData>)
      .then(setMap)
      .catch((e: unknown) => setError(String(e)));
  }, []);

  const provinceIndex = useMemo(() => new Map(map?.provinces.map((p, i) => [p.id, i]) ?? []), [map]);
  const provinceName = useCallback(
    (id: string) => {
      const p = map?.provinces[provinceIndex.get(id) ?? -1];
      return p ? p.name : id;
    },
    [map, provinceIndex],
  );

  // The renderer lives as long as the map.
  useEffect(() => {
    if (!map || !mapEl.current) return;
    const tooltip = (list: UnitView[]) => {
      const l = langRef.current;
      const head = list.slice(0, 6).map((u) => `${unitName(l, u.side, u.name, u.template)} (${translate(l, 'units.men', { value: formatNumber(l, u.men) })})`);
      if (list.length > 6) head.push(translate(l, 'units.more', { n: list.length - 6 }));
      return head.join('\n');
    };
    const r = new MapRenderer(mapEl.current, map, {
      cityLabel: (id) => translate(langRef.current, `city.${id}`),
      compassTitle: translate(langRef.current, 'compass.north'),
      onHover: setHovered,
      onSelect: (id, shift) => {
        if (live.current.moveMode) {
          orderMoveTo(id);
          return;
        }
        if (live.current.attackMode) {
          orderAttackAt(id);
          return;
        }
        if (live.current.planDraft) {
          togglePlanProvince(id);
          return;
        }
        if (!shift) setSelectedUnits(new Set());
        setSelected(id);
        r.select(id);
      },
      onBoxSelect: (ids, additive) => selectUnits(ids, additive),
      onRightDown: (id) => {
        previewRef.current = null;
        queryRoute(id);
      },
      onRightDrag: (id) => queryRoute(id),
      onRightUp: (id) => orderMoveTo(id),
      units: {
        onPlateClick: (ids, additive) => {
          if (live.current.moveMode || live.current.attackMode || live.current.planDraft) {
            const u = live.current.units.find((x) => x.id === ids[0]);
            const at = u ? (u.legTo ?? u.province) : null;
            if (live.current.moveMode) orderMoveTo(at);
            else if (live.current.attackMode) orderAttackAt(at);
            else togglePlanProvince(at);
            return;
          }
          selectUnits(ids, additive);
        },
        onPlateDoubleClick: (id) => {
          const u = live.current.units.find((x) => x.id === id);
          if (!u) return;
          const [x0, y0, x1, y1] = r.visibleRect();
          selectUnits(r.units.unitsOfTemplateInRect(u.template, x0, y0, x1, y1).concat(u.side !== live.current.playerSide ? [id] : []));
        },
        tooltip,
        etaLabel,
        onPlateHover: (list, box) => setPlateHover(list && box && mapEl.current ? { units: list, box, container: mapEl.current.getBoundingClientRect() } : null),
        groupLabel: (_side, sector) => {
          const key = `sector.${sector}`;
          const label = translate(langRef.current, key);
          return label === key ? '' : label;
        },
      },
      overlay: {
        meterTitle: (b, reading: MeterReading) => {
          const l = langRef.current;
          const parts = [translate(l, `meter.${reading.band}`)];
          if (reading.trend !== 'flat') parts.push(translate(l, `meter.${reading.trend}`));
          if (reading.uncertain) parts.push(translate(l, 'meter.uncertain'));
          return `${map.provinces[provinceIdx.current.get(b.province) ?? -1]?.name ?? b.province}\n${translate(l, 'meter.title', { value: reading.uncertain ? `~${reading.value}` : reading.value, state: parts.join(', ') })}`;
        },
        onBattleClick: (id) => {
          setSelected(id);
          r.select(id);
          setBattleOpen(id);
        },
        bridgeTitle: (b) => `${bridgeLabel(langRef.current, b)} · ${b.condition} %`,
      },
      fx: {
        onEdgeMarkerClick: (id) => {
          const p = map.provinces[provinceIdx.current.get(id) ?? -1];
          if (p) r.centerOn(p.center[0], p.center[1]);
          setSelected(id);
          r.select(id);
          setBattleOpen(id);
        },
        edgeTitle: (id) => translate(langRef.current, 'battle.edge', { place: map.provinces[provinceIdx.current.get(id) ?? -1]?.name ?? id }),
      },
      onMoveBattalion: (unitId, battalion, anchor) => sendOrder({ type: 'moveBattalion', unitId, battalion, anchor }),
    });
    rendererRef.current = r;
    window.__frontlinje = {
      loadMs: performance.now() - START,
      renderer: r,
      select: (ids) => selectUnits(ids),
      order: sendOrder,
      units: () => live.current.units,
      world: () => live.current.world,
      selectProvince: (id) => {
        setSelected(id);
        r.select(id);
      },
      openBattle: setBattleOpen,
      setPlanDraft,
      map: () => map,
      ownerOf,
      debug: (action) => workerRef.current?.postMessage({ type: 'debug', action } satisfies ToWorker),
      following: setFollowing,
    };
    return () => {
      r.dispose();
      rendererRef.current = null;
    };
  }, [map, orderMoveTo, orderAttackAt, togglePlanProvince, queryRoute, selectUnits, sendOrder, etaLabel, ownerOf]);

  useEffect(() => {
    localStorage.setItem('frontlinje.colorBlind', colorBlind ? '1' : '0');
    rendererRef.current?.setColorBlind(colorBlind);
  }, [colorBlind, map]);

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
    rendererRef.current?.refreshLabels();
    rendererRef.current?.setUnits(live.current.units, live.current.playerSide);
  }, [lang]);

  // One simulation worker per scenario and side.
  useEffect(() => {
    if (!map) return;
    const worker = new Worker(new URL('../worker/simWorker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;
    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const msg = e.data;
      if (msg.type === 'ready') {
        setClock(msg.clock);
        setControl(msg.control);
        setUnits(msg.units);
        setWorld(msg.world);
      } else if (msg.type === 'clock') setClock(msg.clock);
      else if (msg.type === 'world') setWorld(msg.world);
      else if (msg.type === 'control') setControl(msg.control);
      else if (msg.type === 'units') setUnits(msg.units);
      else if (msg.type === 'combat') rendererRef.current?.playEvents(unpackEvents({ ints: msg.ints, strings: msg.strings }));
      else if (msg.type === 'route') {
        if (msg.queryId !== queryRef.current) return;
        previewRef.current = { target: msg.target, routes: msg.routes, unreachable: msg.unreachable };
        rendererRef.current?.setRoutePreview(msg.routes.length ? { routes: msg.routes, target: msg.target } : null);
        setMessage(msg.unreachable.length ? translate(langRef.current, 'orders.noRoute') : null);
      } else if (msg.type === 'error') setError(msg.message);
    };
    const init: ToWorker = {
      type: 'init',
      scenarioId,
      seed: 20220224,
      playerSide,
      provinces: map.provinces.map(staticFields),
      bridges: map.bridges ?? [],
      debug: new URLSearchParams(location.search).has('debug'),
    };
    worker.postMessage(init);
    return () => {
      worker.terminate();
      workerRef.current = null;
      setUnits([]);
      setWorld(null);
      setSelectedUnits(new Set());
      setPlanDraft(null);
      setAttackMode(null);
      setBattleOpen(null);
      groupsRef.current = {};
    };
  }, [map, scenarioId, playerSide]);

  useEffect(() => {
    if (control) rendererRef.current?.setControl(control);
  }, [control]);

  useEffect(() => {
    rendererRef.current?.setUnits(units, playerSide);
  }, [units, playerSide]);

  useEffect(() => {
    rendererRef.current?.setUnitSelection(selectedUnits);
  }, [selectedUnits]);

  useEffect(() => {
    if (!world) return;
    const r = rendererRef.current;
    r?.setWorld(world, playerSide);
    // Følg slaget: keep the camera on the battle while it lasts.
    if (r?.following) {
      if (!world.battles.some((b) => b.province === r.following)) {
        r.followProvince(null);
        setFollowing(null);
      } else {
        const p = map?.provinces[provinceIndex.get(r.following) ?? -1];
        if (p) r.centerOn(p.center[0], p.center[1]);
      }
    }
  }, [world, playerSide, map, provinceIndex]);

  useEffect(() => {
    if (clock) rendererRef.current?.setClock(clock.tick, clock.paused ? 0 : clock.speed, clock.date);
  }, [clock]);

  // Levels 4 and 5: graphics level, sound, blood and casualties (section 28.6).
  useEffect(() => {
    saveViewPrefs(viewPrefs);
    const r = rendererRef.current;
    r?.setGraphicsTier(viewPrefs.graphics);
    r?.setSound(viewPrefs.sound);
    r?.setCloseSettings({ blood: viewPrefs.blood, casualties: viewPrefs.casualties });
  }, [viewPrefs, map]);

  // Alt held shows the sides as rings round the figures (section 16, Lesbart).
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Alt') rendererRef.current?.setCloseSettings({ rings: true });
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'Alt') rendererRef.current?.setCloseSettings({ rings: false });
    };
    const blur = () => rendererRef.current?.setCloseSettings({ rings: false });
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  const togglePhoto = useCallback(() => {
    const ph = photoRef.current;
    const paused = live.current.clock?.paused ?? true;
    if (!ph.on) {
      ph.wasPaused = paused;
      if (!paused) sendOrder({ type: 'setPaused', paused: true });
    } else if (!ph.wasPaused) sendOrder({ type: 'setPaused', paused: false });
    ph.on = !ph.on;
    setPhotoMode(ph.on);
  }, [sendOrder]);

  const takePhoto = useCallback(() => {
    void rendererRef.current?.takePhoto().then((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = `frontlinje-${(live.current.clock?.date ?? 'bilde').replace(/[:T]/g, '-').slice(0, 16)}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }, []);

  useEffect(() => {
    rendererRef.current?.setPlanDraft(activeDraft);
  }, [activeDraft]);

  useEffect(() => {
    provinceIdx.current = provinceIndex;
  }, [provinceIndex]);


  // Keys for selection, orders and the camera (chapter 1). Space and +/− are in the top bar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const r = rendererRef.current;
      const digit = /^Digit([1-9])$/.exec(e.code)?.[1];
      if (digit) {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          groupsRef.current[digit] = [...live.current.selectedUnits];
          return;
        }
        const ids = (groupsRef.current[digit] ?? []).filter((id) => live.current.units.some((u) => u.id === id));
        const now = performance.now();
        const again = lastGroupKey.current?.key === digit && now - lastGroupKey.current.at < 400;
        lastGroupKey.current = { key: digit, at: now };
        selectUnits(ids);
        if (again && ids.length && r) {
          const pts = ids.map((id) => r.units.positionOf(id)).filter((p): p is [number, number] => !!p);
          if (pts.length) r.centerOn(pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length);
        }
        return;
      }
      if (photoRef.current.on) {
        // In photo mode only the camera keys work, Enter takes a picture.
        if (e.code === 'Escape' || e.code === 'KeyF') togglePhoto();
        else if (e.code === 'Enter') takePhoto();
        else if (e.code === 'KeyQ') r?.rotateBy(-Math.PI / 12);
        else if (e.code === 'KeyE') r?.rotateBy(Math.PI / 12);
        else if (e.code === 'KeyN') r?.setHeading(0);
        else if (e.code === 'KeyW' || e.code === 'ArrowUp') r?.panBy(0, -PAN_STEP_PX);
        else if (e.code === 'KeyS' || e.code === 'ArrowDown') r?.panBy(0, PAN_STEP_PX);
        else if (e.code === 'KeyA' || e.code === 'ArrowLeft') r?.panBy(-PAN_STEP_PX, 0);
        else if (e.code === 'KeyD' || e.code === 'ArrowRight') r?.panBy(PAN_STEP_PX, 0);
        e.preventDefault();
        return;
      }
      switch (e.code) {
        case 'KeyQ':
          r?.rotateBy(-Math.PI / 12);
          break;
        case 'KeyE':
          r?.rotateBy(Math.PI / 12);
          break;
        case 'KeyN':
          r?.setHeading(0);
          break;
        case 'KeyL': {
          // Lock the camera on the selected formation (or release it).
          const id = r?.followingUnit ? null : ([...live.current.selectedUnits][0] ?? null);
          r?.followUnit(id);
          setLockedUnit(id);
          break;
        }
        case 'KeyF':
          togglePhoto();
          break;
        case 'Escape':
          if (live.current.planDraft || live.current.attackMode) {
            setPlanDraft(null);
            setAttackMode(null);
            setMessage(null);
            break;
          }
          setSelectedUnits(new Set());
          setMoveMode(false);
          setBattleOpen(null);
          setSelected(null);
          r?.select(null);
          r?.setRoutePreview(null);
          setMessage(null);
          break;
        case 'KeyM':
          if (ownSelected().length) {
            setAttackMode(null);
            setMoveMode((m) => !m);
          }
          break;
        case 'KeyT': {
          const ids = ownSelected();
          if (ids.length) sendOrder({ type: 'dig', unitIds: ids });
          break;
        }
        case 'KeyP':
          if (ownSelected().length) {
            setAttackMode(null);
            setMoveMode(false);
            setPlanDraft((d) => (d ? null : { front: [], arrow: [] }));
          }
          break;
        case 'Enter':
          if (live.current.planDraft) savePlan();
          break;
        case 'Backspace': {
          const ids = ownSelected();
          if (ids.length) sendOrder({ type: 'stop', unitIds: ids });
          e.preventDefault();
          break;
        }
        case 'Tab': {
          // Step through the formations of the selected stack one by one.
          e.preventDefault();
          const sel = [...live.current.selectedUnits].sort();
          if (!sel.length) break;
          const first = live.current.units.find((u) => u.id === sel[0]);
          const stack = live.current.units.filter((u) => first && u.province === first.province && u.side === first.side).map((u) => u.id);
          if (sel.length > 1) selectUnits([stack[0]!]);
          else selectUnits([stack[(stack.indexOf(sel[0]!) + 1) % stack.length]!]);
          break;
        }
        case 'KeyA':
          // A attacks when own units are selected (chapter 1); otherwise it pans like WASD.
          if (ownSelected().length) {
            setMoveMode(false);
            setPlanDraft(null);
            setAttackMode((m) => (m ? null : 'mechanized'));
            break;
          }
          r?.panBy(-PAN_STEP_PX, 0);
          break;
        case 'ArrowLeft':
          r?.panBy(-PAN_STEP_PX, 0);
          break;
        case 'ArrowRight':
        case 'KeyD':
          r?.panBy(PAN_STEP_PX, 0);
          break;
        case 'ArrowUp':
        case 'KeyW':
          r?.panBy(0, -PAN_STEP_PX);
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          r?.panBy(0, PAN_STEP_PX);
          e.preventDefault();
          break;
        case 'Home': {
          const kyiv = map?.cities.find((c) => c.id === 'kyiv');
          if (kyiv) r?.centerOn(kyiv.x, kyiv.y);
          break;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [map, ownSelected, selectUnits, sendOrder, savePlan, togglePhoto, takePhoto]);

  const selectedProvince = selected && map ? map.provinces[provinceIndex.get(selected) ?? -1] : undefined;
  const selectedIdx = selected ? provinceIndex.get(selected) : undefined;
  const hoveredProvince = hovered && map ? map.provinces[provinceIndex.get(hovered) ?? -1] : undefined;
  const selectedList = units.filter((u) => selectedUnits.has(u.id));
  const unitsHere = selected ? units.filter((u) => u.province === selected) : [];
  const ownSel = selectedList.filter((u) => u.side === playerSide);
  const sharedPlan = ownSel[0]?.plan && ownSel.every((u) => u.plan === ownSel[0]!.plan) ? (world?.plans.find((p) => p.id === ownSel[0]!.plan) ?? null) : null;
  // A battle that just ended stays in the panel with its outcome.
  const battle = battleOpen ? (world?.battles.find((b) => b.province === battleOpen) ?? [...(world?.endedBattles ?? [])].reverse().find((b) => b.province === battleOpen) ?? null) : null;
  const selectedBattle = selected ? (world?.battles.find((b) => b.province === selected) ?? null) : null;
  const planLabel = (id: string) => t('plan.name', { n: /\d+$/.exec(id)?.[0] ?? id });
  const unitLabel = (id: string) => {
    const u = units.find((x) => x.id === id);
    if (!u) return null;
    return u.intel === 'detected' ? t('units.unknown') : unitName(lang, u.side, u.name, u.template);
  };
  const ownerAt = (id: string): Side | null => {
    const i = provinceIndex.get(id);
    return control && i !== undefined ? (control.owner[i] ? 'RU' : 'UA') : null;
  };
  const eventText = (e: EventView) => {
    const params: Record<string, string | number> = { ...e.params };
    if (typeof params['province'] === 'string') params['province'] = provinceName(params['province']);
    if (typeof params['bridge'] === 'string') {
      const b = world?.bridges.find((x) => x.id === params['bridge']);
      if (b) params['bridge'] = bridgeLabel(lang, b);
    }
    if (typeof params['unit'] === 'string') params['unit'] = e.unit ? unitName(lang, e.unit.side, e.unit.name, e.unit.template) : t('units.unknown');
    if (typeof params['type'] === 'string') params['type'] = t(`orders.attackType.${params['type']}`);
    return t(e.key, params);
  };

  return (
    <div className={photoMode ? 'app photo-mode' : 'app'}>
      {photoMode && (
        <div className="photo-bar">
          <strong>{t('photo.title')}</strong>
          <button type="button" onClick={takePhoto}>
            {t('photo.take')}
          </button>
          <button type="button" onClick={togglePhoto}>
            {t('photo.exit')}
          </button>
        </div>
      )}
      {lockedUnit && !photoMode && (
        <div className="lock-note">{t('close.locked', { unit: (() => { const u = units.find((x) => x.id === lockedUnit); return u ? unitName(lang, u.side, u.name, u.template) : lockedUnit; })() })}</div>
      )}
      <TopBar
        t={t}
        lang={lang}
        setLang={setLang}
        clock={clock}
        sendOrder={sendOrder}
        scenarioId={scenarioId}
        scenarioIds={SCENARIO_IDS}
        setScenarioId={(id) => {
          setSelected(null);
          rendererRef.current?.select(null);
          setScenarioId(id);
        }}
        playerSide={playerSide}
        setPlayerSide={setPlayerSide}
        colorBlind={colorBlind}
        setColorBlind={setColorBlind}
        extra={
          <ViewSettings
            t={t}
            prefs={viewPrefs}
            setPrefs={setViewPrefs}
            closeStatus={() => rendererRef.current?.closeStatus ?? ''}
            onShowSlice={() => {
              const r = rendererRef.current;
              if (!r) return;
              // Robotyne (src/render/close/CloseView.ts, SLICES), 1.2 km wide: level 5.
              r.centerOn(3261.8, -1080.9);
              r.zoomAt(1.2 / r.viewWidthKm(), window.innerWidth / 2, window.innerHeight / 2);
              r.centerOn(3261.8, -1080.9);
            }}
          />
        }
      />
      <div className={moveMode || activeAttack || activeDraft ? `map picking${activeAttack ? ' attacking' : ''}` : 'map'} ref={mapEl}>
        {!map && !error && <div className="loading">{t('app.loading')}</div>}
        {error && <div className="loading error">{error}</div>}
        {plateHover && (
          <UnitHoverCard t={t} lang={lang} units={plateHover.units} box={plateHover.box} container={plateHover.container} provinceName={provinceName} etaLabel={etaLabel} />
        )}
        {hoveredProvince && (
          <div className="hover-name">
            {hoveredProvince.name} · {t(`oblast.${hoveredProvince.oblast}`)}
          </div>
        )}
        {selectedProvince && (
          <ProvincePanel
            t={t}
            lang={lang}
            province={selectedProvince}
            owner={control && selectedIdx !== undefined ? (control.owner[selectedIdx] ? 'RU' : 'UA') : null}
            controlPct={control && selectedIdx !== undefined ? control.controlPct[selectedIdx]! : 0}
            greyZone={control && selectedIdx !== undefined ? control.greyZone[selectedIdx] === 1 : false}
            fortifications={
              control && selectedIdx !== undefined
                ? { trenches: control.trenches[selectedIdx]!, mines: control.mines[selectedIdx]!, obstacles: control.obstacles[selectedIdx]! }
                : null
            }
            weather={world?.weather[selectedProvince.oblast] ?? null}
            night={world?.night ?? false}
            bridges={world?.bridges.filter((b) => b.a === selectedProvince.id || b.b === selectedProvince.id) ?? []}
            bridgeName={(b) => bridgeLabel(lang, b)}
            canDemolish={(b) => b.condition > 0 && (ownerAt(b.a) === playerSide || ownerAt(b.b) === playerSide)}
            onDemolish={(id) => sendOrder({ type: 'demolishBridge', bridgeId: id })}
            battle={selectedBattle}
            onBattle={() => setBattleOpen(selectedProvince.id)}
            units={unitsHere.map((u) => ({ id: u.id, side: u.side, label: unitLabel(u.id) ?? '' }))}
            onUnitClick={(id) => selectUnits([id])}
            onClose={() => {
              setSelected(null);
              rendererRef.current?.select(null);
            }}
          />
        )}
        {battle && (
          <BattlePanel
            t={t}
            lang={lang}
            battle={battle}
            tick={clock?.tick ?? 0}
            timeLabel={(tick, minute) => {
              // The clock's date is for the current tick; count back to the event's hour (as the top bar shows it).
              if (!clock) return '';
              const d = new Date(`${clock.date}Z`);
              d.setUTCHours(d.getUTCHours() - (clock.tick - tick), minute);
              return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
            }}
            provinceName={provinceName}
            etaLabel={etaLabel}
            unitLabel={unitLabel}
            following={following === battle.province}
            onFollow={(on: boolean) => {
              rendererRef.current?.followProvince(on ? battle.province : null);
              setFollowing(on ? battle.province : null);
            }}
            onClose={() => setBattleOpen(null)}
          />
        )}
        {activeDraft && (
          <PlanPanel
            t={t}
            front={activeDraft.front}
            arrow={activeDraft.arrow}
            units={ownSel.length}
            provinceName={provinceName}
            onSave={savePlan}
            onUndo={() =>
              setPlanDraft((d) => {
                if (!d) return d;
                // Undo the last province added, arrow first.
                return d.arrow.length ? { ...d, arrow: d.arrow.slice(0, -1) } : { ...d, front: d.front.slice(0, -1) };
              })
            }
            onCancel={() => setPlanDraft(null)}
          />
        )}
        {world && world.events.length > 0 && (
          <ul className="event-feed" aria-live="polite">
            {world.events
              .slice(-4)
              .reverse()
              .map((e, i) => (
                <li key={`${e.tick}-${e.key}-${i}`}>{eventText(e)}</li>
              ))}
          </ul>
        )}
        {selectedList.length > 0 && (
          <OrderPanel
            t={t}
            lang={lang}
            units={selectedList}
            playerSide={playerSide}
            provinceName={provinceName}
            etaLabel={etaLabel}
            planLabel={planLabel}
            moveMode={moveMode}
            attackMode={activeAttack}
            planMode={!!activeDraft}
            message={message}
            plan={sharedPlan}
            onMove={() => {
              setAttackMode(null);
              setMoveMode((m) => !m);
            }}
            onStop={() => sendOrder({ type: 'stop', unitIds: ownSelected() })}
            onAttack={(type) => {
              setMoveMode(false);
              setPlanDraft(null);
              setAttackMode(type);
            }}
            onDig={() => sendOrder({ type: 'dig', unitIds: ownSelected() })}
            onStance={(stance) => sendOrder({ type: 'setStance', unitIds: ownSelected(), stance })}
            onMission={(mission) => sendOrder({ type: 'setMission', unitIds: ownSelected(), mission })}
            onPlan={() => {
              setMoveMode(false);
              setAttackMode(null);
              setPlanDraft((d) => (d ? null : { front: [], arrow: [] }));
            }}
            onExecutePlan={(id) => sendOrder({ type: 'executePlan', planId: id })}
            onDeletePlan={(id) => sendOrder({ type: 'deletePlan', planId: id })}
            onPick={(id) => selectUnits([id])}
          />
        )}
        <div className="footer">
          <span>{t('app.disclaimer')}</span>
          <span className="help">{t('help.controls')}</span>
          {map?.source === 'natural-earth-placeholder' && <span className="warn">{t('app.placeholderMap')}</span>}
          <span className="attribution" title={map?.attribution.join('\n')}>
            {t('attribution.title')}: {map?.attribution.map((a) => a.split(/[.(]/)[0]).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}
