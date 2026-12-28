import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import http from 'node:http';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChromeBinary } from '../../scripts/lib/runtime-bins.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const CHROME = findChromeBinary([rootDir]);

/**
 * v7.1 True CDP `Emulation.setDeviceMetricsOverride` 2x Retina App State Capturer (Zero Dependencies!).
 * Fixes macOS Chrome's `--window-size=390,844` 500px minimum-width right-clipping bug by speaking
 * Chrome DevTools Protocol directly over localhost and capturing three unclipped 2x Retina presets:
 *   1. `desktop-2x.png`  (1280x800 @ 2x = 2560x1600)
 *   2. `portrait-2x.png` (540x780  @ 2x = 1080x1560 — fills vertical 9:16 Reels with zero lateral voids!)
 *   3. `mobile-2x.png`   (390x780  @ 2x = 780x1560  — exact 390px iPhone CSS media-query layout, 0px clipping!)
 *
 * Usage:
 *   node scripts/capture-app-states.mjs <product-slug> <baseUrl> [/,/about]
 */

function getJson(url) {
  return new Promise((res, rej) => {
    http
      .get(url, (r) => {
        let data = '';
        r.on('data', (c) => (data += c));
        r.on('end', () => {
          try {
            res(JSON.parse(data));
          } catch (e) {
            rej(e);
          }
        });
      })
      .on('error', rej);
  });
}

function connectWs(wsUrl) {
  const u = new URL(wsUrl);
  return new Promise((resolveConn, rejectConn) => {
    const sock = net.createConnection({ host: u.hostname, port: Number(u.port) }, () => {
      const key = randomBytes(16).toString('base64');
      sock.write(
        `GET ${u.pathname}${u.search} HTTP/1.1\r\n` +
          `Host: ${u.host}\r\n` +
          `Upgrade: websocket\r\n` +
          `Connection: Upgrade\r\n` +
          `Sec-WebSocket-Key: ${key}\r\n` +
          `Sec-WebSocket-Version: 13\r\n\r\n`,
      );
    });

    let upgraded = false;
    let buf = Buffer.alloc(0);
    let nextId = 1;
    const pending = new Map();

    function sendJson(obj) {
      const payload = Buffer.from(JSON.stringify(obj), 'utf8');
      const mask = randomBytes(4);
      let header;
      if (payload.length < 126) {
        header = Buffer.alloc(2);
        header[0] = 0x81;
        header[1] = 0x80 | payload.length;
      } else if (payload.length < 65536) {
        header = Buffer.alloc(4);
        header[0] = 0x81;
        header[1] = 0x80 | 126;
        header.writeUInt16BE(payload.length, 2);
      } else {
        header = Buffer.alloc(10);
        header[0] = 0x81;
        header[1] = 0x80 | 127;
        header.writeBigUInt64BE(BigInt(payload.length), 2);
      }
      const masked = Buffer.alloc(payload.length);
      for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i % 4];
      sock.write(Buffer.concat([header, mask, masked]));
    }

    function drainFrames() {
      while (buf.length >= 2) {
        const opcode = buf[0] & 0x0f;
        let len = buf[1] & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (buf.length < 4) return;
          len = buf.readUInt16BE(2);
          offset = 4;
        } else if (len === 127) {
          if (buf.length < 10) return;
          len = Number(buf.readBigUInt64BE(2));
          offset = 10;
        }
        if (buf.length < offset + len) return;
        const body = buf.subarray(offset, offset + len);
        buf = buf.subarray(offset + len);
        if (opcode === 0x1) {
          const msg = JSON.parse(body.toString('utf8'));
          if (msg.id && pending.has(msg.id)) {
            const { res, rej } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) rej(new Error(msg.error.message));
            else res(msg.result);
          }
        }
      }
    }

    sock.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (!upgraded) {
        const idx = buf.indexOf('\r\n\r\n');
        if (idx !== -1) {
          upgraded = true;
          buf = buf.subarray(idx + 4);
          resolveConn({
            call(method, params = {}) {
              const id = nextId++;
              return new Promise((res, rej) => {
                pending.set(id, { res, rej });
                sendJson({ id, method, params });
              });
            },
            close() {
              sock.destroy();
            },
          });
          drainFrames();
        }
      } else {
        drainFrames();
      }
    });
    sock.on('error', rejectConn);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const [, , product, baseUrl, routesArg] = process.argv;
  if (!product || !baseUrl) {
    console.error('Usage: node scripts/capture-app-states.mjs <product> <https://domain.pages.dev|http://localhost:4173> [/,/about]');
    process.exit(1);
  }
  if (!CHROME || !existsSync(CHROME)) {
    throw new Error('Google Chrome/Chromium not found (checked CHROME_BIN, macOS/Linux system Chrome, Remotion & Playwright caches).');
  }

  const outDir = resolve(rootDir, 'public', 'captures', product);
  mkdirSync(outDir, { recursive: true });
  const routes = (routesArg ? routesArg.split(',') : ['/']).map((r) => r.trim()).filter(Boolean);

  const port = 19222 + Math.floor(Math.random() * 1000);
  const userDataDir = join(os.tmpdir(), `studio-cdp-${Date.now()}`);
  const chromeProc = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      `--user-data-dir=${userDataDir}`,
      `--remote-debugging-port=${port}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    let targets = null;
    for (let i = 0; i < 25; i++) {
      try {
        targets = await getJson(`http://127.0.0.1:${port}/json/list`);
        if (Array.isArray(targets) && targets.length > 0) break;
      } catch {
        // wait for Chrome CDP listener
      }
      await sleep(150);
    }
    const pageTarget = targets?.find((t) => t.type === 'page') || targets?.[0];
    if (!pageTarget?.webSocketDebuggerUrl) throw new Error('Failed to attach to headless Chrome CDP target');

    const cdp = await connectWs(pageTarget.webSocketDebuggerUrl);
    await cdp.call('Page.enable');

    const presets = [
      { suffix: 'desktop-2x', width: 1280, height: 800, touch: false },
      { suffix: 'portrait-2x', width: 540, height: 780, touch: false },
      { suffix: 'mobile-2x', width: 390, height: 780, touch: true },
    ];

    for (const route of routes) {
      const slug = route === '/' ? 'home' : route.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9-]+/gi, '-');
      const fullUrl = new URL(route, baseUrl).toString();

      for (const preset of presets) {
        // `mobile: false` prevents mobile visualViewport horizontal pan while keeping exact CSS viewport width!
        await cdp.call('Emulation.setDeviceMetricsOverride', {
          width: preset.width,
          height: preset.height,
          deviceScaleFactor: 2,
          mobile: false,
        });
        await cdp.call('Emulation.setTouchEmulationEnabled', { enabled: preset.touch });
        await cdp.call('Page.navigate', { url: fullUrl });
        await sleep(1100);
        const shot = await cdp.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        const outPath = resolve(outDir, `${slug}-${preset.suffix}.png`);
        writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        console.log(`Captured ${preset.width}x${preset.height}@2x -> ${outPath}`);
      }
    }
    cdp.close();
  } finally {
    chromeProc.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
