// T-LIS (chapter 72.9 in docs/spilldesign2.md): every asset the game ships, and every resource in
// assets/incoming, has a line in assets/LICENSES.md with an approved licence.

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '../..');
const APPROVED = /\b(CC0|CC-BY|Public domain|ODbL|Copernicus DEM licence)\b/;

function files(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

describe('asset licences', () => {
  const md = fs.readFileSync(path.join(ROOT, 'assets/LICENSES.md'), 'utf8');
  const rows = md.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| ---'));

  it('lists every file shipped from public/assets and public/slices', () => {
    const shipped = [...files(path.join(ROOT, 'public/assets')), ...files(path.join(ROOT, 'public/slices'))].map((f) => path.relative(ROOT, f));
    expect(shipped.length).toBeGreaterThan(0);
    for (const f of shipped) expect(rows.some((r) => r.startsWith(`| ${f} |`)), `${f} has no line in assets/LICENSES.md`).toBe(true);
  });

  it('lists every resource in assets/incoming with an approved licence and a source', () => {
    const incoming = path.join(ROOT, 'assets/incoming');
    const folders = fs.existsSync(incoming) ? fs.readdirSync(incoming).flatMap((s) => fs.readdirSync(path.join(incoming, s)).map((n) => `assets/incoming/${s}/${n}`)) : [];
    for (const f of folders) {
      expect(fs.existsSync(path.join(ROOT, f, 'source.txt')), `${f}/source.txt`).toBe(true);
      const row = rows.find((r) => r.startsWith(`| ${f} |`));
      expect(row, `${f} has no line in assets/LICENSES.md`).toBeDefined();
      expect(row!).toMatch(APPROVED);
    }
    for (const r of rows.filter((x) => x.includes('| Licence |') === false && /^\| (assets|public)\//.test(x) && !x.includes('Made from'))) {
      if (r.startsWith('| public/assets/')) continue;
      expect(r).toMatch(APPROVED);
    }
  });
});
