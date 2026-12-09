// Battle meter (docs/kamp.md, section 14) and the five zoom levels: graphics only, but the
// formula and the transitions have fixed numbers in the design.
import { describe, expect, it } from 'vitest';
import { balance, battleMeter, strengthTerm, meterBand, meterColor, meterFormula, meterLabel, meterRingDash, meterTurned, sampleAt, sectorMeter, type MeterBattle } from '../../src/render/battleMeter';
import { figureDetail, kmForLevel, meterMode, paperAmount, plateOpacity, tiltDeg, wholeLevel, zoomLevel } from '../../src/render/zoom';
import type { BattleSample } from '../../src/sim/types';

const sample = (tick: number, ratio: number, control: number, orgA = 5000, orgD = 5000): BattleSample => ({ tick, ratio, orgAttacker: orgA, orgDefender: orgD, control });

function battle(history: BattleSample[], over: Partial<MeterBattle> = {}): MeterBattle {
  return { attacker: 'UA', ratio: history[history.length - 1]?.ratio ?? 10_000, history, attackers: ['ua1'], defenders: ['ru1'], widthAttacker: 4, widthDefender: 3, ...over };
}
const all = () => true;

describe('battle meter formula', () => {
  it('is 50 for an even battle', () => {
    expect(meterFormula(0, 0, 0)).toBe(50);
  });

  it('uses the weights 25, 15 and 10', () => {
    expect(meterFormula(1, 0, 0)).toBe(75);
    expect(meterFormula(0, 1, 0)).toBe(65);
    expect(meterFormula(0, 0, 1)).toBe(60);
    expect(meterFormula(1, 1, 1)).toBe(100);
    expect(meterFormula(-1, -1, -1)).toBe(0);
    expect(meterFormula(0.5, -0.2, 0.1)).toBe(Math.round(50 + 12.5 - 3 + 1));
  });

  it('clamps inputs to -1..+1 and the result to 0..100', () => {
    expect(meterFormula(3, 3, 3)).toBe(100);
    expect(meterFormula(-3, 0, 0)).toBe(25);
  });

  it('puts strength on a log scale: 2:1 gives +12.5, 3:1 about +20, 4:1 +25', () => {
    expect(meterFormula(strengthTerm(2, 1), 0, 0)).toBe(Math.round(62.5));
    expect(25 * strengthTerm(2, 1)).toBeCloseTo(12.5, 6);
    expect(25 * strengthTerm(3, 1)).toBeCloseTo(19.81, 2);
    expect(25 * strengthTerm(4, 1)).toBeCloseTo(25, 6);
    expect(strengthTerm(8, 1)).toBe(1);
    expect(strengthTerm(1, 4)).toBe(-1);
    expect(strengthTerm(1, 1)).toBe(0);
    expect(strengthTerm(0, 1)).toBe(-1);
    expect(strengthTerm(0, 0)).toBe(0);
  });

  it('maps own against enemy to -1..+1', () => {
    expect(balance(1, 1)).toBe(0);
    expect(balance(3, 1)).toBe(0.5);
    expect(balance(1, 3)).toBe(-0.5);
    expect(balance(0, 0)).toBe(0);
    expect(balance(5, 0)).toBe(1);
  });

  it('has green over 55, yellow 45 to 55 and red under 45', () => {
    expect(meterBand(56)).toBe('win');
    expect(meterBand(55)).toBe('even');
    expect(meterBand(45)).toBe('even');
    expect(meterBand(44)).toBe('lose');
  });
});

describe('battle meter from a battle', () => {
  it('is seen from the player side: the same battle is mirrored for the other side', () => {
    const b = battle([sample(0, 20_000, 0, 6000, 4000), sample(6, 20_000, 12, 6000, 4000)]);
    const ua = battleMeter(b, 'UA', all);
    const ru = battleMeter(b, 'RU', all);
    // Ratio 2 → strength log2(2) / 2 = 0.5, control +12 over 6 h → 0.6, org 60 vs 40 → 0.2.
    expect(ua.value).toBe(Math.round(50 + 12.5 + 15 * 0.6 + 10 * 0.2));
    expect(ru.value).toBe(100 - ua.value);
    expect(ua.band).toBe('win');
    expect(ru.band).toBe('lose');
  });

  it('measures control over the last six hours, not since the start', () => {
    const h = [sample(0, 10_000, 0), sample(10, 10_000, 40), sample(16, 10_000, 40)];
    expect(battleMeter(battle(h), 'UA', all).value).toBe(50);
  });

  it('works with thinned samples and with no samples', () => {
    expect(sampleAt([sample(0, 1, 0), sample(4, 1, 0), sample(8, 1, 0)], 6)!.tick).toBe(4);
    expect(sampleAt([sample(5, 1, 0)], 0)!.tick).toBe(5);
    expect(battleMeter(battle([], { ratio: 30_000 }), 'UA', all).value).toBe(Math.round(50 + 25 * (Math.log2(3) / 2)));
  });

  it('shows a trend arrow when the battle went better or worse over six hours', () => {
    const better = battle([sample(0, 10_000, 0), sample(6, 10_000, 0), sample(12, 30_000, 10)]);
    expect(battleMeter(better, 'UA', all).trend).toBe('up');
    expect(battleMeter(better, 'RU', all).trend).toBe('down');
    const steady = battle([sample(0, 15_000, 0), sample(6, 15_000, 0), sample(12, 15_000, 0)]);
    expect(battleMeter(steady, 'UA', all).trend).toBe('flat');
  });

  it('turns when the colour band changes', () => {
    const h = [sample(0, 30_000, 0), sample(6, 30_000, 10)];
    const before = battleMeter(battle(h), 'UA', all);
    const after = battleMeter(battle([...h, sample(12, 4_000, 10, 3000, 6000)]), 'UA', all);
    expect(before.band).toBe('win');
    expect(after.band).toBe('lose');
    expect(meterTurned(before.band, after.band)).toBe(true);
    expect(meterTurned(after.band, after.band)).toBe(false);
    expect(meterTurned(undefined, after.band)).toBe(false);
  });

  it('is marked uncertain with a tilde when an enemy formation is not identified', () => {
    const b = battle([sample(0, 20_000, 0)], { defenders: ['ru1', 'ru2'] });
    const r = battleMeter(b, 'UA', (id) => id !== 'ru2');
    expect(r.uncertain).toBe(true);
    expect(meterLabel(r)).toBe(`~${r.value}`);
    // Own formations do not count.
    expect(battleMeter(b, 'RU', (id) => id !== 'ua1').uncertain).toBe(true);
    expect(battleMeter(b, 'RU', (id) => id === 'ua1').uncertain).toBe(false);
  });

  it('only reads the battle: the input is unchanged', () => {
    const b = battle([sample(0, 20_000, 0), sample(6, 25_000, 8)]);
    const copy = JSON.stringify(b);
    battleMeter(b, 'UA', all);
    expect(JSON.stringify(b)).toBe(copy);
  });

  it('weighs battles in a front section by the battalions in the width', () => {
    const r = (value: number) => ({ value, previous: value, trend: 'flat' as const, band: meterBand(value), uncertain: false });
    expect(sectorMeter([{ reading: r(80), weight: 3 }, { reading: r(20), weight: 1 }])!.value).toBe(65);
    expect(sectorMeter([])).toBeNull();
  });

  it('swaps green and red for blue and orange, with a dashed ring for losing, in colour-blind mode', () => {
    expect(meterColor('win', false)).not.toBe(meterColor('win', true));
    expect(meterColor('lose', false)).not.toBe(meterColor('lose', true));
    expect(meterRingDash('lose', true)).not.toBeNull();
    expect(meterRingDash('win', true)).toBeNull();
    expect(meterRingDash('lose', false)).toBeNull();
  });
});

describe('zoom levels', () => {
  it('puts the five levels at the widths in section 14', () => {
    expect(zoomLevel(3000)).toBe(1);
    expect(zoomLevel(300)).toBeCloseTo(2, 6);
    expect(zoomLevel(55)).toBeCloseTo(3, 6);
    expect(zoomLevel(10)).toBeCloseTo(4, 6);
    expect(zoomLevel(1.5)).toBeCloseTo(5, 6);
    // Section 14: level 2 covers 200–400 km, level 3 30–80 km, level 4 5–15 km.
    expect(wholeLevel(zoomLevel(250))).toBe(2);
    expect(wholeLevel(zoomLevel(40))).toBe(3);
    expect(wholeLevel(zoomLevel(8))).toBe(4);
  });

  it('is continuous and monotonic, so zooming never jumps', () => {
    let prev = zoomLevel(3500);
    for (let km = 3500; km > 1; km *= 0.97) {
      const l = zoomLevel(km);
      expect(l).toBeGreaterThanOrEqual(prev);
      expect(l - prev).toBeLessThan(0.05);
      prev = l;
    }
  });

  it('round-trips between level and width', () => {
    for (const l of [1, 1.3, 2, 2.7, 3.5, 4.2, 5]) expect(zoomLevel(kmForLevel(l))).toBeCloseTo(l, 6);
  });

  it('fades the paper out between level 1 and 3, and tilts the camera up to 35°', () => {
    expect(paperAmount(1)).toBe(1);
    expect(paperAmount(2)).toBeCloseTo(0.5, 6);
    expect(paperAmount(3)).toBe(0);
    expect(tiltDeg(1.5)).toBe(0);
    expect(tiltDeg(2)).toBe(0);
    expect(tiltDeg(3)).toBe(35);
    expect(tiltDeg(4)).toBe(35);
  });

  it('splits plates into battalions and companies and fades them before level 4', () => {
    expect(figureDetail(2)).toBe(0);
    expect(figureDetail(3)).toBe(1);
    expect(figureDetail(3.6)).toBe(2);
    expect(plateOpacity(1)).toBe(0);
    expect(plateOpacity(2)).toBe(1);
    expect(plateOpacity(4)).toBeCloseTo(0.3, 6);
  });

  it('shows section meters on level 1, battle meters on 2 and 3, and none on 4 and 5', () => {
    expect(meterMode(1)).toBe('sector');
    expect(meterMode(2)).toBe('battle');
    expect(meterMode(3)).toBe('battle');
    expect(meterMode(4)).toBe('none');
    expect(meterMode(5)).toBe('none');
  });
});
