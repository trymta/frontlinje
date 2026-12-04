// The battle panel (Kamppanel, item 11 in the phase 3 prompt): strength ratio, control,
// front widths, losses and every modifier for one battle. Phase 3b adds the timeline of the
// phases, a graph of strength ratio and organisation hour by hour, the three defence lines, the
// event log and the Følg slaget button (docs/kamp.md, section 8).

import { BATTLE_PHASES, type Casualties } from '../sim/types';
import type { BattleLogView, BattleView } from '../worker/protocol';
import { unitName } from './unitNames';
import { formatNumber, type Lang } from './i18n';

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: Lang;
  battle: BattleView;
  provinceName: (id: string) => string;
  etaLabel: (hours: number) => string;
  /** Formations the player can see, by id: label for the list. */
  unitLabel: (id: string) => string | null;
  /** Clock time of a game tick and minute, e.g. '03:40'. */
  timeLabel: (tick: number, minute: number) => string;
  /** Current game tick (durations of the running phase). */
  tick: number;
  following: boolean;
  onFollow: (on: boolean) => void;
  onClose: () => void;
}

function Timeline({ t, b, tick, etaLabel }: { t: Props['t']; b: BattleView; tick: number; etaLabel: Props['etaLabel'] }) {
  const reached = new Map(b.timeline.map((x, i) => [x.phase, i]));
  return (
    <ol className="battle-timeline" aria-label={t('battle.phases')}>
      {BATTLE_PHASES.map((ph) => {
        const i = reached.get(ph);
        const current = b.phase === ph && !b.outcome;
        const done = i !== undefined && !current;
        const skipped = i === undefined && BATTLE_PHASES.indexOf(ph) < BATTLE_PHASES.indexOf(b.phase);
        const end = i === undefined ? 0 : i + 1 < b.timeline.length ? b.timeline[i + 1]!.tick : (b.endTick ?? tick);
        const hours = i === undefined ? 0 : end - b.timeline[i]!.tick;
        return (
          <li key={ph} className={current ? 'current' : done ? 'done' : skipped ? 'skipped' : ''} title={t(`battle.phaseHelp.${ph}`)}>
            <span className="phase-name">{t(`battle.phase.${ph}`)}</span>
            <span className="num phase-time">{i !== undefined && ph !== 'decision' ? etaLabel(hours) : skipped ? '–' : ''}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Lines({ t, b }: { t: Props['t']; b: BattleView }) {
  return (
    <div className="battle-lines">
      {[0, 1, 2].map((l) => {
        const lo = l * 33;
        const hi = l === 2 ? 100 : (l + 1) * 33;
        const fill = Math.max(0, Math.min(100, ((b.controlPct - lo) * 100) / (hi - lo)));
        const has = l < b.lines;
        return (
          <div key={l} className={`battle-line ${has ? '' : 'empty'}`}>
            <span className="label">
              {t('battle.line', { n: l + 1 })}
              {!has && ` · ${t('battle.noLine')}`}
            </span>
            <div className="line-bar">
              <div className={`fill side-bg-${b.attacker}`} style={{ width: `${fill}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Strength ratio (0–3, line at 1.0) and organisation of both sides (0–100), hour by hour. */
function Graph({ t, b }: { t: Props['t']; b: BattleView }) {
  const W = 280;
  const H = 84;
  const h = b.history;
  if (h.length < 2) return <div className="muted">{t('battle.graphWaiting')}</div>;
  const t0 = h[0]!.tick;
  const t1 = Math.max(t0 + 1, h[h.length - 1]!.tick);
  const x = (tick: number) => ((tick - t0) / (t1 - t0)) * W;
  const path = (y: (s: (typeof h)[number]) => number) => h.map((s, i) => `${i ? 'L' : 'M'}${x(s.tick).toFixed(1)} ${y(s).toFixed(1)}`).join('');
  const ratioY = (s: (typeof h)[number]) => H - (Math.min(3, s.ratio / 10_000) / 3) * H;
  const orgY = (v: number) => H - (v / 10_000) * H;
  return (
    <figure className="battle-graph">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('battle.graph')}>
        <line x1={0} x2={W} y1={H - H / 3} y2={H - H / 3} className="g-one" />
        <path d={path((s) => orgY(s.orgAttacker))} className={`g-org side-stroke-${b.attacker}`} />
        <path d={path((s) => orgY(s.orgDefender))} className={`g-org side-stroke-${b.attacker === 'UA' ? 'RU' : 'UA'}`} />
        <path d={path(ratioY)} className="g-ratio" />
      </svg>
      <figcaption>
        <span className="g-key g-key-ratio">{t('battle.graphRatio')}</span>
        <span className={`g-key side-stroke-${b.attacker}`}>{t('battle.graphOrgA')}</span>
        <span className={`g-key side-stroke-${b.attacker === 'UA' ? 'RU' : 'UA'}`}>{t('battle.graphOrgD')}</span>
      </figcaption>
    </figure>
  );
}

const pct = (lang: Lang, bp: number) => `${bp > 0 ? '+' : bp < 0 ? '−' : ''}${formatNumber(lang, Math.abs(bp) / 100, Math.abs(bp) % 100 ? 1 : 0)} %`;

function Losses({ t, lang, c }: { t: Props['t']; lang: Lang; c: Casualties }) {
  return (
    <span className="num">
      {formatNumber(lang, c.killed)} {t('battle.killed')} · {formatNumber(lang, c.wounded)} {t('battle.wounded')} · {formatNumber(lang, c.missing)} {t('battle.missing')}
    </span>
  );
}

export function BattlePanel({ t, lang, battle: b, provinceName, etaLabel, unitLabel, timeLabel, tick, following, onFollow, onClose }: Props) {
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
      <div className="battle-status">
        {b.outcome ? <strong>{t(`battle.outcome.${b.outcome}`)}</strong> : <strong>{t('battle.phaseNow', { phase: t(`battle.phase.${b.phase}`), time: etaLabel(b.phaseHours) })}</strong>}
        <span className="muted"> · {t(`orders.attackType.${b.attackType}`)}</span>
        {b.detected && <div className="detected">{t('battle.detected')}</div>}
        {!b.outcome && (
          <button className={`follow ${following ? 'active' : ''}`} onClick={() => onFollow(!following)}>
            {following ? t('battle.unfollow') : t('battle.follow')}
          </button>
        )}
      </div>
      <Timeline t={t} b={b} tick={tick} etaLabel={etaLabel} />
      <div className="control-bar" title={t('battle.control')}>
        <div className={`fill side-bg-${b.attacker}`} style={{ width: `${b.controlPct}%` }} />
        <span className="num">
          {t('battle.control')} {b.controlPct} %
        </span>
      </div>
      <Lines t={t} b={b} />
      <h3>{t('battle.graph')}</h3>
      <Graph t={t} b={b} />
      <h3>{t('battle.support')}</h3>
      <ul className="battle-support">
        {(['UA', 'RU'] as const).map((s) => {
          const art = b.supportFire.filter((x) => x.side === s && x.kind === 'artillery').length;
          return (
            <li key={s}>
              <span className={`side-text-${s}`}>{t(`side.${s}`)}</span>: {t('battle.supportArtillery', { n: art })} · {t('battle.drones', { sorties: formatNumber(lang, b.sorties[s]), hits: formatNumber(lang, b.droneHits[s]) })}
            </li>
          );
        })}
        <li className="muted">{t('battle.aircraft')}</li>
      </ul>
      <h3>{t('battle.log')}</h3>
      <ul className="battle-log">
        {b.log.length === 0 && <li className="muted">{t('battle.noLog')}</li>}
        {[...b.log]
          .sort((x, y) => y.tick - x.tick || y.subTick - x.subTick)
          .slice(0, 14)
          .map((e, i) => (
            <li key={i}>
              <span className="num time">{timeLabel(e.tick, e.subTick)}</span> {logText(t, lang, e)}
            </li>
          ))}
      </ul>
      <dl>
        <dt>{t('battle.reserves')}</dt>
        <dd className="num">
          {b.reserves.attacker.length} / {b.reserves.defender.length}
        </dd>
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

function logText(t: Props['t'], lang: Lang, e: BattleLogView): string {
  const unit = e.unit ? unitName(lang, e.unit.side, e.unit.name, e.unit.template) : t('battle.logUnknownUnit');
  const equipment = e.equipment ? t(`unitType.${e.equipment}`) : '';
  const phase = e.type === 'phase' ? t(`battle.phase.${BATTLE_PHASES[e.magnitude] ?? 'assault'}`) : '';
  return t(`battle.logEntry.${e.type}`, { unit, equipment, n: e.magnitude, phase, side: t(`side.${e.side}`) });
}
