// The battle panel (Kamppanel, item 11 in the phase 3 prompt): strength ratio, control,
// front widths, losses and every modifier for one battle.

import type { Casualties } from '../sim/types';
import type { BattleView } from '../worker/protocol';
import { formatNumber, type Lang } from './i18n';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  battle: BattleView;
  provinceName: (id: string) => string;
  etaLabel: (hours: number) => string;
  /** Formations the player can see, by id: label for the list. */
  unitLabel: (id: string) => string | null;
  onClose: () => void;
}

const pct = (lang: Lang, bp: number) => `${bp > 0 ? '+' : bp < 0 ? '−' : ''}${formatNumber(lang, Math.abs(bp) / 100, Math.abs(bp) % 100 ? 1 : 0)} %`;

function Losses({ t, lang, c }: { t: Props['t']; lang: Lang; c: Casualties }) {
  return (
    <span className="num">
      {formatNumber(lang, c.killed)} {t('battle.killed')} · {formatNumber(lang, c.wounded)} {t('battle.wounded')} · {formatNumber(lang, c.missing)} {t('battle.missing')}
    </span>
  );
}

export function BattlePanel({ t, lang, battle: b, provinceName, etaLabel, unitLabel, onClose }: Props) {
  const defender = b.attacker === 'UA' ? 'RU' : 'UA';
  const ratio = b.ratio / 10_000;
  const side = (s: 'attacker' | 'defender') => b.modifiers.filter((m) => m.side === s);
  const list = (ids: string[]) => {
    const named = ids.map(unitLabel).filter((x): x is string => !!x);
    const hidden = ids.length - named.length;
    return (
      <ul className="battle-units">
        {named.map((n, i) => (
          <li key={i}>{n}</li>
        ))}
        {hidden > 0 && <li className="muted">{t('units.more', { n: hidden })}</li>}
      </ul>
    );
  };
  return (
    <aside className="panel battle-panel" aria-label={t('province.battle')}>
      <div className="panel-head">
        <h2>{t('battle.title', { place: provinceName(b.province) })}</h2>
        <button className="close" onClick={onClose} aria-label={t('battle.close')}>
          ×
        </button>
      </div>
      <div className="battle-sides">
        <div className={`side-${b.attacker}`}>
          <span className="label">{t('battle.attacker')}</span>
          <strong>{t(`side.${b.attacker}`)}</strong>
        </div>
        <div className="ratio">
          <span className="label">{t('battle.ratio')}</span>
          <strong className={`num ${ratio >= 1 ? 'good' : 'bad'}`}>{formatNumber(lang, ratio, 2)}</strong>
        </div>
        <div className={`side-${defender}`}>
          <span className="label">{t('battle.defender')}</span>
          <strong>{t(`side.${defender}`)}</strong>
        </div>
      </div>
      <div className="control-bar" title={t('battle.control')}>
        <div className={`fill side-bg-${b.attacker}`} style={{ width: `${b.controlPct}%` }} />
        <span className="num">
          {t('battle.control')} {b.controlPct} %
        </span>
      </div>
      <dl>
        <dt>{t('battle.duration')}</dt>
        <dd className="num">{etaLabel(b.hours)}</dd>
        <dt>{t('battle.width')}</dt>
        <dd className="num">
          {b.widthAttacker} / {b.widthDefender}
        </dd>
        <dt>
          {t('battle.losses')} ({t('battle.attacker').toLowerCase()})
        </dt>
        <dd>
          <Losses t={t} lang={lang} c={b.lossesAttacker} />
        </dd>
        <dt>
          {t('battle.losses')} ({t('battle.defender').toLowerCase()})
        </dt>
        <dd>
          <Losses t={t} lang={lang} c={b.lossesDefender} />
        </dd>
      </dl>
      <h3>{t('battle.modifiers')}</h3>
      <div className="modifiers">
        {(['attacker', 'defender'] as const).map((s) => (
          <div key={s}>
            <span className="label">{t(`battle.${s}`)}</span>
            {side(s).length === 0 && <div className="muted">{t('battle.noModifiers')}</div>}
            <ul>
              {side(s).map((m, i) => (
                <li key={i}>
                  <span>{t(m.key)}</span>
                  <span className={`num ${m.value >= 0 ? 'good' : 'bad'}`}>{pct(lang, m.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <h3>{t('battle.formations')}</h3>
      <div className="modifiers">
        <div>{list(b.attackers)}</div>
        <div>{list(b.defenders)}</div>
      </div>
    </aside>
  );
}
