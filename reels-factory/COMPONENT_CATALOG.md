# ReelFactory v5.0 Motion-UI Component Catalog (`~/repos/reels-factory/src/shared`)

All **50** components below are exported from `'../../shared'` (in `src/products/<product>/<CompId>.tsx`).
Every visual component accepts **`styleId: ReelStyleId`** (`'minimalistic' | 'minimalistic-dark-spotlight' | 'blueprint' | 'blueprint-light-sheet' | 'bouncy' | 'tech'`) and obeys the `1080×1920` spatial grid (`top 245px` & `bottom 390px` IG HUD margins; center stage `912×984` at `x = 84..996, y = 524..1508`).

> **Hard Rules for Story-World Builders (`v5.0`):**
> 1. **Never** invent prop names — use the exact signatures below.
> 2. **Never** use CSS `transition`, `@keyframes`, `Math.random()`, raw emoji icons, neon glow halos, `< 22px` phone micro-chrome, rainbow wireframe pastel tiles, or dark-pill karaoke caption boxes.
> 3. Shift camera scale, zoom-through, or primary stage state every `1.5s–2.4s` (zero `> 2.5s` static outer holds!) and animate broken -> fixed healing **live on-camera** with staggered secondary physics.

---

## A. Core Composition Shell & Audio (`src/shared/`)

| # | Component | Purpose | Key Props |
| :- | :--- | :--- | :--- |
| 1 | `ReelFontLoader` | Preloads self-hosted `Geist`, `Geist Mono`, `Instrument Serif` before Frame 0 (`delayRender`) | `{ children }` |
| 2 | `StudioGridCanvas` | Renders pinned architectural grid + Blueprint corner L-crop marks & `FIG. 01` header | `{ styleId, blueprintFigLabel?, blueprintRevLabel?, subtleGridDrift?, children }` |
| 3 | `ChapterPillBar` | Minimalist `01` `[ 02 · STEP ]` `03` progress strip at `y = 280px` | `{ steps: {num,label}[], activeIndex, styleId, top? }` |
| 4 | `EditorialCaptions` | Upper-third borderless pure-`Geist` progressive word-by-word `5`-frame Gaussian blur-in captions (`1–4` words/beat, zero pre-parked ghost haze) & phonetic numeral/URL normalizer | `{ clips, styleId, maxWordsPerPhrase?, hasChapterPill? }` |
| 5 | `ReelSoundtrack` | Plays continuous single-take `fullVoAudioFile` (or per-clip fallback), dry studio mix (`musicBed='none'` default), and `-2f` AAC-compensated foley `sfxEvents` | `{ clips, fullVoAudioFile?, fullVoStartFrame?, fullVoPlaybackRate?, musicBed?, bedVolume?, sfxEvents?: {frame, sfx, volume?}[] }` |
| 6 | `ReelVectorIcon` | `2.2px` crisp architectural inline SVG icon (`25` kinds, zero emojis) | `{ kind: VectorIconKind, size?, color?, strokeWidth? }` (`tiktok, reels, shorts, shield, crop, check, alert, code, sliders, spark, eye, download, layers, mute, calendar, mic, users, magnet, clock, terminal, arrow-right, globe, file, bolt, chart, lock`) |

---

## B. Stage Layout, Camera & Z-Depth (`src/shared/kit/LayoutAndMotion.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 7 | `SceneFrame` | Standard wrapper for `<Scene0N />` (`912×984` safe stage) with directional velocity whip-pan / zoom transitions (`whip-left`, `whip-up`, `zoom-in`) | `{ enterDelayFrames?, align?, paddingRight?, enterTransition?: 'soft-rise'\|'whip-left'\|'whip-right'\|'whip-up'\|'zoom-in'\|'zoom-out'\|'none', exitTransition?, sceneDurationInFrames?, children }` |
| 8 | `SpatialWorldCamera` | Persistent multi-surface world camera (`passwords-tech` & `made-twice-navy`): pans/zooms smoothly across 2–4 connected surfaces while unfocused surfaces depth-blur (`blur(5px)`) | `{ surfaces: {id, cx, cy, width, content}[], shots: {startFrame, focusId: string\|'all', scale?, offsetX?, offsetY?}[], wires?, styleId }` |
| 9 | `DepthFocusLayer` | 1–2 recognizable miniature Z-depth blurred background windows above/below active card (`passwords-tech`) | `{ windows: {title, subtitle, badgeText?, badgeColor?, isLightSurface?}[], placement?: 'top'\|'bottom', blurPx?, opacity? }` |
| 10 | `SplitCompareStage` | Side-by-side 2-column comparison where focus shifts smoothly from right->left or left->right | `{ left, right, initialFocus?: 'left'\|'right'\|'both', switchFocusFrame?, gap? }` |
| 11 | `MacroZoomCamera` | Smooth shake-free spring camera push-in (`1.0x -> targetScale`) onto a detail | `{ zoomStartFrame, zoomEndFrame?, targetScale?, panX?, panY?, children }` |
| 12 | `SpotlightOverlay` | Soft radial spotlight glow over dimmed stage for dramatic dark pivot beats (`DhSXCN0uq96 #12`) | `{ accentColor?, diameter?, children }` |
| 13 | `WiredNodeDiagram` | Full-stage `912×984` SVG Bezier wires + junction dots connecting architecture cards pixel-flush | `{ wires: {fromX, fromY, toX, toY, dashed?}[], styleId, drawStartFrame? }` |

---

## C. Core Interactive UI Primitives (`src/shared/ReelUiPrimitives.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 14 | `TactileTogglePill` | Wide pill header switch flipping `OFF -> ON` (`DhSXCN0uq96 #01->#02`) | `{ label, subBadge?, flipFrame, styleId, leadingIcon?, width? }` |
| 15 | `BentoSparklineCard` | `278px` rounded metric tile with `54px` icon circle, `4.2px` node-tipped sparkline & counting stat | `{ icon, title, metricValue, metricSuffix?, metricPrefix?, points?, activeProgress, isDarkAnomaly?, styleId, enterFrame? }` |
| 16 | `CrispBrowserCard` | Clean macOS/web surface card (`traffic lights` + URL bar, optional dark chrome & Z-blur) | `{ url, title?, styleId, darkChrome?, blurPx?, dimOpacity?, width?, children }` |
| 17 | `CurvedVectorCursor` | Quadratic-arc vector pointer cursor with click press & ripple ring (never linear straight lines) | `{ fromX, fromY, toX, toY, moveStartFrame, moveDurationFrames?, clickFrame?, accentColor?, hideAfterFrame? }` |
| 18 | `CleanPromptEndCard` | Style-matched final URL/command box typing `<domain>` with blinking caret + vector capability chips | `{ domain, tagline, chips: {icon, label}[], styleId, enterFrame? }` |

---

## D. Charts, Metrics & Architectural Diagrams (`src/shared/kit/DataAndDiagrams.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 19 | `PodiumStepBars` | 3–4 flush ascending podium bars with middle mini-diagrams & icons (`DhSXCN0uq96 #04`) | `{ steps: {num, label, icon, middleStat?, middleSub?, targetHeight?, highlightLight?}[], styleId, enterFrame? }` |
| 20 | `BigStatCounter` | Left-aligned monumental `78px` tabular counter (`made-twice-navy #02`, safe from IG right rail) | `{ label, fromValue?, toValue, prefix?, suffix?, staticDisplayOverride?, countStartFrame?, countDurationFrames?, useAccent?, styleId }` |
| 21 | `MetricBentoGrid` | Complete monumental toggle + `2×3` `BentoSparklineCard` wall + bottom summary bar | `{ toggleLabel, toggleBadgeOff?, toggleBadgeOn?, flipFrame, cards, summaryLabel?, summaryValueOff?, summaryValueOn?, styleId }` |
| 22 | `HorizontalBarRace` | 3–5 horizontal animated comparison bars with tabular counting numbers & winner highlight | `{ title, items: {label, value, maxValue, suffix?, isWinner?}[], styleId, enterFrame? }` |
| 23 | `ConversionFunnel` | 3–4 stage vertical spine funnel / retention breakdown (`DhSXCN0uq96 #13`) | `{ stages: {icon, label, metric, subtext, highlight?}[], styleId, enterFrame? }` |
| 24 | `ProcessFlowNodes` | 3–4 vertical connected workflow nodes with active step highlight & completed checkmarks | `{ nodes: {icon, title, detail}[], activeNodeIndex, styleId }` |
| 25 | `TimelineTrack` | Stepped milestone schedule/latency track lighting up at each `triggerFrame` | `{ milestones: {timeLabel, title, badge, triggerFrame}[], styleId }` |
| 26 | `ChecklistCard` | Sequential verification list (`mode="verify"`) OR failed-draft strikethrough list (`mode="strikethrough"`, bounded strictly to filename width) | `{ header, mode: 'verify'\|'strikethrough', rows: {label, status, triggerFrame}[], styleId }` |
| 27 | `ComparisonMatrix` | Clean 3-column `Dimension | Old Way | New Way` table | `{ leftTitle, rightTitle, rows: {metric, badVal, goodVal}[], styleId }` |
| 28 | `AudioWaveformBar` | Deterministic harmonic vertical bar waveform + microphone header (`DhSXCN0uq96 #08`) | `{ label, sublabel?, barCount?, styleId }` |

---

## E. CAD Schematics, Devices & App Screens (`src/shared/kit/BlueprintAndDevice.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 29 | `BlueprintPhoneFrame` | Wireframe `9:16` CAD schematic with `1080×1920` exterior dimension arrows, shutters & laser scanline | `{ topObstructionLabel?, bottomObstructionLabel?, rightRailLabel?, centerLabel?, topShutterFrame?, bottomShutterFrame?, rightRailFrame?, showExteriorDimensions?, showLaserScanline?, width?, height?, styleId }` |
| 30 | `BlueprintEquivalence` | Iconic twin-frame `FRAME A ≈ FRAME B` blueprint comparison (`made-twice-navy #06`) | `{ leftCaption, leftMetric, leftSub, rightCaption, rightMetric, rightBadge, styleId }` |
| 31 | `SpecSheetMarquee` | `REV B` `2×2` spec sheet inside 4-handle `#2563EB` dashed CAD marquee + `(+)` crosshair + 3-chip strip + monumental footer | `{ specs: {key, value, note, highlight?}[], stripItems?, footerOverline, footerTitle, styleId, marqueeStartFrame? }` |
| 32 | `IphonePreviewFrame` | Dynamic Island `9:16` iPhone frame with real `2x` photo/capture, floating verified pill & bottom handle bar | `{ imageSrc?, badgeLeftText?, badgeRightText?, captionHandleText?, width?, height?, styleId, children? }` |
| 33 | `CodeSqlInspector` | Dark `Geist Mono` SQL/JSON/CLI parameter inspector table with row-by-row accent illumination (`passwords-tech #02`) | `{ windowTitle, queryLine, rows: {key, value, pill, highlightAtFrame}[], footerPills?, styleId }` |
| 34 | `BeforeAfterSlider` | Split wipe comparing Before vs After `2x` product views with animated vertical handle | `{ beforeNode, afterNode, beforeLabel?, afterLabel?, wipeStartFrame, wipeDurationFrames?, height?, styleId }` |
| 35 | `LiveScreenshotZoom` | Sharp `2x` Playwright capture inside `CrispBrowserCard` with smooth focal zoom & callout pill | `{ url, imageSrc, calloutText?, zoomStartFrame?, zoomScale?, originXPercent?, originYPercent?, styleId }` |
| 36 | `InteractiveToggleList` | 3–5 crisp rows with sequential spring toggle switches | `{ header, items: {icon, label, sub, flipFrame}[], styleId }` |
| 37 | `CalendarScheduleGrid` | 7-column `MON–SUN` content/automation calendar filling slots with spring checkmarks (`DhSXCN0uq96 #10`) | `{ title, filledSlotsCount?, startPopFrame?, styleId }` |
| 38 | `AudienceCrowdMatrix` | `4×5` vector audience/seat matrix lighting up sequentially with live reach counter (`DhSXCN0uq96 #11`) | `{ badgeLabel, totalCount?, activeCount, counterLabel, counterValue, styleId, startFrame? }` |

---

## F. Editorial Metaphors, Receipts, Stamps & Covers (`src/shared/kit/MetaphorsAndStamps.tsx`)

| # | Component | Best For | Key Props |
| :- | :--- | :--- | :--- |
| 39 | `TactileStampBadge` | Angled `-4°` vector rubber-stamp seal (`BLOCKED`, `DONE`, `VERIFIED`) with spring slam | `{ text, angleDeg?, variant?: 'accent'\|'danger'\|'success', slamFrame?, styleId }` |
| 40 | `ReceiptSpendCard` | Cost/metric receipt card counting `$0 -> $max` + status pill flipping `VISIBLE -> BLOCKED` + tilted warning chip | `{ overline, metricLabel, maxAmount, prefix?, suffix?, statusRowLabel, statusBefore, statusAfter, flipFrame, footnoteTitle?, footnoteDetail?, styleId }` |
| 41 | `CollisionCalloutModal` | Dark spotlight collision modal with 100% opaque crossed-speaker/alert disc (zero glyph bleed) | `{ headerTag, targetBadgeText, obstructionIcon?, obstructionLabel?, footerLabel, footerStat, enterFrame? }` |
| 42 | `FloatingCommentTrigger` | `DhSXCN0uq96 #16` DM-automation keyword card (`APP|`) + surrounding circular vector capability icons | `{ keyword, subtitle, surroundingIcons?, enterFrame?, styleId }` |
| 43 | `SegmentedPlatformPills` | Live cycling preset selector rows (`TikTok 9:16`, `IG Reels`, `YT Shorts`) | `{ items: {label, status, isHealthy?}[], activeIndex, styleId }` |
| 44 | `GridCoverFrame` | Dedicated `1080×1920` Instagram Cover composition strictly inside `3:4` (`1080×1440`) & `1:1` (`1080×1080`) profile-grid safe crops | `{ kicker, headline, accentWord?, visualNode, styleId }` |
| 45 | `MonumentalNumberStage` | Borderless grid-native `360px` architectural numeral + orbiting vector badges (`DhSXCN0uq96` `"5"` & `"0"`, zero box clutter) | `{ numeral, caption, badges?: {icon, label}[], useAccentNumeral?, enterFrame?, styleId }` |
| 46 | `SplitFlapBoard` | Tactile mechanical split-flap departure / verdict sign (`overbooking-bouncy 00:16`) locking characters left-to-right | `{ kickerLeft, kickerRight, line1, line2?, lockStartFrame?, styleId }` |
| 47 | `TicketCascadePile` | Physical scattering cards/tickets that burst onto the grid and snap into a sorted matrix at `sortFrame` (`overbooking-bouncy 00:01`) | `{ tickets: {code, label, isFlagged?}[], sortFrame, styleId }` |

---

## G. Self-Explanatory Real-World Visual Story Stages (`Sound-Off Mute Test` · `src/shared/kit/RealWorldStages.tsx`)

| # | Component | Best For (100% Clear on Mute!) | Key Props |
| :- | :--- | :--- | :--- |
| 48 | `LiteralSocialPhoneStage` | Recognizable TikTok/Reels/Shorts phone playing a real photo post where Heart/Comment/Share buttons & `@yourbrand` bar visibly cover the headline & CTA (`fixProgress=0`), then physically glide into the clean center Safe Zone (`fixProgress -> 1`) | `{ appMode?: 'TikTok'\|'Reels'\|'Shorts'\|'All 3 Apps', postHeadline?, postCtaText?, fixProgress: 0..1, imageSrc?, statusLabelBroken?, statusLabelFixed?, styleId }` |
| 49 | `LiteralProfileGridStage` | Recognizable Instagram `@handle` profile page with `3×2` thumbnail grid where cover titles are visibly sliced in half at top/bottom (`fixProgress=0`), then center cleanly inside every grid square (`fixProgress -> 1`) | `{ handle?, fixProgress: 0..1, cropModeLabel?, styleId }` |
| 50 | `LiteralColorblindStage` | Recognizable `"Publish Changes?"` modal with Red `Delete All` vs Green `Save Work` buttons; sliding `"Colorblind View (1 in 12 Men)"` wipe lens (`lensProgress: 0..1`) turns both buttons identical olive-brown, then `fixProgress: 0..1` shifts them to distinct Crimson Outline vs Solid Cobalt | `{ lensProgress: 0..1, fixProgress: 0..1, styleId }` |
