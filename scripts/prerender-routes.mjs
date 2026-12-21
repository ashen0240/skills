#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Reusable Zero-Dependency Vite Multi-Route Static SEO Pre-Renderer (`studio-pipeline` v7.0).
 * Copy into `<project>/scripts/prerender-routes.mjs` in Step 04 and wire:
 *   "build": "tsc -b && vite build && node scripts/prerender-routes.mjs"
 *
 * Reads `seo-routes.json` from the project root + `VITE_SITE_URL` env override so:
 * 1. Step 08 staging (`*.pages.dev`) and Step 10 production (`https://<domain>.com`) swap canonical
 *    URLs, Open Graph tags, JSON-LD, `sitemap.xml`, and `robots.txt` purely via `VITE_SITE_URL` —
 *    ZERO post-QA HTML/code edits!
 * 2. Googlebot & AI crawlers (`OAI-SearchBot`, `PerplexityBot`) receive unique pre-JS `<title>`,
 *    `<h1>`, `<meta description>`, canonical, worked-example copy, and `SoftwareApplication` + `FAQPage` JSON-LD
 *    on `/` and every Hub-and-Spoke sub-intent URL (`dist/<slug>/index.html`).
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

function buildJsonLd(route, canonicalUrl) {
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
  if (route.path === '/') {
    graph.push({
      '@type': 'WebSite',
      name: brandName,
      url: `${siteUrl}/`,
    });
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
    `<script type="application/ld+json">${buildJsonLd(route, canonicalUrl)}</script>`,
  ].join('\n    ');

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `    ${headTags}\n  </head>`);

  // Inject pre-JS crawlable semantic summary inside <noscript> so crawlers without JS index H1 + FAQs cleanly
  const faqHtml = (route.faqs || [])
    .map((f) => `<section><h2>${escHtml(f.q)}</h2><p>${escHtml(f.a)}</p></section>`)
    .join('');
  const noscriptBlock = `<noscript><main><h1>${escHtml(route.h1 || route.title)}</h1><p>${escHtml(route.description)}</p>${faqHtml}</main></noscript>`;
  html = html.replace('</body>', `  ${noscriptBlock}\n</body>`);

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

console.log(`[prerender-routes] Pre-rendered ${(config.routes || []).length} static SEO routes + sitemap.xml + robots.txt for ${siteUrl}`);
