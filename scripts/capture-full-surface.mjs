#!/usr/bin/env node
/**
 * Full-Surface Hydrated Screenshot Matrix Capture (`studio-pipeline` v7.24).
 * Prevents cherry-picking dark-only landing screenshots by capturing Desktop + Mobile,
 * Dark + Light themes, and every configured sub-route over Chrome DevTools Protocol (CDP).
 *
 * Usage:
 *   node ~/repos/skills/scripts/capture-full-surface.mjs <baseUrl> <outDir> [--routes "/,/pdf-workbench/,..."] [--light-key "cleanfilekit:theme"]
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const baseUrl = (args[0] || '').replace(/\/+$/, '');
const outDir = resolve(process.cwd(), args[1] || '/tmp/full-surface-qa');
if (!baseUrl) {
  console.error('Usage: node capture-full-surface.mjs <baseUrl> <outDir> [--routes "/,/about/"] [--light-key "theme"]');
  process.exit(1);
}

const getFlag = (name, fallback = '') => {
  const idx = args.indexOf(name);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : fallback;
};

const routesRaw = getFlag('--routes', '/');
const routes = routesRaw.split(',').map((r) => r.trim()).filter(Boolean);
const lightStorageKey = getFlag('--light-key', '');
const port = Number(getFlag('--port', String(9230 + Math.floor(Math.random() * 50))));

mkdirSync(outDir, { recursive: true });
const userDataDir = mkdtempSync(join(tmpdir(), 'studio-surface-cdp-'));
const chromeBin = [
  process.env.CHROME_BIN,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p));

if (!chromeBin) {
  console.error('Chrome/Chromium binary not found.');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(
  chromeBin,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    `--user-data-dir=${userDataDir}`,
    `--remote-debugging-port=${port}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

function slugifyRoute(route) {
  if (route === '/' || !route) return 'home';
  return route.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

(async () => {
  try {
    let wsUrl = '';
    for (let i = 0; i < 40; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {
        // wait for CDP
      }
      await sleep(200);
    }
    if (!wsUrl) throw new Error('Chrome CDP failed to start');

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const { res, rej } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message));
        else res(m.result);
      }
    };
    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = ++msgId;
        pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');

    // Build full-surface capture matrix:
    // - Home: Desktop Dark, Desktop Light, Mobile Dark, Mobile Light
    // - Every extra route: Desktop Dark (+ Desktop Light for the 2nd route if present)
    const matrix = [];
    const primaryRoute = routes[0] || '/';
    matrix.push({ name: `desktop-dark-${slugifyRoute(primaryRoute)}.png`, route: primaryRoute, width: 1440, height: 900, theme: 'dark', waitMs: 3200 });
    matrix.push({ name: `desktop-light-${slugifyRoute(primaryRoute)}.png`, route: primaryRoute, width: 1440, height: 900, theme: 'light', waitMs: 2600 });
    matrix.push({ name: `mobile-dark-${slugifyRoute(primaryRoute)}.png`, route: primaryRoute, width: 390, height: 780, theme: 'dark', waitMs: 2600 });
    matrix.push({ name: `mobile-light-${slugifyRoute(primaryRoute)}.png`, route: primaryRoute, width: 390, height: 780, theme: 'light', waitMs: 2400 });

    for (let idx = 1; idx < routes.length; idx++) {
      const r = routes[idx];
      const slug = slugifyRoute(r);
      matrix.push({ name: `desktop-dark-${slug}.png`, route: r, width: 1440, height: 900, theme: 'dark', waitMs: 3000 });
      if (idx === 1) {
        matrix.push({ name: `desktop-light-${slug}.png`, route: r, width: 1440, height: 900, theme: 'light', waitMs: 2600 });
      }
    }

    const captured = [];
    for (const item of matrix) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: item.width,
        height: item.height,
        deviceScaleFactor: 2,
        mobile: item.width < 500,
      });
      const url = `${baseUrl}${item.route.startsWith('/') ? item.route : '/' + item.route}`;
      await send('Page.navigate', { url });
      await sleep(item.waitMs);

      // Force theme deterministically for Light/Dark matrix verification (clicking real React toggle if present)
      if (item.theme === 'light' || item.theme === 'dark') {
        const expr = `(() => {
          const want = ${JSON.stringify(item.theme)};
          const cur = document.documentElement.getAttribute('data-theme') || 'dark';
          if (cur !== want) {
            const btn = document.querySelector('button[title="Light mode"], button[title="Dark mode"], button[aria-label*="light" i], button[aria-label*="dark" i]');
            if (btn) btn.click();
          }
          document.documentElement.setAttribute('data-theme', want);
          document.documentElement.classList.toggle('dark', want === 'dark');
          ${lightStorageKey ? `try { localStorage.setItem(${JSON.stringify(lightStorageKey)}, want); } catch {}` : ''}
          return document.documentElement.getAttribute('data-theme');
        })()`;
        await send('Runtime.evaluate', { expression: expr });
        await sleep(350);
      }

      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(data, 'base64');
      const outPath = join(outDir, item.name);
      writeFileSync(outPath, buf);
      captured.push({ ...item, url, path: outPath, bytes: buf.length });
      console.log(`Captured [${item.theme} ${item.width}x${item.height}]: ${item.name} (${buf.length} bytes)`);
    }

    const manifestPath = join(outDir, 'surface-manifest.json');
    writeFileSync(
      manifestPath,
      JSON.stringify({ baseUrl, capturedAtUtc: new Date().toISOString(), count: captured.length, surfaces: captured }, null, 2) + '\n',
      'utf8',
    );
    console.log(`Wrote ${captured.length}-surface manifest -> ${manifestPath}`);
    ws.close();
  } finally {
    proc.kill('SIGKILL');
    await sleep(300);
    try {
      rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore chrome temp lock
    }
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
