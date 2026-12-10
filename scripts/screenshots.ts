// npm run screenshots
// Builds the app, opens it in Chromium and saves screenshots to reports/screenshots/.
// Phase 2: the start of Invasjonen, a zoomed view, a selection with the order panel, a group
// on the move with its route, and the Russian side. Phase 3 (fase3-*): the Dnipro bridges in
// Kyiv and a blown bridge at Kremenchuk, attack orders, a battle with its panel, a battle
// plan, fortifications and the fog of war on the Donbas line in 2022. Phase 3b (fase3b-*): a
// prepared breakthrough against three defence lines at close zoom through all five phases,
// battalions and companies on their anchors, a battalion dragged to a strongpoint, a column on
// the march, wear and wrecks after the battle. Phase 3c (fase3c-*): the five zoom levels from
// the paper staff map to close zoom, battle meters per battle and per front section, a battle
// that turns, colour-blind mode and the hover frame on a plate. Phase 3c session 2 (fase3c-9 and
// on): levels 4 and 5 at Robotyne with the real relief and buildings, a battle with soldiers and
// vehicles, rotation, photo mode, simplified casualties, winter and the view menu.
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
    return r.worldToScreen(c[0], c[1]);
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
    if (!only) await phase2(page, shot);
    if (!only || only === 'fase3') await phase3(page, shot);
    if (!only || only === 'fase3b') await phase3b(page, shot, errors);
    if (!only || only === 'fase3c') await phase3c(page, shot, errors);
    if (!only || only === 'fase3c' || only === 'fase3c2') await phase3c2(page, shot, errors);
    if (!only || only === 'fase3c' || only === 'fase3c2' || only === 'fase3c2b') await phase3c2b(page, shot);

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

/** Wait until a condition on the page holds (polled), or give up after `ms`. */
async function until(page: Page, expr: string, ms: number): Promise<boolean> {
  try {
    await page.waitForFunction(expr, undefined, { timeout: ms, polling: 250 });
    return true;
  } catch {
    return false;
  }
}

async function phase3b(page: Page, shot: Shot, errors: string[]) {
  const hooks = 'window.__frontlinje';
  // Start again with the test hook on, so the situation can be set up directly.
  await page.goto(`http://localhost:${PORT}/?debug`);
  await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await page.waitForTimeout(800);
  // A Ukrainian province on the Donbas line with a Russian-held plains neighbour over land.
  const pick = (await page.evaluate(`(() => {
    const h = ${hooks};
    const map = h.map();
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    const kram = map.cities.find((c) => c.id === 'kramatorsk') ?? map.cities.find((c) => c.id === 'donetsk');
    const cands = [];
    for (const p of map.provinces) {
      if (h.ownerOf(p.id) !== 'UA' || p.terrain === 'urban') continue;
      for (const n of p.neighbors) {
        const q = byId.get(n.id);
        if (n.river || h.ownerOf(n.id) !== 'RU' || q.terrain === 'urban' || q.country !== 'UA') continue;
        const d = (p.center[0] - kram.x) ** 2 + (p.center[1] - kram.y) ** 2;
        cands.push({ from: p.id, target: n.id, d });
      }
    }
    cands.sort((a, b) => a.d - b.d);
    return cands[0];
  })()`)) as { from: string; target: string };
  const dbg = (a: object) => page.evaluate(`${hooks}.debug(${JSON.stringify(a)})`);
  await dbg({ kind: 'fortify', province: pick.target, trenches: 50_000, mines: 30_000, obstacles: 20_000 });
  for (let i = 1; i <= 3; i++) await dbg({ kind: 'spawn', id: `ru_dbg_d${i}`, side: 'RU', template: 'BTGM', province: pick.target, dug: true });
  const att = ['ua_dbg_a1', 'ua_dbg_a2', 'ua_dbg_a3', 'ua_dbg_a4'];
  for (let i = 0; i < 3; i++) await dbg({ kind: 'spawn', id: att[i], side: 'UA', template: 'MEK22', province: pick.from });
  await dbg({ kind: 'spawn', id: att[3], side: 'UA', template: 'ART', province: pick.from });
  await dbg({ kind: 'spawn', id: 'ua_dbg_s1', side: 'UA', template: 'ART', province: pick.from });
  await page.waitForTimeout(600);

  // Battalions on their anchors (tactical zoom), then companies (close zoom).
  await zoomTo(page, pick.from, 110);
  await page.waitForTimeout(900);
  await shot('fase3b-bataljoner');
  await zoomTo(page, pick.from, 32);
  await page.waitForTimeout(900);
  await shot('fase3b-kompanier');

  // A battalion of the defenders' neighbour dragged to another anchor: the anchors show.
  const fig = (await page.evaluate(`(() => {
    const r = ${hooks}.renderer;
    const f = r.figures;
    const u = ${hooks}.units().find((x) => x.id === 'ua_dbg_s1');
    if (!u) return null;
    const p = f.battalionPositions(u)[0];
    return r.worldToScreen(p[0], p[1]);
  })()`)) as { x: number; y: number } | null;
  if (fig) {
    await page.mouse.move(fig.x, fig.y);
    await page.mouse.down();
    await page.mouse.move(fig.x + 60, fig.y - 40, { steps: 6 });
    await page.waitForTimeout(500);
    await shot('fase3b-dra-bataljon');
    await page.mouse.up();
  }

  // The prepared breakthrough: seven days of planning, fast, then slow for the battle itself.
  await page.evaluate(`${hooks}.order({ type: 'attack', unitIds: ${JSON.stringify(att)}, target: ${JSON.stringify(pick.target)}, attackType: 'prepared' })`);
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 4 }); ${hooks}.order({ type: 'setPaused', paused: false })`);
  const phase = (p: string) => `(${hooks}.world()?.battles ?? []).some((b) => b.province === ${JSON.stringify(pick.target)} && b.phase === '${p}')`;
  // Slow down a few hours before the planning ends (the page lags in software rendering).
  await until(page, `(${hooks}.units() ?? []).some((u) => u.id === 'ua_dbg_a1' && u.prepareIn > 0 && u.prepareIn <= 20)`, 120_000);
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 2 })`);
  await zoomTo(page, pick.target, 34);
  await page.evaluate(`${hooks}.openBattle(${JSON.stringify(pick.target)})`);
  await until(page, phase('buildup'), 60_000);
  await page.waitForTimeout(2500);
  await shot('fase3b-1-oppmarsj');
  await until(page, phase('preparation'), 60_000);
  await page.waitForTimeout(3000);
  await shot('fase3b-2-forberedende-ild');
  await until(page, phase('approach'), 60_000);
  await page.waitForTimeout(1500);
  await shot('fase3b-3-framrykking');
  await until(page, phase('assault'), 30_000);
  await page.waitForTimeout(3500);
  await shot('fase3b-4-kamp');
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 3 })`);
  const lines = `(${hooks}.world()?.battles ?? []).some((b) => b.province === ${JSON.stringify(pick.target)} && b.linesTaken >= 1)`;
  await until(page, lines, 90_000);
  await page.waitForTimeout(1500);
  await shot('fase3b-5-linje-tatt');
  const ended = `(${hooks}.world()?.endedBattles ?? []).some((b) => b.province === ${JSON.stringify(pick.target)})`;
  await until(page, ended, 120_000);
  await page.waitForTimeout(1200);
  await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
  await page.waitForTimeout(800);
  await shot('fase3b-6-avgjorelse');
  await page.keyboard.press('Escape');
  // Wear and wrecks after the battle, a little further out.
  await zoomTo(page, pick.target, 60);
  await page.waitForTimeout(800);
  await shot('fase3b-slitasje');
  // The same ground after weeks of fighting (wear set by the debug hook): craters, worn fields, ruins.
  await dbg({ kind: 'wear', province: pick.target, wear: 8500 });
  await page.waitForTimeout(1200);
  await zoomTo(page, pick.target, 30);
  await page.waitForTimeout(800);
  await shot('fase3b-slitasje-uker');

  // A column on the march into the drone zone: a brigade from the rear to the front.
  const rear = (await page.evaluate(`(() => {
    const h = ${hooks};
    const map = h.map();
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    const from = byId.get(${JSON.stringify(pick.from)});
    // Two steps back from the front, own territory.
    for (const n of from.neighbors) {
      const q = byId.get(n.id);
      if (h.ownerOf(q.id) !== 'UA') continue;
      for (const m of q.neighbors) if (h.ownerOf(m.id) === 'UA' && m.id !== from.id && !from.neighbors.some((x) => x.id === m.id)) return m.id;
    }
    return null;
  })()`)) as string | null;
  if (rear) {
    await dbg({ kind: 'spawn', id: 'ua_dbg_c1', side: 'UA', template: 'MEK22', province: rear });
    await page.waitForTimeout(400);
    await page.evaluate(`${hooks}.order({ type: 'move', unitIds: ['ua_dbg_c1'], target: ${JSON.stringify(pick.from)} })`);
    await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 1 }); ${hooks}.order({ type: 'setPaused', paused: false })`);
    await until(page, `(${hooks}.units() ?? []).some((u) => u.id === 'ua_dbg_c1' && u.legTo && u.legProgress > 350)`, 60_000);
    await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
    const pos = (await page.evaluate(`(() => { const u = ${hooks}.units().find((x) => x.id === 'ua_dbg_c1'); return u ? ${hooks}.renderer.figures.battalionPositions(u)[0] : null; })()`)) as [number, number] | null;
    if (pos) {
      await page.evaluate(`(() => { const r = ${hooks}.renderer; r.centerOn(${pos[0]}, ${pos[1]}); r.zoomAt(40 / r.viewWidthKm(), window.innerWidth / 2, window.innerHeight / 2); r.centerOn(${pos[0]}, ${pos[1]}); })()`);
      await page.waitForTimeout(900);
      await shot('fase3b-kolonne');
    }
  }
  console.log(`fase3b: ${pick.from} → ${pick.target}; page errors so far: ${errors.length}`);
}

async function zoomKm(page: Page, x: number, y: number, km: number) {
  await page.evaluate(`(() => { const r = window.__frontlinje.renderer; r.centerOn(${x}, ${y}); r.zoomAt(${km} / r.viewWidthKm(), window.innerWidth / 2, window.innerHeight / 2); r.centerOn(${x}, ${y}); })()`);
}

async function phase3c(page: Page, shot: Shot, errors: string[]) {
  const hooks = 'window.__frontlinje';
  await page.goto(`http://localhost:${PORT}/?debug`);
  await page.waitForFunction(`(window.__frontlinje?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await page.waitForTimeout(1200);
  // Level 1: the whole war on paper, one marker per operational group.
  await shot('fase3c-1-oversikt');

  // Two battles on the Donbas line: one the player wins, one that will turn.
  const picks = (await page.evaluate(`(() => {
    const h = ${hooks};
    const map = h.map();
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    const ref = map.cities.find((c) => c.id === 'kramatorsk') ?? map.cities.find((c) => c.id === 'donetsk');
    const cands = [];
    for (const p of map.provinces) {
      if (h.ownerOf(p.id) !== 'UA' || p.terrain === 'urban') continue;
      for (const n of p.neighbors) {
        const q = byId.get(n.id);
        if (n.river || h.ownerOf(n.id) !== 'RU' || q.terrain === 'urban' || q.country !== 'UA') continue;
        cands.push({ from: p.id, target: n.id, d: (p.center[0] - ref.x) ** 2 + (p.center[1] - ref.y) ** 2 });
      }
    }
    cands.sort((a, b) => a.d - b.d);
    const out = [cands[0]];
    for (const c of cands) if (out.length < 2 && c.from !== out[0].from && c.target !== out[0].target && !byId.get(out[0].from).neighbors.some((n) => n.id === c.from)) out.push(c);
    return out;
  })()`)) as { from: string; target: string }[];
  const dbg = (a: object) => page.evaluate(`${hooks}.debug(${JSON.stringify(a)})`);
  const [win, turn] = picks as [{ from: string; target: string }, { from: string; target: string }];
  await dbg({ kind: 'fortify', province: win.target, trenches: 30_000, mines: 0, obstacles: 0 });
  await dbg({ kind: 'spawn', id: 'ru_c3_d1', side: 'RU', template: 'BTGM', province: win.target, dug: true });
  for (let i = 1; i <= 4; i++) await dbg({ kind: 'spawn', id: `ua_c3_a${i}`, side: 'UA', template: 'MEK22', province: win.from });
  await dbg({ kind: 'fortify', province: turn.target, trenches: 30_000, mines: 0, obstacles: 0 });
  await dbg({ kind: 'spawn', id: 'ru_c3_t1', side: 'RU', template: 'BTGM', province: turn.target, dug: true });
  for (let i = 1; i <= 3; i++) await dbg({ kind: 'spawn', id: `ua_c3_b${i}`, side: 'UA', template: 'MEK22', province: turn.from });
  await page.waitForTimeout(600);
  await page.evaluate(`${hooks}.order({ type: 'attack', unitIds: ['ua_c3_a1', 'ua_c3_a2', 'ua_c3_a3', 'ua_c3_a4'], target: ${JSON.stringify(win.target)}, attackType: 'mechanized' })`);
  await page.evaluate(`${hooks}.order({ type: 'attack', unitIds: ['ua_c3_b1', 'ua_c3_b2', 'ua_c3_b3'], target: ${JSON.stringify(turn.target)}, attackType: 'mechanized' })`);
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 3 }); ${hooks}.order({ type: 'setPaused', paused: false })`);
  const inAssault = (t: string, h: number) => `(${hooks}.world()?.battles ?? []).some((b) => b.province === ${JSON.stringify(t)} && b.phase === 'assault' && b.history.length >= ${h})`;
  await until(page, inAssault(turn.target, 8), 120_000);
  await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
  await page.waitForTimeout(800);
  const c = (await page.evaluate(`${hooks}.renderer.units.centerOf(${JSON.stringify(turn.target)})`)) as [number, number];

  // Level 1 with fighting: one meter per front section.
  await zoomKm(page, c[0], c[1], 1900);
  await page.waitForTimeout(900);
  await shot('fase3c-1b-oversikt-frontseksjon');
  // Level 2: a front section on half-faded paper, formation plates and a meter per battle.
  await zoomKm(page, c[0], c[1], 300);
  await page.waitForTimeout(900);
  await shot('fase3c-2-operativ');
  // Between 2 and 3: the paper gives way to terrain and the camera starts to tilt.
  await zoomKm(page, c[0], c[1], 120);
  await page.waitForTimeout(900);
  await shot('fase3c-2b-overgang');
  // Level 3: tilted terrain with fields and forest belts, battalions on their anchors.
  await zoomKm(page, c[0], c[1], 50);
  await page.waitForTimeout(1200);
  await shot('fase3c-3-taktisk');
  // Hover frame on a plate.
  const plate = (await page.evaluate(`(() => {
    for (const el of document.querySelectorAll('.unit-plate:not(.enemy)')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.left > 20 && r.right < window.innerWidth - 320 && r.top > 80 && r.bottom < window.innerHeight - 80) return { x: r.left + r.width * 0.6, y: r.top + r.height / 2 };
    }
    return null;
  })()`)) as { x: number; y: number } | null;
  if (plate) {
    await page.mouse.move(plate.x, plate.y);
    await page.waitForTimeout(500);
    await shot('fase3c-3b-hover');
    await page.mouse.move(5, 300);
  }
  // Towards level 4: plates fade, companies fill in, the meter shrinks to a marker. Centred on
  // the defenders' battalions at the front.
  const bp = ((await page.evaluate(`(() => { const u = ${hooks}.units().find((x) => x.id === 'ru_c3_t1'); return u ? ${hooks}.renderer.figures.battalionPositions(u)[0] : null; })()`)) as [number, number] | null) ?? c;
  await zoomKm(page, bp[0], bp[1], 12);
  await page.waitForTimeout(1200);
  await shot('fase3c-4-naert');

  // The battle turns: Russian reinforcements arrive dug in, and the meter goes from green to red.
  await zoomKm(page, c[0], c[1], 160);
  await page.waitForTimeout(600);
  await shot('fase3c-5-for-snuoperasjonen');
  // Colour-blind mode: blue instead of green (and orange with a dashed ring when losing).
  await page.check('.field.colorblind input');
  await page.waitForTimeout(500);
  await shot('fase3c-5b-fargeblind');
  await page.uncheck('.field.colorblind input');
  for (let i = 2; i <= 6; i++) await dbg({ kind: 'spawn', id: `ru_c3_t${i}`, side: 'RU', template: 'BTGM', province: turn.target, dug: true });
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 1 }); ${hooks}.order({ type: 'setPaused', paused: false })`);
  await until(page, `!!document.querySelector('.battle-meter.turned')`, 60_000);
  await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
  await page.waitForTimeout(150);
  await shot('fase3c-6-slaget-snur');
  // Let it run until the meter is clearly red.
  await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: false })`);
  await until(page, `[...document.querySelectorAll('.battle-meter.battle .num')].some((e) => parseInt(e.textContent.replace('~', '')) < 40)`, 30_000);
  await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
  await page.waitForTimeout(1600);
  await shot('fase3c-7-etter-snuoperasjonen');
  await page.check('.field.colorblind input');
  await page.waitForTimeout(500);
  await shot('fase3c-8-fargeblind-etter');
  await page.uncheck('.field.colorblind input');
  console.log(`fase3c: ${win.from} → ${win.target}, ${turn.from} → ${turn.target}; page errors so far: ${errors.length}`);
}

function closeHelpers(page: Page) {
  const hooks = 'window.__frontlinje';
  // The close view shows the game's date; the scenario starts at 04:00 in February. For the
  // pictures it is held at a summer morning (the Robotyne battles were in June 2023), and at a
  // winter day for the winter picture. Only the view's clock changes, not the game.
  const holdDate = (iso: string) =>
    page.evaluate(`(() => { const r = ${hooks}.renderer; const c = r.closeView; if (!c) return false; if (!c.__orig) { c.__orig = { clock: c.setClock.bind(c), battles: c.setBattles.bind(c) }; c.setClock = (t, _i, ms) => c.__orig.clock(t, c.__date, ms); c.setBattles = (b) => c.__orig.battles(b, false); } c.__date = ${JSON.stringify(iso)}; c.__orig.clock(r.gameTick, c.__date, 1000); c.setBattles(r.lastBattles ?? []); return true; })()`);
  const settle = async (ms: number) => {
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(500);
      const st = (await page.evaluate(`${hooks}.renderer.closeView?.stats() ?? null`)) as { settled: boolean } | null;
      if (st?.settled && i * 500 >= ms) break;
    }
    await page.waitForTimeout(1500);
  };
  return { holdDate, settle };
}

async function phase3c2b(page: Page, shot: Shot) {
  const hooks = 'window.__frontlinje';
  await page.goto(`http://localhost:${PORT}/?debug`);
  await page.waitForFunction(`(${hooks}?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await page.waitForTimeout(800);
  const { holdDate, settle } = closeHelpers(page);
  // Winter: Robotyne under snow.
  await zoomKm(page, 3261.8, -1080.9, 1.2);
  await page.waitForFunction(`!!${hooks}.renderer.closeView`, undefined, { timeout: 30_000 });
  await holdDate('2023-01-20T10:30:00Z');
  await settle(5000);
  await shot('fase3c-16-vinter');
  // The View menu: graphics level, sound, blood, casualties and the keys.
  await page.click('.view-button');
  await page.waitForTimeout(500);
  await shot('fase3c-17-visningsmeny');
}

async function phase3c2(page: Page, shot: Shot, errors: string[]) {
  const hooks = 'window.__frontlinje';
  await page.goto(`http://localhost:${PORT}/?debug`);
  await page.waitForFunction(`(${hooks}?.units?.() ?? []).length > 0`, undefined, { timeout: 30_000 });
  await page.waitForTimeout(800);
  const dbg = (a: object) => page.evaluate(`${hooks}.debug(${JSON.stringify(a)})`);
  const { holdDate, settle } = closeHelpers(page);
  const SUMMER = '2023-06-08T06:30:00Z';
  const robotyne: [number, number] = [3261.8, -1080.9];

  // Level 4 and 5 over Robotyne: relief from the Copernicus DEM, OSM buildings, roads and fields.
  await zoomKm(page, robotyne[0], robotyne[1], 8);
  await page.waitForFunction(`!!${hooks}.renderer.closeView`, undefined, { timeout: 30_000 });
  await holdDate(SUMMER);
  await settle(6000);
  await shot('fase3c-9-niva4-robotyne');
  await zoomKm(page, robotyne[0], robotyne[1], 1.2);
  await settle(5000);
  await shot('fase3c-10-niva5-robotyne');

  // A Ukrainian mechanised attack from the north on Russian trenches south of the village.
  const T = 'UA2310027';
  const F = 'UA2310017';
  await dbg({ kind: 'owner', province: T, side: 'RU' });
  await dbg({ kind: 'fortify', province: T, trenches: 60_000, mines: 30_000, obstacles: 20_000 });
  await dbg({ kind: 'wear', province: T, wear: 4000 });
  for (let i = 1; i <= 4; i++) await dbg({ kind: 'spawn', id: `ru_r${i}`, side: 'RU', template: 'BTGM', province: T, dug: true });
  for (let i = 1; i <= 4; i++) await dbg({ kind: 'spawn', id: `ua_r${i}`, side: 'UA', template: 'MEK22', province: F });
  await page.waitForTimeout(600);
  await page.evaluate(`${hooks}.order({ type: 'attack', unitIds: ['ua_r1', 'ua_r2', 'ua_r3', 'ua_r4'], target: '${T}', attackType: 'mechanized' })`);
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 3 }); ${hooks}.order({ type: 'setPaused', paused: false })`);
  await until(page, `(${hooks}.world()?.battles ?? []).some((b) => b.province === '${T}' && b.phase === 'assault' && b.history.length >= 2)`, 150_000);
  await page.evaluate(`${hooks}.order({ type: 'setSpeed', speed: 1 })`);
  const bp = ((await page.evaluate(`(() => { const u = ${hooks}.units().find((x) => x.id === 'ru_r1'); return u ? ${hooks}.renderer.figures.battalionPositions(u)[0] : null; })()`)) as [number, number] | null) ?? robotyne;
  const run = async (ms: number) => {
    await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: false })`);
    await page.waitForTimeout(ms);
    await page.evaluate(`${hooks}.order({ type: 'setPaused', paused: true })`);
  };
  await zoomKm(page, bp[0], bp[1], 0.8);
  await holdDate(SUMMER);
  await settle(3000);
  await run(4000);
  await shot('fase3c-11-slag-niva5');
  await zoomKm(page, bp[0], bp[1], 0.35);
  await settle(2000);
  await run(5000);
  await shot('fase3c-12-slag-naert');

  // Rotated 45 degrees with Q: the compass shows where north is. N turns back.
  for (let i = 0; i < 3; i++) await page.keyboard.press('q');
  await page.waitForTimeout(1500);
  await shot('fase3c-13-rotert-kompass');
  await page.keyboard.press('n');

  // Simplified casualties and no blood (the View menu): the fallen are not shown as figures.
  await page.evaluate(`${hooks}.renderer.setCloseSettings({ blood: false, casualties: 'simplified' })`);
  await run(3000);
  await shot('fase3c-14-forenklet');
  await page.evaluate(`${hooks}.renderer.setCloseSettings({ blood: true, casualties: 'full' })`);

  // Photo mode: the game pauses and the interface goes away.
  await page.keyboard.press('f');
  await page.waitForTimeout(1200);
  await shot('fase3c-15-fotomodus');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  console.log(`fase3c2: battle at ${bp.join(', ')}; page errors so far: ${errors.length}`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
