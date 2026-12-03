// npm run screenshots
// Builds the app, opens it in Chromium and saves screenshots of the units on the map to
// reports/screenshots/: the start of Invasjonen, a zoomed view, a selection with the order
// panel, a group on the move with its route, and the Russian side.
//
//   npm run screenshots -- --no-build   (reuse dist/)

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
    await page.keyboard.press('Space');
    for (let i = 0; i < 4; i++) await page.keyboard.press('Equal');
    await page.waitForTimeout(4000);
    await page.keyboard.press('Space');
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

    if (errors.length) console.log('Errors in the page:\n' + errors.join('\n'));
    console.log(`Screenshots in ${path.relative(ROOT, OUT)}`);
    await browser.close();
  } finally {
    if (server.pid) process.kill(-server.pid);
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
