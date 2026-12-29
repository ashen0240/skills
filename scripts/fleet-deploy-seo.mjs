#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Parallel Fleet Build, Gate, Deploy & SEO Verification Runner (`studio-pipeline` v7.12).
 *
 * Eliminates sequential `for app in ...` loops across the studio portfolio:
 *   - Phase 1 (bounded concurrency, default 2): `npm run build` + `verify-repo-gates.mjs --stage=prod`
 *   - Phase 2 (full parallel): `pack-pages-deploy.mjs --deploy <slug>`
 *   - Phase 3 (full parallel): `ping-indexnow.mjs` + `sync-seo-google.mjs --no-inspect` + `check-seo-health.mjs`
 *
 * Usage:
 *   node ~/repos/skills/scripts/fleet-deploy-seo.mjs [webAppsDir] [--only=slug1,slug2] [--no-build] [--no-deploy] [--health-only] [--build-concurrency=2]
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = resolve(__dirname, '..');
const args = process.argv.slice(2);

const noBuild = args.includes('--no-build');
const noDeploy = args.includes('--no-deploy');
const healthOnly = args.includes('--health-only');
const onlyArg = args.find((a) => a.startsWith('--only='));
const onlySet = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean)) : null;
const concArg = args.find((a) => a.startsWith('--build-concurrency='));
const buildConcurrency = Math.max(1, Number(concArg ? concArg.slice('--build-concurrency='.length) : 2) || 2);

const dirArg = args.find((a) => !a.startsWith('--'));
const webAppsDir = resolve(
  process.cwd(),
  dirArg ||
    (existsSync(resolve(SKILLS_ROOT, '..', 'web-apps'))
      ? resolve(SKILLS_ROOT, '..', 'web-apps')
      : '/home/antigravity/ashen0240/web-apps'),
);
const appsRoot = join(webAppsDir, 'apps');

function runCmd(cmd, cmdArgs, cwd) {
  return new Promise((res) => {
    const start = Date.now();
    const child = spawn(cmd, cmdArgs, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('close', (code) => {
      res({ ok: code === 0, code: code ?? 1, ms: Date.now() - start, stdout, stderr });
    });
  });
}

async function mapPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;
  async function runWorker() {
    while (nextIdx < items.length) {
      const i = nextIdx++;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker()));
  return results;
}

function discoverApps() {
  if (!existsSync(appsRoot)) {
    console.error(`[fleet-deploy-seo] Missing apps directory: ${appsRoot}`);
    process.exit(1);
  }
  return readdirSync(appsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'web-studio-operations')
    .map((d) => d.name)
    .filter((slug) => existsSync(join(appsRoot, slug, 'seo-routes.json')))
    .filter((slug) => (!onlySet ? true : onlySet.has(slug)))
    .filter((slug) => {
      try {
        const cfg = JSON.parse(readFileSync(join(appsRoot, slug, 'seo-routes.json'), 'utf8'));
        return cfg.siteUrl && !cfg.siteUrl.includes('pages.dev') && !cfg.siteUrl.includes('example.com');
      } catch {
        return false;
      }
    })
    .sort();
}

async function main() {
  const t0 = Date.now();
  const slugs = discoverApps();
  if (slugs.length === 0) {
    console.error('[fleet-deploy-seo] No matching production apps found.');
    process.exit(1);
  }
  console.log(`[fleet-deploy-seo] Running across ${slugs.length} apps: ${slugs.join(', ')}`);

  let failures = 0;

  // Phase 1: Bounded-parallel build + verify-repo-gates
  if (!healthOnly && !noBuild) {
    console.log(`\n--- Phase 1: Build & Prod Gates (concurrency=${buildConcurrency}) ---`);
    const buildResults = await mapPool(slugs, buildConcurrency, async (slug) => {
      const appDir = join(appsRoot, slug);
      const b = await runCmd('npm', ['--prefix', appDir, 'run', 'build'], webAppsDir);
      if (!b.ok) return { slug, ok: false, step: 'build', ms: b.ms, detail: (b.stderr || b.stdout).trim().split('\n').slice(-6).join('\n') };
      const g = await runCmd(process.execPath, [join(__dirname, 'verify-repo-gates.mjs'), appDir, '--stage=prod'], webAppsDir);
      return {
        slug,
        ok: g.ok,
        step: 'gates',
        ms: b.ms + g.ms,
        detail: g.ok ? 'PASS' : (g.stderr || g.stdout).trim().split('\n').slice(-8).join('\n'),
      };
    });
    for (const r of buildResults) {
      console.log(`  [${r.ok ? 'PASS' : 'FAIL'}] ${r.slug} (${(r.ms / 1000).toFixed(1)}s)${r.ok ? '' : `\n${r.detail}`}`);
      if (!r.ok) failures++;
    }
    if (failures > 0) {
      console.error(`\n[fleet-deploy-seo] Aborting before deploy: ${failures} build/gate failure(s).`);
      process.exit(1);
    }
  }

  // Phase 2: Full-parallel Cloudflare Pages deploy
  if (!healthOnly && !noDeploy) {
    console.log(`\n--- Phase 2: Cloudflare Pages Deploy (full parallel, ${slugs.length}x) ---`);
    const deployResults = await Promise.all(
      slugs.map(async (slug) => {
        const appDir = join(appsRoot, slug);
        const r = await runCmd(
          process.execPath,
          [join(__dirname, 'pack-pages-deploy.mjs'), join(appDir, 'dist'), `/tmp/${slug}-manifest.json`, '--deploy', slug],
          webAppsDir,
        );
        return { slug, ok: r.ok, ms: r.ms, detail: (r.stdout || r.stderr).trim().split('\n').slice(-2).join(' | ') };
      }),
    );
    for (const r of deployResults) {
      console.log(`  [${r.ok ? 'PASS' : 'FAIL'}] ${r.slug} (${(r.ms / 1000).toFixed(1)}s) — ${r.detail}`);
      if (!r.ok) failures++;
    }
    if (failures > 0) {
      console.error(`\n[fleet-deploy-seo] ${failures} deploy failure(s).`);
      process.exit(1);
    }
    await new Promise((r) => setTimeout(r, 6000));
  }

  // Phase 3: Full-parallel SEO Resubmit & Live Health Check
  console.log(`\n--- Phase 3: ${healthOnly ? 'Live SEO Health' : 'IndexNow + GSC/Bing Sync + Live SEO Health'} (full parallel, ${slugs.length}x) ---`);
  const seoResults = await Promise.all(
    slugs.map(async (slug) => {
      const appDir = join(appsRoot, slug);
      const start = Date.now();
      if (!healthOnly) {
        await runCmd(process.execPath, [join(__dirname, 'ping-indexnow.mjs'), appDir], webAppsDir);
        const sync = await runCmd(process.execPath, [join(__dirname, 'sync-seo-google.mjs'), appDir, '--no-inspect'], webAppsDir);
        if (!sync.ok) {
          return { slug, ok: false, ms: Date.now() - start, summary: `sync-seo-google failed: ${(sync.stderr || sync.stdout).trim().slice(-200)}` };
        }
      }
      const health = await runCmd(process.execPath, [join(__dirname, 'check-seo-health.mjs'), appDir], webAppsDir);
      const lines = (health.stdout || health.stderr).trim().split('\n').filter(Boolean);
      const headline = lines.find((l) => l.includes('— PASS') || l.includes('— NEEDS ACTION')) || lines[0] || '';
      const issues = lines.filter((l) => l.trim().startsWith('- [!]'));
      return {
        slug,
        ok: health.ok,
        ms: Date.now() - start,
        summary: [headline, ...issues].join('\n    '),
      };
    }),
  );

  for (const r of seoResults) {
    console.log(`  [${r.ok ? 'PASS' : 'FAIL'}] ${r.slug} (${(r.ms / 1000).toFixed(1)}s) ${r.summary}`);
    if (!r.ok) failures++;
  }

  console.log(`\n[fleet-deploy-seo] Completed ${slugs.length} apps in ${((Date.now() - t0) / 1000).toFixed(1)}s (${failures} failure(s)).`);
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error(`[fleet-deploy-seo] Fatal: ${err.message}`);
  process.exit(1);
});
