#!/usr/bin/env node
/**
 * check-brand-availability.mjs — Automated Studio Brand & Multi-TLD Domain Availability Gate.
 *
 * Enforces the studio's 1:1 Brand = Domain = App Slug rule BEFORE scaffolding any app:
 *  1. REQUIRED: Exact `<slug>.com` MUST be unregistered (HTTP 404 from Verisign RDAP).
 *  2. REQUIRED: Checks secondary TLDs (`.net`, `.org`, `.co`, `.dev`, `.app`, `.io`) via RDAP/DNS
 *     so active competitors (like `browserkit.app`) are caught before naming.
 *  3. REQUIRED: Zero slug/domain collisions in `reels-factory/src/products/product-registry.json`
 *     or `web-apps/apps/`.
 *  4. OPTIONAL: Outputs suggested Instagram handle (`@<slug>`) for quick manual verification in IG app.
 *
 * Usage:
 *   node scripts/check-brand-availability.mjs crispwebtools sweeppdf
 *   node scripts/check-brand-availability.mjs crispwebtools --strict-all-tlds
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillsRepo = resolve(__dirname, '..');
const registryPath = resolve(skillsRepo, 'reels-factory/src/products/product-registry.json');
const webAppsDirs = [
  resolve(skillsRepo, '../web-apps/apps'),
  resolve(process.env.HOME || '', 'repos/web-apps/apps'),
];

const SECONDARY_TLDS = ['net', 'org', 'co', 'dev', 'app', 'io'];
const RDAP_ENDPOINTS = {
  com: (d) => `https://rdap.verisign.com/com/v1/domain/${d}`,
  net: (d) => `https://rdap.verisign.com/net/v1/domain/${d}`,
  org: (d) => `https://rdap.publicinterestregistry.org/rdap/domain/${d}`,
  dev: (d) => `https://pubapi.registry.google/rdap/domain/${d}`,
  app: (d) => `https://pubapi.registry.google/rdap/domain/${d}`,
};

function normalizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\.[a-z]{2,10}$/, '')
    .replace(/[^a-z0-9]/g, '');
}

async function checkRdap(domain, tld) {
  const urlFn = RDAP_ENDPOINTS[tld];
  if (!urlFn) return { status: 'UNSUPPORTED', httpCode: null };
  try {
    const res = await fetch(urlFn(domain), {
      method: 'GET',
      signal: AbortSignal.timeout(6000),
      headers: { Accept: 'application/rdap+json' },
    });
    if (res.status === 404) return { status: 'AVAILABLE', httpCode: 404 };
    if (res.status === 200) return { status: 'TAKEN', httpCode: 200 };
    return { status: 'UNKNOWN', httpCode: res.status };
  } catch {
    return { status: 'UNKNOWN', httpCode: null };
  }
}

function checkDnsNs(domain) {
  try {
    const out = execFileSync('dig', ['+short', 'NS', domain], { encoding: 'utf8', timeout: 4000 }).trim();
    return out ? out.split('\n')[0].trim() : '';
  } catch {
    return '';
  }
}

function loadExistingPortfolioSlugs() {
  const slugs = new Set();
  if (existsSync(registryPath)) {
    try {
      const reg = JSON.parse(readFileSync(registryPath, 'utf8'));
      for (const [k, v] of Object.entries(reg)) {
        slugs.add(normalizeSlug(k));
        if (v?.canonicalDomain) slugs.add(normalizeSlug(v.canonicalDomain));
      }
    } catch {
      // ignore
    }
  }
  for (const dir of webAppsDirs) {
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir)) {
      slugs.add(normalizeSlug(entry));
    }
  }
  return slugs;
}

async function checkCandidate(rawName, existingSlugs, strictAllTlds) {
  const slug = normalizeSlug(rawName);
  const reasons = [];
  const warnings = [];

  if (!slug || slug.length < 4 || slug.length > 24) {
    reasons.push(`Slug "${slug}" must be 4-24 lowercase alphanumeric characters (no hyphens/underscores).`);
  }
  if (existingSlugs.has(slug)) {
    reasons.push(`Slug "${slug}" already exists in studio portfolio (product-registry.json or web-apps/apps/).`);
  }

  const comDomain = `${slug}.com`;
  const comRdap = await checkRdap(comDomain, 'com');
  const comNs = checkDnsNs(comDomain);

  if (comRdap.status !== 'AVAILABLE') {
    reasons.push(`Required .com domain "${comDomain}" is NOT available (RDAP=${comRdap.status}/${comRdap.httpCode || 'err'}${comNs ? `, NS=${comNs}` : ''}).`);
  }

  const tldChecks = {
    com: { domain: comDomain, rdap: comRdap.status, httpCode: comRdap.httpCode, ns: comNs || null },
  };

  for (const tld of SECONDARY_TLDS) {
    const dom = `${slug}.${tld}`;
    const rdap = await checkRdap(dom, tld);
    const ns = checkDnsNs(dom);
    const taken = rdap.status === 'TAKEN' || Boolean(ns);
    tldChecks[tld] = {
      domain: dom,
      rdap: rdap.status,
      httpCode: rdap.httpCode,
      ns: ns || null,
      taken,
    };
    if (taken) {
      const msg = `Secondary domain "${dom}" is already active/taken (rdap=${rdap.status}, ns=${ns || 'none'}).`;
      if (strictAllTlds || tld === 'app' || tld === 'dev') {
        reasons.push(msg);
      } else {
        warnings.push(msg);
      }
    }
  }

  return {
    input: rawName,
    slug,
    passed: reasons.length === 0,
    canonicalMapping: {
      domain: comDomain,
      appFolder: `apps/${slug}`,
      pagesProject: slug,
      optionalInstagramHandle: `@${slug}`,
    },
    reasons,
    warnings,
    tldChecks,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const strictAllTlds = args.includes('--strict-all-tlds');
  const candidates = args.filter((a) => !a.startsWith('--'));

  if (candidates.length === 0) {
    console.error('Usage: node scripts/check-brand-availability.mjs <candidate1> [candidate2 ...] [--strict-all-tlds]');
    process.exit(1);
  }

  const existingSlugs = loadExistingPortfolioSlugs();
  const results = [];
  for (const c of candidates) {
    results.push(await checkCandidate(c, existingSlugs, strictAllTlds));
  }

  const passedList = results.filter((r) => r.passed).map((r) => r.canonicalMapping.domain);
  console.log(
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        strictAllTlds,
        passedCount: passedList.length,
        passedDomains: passedList,
        results,
      },
      null,
      2,
    ),
  );

  process.exit(passedList.length > 0 ? 0 : 2);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
