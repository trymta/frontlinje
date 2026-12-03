// npm run screenshots
// Builds the app, opens it in Chromium and saves screenshots to reports/screenshots/.
// Phase 2: the start of Invasjonen, a zoomed view, a selection with the order panel, a group
// on the move with its route, and the Russian side. Phase 3 (fase3-*): the Dnipro bridges in
// Kyiv and a blown bridge at Kremenchuk, attack orders, a battle with its panel, a battle
// plan, fortifications and the fog of war on the Donbas line in 2022.
//
//   npm run screenshots -- --no-build   (reuse dist/)
//   npm run screenshots -- --only=fase3 (one set)

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'reports/screenshots');
const PORT = 4175;

async function waitFor(url: string, ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`server at ${url} did not start`);
}

/** Map coordinates of a province centre on screen. Passed as strings: see perf-map.ts. */
async function screenOf(page: Page, provinceId: string): Promise<{ x: number; y: number }> {
  return page.evaluate(`(() => {
    const r = window.__frontlinje.renderer;
    const c = r.units.centerOf(${JSON.stringify(provinceId)});
    const [x0, y0, x1, y1] = r.visibleRect();
    const rect = r.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (c[0] - x0) / (x1 - x0) * rect.width, y: rect.top + (y1 - c[1]) / (y1 - y0) * rect.height };
  })()`);
}

async function zoomTo(page: Page, provinceId: string, widthKm: number) {
  await page.evaluate(`(() => {
    const r = window.__frontlinje.renderer;
    const c = r.units.centerOf(${JSON.stringify(provinceId)});
    r.centerOn(c[0], c[1]);
    r.zoomAt(${widthKm} / r.viewWidthKm(), window.innerWidth / 2, window.innerHeight / 2);
    r.centerOn(c[0], c[1]);
  })()`);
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
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`http://localhost:${PORT}/`);
    await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
    await page.waitForTimeout(800);
    const shot = (name: string) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
    const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
    if (only !== 'fase3') await phase2(page, shot);
    if (!only || only === 'fase3') await phase3(page, shot);

    if (errors.length) console.log('Errors in the page:\n' + errors.join('\n'));
    console.log(`Screenshots in ${path.relative(ROOT, OUT)}`);
    await browser.close();
  } finally {
    if (server.pid) process.kill(-server.pid);
  }
}

type Shot = (name: string) => Promise<unknown>;

async function phase2(page: Page, shot: Shot) {
  {
    await shot('units-overview');

    // Kyiv and the Belarus border, zoomed in.
    await zoomTo(page, 'UA3210001', 420);
    await page.waitForTimeout(400);
    await shot('units-kyiv-north');

    // Select a group by dragging a box around Kyiv and the oblast, then preview a route.
    const a = await screenOf(page, 'UA3208011'); // Hostomel
    const b = await screenOf(page, 'UA3202001'); // Bila Tserkva
    await page.mouse.move(a.x - 60, a.y - 60);
    await page.mouse.down();
    await page.mouse.move(b.x + 80, b.y + 40, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    await shot('units-selected');

    // Right-click on Poltava with the button held: the route preview, then the order.
    await zoomTo(page, 'UA5308037', 700);
    await page.waitForTimeout(300);
    const target = await screenOf(page, 'UA5308037');
    await page.mouse.move(target.x, target.y);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(target.x + 2, target.y + 2);
    await page.waitForTimeout(500);
    await shot('units-route-preview');
    await page.mouse.up({ button: 'right' });

    // Run the clock at top speed for a few seconds so the group is on its way.
    await faster(page);
    await page.click('.clock button.pause');
    await page.waitForTimeout(4000);
    await page.click('.clock button.pause');
    await page.waitForTimeout(400);
    await shot('units-moving');

    // Main roads and the Dnipro bridges around Kremenchuk and Cherkasy.
    await zoomTo(page, 'UA5302011', 260);
    await page.waitForTimeout(400);
    await shot('roads-dnipro');

    // Kharkiv and the border from the Russian side.
    await page.selectOption('.topbar select >> nth=1', 'RU');
    await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
    await zoomTo(page, 'UA6312027', 380);
    await page.waitForTimeout(600);
    await shot('units-kharkiv-ru');

    // The forces in Belarus north of Kyiv (Gomel oblast), selected.
    await zoomTo(page, 'UA7410003', 650);
    await page.waitForTimeout(400);
    await page.evaluate(`window.__frontlinje.select(window.__frontlinje.units().filter((u) => u.province === 'by_gomel').map((u) => u.id))`);
    await page.waitForTimeout(400);
    await shot('units-belarus-ru');
    await page.selectOption('.topbar select >> nth=1', 'UA');
    await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  }
}

/** Speed 5 with the + button (the key is + or numpad +, which Playwright types unreliably). */
async function faster(page: Page) {
  for (let i = 0; i < 4; i++) {
    await page.click('.clock button >> nth=1');
    await page.waitForTimeout(150);
  }
}

/** Run the clock at top speed for `ms` of real time (24 game hours a second), then pause. */
async function runClock(page: Page, ms: number) {
  // Set the speed while paused: a click can take seconds in software rendering.
  await faster(page);
  await page.click('.clock button.pause');
  await page.waitForTimeout(ms);
  await page.click('.clock button.pause');
  // Leave no button focused, or Enter and Space would press it again.
  await page.evaluate(`document.activeElement instanceof HTMLElement && document.activeElement.blur()`);
  await page.waitForTimeout(500);
}

/**
 * Select formations through the test hook. A state change from page.evaluate is not always
 * rendered before the next key press in headless Chromium, so wait until the panel shows it.
 */
async function select(page: Page, ids: string[]) {
  await page.evaluate(`window.__frontlinje.select(${JSON.stringify(ids)})`);
  await page.waitForSelector('.order-panel');
  await page.waitForTimeout(200);
}

async function phase3(page: Page, shot: Shot) {
  const hooks = 'window.__frontlinje';
  // Kyiv: the city is split at the Dnipro, and its six bridges are objects with a condition.
  await zoomTo(page, 'UA8000000', 70);
  await page.evaluate(`${hooks}.selectProvince('UA8000000')`);
  await page.waitForTimeout(500);
  await shot('fase3-kyiv-broer');

  // Kremenchuk: blow the Kriukiv bridge from the province panel.
  await page.keyboard.press('Escape');
  await zoomTo(page, 'UA5302011', 90);
  await page.evaluate(`${hooks}.selectProvince('UA5302011')`);
  await page.waitForTimeout(300);
  await page.click('.bridges li button');
  await page.waitForTimeout(600);
  await shot('fase3-bro-sprengt');
  await page.keyboard.press('Escape');

  // The line of contact in Donetsk oblast on 24 February 2022 (the later scenarios have no
  // formations yet).
  // A UA stack next to an RU-held province with visible enemy units, nearest Donetsk.
  const pick = (await page.evaluate(`(() => {
    const h = ${hooks};
    const map = h.map();
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    const donetsk = map.cities.find((c) => c.id === 'donetsk');
    const units = h.units();
    const at = (pid, side) => units.filter((u) => u.province === pid && u.side === side && !u.legTo);
    const cands = [];
    for (const p of map.provinces) {
      if (h.ownerOf(p.id) !== 'UA') continue;
      const own = at(p.id, 'UA');
      if (!own.length) continue;
      for (const n of p.neighbors) {
        if (n.river || h.ownerOf(n.id) !== 'RU') continue;
        // Prefer a stack of several formations against visible defenders.
        const penalty = (at(n.id, 'RU').length ? 0 : 4) + (own.length > 1 ? 0 : 1);
        const d = (p.center[0] - donetsk.x) ** 2 + (p.center[1] - donetsk.y) ** 2;
        cands.push({ from: p.id, target: n.id, units: own.map((u) => u.id), d: d * (1 + penalty) });
      }
    }
    cands.sort((a, b) => a.d - b.d);
    const c = cands[0];
    if (!c) throw new Error('no UA unit next to an RU-held province: ' + units.length + ' units');
    // Own front provinces around it for the plan: UA provinces bordering RU within two steps.
    const front = [];
    const seen = new Set([c.from]);
    let ring = [c.from];
    for (let k = 0; k < 2; k++) {
      const next = [];
      for (const id of ring) for (const n of byId.get(id).neighbors) {
        if (seen.has(n.id) || h.ownerOf(n.id) !== 'UA') continue;
        seen.add(n.id);
        next.push(n.id);
      }
      ring = next;
    }
    for (const id of seen) if (byId.get(id).neighbors.some((n) => h.ownerOf(n.id) === 'RU')) front.push(id);
    front.sort((a, b) => byId.get(b).center[1] - byId.get(a).center[1]);
    return { ...c, front };
  })()`)) as { from: string; target: string; units: string[]; front: string[] };

  // Attack: choose the formations, press A and pick the type.
  await zoomTo(page, pick.from, 110);
  await select(page, pick.units);
  await page.keyboard.press('KeyA');
  await page.click('.attack-types button >> nth=1');
  await page.waitForTimeout(300);
  await shot('fase3-angrep-ordre');
  const t = await screenOf(page, pick.target);
  await page.mouse.click(t.x, t.y);
  await page.waitForTimeout(300);

  // Everyone else on this stretch digs in.
  const others = (await page.evaluate(
    `${hooks}.units().filter((u) => u.side === 'UA' && ${JSON.stringify(pick.front)}.includes(u.province) && !${JSON.stringify(pick.units)}.includes(u.id)).map((u) => u.id)`,
  )) as string[];
  if (others.length) {
    await select(page, others);
    await page.keyboard.press('KeyT');
  }
  await page.keyboard.press('Escape');

  // Run about a day: the battle is on.
  await runClock(page, 1000);
  await zoomTo(page, pick.target, 120);
  await page.evaluate(`${hooks}.selectProvince(${JSON.stringify(pick.target)}); ${hooks}.openBattle(${JSON.stringify(pick.target)})`);
  await page.waitForTimeout(600);
  await shot('fase3-kamppanel');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  // Three more days: the trenches grow in the dug-in provinces.
  await runClock(page, 3000);
  // Fortifications in a dug-in province.
  const dug = (await page.evaluate(`(() => { const u = ${hooks}.units().find((x) => x.side === 'UA' && x.dug); return u ? u.province : null; })()`)) as string | null;
  if (dug) {
    await zoomTo(page, dug, 120);
    await page.evaluate(`${hooks}.selectProvince(${JSON.stringify(dug)})`);
    await page.waitForTimeout(500);
    await shot('fase3-festningsverk');
    await page.keyboard.press('Escape');
  }

  // A battle plan: front line along the own side, an arrow into the enemy.
  const planUnits = (await page.evaluate(
    `${hooks}.units().filter((u) => u.side === 'UA' && ${JSON.stringify(pick.front)}.includes(u.province)).slice(0, 8).map((u) => u.id)`,
  )) as string[];
  await zoomTo(page, pick.from, 160);
  await select(page, planUnits);
  await page.keyboard.press('KeyP');
  await page.evaluate(`${hooks}.setPlanDraft({ front: ${JSON.stringify(pick.front.slice(0, 6))}, arrow: [${JSON.stringify(pick.target)}] })`);
  await page.waitForTimeout(500);
  await shot('fase3-kampplan-tegning');
  await page.waitForTimeout(300);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);
  await shot('fase3-kampplan');
  await page.keyboard.press('Escape');

  // The fog of war from the Russian side: detected units are shown as "?".
  await page.selectOption('.topbar select >> nth=1', 'RU');
  await page.waitForFunction(`(${hooks}?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await zoomTo(page, pick.target, 220);
  await page.waitForTimeout(600);
  await shot('fase3-take-av-krig');
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
