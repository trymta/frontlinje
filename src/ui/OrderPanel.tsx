// The order panel at the bottom of the screen (chapter 1): the selected formations and the
// orders that can be given. Orders from later phases are shown greyed out with the reason.

import type { UnitView } from '../worker/protocol';
import { formatNumber, type Lang } from './i18n';
import { unitName } from './unitNames';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  units: UnitView[];
  playerSide: 'UA' | 'RU';
  provinceName: (id: string) => string;
  etaLabel: (hours: number) => string;
  moveMode: boolean;
  message: string | null;
  onMove: () => void;
  onStop: () => void;
  onPick: (id: string) => void;
}

const SHOWN = 8;

export function OrderPanel({ t, lang, units, playerSide, provinceName, etaLabel, moveMode, message, onMove, onStop, onPick }: Props) {
  const own = units.filter((u) => u.side === playerSide);
  const men = units.reduce((s, u) => s + u.men, 0);
  const anyMoving = own.some((u) => u.target);
  const status = (u: UnitView) => {
    if (u.target && u.returning) return t('units.returning', { place: provinceName(u.province) });
    if (u.target) return `${t('units.moving', { place: provinceName(u.target) })}, ${t('units.eta', { eta: etaLabel(u.etaHours) })}`;
    return t('units.standing', { place: provinceName(u.province) });
  };
  return (
    <section className="panel order-panel" aria-label={t('units.selected', { n: units.length })}>
      <header>
        <strong>{units.length === 1 ? unitName(lang, units[0]!.side, units[0]!.name, units[0]!.template) : t('units.selected', { n: units.length })}</strong>
        <span className="num">{t('units.men', { value: formatNumber(lang, men) })}</span>
        {own.length === 0 && <span className="enemy-tag">{t('units.enemy')}</span>}
      </header>
      <ul className="unit-list">
        {units.slice(0, SHOWN).map((u) => (
          <li key={u.id} onClick={() => onPick(u.id)} className={`side-border-${u.side}`}>
            <span className="unit-name">{unitName(lang, u.side, u.name, u.template)}</span>
            <span className="unit-meta">
              {t(`unitType.${u.type}`)} · {t('units.men', { value: formatNumber(lang, u.men) })} · {t('units.org', { value: u.org })}
            </span>
            <span className="unit-status">{status(u)}</span>
          </li>
        ))}
        {units.length > SHOWN && <li className="more">{t('units.more', { n: units.length - SHOWN })}</li>}
      </ul>
      <div className="orders">
        <button className={moveMode ? 'active' : ''} disabled={!own.length} onClick={onMove} title={own.length ? t('orders.pickTarget') : t('orders.enemyOnly')}>
          {t('orders.move')} <kbd>M</kbd>
        </button>
        <button disabled={!anyMoving} onClick={onStop}>
          {t('orders.stop')} <kbd>⌫</kbd>
        </button>
        {(['attack', 'dig', 'hold'] as const).map((o) => (
          <button key={o} disabled title={t('orders.later')}>
            {t(`orders.${o}`)} <kbd>{{ attack: 'A', dig: 'T', hold: 'H' }[o]}</kbd>
          </button>
        ))}
      </div>
      {message && <div className="order-message">{message}</div>}
    </section>
  );
}
