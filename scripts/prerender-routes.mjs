#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Reusable Zero-Dependency Vite Multi-Route Static SEO, International (`hreflang`),
 * Bing `IndexNow`, & Answer-Engine (`/llms.txt` + `/llms-full.txt` + Markdown Twins) Pre-Renderer (`studio-pipeline` v7.17).
 *
 * Copy into `<project>/scripts/prerender-routes.mjs` in Step 04 and wire:
 *   "build": "tsc -b && vite build && node scripts/prerender-routes.mjs"
 *
 * v7.17 Upgrades (AI SEO / GEO):
 * - Enriches `/llms-full.txt` with GFM `specTable` comparison/spec tables, `sections`, and `tldr` citation capsules.
 * - Emits per-route token-lean Markdown twins (`dist/index.md` & `dist/<slug>/index.md`) with `<link rel="alternate" type="text/markdown">`
 *   and `Accept: text/markdown` content negotiation + `Vary: Accept` + `.md` `X-Robots-Tag: noindex, follow` in `dist/_worker.js`.
 * - Adds `#seo-tldr` answer-first citation capsule + `WebPage` `SpeakableSpecification` JSON-LD on public routes.
 * - Expands `dist/robots.txt` with `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `DuckAssistBot`, `MistralAI-User`, and `Amazonbot`.
 * - Preserves all v7.14–v7.16 gates (`max-image-preview:large`, honest git/config `lastmod`/`dateModified`, `www->apex 301`, lowercase 301, 410 Gone, `pages.dev` noindex, HTTP `Link` canonical).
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
const defaultLang = config.defaultLang || 'en';
const appCategory = config.applicationCategory || 'UtilitiesApplication';
const indexNowKey = process.env.INDEXNOW_KEY || config.indexNowKey || '';

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineMarkup(str = '') {
  return escHtml(str)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(((?:\/[^)\s]*|https?:\/\/[^)\s]+|mailto:[^)\s]+))\)/g, (_, label, href) => {
      const isExternal = /^https?:\/\//i.test(href);
      const rel = isExternal ? ' rel="noopener"' : '';
      return `<a href="${href}"${rel} style="color:inherit;text-decoration:underline;text-underline-offset:3px">${label}</a>`;
    });
}

function normalizePath(p) {
  if (!p || p === '/') return '/';
  return `/${p.replace(/^\/+|\/+$/g, '')}/`;
}

function isLegalOrInfoRoute(normPath) {
  return /^\/(?:privacy|terms|contact|about)\/$/i.test(normPath);
}

function toOgLocale(langCode = 'en') {
  const map = {
    en: 'en_US',
    'en-gb': 'en_GB',
    de: 'de_DE',
    fr: 'fr_FR',
    es: 'es_ES',
    pt: 'pt_BR',
    'pt-br': 'pt_BR',
    ja: 'ja_JP',
    ko: 'ko_KR',
    it: 'it_IT',
    nl: 'nl_NL',
  };
  return map[String(langCode).toLowerCase()] || 'en_US';
}

function resolveDefaultLastMod() {
  if (config.lastModified && /^\d{4}-\d{2}-\d{2}$/.test(String(config.lastModified))) {
    return String(config.lastModified);
  }
  try {
    const gitDate = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'seo-routes.json'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(gitDate)) return gitDate;
  } catch {
    // Fall back to current date only when git history is unavailable
  }
  return new Date().toISOString().slice(0, 10);
}

function resolveOrgLogoUrl() {
  const candidates = ['icon-512.png', 'apple-touch-icon.png', 'favicon.svg'];
  for (const file of candidates) {
    if (existsSync(resolve(distDir, file)) || existsSync(resolve(cwd, 'public', file))) {
      return `${siteUrl}/${file}`;
    }
  }
  return `${siteUrl}/og-image.png`;
}

const defaultLastMod = resolveDefaultLastMod();
const orgLogoUrl = resolveOrgLogoUrl();

function buildJsonLd(route, normPath, canonicalUrl, routeLang, ogImageUrl, routeLastMod) {
  const graph = [];
  const legalOrInfo = isLegalOrInfoRoute(normPath);
  if (route.includeAppSchema !== false && !legalOrInfo) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: `${brandName} — ${route.h1 || route.title}`,
      url: canonicalUrl,
      inLanguage: routeLang,
      operatingSystem: 'All (Web Browser — Windows, macOS, Linux, iOS, Android)',
      applicationCategory: route.applicationCategory || appCategory,
      isAccessibleForFree: true,
      dateModified: routeLastMod,
      image: ogImageUrl,
      screenshot: ogImageUrl,
      offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
      description: route.description,
      ...(Array.isArray(route.featureList) && route.featureList.length > 0
        ? { featureList: route.featureList }
        : {}),
      potentialAction: {
        '@type': 'UseAction',
        target: canonicalUrl,
      },
    });
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: route.h1 || route.title,
      description: route.tldr || route.description,
      inLanguage: routeLang,
      dateModified: routeLastMod,
      isPartOf: { '@id': `${siteUrl}/#website` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['#seo-tldr', '#frequently-asked-questions'],
      },
    });
  }
  if (/^\/about\/$/i.test(normPath)) {
    graph.push({
      '@type': 'AboutPage',
      name: route.h1 || route.title,
      url: canonicalUrl,
      inLanguage: routeLang,
      dateModified: routeLastMod,
      description: route.description,
      mainEntity: { '@id': `${siteUrl}/#organization` },
    });
  }
  const crumbs = [{ '@type': 'ListItem', position: 1, name: brandName, item: `${siteUrl}/` }];
  if (normPath !== '/') {
    const segments = normPath.replace(/^\/+|\/+$/g, '').split('/');
    if (segments.length >= 2 && route.parentTitle && route.parentPath) {
      const pNorm = normalizePath(route.parentPath);
      crumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: route.parentTitle,
        item: `${siteUrl}${pNorm}`,
      });
      crumbs.push({
        '@type': 'ListItem',
        position: 3,
        name: route.breadcrumbName || route.h1 || route.title,
        item: canonicalUrl,
      });
    } else {
      crumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: route.breadcrumbName || route.h1 || route.title,
        item: canonicalUrl,
      });
    }
  }
  graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });

  if (normPath === '/') {
    const isHubSite = /^https?:\/\/(?:www\.)?crispwebtools\.com(?:\/|$)/i.test(siteUrl);
    const defaultSameAs = (
      isHubSite
        ? [
            'https://www.instagram.com/crispwebtools/',
            'https://splithue.com/',
            'https://cleanpagepdf.com/',
            'https://safezonecrop.com/',
            'https://timezonebar.com/',
          ]
        : ['https://www.instagram.com/crispwebtools/', 'https://crispwebtools.com/']
    ).filter((u) => !u.startsWith(`${siteUrl}/`));
    const sameAs = Array.from(new Set([...(Array.isArray(config.sameAs) ? config.sameAs : []), ...defaultSameAs]));
    const orgNode = {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: `${brandName} (CrispWebTools Studio)`,
      url: `${siteUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: orgLogoUrl,
      },
      sameAs,
    };
    graph.push(orgNode);
    graph.push({
      '@type': 'WebSite',
      name: brandName,
      url: `${siteUrl}/`,
      inLanguage: routeLang,
      dateModified: routeLastMod,
      publisher: { '@id': `${siteUrl}/#organization` },
    });
    const listItems = (config.routes || [])
      .filter((r) => r.noindex !== true && normalizePath(r.path) !== '/' && !isLegalOrInfoRoute(normalizePath(r.path)) && (r.lang || defaultLang) === routeLang)
      .slice(0, 20)
      .map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: r.h1 || r.title,
        url: `${siteUrl}${normalizePath(r.path)}`,
      }));
    if (listItems.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: `${brandName} Tools, Guides & Comparisons`,
        itemListElement: listItems,
      });
    }
  }
  const stripInlineMarkup = (str = '') =>
    String(str)
      .replace(/\[([^\]]+)\]\(((?:\/[^)\s]*|https?:\/\/[^)\s]+))\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1');

  if (Array.isArray(route.howToSteps) && route.howToSteps.length > 0) {
    graph.push({
      '@type': 'HowTo',
      name: route.howToTitle || `How to use ${route.h1 || brandName}`,
      description: route.description,
      step: route.howToSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: stripInlineMarkup(typeof s === 'string' ? s : s.name),
        text: stripInlineMarkup(typeof s === 'string' ? s : s.text),
      })),
    });
  }
  if (Array.isArray(route.faqs) && route.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      inLanguage: routeLang,
      mainEntity: route.faqs.map((f) => ({
        '@type': 'Question',
        name: stripInlineMarkup(f.q),
        acceptedAnswer: { '@type': 'Answer', text: stripInlineMarkup(f.a) },
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const STUDIO_HUB_DOMAIN = 'crispwebtools.com';

function loadLiveStudioSiblings(currentSiteUrl) {
  let currentHost = '';
  try {
    currentHost = new URL(currentSiteUrl).host.replace(/^www\./, '').toLowerCase();
  } catch {
    return [];
  }
  const candidates = [
    process.env.STUDIO_PRODUCTS_JSON,
    resolve(cwd, '../web-studio-operations/src/config/products.json'),
    resolve(cwd, '../../apps/web-studio-operations/src/config/products.json'),
    resolve(cwd, '../web-tool-metrics/src/config/products.json'),
    resolve(cwd, '../../apps/web-tool-metrics/src/config/products.json'),
  ].filter(Boolean);
  const productsPath = candidates.find((p) => existsSync(p));
  if (!productsPath) {
    return currentHost && currentHost !== STUDIO_HUB_DOMAIN
      ? [{ name: 'CrispWebTools', domain: STUDIO_HUB_DOMAIN }]
      : [];
  }
  try {
    const raw = JSON.parse(readFileSync(productsPath, 'utf8'));
    const list = Array.isArray(raw) ? raw : Array.isArray(raw.products) ? raw.products : [];
    const liveOthers = list
      .filter((p) => {
        if (!p || p.live !== true || !p.domain || !p.name) return false;
        const dom = String(p.domain).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '').toLowerCase();
        return dom && dom !== currentHost && !dom.endsWith('.pages.dev') && dom !== 'example.com' && dom !== 'localhost';
      })
      .map((p) => ({
        name: String(p.name).trim(),
        domain: String(p.domain).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '').toLowerCase(),
      }));
    // Hub-and-spoke rule (anti-link-network): smaller standalone tools link ONLY to the main hub (crispwebtools.com),
    // never to each other. The hub itself links to the live studio tools.
    if (currentHost === STUDIO_HUB_DOMAIN) {
      return liveOthers.slice(0, 8);
    }
    const hub = liveOthers.find((p) => p.domain === STUDIO_HUB_DOMAIN);
    return hub ? [hub] : [{ name: 'CrispWebTools', domain: STUDIO_HUB_DOMAIN }];
  } catch {
    return currentHost && currentHost !== STUDIO_HUB_DOMAIN
      ? [{ name: 'CrispWebTools', domain: STUDIO_HUB_DOMAIN }]
      : [];
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'free', 'online', 'tool', 'tools',
  'best', 'how', 'use', 'into', 'over', 'local', 'browser', 'fast', 'without', 'file', 'files',
]);

function routeTopicTokens(route) {
  const raw = `${route.path || ''} ${route.h1 || ''} ${route.title || ''} ${route.description || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ');
  return new Set(raw.split(/[\s/-]+/).filter((w) => w.length >= 3 && !STOP_WORDS.has(w)));
}

function selectTopicalRelatedRoutes(currentRoute, allSameLangCandidates, maxLinks = 5) {
  if (allSameLangCandidates.length <= maxLinks) return allSameLangCandidates;
  if (Array.isArray(currentRoute.relatedPaths) && currentRoute.relatedPaths.length > 0) {
    const wanted = new Set(currentRoute.relatedPaths.map((p) => normalizePath(p)));
    const explicit = allSameLangCandidates.filter((r) => wanted.has(normalizePath(r.path)));
    if (explicit.length > 0) return explicit.slice(0, maxLinks);
  }
  const curTokens = routeTopicTokens(currentRoute);
  const scored = allSameLangCandidates.map((cand, idx) => {
    const candTokens = routeTopicTokens(cand);
    let overlap = 0;
    for (const tok of candTokens) if (curTokens.has(tok)) overlap += 1;
    const isRefOrComp = /(-alternative|-vs-|-cheat-sheet|-guide|-calendar|-reference)/i.test(String(cand.path || ''));
    const homeBonus = normalizePath(currentRoute.path) === '/' && isRefOrComp ? 1.5 : 0;
    return { cand, score: overlap + homeBonus, idx };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, maxLinks).map((x) => x.cand);
}

const EDITORIAL_I18N = {
  en: { lastUpdated: 'Last updated', verifiedBy: (b) => `Verified by the ${b} Engineering Team`, allGuides: 'Browse all tools & guides', sitemap: 'Sitemap', faqTitle: 'Frequently Asked Questions', overview: 'Overview', howToUse: 'How to Use', languages: 'Languages:', feedbackPrompt: 'Questions, bug reports, or feedback? Email' },
  es: { lastUpdated: 'Última actualización', verifiedBy: (b) => `Verificado por el equipo de ingeniería de ${b}`, allGuides: 'Ver todas las herramientas y guías', sitemap: 'Mapa del sitio', faqTitle: 'Preguntas frecuentes', overview: 'Resumen', howToUse: 'Cómo usar', languages: 'Idiomas:', feedbackPrompt: '¿Preguntas, errores o comentarios? Escribe a' },
  de: { lastUpdated: 'Zuletzt aktualisiert', verifiedBy: (b) => `Geprüft vom ${b}-Entwicklungsteam`, allGuides: 'Alle Tools & Anleitungen ansehen', sitemap: 'Sitemap', faqTitle: 'Häufig gestellte Fragen', overview: 'Übersicht', howToUse: 'Anleitung', languages: 'Sprachen:', feedbackPrompt: 'Fragen, Fehlerberichte oder Feedback? E-Mail an' },
  pt: { lastUpdated: 'Última atualização', verifiedBy: (b) => `Verificado pela equipe de engenharia do ${b}`, allGuides: 'Ver todas as ferramentas e guias', sitemap: 'Mapa do site', faqTitle: 'Perguntas frequentes', overview: 'Visão geral', howToUse: 'Como usar', languages: 'Idiomas:', feedbackPrompt: 'Dúvidas, bugs ou feedback? Envie um e-mail para' },
  ja: { lastUpdated: '最終更新日', verifiedBy: (b) => `${b} エンジニアリングチーム検証済み`, allGuides: 'すべてのツールとガイドを見る', sitemap: 'サイトマップ', faqTitle: 'よくある質問', overview: '概要', howToUse: '使い方', languages: '言語:', feedbackPrompt: 'ご質問や不具合報告はこちら:' },
  fr: { lastUpdated: 'Dernière mise à jour', verifiedBy: (b) => `Vérifié par l’équipe d’ingénierie ${b}`, allGuides: 'Voir tous les outils et guides', sitemap: 'Plan du site', faqTitle: 'Foire aux questions', overview: 'Aperçu', howToUse: 'Mode d’emploi', languages: 'Langues :', feedbackPrompt: 'Questions, bugs ou retours ? Écrivez à' },
};

const liveStudioSiblings = loadLiveStudioSiblings(siteUrl);
const sitemapEntries = [];
const publicToolRoutes = [];

const LANG_LABELS = {
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
  pt: 'Português',
  'pt-br': 'Português (BR)',
  ja: '日本語',
  ko: '한국어',
  it: 'Italiano',
  nl: 'Nederlands',
};

const localizedRootRoutes = (config.routes || [])
  .filter((r) => r.noindex !== true && (r.lang || defaultLang) !== defaultLang)
  .map((r) => ({
    lang: r.lang || defaultLang,
    path: normalizePath(r.path),
    label: LANG_LABELS[String(r.lang || defaultLang).toLowerCase()] || String(r.lang || defaultLang).toUpperCase(),
  }));

const legalRoutes = (config.routes || [])
  .filter((r) => isLegalOrInfoRoute(normalizePath(r.path)))
  .map((r) => ({
    path: normalizePath(r.path),
    label: r.breadcrumbName || r.h1 || r.title || normalizePath(r.path).replace(/^\/|\/$/g, ''),
  }));

for (const route of config.routes || []) {
  const normPath = normalizePath(route.path);
  const routeLang = route.lang || defaultLang;
  const canonicalUrl = `${siteUrl}${normPath}`;
  const alternates = route.alternates && typeof route.alternates === 'object' ? route.alternates : null;
  const routeLastMod = route.dateModified || defaultLastMod;
  const legalOrInfo = isLegalOrInfoRoute(normPath);

  if (route.noindex !== true) {
    sitemapEntries.push({ url: canonicalUrl, lang: routeLang, alternates, lastmod: routeLastMod });
    publicToolRoutes.push({
      path: normPath,
      url: canonicalUrl,
      lang: routeLang,
      title: route.h1 || route.title,
      description: route.description,
      tldr: route.tldr || '',
      lead: route.lead || '',
      whyBullets: Array.isArray(route.whyBullets) ? route.whyBullets : [],
      specTable: route.specTable && Array.isArray(route.specTable.headers) ? route.specTable : null,
      sections: Array.isArray(route.sections) ? route.sections : [],
      faqs: Array.isArray(route.faqs) ? route.faqs : [],
      dateModified: routeLastMod,
      includeAppSchema: route.includeAppSchema !== false && !legalOrInfo,
    });
  }

  const hreflangTags = [];
  if (alternates) {
    for (const [altLang, altPath] of Object.entries(alternates)) {
      const altUrl = altPath.startsWith('http') ? altPath : `${siteUrl}${normalizePath(altPath)}`;
      hreflangTags.push(`<link rel="alternate" hreflang="${escHtml(altLang)}" href="${escHtml(altUrl)}" />`);
    }
    if (!alternates['x-default']) {
      const defPath = alternates[defaultLang] || normPath;
      const defUrl = defPath.startsWith('http') ? defPath : `${siteUrl}${normalizePath(defPath)}`;
      hreflangTags.push(`<link rel="alternate" hreflang="x-default" href="${escHtml(defUrl)}" />`);
    }
  } else {
    hreflangTags.push(`<link rel="alternate" hreflang="${escHtml(routeLang)}" href="${escHtml(canonicalUrl)}" />`);
    if (routeLang === defaultLang) {
      hreflangTags.push(`<link rel="alternate" hreflang="x-default" href="${escHtml(canonicalUrl)}" />`);
    }
  }

  const ogImageUrl = route.ogImage
    ? route.ogImage.startsWith('http')
      ? route.ogImage
      : `${siteUrl}/${route.ogImage.replace(/^\/+/, '')}`
    : `${siteUrl}/og-image.png`;
  const ogImageAlt = route.ogImageAlt || `${route.h1 || route.title} — ${brandName}`;
  const robotsDirective =
    route.noindex === true
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const hasGtmPreconnect = /rel=["']preconnect["'][^>]+googletagmanager\.com/i.test(baseHtml);
  const hasFaviconIcoFile = existsSync(resolve(distDir, 'favicon.ico')) || existsSync(resolve(cwd, 'public', 'favicon.ico'));
  const hasFaviconIcoTag = /href=["']\/favicon\.ico["']/i.test(baseHtml);
  const routeMdHref = normPath === '/' ? '/index.md' : `${normPath}index.md`;

  const headTags = [
    `<title>${escHtml(route.title)}</title>`,
    `<meta name="description" content="${escHtml(route.description)}" />`,
    `<meta name="robots" content="${robotsDirective}" />`,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`,
    ...(hasFaviconIcoFile && !hasFaviconIcoTag ? [`<link rel="icon" href="/favicon.ico" sizes="any" />`] : []),
    ...(hasGtmPreconnect ? [] : [`<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin />`]),
    ...hreflangTags,
    `<link rel="alternate" type="text/markdown" href="/llms.txt" title="${escHtml(brandName)} LLM &amp; Agent Guide" />`,
    ...(route.noindex !== true
      ? [`<link rel="alternate" type="text/markdown" href="${escHtml(routeMdHref)}" title="${escHtml(route.h1 || route.title)} (Markdown)" />`]
      : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${escHtml(toOgLocale(routeLang))}" />`,
    `<meta property="og:site_name" content="${escHtml(brandName)}" />`,
    `<meta property="og:title" content="${escHtml(route.title)}" />`,
    `<meta property="og:description" content="${escHtml(route.description)}" />`,
    `<meta property="og:url" content="${escHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escHtml(ogImageUrl)}" />`,
    `<meta property="og:image:width" content="${escHtml(String(route.ogImageWidth || 1200))}" />`,
    `<meta property="og:image:height" content="${escHtml(String(route.ogImageHeight || 630))}" />`,
    `<meta property="og:image:alt" content="${escHtml(ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escHtml(route.description)}" />`,
    `<meta name="twitter:image" content="${escHtml(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escHtml(ogImageAlt)}" />`,
    `<script type="application/ld+json">${buildJsonLd(route, normPath, canonicalUrl, routeLang, ogImageUrl, routeLastMod)}</script>`,
  ].join('\n    ');

  let html = baseHtml
    .replace(/<html\b([^>]*)>/i, (_, attrs) => {
      const cleaned = attrs.replace(/\blang=["'][^"']*["']/gi, '').trim();
      return `<html lang="${escHtml(routeLang)}"${cleaned ? ` ${cleaned}` : ''}>`;
    })
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']robots["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']alternate["']\s+hreflang=["'][^"']+["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']alternate["']\s+type=["']text\/markdown["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `    ${headTags}\n  </head>`);

  if (/<div\s+id=["']root["']\s*><\/div>/i.test(html)) {
    const rootStyle = legalOrInfo ? 'display:flow-root' : 'min-height:100dvh;display:flow-root';
    const staticRootFallback = `<div id="root" style="${rootStyle}"><main style="max-width:960px;margin:0 auto;padding:24px 20px"><h1>${escHtml(route.h1 || route.title)}</h1><p>${escHtml(route.description)}</p></main></div>`;
    html = html.replace(/<div\s+id=["']root["']\s*><\/div>/i, staticRootFallback);
  } else if (/<section\s+id=["']studio-root["'][^>]*><\/section>/i.test(html)) {
    html = html.replace(
      /(<section\s+id=["']studio-root["'][^>]*>)<\/section>/i,
      (_, openTag) => {
        const cleanOpen = legalOrInfo
          ? openTag
              .replace(/\bszc-studio-shell\b/g, 'szc-studio-shell-trust')
              .replace(/\bor-studio-shell\b/g, 'or-studio-shell-compact')
              .replace(/aria-label=["'][^"']*Workbench[^"']*["']/i, `aria-label="${escHtml(brandName)} navigation"`)
          : openTag;
        return `${cleanOpen}<div style="max-width:960px;margin:0 auto;padding:24px 20px"><h1>${escHtml(route.h1 || route.title)}</h1><p>${escHtml(route.description)}</p></div></section>`;
      },
    );
  }

  const emptyEditorialRe = /<(?:article|section)\s+id=["']seo-editorial["'][^>]*>\s*<\/(?:article|section)>/i;
  if ((!html.includes('id="seo-editorial"') || emptyEditorialRe.test(html)) && route.injectEditorial !== false) {
    const whyBlock =
      Array.isArray(route.whyBullets) && route.whyBullets.length > 0
        ? `<div id="why-it-matters" style="margin:20px 0"><h3 style="font-size:1.05rem;font-weight:700;margin:0 0 8px">${escHtml(
            route.whyTitle || `Why Use ${route.h1 || brandName}?`,
          )}</h3><ul style="margin:0;padding-left:20px;list-style-type:disc;display:grid;gap:6px">${route.whyBullets
            .map((b) => `<li>${renderInlineMarkup(b)}</li>`)
            .join('')}</ul></div>`
        : '';

    const specTableBlock =
      route.specTable && Array.isArray(route.specTable.headers) && Array.isArray(route.specTable.rows)
        ? `<div style="overflow-x:auto;margin:20px 0"><table style="width:100%;border-collapse:collapse;font-size:0.9rem"><thead><tr>${route.specTable.headers
            .map(
              (h) =>
                `<th style="text-align:left;padding:8px 10px;border-bottom:1px solid rgba(148,163,184,0.35)">${escHtml(h)}</th>`,
            )
            .join('')}</tr></thead><tbody>${route.specTable.rows
            .map(
              (row) =>
                `<tr>${row
                  .map(
                    (cell) =>
                      `<td style="padding:8px 10px;border-bottom:1px solid rgba(148,163,184,0.18)">${renderInlineMarkup(cell)}</td>`,
                  )
                  .join('')}</tr>`,
            )
            .join('')}</tbody></table></div>`
        : '';

    const editorialI18n = EDITORIAL_I18N[String(routeLang).toLowerCase().split('-')[0]] || EDITORIAL_I18N.en;
    const editorialVisualSrc = route.editorialVisual?.src || (!legalOrInfo ? '/og-image.png' : '');
    const editorialVisualAlt = route.editorialVisual?.alt || ogImageAlt;
    const hasWebp1200 =
      editorialVisualSrc === '/og-image.png' &&
      (existsSync(resolve(distDir, 'og-image.webp')) || existsSync(resolve(cwd, 'public', 'og-image.webp')));
    const hasWebp720 =
      editorialVisualSrc === '/og-image.png' &&
      (existsSync(resolve(distDir, 'og-image-720.webp')) || existsSync(resolve(cwd, 'public', 'og-image-720.webp')));
    const editorialImgTag = `<img src="${escHtml(editorialVisualSrc)}" alt="${escHtml(editorialVisualAlt)}" width="${escHtml(String(route.editorialVisual?.width || 1200))}" height="${escHtml(String(route.editorialVisual?.height || 630))}" loading="lazy" decoding="async" style="width:100%;max-width:720px;height:auto;border-radius:10px;border:1px solid rgba(148,163,184,0.22);display:block" />`;
    const editorialPictureTag = hasWebp1200
      ? `<picture><source type="image/webp" srcset="${hasWebp720 ? '/og-image-720.webp 720w, /og-image.webp 1200w' : '/og-image.webp 1200w'}" sizes="(max-width: 760px) 100vw, 720px" />${editorialImgTag}</picture>`
      : editorialImgTag;
    const editorialVisualBlock = editorialVisualSrc
      ? `<figure id="seo-editorial-visual" style="margin:20px 0">${editorialPictureTag}<figcaption style="font-size:0.82rem;opacity:0.74;margin-top:6px">${escHtml(route.editorialVisual?.caption || `${brandName} — 100% free, 100% local in-browser workspace preview.`)}</figcaption></figure>`
      : '';

    const faqDl =
      Array.isArray(route.faqs) && route.faqs.length > 0
        ? `<div id="frequently-asked-questions" style="margin-top:24px"><h3 style="font-size:1.05rem;font-weight:700;margin:0 0 12px">${escHtml(
            route.faqTitle || editorialI18n.faqTitle,
          )}</h3><dl style="display:grid;gap:16px;margin:0">${route.faqs
            .map(
              (f) =>
                `<div><dt style="font-weight:700;margin-bottom:4px">${renderInlineMarkup(f.q)}</dt><dd style="margin:0;opacity:0.88">${renderInlineMarkup(f.a)}</dd></div>`,
            )
            .join('')}</dl></div>`
        : '';

    // Same-language topically scoped tool spokes (max 5 per page to prevent template-ized link dilution; full directory at /sitemap/)
    const sameLangCandidates = (config.routes || []).filter((r) => {
      if (r.noindex === true) return false;
      const p = normalizePath(r.path);
      if (p === normPath || isLegalOrInfoRoute(p)) return false;
      return (r.lang || defaultLang) === routeLang;
    });
    const selectedRelated = selectTopicalRelatedRoutes(route, sameLangCandidates, 5);
    const siblingLinks = selectedRelated.map((r) => {
      const p = normalizePath(r.path);
      const label = r.h1 || r.title || (p === '/' ? brandName : p.replace(/^\/|\/$/g, ''));
      return `<a href="${escHtml(p)}" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(label)}</a>`;
    });
    const relatedNav =
      siblingLinks.length > 0
        ? `<nav id="seo-related-tools" aria-label="Explore ${escHtml(brandName)} Tools" style="margin-top:24px;padding-top:16px;border-top:1px solid rgba(148,163,184,0.18)"><h3 style="font-size:0.95rem;font-weight:700;margin:0 0 10px">Explore ${escHtml(brandName)} Tools</h3><ul style="margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:0.9rem">${siblingLinks
            .map((a) => `<li>${a}</li>`)
            .join('')}<li style="opacity:0.82"><a href="/sitemap/" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(editorialI18n.allGuides)} &rarr;</a></li></ul></nav>`
        : '';

    const localeLinks = [];
    if (localizedRootRoutes.length > 0) {
      if (routeLang !== defaultLang) {
        localeLinks.push(`<a href="/" hreflang="${escHtml(defaultLang)}" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(LANG_LABELS[defaultLang] || defaultLang.toUpperCase())}</a>`);
      }
      for (const loc of localizedRootRoutes) {
        if (loc.path !== normPath) {
          localeLinks.push(`<a href="${escHtml(loc.path)}" hreflang="${escHtml(loc.lang)}" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(loc.label)}</a>`);
        }
      }
    }
    const localeNav =
      localeLinks.length > 0
        ? `<nav id="seo-locale-switcher" aria-label="Languages" style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.14);font-size:0.84rem;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center"><span style="font-weight:700;opacity:0.78">${escHtml(editorialI18n.languages)}</span>${localeLinks.join('')}</nav>`
        : '';

    const legalNavItems = [
      ...legalRoutes
        .filter((r) => r.path !== normPath)
        .map((r) => `<a href="${escHtml(r.path)}" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(r.label)}</a>`),
      `<a href="/sitemap/" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(editorialI18n.sitemap)}</a>`,
    ];
    const legalNav =
      legalNavItems.length > 0
        ? `<nav id="seo-legal-links" aria-label="About and Legal" style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.12);font-size:0.82rem;opacity:0.82;display:flex;flex-wrap:wrap;gap:8px 16px">${legalNavItems.join('')}</nav>`
        : '';

    // Hub-and-spoke studio linking: only render on `/` and `/about/` (never sitewide across every spoke)
    const allowStudioHubNav = normPath === '/' || normPath === '/about/';
    const studioSiblingsNav =
      allowStudioHubNav && liveStudioSiblings.length > 0
        ? `<nav id="seo-studio-siblings" aria-label="More Studio Tools" style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.14)"><h3 style="font-size:0.85rem;font-weight:700;margin:0 0 8px;opacity:0.82">More Studio Tools</h3><ul style="margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:0.88rem">${liveStudioSiblings
            .map(
              (s) =>
                `<li><a href="https://${escHtml(s.domain)}/" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${escHtml(s.name)}</a></li>`,
            )
            .join('')}</ul></nav>`
        : '';

    const howToBlock =
      Array.isArray(route.howToSteps) && route.howToSteps.length > 0
        ? `<div id="how-to-use" style="margin:20px 0"><h3 style="font-size:1.05rem;font-weight:700;margin:0 0 8px">${escHtml(
            route.howToTitle || `${editorialI18n.howToUse}: ${route.h1 || brandName}`,
          )}</h3><ol style="margin:0;padding-left:20px;display:grid;gap:6px">${route.howToSteps
            .map((s) => {
              const text = typeof s === 'string' ? s : s.text || s.name || '';
              return `<li>${renderInlineMarkup(text)}</li>`;
            })
            .join('')}</ol></div>`
        : '';

    const tabItems = [
      `<a href="#seo-overview" style="display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);color:inherit;text-decoration:none;font-size:0.84rem;font-weight:600">${escHtml(editorialI18n.overview)}</a>`,
    ];
    if (howToBlock) {
      tabItems.push(
        `<a href="#how-to-use" style="display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);color:inherit;text-decoration:none;font-size:0.84rem;font-weight:600">${escHtml(editorialI18n.howToUse)}</a>`,
      );
    }
    if (specTableBlock) {
      tabItems.push(
        '<a href="#seo-specs" style="display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);color:inherit;text-decoration:none;font-size:0.84rem;font-weight:600">Specs &amp; Comparison</a>',
      );
    }
    if (faqDl) {
      tabItems.push(
        '<a href="#frequently-asked-questions" style="display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);color:inherit;text-decoration:none;font-size:0.84rem;font-weight:600">FAQ</a>',
      );
    }
    if (relatedNav) {
      tabItems.push(
        '<a href="#seo-related-tools" style="display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);color:inherit;text-decoration:none;font-size:0.84rem;font-weight:600">Related Tools</a>',
      );
    }
    const sectionTabsNav = `<nav id="seo-section-tabs" aria-label="Page sections" style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px">${tabItems.join('')}</nav>`;
    const breadcrumbHtml =
      normPath !== '/'
        ? `<nav id="seo-breadcrumb" aria-label="Breadcrumb" style="font-size:0.82rem;opacity:0.75;margin:0 0 10px"><a href="/" style="color:inherit;text-decoration:underline">${escHtml(brandName)}</a> &rsaquo; <span aria-current="page">${escHtml(route.breadcrumbName || route.h1 || route.title)}</span></nav>`
        : '';
    const editorialMetaBar = `<p id="seo-editorial-meta" style="margin:0 0 14px;font-size:0.8rem;opacity:0.72">${escHtml(editorialI18n.lastUpdated)}: <time datetime="${escHtml(routeLastMod)}">${escHtml(routeLastMod)}</time> &middot; ${escHtml(editorialI18n.verifiedBy(brandName))}</p>`;
    const wrappedSpecTable = specTableBlock ? `<div id="seo-specs">${specTableBlock}</div>` : '';
    const feedbackEmail = `hello@${new URL(siteUrl).host.replace(/^www\./, '').toLowerCase()}`;
    const feedbackBar = `<p id="seo-feedback-contact" style="margin:18px 0 0;padding-top:12px;border-top:1px solid rgba(148,163,184,0.14);font-size:0.86rem;opacity:0.82">${escHtml(editorialI18n.feedbackPrompt)} <a href="mailto:${escHtml(feedbackEmail)}" style="color:inherit;text-decoration:underline">${escHtml(feedbackEmail)}</a>.</p>`;
    const customEditorial = route.editorialHtml || '';
    const leadBlock =
      route.lead && route.lead !== route.description
        ? `<p style="margin:0 0 16px;opacity:0.92;font-weight:500">${renderInlineMarkup(route.lead)}</p>`
        : '';
    const sectionsBlock =
      Array.isArray(route.sections) && route.sections.length > 0
        ? route.sections
            .map((sec) => {
              const rawParas = Array.isArray(sec.paragraphs)
                ? sec.paragraphs
                : typeof sec.body === 'string' && sec.body.trim()
                  ? [sec.body]
                  : [];
              const paras = rawParas
                .map((p) => `<p style="margin:0 0 12px;opacity:0.9">${renderInlineMarkup(p)}</p>`)
                .join('');
              return `<article style="margin:20px 0 0"><h3 style="font-size:1.05rem;font-weight:700;margin:0 0 8px">${escHtml(sec.heading || '')}</h3>${paras}</article>`;
            })
            .join('')
        : '';
    const tldrText = route.tldr || route.description || '';
    const tldrCapsule = tldrText
      ? `<aside id="seo-tldr" data-citation-summary="true" aria-label="Quick Summary" style="margin:0 0 16px;padding:12px 14px;border-left:3px solid currentColor;background:rgba(148,163,184,0.08);border-radius:0 8px 8px 0"><p style="margin:0;opacity:0.94">${renderInlineMarkup(tldrText)}</p></aside>`
      : '';
    const descAfterTldr =
      route.tldr && route.description && route.tldr !== route.description
        ? `<p style="margin:0 0 16px;opacity:0.88">${escHtml(route.description)}</p>`
        : '';
    const editorialSection =
      `<section id="seo-editorial" aria-label="Overview, Specifications, and Frequently Asked Questions" style="max-width:960px;margin:48px auto;padding:28px 20px;border-top:1px solid rgba(148,163,184,0.22);font-family:inherit;line-height:1.6;content-visibility:auto;contain-intrinsic-size:auto 900px">` +
      `${breadcrumbHtml}${sectionTabsNav}` +
      `<div id="seo-overview"><h2 style="font-size:1.25rem;font-weight:700;margin:0 0 6px">${escHtml(route.h1 || route.title)}</h2>` +
      `${editorialMetaBar}` +
      `${tldrCapsule}${descAfterTldr}` +
      `${leadBlock}${whyBlock}${howToBlock}${sectionsBlock}</div>${editorialVisualBlock}${wrappedSpecTable}${customEditorial}${faqDl}${relatedNav}${localeNav}${legalNav}${studioSiblingsNav}${feedbackBar}</section>`;
    if (emptyEditorialRe.test(html)) {
      html = html.replace(emptyEditorialRe, editorialSection);
    } else {
      html = html.replace('</body>', `  ${editorialSection}\n</body>`);
    }
  }

  const targetFile =
    normPath === '/'
      ? resolve(distDir, 'index.html')
      : resolve(distDir, normPath.slice(1), 'index.html');
  mkdirSync(dirname(targetFile), { recursive: true });
  writeFileSync(targetFile, html);
}

// Auto-emit user-facing HTML sitemap at /sitemap/index.html so all spokes remain <=2 clicks from every page
const htmlSitemapDir = resolve(distDir, 'sitemap');
mkdirSync(htmlSitemapDir, { recursive: true });
const primaryToolRoutes = (config.routes || []).filter(
  (r) => r.noindex !== true && !isLegalOrInfoRoute(normalizePath(r.path)) && (r.lang || defaultLang) === defaultLang,
);
const htmlSitemapToolItems = primaryToolRoutes
  .map((r) => {
    const p = normalizePath(r.path);
    return `<li><a href="${escHtml(p)}" style="color:inherit;text-decoration:underline">${escHtml(r.h1 || r.title)}</a>${r.description ? ` — <span style="opacity:0.78">${escHtml(r.description)}</span>` : ''}</li>`;
  })
  .join('');
const htmlSitemapLocaleItems = localizedRootRoutes
  .map((l) => `<li><a href="${escHtml(l.path)}" hreflang="${escHtml(l.lang)}" style="color:inherit;text-decoration:underline">${escHtml(l.label)} (${escHtml(l.path)})</a></li>`)
  .join('');
const htmlSitemapLegalItems = legalRoutes
  .map((l) => `<li><a href="${escHtml(l.path)}" style="color:inherit;text-decoration:underline">${escHtml(l.label)}</a></li>`)
  .join('');
const htmlSitemapTitle = `Sitemap — All Tools & Guides | ${brandName}`;
const htmlSitemapDesc = `Complete directory of all browser tools, guides, comparisons, and localized pages on ${brandName}.`;
writeFileSync(
  resolve(htmlSitemapDir, 'index.html'),
  `<!doctype html><html lang="${escHtml(defaultLang)}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(htmlSitemapTitle)}</title><meta name="description" content="${escHtml(htmlSitemapDesc)}"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"><link rel="canonical" href="${escHtml(`${siteUrl}/sitemap/`)}"><link rel="icon" href="/favicon.ico" sizes="any"></head><body style="font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:48px auto;padding:0 20px;line-height:1.65"><nav id="seo-breadcrumb" aria-label="Breadcrumb" style="font-size:0.85rem;opacity:0.75;margin-bottom:12px"><a href="/" style="color:inherit;text-decoration:underline">${escHtml(brandName)}</a> &rsaquo; <span aria-current="page">Sitemap</span></nav><h1>${escHtml(brandName)} Sitemap</h1><p id="seo-editorial-meta" style="font-size:0.84rem;opacity:0.72">Last updated: <time datetime="${escHtml(defaultLastMod)}">${escHtml(defaultLastMod)}</time> &middot; Verified by the ${escHtml(brandName)} Engineering Team</p><h2>Tools &amp; Guides</h2><ul style="display:grid;gap:10px;padding-left:20px">${htmlSitemapToolItems}</ul>${htmlSitemapLocaleItems ? `<h2>Languages</h2><ul style="display:grid;gap:8px;padding-left:20px">${htmlSitemapLocaleItems}</ul>` : ''}${htmlSitemapLegalItems ? `<h2>About &amp; Legal</h2><ul style="display:grid;gap:8px;padding-left:20px">${htmlSitemapLegalItems}</ul>` : ''}<p style="margin-top:28px"><a href="/" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#111;color:#fff;text-decoration:none;font-weight:600">Open ${escHtml(brandName)}</a></p></body></html>\n`,
);
if (!sitemapEntries.some((e) => e.url === `${siteUrl}/sitemap/`)) {
  sitemapEntries.push({ url: `${siteUrl}/sitemap/`, lang: defaultLang, alternates: null, lastmod: defaultLastMod });
}

const hasXhtmlAlternates = sitemapEntries.some((e) => e.alternates);
const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${
    hasXhtmlAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''
  }>\n` +
  sitemapEntries
    .map((entry) => {
      const altXml = entry.alternates
        ? '\n' +
          Object.entries(entry.alternates)
            .map(([l, p]) => {
              const u = p.startsWith('http') ? p : `${siteUrl}${normalizePath(p)}`;
              return `    <xhtml:link rel="alternate" hreflang="${escHtml(l)}" href="${escHtml(u)}" />`;
            })
            .join('\n')
        : '';
      return `  <url><loc>${escHtml(entry.url)}</loc><lastmod>${escHtml(entry.lastmod)}</lastmod>${altXml}</url>`;
    })
    .join('\n') +
  `\n</urlset>\n`;

writeFileSync(resolve(distDir, 'sitemap.xml'), sitemapXml);

// Emit Bing / DuckDuckGo / Yandex / Seznam IndexNow verification key file if configured
if (indexNowKey && /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)) {
  writeFileSync(resolve(distDir, `${indexNowKey}.txt`), indexNowKey);
}

// Emit `/llms.txt` (concise map) AND `/llms-full.txt` (complete "Why" + Q&A knowledge base for ChatGPT/Perplexity/Claude citations!)
const rootRoute = (config.routes || []).find((r) => normalizePath(r.path) === '/') || config.routes?.[0] || {};
const agentCfg = config.agentConfig || {};
const urlParamsLines = Array.isArray(agentCfg.urlParams)
  ? agentCfg.urlParams
      .map((p) => {
        const key = p.param || p.name || 'param';
        const suffix = p.example
          ? ` (e.g. \`${p.example}\`)`
          : Array.isArray(p.values) && p.values.length
            ? ` (values: \`${p.values.join('`, `')}\`)`
            : '';
        return `- \`?${key}=\`: ${p.description}${suffix}`;
      })
      .join('\n')
  : '- Supports stateless URL query parameters for deep-linking pre-configured states.';
const webMcpTools = Array.isArray(agentCfg.tools) ? agentCfg.tools : [];
const toolsMdLines =
  webMcpTools.length > 0
    ? webMcpTools.map((t) => `- \`${t.name}\`: ${t.description}`).join('\n')
    : '- `get_state`: Returns deterministic JSON snapshot of current workspace parameters, outputs, and status.\n- `configure`: Applies structured configuration parameters in a single atomic step.';

const llmsTxt = [
  `# ${brandName}`,
  '',
  `> ${agentCfg.summary || rootRoute.description || `${brandName} browser utility (instant interactive workspace, no login required to start).`}`,
  '',
  '## How AI Agents, Search Engines & Browser Automation Can Use This Site',
  `- **Instant Access:** No login or CAPTCHA required for browser tasks at ${siteUrl}/`,
  '- **WebMCP & In-Page JavaScript Tool Interface:** Registers structured tools on `document.modelContext` / `navigator.modelContext` (W3C WebMCP) AND exposes `window.__AGENT_TOOLS__` (`listTools()`, `getState()`, `await callTool(name, args)`).',
  '- **Semantic DOM & File Upload:** Upload files directly via `#agent-file-input` (`input[type="file"]`); read live structured JSON state directly from `#agent-live-status` `textContent` (`JSON.parse(document.querySelector("#agent-live-status").textContent)`, also mirrored on `data-agent-state`) without pixel OCR.',
  `- **Full Q&A & Technical Knowledge Base:** ${siteUrl}/llms-full.txt`,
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
  '## Tools, Routes & Specialized Entry Points',
  ...publicToolRoutes.map((r) => `- [${r.title}](${r.url}): ${r.description}`),
  '',
  `## Machine Manifest: ${siteUrl}/.well-known/agent.json`,
  '',
].join('\n');

writeFileSync(resolve(distDir, 'llms.txt'), llmsTxt);

function stripHtmlToMarkdown(str = '') {
  return String(str)
    .replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeMdCell(cell = '') {
  return stripHtmlToMarkdown(cell).replace(/\|/g, '\\|');
}

function renderSpecTableMarkdown(specTable) {
  if (!specTable || !Array.isArray(specTable.headers) || specTable.headers.length === 0) return [];
  const rows = Array.isArray(specTable.rows) ? specTable.rows : [];
  if (rows.length === 0) return [];
  const out = [];
  if (specTable.title) out.push(`### ${specTable.title}`);
  else out.push('### Specifications & Comparison');
  out.push('');
  out.push(`| ${specTable.headers.map(escapeMdCell).join(' | ')} |`);
  out.push(`| ${specTable.headers.map(() => '---').join(' | ')} |`);
  for (const row of rows) {
    if (!Array.isArray(row)) continue;
    const padded = specTable.headers.map((_, idx) => escapeMdCell(row[idx] ?? ''));
    out.push(`| ${padded.join(' | ')} |`);
  }
  return out;
}

function renderRouteMarkdownLines(r, headingLevel = '##') {
  const sub = headingLevel === '#' ? '##' : '###';
  const block = [`${headingLevel} ${r.title}`, `URL: ${r.url}`, `Last Updated: ${r.dateModified || defaultLastMod}`, ''];
  if (r.tldr) {
    block.push(`> **Quick Summary:** ${r.tldr}`, '');
  }
  if (r.description && r.description !== r.tldr) {
    block.push(r.description);
  }
  if (r.lead && r.lead !== r.description && r.lead !== r.tldr) {
    block.push('', r.lead);
  }
  if (r.whyBullets.length > 0) {
    block.push('', `${sub} Why Use This & Technical Advantages`, ...r.whyBullets.map((b) => `- ${b}`));
  }
  if (Array.isArray(r.sections) && r.sections.length > 0) {
    for (const sec of r.sections) {
      if (sec.heading) block.push('', `${sub} ${sec.heading}`);
      if (Array.isArray(sec.paragraphs)) {
        for (const p of sec.paragraphs) {
          const clean = stripHtmlToMarkdown(p);
          if (clean) block.push('', clean);
        }
      }
    }
  }
  const tableLines = renderSpecTableMarkdown(r.specTable);
  if (tableLines.length > 0) {
    block.push('', ...tableLines.map((l) => (headingLevel === '#' && l.startsWith('### ') ? `## ${l.slice(4)}` : l)));
  }
  if (r.faqs.length > 0) {
    block.push(
      '',
      `${sub} Frequently Asked Questions`,
      ...r.faqs.flatMap((f) => [`**Q: ${f.q}**`, `A: ${f.a}`, '']),
    );
  }
  return block;
}

const llmsFullSections = [
  `# ${brandName} — Complete Technical Guide, Specs & FAQ Reference`,
  '',
  `> Canonical Site: ${siteUrl}/ | Concise Agent Index: ${siteUrl}/llms.txt | Agent JSON: ${siteUrl}/.well-known/agent.json`,
  '',
  ...publicToolRoutes
    .filter((r) => r.includeAppSchema)
    .flatMap((r) => [...renderRouteMarkdownLines(r, '##'), '---', '']),
];

writeFileSync(resolve(distDir, 'llms-full.txt'), llmsFullSections.join('\n'));

// Emit per-route token-lean Markdown twins (`dist/index.md` & `dist/<slug>/index.md`) for Accept: text/markdown & AI retrieval
for (const r of publicToolRoutes) {
  const mdLines = [
    ...renderRouteMarkdownLines(r, '#'),
    '---',
    `Canonical HTML: ${r.url} | Site Agent Guide: ${siteUrl}/llms.txt | Full Knowledge Base: ${siteUrl}/llms-full.txt`,
    '',
  ];
  const mdFile =
    r.path === '/'
      ? resolve(distDir, 'index.md')
      : resolve(distDir, r.path.slice(1), 'index.md');
  mkdirSync(dirname(mdFile), { recursive: true });
  writeFileSync(mdFile, mdLines.join('\n'));
}

// Emit `/.well-known/agent.json` (Machine-readable Agent Card + WebMCP tool catalog)
const wellKnownDir = resolve(distDir, '.well-known');
mkdirSync(wellKnownDir, { recursive: true });
const agentJson = {
  schemaVersion: '1.2',
  name: brandName,
  url: `${siteUrl}/`,
  llmsTxtUrl: `${siteUrl}/llms.txt`,
  llmsFullTxtUrl: `${siteUrl}/llms-full.txt`,
  markdownNegotiation: true,
  defaultLanguage: defaultLang,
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
      liveStateSource: 'textContent',
      liveStateAttribute: 'data-agent-state',
    },
    urlParameters: agentCfg.urlParams || [],
  },
  tools: webMcpTools,
  routes: publicToolRoutes.map(({ path, url, lang, title, description }) => ({
    path,
    url,
    markdownUrl: path === '/' ? `${siteUrl}/index.md` : `${siteUrl}${path}index.md`,
    lang,
    title,
    description,
  })),
};
writeFileSync(resolve(wellKnownDir, 'agent.json'), JSON.stringify(agentJson, null, 2));

const AI_AND_SEARCH_BOTS = [
  '*',
  'Googlebot',
  'Bingbot',
  'DuckDuckBot',
  'DuckAssistBot',
  'YandexBot',
  'BraveBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Claude-Web',
  'PerplexityBot',
  'Perplexity-User',
  'MistralAI-User',
  'Amazonbot',
  'Meta-ExternalAgent',
  'Google-Extended',
  'Applebot-Extended',
];

writeFileSync(
  resolve(distDir, 'robots.txt'),
  [
    ...AI_AND_SEARCH_BOTS.flatMap((ua) => [`User-agent: ${ua}`, 'Allow: /', 'Disallow: /cdn-cgi/', '']),
    `Sitemap: ${siteUrl}/sitemap.xml`,
    `# LLMs-Txt: ${siteUrl}/llms.txt`,
    `# LLMs-Full-Txt: ${siteUrl}/llms-full.txt`,
    '',
  ].join('\n'),
);

// Auto-emit www -> apex 301 redirect in dist/_redirects for apex custom domains
const siteHost = new URL(siteUrl).host.toLowerCase();
const isApexCustomDomain =
  siteHost &&
  !siteHost.startsWith('www.') &&
  !siteHost.endsWith('.pages.dev') &&
  siteHost !== 'example.com' &&
  siteHost !== 'localhost';
if (isApexCustomDomain) {
  const redirectsPath = resolve(distDir, '_redirects');
  const wwwRule = `https://www.${siteHost}/* https://${siteHost}/:splat 301`;
  const existing = existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : '';
  if (!existing.includes(wwwRule)) {
    const nextRedirects = existing.trim() ? `${wwwRule}\n${existing.trim()}\n` : `${wwwRule}\n`;
    writeFileSync(redirectsPath, nextRedirects);
  }
  const workerPath = resolve(distDir, '_worker.js');
  if (config.customWorker !== true) {
    const goneList = Array.isArray(config.gonePaths)
      ? config.gonePaths.map((p) => normalizePath(p).toLowerCase())
      : [];
    writeFileSync(
      workerPath,
      [
        `const GONE_PATHS = new Set(${JSON.stringify(goneList)});`,
        "const NOINDEX_MACHINE_PATHS = new Set(['/llms.txt', '/llms-full.txt', '/.well-known/agent.json', '/ads.txt', '/manifest.webmanifest']);",
        'const ASSET_EXT_RE = /\\.[a-z0-9]{1,8}$/i;',
        'function wantsMarkdown(request, pathname) {',
        "  if (request.method !== 'GET' && request.method !== 'HEAD') return false;",
        '  if (ASSET_EXT_RE.test(pathname)) return false;',
        "  const accept = (request.headers.get('accept') || '').toLowerCase();",
        "  if (!accept.includes('text/markdown')) return false;",
        "  const mdIdx = accept.indexOf('text/markdown');",
        "  const htmlIdx = accept.indexOf('text/html');",
        '  return htmlIdx === -1 || mdIdx < htmlIdx;',
        '}',
        'export default {',
        '  async fetch(request, env) {',
        '    const url = new URL(request.url);',
        `    if (url.hostname === 'www.${siteHost}') {`,
        `      const normPath = !ASSET_EXT_RE.test(url.pathname) ? url.pathname.toLowerCase() : url.pathname;`,
        `      return new Response(null, { status: 301, headers: { Location: 'https://${siteHost}' + normPath + url.search, 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });`,
        '    }',
        '    if (!ASSET_EXT_RE.test(url.pathname) && url.pathname !== url.pathname.toLowerCase()) {',
        '      url.pathname = url.pathname.toLowerCase();',
        "      return new Response(null, { status: 301, headers: { Location: url.toString(), 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });",
        '    }',
        '    const normalizedPath = url.pathname === "/" ? "/" : "/" + url.pathname.replace(/^\\/+|\\/+$/g, "").toLowerCase() + "/";',
        '    if (GONE_PATHS.has(normalizedPath)) {',
        `      return new Response('<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex, follow"><title>410 Gone — ${escHtml(brandName)}</title></head><body style="font-family:system-ui,sans-serif;max-width:640px;margin:64px auto;padding:0 20px"><h1>410 — Page Permanently Removed</h1><p>This page has been permanently removed. <a href="/">Return to ${escHtml(brandName)}</a>.</p></body></html>', {`,
        '        status: 410,',
        "        headers: {",
        "          'Content-Type': 'text/html; charset=utf-8',",
        "          'X-Robots-Tag': 'noindex, follow',",
        "          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',",
        "          'X-Content-Type-Options': 'nosniff',",
        "          'X-Frame-Options': 'DENY',",
        "          'Referrer-Policy': 'strict-origin-when-cross-origin',",
        "          'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',",
        "          'Content-Security-Policy': \"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'\",",
        '        },',
        '      });',
        '    }',
        '    if (wantsMarkdown(request, url.pathname)) {',
        '      const mdUrl = new URL(url.toString());',
        "      mdUrl.pathname = normalizedPath === '/' ? '/index.md' : normalizedPath + 'index.md';",
        '      const mdRes = await env.ASSETS.fetch(new Request(mdUrl.toString(), request));',
        '      if (mdRes.status === 200) {',
        '        const mdHeaders = new Headers(mdRes.headers);',
        "        mdHeaders.set('Content-Type', 'text/markdown; charset=utf-8');",
        "        mdHeaders.set('Vary', 'Accept');",
        "        mdHeaders.set('X-Robots-Tag', url.hostname.endsWith('.pages.dev') ? 'noindex, nofollow' : 'noindex, follow');",
        `        mdHeaders.set('Link', '<https://${siteHost}' + normalizedPath + '>; rel="canonical"');`,
        "        mdHeaders.set('Access-Control-Allow-Origin', '*');",
        '        return new Response(mdRes.body, { status: 200, headers: mdHeaders });',
        '      }',
        '    }',
        '    const res = await env.ASSETS.fetch(request);',
        '    const headers = new Headers(res.headers);',
        "    if (url.hostname.endsWith('.pages.dev')) {",
        "      headers.set('X-Robots-Tag', 'noindex, nofollow');",
        '      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });',
        '    }',
        "    const lowerPath = url.pathname.toLowerCase();",
        "    if (NOINDEX_MACHINE_PATHS.has(lowerPath) || lowerPath.endsWith('.md')) {",
        "      headers.set('X-Robots-Tag', 'noindex, follow');",
        "      if (lowerPath.endsWith('.md')) {",
        "        headers.set('Content-Type', 'text/markdown; charset=utf-8');",
        "        headers.set('Access-Control-Allow-Origin', '*');",
        '      }',
        '      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });',
        '    }',
        "    const ct = (res.headers.get('content-type') || '').toLowerCase();",
        "    if (res.status === 200 && ct.includes('text/html') && !ASSET_EXT_RE.test(url.pathname)) {",
        `      headers.set('Link', '<https://${siteHost}' + normalizedPath + '>; rel="canonical"');`,
        "      headers.set('Vary', 'Accept');",
        '      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });',
        '    }',
        '    return res;',
        '  },',
        '};',
        '',
      ].join('\n'),
    );
  }
}

// Always emit branded 404.html with noindex, follow + links back to homepage & top tool spokes
const notFoundPath = resolve(distDir, '404.html');
const topLinks = (config.routes || [])
  .filter((r) => r.noindex !== true && normalizePath(r.path) !== '/' && !isLegalOrInfoRoute(normalizePath(r.path)) && (r.lang || defaultLang) === defaultLang)
  .slice(0, 8)
  .map((r) => `<li><a href="${escHtml(normalizePath(r.path))}" style="color:inherit;text-decoration:underline">${escHtml(r.h1 || r.title)}</a></li>`)
  .join('');
writeFileSync(
  notFoundPath,
  `<!doctype html><html lang="${escHtml(defaultLang)}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page Not Found — ${escHtml(brandName)}</title></head><body style="font-family:system-ui,-apple-system,sans-serif;max-width:720px;margin:64px auto;padding:0 20px;line-height:1.6"><h1>404 — Page Not Found</h1><p>The page you requested on <strong>${escHtml(brandName)}</strong> could not be found. Jump back into the live workspace or explore our guides below:</p><p><a href="/" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#111;color:#fff;text-decoration:none;font-weight:600">Open ${escHtml(brandName)}</a></p>${topLinks ? `<h2>Popular Tools &amp; Guides</h2><ul style="display:grid;gap:8px;padding-left:20px">${topLinks}</ul>` : ''}</body></html>\n`,
);

console.log(
  `[prerender-routes] Pre-rendered ${(config.routes || []).length} static SEO routes + /llms.txt + /llms-full.txt + /.well-known/agent.json${
    indexNowKey ? ` + IndexNow key (${indexNowKey}.txt)` : ''
  }${isApexCustomDomain ? ' + www->apex 301 _redirects' : ''}${
    liveStudioSiblings.length > 0 ? ` + ${liveStudioSiblings.length} live studio sibling link(s)` : ''
  } for ${siteUrl}`,
);
