import { useEffect, type ReactNode } from 'react';
import type { Command, Side, Speed } from '../sim/types';
import type { ClockSnapshot } from '../worker/protocol';
import { formatGameDate, type Lang } from './i18n';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  setLang: (l: Lang) => void;
  clock: ClockSnapshot | null;
  sendOrder: (c: Command) => void;
  scenarioId: string;
  scenarioIds: readonly string[];
  setScenarioId: (id: string) => void;
  playerSide: Side;
  setPlayerSide: (s: Side) => void;
  colorBlind: boolean;
  setColorBlind: (on: boolean) => void;
  /** More settings next to the colour-blind box (the view settings for levels 4 and 5). */
  extra?: ReactNode;
}

export function TopBar({ t, lang, setLang, clock, sendOrder, scenarioId, scenarioIds, setScenarioId, playerSide, setPlayerSide, colorBlind, setColorBlind, extra }: Props) {
  const speed = clock?.speed ?? 1;
  const paused = clock?.paused ?? true;
  const setSpeed = (s: number) => sendOrder({ type: 'setSpeed', speed: Math.min(5, Math.max(1, s)) as Speed });
  const togglePause = () => sendOrder({ type: 'setPaused', paused: !paused });

  // Space = pause, + and − = speed (chapter 1 in docs/spilldesign.md).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        sendOrder({ type: 'setPaused', paused: !paused });
      } else if (e.key === '+' || e.code === 'NumpadAdd') sendOrder({ type: 'setSpeed', speed: Math.min(5, speed + 1) as Speed });
      else if (e.key === '-' || e.code === 'NumpadSubtract') sendOrder({ type: 'setSpeed', speed: Math.max(1, speed - 1) as Speed });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, speed, sendOrder]);

  return (
    <header className="topbar">
      <div className="brand">{t('app.title')}</div>
      <label className="field">
        <span>{t('menu.scenario')}</span>
        <select value={scenarioId} onChange={(e) => setScenarioId(e.target.value)}>
          {scenarioIds.map((id) => {
            const key = id.replace(/-/g, '_');
            return (
              <option key={id} value={id}>
                {t(`scenario.${key}.name`)} ({t(`scenario.${key}.date`)})
              </option>
            );
          })}
        </select>
      </label>
      <label className="field">
        <span>{t('menu.side')}</span>
        <select value={playerSide} onChange={(e) => setPlayerSide(e.target.value as Side)}>
          <option value="UA">{t('side.UA')}</option>
          <option value="RU">{t('side.RU')}</option>
        </select>
      </label>
      <div className="clock">
        <span className="date">{clock ? formatGameDate(clock.date) : '--.--.---- --:--'}</span>
        <button onClick={() => setSpeed(speed - 1)} title={t('clock.slower')} aria-label={t('clock.slower')}>
          −
        </button>
        <span className="speed" aria-live="polite">
          {[1, 2, 3, 4, 5].map((s) => (
            <i key={s} className={s <= speed ? 'on' : ''} />
          ))}
        </span>
        <button onClick={() => setSpeed(speed + 1)} title={t('clock.faster')} aria-label={t('clock.faster')}>
          +
        </button>
        <button className={paused ? 'pause paused' : 'pause'} onClick={togglePause}>
          {paused ? t('clock.resume') : t('clock.pause')}
        </button>
      </div>
      <label className="field colorblind" title={t('menu.colorBlind')}>
        <input type="checkbox" checked={colorBlind} onChange={(e) => setColorBlind(e.target.checked)} />
        <span>{t('menu.colorBlind')}</span>
      </label>
      {extra}
      <label className="field lang">
        <span>{t('menu.language')}</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          <option value="no">Norsk</option>
          <option value="en">English</option>
        </select>
      </label>
    </header>
  );
}
