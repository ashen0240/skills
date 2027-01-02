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
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { findChromeBinary } from './lib/runtime-bins.mjs';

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
const chromeBin = findChromeBinary();

if (!chromeBin) {
  console.error('Chrome/Chromium binary not found (checked CHROME_BIN, macOS/Linux system paths, and Remotion headless shell).');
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

      let aboveFoldClarity = null;
      if (item.route === '/') {
        const probeExpr = `(() => {
          const vh = window.innerHeight || ${item.height};
          const vw = window.innerWidth || ${item.width};
          const isVis = (el) => {
            if (!el) return false;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) return false;
            const r = el.getBoundingClientRect();
            return r.width > 12 && r.height > 8 && r.top >= -4 && r.bottom <= vh && r.right > 0 && r.left < vw;
          };
          const h1s = [...document.querySelectorAll('h1')].filter(isVis);
          const h1Text = h1s.map((el) => (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim()).filter(Boolean).join(' | ');
          const isBareFilename = /\\.(jpe?g|png|webp|avif|gif|heic|pdf|mp4|mov|docx|xlsx|pptx|mp3|wav|zip|csv|json|txt)$/i.test(h1Text) || /^sample[-_]/i.test(h1Text);
          const candidates = [...document.querySelectorAll('[data-value-prop], header p, header span, main h1, main h1 + p, main p')].filter((el) => {
            if (!isVis(el)) return false;
            if (el.closest('nav, button, [role="tablist"], [role="alert"], [aria-live]')) return false;
            const r = el.getBoundingClientRect();
            return r.top < 320;
          });
          const seen = new Set();
          const snippets = [];
          let isTruncated = false;
          for (const el of [...h1s, ...candidates]) {
            const cs = getComputedStyle(el);
            if (cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis') {
              if (el.scrollWidth > el.clientWidth + 2) isTruncated = true;
            }
          }
          for (const el of candidates) {
            const txt = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
            if (txt.length >= 18 && !seen.has(txt)) {
              seen.add(txt);
              snippets.push(txt);
            }
          }
          const combined = [h1Text, ...snippets.filter((s) => s !== h1Text)].filter(Boolean).join(' — ');
          const wordCount = combined.split(/\\s+/).filter((w) => /[a-zA-Z0-9\\u3040-\\u9fff]/.test(w)).length;
          const pass = Boolean(h1Text) && !isBareFilename && !isTruncated && combined.length >= 28 && wordCount >= 5;
          return { pass, h1Text, isBareFilename, isTruncated, combined: combined.slice(0, 220), wordCount };
        })()`;
        const probeRes = await send('Runtime.evaluate', { expression: probeExpr, returnByValue: true });
        aboveFoldClarity = probeRes?.result?.value ?? null;
        if (aboveFoldClarity) {
          console.log(
            `Clarity [${item.theme} ${item.width}x${item.height}]: ${aboveFoldClarity.pass ? 'PASS' : 'FAIL'} — h1="${aboveFoldClarity.h1Text}" (${aboveFoldClarity.wordCount} words)`,
          );
        }
      }

      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(data, 'base64');
      const outPath = join(outDir, item.name);
      writeFileSync(outPath, buf);
      captured.push({ ...item, url, path: outPath, bytes: buf.length, ...(aboveFoldClarity ? { aboveFoldClarity } : {}) });
      console.log(`Captured [${item.theme} ${item.width}x${item.height}]: ${item.name} (${buf.length} bytes)`);
    }

    // v7.26 Runtime SPA Tab-Switch SEO Sync Assertion:
    // If homepage has role="tab" buttons that change window.location.pathname via SPA pushState,
    // verify that title, canonical, and #seo-editorial all update to match the clicked tab.
    let spaTabSync = null;
    if (primaryRoute === '/') {
      await send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 2,
        mobile: false,
      });
      await send('Page.navigate', { url: `${baseUrl}/` });
      await sleep(1800);
      const beforeRes = await send('Runtime.evaluate', {
        expression: `(() => {
          const tabs = [...document.querySelectorAll('button[role="tab"]')].filter((b) => b.getAttribute('aria-selected') !== 'true');
          const ed = document.querySelector('#seo-editorial');
          const canon = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
          const before = {
            path: window.location.pathname,
            title: document.title,
            canon,
            edHead: (ed?.querySelector('h1,h2')?.textContent || ed?.textContent || '').trim().slice(0, 120),
            tabCount: tabs.length,
          };
          if (tabs[0]) tabs[0].click();
          return before;
        })()`,
        returnByValue: true,
      });
      const before = beforeRes?.result?.value;
      if (before && before.tabCount > 0) {
        await sleep(1100);
        const afterRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const ed = document.querySelector('#seo-editorial');
            const canon = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
            return {
              path: window.location.pathname,
              title: document.title,
              canon,
              edHead: (ed?.querySelector('h1,h2')?.textContent || ed?.textContent || '').trim().slice(0, 120),
            };
          })()`,
          returnByValue: true,
        });
        const after = afterRes?.result?.value;
        if (after && after.path !== before.path) {
          const titleChanged = after.title !== before.title;
          const canonMatches = after.canon.endsWith(after.path);
          const editorialChanged = Boolean(after.edHead) && after.edHead !== before.edHead;
          spaTabSync = {
            tested: true,
            fromPath: before.path,
            toPath: after.path,
            titleChanged,
            canonMatches,
            editorialChanged,
            pass: titleChanged && canonMatches && editorialChanged,
          };
          console.log(
            `SPA Tab SEO Sync [${before.path} -> ${after.path}]: ${spaTabSync.pass ? 'PASS' : 'FAIL'} (title=${titleChanged}, canonical=${canonMatches}, editorial=${editorialChanged})`,
          );
        }
      }
    }

    const clarityFailures = captured.filter((c) => c.aboveFoldClarity && !c.aboveFoldClarity.pass);
    const manifestPath = join(outDir, 'surface-manifest.json');
    writeFileSync(
      manifestPath,
      JSON.stringify(
        {
          baseUrl,
          capturedAtUtc: new Date().toISOString(),
          count: captured.length,
          aboveFoldClarityPass: clarityFailures.length === 0,
          ...(spaTabSync ? { spaTabSync } : {}),
          surfaces: captured,
        },
        null,
        2,
      ) + '\n',
      'utf8',
    );
    console.log(`Wrote ${captured.length}-surface manifest -> ${manifestPath}`);
    ws.close();
    if (clarityFailures.length > 0 && !args.includes('--allow-clarity-fail')) {
      console.error(
        `FAIL [ABOVE_FOLD_VALUE_PROP]: ${clarityFailures.length} root surface(s) lack a visible plain-English above-the-fold headline/value-prop (or use a bare filename as H1):`,
      );
      for (const f of clarityFailures) {
        console.error(`  - ${f.name}: ${JSON.stringify(f.aboveFoldClarity)}`);
      }
      process.exitCode = 1;
    }
    if (spaTabSync && !spaTabSync.pass && !args.includes('--allow-spa-sync-fail')) {
      console.error(
        `FAIL [SPA_TAB_SEO_SYNC]: Clicking tab (${spaTabSync.fromPath} -> ${spaTabSync.toPath}) did not update title/canonical/#seo-editorial cleanly: ${JSON.stringify(spaTabSync)}`,
      );
      process.exitCode = 1;
    }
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
