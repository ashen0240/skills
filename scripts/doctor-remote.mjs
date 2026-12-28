#!/usr/bin/env node
/**
 * End-to-end readiness doctor for both Website (`studio-pipeline`) and Reels (`viral-remotion-reels`) workflows
 * on local macOS or remote Linux cloud agents.
 *
 * Usage:
 *   node ~/repos/skills/scripts/doctor-remote.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChromeBinary, findFfmpegRunner, findGdriveBinary } from './lib/runtime-bins.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const REELS_ROOT = join(REPO_ROOT, 'reels-factory');

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} — ${detail}`);
}

// 1. Skills symlinks & plugins registration
const expectedSkills = ['studio-pipeline', 'viral-remotion-reels', 'ig-reels-scout', 'impeccable-ui'];
const missingSkills = expectedSkills.filter((s) => !existsSync(join(os.homedir(), '.gemini', 'config', 'skills', s, 'SKILL.md')));
check('Skills symlinks (~/.gemini/config/skills)', missingSkills.length === 0, missingSkills.length === 0 ? 'all 4 skills linked' : `missing: ${missingSkills.join(', ')}`);

const pluginsJsonPath = join(os.homedir(), '.gemini', 'config', 'plugins.json');
let pluginsOk = false;
if (existsSync(pluginsJsonPath)) {
  const txt = readFileSync(pluginsJsonPath, 'utf8');
  pluginsOk = txt.includes('plugins');
}
check('Antigravity plugins.json registered', pluginsOk, pluginsOk ? pluginsJsonPath : 'not registered');

// 2. Headless Chrome / Chromium + real PDF export smoke test (Website workflow)
const chromeBin = findChromeBinary([REELS_ROOT]);
let pdfOk = false;
let pdfDetail = chromeBin || 'not found';
if (chromeBin) {
  const tmpMd = join(os.tmpdir(), `doctor-test-${Date.now()}.md`);
  const tmpPdf = join(os.tmpdir(), `doctor-test-${Date.now()}.pdf`);
  try {
    writeFileSync(tmpMd, '# Remote Doctor Test\n\nVerifying cross-platform headless PDF export.\n', 'utf8');
    const res = spawnSync(process.execPath, [join(__dirname, 'export-step-pdf.mjs'), tmpMd, tmpPdf, 'Doctor Test'], {
      encoding: 'utf8',
      timeout: 30000,
    });
    if (res.status === 0 && existsSync(tmpPdf) && readFileSync(tmpPdf).subarray(0, 4).toString() === '%PDF') {
      pdfOk = true;
      pdfDetail = `${chromeBin} (PDF smoke OK)`;
    } else {
      pdfDetail = `export-step-pdf failed: ${(res.stderr || res.stdout || '').trim().slice(0, 120)}`;
    }
  } finally {
    if (existsSync(tmpMd)) rmSync(tmpMd, { force: true });
    if (existsSync(tmpPdf)) rmSync(tmpPdf, { force: true });
  }
}
check('Website PDF export (Chrome/Chromium)', pdfOk, pdfDetail);

// 3. FFmpeg cross-platform runner (Reels workflow)
const ff = findFfmpegRunner(REELS_ROOT);
const ffRes = spawnSync(ff.bin, [...ff.prefix, '-version'], { env: ff.env, encoding: 'utf8', timeout: 15000 });
check('Reels FFmpeg runtime', ffRes.status === 0, ffRes.status === 0 ? `${ff.bin} (${(ffRes.stdout || '').split('\n')[0].slice(0, 50)})` : 'ffmpeg not runnable');

// 4. Secrets hydrated (never print key values)
const envPath = join(REELS_ROOT, '.env');
let hasKey = false;
if (existsSync(envPath)) {
  const m = readFileSync(envPath, 'utf8').match(/^ELEVENLABS_API_KEY=(.+)$/m);
  if (m) {
    const val = m[1].trim().replace(/^["']|["']$/g, '');
    hasKey = val.length >= 16 && !val.includes('sk_...');
  }
}
check('Reels secrets (reels-factory/.env)', hasKey, hasKey ? 'ELEVENLABS_API_KEY present (redacted)' : 'missing real ELEVENLABS_API_KEY');

// 5. Golden flagship benchmark MP4 (blind pairwise critic gate)
const flagshipMp4 = join(REPO_ROOT, 'references', 'benchmarks', 'reels', 'golden', 'Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4');
const mp4Ok = existsSync(flagshipMp4) && statSync(flagshipMp4).size > 1_000_000;
check('Golden flagship benchmark MP4', mp4Ok, mp4Ok ? `${(statSync(flagshipMp4).size / 1e6).toFixed(1)} MB` : 'missing (run hydrate-remote.mjs)');

// 6. Audio SFX & Beds generated
const sfxDir = join(REELS_ROOT, 'public', 'audio', 'sfx');
const bedsDir = join(REELS_ROOT, 'public', 'audio', 'beds');
const sfxCount = existsSync(sfxDir) ? readdirSync(sfxDir).filter((f) => f.endsWith('.wav')).length : 0;
const bedsCount = existsSync(bedsDir) ? readdirSync(bedsDir).filter((f) => f.endsWith('.wav')).length : 0;
check('Reels SFX & music beds', sfxCount >= 9 && bedsCount >= 3, `${sfxCount} SFX WAVs, ${bedsCount} bed WAVs`);

// 7. Google Drive CLI available
const gdriveBin = findGdriveBinary();
const gRes = spawnSync(gdriveBin, ['--help'], { encoding: 'utf8', timeout: 10000 });
check('Google Drive CLI (artifact storage)', gRes.status === 0, gRes.status === 0 ? gdriveBin : 'gdrive CLI not found');

// 8. TypeScript check in reels-factory
const tscRes = spawnSync('npx', ['tsc', '--noEmit'], { cwd: REELS_ROOT, encoding: 'utf8', timeout: 60000 });
check('ReelFactory TypeScript (tsc --noEmit)', tscRes.status === 0, tscRes.status === 0 ? '0 errors' : (tscRes.stdout || tscRes.stderr || '').slice(0, 120));

const failed = results.filter((r) => !r.ok);
console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
process.exit(failed.length === 0 ? 0 : 1);
