// The order panel at the bottom of the screen (chapter 1): the selected formations and the
// orders that can be given. Orders from later phases are shown greyed out with the reason.

import { ARTILLERY_MISSIONS, ATTACK_TYPES, STANCES, type ArtilleryMission, type AttackType, type Stance } from '../sim/types';
import type { PlanView, UnitView } from '../worker/protocol';
import { formatNumber, type Lang } from './i18n';
import { unitName } from './unitNames';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  units: UnitView[];
  playerSide: 'UA' | 'RU';
  provinceName: (id: string) => string;
  etaLabel: (hours: number) => string;
  planLabel: (id: string) => string;
  moveMode: boolean;
  /** Attack type chosen while picking a target, or null. */
  attackMode: AttackType | null;
  planMode: boolean;
  message: string | null;
  /** The plan all the selected own units belong to, if any. */
  plan: PlanView | null;
  onMove: () => void;
  onStop: () => void;
  onAttack: (type: AttackType | null) => void;
  onDig: () => void;
  onStance: (s: Stance) => void;
  onMission: (m: ArtilleryMission) => void;
  onPlan: () => void;
  onExecutePlan: (id: string) => void;
  onDeletePlan: (id: string) => void;
  onPick: (id: string) => void;
}

const SHOWN = 8;

export function OrderPanel(p: Props) {
  const { t, lang, units, playerSide, provinceName, etaLabel } = p;
  const own = units.filter((u) => u.side === playerSide);
  const men = units.reduce((s, u) => s + u.men, 0);
  const anyActive = own.some((u) => u.target || u.attackTarget || u.dug);
  const name = (u: UnitView) => (u.intel === 'detected' ? t('units.unknown') : unitName(lang, u.side, u.name, u.template));
  const status = (u: UnitView) => {
    const parts: string[] = [];
    if (u.inBattle) parts.push(t('units.inBattle'));
    if (u.attackTarget && u.prepareIn > 0) parts.push(t('units.preparing', { place: provinceName(u.attackTarget), d: Math.ceil(u.prepareIn / 24) }));
    else if (u.attackTarget) parts.push(t('units.attacking', { place: provinceName(u.attackTarget), type: t(`orders.attackType.${u.attackType}`).toLowerCase() }));
    if (u.target && u.returning) parts.push(t('units.returning', { place: provinceName(u.province) }));
    else if (u.target) parts.push(`${t('units.moving', { place: provinceName(u.target) })}, ${t('units.eta', { eta: etaLabel(u.etaHours) })}`);
    if (!parts.length) parts.push(t('units.standing', { place: provinceName(u.province) }));
    if (u.dug) parts.push(t('units.dug').toLowerCase());
    if (u.readyIn > 0 && u.side === playerSide) parts.push(t('units.readyIn', { h: u.readyIn }).toLowerCase());
    if (u.plan) parts.push(t('units.inPlan', { plan: p.planLabel(u.plan) }).toLowerCase());
    return parts.join(' · ');
  };
  const meta = (u: UnitView) => {
    if (u.intel === 'detected') return t('units.men', { value: `~${formatNumber(lang, u.men)}` });
    return [t(`unitType.${u.type}`), t('units.men', { value: formatNumber(lang, u.men) })].join(' · ');
  };
  const stats = (u: UnitView) => {
    const bits = [t('units.org', { value: u.org })];
    if (u.side === playerSide) bits.push(t('units.fatigue', { value: u.fatigue }), t('units.morale', { value: u.morale }));
    return bits.join(' · ');
  };
  const disabledTitle = own.length ? undefined : t('orders.enemyOnly');
  return (
    <section className="panel order-panel" aria-label={t('units.selected', { n: units.length })}>
      <header>
        <strong>{units.length === 1 ? name(units[0]!) : t('units.selected', { n: units.length })}</strong>
        <span className="num">{t('units.men', { value: formatNumber(lang, men) })}</span>
        {own.length === 0 && <span className="enemy-tag">{t('units.enemy')}</span>}
      </header>
      <ul className="unit-list">
        {units.slice(0, SHOWN).map((u) => (
          <li key={u.id} onClick={() => p.onPick(u.id)} className={`side-border-${u.side}`}>
            <span className="unit-name">{name(u)}</span>
            <span className="unit-meta">{meta(u)}</span>
            {u.intel === 'identified' && <span className="unit-meta">{stats(u)}</span>}
            {u.intel === 'identified' && <span className="unit-status">{status(u)}</span>}
          </li>
        ))}
        {units.length > SHOWN && <li className="more">{t('units.more', { n: units.length - SHOWN })}</li>}
      </ul>
      <div className="orders">
        <button className={p.moveMode ? 'active' : ''} disabled={!own.length} onClick={p.onMove} title={disabledTitle ?? t('orders.pickTarget')}>
          {t('orders.move')} <kbd>M</kbd>
        </button>
        <button className={p.attackMode ? 'active' : ''} disabled={!own.length} onClick={() => p.onAttack(p.attackMode ? null : 'mechanized')} title={disabledTitle ?? t('orders.attackPick')}>
          {t('orders.attack')} <kbd>A</kbd>
        </button>
        <button disabled={!own.length} onClick={p.onDig} title={disabledTitle}>
          {t('orders.dig')} <kbd>T</kbd>
        </button>
        <button className={p.planMode ? 'active' : ''} disabled={!own.length} onClick={p.onPlan} title={disabledTitle ?? t('plan.help')}>
          {t('orders.plan')} <kbd>P</kbd>
        </button>
        <button disabled={!anyActive} onClick={p.onStop}>
          {t('orders.stop')} <kbd>⌫</kbd>
        </button>
      </div>
      {p.attackMode && (
        <div className="attack-types" role="radiogroup" aria-label={t('orders.attackPick')}>
          {ATTACK_TYPES.map((a) => (
            <button key={a} role="radio" aria-checked={p.attackMode === a} className={p.attackMode === a ? 'active' : ''} onClick={() => p.onAttack(a)} title={t(`orders.attackTypeHelp.${a}`)}>
              {t(`orders.attackType.${a}`)}
            </button>
          ))}
          <div className="hint">{t(`orders.attackTypeHelp.${p.attackMode}`)}</div>
        </div>
      )}
      {own.length > 0 && (
        <div className="stances" role="radiogroup" aria-label={t('orders.stance')}>
          <span className="label">{t('orders.stance')}</span>
          {STANCES.map((st) => {
            const on = own.every((u) => u.stance === st);
            return (
              <button key={st} role="radio" aria-checked={on} className={on ? 'active' : ''} onClick={() => p.onStance(st)} title={t(`orders.stanceHelp.${st}`)}>
                {t(`orders.stanceName.${st}`)}
              </button>
            );
          })}
        </div>
      )}
      {own.some((u) => u.type === 'artillery') && (
        <div className="stances" role="radiogroup" aria-label={t('orders.mission')}>
          <span className="label">{t('orders.mission')}</span>
          {ARTILLERY_MISSIONS.map((m) => {
            const on = own.filter((u) => u.type === 'artillery').every((u) => u.mission === m);
            return (
              <button key={m} role="radio" aria-checked={on} className={on ? 'active' : ''} onClick={() => p.onMission(m)} title={t(`orders.missionHelp.${m}`)}>
                {t(`orders.missionName.${m}`)}
              </button>
            );
          })}
        </div>
      )}
      {p.plan && !p.planMode && (
        <div className="plan-actions">
          <strong>{p.planLabel(p.plan.id)}</strong>
          <span>{t('plan.front', { n: p.plan.front.length })}</span>
          <span>{t('plan.arrow', { n: p.plan.arrow.length })}</span>
          {p.plan.executing ? (
            <span className="executing">{t('plan.executing')}</span>
          ) : (
            <button disabled={!p.plan.arrow.length} onClick={() => p.onExecutePlan(p.plan!.id)}>
              {t('plan.execute')}
            </button>
          )}
          <button onClick={() => p.onDeletePlan(p.plan!.id)}>{t('plan.delete')}</button>
        </div>
      )}
      {p.message && <div className="order-message">{p.message}</div>}
    </section>
  );
}
