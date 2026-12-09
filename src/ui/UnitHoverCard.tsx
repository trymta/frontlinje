// The frame shown when the pointer is over a plate (docs/kamp.md, section 14): name, commander,
// strength, equipment and order. Reads unit views only.
import generals from '../data/generals.json';
import type { UnitView } from '../worker/protocol';
import { formatNumber, type Lang } from './i18n';
import { unitName } from './unitNames';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  units: UnitView[];
  box: DOMRect;
  container: DOMRect;
  provinceName: (id: string) => string;
  etaLabel: (hours: number) => string;
}

const PEOPLE = generals as unknown as Record<string, { name?: Record<Lang, string> }>;

export function commanderName(lang: Lang, id: string | null): string | null {
  if (!id) return null;
  return PEOPLE[id]?.name?.[lang] ?? null;
}

export function UnitHoverCard({ t, lang, units, box, container, provinceName, etaLabel }: Props) {
  const u = units[0];
  if (!u) return null;
  const known = u.intel === 'identified';
  const order = (v: UnitView): string => {
    if (v.attackTarget && v.prepareIn > 0) return t('units.preparing', { place: provinceName(v.attackTarget), d: Math.ceil(v.prepareIn / 24) });
    if (v.attackTarget) return t('units.attacking', { place: provinceName(v.attackTarget), type: t(`orders.attackType.${v.attackType}`).toLowerCase() });
    if (v.target && v.returning) return t('units.returning', { place: provinceName(v.province) });
    if (v.target) return `${t('units.moving', { place: provinceName(v.target) })}, ${t('units.eta', { eta: etaLabel(v.etaHours) })}`;
    if (v.inBattle) return t('units.inBattle');
    if (v.posture === 'reserve' || v.stance === 'reserve') return t('units.reserve');
    if (v.dug) return t('units.dug');
    return t('units.standing', { place: provinceName(v.province) });
  };
  // To the right of the plate, or to the left near the right edge.
  const right = box.right + 290 < container.right;
  const style = {
    left: right ? box.right - container.left + 8 : box.left - container.left - 288,
    top: Math.max(4, box.top - container.top - 6),
  };
  return (
    <div className="unit-hover" style={style} role="tooltip">
      <div className="uh-name">{known ? unitName(lang, u.side, u.name, u.template) : t('units.unknown')}</div>
      {units.length > 1 && <div className="uh-sub">{t('hover.formations', { n: units.length })}</div>}
      {known ? (
        <dl>
          <dt>{t('hover.commander')}</dt>
          <dd>{commanderName(lang, u.commander) ?? t('hover.noCommander')}</dd>
          <dt>{t('hover.strength')}</dt>
          <dd>
            {t('units.men', { value: formatNumber(lang, u.men) })} · {u.manning} %
          </dd>
          <dt>{t('hover.equipment')}</dt>
          <dd>{u.equipmentFill} %</dd>
          <dt>{t('hover.org')}</dt>
          <dd>{u.org}</dd>
          <dt>{t('hover.morale')}</dt>
          <dd>
            {u.morale} · {t('hover.fatigue').toLowerCase()} {u.fatigue}
          </dd>
          <dt>{t('hover.order')}</dt>
          <dd>{order(u)}</dd>
        </dl>
      ) : (
        <div className="uh-sub">{t('units.men', { value: `~${formatNumber(lang, u.men)}` })}</div>
      )}
      {units.length > 1 && (
        <ul>
          {units.slice(1, 6).map((v) => (
            <li key={v.id}>{v.intel === 'identified' ? unitName(lang, v.side, v.name, v.template) : t('units.unknown')}</li>
          ))}
          {units.length > 6 && <li>{t('units.more', { n: units.length - 6 })}</li>}
        </ul>
      )}
    </div>
  );
}
