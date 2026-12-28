import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const SKILLS_REPO_ROOT = resolve(__dirname, '..', '..');

function isExecutableFile(p) {
  try {
    return existsSync(p) && statSync(p).isFile();
  } catch {
    return false;
  }
}

function whichBin(name) {
  const res = spawnSync('which', [name], { encoding: 'utf8' });
  if (res.status === 0) {
    const found = (res.stdout || '').trim().split('\n')[0];
    if (found && isExecutableFile(found)) return found;
  }
  return null;
}

/**
 * Cross-platform Chrome / Chromium / Headless Shell discovery (macOS + Linux cloud agents).
 */
export function findChromeBinary(extraRoots = []) {
  const envBin = process.env.CHROME_BIN || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envBin && isExecutableFile(envBin)) return envBin;

  const fixedCandidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
  ];
  for (const c of fixedCandidates) {
    if (isExecutableFile(c)) return c;
  }

  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    const found = whichBin(name);
    if (found) return found;
  }

  // Remotion downloaded chrome-headless-shell
  const roots = [
    ...extraRoots,
    join(SKILLS_REPO_ROOT, 'reels-factory'),
    join(os.homedir(), 'repos', 'reels-factory'),
  ];
  for (const root of roots) {
    const remotionDir = join(root, 'node_modules', '.remotion', 'chrome-headless-shell');
    if (existsSync(remotionDir)) {
      try {
        for (const entry of readdirSync(remotionDir)) {
          const base = join(remotionDir, entry);
          for (const rel of [
            'chrome-headless-shell',
            'chrome-headless-shell-linux64/chrome-headless-shell',
            'chrome-headless-shell-mac-arm64/chrome-headless-shell',
            'chrome-headless-shell-mac-x64/chrome-headless-shell',
          ]) {
            const cand = join(base, rel);
            if (isExecutableFile(cand)) return cand;
          }
        }
      } catch {
        // ignore
      }
    }
  }

  // Playwright cached Chromium
  for (const pwRoot of [
    join(os.homedir(), '.cache', 'ms-playwright'),
    join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ]) {
    if (!existsSync(pwRoot)) continue;
    try {
      const dirs = readdirSync(pwRoot)
        .filter((d) => d.startsWith('chromium'))
        .sort()
        .reverse();
      for (const d of dirs) {
        for (const rel of [
          'chrome-linux/chrome',
          'chrome-linux64/chrome',
          'chrome-linux/headless_shell',
          'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
          'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium',
        ]) {
          const cand = join(pwRoot, d, rel);
          if (isExecutableFile(cand)) return cand;
        }
      }
    } catch {
      // ignore
    }
  }

  return null;
}

/**
 * Cross-platform FFmpeg runner supporting Remotion compositor packages on macOS & Linux (arm64/x64).
 */
export function findFfmpegRunner(reelsRoot = join(SKILLS_REPO_ROOT, 'reels-factory')) {
  const remotionScope = join(reelsRoot, 'node_modules', '@remotion');
  if (existsSync(remotionScope)) {
    try {
      const entries = readdirSync(remotionScope).filter((e) => e.startsWith('compositor-'));
      for (const entry of entries) {
        const directBin = join(remotionScope, entry, 'ffmpeg');
        if (isExecutableFile(directBin)) {
          const libDir = dirname(directBin);
          return {
            bin: directBin,
            prefix: [],
            env: {
              ...process.env,
              DYLD_LIBRARY_PATH: libDir,
              LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH
                ? `${libDir}:${process.env.LD_LIBRARY_PATH}`
                : libDir,
            },
          };
        }
      }
    } catch {
      // ignore
    }
  }

  const systemFfmpeg = whichBin('ffmpeg');
  if (systemFfmpeg) {
    return { bin: systemFfmpeg, prefix: [], env: { ...process.env } };
  }

  const remotionCli = join(reelsRoot, 'node_modules', '.bin', 'remotion');
  if (isExecutableFile(remotionCli)) {
    return { bin: remotionCli, prefix: ['ffmpeg'], env: { ...process.env } };
  }

  return { bin: 'ffmpeg', prefix: [], env: { ...process.env } };
}

/**
 * Cross-platform gdrive CLI discovery (PATH, Antigravity plugin shims, or plugin scripts).
 */
export function findGdriveBinary() {
  if (process.env.GDRIVE_BIN && isExecutableFile(process.env.GDRIVE_BIN)) {
    return process.env.GDRIVE_BIN;
  }
  const onPath = whichBin('gdrive');
  if (onPath) return onPath;

  const home = os.homedir();
  const candidates = [
    join(home, '.gemini', 'antigravity', 'plugin_cli_shims', 'gdrive'),
    join(home, '.gemini', 'config', 'plugins', 'gdrive', 'skills', 'gdrive', 'scripts', 'gdrive'),
  ];
  for (const c of candidates) {
    if (isExecutableFile(c)) return c;
  }
  return 'gdrive';
}
