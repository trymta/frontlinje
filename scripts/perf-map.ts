// npm run perf
// Phase 1 gate: the map loads in under 3 s and holds 60 fps while zooming.
// Phase 3b gate: 300 figures and a big battle at 60 fps (docs/kamp.md, section 13). With
// ?debug, a dozen battles are set up on the Donbas line and played at speed 2 at tactical zoom.
// Builds the app, serves it with vite preview, opens it in Chromium, measures the load
// time and the frame rate during a scripted zoom, and saves a screenshot to perf/results/.
//
// Note: in a headless container without a GPU, Chromium renders WebGL in software, so the
// frame rate here is a floor. Run it on a normal machine for the real number.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'perf/results');
const PORT = 4174;

async function waitFor(url: string, ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`server at ${url} did not start`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  if (!process.argv.includes('--no-build')) {
    await new Promise<void>((res, rej) => {
      const b = spawn('npx', ['vite', 'build'], { cwd: ROOT, stdio: 'inherit' });
      b.on('exit', (c) => (c === 0 ? res() : rej(new Error('build failed'))));
    });
  }
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
  try {
    await waitFor(`http://localhost:${PORT}/`, 20_000);
    const browser = await chromium.launch({
      executablePath: process.env['CHROMIUM_PATH'] || undefined,
      args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    });
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const t0 = Date.now();
    await page.goto(`http://localhost:${PORT}/`);
    await page.waitForFunction(() => window.__frontlinje?.renderer !== undefined, undefined, { timeout: 30_000 });
    const loadMs = await page.evaluate(() => window.__frontlinje!.loadMs);
    const wallMs = Date.now() - t0;
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, 'map-overview.png') });

    // Zoom in and out around Donetsk for three seconds while counting frames.
    // Passed as a string: tsx adds helper names to compiled functions that the page does not have.
    const fps = (await page.evaluate(`(async () => {
      const r = window.__frontlinje.renderer;
      const cx = window.innerWidth * 0.78;
      const cy = window.innerHeight * 0.55;
      const frames = [];
      const start = performance.now();
      await new Promise((done) => {
        const tick = (t) => {
          frames.push(t);
          const phase = (t - start) / 3000;
          r.zoomAt(phase < 0.5 ? 0.985 : 1.015, cx, cy);
          if (t - start < 3000) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      });
      const gaps = frames.slice(1).map((t, i) => t - frames[i]).sort((a, b) => a - b);
      return {
        avg: ((frames.length - 1) * 1000) / (frames[frames.length - 1] - frames[0]),
        p95FrameMs: gaps[Math.floor(gaps.length * 0.95)] || 0,
      };
    })()`)) as { avg: number; p95FrameMs: number };
    await page.evaluate(() => {
      const r = window.__frontlinje!.renderer;
      r.zoomAt(0.25, window.innerWidth * 0.78, window.innerHeight * 0.55);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'map-zoomed.png') });
    await page.mouse.click(1600 * 0.62, 900 * 0.45);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'map-province-panel.png') });
    // One overview per scenario, so the start front lines can be checked by eye.
    for (const id of ['invasjonen-2022', 'motoffensivene-2022', 'sommeroffensiven-2023', 'utmattelse-2024', 'forhandlinger-2026']) {
      await page.goto(`http://localhost:${PORT}/`);
      await page.waitForFunction(() => window.__frontlinje?.renderer !== undefined, undefined, { timeout: 30_000 });
      await page.locator('select').first().selectOption(id);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT, `scenario-${id}.png`) });
    }
    const battle = await battlePerf(page);
    await browser.close();

    const result = { date: new Date().toISOString(), loadMs: Math.round(loadMs), wallMs, fps: Math.round(fps.avg), p95FrameMs: Math.round(fps.p95FrameMs), battle, errors };
    fs.writeFileSync(path.join(OUT, 'perf.json'), JSON.stringify(result, null, 2));
    console.log(result);
    const ok = loadMs < 3000 && errors.length === 0;
    console.log(`load ${ok ? 'OK' : 'FAILED'} (${Math.round(loadMs)} ms, gate 3000 ms). fps ${Math.round(fps.avg)} (gate 60, needs a GPU).`);
    if (!ok) process.exitCode = 1;
  } finally {
    // Kill the whole process group (npx and vite).
    if (server.pid) process.kill(-server.pid, 'SIGTERM');
  }
}

/** Phase 3b: many figures and battles on screen with effects playing. */
async function battlePerf(page: import('playwright').Page) {
  await page.goto(`http://localhost:${PORT}/?debug`);
  await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await page.waitForTimeout(800);
  const setup = (await page.evaluate(`(() => {
    const h = window.__frontlinje;
    const map = h.map();
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    const c0 = map.cities.find((c) => c.id === 'donetsk');
    const pairs = [];
    const used = new Set();
    const list = map.provinces
      .filter((p) => h.ownerOf(p.id) === 'UA')
      .map((p) => ({ p, d: (p.center[0] - c0.x) ** 2 + (p.center[1] - c0.y) ** 2 }))
      .sort((a, b) => a.d - b.d);
    for (const { p } of list) {
      if (pairs.length >= 12 || used.has(p.id)) continue;
      const n = p.neighbors.find((x) => !x.river && h.ownerOf(x.id) === 'RU' && !used.has(x.id) && byId.get(x.id).country === 'UA');
      if (!n) continue;
      used.add(p.id);
      used.add(n.id);
      pairs.push({ from: p.id, target: n.id });
    }
    let k = 0;
    for (const pr of pairs) {
      const ids = [];
      for (let i = 0; i < 3; i++) {
        const id = 'ua_perf_' + k++;
        h.debug({ kind: 'spawn', id, side: 'UA', template: 'MEK22', province: pr.from });
        ids.push(id);
      }
      const art = 'ua_perf_' + k++;
      h.debug({ kind: 'spawn', id: art, side: 'UA', template: 'ART', province: pr.from });
      ids.push(art);
      for (let i = 0; i < 3; i++) h.debug({ kind: 'spawn', id: 'ru_perf_' + k++, side: 'RU', template: 'BTGM', province: pr.target, dug: true });
      pr.ids = ids;
    }
    return pairs;
  })()`)) as { from: string; target: string; ids: string[] }[];
  await page.waitForTimeout(800);
  for (const pr of setup) await page.evaluate(`window.__frontlinje.order({ type: 'attack', unitIds: ${JSON.stringify(pr.ids)}, target: ${JSON.stringify(pr.target)}, attackType: 'mechanized' })`);
  // Centre on the battles at tactical zoom (battalion figures).
  await page.evaluate(`(() => {
    const r = window.__frontlinje.renderer;
    const pts = ${JSON.stringify(setup.map((p) => p.target))}.map((id) => r.units.centerOf(id));
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const y = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    r.centerOn(x, y);
    r.zoomAt(120 / r.viewWidthKm(), window.innerWidth / 2, window.innerHeight / 2);
    r.centerOn(x, y);
    window.__frontlinje.order({ type: 'setSpeed', speed: 2 });
    window.__frontlinje.order({ type: 'setPaused', paused: false });
  })()`);
  // Into the assault (about 14 game hours at 2 per second).
  await page.waitForTimeout(8000);
  const m = (await page.evaluate(`(async () => {
    const r = window.__frontlinje.renderer;
    const frames = [];
    let fx = 0;
    const start = performance.now();
    await new Promise((done) => {
      const tick = (t) => {
        frames.push(t);
        fx = Math.max(fx, r.fx.activeCount());
        if (t - start < 4000) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    return {
      fps: ((frames.length - 1) * 1000) / (frames[frames.length - 1] - frames[0]),
      figures: r.figures.count(),
      maxEffects: fx,
      battles: (window.__frontlinje.world()?.battles ?? []).length,
    };
  })()`)) as { fps: number; figures: number; maxEffects: number; battles: number };
  await page.screenshot({ path: path.join(OUT, 'battle-perf.png') });
  return { fps: Math.round(m.fps), figures: m.figures, maxEffects: m.maxEffects, battles: m.battles };
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
