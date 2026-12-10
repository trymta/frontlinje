// Graphics levels, sound by zoom and the level 4–5 camera (docs/kamp.md, sections 14 and 17).

import { describe, expect, it } from 'vitest';
import { autoTier, shadowsOn, tier, TierGovernor } from '../../src/render/close/graphicsTier';
import { distanceGain, layerGain, pan } from '../../src/render/close/audioMix';
import { closeActive, closeAmount, MIN_CAMERA_HEIGHT_M, tiltDeg } from '../../src/render/zoom';

const gpu = (renderer: string, cores = 8, memoryGb = 16, mobile = false) => ({ backend: 'webgpu', renderer, cores, memoryGb, mobile });

describe('graphics levels', () => {
  it('picks the level at first start from the machine', () => {
    expect(autoTier(gpu('NVIDIA GeForce RTX 4070'))).toBe('high');
    expect(autoTier(gpu('Intel(R) UHD Graphics 620', 4, 8))).toBe('medium');
    expect(autoTier(gpu('Intel(R) UHD Graphics 620', 2, 4))).toBe('low');
    expect(autoTier(gpu('Google SwiftShader'))).toBe('low');
    expect(autoTier(gpu('Apple GPU', 8, 0, true))).toBe('low');
  });

  it('has more on higher levels', () => {
    expect(tier('low').soldiers).toBeLessThan(tier('medium').soldiers);
    expect(tier('medium').soldiers).toBeLessThan(tier('high').soldiers);
    expect(shadowsOn(tier('low'), 5)).toBe(false);
    expect(shadowsOn(tier('high'), 4)).toBe(true);
  });

  it('lowers the level when the frame rate stays low, and not for a short dip', () => {
    const g = new TierGovernor('high');
    for (let i = 0; i < 120; i++) expect(g.frame(1 / 60)).toBeNull();
    for (let i = 0; i < 20; i++) g.frame(1 / 20);
    for (let i = 0; i < 60; i++) g.frame(1 / 60);
    expect(g.current).toBe('high');
    let lowered: string | null = null;
    for (let i = 0; i < 400 && !lowered; i++) lowered = g.frame(1 / 25);
    expect(lowered).toBe('medium');
    const manual = new TierGovernor('high');
    manual.auto = false;
    for (let i = 0; i < 400; i++) manual.frame(1 / 10);
    expect(manual.current).toBe('high');
  });
});

describe('sound follows the zoom', () => {
  it('fades the staff room out and the battle in', () => {
    expect(layerGain('staff', 1)).toBeGreaterThan(layerGain('staff', 5));
    expect(layerGain('near', 5)).toBeGreaterThan(layerGain('near', 1));
    for (let l = 1; l <= 5; l += 0.25) for (const k of ['staff', 'rumble', 'distant', 'near', 'radio'] as const) {
      expect(layerGain(k, l)).toBeGreaterThanOrEqual(0);
      expect(layerGain(k, l)).toBeLessThanOrEqual(1);
    }
  });

  it('is quieter far away and pans by screen position', () => {
    expect(distanceGain(0, 500)).toBe(1);
    expect(distanceGain(1000, 500)).toBeLessThan(distanceGain(100, 500));
    expect(pan(0)).toBe(-0.8);
    expect(pan(0.5)).toBe(0);
    expect(pan(2)).toBe(1);
  });
});

describe('camera on levels 4 and 5', () => {
  it('tilts to at most 60 degrees at level 5 (trym, 10 December 2026) and keeps level 4 as before', () => {
    expect(tiltDeg(4)).toBe(35);
    expect(tiltDeg(5)).toBe(60);
    expect(tiltDeg(4.5)).toBeGreaterThan(35);
    expect(tiltDeg(4.5)).toBeLessThan(60);
    expect(MIN_CAMERA_HEIGHT_M).toBe(40);
  });

  it('opens the close view only near level 4', () => {
    expect(closeActive(3)).toBe(false);
    expect(closeAmount(3)).toBe(0);
    expect(closeAmount(5)).toBe(1);
    expect(closeActive(4.2)).toBe(true);
  });
});
