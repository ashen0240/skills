#!/usr/bin/env node
/**
 * Syncs live Cloudflare Pages deployment history for all studio projects
 * into `ashen0240/skills/STUDIO_DEPLOYS.json` (used as zero-config fallback
 * by `web-studio-operations` when CLOUDFLARE_API_TOKEN isn't bound in Pages env).
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = resolve(__dirname, '..');
const OUT_FILE = resolve(SKILLS_ROOT, 'STUDIO_DEPLOYS.json');
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || 'da317bf0f09554a6e1d17b319533608f';
const CF_TOKEN = process.env.CLOUDFLARE_API_TOKEN || '';
const PER_PROJECT_LIMIT = 15;

const SITE_META = {
  splithue: { name: 'SplitHue', domain: 'splithue.com', accent: '#10b981' },
  cleanpagepdf: { name: 'CleanPage PDF', domain: 'cleanpagepdf.com', accent: '#3b82f6' },
  timezonebar: { name: 'TimezoneBar', domain: 'timezonebar.com', accent: '#f59e0b' },
  safezonecrop: { name: 'SafeZoneCrop', domain: 'safezonecrop.com', accent: '#ec4899' },
  crispwebtools: { name: 'CrispWebTools', domain: 'crispwebtools.com', accent: '#8b5cf6' },
  mediametascrub: { name: 'MediaMetaScrub', domain: 'mediametascrub.pages.dev', accent: '#06b6d4' },
  cleanfilekit: { name: 'CleanFileKit', domain: 'cleanfilekit.pages.dev', accent: '#14b8a6' },
  ugcwear: { name: 'UGCWear', domain: 'ugcwear.pages.dev', accent: '#f97316' },
  'web-studio-operations': { name: 'Web Studio Operations', domain: 'web-studio-operations.pages.dev', accent: '#10b981' },
  tableview: { name: 'TableView', domain: 'tableview.pages.dev', accent: '#06b6d4' },
};

function normalizeStatus(raw) {
  const s = String(raw || '').toLowerCase();
  if (s === 'success') return 'success';
  if (s === 'failure' || s === 'failed') return 'failure';
  if (s === 'active' || s === 'running' || s === 'idle' || s === 'queued') return 'active';
  if (s === 'canceled' || s === 'cancelled') return 'canceled';
  return 'unknown';
}

function resolveMeta(proj) {
  const known = SITE_META[proj.name];
  const customDomain = (proj.domains || []).find((d) => !d.endsWith('.pages.dev') && !d.startsWith('www.'));
  const domain = known?.domain || customDomain || proj.subdomain || `${proj.name}.pages.dev`;
  return {
    siteName: known?.name || proj.name,
    domain,
    liveUrl: `https://${domain}`,
    accent: known?.accent || '#71717a',
  };
}

async function main() {
  if (!CF_TOKEN) {
    console.error('Missing CLOUDFLARE_API_TOKEN');
    process.exit(1);
  }
  const headers = { Authorization: `Bearer ${CF_TOKEN}` };
  const projRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects`, { headers });
  const projJson = await projRes.json();
  if (!projRes.ok || !projJson.success || !Array.isArray(projJson.result)) {
    throw new Error(`Failed to fetch Pages projects (${projRes.status}): ${JSON.stringify(projJson)}`);
  }

  const perProject = await Promise.all(
    projJson.result.map(async (proj) => {
      const meta = resolveMeta(proj);
      const depRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${encodeURIComponent(proj.name)}/deployments?per_page=${PER_PROJECT_LIMIT}`,
        { headers },
      );
      const depJson = await depRes.json();
      const rawDeps = Array.isArray(depJson.result) ? depJson.result : [];
      const totalDeploys = depJson.result_info?.total_count ?? rawDeps.length;
      const latestProd = rawDeps.find((d) => (d.environment || 'production') === 'production') || rawDeps[0];
      const siteLastUpdatedAt = latestProd?.created_on || proj.latest_deployment?.created_on || null;
      const latestId = latestProd?.id || proj.latest_deployment?.id || null;

      const deployments = rawDeps.map((d) => {
        const trig = d.deployment_trigger;
        return {
          id: d.id,
          shortId: d.short_id || d.id.slice(0, 8),
          project: proj.name,
          siteName: meta.siteName,
          domain: meta.domain,
          accent: meta.accent,
          environment: d.environment === 'preview' ? 'preview' : 'production',
          status: normalizeStatus(d.latest_stage?.status),
          createdOn: d.created_on || d.modified_on || new Date().toISOString(),
          modifiedOn: d.modified_on || d.created_on || new Date().toISOString(),
          url: d.url || meta.liveUrl,
          aliases: Array.isArray(d.aliases) ? d.aliases : [],
          triggerType: trig?.type || 'direct_upload',
          commitHash: trig?.metadata?.commit_hash ? trig.metadata.commit_hash.slice(0, 7) : null,
          commitMessage: trig?.metadata?.commit_message
            ? trig.metadata.commit_message.split('\n')[0].slice(0, 120)
            : null,
          branch: trig?.metadata?.branch || null,
          isLatestForSite: Boolean(latestId && d.id === latestId),
          siteLastUpdatedAt,
        };
      });

      const site = {
        project: proj.name,
        siteName: meta.siteName,
        domain: meta.domain,
        liveUrl: meta.liveUrl,
        accent: meta.accent,
        lastUpdatedAt: siteLastUpdatedAt,
        lastStatus: normalizeStatus(latestProd?.latest_stage?.status || proj.latest_deployment?.latest_stage?.status),
        latestDeployId: latestId,
        latestShortId: latestProd?.short_id || proj.latest_deployment?.short_id || (latestId ? latestId.slice(0, 8) : null),
        latestDeployUrl: latestProd?.url || proj.latest_deployment?.url || null,
        totalDeploys,
        recentSuccessCount: deployments.filter((m) => m.status === 'success').length,
        recentFailureCount: deployments.filter((m) => m.status === 'failure').length,
      };
      return { site, deployments };
    }),
  );

  const sites = perProject.map((p) => p.site).sort((a, b) => (b.lastUpdatedAt || '').localeCompare(a.lastUpdatedAt || ''));
  const deployments = perProject.flatMap((p) => p.deployments).sort((a, b) => b.createdOn.localeCompare(a.createdOn));
  const mostRecent = deployments[0] || null;
  const nowIso = new Date().toISOString();

  const payload = {
    fetchedAt: nowIso,
    source: 'synced_snapshot',
    snapshotUpdatedAt: nowIso,
    sourceNote: 'Synced snapshot from Cloudflare Pages API.',
    summary: {
      totalSites: sites.length,
      totalDeploysTracked: sites.reduce((acc, s) => acc + s.totalDeploys, 0),
      recentDeploysReturned: deployments.length,
      failedRecentCount: deployments.filter((d) => d.status === 'failure').length,
      mostRecentDeployAt: mostRecent?.createdOn || null,
      mostRecentSiteName: mostRecent?.siteName || null,
    },
    sites,
    deployments,
  };

  writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n');
  console.log(`[sync-deploys-snapshot] Wrote ${sites.length} sites, ${deployments.length} recent deploys (${payload.summary.totalDeploysTracked} total) -> ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
