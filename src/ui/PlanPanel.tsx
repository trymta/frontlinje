// Drawing a battle plan (Frontlinjer og kampplaner in docs/design.md): the player clicks own
// provinces for the front line and enemy provinces for the offensive arrow, then saves the
// plan for the selected formations.

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  front: string[];
  arrow: string[];
  units: number;
  provinceName: (id: string) => string;
  onSave: () => void;
  onUndo: () => void;
  onCancel: () => void;
}

export function PlanPanel({ t, front, arrow, units, provinceName, onSave, onUndo, onCancel }: Props) {
  const names = (ids: string[]) => ids.map(provinceName).join(' – ');
  return (
    <section className="panel plan-panel" aria-label={t('plan.title')}>
      <header>
        <strong>{t('plan.title')}</strong>
        <span>{t('plan.units', { n: units })}</span>
      </header>
      <p className="hint">{t('plan.help')}</p>
      <div className="plan-line plan-front">
        <span>{t('plan.front', { n: front.length })}</span>
        <span className="muted">{names(front)}</span>
      </div>
      <div className="plan-line plan-arrow">
        <span>{t('plan.arrow', { n: arrow.length })}</span>
        <span className="muted">{names(arrow)}</span>
      </div>
      <div className="orders">
        <button disabled={!front.length} onClick={onSave} title={front.length ? undefined : t('plan.needFront')}>
          {t('plan.save')} <kbd>↵</kbd>
        </button>
        <button disabled={!front.length && !arrow.length} onClick={onUndo}>
          {t('plan.undo')}
        </button>
        <button onClick={onCancel}>
          {t('plan.cancel')} <kbd>Esc</kbd>
        </button>
      </div>
    </section>
  );
}
