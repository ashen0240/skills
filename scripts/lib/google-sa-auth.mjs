import { spawnSync } from 'node:child_process';
import { createSign } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..', '..');
const DEFAULT_SA_PATH = join(REPO_ROOT, '.secrets', 'studio-seo-sa.json');

function b64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function resolveServiceAccountPath() {
  const path = process.env.GOOGLE_SA_KEY_PATH || DEFAULT_SA_PATH;
  if (!existsSync(path) && !process.env.GOOGLE_SA_KEY_PATH) {
    spawnSync(process.execPath, [join(REPO_ROOT, 'scripts', 'hydrate-remote.mjs')], {
      stdio: 'inherit',
    });
  }
  if (!existsSync(path)) {
    throw new Error(
      `Missing Google Service Account key at ${path}. Upload studio-seo-sa.json to private Drive _Secrets or set GOOGLE_SA_KEY_PATH.`,
    );
  }
  return path;
}

const tokenCache = new Map();

/**
 * Mints a short-lived Google OAuth2 access token for the given scopes using RS256 JWT assertion.
 * Never logs or returns private key material.
 */
export async function getGoogleSaToken(scopes) {
  const scopeStr = Array.isArray(scopes) ? scopes.join(' ') : String(scopes);
  const cached = tokenCache.get(scopeStr);
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.token;
  }

  const sa = JSON.parse(readFileSync(resolveServiceAccountPath(), 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: scopeStr,
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );

  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${payload}`);
  signer.end();
  const signature = signer
    .sign(sa.private_key, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const assertion = `${header}.${payload}.${signature}`;
  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.access_token) {
    throw new Error(`Google OAuth2 token exchange failed (${res.status}): ${JSON.stringify(json)}`);
  }

  tokenCache.set(scopeStr, {
    token: json.access_token,
    expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000,
  });
  return json.access_token;
}
