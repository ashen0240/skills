/**
 * Canonical Studio GA4-Only Observability & Zero-PII Telemetry Module
 * Standard version: studio-pipeline v7.24 (EEA/UK/CH Consent Mode v2 + stealth-headless is_bot)
 *
 * Covers all 9 post-launch studio questions in a single GA4 property ($0/mo, zero extra SDKs):
 *  1. Traffic & Acquisition (GA4 + native GSC link; pair with Cloudflare Edge for ad-block delta)
 *  2. Activation Funnel (`app_open` -> `input_loaded` -> `feature_used` -> `output_exported`)
 *  3. Feature Engagement (`feature_used` with enumerated `feature_name` + `ms_to_first_action`)
 *  4. Feature Discovery & UX Friction (`ui_friction`: rage_click, dead_click, panel_abandoned, search_zero_results)
 *  5. Handled & Uncaught Errors (`feature_error` + 3-tier zero-PII `exception`)
 *  6. Real-User Core Web Vitals (`web_vital`: LCP, INP, CLS via native PerformanceObserver)
 *  7. Device / Browser / WebView Readiness (`viewport_class`, `is_webview`)
 *  8. Portfolio Flywheel & Retention (`sibling_link_clicked` auto-tracked across studio .com domains)
 *  9. Consent & Ad Readiness (Consent Mode v2 defaults + `consent_updated`)
 */

export type StudioEventName =
  | 'app_open'
  | 'input_loaded'
  | 'feature_used'
  | 'output_exported'
  | 'feature_error'
  | 'ui_friction'
  | 'web_vital'
  | 'sibling_link_clicked'
  | 'consent_updated'
  | 'exception';

export type StudioInputSource =
  | 'upload'
  | 'drop'
  | 'paste'
  | 'sample'
  | 'url'
  | 'search'
  | 'manual';

export type StudioFrictionKind =
  | 'rage_click'
  | 'dead_click'
  | 'panel_abandoned'
  | 'search_zero_results';

export type StudioErrorSource =
  | 'error_boundary'
  | 'window_error'
  | 'unhandled_rejection';

export type StudioWebVitalName = 'LCP' | 'INP' | 'CLS';
export type StudioWebVitalRating = 'good' | 'needs_improvement' | 'poor';
export type StudioConsentChoice = 'granted' | 'denied';

type GtagCommand = 'js' | 'config' | 'event' | 'consent';
type ParamValue = string | number | boolean | readonly string[];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: GtagCommand,
      target: string | Date,
      params?: Record<string, ParamValue>,
    ) => void;
  }
}

const STUDIO_SIBLING_DOMAINS = new Set<string>([
  'cleanpagepdf.com',
  'timezonebar.com',
  'safezonecrop.com',
  'splithue.com',
  'crispwebtools.com',
  'mediametascrub.com',
]);

const SAFE_TOKEN_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/i;
const SAFE_ERROR_NAME_RE = /^[A-Za-z][A-Za-z0-9_]{1,36}$/;
const GA_MEASUREMENT_ID_RE = /^G-[A-Z0-9]+$/i;

const MAX_EXCEPTIONS_PER_SESSION = 5;
const MAX_FRICTION_EVENTS_PER_SESSION = 10;
const MAX_FEATURE_ERRORS_PER_SESSION = 15;
const RAGE_CLICK_WINDOW_MS = 1000;
const RAGE_CLICK_THRESHOLD = 3;

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  'details',
  'canvas',
  'video',
  'audio',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="slider"]',
  '[role="combobox"]',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
  '[data-interactive="true"]',
].join(',');

let bootTimestampMs = Date.now();
let inputLoadedTimestampMs: number | null = null;
let firstFeatureTracked = false;
let initialized = false;
let observersInstalled = false;
let exceptionCount = 0;
let frictionCount = 0;
let featureErrorCount = 0;
let webVitalsFlushed = false;
const seenExceptions = new Set<string>();

export interface StudioTelemetryConfig {
  readonly measurementId?: string;
  readonly consentDefault?: StudioConsentChoice;
  readonly disabled?: boolean;
  readonly trackAutoAppOpen?: boolean;
}

const ALLOWED_ATTRIBUTION_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'ref',
]);

export function getStudioMeasurementId(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const raw = (env.VITE_GA4_MEASUREMENT_ID || env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (GA_MEASUREMENT_ID_RE.test(raw)) return raw;
  if (typeof document !== 'undefined') {
    const domId = (document.querySelector('script[data-ga-id]')?.getAttribute('data-ga-id') || '').trim();
    if (GA_MEASUREMENT_ID_RE.test(domId)) return domId;
  }
  return '';
}

export function getQueryStrippedRoute(): string {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  return pathname.length > 80 ? pathname.slice(0, 80) : pathname;
}

export function getQueryStrippedPageLocation(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

export function getAttributionSafePageLocation(): string {
  if (typeof window === 'undefined') return '';
  const base = `${window.location.origin}${window.location.pathname}`;
  if (!window.location.search) return base;
  const incoming = new URLSearchParams(window.location.search);
  const kept = new URLSearchParams();
  for (const [k, v] of incoming.entries()) {
    const key = k.toLowerCase();
    if (ALLOWED_ATTRIBUTION_PARAMS.has(key) && SAFE_TOKEN_RE.test(v)) {
      kept.set(key, v);
    }
  }
  const qs = kept.toString();
  return qs ? `${base}?${qs}` : base;
}

export function detectViewportClass(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 1024 ? 'mobile' : 'desktop';
}

export function detectIsInAppWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (
    /FBAN|FBAV|Instagram|TikTok|BytedanceWebview|Musical\.ly|Line\/|Twitter|X-Client|MicroMessenger|WeChat|Pinterest|LinkedInApp|Snapchat|Slack|WhatsApp|Telegram|Threads|Reddit|Discord|GSA\/|wv\)/i.test(
      ua,
    )
  ) {
    return true;
  }
  if (
    /\b(iPhone|iPad|iPod)\b/i.test(ua) &&
    /AppleWebKit/i.test(ua) &&
    !/Safari\/|CriOS\/|FxiOS\/|EdgiOS\/|OPiOS\//i.test(ua)
  ) {
    return true;
  }
  return false;
}

export function detectIsAutomatedBot(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (navigator.webdriver === true) return true;

  const ua = (navigator.userAgent || '').trim();
  if (/^WhatsApp\//i.test(ua)) {
    return true;
  }
  if (
    /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Selenium|SlimerJS|Cypress|Lighthouse|PageSpeed|GTmetrix|Pingdom|UptimeRobot|StatusCake|DatadogSynthetics|Checkly|Screaming Frog|AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|Bytespider|YandexBot|bingbot|Googlebot|DuckDuckBot|Baiduspider|Applebot|facebookexternalhit|Twitterbot|LinkedInBot|Slackbot|Discordbot|TelegramBot|python-requests|aiohttp|curl\/|wget\/|Go-http-client|axios\/|node-fetch|undici/i.test(
      ua,
    )
  ) {
    return true;
  }

  // Deterministic headless/automation environment leaks (<0.1ms, zero WebGL)
  if (Array.isArray(navigator.languages) && navigator.languages.length === 0) {
    return true;
  }
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency === 0) {
    return true;
  }

  if (typeof window !== 'undefined') {
    const win = window as unknown as Record<string, unknown>;
    if (
      win.__playwright__binding__ !== undefined ||
      win.__pwInitScripts !== undefined ||
      win.callPhantom !== undefined ||
      win._phantom !== undefined ||
      win.__nightmare !== undefined ||
      win.domAutomation === true ||
      win.domAutomationController !== undefined
    ) {
      return true;
    }

    if (typeof document !== 'undefined') {
      const doc = document as unknown as Record<string, unknown>;
      if (
        doc.__selenium_unwrapped !== undefined ||
        doc.__webdriver_evaluate !== undefined ||
        doc.__driver_evaluate !== undefined
      ) {
        return true;
      }
    }

    if (
      typeof window.outerWidth === 'number' &&
      typeof window.outerHeight === 'number' &&
      window.outerWidth === 0 &&
      window.outerHeight === 0
    ) {
      return true;
    }

    if (window.screen) {
      const sw = Number(window.screen.width || 0);
      const sh = Number(window.screen.height || 0);
      if (sw === 0 || sh === 0) {
        return true;
      }
      if ((sw === 800 && sh === 600) || (sw === 1024 && sh === 1024)) {
        return true;
      }
      // Linux Xvfb virtual framebuffer default (never Android)
      if (/Linux/i.test(ua) && !/Android/i.test(ua) && sw === 1600 && sh === 1200) {
        return true;
      }
      // Impossible spoofed mobile UA on large desktop monitor
      if (
        /\b(iPhone|iPod|Android.*Mobile)\b/i.test(ua) &&
        Math.min(sw, sh) >= 1000 &&
        Math.max(sw, sh) >= 1600
      ) {
        return true;
      }
    }
  }
  return false;
}

export function sanitizeEnumToken(raw: string, fallback = 'unknown'): string {
  const normalized = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return SAFE_TOKEN_RE.test(normalized) ? normalized : fallback;
}

export function extractZeroPiiErrorCode(rawError: unknown): string {
  if (rawError instanceof Error && SAFE_ERROR_NAME_RE.test(rawError.name)) {
    return rawError.name;
  }
  if (
    rawError &&
    typeof rawError === 'object' &&
    'name' in rawError &&
    typeof (rawError as { name?: unknown }).name === 'string' &&
    SAFE_ERROR_NAME_RE.test((rawError as { name: string }).name)
  ) {
    return (rawError as { name: string }).name;
  }
  return 'RuntimeError';
}

function sendStudioEvent(
  eventName: StudioEventName | string,
  params: Readonly<Record<string, ParamValue>> = {},
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, {
      ...params,
      page_location: getQueryStrippedPageLocation(),
    });
  } catch {
    // Telemetry must never disrupt the app
  }
}

export function trackAppOpen(extra?: Readonly<Record<string, ParamValue>>): void {
  const hasSharedParams =
    typeof window !== 'undefined' &&
    (window.location.search.length > 1 || window.location.hash.length > 1);
  sendStudioEvent('app_open', {
    route: getQueryStrippedRoute(),
    viewport_class: detectViewportClass(),
    is_webview: detectIsInAppWebView(),
    is_bot: detectIsAutomatedBot(),
    has_shared_params: hasSharedParams,
    ...(extra ?? {}),
  });
}

export function trackInputLoaded(params: {
  readonly input_source: StudioInputSource;
  readonly feature_name?: string;
}): void {
  inputLoadedTimestampMs = Date.now();
  sendStudioEvent('input_loaded', {
    input_source: params.input_source,
    feature_name: sanitizeEnumToken(params.feature_name ?? 'primary_input', 'primary_input'),
    route: getQueryStrippedRoute(),
  });
}

export function trackFeatureUsed(params: {
  readonly feature_name: string;
  readonly input_mode?: string;
  readonly is_sample?: boolean;
}): void {
  const payload: Record<string, ParamValue> = {
    feature_name: sanitizeEnumToken(params.feature_name),
    route: getQueryStrippedRoute(),
  };
  if (params.input_mode) {
    payload.input_mode = sanitizeEnumToken(params.input_mode);
  }
  if (typeof params.is_sample === 'boolean') {
    payload.is_sample = params.is_sample;
  }
  if (!firstFeatureTracked) {
    firstFeatureTracked = true;
    payload.ms_to_first_action = Math.max(0, Math.round(Date.now() - bootTimestampMs));
  }
  sendStudioEvent('feature_used', payload);
}

export function trackOutputExported(params: {
  readonly feature_name: string;
  readonly output_format: string;
  readonly is_sample?: boolean;
}): void {
  const baseline = inputLoadedTimestampMs ?? bootTimestampMs;
  const payload: Record<string, ParamValue> = {
    feature_name: sanitizeEnumToken(params.feature_name),
    output_format: sanitizeEnumToken(params.output_format),
    ms_since_load: Math.max(0, Math.round(Date.now() - baseline)),
    route: getQueryStrippedRoute(),
  };
  if (typeof params.is_sample === 'boolean') {
    payload.is_sample = params.is_sample;
  }
  sendStudioEvent('output_exported', payload);
}

export function trackFeatureError(params: {
  readonly feature_name: string;
  readonly error_code: string;
  readonly recoverable?: boolean;
}): void {
  if (featureErrorCount >= MAX_FEATURE_ERRORS_PER_SESSION) return;
  featureErrorCount += 1;
  sendStudioEvent('feature_error', {
    feature_name: sanitizeEnumToken(params.feature_name),
    error_code: sanitizeEnumToken(params.error_code, 'unknown_error'),
    recoverable: params.recoverable ?? true,
    route: getQueryStrippedRoute(),
  });
}

export function trackUiFriction(params: {
  readonly friction_kind: StudioFrictionKind;
  readonly target_id: string;
  readonly feature_name?: string;
}): void {
  if (frictionCount >= MAX_FRICTION_EVENTS_PER_SESSION) return;
  frictionCount += 1;
  const payload: Record<string, ParamValue> = {
    friction_kind: params.friction_kind,
    target_id: sanitizeEnumToken(params.target_id, 'unlabeled_element'),
    route: getQueryStrippedRoute(),
    viewport_class: detectViewportClass(),
  };
  if (params.feature_name) {
    payload.feature_name = sanitizeEnumToken(params.feature_name);
  }
  sendStudioEvent('ui_friction', payload);
}

export function reportStudioException(
  rawError: unknown,
  fatal = false,
  source: StudioErrorSource = 'error_boundary',
): void {
  if (exceptionCount >= MAX_EXCEPTIONS_PER_SESSION) return;
  const errorCode = extractZeroPiiErrorCode(rawError);
  const description = `${source}:${errorCode}`;
  const signature = `${description}:${fatal ? '1' : '0'}`;
  if (seenExceptions.has(signature)) return;
  seenExceptions.add(signature);
  exceptionCount += 1;
  sendStudioEvent('exception', {
    description,
    error_source: source,
    error_code: errorCode,
    fatal,
    route: getQueryStrippedRoute(),
  });
}

export function trackConsentUpdated(choice: StudioConsentChoice): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: choice,
    });
  }
  sendStudioEvent('consent_updated', {
    consent_choice: choice,
    route: getQueryStrippedRoute(),
  });
}

function getSafeTargetId(el: Element | null): string {
  if (!el) return 'unknown';
  const tracked = el.closest('[data-track-id]');
  if (tracked) {
    const id = tracked.getAttribute('data-track-id');
    if (id) return sanitizeEnumToken(id);
  }
  if (el.id) return sanitizeEnumToken(`id_${el.id}`);
  const role = el.getAttribute('role');
  const tag = el.tagName.toLowerCase();
  return sanitizeEnumToken(role ? `${tag}_${role}` : tag);
}

function installFrictionAndFlywheelListeners(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  let lastClickTarget: Element | null = null;
  let clickTimestamps: number[] = [];

  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target instanceof Element ? ev.target : null;
      if (!target) return;

      // 1. Cross-Portfolio Sibling Link Flywheel auto-tracking
      const anchor = target.closest('a[href]');
      if (anchor instanceof HTMLAnchorElement) {
        try {
          const url = new URL(anchor.href, window.location.origin);
          const host = url.hostname.replace(/^www\./, '').toLowerCase();
          const currentHost = window.location.hostname.replace(/^www\./, '').toLowerCase();
          if (host !== currentHost && STUDIO_SIBLING_DOMAINS.has(host)) {
            sendStudioEvent('sibling_link_clicked', {
              target_domain: host,
              route: getQueryStrippedRoute(),
            });
          }
        } catch {
          // Ignore malformed hrefs
        }
      }

      // 2. Rage-click detection (3+ rapid clicks within 1s on the same element)
      const now = Date.now();
      if (target === lastClickTarget) {
        clickTimestamps = clickTimestamps.filter((ts) => now - ts <= RAGE_CLICK_WINDOW_MS);
        clickTimestamps.push(now);
        if (clickTimestamps.length >= RAGE_CLICK_THRESHOLD) {
          clickTimestamps = [];
          trackUiFriction({
            friction_kind: 'rage_click',
            target_id: getSafeTargetId(target),
          });
          return;
        }
      } else {
        lastClickTarget = target;
        clickTimestamps = [now];
      }

      // 3. Dead-click detection (clicking a non-interactive, non-text-selection element with cursor/card look)
      if (!target.closest(INTERACTIVE_SELECTOR)) {
        const selection = window.getSelection?.()?.toString().trim() ?? '';
        if (selection.length > 0) return;
        const tag = target.tagName.toLowerCase();
        if (tag === 'html' || tag === 'body' || tag === 'main' || tag === 'section') return;
        const trackedDead = target.closest('[data-track-id]');
        if (trackedDead) {
          trackUiFriction({
            friction_kind: 'dead_click',
            target_id: getSafeTargetId(trackedDead),
          });
        }
      }
    },
    { capture: true, passive: true },
  );
}

function rateWebVital(name: StudioWebVitalName, value: number): StudioWebVitalRating {
  if (name === 'LCP') return value <= 2500 ? 'good' : value <= 4000 ? 'needs_improvement' : 'poor';
  if (name === 'INP') return value <= 200 ? 'good' : value <= 500 ? 'needs_improvement' : 'poor';
  return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs_improvement' : 'poor';
}

function installWebVitalsObserver(): void {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;

  let lcpValue: number | null = null;
  let clsValue = 0;
  let inpValue: number | null = null;

  try {
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) lcpValue = Math.round(last.startTime);
    });
    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Unsupported in this browser
  }

  try {
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput && typeof shift.value === 'number') {
          clsValue += shift.value;
        }
      }
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // Unsupported in this browser
  }

  try {
    const inpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const dur = Math.round(entry.duration);
        if (dur > 0 && (inpValue === null || dur > inpValue)) {
          inpValue = dur;
        }
      }
    });
    inpObs.observe({ type: 'event', buffered: true });
  } catch {
    // Unsupported in this browser
  }

  const flush = () => {
    if (webVitalsFlushed) return;
    webVitalsFlushed = true;
    const viewport = detectViewportClass();
    if (lcpValue !== null) {
      sendStudioEvent('web_vital', {
        metric_name: 'LCP',
        metric_value: lcpValue,
        metric_rating: rateWebVital('LCP', lcpValue),
        viewport_class: viewport,
      });
    }
    if (clsValue > 0) {
      const roundedCls = Math.round(clsValue * 1000) / 1000;
      sendStudioEvent('web_vital', {
        metric_name: 'CLS',
        metric_value: roundedCls,
        metric_rating: rateWebVital('CLS', roundedCls),
        viewport_class: viewport,
      });
    }
    if (inpValue !== null) {
      sendStudioEvent('web_vital', {
        metric_name: 'INP',
        metric_value: inpValue,
        metric_rating: rateWebVital('INP', inpValue),
        viewport_class: viewport,
      });
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', flush, { once: true });
}

export function installStudioObservers(options: { readonly skipCrashHandlers?: boolean } = {}): void {
  if (observersInstalled || typeof window === 'undefined') return;
  observersInstalled = true;

  if (!options.skipCrashHandlers) {
    window.addEventListener('error', (ev) => {
      reportStudioException(ev.error ?? null, false, 'window_error');
    });

    window.addEventListener('unhandledrejection', (ev) => {
      reportStudioException(ev.reason ?? null, false, 'unhandled_rejection');
    });
  }

  installFrictionAndFlywheelListeners();
  installWebVitalsObserver();
}

export function initStudioTelemetry(config: StudioTelemetryConfig = {}): void {
  if (config.disabled || typeof window === 'undefined' || typeof document === 'undefined') return;

  installStudioObservers();

  if (initialized) return;
  const measurementId = (config.measurementId ?? getStudioMeasurementId()).trim();
  if (!GA_MEASUREMENT_ID_RE.test(measurementId)) return;
  initialized = true;
  bootTimestampMs = Date.now();

  const alreadyBootstrappedByConsentInit = Boolean(
    typeof window.gtag === 'function' &&
      document.querySelector('script[src*="googletagmanager.com/gtag/js"]'),
  );

  if (!alreadyBootstrappedByConsentInit) {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtagProxy() {
        // gtag.js requires [object Arguments] entries, ignoring plain Arrays.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }

    const hasExistingConsentDefault = Array.isArray(window.dataLayer)
      ? window.dataLayer.some((entry) => {
          const arr = entry as unknown as ArrayLike<unknown>;
          return Boolean(arr && arr[0] === 'consent' && arr[1] === 'default');
        })
      : false;

    if (!hasExistingConsentDefault) {
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
        region: [
          'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE',
          'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
          'GB', 'CH',
        ],
        wait_for_update: 500,
      });
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: config.consentDefault ?? 'granted',
        wait_for_update: 500,
      });
    }

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      page_location: getAttributionSafePageLocation(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    if (!document.getElementById('ga4-gtag-script')) {
      const script = document.createElement('script');
      script.id = 'ga4-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }
  }

  if (config.trackAutoAppOpen !== false) {
    trackAppOpen();
  }
}

export function __resetStudioTelemetryForTests(): void {
  bootTimestampMs = Date.now();
  inputLoadedTimestampMs = null;
  firstFeatureTracked = false;
  initialized = false;
  observersInstalled = false;
  exceptionCount = 0;
  frictionCount = 0;
  featureErrorCount = 0;
  webVitalsFlushed = false;
  seenExceptions.clear();
}
