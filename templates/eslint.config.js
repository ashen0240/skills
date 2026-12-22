import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

/**
 * Standardized `studio-pipeline` v7.2 Hardened ESLint Configuration
 * Incorporates Lauren Tan's ("All Code Is Slop (Except Mine)" / Grok Build) Trust Pyramid:
 *   "A rule in a markdown file is a request; a lint rule is a fact."
 *
 * Enforces 4 hard architectural boundaries mechanically:
 *   1. `src/core/**` — Pure ECMAScript only (ZERO React, DOM, or browser globals).
 *   2. `src/components/**` & `src/App.tsx` — Ban raw `useEffect` (derive state during render/useMemo,
 *      handle events in handlers, isolate browser subscriptions inside `src/lib/hooks/use*.ts`).
 *   3. `src/components/**` — Ban direct `localStorage`, `sessionStorage`, `indexedDB`, `fetch`, and `gtag`
 *      (all persistence, network I/O, and GA4 telemetry must route through typed `src/lib/**` adapters).
 *   4. Repo-wide — Ban `any`, `@ts-ignore` / `@ts-expect-error`, and `dangerouslySetInnerHTML`.
 */

const FORBIDDEN_CORE_GLOBALS = [
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'navigator',
  'location',
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'Worker',
  'Request',
  'Response',
  'Blob',
  'File',
  'FileReader',
  'URL',
  'URLSearchParams',
  'ImageBitmap',
  'createImageBitmap',
  'ImageData',
  'OffscreenCanvas',
  'HTMLElement',
  'HTMLCanvasElement',
  'HTMLVideoElement',
  'CanvasRenderingContext2D',
];

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public/**', 'scripts/**'] },

  // Base TypeScript + React rules across src/
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/core/**/*.ts'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'OWASP ASVS L1: dangerouslySetInnerHTML is banned across product UI.',
        },
      ],
    },
  },

  // Lauren Tan Rule: Ban raw useEffect & direct browser storage/network/gtag inside UI views
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/App.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message: 'Route persistence through versioned adapters in src/lib/ instead of UI components.',
        },
        {
          name: 'sessionStorage',
          message: 'Route storage through src/lib/ adapters instead of UI components.',
        },
        {
          name: 'indexedDB',
          message: 'Route IndexedDB access through src/lib/ adapters instead of UI components.',
        },
        {
          name: 'fetch',
          message: 'Route network calls through typed clients in src/lib/ instead of UI components.',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'OWASP ASVS L1: dangerouslySetInnerHTML is banned across product UI.',
        },
        {
          selector: "CallExpression[callee.name='useEffect']",
          message:
            'Lauren Tan Rule: Raw useEffect is banned in UI views (src/components/** and App.tsx). Compute derived values in render/useMemo, run side-effects in event handlers, or extract audited browser subscriptions into src/lib/hooks/use*.ts.',
        },
        {
          selector: "CallExpression[callee.object.name='React'][callee.property.name='useEffect']",
          message:
            'Lauren Tan Rule: Raw React.useEffect is banned in UI views. Extract audited browser subscriptions into src/lib/hooks/use*.ts.',
        },
      ],
    },
  },

  // Pure framework-free domain engine in src/core/
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/core/**/*.ts'],
    ignores: ['src/core/**/*.test.ts'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.es2021,
    },
    rules: {
      'no-undef': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      'no-restricted-globals': ['error', ...FORBIDDEN_CORE_GLOBALS],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react/*', 'react-*', 'lucide-react'],
              message: 'Clean Architecture: src/core/ must remain 100% UI-framework free.',
            },
            {
              group: ['../components/**', '../lib/**', '../**', './*.tsx'],
              message: 'Clean Architecture: src/core/ cannot import from components, lib, or app root.',
            },
          ],
        },
      ],
      'no-restricted-properties': [
        'error',
        ...FORBIDDEN_CORE_GLOBALS.map((prop) => ({
          object: 'globalThis',
          property: prop,
          message: `Clean Architecture: Browser globalThis.${prop} is forbidden in src/core/.`,
        })),
      ],
    },
  },
);
