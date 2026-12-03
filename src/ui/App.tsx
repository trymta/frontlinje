import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import mapUrl from '../data/map.json?url';
import type { MapData, MapProvince } from '../sim/mapTypes';
import type { Command, ProvinceStatic, Side } from '../sim/types';
import { SCENARIO_IDS } from '../sim/scenario';
import type { ClockSnapshot, ControlSnapshot, FromWorker, RouteView, ToWorker, UnitView } from '../worker/protocol';
import { MapRenderer } from '../render/MapRenderer';
import { formatNumber, translate, type Lang } from './i18n';
import { TopBar } from './TopBar';
import { ProvincePanel } from './ProvincePanel';
import { OrderPanel } from './OrderPanel';
import { unitName } from './unitNames';

declare global {
  interface Window {
    /** Hooks for the performance check and tests (scripts/perf-map.ts, scripts/screenshots.ts). */
    __frontlinje?: {
      loadMs: number;
      renderer: MapRenderer;
      select?: (ids: string[]) => void;
      order?: (c: Command) => void;
      units?: () => UnitView[];
    };
  }
}

const START = performance.now();
const PAN_STEP_PX = 90;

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
  const [control, setControl] = useState<ControlSnapshot | null>(null);
  const [units, setUnits] = useState<UnitView[]>([]);
  const [selectedUnits, setSelectedUnits] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [moveMode, setMoveMode] = useState(false);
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
  const live = useRef({ selectedUnits, units, moveMode, playerSide });
  useEffect(() => {
    live.current = { selectedUnits, units, moveMode, playerSide };
  }, [selectedUnits, units, moveMode, playerSide]);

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
      onHover: setHovered,
      onSelect: (id, shift) => {
        if (live.current.moveMode) {
          orderMoveTo(id);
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
          if (live.current.moveMode) {
            const u = live.current.units.find((x) => x.id === ids[0]);
            orderMoveTo(u ? (u.legTo ?? u.province) : null);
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
      },
    });
    rendererRef.current = r;
    window.__frontlinje = {
      loadMs: performance.now() - START,
      renderer: r,
      select: (ids) => selectUnits(ids),
      order: sendOrder,
      units: () => live.current.units,
    };
    return () => {
      r.dispose();
      rendererRef.current = null;
    };
  }, [map, orderMoveTo, queryRoute, selectUnits, sendOrder, etaLabel]);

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
      } else if (msg.type === 'clock') setClock(msg.clock);
      else if (msg.type === 'control') setControl(msg.control);
      else if (msg.type === 'units') setUnits(msg.units);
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
    };
    worker.postMessage(init);
    return () => {
      worker.terminate();
      workerRef.current = null;
      setUnits([]);
      setSelectedUnits(new Set());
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
      switch (e.code) {
        case 'Escape':
          setSelectedUnits(new Set());
          setMoveMode(false);
          setSelected(null);
          r?.select(null);
          r?.setRoutePreview(null);
          setMessage(null);
          break;
        case 'KeyM':
          if (ownSelected().length) setMoveMode((m) => !m);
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
        case 'ArrowLeft':
        case 'KeyA':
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
  }, [map, ownSelected, selectUnits, sendOrder]);

  const selectedProvince = selected && map ? map.provinces[provinceIndex.get(selected) ?? -1] : undefined;
  const selectedIdx = selected ? provinceIndex.get(selected) : undefined;
  const hoveredProvince = hovered && map ? map.provinces[provinceIndex.get(hovered) ?? -1] : undefined;
  const selectedList = units.filter((u) => selectedUnits.has(u.id));
  const unitsHere = selected ? units.filter((u) => u.province === selected) : [];

  return (
    <div className="app">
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
      />
      <div className={moveMode ? 'map picking' : 'map'} ref={mapEl}>
        {!map && !error && <div className="loading">{t('app.loading')}</div>}
        {error && <div className="loading error">{error}</div>}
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
            units={unitsHere.map((u) => ({ id: u.id, side: u.side, label: unitName(lang, u.side, u.name, u.template) }))}
            onUnitClick={(id) => selectUnits([id])}
            onClose={() => {
              setSelected(null);
              rendererRef.current?.select(null);
            }}
          />
        )}
        {selectedList.length > 0 && (
          <OrderPanel
            t={t}
            lang={lang}
            units={selectedList}
            playerSide={playerSide}
            provinceName={provinceName}
            etaLabel={etaLabel}
            moveMode={moveMode}
            message={message}
            onMove={() => setMoveMode((m) => !m)}
            onStop={() => sendOrder({ type: 'stop', unitIds: ownSelected() })}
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
