#!/usr/bin/env node
/**
 * Studio Observability Hub — Centralized Portfolio Dashboard & 1-Week Post-Op Generator
 *
 * Usage:
 *   node scripts/generate-postop-dashboard.mjs <googleSheetId | path/to/Portfolio_Overview.csv> [--out-dir /tmp/studio-postop]
 *
 * Reads the centralized "Studio Observability Hub" Google Sheet (via `gdrive readonly export`)
 * or a local CSV export, diagnoses all 9 studio health questions per product, and generates:
 *   1. portfolio-dashboard.html  (interactive single-pane HTML dashboard across ALL products)
 *   2. postop-report.md          (actionable 1-week post-op recommendations per product)
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const sourceArg = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out-dir');
const outDir = resolve(outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : '/tmp/studio-postop');

if (!sourceArg) {
  console.error('Usage: node generate-postop-dashboard.mjs <googleSheetId | csvPath> [--out-dir <dir>]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

let csvPath = sourceArg;
if (!existsSync(csvPath)) {
  csvPath = join(outDir, 'Portfolio_Overview.csv');
  execFileSync('gdrive', ['readonly', 'export', sourceArg, csvPath, '--format', 'csv'], {
    stdio: 'inherit',
  });
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(field);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (r[idx] ?? '').trim();
    });
    return obj;
  });
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function diagnoseSite(s) {
  const recs = [];
  const appOpen = num(s.App_Open);
  const inputLoaded = num(s.Input_Loaded);
  const loadRate = num(s.Load_Rate_Pct);
  const exportRate = num(s.Export_Rate_Pct);
  const errorRate = num(s.Error_Rate_Pct);
  const crashFree = num(s.Crash_Free_Pct || 100);
  const friction = num(s.UI_Friction_Events);
  const gscImp = num(s.GSC_Impressions);
  const gscCtr = num(s.GSC_CTR_Pct);
  const siblingClicks = num(s.Sibling_Clicks);

  if (crashFree < 99.0 || num(s.Exceptions) > 0) {
    recs.push({
      priority: 'P0',
      area: 'Crashes',
      action: `Crash-free rate is ${crashFree}% (${num(s.Exceptions)} uncaught exception(s)). Inspect Friction_And_Errors / GA4 exception error_code and patch immediately.`,
    });
  }
  if (errorRate > 3.0 && num(s.Feature_Errors) > 0) {
    recs.push({
      priority: 'P0',
      area: 'Feature Errors',
      action: `Handled feature_error rate is ${errorRate}% (${num(s.Feature_Errors)} errors). Add graceful auto-fallback or clearer recovery UI for the top error_code.`,
    });
  }
  if (appOpen >= 20 && loadRate < 25) {
    recs.push({
      priority: 'P1',
      area: 'Hero / First Action',
      action: `Only ${loadRate}% of visitors load an input (${inputLoaded}/${appOpen}). Make the primary dropzone/action larger above the fold and promote a 1-click "Try Sample" CTA.`,
    });
  }
  if (inputLoaded >= 20 && exportRate < 35) {
    recs.push({
      priority: 'P1',
      area: 'Export Drop-off',
      action: `Only ${exportRate}% of loaded sessions export (${num(s.Output_Exported)}/${inputLoaded}). Check mobile sticky export button visibility and iOS Safari download/clipboard flow.`,
    });
  }
  if (friction >= 5) {
    recs.push({
      priority: 'P1',
      area: 'UX Friction',
      action: `${friction} ui_friction events (rage/dead clicks or zero-result searches). Check Friction_And_Errors tab for top target_id and fix affordance/feedback.`,
    });
  }
  if (gscImp >= 100 && gscCtr < 2.0) {
    recs.push({
      priority: 'P2',
      area: 'SEO CTR Quick Win',
      action: `GSC has ${gscImp} impressions but only ${gscCtr}% CTR. Rewrite <title> and meta descriptions in seo-routes.json to match top SEO_Opportunities queries.`,
    });
  }
  if (siblingClicks === 0 && num(s.GA4_Users) >= 50) {
    recs.push({
      priority: 'P2',
      area: 'Portfolio Flywheel',
      action: `0 sibling_link_clicked events. Verify the "More Browser Tools" footer strip is visible and links to complementary studio domains.`,
    });
  }
  if (recs.length === 0) {
    recs.push({
      priority: 'OK',
      area: 'Healthy',
      action: 'Funnel, error rate, and friction look healthy. Check Feature_Adoption tab for any <2% hidden features to promote or prune.',
    });
  }
  return recs;
}

const raw = readFileSync(csvPath, 'utf8');
const sites = parseCsv(raw).map((s) => ({
  ...s,
  recommendations: diagnoseSite(s),
}));

const syncedAt = sites[0]?.Synced_At || new Date().toISOString();
const totals = sites.reduce(
  (acc, s) => {
    acc.users += num(s.GA4_Users);
    acc.sessions += num(s.GA4_Sessions);
    acc.exports += num(s.Output_Exported);
    acc.errors += num(s.Feature_Errors) + num(s.Exceptions);
    acc.friction += num(s.UI_Friction_Events);
    acc.gscClicks += num(s.GSC_Clicks);
    acc.gscImpressions += num(s.GSC_Impressions);
    return acc;
  },
  { users: 0, sessions: 0, exports: 0, errors: 0, friction: 0, gscClicks: 0, gscImpressions: 0 },
);

// 1. Write Markdown 1-Week Post-Op Report
const mdLines = [
  `# Studio Portfolio 1-Week Post-Op Report`,
  `> Synced: \`${syncedAt}\` · Products: **${sites.length}**`,
  '',
  `## Portfolio Totals (Last 7 Days)`,
  `- **GA4 Users:** ${totals.users.toLocaleString()} · **Sessions:** ${totals.sessions.toLocaleString()} · **Core Exports:** ${totals.exports.toLocaleString()}`,
  `- **Errors (Feature + Crashes):** ${totals.errors} · **UX Friction Events:** ${totals.friction}`,
  `- **Search Console:** ${totals.gscImpressions.toLocaleString()} impressions · ${totals.gscClicks.toLocaleString()} clicks`,
  '',
  `## Per-Product Health & Recommended Changes`,
  '',
];

for (const s of sites) {
  mdLines.push(`### ${s.Product} (\`${s.Domain}\`) — \`${s.Health_Status || 'UNKNOWN'}\``);
  mdLines.push(
    `- **Traffic:** ${num(s.GA4_Users)} users / ${num(s.GA4_Sessions)} sessions${s.CF_Edge_Uniques ? ` (CF Edge: ${s.CF_Edge_Uniques} uniques)` : ''}`,
  );
  mdLines.push(
    `- **Funnel:** \`app_open\` ${num(s.App_Open)} → \`input_loaded\` ${num(s.Input_Loaded)} (${num(s.Load_Rate_Pct)}%) → \`output_exported\` ${num(s.Output_Exported)} (${num(s.Export_Rate_Pct)}%)`,
  );
  mdLines.push(
    `- **Reliability & Friction:** Crash-Free ${num(s.Crash_Free_Pct || 100)}% · \`feature_error\` ${num(s.Feature_Errors)} (${num(s.Error_Rate_Pct)}%) · \`ui_friction\` ${num(s.UI_Friction_Events)}`,
  );
  mdLines.push(
    `- **SEO (GSC):** ${num(s.GSC_Impressions)} impr · ${num(s.GSC_Clicks)} clicks (${num(s.GSC_CTR_Pct)}% CTR, avg pos ${num(s.GSC_Avg_Pos)})`,
  );
  mdLines.push(`- **Recommended Changes:**`);
  for (const r of s.recommendations) {
    mdLines.push(`  - **[${r.priority} · ${r.area}]** ${r.action}`);
  }
  mdLines.push('');
}

const mdPath = join(outDir, 'postop-report.md');
writeFileSync(mdPath, mdLines.join('\n'), 'utf8');

// 2. Write Self-Contained Interactive HTML Portfolio Dashboard
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Studio Observability Hub — All Products</title>
<style>
  :root { --bg:#0e1116; --card:#161b22; --border:#2b313a; --text:#f0f3f6; --muted:#8b949e; --ok:#2ea043; --warn:#d29922; --bad:#f85149; --accent:#58a6ff; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); padding:24px; line-height:1.45; }
  .wrap { max-width:1200px; margin:0 auto; }
  header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; }
  h1 { margin:0; font-size:22px; }
  .sub { color:var(--muted); font-size:13px; }
  select { background:var(--card); color:var(--text); border:1px solid var(--border); border-radius:8px; padding:8px 12px; font-size:14px; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:24px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:14px 16px; }
  .kpi .lbl { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; }
  .kpi .val { font-size:24px; font-weight:700; margin-top:4px; font-variant-numeric:tabular-nums; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(340px,1fr)); gap:16px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:18px; display:flex; flex-direction:column; gap:12px; }
  .card-head { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .domain { color:var(--muted); font-size:12px; }
  .badge { font-size:11px; font-weight:700; padding:3px 8px; border-radius:999px; }
  .badge.HEALTHY { background:#1f3d2b; color:#56d364; }
  .badge.FIX_ERRORS { background:#491b1d; color:#ff7b72; }
  .badge.FIX_HERO_DROP, .badge.FIX_EXPORT_DROP, .badge.CHECK_FRICTION { background:#453214; color:#e3b341; }
  .metrics { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; font-size:12px; }
  .m { background:#0d1117; border:1px solid var(--border); border-radius:8px; padding:8px; }
  .m span { display:block; color:var(--muted); font-size:11px; }
  .m strong { font-size:15px; font-variant-numeric:tabular-nums; }
  .recs { border-top:1px solid var(--border); padding-top:10px; display:flex; flex-direction:column; gap:6px; font-size:13px; }
  .rec { display:flex; gap:8px; align-items:flex-start; }
  .tag { font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px; flex-shrink:0; margin-top:2px; }
  .tag.P0 { background:#491b1d; color:#ff7b72; }
  .tag.P1 { background:#453214; color:#e3b341; }
  .tag.P2 { background:#1a3352; color:#79c0ff; }
  .tag.OK { background:#1f3d2b; color:#56d364; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>Studio Observability Hub</h1>
      <div class="sub">Centralized 7-Day GA4 + Search Console + Cloudflare Health · Synced ${syncedAt}</div>
    </div>
    <select id="siteFilter">
      <option value="ALL">All Products (${sites.length})</option>
      ${sites.map((s) => `<option value="${s.Domain}">${s.Product} (${s.Domain})</option>`).join('')}
    </select>
  </header>
  <section class="kpis" id="kpis"></section>
  <section class="grid" id="cards"></section>
</div>
<script>
const SITES = ${JSON.stringify(sites)};
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
function render(filter) {
  const list = filter === 'ALL' ? SITES : SITES.filter((s) => s.Domain === filter);
  const t = list.reduce((a, s) => ({
    users: a.users + num(s.GA4_Users),
    sessions: a.sessions + num(s.GA4_Sessions),
    exports: a.exports + num(s.Output_Exported),
    errors: a.errors + num(s.Feature_Errors) + num(s.Exceptions),
    friction: a.friction + num(s.UI_Friction_Events),
    gscClicks: a.gscClicks + num(s.GSC_Clicks),
  }), { users:0, sessions:0, exports:0, errors:0, friction:0, gscClicks:0 });

  document.getElementById('kpis').innerHTML = [
    ['GA4 Users (7d)', t.users.toLocaleString()],
    ['Sessions', t.sessions.toLocaleString()],
    ['Core Exports', t.exports.toLocaleString()],
    ['Errors + Crashes', t.errors.toLocaleString()],
    ['UX Friction', t.friction.toLocaleString()],
    ['GSC Clicks', t.gscClicks.toLocaleString()],
  ].map(([l, v]) => '<div class="kpi"><div class="lbl">' + l + '</div><div class="val">' + v + '</div></div>').join('');

  document.getElementById('cards').innerHTML = list.map((s) => {
    const status = s.Health_Status || 'HEALTHY';
    return '<article class="card">' +
      '<div class="card-head"><div><strong>' + s.Product + '</strong><div class="domain">' + s.Domain + '</div></div>' +
      '<span class="badge ' + status + '">' + status.replace(/_/g, ' ') + '</span></div>' +
      '<div class="metrics">' +
        '<div class="m"><span>Users / Sess</span><strong>' + num(s.GA4_Users) + ' / ' + num(s.GA4_Sessions) + '</strong></div>' +
        '<div class="m"><span>Load → Export</span><strong>' + num(s.Load_Rate_Pct) + '% → ' + num(s.Export_Rate_Pct) + '%</strong></div>' +
        '<div class="m"><span>Crash-Free</span><strong>' + num(s.Crash_Free_Pct || 100) + '%</strong></div>' +
        '<div class="m"><span>Feat Errors</span><strong>' + num(s.Feature_Errors) + ' (' + num(s.Error_Rate_Pct) + '%)</strong></div>' +
        '<div class="m"><span>UX Friction</span><strong>' + num(s.UI_Friction_Events) + '</strong></div>' +
        '<div class="m"><span>GSC Impr / CTR</span><strong>' + num(s.GSC_Impressions) + ' / ' + num(s.GSC_CTR_Pct) + '%</strong></div>' +
      '</div>' +
      '<div class="recs">' +
        s.recommendations.map((r) => '<div class="rec"><span class="tag ' + r.priority + '">' + r.priority + '</span><div><strong>' + r.area + ':</strong> ' + r.action + '</div></div>').join('') +
      '</div>' +
    '</article>';
  }).join('');
}
document.getElementById('siteFilter').addEventListener('change', (e) => render(e.target.value));
render('ALL');
</script>
</body>
</html>`;

const htmlPath = join(outDir, 'portfolio-dashboard.html');
writeFileSync(htmlPath, html, 'utf8');

console.log(`Generated centralized dashboard & 1-week post-op for ${sites.length} product(s):`);
console.log(`  - HTML Dashboard: ${htmlPath}`);
console.log(`  - Markdown Report: ${mdPath}`);
