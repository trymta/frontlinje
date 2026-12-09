// Settings for the close levels (docs/kamp.md, sections 14 and 28.6): graphics level, sound,
// blood and how wounded and fallen are shown. Graphics only: nothing here reaches the simulation.

import { useState } from 'react';
import type { TierId } from '../render/close/graphicsTier';

export interface ViewPrefs {
  graphics: TierId | 'auto';
  sound: boolean;
  blood: boolean;
  casualties: 'full' | 'simplified';
}

const KEY = 'frontlinje.view';

export function loadViewPrefs(): ViewPrefs {
  const d: ViewPrefs = { graphics: 'auto', sound: false, blood: true, casualties: 'full' };
  try {
    return { ...d, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<ViewPrefs>) };
  } catch {
    return d;
  }
}

export function saveViewPrefs(p: ViewPrefs): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}

interface Props {
  t: (key: string, params?: Record<string, string | number>) => string;
  prefs: ViewPrefs;
  setPrefs: (p: ViewPrefs) => void;
}

export function ViewSettings({ t, prefs, setPrefs }: Props) {
  const [open, setOpen] = useState(false);
  const set = (p: Partial<ViewPrefs>) => setPrefs({ ...prefs, ...p });
  return (
    <div className="view-settings">
      <button type="button" className="view-button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {t('menu.view')}
      </button>
      {open && (
        <div className="view-menu" role="menu">
          <label>
            <span>{t('menu.graphics')}</span>
            <select value={prefs.graphics} onChange={(e) => set({ graphics: e.target.value as ViewPrefs['graphics'] })}>
              {(['auto', 'low', 'medium', 'high'] as const).map((g) => (
                <option key={g} value={g}>
                  {t(`graphics.${g}`)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={prefs.sound} onChange={(e) => set({ sound: e.target.checked })} />
            <span>{t('menu.sound')}</span>
          </label>
          <label>
            <input type="checkbox" checked={prefs.blood} onChange={(e) => set({ blood: e.target.checked })} />
            <span>{t('menu.blood')}</span>
          </label>
          <label>
            <span>{t('menu.casualties')}</span>
            <select value={prefs.casualties} onChange={(e) => set({ casualties: e.target.value as ViewPrefs['casualties'] })}>
              <option value="full">{t('casualties.full')}</option>
              <option value="simplified">{t('casualties.simplified')}</option>
            </select>
          </label>
          <p className="view-keys">{t('menu.keysClose')}</p>
        </div>
      )}
    </div>
  );
}
