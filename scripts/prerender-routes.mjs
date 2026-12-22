#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Reusable Zero-Dependency Vite Multi-Route Static SEO & Agent-Discovery Pre-Renderer (`studio-pipeline` v7.3).
 * Copy into `<project>/scripts/prerender-routes.mjs` in Step 04 and wire:
 *   "build": "tsc -b && vite build && node scripts/prerender-routes.mjs"
 *
 * v7.3 Agent-First Web (AEO + WebMCP + /llms.txt) Upgrades:
 * - Emits `/llms.txt` (Jeremy Howard / llmstxt.org Markdown standard) documenting what the tool solves,
 *   stateless deep-link URL query parameters, in-browser WebMCP (`document.modelContext` / `window.__AGENT_TOOLS__`)
 *   tool schemas, and all pre-rendered spoke routes so AI agents discover & operate the site in 1 pass!
 * - Emits `/.well-known/agent.json` machine-readable Agent Card & tool schema manifest.
 * - Injects `<link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM & Agent Guide" />` in `<head>`.
 * - Updates `robots.txt` to explicitly welcome major AI search & browser-action user agents + `LLMs-Txt` pointer.
 */

const cwd = process.cwd();
const distDir = resolve(cwd, 'dist');
const templatePath = resolve(distDir, 'index.html');
const configPath = resolve(cwd, 'seo-routes.json');

if (!existsSync(templatePath)) {
  console.error(`[prerender-routes] Missing ${templatePath} — run vite build first.`);
  process.exit(1);
}
if (!existsSync(configPath)) {
  console.log('[prerender-routes] No seo-routes.json found; skipping multi-route prerender.');
  process.exit(0);
}

const config = JSON.parse(readFileSync(configPath, 'utf8'));
const baseHtml = readFileSync(templatePath, 'utf8');
const siteUrl = (process.env.VITE_SITE_URL || config.siteUrl || 'https://example.com').replace(/\/+$/, '');
const brandName = config.brandName || 'Tool';
const appCategory = config.applicationCategory || 'UtilitiesApplication';

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizePath(p) {
  if (!p || p === '/') return '/';
  return `/${p.replace(/^\/+|\/+$/g, '')}/`;
}

function buildJsonLd(route, normPath, canonicalUrl) {
  const graph = [];
  if (route.includeAppSchema !== false) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: `${brandName} — ${route.h1 || route.title}`,
      url: canonicalUrl,
      operatingSystem: 'All',
      applicationCategory: appCategory,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
      description: route.description,
      potentialAction: {
        '@type': 'UseAction',
        target: canonicalUrl,
      },
    });
  }
  const crumbs = [{ '@type': 'ListItem', position: 1, name: brandName, item: `${siteUrl}/` }];
  if (normPath !== '/') {
    crumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: route.breadcrumbName || route.h1 || route.title,
      item: canonicalUrl,
    });
  }
  graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });

  if (normPath === '/') {
    graph.push({ '@type': 'WebSite', name: brandName, url: `${siteUrl}/` });
  }
  if (Array.isArray(route.faqs) && route.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: route.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

const sitemapUrls = [];
const publicToolRoutes = [];

for (const route of config.routes || []) {
  const normPath = normalizePath(route.path);
  const canonicalUrl = `${siteUrl}${normPath}`;
  if (route.noindex !== true) {
    sitemapUrls.push(canonicalUrl);
    publicToolRoutes.push({ path: normPath, url: canonicalUrl, title: route.h1 || route.title, description: route.description });
  }

  const headTags = [
    `<title>${escHtml(route.title)}</title>`,
    `<meta name="description" content="${escHtml(route.description)}" />`,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`,
    `<link rel="alternate" type="text/markdown" href="/llms.txt" title="${escHtml(brandName)} LLM &amp; Agent Guide" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escHtml(route.title)}" />`,
    `<meta property="og:description" content="${escHtml(route.description)}" />`,
    `<meta property="og:url" content="${escHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escHtml(`${siteUrl}/og-image.png`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escHtml(route.description)}" />`,
    `<meta name="twitter:image" content="${escHtml(`${siteUrl}/og-image.png`)}" />`,
    `<script type="application/ld+json">${buildJsonLd(route, normPath, canonicalUrl)}</script>`,
  ].join('\n    ');

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']alternate["']\s+type=["']text\/markdown["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `    ${headTags}\n  </head>`);

  if (!html.includes('id="seo-editorial"') && route.injectEditorial !== false) {
    const faqDl =
      Array.isArray(route.faqs) && route.faqs.length > 0
        ? `<dl style="display:grid;gap:16px;margin-top:20px">${route.faqs
            .map(
              (f) =>
                `<div><dt style="font-weight:700;margin-bottom:4px">${escHtml(f.q)}</dt><dd style="margin:0;opacity:0.85">${escHtml(f.a)}</dd></div>`,
            )
            .join('')}</dl>`
        : '';
    const customEditorial = route.editorialHtml || '';
    const editorialSection =
      `<section id="seo-editorial" aria-label="Methodology and Frequently Asked Questions" style="max-width:960px;margin:48px auto;padding:28px 20px;border-top:1px solid rgba(148,163,184,0.22);font-family:inherit;line-height:1.6">` +
      `<h2 style="font-size:1.25rem;font-weight:700;margin:0 0 8px">${escHtml(route.h1 || route.title)}</h2>` +
      `<p style="margin:0 0 16px;opacity:0.88">${escHtml(route.description)}</p>` +
      `${customEditorial}${faqDl}</section>`;
    html = html.replace('</body>', `  ${editorialSection}\n</body>`);
  }

  const targetFile =
    normPath === '/'
      ? resolve(distDir, 'index.html')
      : resolve(distDir, normPath.slice(1), 'index.html');
  mkdirSync(dirname(targetFile), { recursive: true });
  writeFileSync(targetFile, html);
}

const today = new Date().toISOString().slice(0, 10);
const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemapUrls.map((u) => `  <url><loc>${escHtml(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`;

writeFileSync(resolve(distDir, 'sitemap.xml'), sitemapXml);

// Emit `/llms.txt` (llmstxt.org Markdown map for LLMs, coding agents & browser agents)
const rootRoute = (config.routes || []).find((r) => normalizePath(r.path) === '/') || config.routes?.[0] || {};
const agentCfg = config.agentConfig || {};
const urlParamsLines = Array.isArray(agentCfg.urlParams)
  ? agentCfg.urlParams.map((p) => `- \`${p.param}\`: ${p.description}${p.example ? ` (e.g. \`${p.example}\`)` : ''}`).join('\n')
  : '- Supports stateless URL query parameters for deep-linking pre-configured states.';
const webMcpTools = Array.isArray(agentCfg.tools) ? agentCfg.tools : [];
const toolsMdLines =
  webMcpTools.length > 0
    ? webMcpTools
        .map((t) => `- \`${t.name}\`: ${t.description}`)
        .join('\n')
    : '- `get_state`: Returns deterministic JSON snapshot of current workspace parameters, outputs, and status.\n- `configure`: Applies structured configuration parameters in a single atomic step.';

const llmsTxt = [
  `# ${brandName}`,
  '',
  `> ${agentCfg.summary || rootRoute.description || `${brandName} browser utility (instant interactive workspace, no login required to start).`}`,
  '',
  '## How AI Agents & Browser Automation Can Use This Tool',
  `- **Instant Access:** No login or CAPTCHA required for standard browser tasks at ${siteUrl}/`,
  '- **WebMCP & In-Page JavaScript Tool Interface:** Registers structured tools on `document.modelContext` / `navigator.modelContext` (W3C WebMCP) AND exposes `window.__AGENT_TOOLS__` (`listTools()`, `getState()`, `await callTool(name, args)`).',
  '- **Semantic DOM & File Upload:** Upload files directly via `#agent-file-input` (`input[type="file"]`); read live structured JSON state from `#agent-live-status` (`data-agent-state` attribute) without pixel OCR.',
  '',
  '## Callable In-Browser Tools (`WebMCP` & `window.__AGENT_TOOLS__`)',
  toolsMdLines,
  '',
  '## Stateless Deep-Link URL Parameters',
  urlParamsLines,
  ...(Array.isArray(agentCfg.deepLinkExamples) && agentCfg.deepLinkExamples.length > 0
    ? ['', '### Example Pre-Configured Deep Links', ...agentCfg.deepLinkExamples.map((ex) => `- [${ex.label}](${siteUrl}${ex.path})`)]
    : []),
  '',
  '## Routes & Specialized Entry Points',
  ...publicToolRoutes.map((r) => `- [${r.title}](${r.url}): ${r.description}`),
  '',
  `## Machine Manifest: ${siteUrl}/.well-known/agent.json`,
  '',
].join('\n');

writeFileSync(resolve(distDir, 'llms.txt'), llmsTxt);

// Emit `/.well-known/agent.json` (Machine-readable Agent Card + WebMCP tool catalog)
const wellKnownDir = resolve(distDir, '.well-known');
mkdirSync(wellKnownDir, { recursive: true });
const agentJson = {
  schemaVersion: '1.0',
  name: brandName,
  url: `${siteUrl}/`,
  llmsTxtUrl: `${siteUrl}/llms.txt`,
  description: agentCfg.summary || rootRoute.description || '',
  authentication: { type: 'none', loginRequired: false, captcha: false },
  interfaces: {
    webMcp: {
      supported: true,
      contextGlobal: 'document.modelContext || navigator.modelContext',
      fallbackGlobal: 'window.__AGENT_TOOLS__',
    },
    domContract: {
      fileInputSelector: '#agent-file-input',
      liveStateSelector: '#agent-live-status',
      liveStateAttribute: 'data-agent-state',
    },
    urlParameters: agentCfg.urlParams || [],
  },
  tools: webMcpTools,
  routes: publicToolRoutes,
};
writeFileSync(resolve(wellKnownDir, 'agent.json'), JSON.stringify(agentJson, null, 2));

writeFileSync(
  resolve(distDir, 'robots.txt'),
  [
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Claude-Web',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    `LLMs-Txt: ${siteUrl}/llms.txt`,
    '',
  ].join('\n'),
);

console.log(
  `[prerender-routes] Pre-rendered ${(config.routes || []).length} static SEO routes + /llms.txt + /.well-known/agent.json for ${siteUrl}`,
);
