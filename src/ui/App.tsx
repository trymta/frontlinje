import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import mapUrl from '../data/map.json?url';
import type { MapData, MapProvince } from '../sim/mapTypes';
import type { Command, ProvinceStatic } from '../sim/types';
import { SCENARIO_IDS } from '../sim/scenario';
import type { ClockSnapshot, ControlSnapshot, FromWorker, ToWorker } from '../worker/protocol';
import { MapRenderer } from '../render/MapRenderer';
import { translate, type Lang } from './i18n';
import { TopBar } from './TopBar';
import { ProvincePanel } from './ProvincePanel';

declare global {
  interface Window {
    /** Hooks for the performance check and tests (scripts/perf-map.ts). */
    __frontlinje?: { loadMs: number; renderer: MapRenderer };
  }
}

const START = performance.now();

function staticFields(p: MapProvince): ProvinceStatic {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { polygons, center, raionName, ...rest } = p;
  return rest;
}

export function App() {
  const [lang, setLang] = useState<Lang>('no');
  const [map, setMap] = useState<MapData | null>(null);
  const [scenarioId, setScenarioId] = useState<string>('invasjonen-2022');
  const [clock, setClock] = useState<ClockSnapshot | null>(null);
  const [control, setControl] = useState<ControlSnapshot | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MapRenderer | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const langRef = useRef(lang);
  const t = useCallback((key: string, params?: Record<string, string | number>) => translate(lang, key, params), [lang]);

  useEffect(() => {
    fetch(mapUrl)
      .then((r) => r.json() as Promise<MapData>)
      .then(setMap)
      .catch((e: unknown) => setError(String(e)));
  }, []);

  // The renderer lives as long as the map.
  useEffect(() => {
    if (!map || !mapEl.current) return;
    const r = new MapRenderer(mapEl.current, map, {
      cityLabel: (id) => translate(langRef.current, `city.${id}`),
      onHover: setHovered,
      onSelect: (id) => {
        setSelected(id);
        r.select(id);
      },
    });
    rendererRef.current = r;
    window.__frontlinje = { loadMs: performance.now() - START, renderer: r };
    return () => {
      r.dispose();
      rendererRef.current = null;
    };
  }, [map]);

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
    rendererRef.current?.refreshLabels();
  }, [lang]);

  // One simulation worker per scenario.
  useEffect(() => {
    if (!map) return;
    const worker = new Worker(new URL('../worker/simWorker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;
    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const msg = e.data;
      if (msg.type === 'ready') {
        setClock(msg.clock);
        setControl(msg.control);
      } else if (msg.type === 'clock') setClock(msg.clock);
      else if (msg.type === 'control') setControl(msg.control);
      else if (msg.type === 'error') setError(msg.message);
    };
    const init: ToWorker = {
      type: 'init',
      scenarioId,
      seed: 20220224,
      playerSide: 'UA',
      provinces: map.provinces.map(staticFields),
    };
    worker.postMessage(init);
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [map, scenarioId]);

  useEffect(() => {
    if (control) rendererRef.current?.setControl(control);
  }, [control]);

  const sendOrder = useCallback((command: Command) => {
    const msg: ToWorker = { type: 'order', command };
    workerRef.current?.postMessage(msg);
  }, []);

  const provinceIndex = useMemo(() => new Map(map?.provinces.map((p, i) => [p.id, i]) ?? []), [map]);
  const selectedProvince = selected && map ? map.provinces[provinceIndex.get(selected) ?? -1] : undefined;
  const selectedIdx = selected ? provinceIndex.get(selected) : undefined;
  const hoveredProvince = hovered && map ? map.provinces[provinceIndex.get(hovered) ?? -1] : undefined;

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
      />
      <div className="map" ref={mapEl}>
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
            onClose={() => {
              setSelected(null);
              rendererRef.current?.select(null);
            }}
          />
        )}
        <div className="footer">
          <span>{t('app.disclaimer')}</span>
          {map?.source === 'natural-earth-placeholder' && <span className="warn">{t('app.placeholderMap')}</span>}
          <span className="attribution" title={map?.attribution.join('\n')}>
            {t('attribution.title')}: {map?.attribution.map((a) => a.split(/[.(]/)[0]).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}
