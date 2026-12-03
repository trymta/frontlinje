import type { MapProvince } from '../sim/mapTypes';
import type { Side, WeatherKind } from '../sim/types';
import type { BattleView, BridgeView } from '../worker/protocol';
import { formatNumber, type Lang } from './i18n';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  province: MapProvince;
  owner: Side | null;
  controlPct: number;
  greyZone: boolean;
  /** Fortification levels in hundredths (0–500). */
  fortifications: { trenches: number; mines: number; obstacles: number } | null;
  weather: WeatherKind | null;
  night: boolean;
  /** Bridges on the borders of the province. */
  bridges: BridgeView[];
  bridgeName: (b: BridgeView) => string;
  /** Whether the player may blow this bridge. */
  canDemolish: (b: BridgeView) => boolean;
  onDemolish: (id: string) => void;
  battle: BattleView | null;
  onBattle: () => void;
  units: { id: string; side: Side; label: string }[];
  onUnitClick: (id: string) => void;
  onClose: () => void;
}

export function ProvincePanel(props: Props) {
  const { t, lang, province: p, owner, controlPct, greyZone, fortifications: f, units, onUnitClick, onClose } = props;
  const raionName = p.raionName ?? (p.raion === p.oblast ? '–' : p.raion);
  const rivers = [...new Set(p.neighbors.filter((n) => n.river).map((n) => n.river!))];
  const level = (h: number) => t('province.level', { value: formatNumber(lang, h / 100, 1) });
  const bridgeState = (b: BridgeView) => {
    if (b.condition <= 0) return t('province.bridgeClosed');
    const parts = [t('province.bridgeCondition', { value: b.condition })];
    if (b.condition < 50) parts.push(t('province.bridgeLight'));
    if (b.repairDays !== null) parts.push(t('province.bridgeRepair', { d: b.repairDays }));
    return parts.join(', ');
  };
  return (
    <aside className="panel province-panel" aria-label={t('province.title')}>
      <div className="panel-head">
        <h2>{p.name}</h2>
        <button className="close" onClick={onClose} aria-label={t('province.close')}>
          ×
        </button>
      </div>
      <dl>
        <dt>{t('province.raion')}</dt>
        <dd>{raionName}</dd>
        <dt>{t('province.oblast')}</dt>
        <dd>{t(`oblast.${p.oblast}`)}</dd>
        <dt>{t('province.country')}</dt>
        <dd>{t(`country.${p.country}`)}</dd>
        <dt>{t('province.terrain')}</dt>
        <dd>{t(`terrain.${p.terrain}`)}</dd>
        {p.bank && (
          <>
            <dt>{t('province.bank')}</dt>
            <dd>{t(`province.bank.${p.bank}`)}</dd>
          </>
        )}
        <dt>{t('province.area')}</dt>
        <dd className="num">{t('unit.km2', { value: formatNumber(lang, p.areaKm2) })}</dd>
        {props.weather && (
          <>
            <dt>{t('province.weather')}</dt>
            <dd>
              {t(`weather.${props.weather}`)}, {t(props.night ? 'weather.night' : 'weather.day')}
            </dd>
          </>
        )}
        {owner && (
          <>
            <dt>{t('province.owner')}</dt>
            <dd className={`side side-${owner}`}>{t(`side.${owner}`)}</dd>
          </>
        )}
        {greyZone && (
          <>
            <dt>{t('province.greyZone')}</dt>
            <dd className="num">{t('province.controlPct', { pct: controlPct })}</dd>
          </>
        )}
        <dt>{t('province.neighbors')}</dt>
        <dd className="num">{p.neighbors.length}</dd>
        {rivers.length > 0 && (
          <>
            <dt>{t('province.riverCrossings')}</dt>
            <dd>{rivers.join(', ')}</dd>
          </>
        )}
      </dl>
      {props.battle && (
        <button className="battle-link" onClick={props.onBattle}>
          ⚔ {t('battle.title', { place: p.name })} · {t('battle.control')} {props.battle.controlPct} %
        </button>
      )}
      {f && (f.trenches > 0 || f.mines > 0 || f.obstacles > 0) && (
        <div className="fortifications">
          <h3>{t('province.fortifications')}</h3>
          {(['trenches', 'mines', 'obstacles'] as const).map((k) => (
            <div key={k} className="fort-row">
              <span>{t(`province.${k}`)}</span>
              <span className="fort-bar">
                <span style={{ width: `${f[k] / 5}%` }} />
              </span>
              <span className="num">{level(f[k])}</span>
            </div>
          ))}
        </div>
      )}
      {props.bridges.length > 0 && (
        <div className="bridges">
          <h3>{t('province.bridges')}</h3>
          <ul>
            {props.bridges.map((b) => (
              <li key={b.id} className={b.condition <= 0 ? 'down' : b.condition < 50 ? 'damaged' : ''}>
                <span className="bridge-name">{props.bridgeName(b)}</span>
                <span className="num bridge-state">{bridgeState(b)}</span>
                {props.canDemolish(b) && (
                  <button onClick={() => props.onDemolish(b.id)} title={t('orders.demolishTitle')}>
                    {t('orders.demolish')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {units.length > 0 && (
        <div className="province-units">
          <h3>{t('province.units')}</h3>
          <ul>
            {units.map((u) => (
              <li key={u.id} className={`side-${u.side}`} onClick={() => onUnitClick(u.id)}>
                {u.label}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="stamp">{p.id}</div>
    </aside>
  );
}
