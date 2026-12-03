import type { MapProvince } from '../sim/mapTypes';
import type { Side } from '../sim/types';
import { formatNumber, type Lang } from './i18n';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  province: MapProvince;
  owner: Side | null;
  controlPct: number;
  greyZone: boolean;
  units: { id: string; side: Side; label: string }[];
  onUnitClick: (id: string) => void;
  onClose: () => void;
}

export function ProvincePanel({ t, lang, province: p, owner, controlPct, greyZone, units, onUnitClick, onClose }: Props) {
  const raionName = p.raionName ?? (p.raion === p.oblast ? '–' : p.raion);
  const rivers = [...new Set(p.neighbors.filter((n) => n.river).map((n) => n.river!))];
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
        <dt>{t('province.area')}</dt>
        <dd className="num">{t('unit.km2', { value: formatNumber(lang, p.areaKm2) })}</dd>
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
