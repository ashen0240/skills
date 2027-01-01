/**
 * Studio Observability Hub — Centralized GA4 + Search Console + Cloudflare Aggregator
 * Standard: studio-pipeline v7.23 (ashen0240/skills)
 *
 * ONE-TIME SETUP (2 minutes, $0/mo, zero external API keys):
 * 1. Create a new Google Sheet named "Studio Observability Hub" in your Drive (ashen0246@gmail.com).
 * 2. Open Extensions -> Apps Script, paste this entire file, and Save.
 * 3. In Project Settings (gear icon), enable "Show appsscript.json manifest file in editor",
 *    then paste `StudioObservabilityHub.appsscript.json` (grants `webmasters` scope so Apps Script
 *    can auto-add every site to your personal Google Search Console UI as you).
 * 4. In the left sidebar under "Services (+)", add:
 *      - Google Analytics Admin API  (identifier: AnalyticsAdmin)
 *      - Google Analytics Data API   (identifier: AnalyticsData)
 * 5. Run `setupStudioObservabilityHub` once and grant permissions.
 *    -> Automatically creates all 6 tabs, discovers all your GA4 Property IDs, and sets a daily 7am sync trigger.
 * 6. Run `registerAllSitesInMyGsc` once (also runs automatically inside the daily 7am `syncAllSitesTelemetry` trigger).
 *    -> Automatically adds every active domain in `Sites` to your personal Google Search Console UI!
 * 7. Run `provisionAllGa4CustomDimensions` once.
 *    -> Automatically registers all 16 canonical Studio Custom Dimensions + marks `output_exported` as a Key Event
 *       across EVERY GA4 property in one click!
 * 8. Run `syncAllSitesTelemetry` (or wait for the daily 7am trigger).
 * 9. Connect this single Google Sheet to Google Looker Studio (lookerstudio.google.com) for 1 unified dashboard across all sites!
 *
 * OPTIONAL CLOUDFLARE EDGE SYNC:
 * - In Apps Script -> Project Settings -> Script Properties, add:
 *     CLOUDFLARE_ANALYTICS_TOKEN = <token with Zone:Analytics:Read>
 * - Fill in the `Cloudflare_Zone_ID` column in the `Sites` tab.
 */

var LOOKBACK_DAYS = 7;

var STUDIO_KNOWN_SITES = [
  { product: 'CleanPage PDF', domain: 'cleanpagepdf.com', cfZoneId: '', ga4MeasurementId: '' },
  { product: 'TimezoneBar', domain: 'timezonebar.com', cfZoneId: '', ga4MeasurementId: '' },
  { product: 'SafeZoneCrop', domain: 'safezonecrop.com', cfZoneId: '', ga4MeasurementId: '' },
  { product: 'SplitHue', domain: 'splithue.com', cfZoneId: '34d82c26ca29eada9a41b26685339e4d', ga4MeasurementId: 'G-4XLMYBS9DC' },
  { product: 'CrispWebTools', domain: 'crispwebtools.com', cfZoneId: '', ga4MeasurementId: '' },
];

var LEGACY_BRAND_REMAP = {
  'scrubpagepdf.com': { product: 'CleanPage PDF', domain: 'cleanpagepdf.com' },
  'zonescrub.com': { product: 'TimezoneBar', domain: 'timezonebar.com' },
  'swifttabs.com': { product: 'CrispWebTools', domain: 'crispwebtools.com' },
};

var CANONICAL_CUSTOM_DIMENSIONS = [
  { parameterName: 'feature_name', displayName: 'Feature Name' },
  { parameterName: 'input_source', displayName: 'Input Source' },
  { parameterName: 'output_format', displayName: 'Output Format' },
  { parameterName: 'error_code', displayName: 'Error Code' },
  { parameterName: 'error_source', displayName: 'Error Source' },
  { parameterName: 'friction_kind', displayName: 'Friction Kind' },
  { parameterName: 'target_id', displayName: 'Target ID' },
  { parameterName: 'metric_name', displayName: 'Web Vital Metric' },
  { parameterName: 'metric_rating', displayName: 'Web Vital Rating' },
  { parameterName: 'target_domain', displayName: 'Sibling Target Domain' },
  { parameterName: 'route', displayName: 'App Route' },
  { parameterName: 'viewport_class', displayName: 'Viewport Class' },
  { parameterName: 'is_webview', displayName: 'In App WebView' },
  { parameterName: 'is_bot', displayName: 'Is Automated Bot' },
  { parameterName: 'input_mode', displayName: 'Input Mode' },
  { parameterName: 'is_sample', displayName: 'Is Sample Input' },
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Studio Observability')
    .addItem('1. Setup Tabs & Auto-Discover GA4 Properties', 'setupStudioObservabilityHub')
    .addItem('2. Auto-Register 16 GA4 Custom Dimensions (All Sites)', 'provisionAllGa4CustomDimensions')
    .addItem('3. Sync All Sites Now (7-Day GA4 + GSC + CF)', 'syncAllSitesTelemetry')
    .addItem('4. Submit All Sitemaps to Google Search Console', 'submitAllSitemapsToGsc')
    .addItem('5. Add All Sites to My Google Search Console UI', 'registerAllSitesInMyGsc')
    .addToUi();
}

function setupStudioObservabilityHub() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureTab_(ss, 'Portfolio_Overview', [
    'Synced_At', 'Product', 'Domain', 'Window_Days',
    'GA4_Users', 'GA4_Sessions', 'GA4_Pageviews',
    'App_Open', 'Input_Loaded', 'Feature_Used', 'Output_Exported',
    'Load_Rate_Pct', 'Export_Rate_Pct',
    'Feature_Errors', 'Exceptions', 'Error_Rate_Pct', 'Crash_Free_Pct',
    'UI_Friction_Events', 'Sibling_Clicks',
    'GSC_Impressions', 'GSC_Clicks', 'GSC_CTR_Pct', 'GSC_Avg_Pos',
    'CF_Edge_Uniques', 'CF_Edge_Requests', 'Health_Status',
  ]);

  ensureTab_(ss, 'Feature_Adoption', [
    'Synced_At', 'Product', 'Domain', 'Feature_Name',
    'Users', 'Event_Count', 'Adoption_Pct_Of_Active', 'Status_Flag',
  ]);

  ensureTab_(ss, 'Friction_And_Errors', [
    'Synced_At', 'Product', 'Domain', 'Signal_Type',
    'Category_Or_Code', 'Target_Or_Feature', 'Viewport', 'Event_Count',
  ]);

  ensureTab_(ss, 'Web_Vitals', [
    'Synced_At', 'Product', 'Domain', 'Metric_Name',
    'Metric_Rating', 'Viewport', 'Event_Count',
  ]);

  ensureTab_(ss, 'SEO_Opportunities', [
    'Synced_At', 'Product', 'Domain', 'Query',
    'Impressions', 'Clicks', 'CTR_Pct', 'Avg_Position', 'Opportunity_Flag',
  ]);

  var sitesSheet = ensureTab_(ss, 'Sites', [
    'Product', 'Domain', 'GA4_Property_ID', 'GSC_Site_URL', 'Cloudflare_Zone_ID', 'Active',
  ]);

  // Auto-discover GA4 properties (including Measurement IDs via DataStreams)
  var discoveryResult = discoverGa4PropertiesMap_();
  var discovered = discoveryResult.properties;
  var matchedCount = 0;

  if (sitesSheet.getLastRow() <= 1) {
    var rows = STUDIO_KNOWN_SITES.map(function (site) {
      var match = findMatchingProperty_(discovered, site.product, site.domain, site.ga4MeasurementId);
      if (match) matchedCount++;
      return [
        site.product,
        site.domain,
        match ? match.propertyId : '',
        'sc-domain:' + site.domain,
        site.cfZoneId,
        'TRUE',
      ];
    });
    var knownIds = {};
    rows.forEach(function (r) { if (r[2]) knownIds[r[2]] = true; });
    discovered.forEach(function (p) {
      if (!knownIds[p.propertyId]) {
        rows.push([p.displayName, '', p.propertyId, '', '', 'FALSE']);
      }
    });
    if (rows.length > 0) {
      sitesSheet.getRange(2, 1, rows.length, 6).setValues(rows);
    }
  } else {
    var existingRange = sitesSheet.getRange(2, 1, sitesSheet.getLastRow() - 1, 6);
    var existingValues = existingRange.getValues();
    var updated = false;
    for (var i = 0; i < existingValues.length; i++) {
      var domKey = String(existingValues[i][1]).trim().toLowerCase();
      if (LEGACY_BRAND_REMAP[domKey]) {
        existingValues[i][0] = LEGACY_BRAND_REMAP[domKey].product;
        existingValues[i][1] = LEGACY_BRAND_REMAP[domKey].domain;
        existingValues[i][3] = 'sc-domain:' + LEGACY_BRAND_REMAP[domKey].domain;
        updated = true;
      }
      if (!String(existingValues[i][2]).trim()) {
        var knownSite = STUDIO_KNOWN_SITES.filter(function (s) {
          return s.domain === String(existingValues[i][1]).trim().toLowerCase();
        })[0];
        var m = findMatchingProperty_(
          discovered,
          String(existingValues[i][0]),
          String(existingValues[i][1]),
          knownSite ? knownSite.ga4MeasurementId : ''
        );
        if (m) {
          existingValues[i][2] = m.propertyId;
          matchedCount++;
          updated = true;
        }
      }
    }
    if (updated) existingRange.setValues(existingValues);
  }

  // Install daily 7am trigger (idempotent)
  var triggers = ScriptApp.getProjectTriggers();
  var hasDaily = triggers.some(function (t) { return t.getHandlerFunction() === 'syncAllSitesTelemetry'; });
  if (!hasDaily) {
    ScriptApp.newTrigger('syncAllSitesTelemetry').timeBased().everyDays(1).atHour(7).create();
  }

  var msg = 'Setup complete.\n' +
    '- Discovered GA4 properties: ' + discovered.length + '\n' +
    '- Auto-matched to Sites tab: ' + matchedCount + '\n' +
    (discoveryResult.error ? ('- Discovery warning: ' + discoveryResult.error + '\n  (Make sure "Google Analytics Admin API" is added under Extensions -> Apps Script -> Services +)') : '');
  Logger.log(msg);
  notifyUi_('Studio Observability Setup', msg);
}

/**
 * One-click provisioning: registers all 10 canonical Studio Custom Dimensions and marks
 * `output_exported` as a Key Event across every active GA4 property in the `Sites` tab.
 */
function provisionAllGa4CustomDimensions() {
  var sites = readActiveSites_();
  var summary = [];

  sites.forEach(function (site) {
    if (!site.ga4PropertyId) {
      summary.push(site.product + ': SKIPPED (blank GA4_Property_ID in Sites tab)');
      return;
    }
    var parent = 'properties/' + site.ga4PropertyId;

    // 1. Existing custom dimensions
    var existingParams = {};
    try {
      var existing = AnalyticsAdmin.Properties.CustomDimensions.list(parent);
      (existing.customDimensions || []).forEach(function (cd) {
        existingParams[cd.parameterName] = true;
      });
    } catch (e) {
      summary.push(site.product + ': ERROR listing dimensions (' + e.message + ')');
      return;
    }

    var createdCount = 0;
    CANONICAL_CUSTOM_DIMENSIONS.forEach(function (dim) {
      if (existingParams[dim.parameterName]) return;
      try {
        AnalyticsAdmin.Properties.CustomDimensions.create(
          {
            parameterName: dim.parameterName,
            displayName: dim.displayName,
            scope: 'EVENT',
          },
          parent
        );
        createdCount++;
      } catch (e) {
        Logger.log(site.product + ' dim ' + dim.parameterName + ': ' + e.message);
      }
    });

    // 2. Mark `output_exported` as Key Event (Conversion)
    try {
      AnalyticsAdmin.Properties.KeyEvents.create(
        { eventName: 'output_exported', countingMethod: 'ONCE_PER_EVENT' },
        parent
      );
    } catch (e) {
      try {
        AnalyticsAdmin.Properties.ConversionEvents.create(
          { eventName: 'output_exported' },
          parent
        );
      } catch (_ignored) {
        // Already registered
      }
    }

    summary.push(site.product + ' (' + site.ga4PropertyId + '): +' + createdCount + ' dimensions provisioned');
  });

  var msg = summary.length > 0 ? summary.join('\n') : 'No active sites found in Sites tab.';
  Logger.log(msg);
  notifyUi_('GA4 Custom Dimensions', msg);
}

/**
 * Main daily/on-demand sync: pulls 7-day GA4 + GSC + optional Cloudflare Edge metrics for all active sites.
 */
function syncAllSitesTelemetry() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sites = readActiveSites_();
  var syncedAt = new Date().toISOString();

  var overviewRows = [];
  var featureRows = [];
  var frictionRows = [];
  var vitalRows = [];
  var seoRows = [];
  var statusLines = [];

  var cfToken = PropertiesService.getScriptProperties().getProperty('CLOUDFLARE_ANALYTICS_TOKEN') || '';
  var myGscSites = listMyGscSites_();

  sites.forEach(function (site) {
    if (site.gscSiteUrl && myGscSites && !myGscSites[site.gscSiteUrl.toLowerCase()]) {
      var addRes = addSiteToMyGsc_(site.gscSiteUrl);
      if (addRes.ok) {
        myGscSites[site.gscSiteUrl.toLowerCase()] = true;
        Logger.log('Auto-added to personal GSC UI: ' + site.gscSiteUrl);
      } else {
        Logger.log('Auto-add to personal GSC UI failed (' + site.gscSiteUrl + '): ' + addRes.message);
      }
    }
    var ga = site.ga4PropertyId ? fetchGa4SiteMetrics_(site.ga4PropertyId, LOOKBACK_DAYS) : emptyGa4Metrics_();
    var gsc = site.gscSiteUrl ? fetchGscSiteMetrics_(site.gscSiteUrl, LOOKBACK_DAYS) : emptyGscMetrics_();
    var cf = (cfToken && site.cfZoneId) ? fetchCloudflareEdge_(cfToken, site.cfZoneId, LOOKBACK_DAYS) : { uniques: '', requests: '' };

    var loadRate = ga.appOpen > 0 ? round1_((ga.inputLoaded / ga.appOpen) * 100) : 0;
    var exportRate = ga.inputLoaded > 0 ? round1_((ga.outputExported / ga.inputLoaded) * 100) : 0;
    var errorRate = ga.inputLoaded > 0 ? round1_((ga.featureErrors / ga.inputLoaded) * 100) : 0;
    var crashFree = ga.sessions > 0 ? round2_(Math.max(0, 100 - (ga.exceptions / ga.sessions) * 100)) : 100;

    var health = 'HEALTHY';
    if (!site.ga4PropertyId) health = 'MISSING_GA4_ID';
    else if (ga.error && gsc.error) health = 'SYNC_ERROR';
    else if (ga.error) health = 'GA4_SYNC_ERROR';
    else if (gsc.error) health = 'GSC_SYNC_ERROR';
    else if (crashFree < 99.0 || errorRate > 5) health = 'FIX_ERRORS';
    else if (ga.appOpen >= 20 && loadRate < 20) health = 'FIX_HERO_DROP';
    else if (ga.inputLoaded >= 20 && exportRate < 30) health = 'FIX_EXPORT_DROP';
    else if (ga.uiFriction >= 10) health = 'CHECK_FRICTION';

    statusLines.push(
      site.product + ': ' + health +
      ' (GA4 users=' + ga.users + ', GSC imp=' + gsc.impressions + ')' +
      (ga.error ? ' [GA4: ' + ga.error + ']' : '') +
      (gsc.error ? ' [GSC: ' + gsc.error + ']' : '')
    );

    overviewRows.push([
      syncedAt, site.product, site.domain, LOOKBACK_DAYS,
      ga.users, ga.sessions, ga.pageviews,
      ga.appOpen, ga.inputLoaded, ga.featureUsed, ga.outputExported,
      loadRate, exportRate,
      ga.featureErrors, ga.exceptions, errorRate, crashFree,
      ga.uiFriction, ga.siblingClicks,
      gsc.impressions, gsc.clicks, gsc.ctrPct, gsc.avgPosition,
      cf.uniques, cf.requests, health,
    ]);

    ga.features.forEach(function (f) {
      var adoptPct = ga.users > 0 ? round1_((f.users / ga.users) * 100) : 0;
      var flag = adoptPct < 2 && ga.users >= 25 ? 'HIDDEN_OR_LOW' : (adoptPct >= 25 ? 'CORE_DRIVER' : 'NORMAL');
      featureRows.push([syncedAt, site.product, site.domain, f.name, f.users, f.count, adoptPct, flag]);
    });

    ga.frictionAndErrors.forEach(function (e) {
      frictionRows.push([syncedAt, site.product, site.domain, e.signalType, e.code, e.target, e.viewport, e.count]);
    });

    ga.webVitals.forEach(function (w) {
      vitalRows.push([syncedAt, site.product, site.domain, w.metric, w.rating, w.viewport, w.count]);
    });

    gsc.topQueries.forEach(function (q) {
      var opp = q.impressions >= 50 && q.ctrPct < 2.0 ? 'LOW_CTR_QUICK_WIN' : (q.position >= 5 && q.position <= 15 ? 'PAGE_1_PUSH' : 'MONITOR');
      seoRows.push([syncedAt, site.product, site.domain, q.query, q.impressions, q.clicks, q.ctrPct, q.position, opp]);
    });
  });

  writeTabRows_(ss.getSheetByName('Portfolio_Overview'), overviewRows);
  writeTabRows_(ss.getSheetByName('Feature_Adoption'), featureRows);
  writeTabRows_(ss.getSheetByName('Friction_And_Errors'), frictionRows);
  writeTabRows_(ss.getSheetByName('Web_Vitals'), vitalRows);
  writeTabRows_(ss.getSheetByName('SEO_Opportunities'), seoRows);

  var msg = 'Synced ' + sites.length + ' sites at ' + syncedAt + '\n\n' + statusLines.join('\n');
  Logger.log(msg);
  notifyUi_('Studio Observability Sync', msg);
}

/* ==================== GA4 DATA API HELPERS ==================== */

function fetchGa4SiteMetrics_(propertyId, days) {
  var prop = 'properties/' + propertyId;
  var dateRange = [{ startDate: days + 'daysAgo', endDate: 'today' }];
  var out = emptyGa4Metrics_();

  // 1. Site-wide traffic totals
  try {
    var traffic = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
    }, prop);
    if (traffic.rows && traffic.rows.length > 0) {
      var mv = traffic.rows[0].metricValues;
      out.users = Number(mv[0].value || 0);
      out.sessions = Number(mv[1].value || 0);
      out.pageviews = Number(mv[2].value || 0);
    }
  } catch (e) {
    out.error = e.message;
    Logger.log('GA4 traffic error (' + propertyId + '): ' + e.message);
  }

  // 2. Canonical event counts
  try {
    var evReport = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
    }, prop);
    (evReport.rows || []).forEach(function (row) {
      var name = row.dimensionValues[0].value;
      var count = Number(row.metricValues[0].value || 0);
      if (name === 'app_open') out.appOpen = count;
      else if (name === 'input_loaded') out.inputLoaded = count;
      else if (name === 'feature_used') out.featureUsed = count;
      else if (name === 'output_exported') out.outputExported = count;
      else if (name === 'feature_error') out.featureErrors = count;
      else if (name === 'exception') out.exceptions = count;
      else if (name === 'ui_friction') out.uiFriction = count;
      else if (name === 'sibling_link_clicked') out.siblingClicks = count;
    });
  } catch (e) {
    Logger.log('GA4 events error (' + propertyId + '): ' + e.message);
  }

  // 3. Feature adoption breakdown (`feature_used` by `customEvent:feature_name`)
  try {
    var featReport = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      dimensions: [{ name: 'customEvent:feature_name' }],
      metrics: [{ name: 'activeUsers' }, { name: 'eventCount' }],
      dimensionFilter: {
        filter: { fieldName: 'eventName', stringFilter: { value: 'feature_used' } },
      },
      limit: 50,
    }, prop);
    (featReport.rows || []).forEach(function (row) {
      var fname = row.dimensionValues[0].value;
      if (fname && fname !== '(not set)') {
        out.features.push({
          name: fname,
          users: Number(row.metricValues[0].value || 0),
          count: Number(row.metricValues[1].value || 0),
        });
      }
    });
  } catch (_ignored) {}

  // 4. Friction & handled errors breakdown
  try {
    var frReport = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      dimensions: [
        { name: 'customEvent:friction_kind' },
        { name: 'customEvent:target_id' },
        { name: 'deviceCategory' },
      ],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: { fieldName: 'eventName', stringFilter: { value: 'ui_friction' } },
      },
      limit: 30,
    }, prop);
    (frReport.rows || []).forEach(function (row) {
      out.frictionAndErrors.push({
        signalType: 'ui_friction',
        code: row.dimensionValues[0].value,
        target: row.dimensionValues[1].value,
        viewport: row.dimensionValues[2].value,
        count: Number(row.metricValues[0].value || 0),
      });
    });
  } catch (_ignored) {}

  try {
    var errReport = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      dimensions: [
        { name: 'customEvent:error_code' },
        { name: 'customEvent:feature_name' },
        { name: 'deviceCategory' },
      ],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: { fieldName: 'eventName', stringFilter: { value: 'feature_error' } },
      },
      limit: 30,
    }, prop);
    (errReport.rows || []).forEach(function (row) {
      out.frictionAndErrors.push({
        signalType: 'feature_error',
        code: row.dimensionValues[0].value,
        target: row.dimensionValues[1].value,
        viewport: row.dimensionValues[2].value,
        count: Number(row.metricValues[0].value || 0),
      });
    });
  } catch (_ignored) {}

  // 5. Real-user Core Web Vitals (`web_vital`)
  try {
    var cwvReport = AnalyticsData.Properties.runReport({
      dateRanges: dateRange,
      dimensions: [
        { name: 'customEvent:metric_name' },
        { name: 'customEvent:metric_rating' },
        { name: 'deviceCategory' },
      ],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: { fieldName: 'eventName', stringFilter: { value: 'web_vital' } },
      },
      limit: 30,
    }, prop);
    (cwvReport.rows || []).forEach(function (row) {
      out.webVitals.push({
        metric: row.dimensionValues[0].value,
        rating: row.dimensionValues[1].value,
        viewport: row.dimensionValues[2].value,
        count: Number(row.metricValues[0].value || 0),
      });
    });
  } catch (_ignored) {}

  return out;
}

/* ==================== SEARCH CONSOLE API HELPER ==================== */

function fetchGscSiteMetrics_(siteUrl, days) {
  var out = emptyGscMetrics_();
  var end = new Date();
  var start = new Date(end.getTime() - days * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd'); };

  var endpoint =
    'https://www.googleapis.com/webmasters/v3/sites/' +
    encodeURIComponent(siteUrl) +
    '/searchAnalytics/query';

  try {
    var resp = UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
      payload: JSON.stringify({
        startDate: fmt(start),
        endDate: fmt(end),
        dimensions: ['query'],
        rowLimit: 25,
      }),
    });
    if (resp.getResponseCode() !== 200) {
      out.error = 'HTTP ' + resp.getResponseCode() + ' (' + String(resp.getContentText() || '').slice(0, 120) + ')';
      return out;
    }
    var data = JSON.parse(resp.getContentText());
    var rows = data.rows || [];
    var posWeighted = 0;
    rows.forEach(function (r) {
      var imp = Number(r.impressions || 0);
      var clk = Number(r.clicks || 0);
      var pos = Number(r.position || 0);
      out.impressions += imp;
      out.clicks += clk;
      posWeighted += pos * imp;
      out.topQueries.push({
        query: (r.keys && r.keys[0]) || '',
        impressions: imp,
        clicks: clk,
        ctrPct: imp > 0 ? round1_((clk / imp) * 100) : 0,
        position: round1_(pos),
      });
    });
    out.ctrPct = out.impressions > 0 ? round1_((out.clicks / out.impressions) * 100) : 0;
    out.avgPosition = out.impressions > 0 ? round1_(posWeighted / out.impressions) : 0;
  } catch (e) {
    out.error = e.message;
    Logger.log('GSC error (' + siteUrl + '): ' + e.message);
  }
  return out;
}

/**
 * Submits https://<domain>/sitemap.xml to Google Search Console for every active site in `Sites`.
 * Requires Search Console write scope (https://www.googleapis.com/auth/webmasters) in appsscript.json
 * if not already granted.
 */
function submitAllSitemapsToGsc() {
  var sites = readActiveSites_();
  var summary = [];

  sites.forEach(function (site) {
    if (!site.gscSiteUrl || !site.domain) {
      summary.push(site.product + ': SKIPPED (missing GSC_Site_URL or Domain)');
      return;
    }
    var sitemapUrl = 'https://' + site.domain + '/sitemap.xml';
    var endpoint =
      'https://www.googleapis.com/webmasters/v3/sites/' +
      encodeURIComponent(site.gscSiteUrl) +
      '/sitemaps/' +
      encodeURIComponent(sitemapUrl);
    try {
      var resp = UrlFetchApp.fetch(endpoint, {
        method: 'put',
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true,
      });
      var code = resp.getResponseCode();
      if (code === 200 || code === 204) {
        summary.push(site.product + ': OK (submitted ' + sitemapUrl + ')');
      } else {
        summary.push(site.product + ': HTTP ' + code + ' — ' + String(resp.getContentText() || '').slice(0, 120));
      }
    } catch (e) {
      summary.push(site.product + ': ERROR — ' + e.message);
    }
  });

  var msg = summary.length > 0 ? summary.join('\n') : 'No active sites found in Sites tab.';
  Logger.log(msg);
  notifyUi_('GSC Sitemap Submission', msg);
}

/**
 * Adds every active domain in `Sites` to the signed-in user's personal Google Search Console UI
 * (PUT /webmasters/v3/sites/sc-domain:<domain>). Because `sync-seo-google.mjs` already delegates
 * verified ownership to ashen0246@gmail.com via Site Verification API, these properties verify
 * automatically with zero DNS steps and appear immediately in search.google.com/search-console.
 */
function registerAllSitesInMyGsc() {
  var sites = readActiveSites_();
  var existing = listMyGscSites_();
  var summary = [];

  sites.forEach(function (site) {
    var gscUrl = site.gscSiteUrl || (site.domain ? 'sc-domain:' + site.domain : '');
    if (!gscUrl) {
      summary.push(site.product + ': SKIPPED (missing GSC_Site_URL and Domain)');
      return;
    }
    if (existing && existing[gscUrl.toLowerCase()]) {
      summary.push(site.product + ': ALREADY_IN_GSC (' + gscUrl + ')');
      return;
    }
    var res = addSiteToMyGsc_(gscUrl);
    if (res.ok) {
      summary.push(site.product + ': ADDED (' + gscUrl + ')');
    } else {
      summary.push(site.product + ': ERROR — ' + res.message);
    }
  });

  var msg = summary.length > 0 ? summary.join('\n') : 'No active sites found in Sites tab.';
  Logger.log(msg);
  notifyUi_('Personal Google Search Console Sync', msg);
}

function listMyGscSites_() {
  try {
    var resp = UrlFetchApp.fetch('https://www.googleapis.com/webmasters/v3/sites', {
      method: 'get',
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
    });
    if (resp.getResponseCode() !== 200) {
      Logger.log('listMyGscSites_ HTTP ' + resp.getResponseCode() + ': ' + String(resp.getContentText() || '').slice(0, 160));
      return null;
    }
    var data = JSON.parse(resp.getContentText());
    var map = {};
    (data.siteEntry || []).forEach(function (entry) {
      if (entry.siteUrl) map[String(entry.siteUrl).toLowerCase()] = true;
    });
    return map;
  } catch (e) {
    Logger.log('listMyGscSites_ error: ' + e.message);
    return null;
  }
}

function addSiteToMyGsc_(siteUrl) {
  var endpoint = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(siteUrl);
  try {
    var resp = UrlFetchApp.fetch(endpoint, {
      method: 'put',
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
    });
    var code = resp.getResponseCode();
    if (code === 200 || code === 204) {
      return { ok: true, status: code, message: 'OK' };
    }
    return {
      ok: false,
      status: code,
      message: 'HTTP ' + code + ' — ' + String(resp.getContentText() || '').slice(0, 160),
    };
  } catch (e) {
    return { ok: false, status: 0, message: e.message };
  }
}

/* ==================== OPTIONAL CLOUDFLARE EDGE HELPER ==================== */

function fetchCloudflareEdge_(token, zoneId, days) {
  var start = new Date(Date.now() - days * 86400000);
  var dateGeq = Utilities.formatDate(start, 'UTC', 'yyyy-MM-dd');
  var query =
    '{ viewer { zones(filter: {zoneTag: "' + zoneId + '"}) { ' +
    'httpRequests1dGroups(limit: ' + days + ', filter: {date_geq: "' + dateGeq + '"}) { ' +
    'sum { requests } uniq { uniques } } } } }';
  try {
    var resp = UrlFetchApp.fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token },
      muteHttpExceptions: true,
      payload: JSON.stringify({ query: query }),
    });
    if (resp.getResponseCode() !== 200) return { uniques: '', requests: '' };
    var json = JSON.parse(resp.getContentText());
    var groups = (json.data && json.data.viewer && json.data.viewer.zones[0] && json.data.viewer.zones[0].httpRequests1dGroups) || [];
    var uniques = 0;
    var requests = 0;
    groups.forEach(function (g) {
      uniques += Number((g.uniq && g.uniq.uniques) || 0);
      requests += Number((g.sum && g.sum.requests) || 0);
    });
    return { uniques: uniques, requests: requests };
  } catch (_ignored) {
    return { uniques: '', requests: '' };
  }
}

/* ==================== SHEET & DISCOVERY UTILITIES ==================== */

function discoverGa4PropertiesMap_() {
  var list = [];
  var error = '';
  try {
    var res = AnalyticsAdmin.AccountSummaries.list();
    (res.accountSummaries || []).forEach(function (acc) {
      (acc.propertySummaries || []).forEach(function (prop) {
        var id = String(prop.property || '').replace(/^properties\//, '');
        if (!id) return;
        var measurementIds = [];
        try {
          var ds = AnalyticsAdmin.Properties.DataStreams.list('properties/' + id);
          (ds.dataStreams || []).forEach(function (stream) {
            if (stream.webStreamData && stream.webStreamData.measurementId) {
              measurementIds.push(String(stream.webStreamData.measurementId).toUpperCase());
            }
          });
        } catch (_dsErr) {
          // Non-fatal: fall back to displayName matching
        }
        list.push({
          propertyId: id,
          displayName: String(prop.displayName || ''),
          measurementIds: measurementIds,
        });
      });
    });
  } catch (e) {
    error = e.message;
    Logger.log('AccountSummaries discovery skipped: ' + e.message);
  }
  return { properties: list, error: error };
}

function findMatchingProperty_(discovered, product, domain, measurementId) {
  var targetMid = String(measurementId || '').trim().toUpperCase();
  if (targetMid) {
    for (var m = 0; m < discovered.length; m++) {
      if ((discovered[m].measurementIds || []).indexOf(targetMid) !== -1) {
        return discovered[m];
      }
    }
  }
  var slug = domain.replace(/\.com$/i, '').toLowerCase();
  var prod = product.toLowerCase().replace(/\s+/g, '');
  for (var i = 0; i < discovered.length; i++) {
    var name = discovered[i].displayName.toLowerCase().replace(/\s+/g, '');
    if (name.indexOf(slug) !== -1 || name.indexOf(prod) !== -1) return discovered[i];
  }
  return null;
}

function notifyUi_(title, message) {
  try {
    SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (_headless) {
    // Safe no-op when invoked by a time-driven trigger
  }
}

function readActiveSites_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sites');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues();
  return values
    .filter(function (r) { return String(r[5]).toUpperCase() !== 'FALSE' && String(r[1]).trim() !== ''; })
    .map(function (r) {
      return {
        product: String(r[0]).trim(),
        domain: String(r[1]).trim(),
        ga4PropertyId: String(r[2]).trim(),
        gscSiteUrl: String(r[3]).trim(),
        cfZoneId: String(r[4]).trim(),
      };
    });
}

function ensureTab_(ss, name, headers) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function writeTabRows_(sheet, rows) {
  if (!sheet) return;
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }
}

function emptyGa4Metrics_() {
  return {
    users: 0, sessions: 0, pageviews: 0,
    appOpen: 0, inputLoaded: 0, featureUsed: 0, outputExported: 0,
    featureErrors: 0, exceptions: 0, uiFriction: 0, siblingClicks: 0,
    features: [], frictionAndErrors: [], webVitals: [],
    error: '',
  };
}

function emptyGscMetrics_() {
  return { impressions: 0, clicks: 0, ctrPct: 0, avgPosition: 0, topQueries: [], error: '' };
}

function round1_(n) { return Math.round(n * 10) / 10; }
function round2_(n) { return Math.round(n * 100) / 100; }
