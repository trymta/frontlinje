// Guards the rules in CLAUDE.md for src/sim (also enforced by ESLint).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SIM = path.resolve(import.meta.dirname, '../../src/sim');

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
  });
}

describe('src/sim stays pure and deterministic', () => {
  const sources = files(SIM).map((f) => ({ f: path.relative(SIM, f), src: fs.readFileSync(f, 'utf8') }));

  it('never uses Math.random or Math trigonometry', () => {
    for (const { f, src } of sources)
      expect(src, f).not.toMatch(/Math\.(random|sin|cos|tan|asin|acos|atan2?|exp|log|pow|sqrt|hypot)\b/);
  });

  it('never imports Three.js, React, render or ui code', () => {
    for (const { f, src } of sources) expect(src, f).not.toMatch(/from ['"](three|react|react-dom)|\/(render|ui)\//);
  });

  it('declares no classes', () => {
    for (const { f, src } of sources) expect(src, f).not.toMatch(/^\s*(export\s+)?class\s/m);
  });
});
