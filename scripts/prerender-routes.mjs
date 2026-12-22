#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Reusable Zero-Dependency Vite Multi-Route Static SEO Pre-Renderer (`studio-pipeline` v7.1).
 * Copy into `<project>/scripts/prerender-routes.mjs` in Step 04 and wire:
 *   "build": "tsc -b && vite build && node scripts/prerender-routes.mjs"
 *
 * v7.1 Upgrades:
 * - Injects visible crawlable editorial HTML into `<section id="seo-editorial">` outside `<noscript>`
 *   (supports custom `route.editorialHtml` OR auto-builds semantic worked-methodology + FAQ `<dl>`)
 *   so Googlebot, AdSense review crawlers, and AI search bots index full content without JS!
 * - Emits `@graph` with `SoftwareApplication`, `BreadcrumbList`, `WebSite` (on `/`), and `FAQPage`
 *   (structured for AI answer engines — ChatGPT Search, Perplexity, Google AI Overviews — with zero fake ratings).
 * - Uses `VITE_SITE_URL` env override so staging `*.pages.dev` -> live `.com` requires ZERO HTML edits!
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
      offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
      description: route.description,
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

for (const route of config.routes || []) {
  const normPath = normalizePath(route.path);
  const canonicalUrl = `${siteUrl}${normPath}`;
  if (route.noindex !== true) sitemapUrls.push(canonicalUrl);

  const headTags = [
    `<title>${escHtml(route.title)}</title>`,
    `<meta name="description" content="${escHtml(route.description)}" />`,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`,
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
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `    ${headTags}\n  </head>`);

  // Visible static editorial HTML block outside <noscript> for Google E-E-A-T, AdSense content depth & AI search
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
      `<section id="seo-editorial" aria-label="Methodology and Frequently Asked Questions" style="max-width:960px;margin:48px auto;padding:28px 20px;border-top:1px solid rgba(148,163,184,0.22);font-family:system-ui,-apple-system,sans-serif;line-height:1.6">` +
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
writeFileSync(
  resolve(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

console.log(
  `[prerender-routes] Pre-rendered ${(config.routes || []).length} static SEO routes (with visible #seo-editorial + BreadcrumbList) for ${siteUrl}`,
);
