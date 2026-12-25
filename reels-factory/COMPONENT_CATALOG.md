# ReelFactory v2 Motion-UI Component Catalog (`~/repos/reels-factory/src/shared`)

All **43** components below are exported from `'../../shared'` (in `src/products/<product>/<CompId>.tsx`) or `'../../../../shared'` (inside `src/products/<product>/scenes/<compId>/Scene0N.tsx`).
Every visual component accepts **`styleId: ReelStyleId`** (`'minimalistic' | 'minimalistic-dark-spotlight' | 'blueprint' | 'blueprint-light-sheet' | 'bouncy' | 'tech'`) and obeys the `1080×1920` spatial grid (`top 245px` & `bottom 390px` IG HUD margins; center stage `912×984` at `x = 84..996, y = 524..1508`).

> **Hard Rules for Scene Builders:**
> 1. **Never** invent prop names — use the exact signatures below.
> 2. **Never** use CSS `transition`, `@keyframes`, `Math.random()`, raw emoji icons, neon glow halos, or dark-pill karaoke caption boxes.
> 3. Inside an isolated `<Scene0N />` wrapped by `<Sequence from={clip.startFrame}>`, `useCurrentFrame()` starts at **`0` (`localFrame`)**! Pass scene-local trigger frames (`e.g. flipFrame={18}`) relative to `0`, NOT global video frames.

---

## A. Core Composition Shell & Audio (`src/shared/`)

| # | Component | Purpose | Key Props |
| :- | :--- | :--- | :--- |
| 1 | `ReelFontLoader` | Preloads self-hosted `Geist`, `Geist Mono`, `Instrument Serif` before Frame 0 (`delayRender`) | `{ children }` |
| 2 | `StudioGridCanvas` | Renders pinned architectural grid + Blueprint corner L-crop marks & `FIG. 01` header | `{ styleId, blueprintFigLabel?, blueprintRevLabel?, subtleGridDrift?, children }` |
| 3 | `ChapterPillBar` | Minimalist `01` `[ 02 · STEP ]` `03` progress strip at `y = 280px` | `{ steps: {num,label}[], activeIndex, styleId, top? }` |
| 4 | `EditorialCaptions` | Upper-third borderless word-timed captions with 5-frame Gaussian focus-snap & phonetic numeral/URL normalizer | `{ clips, styleId, serifWords?, maxWordsPerPhrase?, hasChapterPill? }` |
| 5 | `ReelSoundtrack` | Plays `clips` `<Audio>`, `-20dB` rhythmic bed, and `-2f` AAC-compensated foley `sfxEvents` | `{ clips, musicBed?, bedVolume?, sfxEvents?: {frame, sfx, volume?}[] }` |
| 6 | `ReelVectorIcon` | `2.2px` crisp architectural inline SVG icon (`25` kinds, zero emojis) | `{ kind: VectorIconKind, size?, color?, strokeWidth? }` (`tiktok, reels, shorts, shield, crop, check, alert, code, sliders, spark, eye, download, layers, mute, calendar, mic, users, magnet, clock, terminal, arrow-right, globe, file, bolt, chart, lock`) |

---

## B. Stage Layout, Camera & Z-Depth (`src/shared/kit/LayoutAndMotion.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 7 | `SceneFrame` | Standard wrapper for every `<Scene0N />` (`912×984` safe stage, zero-blank-flash `0.88->1.0` spring entrance) | `{ enterDelayFrames?, align?: 'center'\|'stretch'\|'space-between', paddingRight?, children }` |
| 8 | `DepthFocusLayer` | 1–2 recognizable miniature Z-depth blurred background windows above/below active card (`passwords-tech`) | `{ windows: {title, subtitle, badgeText?, badgeColor?, isLightSurface?}[], placement?: 'top'\|'bottom', blurPx?, opacity? }` |
| 9 | `SplitCompareStage` | Side-by-side 2-column comparison where focus shifts smoothly from right->left or left->right | `{ left, right, initialFocus?: 'left'\|'right'\|'both', switchFocusFrame?, gap? }` |
| 10 | `MacroZoomCamera` | Smooth shake-free spring camera push-in (`1.0x -> targetScale`) onto a detail | `{ zoomStartFrame, zoomEndFrame?, targetScale?, panX?, panY?, children }` |
| 11 | `SpotlightOverlay` | Soft radial spotlight glow over dimmed stage for dramatic dark pivot beats (`DhSXCN0uq96 #12`) | `{ accentColor?, diameter?, children }` |
| 12 | `WiredNodeDiagram` | Full-stage `912×984` SVG Bezier wires + junction dots connecting architecture cards pixel-flush | `{ wires: {fromX, fromY, toX, toY, dashed?}[], styleId, drawStartFrame? }` |

---

## C. Core Interactive UI Primitives (`src/shared/ReelUiPrimitives.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 13 | `TactileTogglePill` | Wide pill header switch flipping `OFF -> ON` (`DhSXCN0uq96 #01->#02`) | `{ label, subBadge?, flipFrame, styleId, leadingIcon?, width? }` |
| 14 | `BentoSparklineCard` | `278px` rounded metric tile with `54px` icon circle, `4.2px` node-tipped sparkline & counting stat | `{ icon, title, metricValue, metricSuffix?, metricPrefix?, points?, activeProgress, isDarkAnomaly?, styleId, enterFrame? }` |
| 15 | `CrispBrowserCard` | Clean macOS/web surface card (`traffic lights` + URL bar, optional dark chrome & Z-blur) | `{ url, title?, styleId, darkChrome?, blurPx?, dimOpacity?, width?, children }` |
| 16 | `CurvedVectorCursor` | Quadratic-arc vector pointer cursor with click press & ripple ring (never linear straight lines) | `{ fromX, fromY, toX, toY, moveStartFrame, moveDurationFrames?, clickFrame?, accentColor?, hideAfterFrame? }` |
| 17 | `CleanPromptEndCard` | Style-matched final URL/command box typing `<domain>` with blinking caret + vector capability chips | `{ domain, tagline, chips: {icon, label}[], styleId, enterFrame? }` |

---

## D. Charts, Metrics & Architectural Diagrams (`src/shared/kit/DataAndDiagrams.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 18 | `PodiumStepBars` | 3–4 flush ascending podium bars with middle mini-diagrams & icons (`DhSXCN0uq96 #04`) | `{ steps: {num, label, icon, middleStat?, middleSub?, targetHeight?, highlightLight?}[], styleId, enterFrame? }` |
| 19 | `BigStatCounter` | Left-aligned monumental `78px` tabular counter (`made-twice-navy #02`, safe from IG right rail) | `{ label, fromValue?, toValue, prefix?, suffix?, staticDisplayOverride?, countStartFrame?, countDurationFrames?, useAccent?, styleId }` |
| 20 | `MetricBentoGrid` | Complete monumental toggle + `2×3` `BentoSparklineCard` wall + bottom summary bar | `{ toggleLabel, toggleBadgeOff?, toggleBadgeOn?, flipFrame, cards, summaryLabel?, summaryValueOff?, summaryValueOn?, styleId }` |
| 21 | `HorizontalBarRace` | 3–5 horizontal animated comparison bars with tabular counting numbers & winner highlight | `{ title, items: {label, value, maxValue, suffix?, isWinner?}[], styleId, enterFrame? }` |
| 22 | `ConversionFunnel` | 3–4 stage vertical spine funnel / retention breakdown (`DhSXCN0uq96 #13`) | `{ stages: {icon, label, metric, subtext, highlight?}[], styleId, enterFrame? }` |
| 23 | `ProcessFlowNodes` | 3–4 vertical connected workflow nodes with active step highlight & completed checkmarks | `{ nodes: {icon, title, detail}[], activeNodeIndex, styleId }` |
| 24 | `TimelineTrack` | Stepped milestone schedule/latency track lighting up at each `triggerFrame` | `{ milestones: {timeLabel, title, badge, triggerFrame}[], styleId }` |
| 25 | `ChecklistCard` | Sequential verification list (`mode="verify"`) OR failed-draft strikethrough list (`mode="strikethrough"`, bounded strictly to filename width) | `{ header, mode: 'verify'\|'strikethrough', rows: {label, status, triggerFrame}[], styleId }` |
| 26 | `ComparisonMatrix` | Clean 3-column `Dimension | Old Way | New Way` table | `{ leftTitle, rightTitle, rows: {metric, badVal, goodVal}[], styleId }` |
| 27 | `AudioWaveformBar` | Deterministic harmonic vertical bar waveform + microphone header (`DhSXCN0uq96 #08`) | `{ label, sublabel?, barCount?, styleId }` |

---

## E. CAD Schematics, Devices & App Screens (`src/shared/kit/BlueprintAndDevice.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 28 | `BlueprintPhoneFrame` | Wireframe `9:16` CAD schematic with `1080×1920` exterior dimension arrows, shutters & laser scanline | `{ topObstructionLabel?, bottomObstructionLabel?, rightRailLabel?, centerLabel?, topShutterFrame?, bottomShutterFrame?, rightRailFrame?, showExteriorDimensions?, showLaserScanline?, width?, height?, styleId }` |
| 29 | `BlueprintEquivalence` | Iconic twin-frame `FRAME A ≈ FRAME B` blueprint comparison (`made-twice-navy #06`) | `{ leftCaption, leftMetric, leftSub, rightCaption, rightMetric, rightBadge, styleId }` |
| 30 | `SpecSheetMarquee` | `REV B` `2×2` spec sheet inside 4-handle `#2563EB` dashed CAD marquee + `(+)` crosshair + 3-chip strip + monumental footer | `{ specs: {key, value, note, highlight?}[], stripItems?, footerOverline, footerTitle, styleId, marqueeStartFrame? }` |
| 31 | `IphonePreviewFrame` | Dynamic Island `9:16` iPhone frame with real `2x` photo/capture, floating verified pill & bottom handle bar | `{ imageSrc?, badgeLeftText?, badgeRightText?, captionHandleText?, width?, height?, styleId, children? }` |
| 32 | `CodeSqlInspector` | Dark `Geist Mono` SQL/JSON/CLI parameter inspector table with row-by-row accent illumination (`passwords-tech #02`) | `{ windowTitle, queryLine, rows: {key, value, pill, highlightAtFrame}[], footerPills?, styleId }` |
| 33 | `BeforeAfterSlider` | Split wipe comparing Before vs After `2x` product views with animated vertical handle | `{ beforeNode, afterNode, beforeLabel?, afterLabel?, wipeStartFrame, wipeDurationFrames?, height?, styleId }` |
| 34 | `LiveScreenshotZoom` | Sharp `2x` Playwright capture inside `CrispBrowserCard` with smooth focal zoom & callout pill | `{ url, imageSrc, calloutText?, zoomStartFrame?, zoomScale?, originXPercent?, originYPercent?, styleId }` |
| 35 | `InteractiveToggleList` | 3–5 crisp rows with sequential spring toggle switches | `{ header, items: {icon, label, sub, flipFrame}[], styleId }` |
| 36 | `CalendarScheduleGrid` | 7-column `MON–SUN` content/automation calendar filling slots with spring checkmarks (`DhSXCN0uq96 #10`) | `{ title, filledSlotsCount?, startPopFrame?, styleId }` |
| 37 | `AudienceCrowdMatrix` | `4×5` vector audience/seat matrix lighting up sequentially with live reach counter (`DhSXCN0uq96 #11`) | `{ badgeLabel, totalCount?, activeCount, counterLabel, counterValue, styleId, startFrame? }` |

---

## F. Editorial Metaphors, Receipts, Stamps & Covers (`src/shared/kit/MetaphorsAndStamps.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 38 | `TactileStampBadge` | Angled `-4°` vector rubber-stamp seal (`BLOCKED`, `DONE`, `VERIFIED`) with spring slam | `{ text, angleDeg?, variant?: 'accent'\|'danger'\|'success', slamFrame?, styleId }` |
| 39 | `ReceiptSpendCard` | Cost/metric receipt card counting `$0 -> $max` + status pill flipping `VISIBLE -> BLOCKED` + tilted warning chip | `{ overline, metricLabel, maxAmount, prefix?, suffix?, statusRowLabel, statusBefore, statusAfter, flipFrame, footnoteTitle?, footnoteDetail?, styleId }` |
| 40 | `CollisionCalloutModal` | Dark spotlight collision modal with 100% opaque crossed-speaker/alert disc (zero glyph bleed) | `{ headerTag, targetBadgeText, obstructionIcon?, obstructionLabel?, footerLabel, footerStat, enterFrame? }` |
| 41 | `FloatingCommentTrigger` | `DhSXCN0uq96 #16` DM-automation keyword card (`APP|`) + surrounding circular vector capability icons | `{ keyword, subtitle, surroundingIcons?, enterFrame?, styleId }` |
| 42 | `SegmentedPlatformPills` | Live cycling preset selector rows (`TikTok 9:16`, `IG Reels`, `YT Shorts`) | `{ items: {label, status, isHealthy?}[], activeIndex, styleId }` |
| 43 | `GridCoverFrame` | Dedicated `1080×1920` Instagram Cover composition strictly inside `3:4` (`1080×1440`) & `1:1` (`1080×1080`) profile-grid safe crops | `{ kicker, headline, accentWord?, visualNode, styleId }` |
