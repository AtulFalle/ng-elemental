# Changelog

All notable changes to `@ng-elemental/cli` and `@ng-elemental/mcp` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.4.0] - 2027-01-01

### Added

- blocks: analytics overview and report chart card blocks (CH11, part 2) (#621)
- charts: interactive legend for donut, radar and scatter (CH12, part 2) (#622)
- charts: drill-down with el-chart-drill, a breadcrumb path that moves focus between levels (CH13, part 2) (#623)
- image-compare: el-image-compare with a draggable divider that is a slider, horizontal or vertical (CM4, part 1) (#678)
- charts: notes pinned to points and category labels as buttons (CH14, part 2) (#624)
- charts: syncId shares the crosshair, tooltip and zoomed range between charts (CH15, part 1) (#625)
- time-picker: el-time-picker and el-date-time-picker (IN1) (#626)
- navigation-menu: el-navigation-menu with flyout panels of grouped links (IN2) (#627)
- item: el-item and el-item-group rows with media, title, description and actions (IN3) (#628)
- rich-text: el-rich-text with its own document model, toolbar, undo and redo, and sanitised paste (CM1, part 1) (#675)
- transfer: el-transfer with checkbox lists, counted move buttons, search and target reorder (IN9) (#634)
- anchor: el-anchor, a table of contents that follows the scroll (CM8) (#682)
- color-picker: el-color-picker and el-color-area (IN4, part 1) (#629)
- tree-select: el-tree-select with search, cascading multi-select chips and lazy children (IN5) (#630)
- mentions: el-mentions with trigger characters, options or search, plain-text inserts and mentioned ids (IN6) (#632)
- native-select: el-native-select, a real select with our chevron, sizes, states, groups and field support (IN7) (#633)
- diff: el-diff with a Myers line diff, word highlights, unified and split views and folded runs (CM2) (#676)
- json-viewer: el-json-viewer with folding rows, pages of 100, cut long strings, and copy value or path (CM3) (#677)
- qr-code: el-qr-code with its own encoder: byte mode, versions 1 to 40, levels L to H, optional centre image (CM5) (#679)
- watermark: el-watermark tiles text or an image over its content, aria-hidden, printed, put back if removed (CM6) (#680)
- inline-edit: el-inline-edit, text that turns into an input with save, cancel and validation (CM7) (#681)
- fab: el-fab with a menu of actions as a list or a fan, and el-back-to-top (CM9) (#683)
- charts: elChartHighlight, el-table highlightedRow and el-sparkline syncId link a chart to a table, sparkline or list (CH15) (#688)
- charts: legendPosition and legendTemplate for radar and scatter, live values on the radar (CH12, part 3) (#691)
- charts: labelButtons makes value and point labels buttons that emit labelClick (CH14, part 3) (#692)
- meter-group: el-meter-group, one meter split into labelled parts, horizontal or vertical (CM10) (#693)

### Fixed

- charts: read date-only strings as local midnight (#686)

## [2.4.0] - 2027-01-01

### Added

- blocks: analytics overview and report chart card blocks (CH11, part 2) (#621)
- charts: interactive legend for donut, radar and scatter (CH12, part 2) (#622)
- charts: drill-down with el-chart-drill, a breadcrumb path that moves focus between levels (CH13, part 2) (#623)
- image-compare: el-image-compare with a draggable divider that is a slider, horizontal or vertical (CM4, part 1) (#678)
- charts: notes pinned to points and category labels as buttons (CH14, part 2) (#624)
- charts: syncId shares the crosshair, tooltip and zoomed range between charts (CH15, part 1) (#625)
- time-picker: el-time-picker and el-date-time-picker (IN1) (#626)
- navigation-menu: el-navigation-menu with flyout panels of grouped links (IN2) (#627)
- item: el-item and el-item-group rows with media, title, description and actions (IN3) (#628)
- rich-text: el-rich-text with its own document model, toolbar, undo and redo, and sanitised paste (CM1, part 1) (#675)
- transfer: el-transfer with checkbox lists, counted move buttons, search and target reorder (IN9) (#634)
- anchor: el-anchor, a table of contents that follows the scroll (CM8) (#682)
- color-picker: el-color-picker and el-color-area (IN4, part 1) (#629)
- tree-select: el-tree-select with search, cascading multi-select chips and lazy children (IN5) (#630)
- mentions: el-mentions with trigger characters, options or search, plain-text inserts and mentioned ids (IN6) (#632)
- native-select: el-native-select, a real select with our chevron, sizes, states, groups and field support (IN7) (#633)
- diff: el-diff with a Myers line diff, word highlights, unified and split views and folded runs (CM2) (#676)
- json-viewer: el-json-viewer with folding rows, pages of 100, cut long strings, and copy value or path (CM3) (#677)
- qr-code: el-qr-code with its own encoder: byte mode, versions 1 to 40, levels L to H, optional centre image (CM5) (#679)
- watermark: el-watermark tiles text or an image over its content, aria-hidden, printed, put back if removed (CM6) (#680)
- inline-edit: el-inline-edit, text that turns into an input with save, cancel and validation (CM7) (#681)
- fab: el-fab with a menu of actions as a list or a fan, and el-back-to-top (CM9) (#683)
- charts: elChartHighlight, el-table highlightedRow and el-sparkline syncId link a chart to a table, sparkline or list (CH15) (#688)
- charts: legendPosition and legendTemplate for radar and scatter, live values on the radar (CH12, part 3) (#691)
- charts: labelButtons makes value and point labels buttons that emit labelClick (CH14, part 3) (#692)
- meter-group: el-meter-group, one meter split into labelled parts, horizontal or vertical (CM10) (#693)

### Fixed

- charts: read date-only strings as local midnight (#686)

## [2.4.0] - 2027-01-01

### Added

- `block/analytics-overview`: figures with sparklines, visitors per day with a 7, 30 or 90 day range, and visitors by source (CH11, #621).
- `block/report-chart-card`: a chart card with a period select, download as PNG or SVG, copy as CSV and the period total (CH11, #621).
- `el-radar-chart` and `el-scatter-chart`: legend toggles with `hiddenSeries`, isolate, hover dimming, `legendMax` and `legendClick`. `el-donut-chart`: `legendToggle` and `hiddenSlices` switch slices off, and the total and shares follow. `charts/core`: `toggleHiddenKey`, `isolateHiddenKey` and `ElChartLegendChange` (CH12, #622).
- `el-radar-chart` and `el-scatter-chart`: `legendPosition` (`top`, `right`, `bottom`, `none`) and `legendTemplate`; `legendValues` on `el-radar-chart` shows each series' value on the chosen axis (CH12, #691).
- `el-chart`: `drillable`, `drillDown` and `focusRow()`, and `el-chart-drill`, a breadcrumb drill path that moves focus between levels and zooms between them (at once under reduced motion). `el-breadcrumb-item` takes `button` and `currentType` (CH13, #623).
- `el-chart`: `annotations`, numbered note pins listed in the table view and the description, with `annotationsEditable`, `annotationEdit` and `annotationDelete`; `axisLabelButtons` and `axisLabelClick` for category labels as buttons. `el-chart-table` takes `notes` (CH14, #624).
- `el-chart`: `labelButtons` makes value and point labels buttons (one tab stop per set, arrow keys, 24 px hit area) that emit `labelClick` (`ElChartLabelEvent`: key, index, x, value, text, total) (CH14, #692).
- `el-chart`: `syncId` shares the crosshair, tooltip and zoomed range between charts; `ElChartSync` in `charts/core` (CH15, #625).
- `elChartHighlight` directive in `charts/core`: links any element to a `syncId` group (hover or focus moves the charts' crosshair; `el-chart-highlight--active` while a chart points at it). `el-table` gains `highlightRows` and `[(highlightedRow)]`; `el-sparkline` gains `syncId` and `keys` (CH15, #688).
- `el-time-picker` and `el-date-time-picker` (`add time-picker`): a time on its own as `HH:mm` with typing, arrow keys per segment and a listbox of times every `step` minutes, `hourCycle` 12/24 from the locale, `min`/`max`; and a date and a time together in one panel, as a `Date`. Both work with signal, reactive and template-driven forms (IN1, #626).
- `el-navigation-menu` (`add navigation-menu`): top-bar navigation with flyout panels of grouped links on the disclosure navigation pattern; hover intent with open and close delays, one panel at a time with a background that animates between panel sizes (none under reduced motion), and a stacked layout when the items do not fit or below `collapseAt` (IN2, #627).
- `el-item` and `el-item-group` (`add item`): one row with media, title, description and actions in plain, outline and muted variants and sm/md sizes; a title on an `<a>` or `<button>` makes the whole row clickable while inner actions stay separate; groups are lists with optional separators (IN3, #628).
- `el-color-picker` and `el-color-area` (`add color-picker`): saturation and brightness area (a 2D slider with arrow keys), hue and optional alpha sliders, hex and RGB fields, swatches and an eyedropper where supported; `value` is a `model()` in hex, `rgb()` or `oklch()` (IN4, #629).
- `el-tree-select` (`add tree-select`): a select whose options are a tree, with search that opens the path to each match, single or multiple choice with cascading checkboxes and chips, children loaded on demand through a `loader`, and signal forms support. `el-tree` gains `checkNodes`, `selected` and `focusNode()` (IN5, #630).
- `el-mentions` (`add mentions`): wraps a textarea, `el-textarea` or `el-chat-input` so typing `@` (or any trigger) opens a suggestion list from `options` or a `search` function, inserts the pick as plain text in a configurable `format`, and keeps the mentioned ids in `[(mentions)]` (IN6, #632).
- `el-native-select` (`add native-select`): a real `<select>` styled like the other inputs, with our chevron, sizes, error and disabled states, option groups and disabled options, `el-field` integration and signal forms support (IN7, #633).
- `el-cascader` (`add cascader`): pick a path through nested options in columns that open as you pick, with search that lists full paths, single or multiple picks, children loaded on demand and one list with a Back button below a container width (IN8, #674, shipped through #630).
- `el-transfer` (`add transfer`): two lists with checkboxes, move buttons named by count ("Move 3 to Selected"), search per list and optional keyboard and pointer reorder of the target through `el-sortable-list`; `value` is the target ids, in order, and works with Angular forms (IN9, #634).
- `el-rich-text` (`add rich-text`): a small rich text editor with its own document model: paragraphs, bold, italic, bulleted and numbered lists and links, a toolbar with arrow keys and shortcuts, undo and redo, and paste that keeps only that formatting; `value` is sanitised HTML or markdown (CM1, #675).
- `el-diff` (`add diff`): line diff of two texts or a unified diff, with word-level highlights, unified or split view, folded unchanged runs that are not rendered, + / − signs with screen reader labels, and the `el-code-block` highlighter (CM2, #676).
- `el-json-viewer` (`add json-viewer`): a folding tree of a JSON value with types in colour, `expandDepth`, pages of 100 for long arrays and objects, cut long strings, and copy value or path on each row (button or C / P), on the ARIA tree pattern (CM3, #677).
- `el-image-compare` (`add image-compare`): before and after images with a draggable divider that is a labelled slider (arrow keys, Page Up / Down, Home / End), horizontal or vertical, two-way `position` (CM4, #678).
- `el-qr-code` (`add qr-code`): QR codes in SVG from text, with its own encoder (byte mode, versions 1 to 40, error correction L to H), colour roles, a light tile in dark mode by default, and an optional centre image (CM5, #679).
- `el-watermark` (`add watermark`): repeats text (one or more lines) or an image over its content with angle, gap, opacity and a colour role; ignores the pointer, is `aria-hidden`, prints, and is put back if removed (CM6, #680).
- `el-inline-edit` (`add inline-edit`): text that turns into an input on click; Enter or Save keeps the change, Escape or Cancel drops it, focus returns to the "Edit <label>" button, and a `validate` message keeps the editor open and is announced (CM7, #681).
- `el-anchor` (`add anchor`): a table of contents that follows the scroll, from items or the headings of a container, with `aria-current="location"`, smooth scrolling (instant under reduced motion) and an offset for sticky headers (CM8, #682).
- `el-fab` and `el-fab-action` (`add fab`): a floating action button that is a menu button when it has actions, opening as a list with labels or a fan of icons, clear of safe-area insets, with no movement under reduced motion; `el-back-to-top` appears after a scroll distance, scrolls up and moves focus (CM9, #683).
- `el-meter-group` (`add meter-group`): one bar split into labelled parts against a max, read as one meter that names every part; horizontal or vertical, legend below, beside or none, colour roles, sizes, and a row for what is left (CM10, #693).

### Changed

- Radar and scatter charts with two or more series: the legend items are buttons and come before the plot in the tab order. Set `[legendToggle]="false"` for the old plain list (CH12, #622).
- `charts/chart` installs `breadcrumb` (and `icon`) for `el-chart-drill` (CH13, #623).

### Fixed

- The download menu of `el-chart-toolbar` has its shadow again (it used a token that does not exist) (CH11, #621).
- Charts with `xType="time"` read date-only strings such as `2026-03-01` as local midnight, so a day no longer lands on the day before in time zones west of UTC, and impossible dates such as `2026-02-30` are NaN instead of rolling over (#686).

## [2.3.0] - 2026-12-30

### Added

- `el-chart` `range` (model) and `zoom`: zoom buttons, + and - keys, Ctrl or ⌘ with the wheel, pinch, drag to pan and double-click to reset; `el-chart-brush`, an overview with a two-thumb window that shares `range` with the chart. `charts/core` gains `ElChartRange`, `rangeIndexes`, `indexRange`, `zoomIndexes` and `panIndexes` (CH6, #606).
- `el-chart` enter animation: bars grow, lines draw and areas fill in once when the chart first scrolls into view (`animate`, off under reduced motion). `tooltipIndicator` (`square`, `dot`, `line`, `dashed`), `tooltipHideLabel`, `tooltipHideIndicator` and `tooltipTemplate`; `el-chart-tooltip` gains `indicator`, `hideLabel`, `hideIndicator` and `template` (CH7, #607).
- `el-donut-chart`: `hole` for a pie, `labels="outside"` with leader lines, an active slice that pulls out on hover or with the arrow keys (`activeIndex`), `groupBelow` / `otherLabel` to fold small slices into Other, `legend` and `centreTemplate` (CH8, #608).
- `el-radial-bar-chart` (`charts/radial-bar`): a few values against one maximum as concentric bars, with a centre value, legend and keyboard steps (CH8, #608).
- `el-scatter-chart` (`charts/scatter`): points on two value axes in one or more series, bubbles from a size per point, a tooltip on the nearest point, arrow-key steps with announcements, and a data table (CH9, #609).
- `el-radar-chart` (`charts/radar`): several measures on axes around a centre, one closed shape per series, with a tooltip per axis, arrow-key steps with announcements, and a data table (CH9, #610).
- Chart export: `exportPng()` (2× by default), `exportSvg()` (text as text, theme colours and fonts written in) and `copyData()` (CSV) on every chart, and `el-chart-toolbar` with a download menu, copy data, the table view and zoom reset (`charts/core`). `el-chart`, `el-scatter-chart` and `el-radar-chart` gain `toggleTable()` and `tableVisible()`; `el-chart`'s `zoomed` and `resetZoom()` are public (CH10, #611).
- `el-heatmap` (`charts/heatmap`): values on a grid of rows and columns as colour steps, or a contribution calendar from `days`, with a Less to More key, values in the cells, a tooltip, arrow-key steps with announcements and a data table (CH9, #612).
- `el-donut-chart` slices sweep in clockwise the first time the chart is seen (`animate`, off under reduced motion) (CH7, #613).
- `el-radial-bar-chart`: `animate` input. The bars sweep in clockwise the first time the chart is seen (CH7, #614).
- Docs: a chart gallery on /docs/charts with 26 set-ups in 8 families, each with copyable markup and a link to its API (CH11, #615).
- `el-chart` legend: `legendPosition` (top, right, bottom, none), live values under the crosshair with `legendValues` and a `legendTotal` row, Alt+click, double-click or Alt+Enter to show one series with a Show all button, `legendMax` with a "+ N more" popover, and `legendTemplate` for custom items (CH12, #617).
- `el-chart`: `selectable` (single or multiple), `[(selected)]` and `selectionChange` to select points by click, Ctrl/⌘+click, Shift range or Space, with outlined selected marks and the rest dimmed (CH13, #618).
- `el-chart`: reference lines with `draggable: true` get a slider handle (drag or arrow keys, `min`, `max`, `step`) and emit `referenceValueChange` (CH14, #619).

### Changed

- `charts/chart` depends on `motion` (installed with it) and copies `chart-motion.scss` (CH7, #607).
- `charts/donut` depends on `motion` (installed with it) (CH7, #613).
- `el-chart`, `el-donut-chart` and `el-radial-bar-chart`: after the enter animation, new data moves the marks (and the y axis of `el-chart`) from the old values to the new ones over `--el-duration-slower`. A change mid-way starts from where the marks are. Off under reduced motion and with `[animate]="false"`. `charts/radial-bar` now installs `motion` (CH7, #614).

### Fixed

- `el-chart`: switching a series off while the pointer rests on its legend item no longer dims every other series (CH12, #617).

## [2.2.0] - 2026-12-29

### Added

- Charts module (shipped in 2.2.0, listed here afterwards): charts are their own module. `charts/core` holds what every chart shares (scales, legend, tooltip, data table), and each chart is its own entry: `charts/chart`, `charts/sparkline`, `charts/donut`, `charts/gauge`, copied to `<componentsDir>/charts/<name>/`. `add chart` still works and installs `charts/chart`; `update` explains how to move an old `ui/chart` folder. New `list --category charts`, and a `category` filter on the MCP `list_components` tool. Docs moved to `/docs/charts`; `/docs/components/chart` redirects (CH0, #599).
- `el-chart` lines and areas: `curve` (`linear`, `monotone` without overshoot, `step`, `step-before`, `step-after`), `dots` (`hover`, `all`, `last`, `none`) and `dotSize`, `pointLabels` that leave out labels that would overlap, `fill` (`solid`, `gradient`, `none`), `gaps="connect"`, and `stacked="expand"` for 100 % stacks with a percent axis (also for bars). `charts/core` exports `placeLabels` and takes the curve and gap options in `linePath` and `areaPath` (CH1, #600).
- `el-chart` bar variants: `orientation="horizontal"` with category names down the side that wrap when long (Up and Down arrows move between bars), a stronger zero line when values go below zero, `barRadius` for the rounded outer end (only the outer end of a stack), `valueLabels` inside or outside the bars with `valueLabelFormat` (stack totals outside), and `activeIndex` to emphasise one row and dim the rest (CH2, #601).
- `el-chart` composition: a series can set its own `type` (bars with a line or an area) and `axis: 'right'` for a second y axis with `y2Min`, `y2Max` and `y2Format`. The grid follows the left axis, and the legend, tooltip, table and announcements name each series' axis. New `xTitle`, `yTitle` and `y2Title` axis titles, `yTicks` for the number of steps and `yScale="log"`. `el-chart-legend` items take an optional `marker`. `scale.ts` adds `logScale`, `logDomain` and `logTicks` (CH3, #603).
- `el-chart` interaction: legend items are buttons with `aria-pressed` that switch series on and off (`hiddenSeries` as a model, `legendClick`, `legendToggle` to opt out), and the axes rescale. Hovering a series or legend item, or picking one with Up and Down, dims the others. `pointClick` fires on click, tap, Enter or Space with `{ key, index, x, value }`. On touch screens the tooltip stays after a tap until a tap elsewhere. `el-chart-legend` gets `toggleable`, `itemToggle`, `itemHover` and `hidden` items. With two or more series, the legend buttons are tab stops before the plot (CH4, #604).
- `el-chart` `references`: target lines, bands between two values and event markers at a category or date, in colour roles, dashed or solid; listed in the data table and the chart's description. `el-chart-table` gains `references` (CH5, #605).
- `ElCitation` (`el-citation`, `add citation`) and `ElSources` (`el-sources`, `add sources`): numbered citations in an answer and the list of sources under it. A citation is a link (a button without a URL) named "Source 2: How long card refunds take", and opens a hover card with the site, title and snippet on hover or keyboard focus. Escape closes it. The list folds under "Used 3 sources". `el-markdown` gets a `sources` input that turns `[^1]`-style references into citations, so `add markdown` now brings `citation` (AI6).
- `el-chat-input` for agent apps: an `elChatInputModel` slot with a ready `el-chat-model-picker` (an `el-select` of models with a description and badge), `suggestions` as chips that fill the field or send at once (`suggestionMode`), slash `commands` that open a filtered list following the combobox pattern when the text starts with `/`, and a context meter (`contextUsed` / `contextLimit`) as a ring with a tooltip. `add chat` now brings `badge`, `command`, `select` and `tooltip` (AI5).
- `ElChatMarker` (`el-chat-marker`, part of `add chat`): separators and status lines between messages. A `date` marker is a rule with the day in a `<time datetime>` (Today, Yesterday or "Thursday 3 December"), optionally sticky. A `status` marker is a centred line for events such as "Agent joined the conversation", and an `activity` marker shows work in progress with a small loader. Status and activity markers that arrive are read out once through the list's live region, and again only when their label changes. `add chat` now brings `loader` (AI7).
- `ElQuestionnaire` (`el-questionnaire`, `add questionnaire`): asks one question at a time, for agents and onboarding. Steps are data with single choice, several choices or free text, required questions show a message linked with `aria-describedby`, and optional ones have Skip. Each step is a fieldset with a legend, and focus moves to the next legend. Number keys pick, Enter goes on and Shift + Enter goes back. Layouts are inline, card or in a dialog. It emits `answer` per step and `complete` with every answer. `value` is a `model()`, so it works with signal, reactive and template-driven forms (AI8).
- Agent chat page block (`el-agent-chat-block`, `add block/agent-chat`): the conversations, a thread with reasoning, steps, a tool call that waits for approval, markdown replies with citations and markers, and the prompt box with suggestions, slash commands, a model picker and a context meter. It shows the turns your app gives it and emits `send`, `stop`, `approve`, `deny` and `newChat`. It lays out by its own width (AI9).
- Docs: an Agent UI guide at `/docs/agent-ui`, covering which piece to use when, streaming, the approval flow and accessibility (AI9).

## [2.1.0] - 2026-12-28

### Added

- CLI: `list` marks the catalog entries a project already has; `--installed` shows only those, and `--json` adds an `installed` field. Thanks @piyushh62.
- `ElCalendar` (`el-calendar`, `add calendar`): a calendar on the page for one date (`[(value)]`), several dates (`mode="multiple"`, `[(values)]`) or a range (`mode="range"`, `[(range)]`), over one or more months (`[months]="2"`), with previous and next buttons. An `elCalendarDay` template adds prices or event dots under the number, and `dateDisabled` blocks days by function. Month names and the first day of the week follow `locale` (N12).
- `ElCodeBlock` (`el-code-block`, `add code-block`): code with a copy button that copies exactly the code, an optional file name bar, line numbers that are not copied or read out, and marked lines such as `highlightLines="2,6-10"`. No highlighter inside: pass a `highlighter` function that returns text pieces with a kind. Long lines scroll inside the block, which then takes keyboard focus. The docs site now uses it for every code sample (N11).
- `ElKbd` (`el-kbd`, `add kbd`): a keyboard shortcut such as `keys="mod+k"`, drawn as ⌘ K on a Mac and Ctrl K elsewhere. Screen readers hear the key names ("Command K"), not the symbols. Server and first browser render give the same markup, and `EL_KBD_PLATFORM` fixes the platform. Keys in boxes or `plain`, two sizes; `parseKeys()` for your own markup (N10).
- `ElCollapsible` (`el-collapsible`, `add collapsible`): one section that opens and closes, for "Show 3 more" lists and advanced settings. `elCollapsibleTrigger` on a `button` or `el-button` sets `aria-expanded` and `aria-controls` on the native button; `el-collapsible-content` opens with the accordion's height motion and tokens, is `inert` while closed, and takes a `previewHeight` for "Show more" text. Two-way `[(open)]`, `disabled` (N9).
- `ElConfirmService` (`add confirm`): `confirm({ title, message, confirmLabel, tone })` asks before deleting, discarding or signing out and resolves `true` or `false`, without a dialog component per question. It opens an `alertdialog` with focus on Cancel; the backdrop does not confirm and Escape cancels. Optional `confirmText` ("type the name to confirm") and `action`, which shows a spinner on the confirm button and keeps the dialog open until the work is done, with an error and a retry if it fails (N7).
- `el-dialog`: `role` input and `role` option of `ElDialogService.open` (`'dialog'` or `'alertdialog'`), and `ElDialogRef.setDismissible(false)` to turn Escape and backdrop closing off while work runs (N7).
- `ElRating` (`el-rating`, `add rating`): stars, or any pair of icons, to read a score or to set one. Editable it is a radio group with a label for each value ("4 out of 5"), with optional half steps and a second click that clears it; read-only it is one image named "Rated 4.3 out of 5" that fills fractions of a star. `max`, `allowHalf`, `clearable`, `showValue`, `icon` / `iconFilled`, three sizes; filled and empty steps differ in shape, not only colour; works with signal, reactive and template-driven forms (N6).
- `ElTagInput` (`el-tag-input`, `add tag-input`): several short values in one field, such as email recipients, labels or skills, shown as `el-chip`s. Enter, a comma or a pasted list adds tags and Backspace in the empty box removes the last one; the arrow keys move between tags and Delete removes the focused one, and added and removed tags are read out. `max`, `allowDuplicates`, a `validate` function whose reason is read out, and optional `suggestions`; works with signal, reactive and template-driven forms (N5).
- `ElOtpInput` (`el-otp-input`, `add otp-input`): boxes for a one-time code from SMS or an authenticator app. One real input lies behind the boxes, so pasting a whole code (with spaces or a dash) fills it, `autocomplete="one-time-code"` autofill works on iOS and Android, and screen readers hear one field. `length`, `characters` (`digits` or `alphanumeric`), `separatorAfter` and a `completed` output; works with signal, reactive and template-driven forms (N4).
- `ElPasswordInput` (`el-password-input`, `add password-input`): a password field with a show and hide button that says its state with `aria-pressed` and keeps the caret and the same input element, `autocomplete` `current-password` or `new-password` for password managers, an optional Caps Lock hint and an optional strength meter that shows a 0 to 4 score from your app in segments and words. Works with signal, reactive and template-driven forms (N3).
- `ElNumberInput` (`el-number-input`, `add number-input`): a text field for quantities, prices and percentages. `value` is `number | null` (empty is `null`, never `0` or `NaN`), with `min`, `max`, `step`, `precision`, `locale`, `formatOptions` and optional − and + buttons. Arrow keys step, Page Up and Page Down step ten, Home and End go to the limits. It formats with `Intl.NumberFormat` when it loses focus, reads the decimal sign and digits of the locale, and the mouse wheel never changes it. `role="spinbutton"`, and it works with signal, reactive and template-driven forms (N2).
- `ElChatInput` (`el-chat-input`, part of `add chat`): the box under a chat. It grows with the text up to `maxRows`, Enter sends and Shift + Enter adds a line, and Enter never sends while an input method (Japanese, Chinese, Korean) is composing. An attach button, dropped and pasted files, a slot for the files above the text and one for extra buttons; while `busy` a Stop button replaces Send and Escape stops. `value` is a `model()`, so Angular forms can bind to it (H2).
- `ElSparkline` (`el-sparkline`, part of `add chart`): a small line, area or bar trend with no axes, as wide as its container, for the `elStatChart` slot of `el-stat`. Screen readers hear the label with the first, last, lowest and highest value (G3).
- `ElDonutChart` (`el-donut-chart`, part of `add chart`): shares of a total as a ring, with the total in the middle and a legend that writes out each label, value and percentage. Zero slices are left out; no data says so (G3).
- `ElGauge` (`el-gauge`, part of `add chart`): one value against a range as a half ring, with the value in the middle and the ends of the range below. It is a `meter` for screen readers, with the formatted value as its text; values past the range fill the arc and keep their real number (G3).
- CLI: `update --json` prints the list of copied components as JSON, for scripts and CI. Thanks @jeevanparajuli856.
- CLI: `list --category` shows one category, such as `motion`. It combines with `--kind` and `--json`. Thanks @jeevanparajuli856.
- `ElLoader` (`el-loader`, `add loader`): one component for waits of unknown length, with ten looks (`variant`): `ring`, `dots`, `bars`, `grid`, `orbit`, `infinity`, `hourglass`, `cradle`, `cards` and `halftone`. Sizes `sm` (16 px, fits in a line of text), `md` and `lg`, `color`, `speed`, a `label` that screen readers hear (`showLabel` to show it, `decorative` to hide it). It pauses when off screen and shows a still frame under reduced motion and on the server. `state="success"` or `"error"` closes the look into a ring with a check or a cross and reads out `successLabel` or `errorLabel` (LD1–LD4, LD7).
- `el-button`: `loadingStyle="morph"` closes the button into a round loader while `loading` is set, and `success` opens it again with a check and `successLabel`. The button keeps its box, so nothing beside it moves, and it stays focused through the whole cycle while presses are ignored, so a form cannot be sent twice (LD8).
- `el-progress-circle`: `variant="liquid"` fills the circle from the bottom up to the value, with a slow wave on top. The ring stays the default (LD5).
- `el-count-up`: `display="roll"` turns each digit into a column that rolls to its next value, like an odometer. `text` stays the default (LD6).
- `ElSkeletonGroup` (`el-skeleton-group`, part of `add skeleton`): skeletons inside it share one light band that crosses the whole group in step. `el-shiny-text` gets a `thinking` option with three dots that appear in turn, for the wait before a reply starts streaming (LD9).
- `ElTour` (`el-tour`, `add tour`): points out parts of a page one step at a time, for a first visit or a new feature. Mark elements with `elTourTarget`, list `el-tour-step`s with a `target`, `title` and `placement`; the target is highlighted and scrolled into view and the card uses the popover's placement. Two-way `open` and `step`, `start()`, `next()`, `back()`, `skip()`, and `finished` and `skipped` outputs (N16).
- `ElButtonGroup` (`el-button-group`, `add button-group`) and `ElToggle` / `ElToggleGroup` (`el-toggle`, `el-toggle-group`, `add toggle`): split buttons and editor toolbars. The group joins buttons, toggles and a menu trigger into one shape; with `toolbar` it becomes one tab stop with arrow keys, Home and End. `el-toggle` is a native button with `aria-pressed` and `[(pressed)]`; `el-toggle-group` holds one value or several with `multiple` (N8).
- `el-table` row selection: `selectable` adds a checkbox column, `[(selection)]` holds the ids of the selected rows, Shift + click selects a range, and a bar above the table shows the count and the buttons marked `elTableBulkActions`. `selectionTotal` and `[(allSelected)]` select every row across pages (N13).
- `el-table` filters and pinned columns: a column with `filter` gets a text, choice, number range or date range control under its header, `[(filters)]` holds them, and `queryChange` sends sort and filters as one object for a server. `tableApplyQuery` applies them in the browser. `pinned="start"` or `"end"` keeps a column in view while the rest scrolls sideways (N14).
- `el-table` column layout: `resizable` and `reorderable`, with a keyboard way for both (resize handles are focusable separators; the column menu has Move left and Move right). `[(layout)]` is one plain object (`{ order, widths, hidden }`) to save and load, and `moveColumn()`, `resizeColumn()` and `resetLayout()` do the same from code. Resizing does not re-render rows (N15).
- `el-chart`: `type="area"`, `stacked` bars and areas, and `xType="time"` for dates, with round ticks from seconds to years and gaps for missing days. It stays smooth with 1,000 points (G2).
- Blocks: whole page parts built from the components, added with `add block/<name>` like a component, with their own section at `/docs/blocks` and previews at phone, tablet and desktop width. Eleven so far: `not-found`, `sign-in`, `sign-up`, `reset-password`, `two-factor` (all four auth pages use signal forms and `el-field`), `sidebar-shell`, `top-nav-shell`, `dashboard`, `settings`, `billing` and `team-members`. The settings pages show placeholders while loading, an error with Try again, and an empty state (L1–L4).
- `ElMarkdown` (`el-markdown`, `add markdown`): renders markdown from model replies and user text as safe HTML, with its own parser: headings, emphasis, strikethrough, inline code, links, nested and task lists, quotes, fenced code in `el-code-block`, and tables. Raw HTML stays text and only `http`, `https`, `mailto` and relative links survive. `streaming` keeps finished blocks in place and hides unclosed syntax while a reply arrives (AI1).
- `ElTrace` (`el-trace`, `el-trace-step`, `add trace`): the steps an agent takes, each with a status (pending, running, done, failed), an optional duration, details that open with Enter or Space and render only while open, and nested steps. A summary line folds the list. Status changes are read out once through one polite live region (AI2).
- `ElReasoning` (`el-reasoning`, `add reasoning`): a model's reasoning while it streams, folded once to "Thought for 12 s" when it ends, unless the reader toggled it. The titles are inputs, so they can be translated. Built on `el-collapsible` (AI3).
- `ElToolCall` (`el-tool-call`, `add tool-call`): a tool an agent calls, with its state, duration, input (`elToolCallInput`) and output (`elToolCallOutput`). In `awaiting-approval` it asks for Approve or Deny with an optional reason. The buttons are named after the tool, focus moves to the card afterwards, and state changes are read out once (AI4).
- Docs: a loading states guide at `/docs/loading` with a table that helps pick a loader, a gallery of every look with a copy button for its markup, and advice for each case (LD10).
- Docs: every page is prerendered to HTML at build time and hydrated in the browser, so it paints about 1.2 s sooner on a throttled phone, link previews show the real page, and unknown addresses return a real 404 (W10).
- Docs: each page has its own browser tab title, such as `Dialog · NgElemental`. Thanks @jeevanparajuli856.
- Docs: a new home page that shows the whole design system: live screens next to the heading, a tile for each part (components, motion, charts, blocks, theming, tooling), six working screens in tabs, a theme playground that restyles the page, motion tiles, live block previews, and the CLI and MCP setup (W13).

### Changed

- CLI: the dark mode hint that `init` prints now shows `provideElTheme({ mode: 'dark' })`.
- Docs: the CLI command list, `add` output, motion durations, overlay placement and icon bundle size on the site now match the code.
- `el-menu-item` draws its `shortcut` with `el-kbd`: `mod+x` shows ⌘X on a Mac and Ctrl+X elsewhere, and screen readers hear "Control X" instead of the symbols. `add menu` now brings `kbd` (N10).
- CLI: `verify` prints a fix that several problems share once, with every reason above it. `--json` still has one entry per problem. Thanks @jeevanparajuli856.
- The calendar inside the date pickers is now its own registry item, `calendar`, with `date.ts`. `add datepicker` adds it; imports in the pickers point at `../calendar/`. Copies of the pickers you already have keep working (N12).
- Date picker keyboard: Page Up and Page Down keep the day of the month (they jumped to the 1st), Shift with them changes the year, Home and End go to the start and end of the week, and the grid's tab stop starts on the picked day or today. In right to left pages the left and right arrows follow the reading direction (N12).

### Fixed

- Segmented button: items rendered with `@for` no longer throw `NG0950: Input "value" is required but no value is available yet`. The error stopped the page from rendering, so on the Motion, Fonts, Tilt and Split Text docs pages the preview's Replay button and options were blank, Split Text showed nothing and Tilt did not follow the mouse.
- `el-otp-input` and `el-tag-input` no longer throw `Cannot read properties of null` with `[(ngModel)]` or after `reset()` on a nullable `FormControl`. Number, password, one-time code, tag and rating inputs now have tests with all three kinds of forms (F6).
- Tree: Tab reaches the tree when the first item is disabled, type-ahead and `*` work, rows from `nodes` have `aria-setsize` and `aria-posinset`, and a virtual tree scrolls to a row reached with End, Home or type-ahead (Q5).
- Carousel: slides have a role and a name ("1 of 3"), slide changes are announced, focus inside stops autoplay until the resume button is pressed, and reduced motion from `provideElMotion` stops autoplay and hides the pause button (Q5).
- Table: sort buttons are named by their header, only the sorted column has `aria-sort`, expand buttons name their row ("Expand row Ada Lovelace"), virtual tables report the full row count, and loading and empty results are announced (Q5).
- Table resize handles always report a width, code block marked lines keep 4.5:1 contrast, and the calendar's month and year buttons are named by what they show ("March, choose month"), which also fixes the date picker (W10).

## [2.0.0] - 2026-12-23

### Upgrading from 1.x

This release has breaking changes, so it is a major version. Components you already copied keep working until you add them again; `npx @ng-elemental/cli update` lists the ones with a newer version and the files you changed.

- **Icons.** Font Awesome is removed. `el-icon` has no `variant` input and `el-button` has no `iconVariant`. Register our icons with `provideElIcons(...elIcons)`, or pass an icon object: `[icon]="elIconCheck"`. Common Font Awesome names such as `xmark` and `gear` still find the matching icon, with a warning in development. See "Moving from Font Awesome" on the Icon page (`/docs/components/icon`).
- **Icon size.** `--el-icon-size-sm` is 1rem (was 0.875rem).
- **Theme.** New neutral default colours, softer borders, and a light red `--el-color-error` in dark mode. A project that copied `tokens.scss` keeps its colours until it adds `theme` again.
- **Button and card sizes.** `el-button` `md` is 2.5rem high (was 2.25rem) and `lg` 3rem (was 2.75rem). `el-card` has 1.25rem padding in the body and footer.
- **Sheet, drawer and dialog** now need the new `overlay` item. `add sheet`, `add drawer` and `add dialog` copy it; their inputs, outputs and selectors did not change.
- **File upload.** `files` / `[(files)]` is deprecated. Bind `value` / `[(value)]`.

### Added

- `ElChart`: `type="area"` fills under each line; `stacked` stacks bars and areas (positives up, negatives down, the y axis covers the totals); `xType="time"` places rows by a `Date`, timestamp or date string, with round time ticks from seconds to years and `xFormat` for the tooltip and table. The pointer finds the nearest of 1,000 points by binary search. `scale.ts` adds `areaPath`, `stackValues`, `stackExtent`, `timeTicks`, `nearestIndex` and `toTime` (G2).
- `ElChatList` and `ElChatMessage` (`add chat`): a conversation for support chats and assistants. Messages show the sender, an avatar, the time and a delivery status (`sending`, `sent`, `delivered`, `read`, `failed` with a Retry button). `streaming` shows three dots, then a caret while the text grows. The list stays at the newest message while messages arrive or grow, stops when the reader scrolls up and shows a Jump to latest or New messages button. It is a `role="log"` whose new messages from others are read once by a polite live region, after streaming ends. Actions marked `elChatMessageActions` show on hover and focus. `loading` shows placeholder bubbles, and an element marked `elChatEmpty` shows when there are no messages. Docs at `/docs/components/chat`
- `input-group`: one border, focus ring and error state around an `el-input` and the text, icons, `el-button` or `el-select` beside it (`elInputGroupStart`, `elInputGroupEnd`). Sizes, error and disabled follow the input, text addons are read with the input, and clicking them focuses it. Works inside `el-field` with signal, reactive and template-driven forms. Docs at `/docs/components/input-group`
- `ElChart` (`add chart`): bar and line charts over categories, drawn in SVG with no chart library. Axes with round ticks (compact from 10,000), a grid, a legend for two or more series, grouped bars, negative values and gaps for missing values. A tooltip follows the pointer; the plot is one tab stop and the arrow keys, Home and End move between categories with the tooltip open and the values announced. Escape hides it. The data is also an `el-chart-table` for screen readers, and `showTable` shows it to everyone. Works right to left and at 320 px, where x labels thin out. `el-chart-legend`, `el-chart-tooltip` and `el-chart-table` can be used on their own, and `scale.ts` exports the scale, tick and path functions (`niceTicks`, `linearScale`, `bandScale`, `linePath`, `barPath`, `chartColor`) for your own charts
- Theme: eight chart series colours, `--el-color-chart-1` to `--el-color-chart-8`, with 3:1 contrast on the surface in light and dark and an order that keeps neighbours apart for red-green and blue-yellow colour blindness
- Docs: the site is at `https://ng-elemental.co.in`, and the hosted MCP server at `https://ng-elemental.co.in/mcp`. The old `ng-elemental.vercel.app` addresses keep working. New contact and privacy pages, linked from the footer
- `nx test ui`: unit tests for the library. `*.spec.ts` runs in Node (dates and the input mask), and `*.dom.spec.ts` runs components in `TestBed` in headless Chromium (keyboard behaviour of select, autocomplete and menu). It runs in CI with `nx affected -t test`
- MCP: every catalog answer (`search_components`, `list_components`, `get_component`, `install_components`) ends with the catalog version. The hosted server checks the `latest` `@ng-elemental/cli` on npm once an hour. It marks components the published CLI does not have yet with `"published": false` and warns that `add` fails for them until the next release
- CLI: `verify` checks a project and prints each problem with the command that fixes it: no `elemental.json`, no theme, a global stylesheet that does not load the tokens, copied files or component folders that are gone, component dependencies that are not in the folder, npm packages missing from `package.json`, and `--el-*` tokens a component reads that the theme does not define yet. Files you changed, newer versions and untracked components are listed as notes. It exits with code 1 when there is a problem, and `--json` prints the report for CI
- Docs: a Forms guide (`/docs/forms`) with one sign-up form built with signal forms, reactive forms and template-driven forms, each one live next to its code. It covers which value each control binds, labels and messages with `el-field` (with a helper that gives reactive and template-driven errors the same words), errors from the server, and disabling the form while it is sent
- CLI: `update` lists the copied components that have a newer version, and which of their files you changed. `update <name>` (or `--all`) replaces the files you never edited in one step; for a file you edited it prints the difference and keeps your version unless you answer yes or pass `--force`. `--dry-run` prints every difference. `add` and `init` now write `elemental-lock.json` with the CLI version and a SHA-256 hash of every copied file
- Docs: a Fonts page (`/docs/fonts`) with recipes for a font file in your project, an npm font package, a hosted font, a separate heading font and a font for one component, and how overlays read the font from `:root`. The theme generator has a Font field: pick a preset or type a stack, see it across the site, and Copy CSS includes the `--el-font-sans` line
- `--el-font-heading`: typography headings and the titles of `el-card`, `el-dialog`, `el-sheet`, `el-drawer` and `el-empty-state` read it, falling back to `--el-font-sans`. It is unset by default, so setting `--el-font-sans` on one section also changes that section's headings
- Stylelint rejects a `font-family` or `font` in component styles that does not come from `--el-font-sans`, `--el-font-mono`, `--el-font-heading` or `inherit`
- CLI: `init` asks which font every component uses: Inter, self-hosted (the default), your own font, or the system font. `--font inter|system|custom` and `--font-family "<name>"` answer it without a prompt. Inter copies one variable woff2 (Latin, weights 100–900, 48 KB) and its OFL licence; "my own" sets `--el-font-sans` to the family you name. No choice loads anything from another server
- CLI: `add font-inter` copies Inter on its own. Its `inter.scss` also defines `Inter Fallback`, a local Arial or Liberation Sans with `size-adjust`, `ascent-override` and `descent-override` matched to Inter, so text does not move when the font arrives. `--el-font-sans` now lists `'Inter Fallback'` after `'Inter'`
- Storybook `Foundations/Fonts`: the components in a serif, a wide and a monospace font, with play tests that check each one follows the section's font and that no control cuts its text, plus a story that sets the token on one panel only. The galleries now also hold autocomplete, date picker, field, form error, slider, navigation, tree, timeline, kanban, count-up and decrypt text, and an `Overlays` story opens a menu, a popover, a tooltip and the select and date picker panels with the font set on `:root` and checks that each one follows it. `Panels` stories open a dialog, a sheet, a drawer and a snackbar one after another and hold a toast and a command palette, and `Layout` stories show a sidebar and a menubar, each in the three fonts
- `ElField` and `ElFieldset` (`add field`) — `el-field` puts a label, a description, the error and a required mark around one control and connects them: the label's `for`, `aria-describedby` and `aria-errormessage` are set with no id in the template. It shows the first error of the form control once it is touched or its form is sent, and hides it again on reset. Messages come from the error itself (signal forms `message`), then from `provideElFieldMessages()` for the whole app, then from defaults for `required`, `email`, `min`, `max`, `minLength`, `maxLength`, `pattern` and `parse`. `error` shows a message from outside the form, such as the server. `layout="horizontal"` puts the label beside the control when the field is at least 32rem wide. `el-fieldset` groups fields or options under a legend, with a description, a group error and `disabled`. `el-input` and `el-textarea` read the field around them; the CLI now copies `field` with them
- `ElDatePicker` and `ElDateRangePicker` work with Angular forms: signal forms (`[formField]`), reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`ngModel`), with no `ControlValueAccessor`. Both are signal forms `FormValueControl`s (`value` stays a `model()`): a `Date | null` at local midnight, and `{ start, end }` for the range, where `null` from `reset()` reads as an empty range. Day, month and year text that is not a date (`31-02-2026`, `12--2026`) is a `parse` error for the form, in all three kinds of forms, and the value stays as it was instead of becoming `null`. Signal forms' `minDate()` and `maxDate()` grey out the days outside them. New inputs on both: `invalid`, `touched`, `dirty`, `errors`, `required` and `readonly`. The `touch` output fires when the panel closes or focus leaves the picker, not when it opens, and `focus()` lets signal forms focus the first invalid control. `reset()` clears the shown text too. New exported types `ElDatePickerError`, `ElDateFieldsBound` and `ElDateFieldsInvalid`
- `ElDateFields`: `text`, `startText` and `endText` inputs, and `entryInvalid` and `entryCleared` outputs
- `ElSlider`, `ElSegmentedButton` and `ElFileUpload` work with Angular forms: signal forms (`[formField]`), reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`ngModel`), with no `ControlValueAccessor`. All three are signal forms `FormValueControl`s: a single slider's `value` (`number`), the segmented button's `value` (`string`) and the file upload's new `value` (`File[]`) are `model()`s. New inputs on all three: `invalid`, `touched`, `dirty`, `errors` and `readonly`, plus `required` on the segmented button and the file upload. A `touch` output fires when focus leaves the control, and `focus()` lets signal forms focus the first invalid control. The error state and `aria-invalid` show when the control is invalid and touched, or when `error` is set (new on the segmented button and the file upload). Signal forms `min()` and `max()` rules set the slider's track ends. With nothing picked, the first enabled segmented button item now takes Tab, so an empty control can be reached from the keyboard
- `ElSelect` and `ElAutocomplete` work with Angular forms: signal forms (`[formField]`), reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`ngModel`), with no `ControlValueAccessor`. Both are signal forms `FormValueControl`s (`value` stays a `model()`); a `multiple` select reads and writes a `string[]`. New inputs on both: `invalid`, `touched`, `dirty`, `errors`, `required` and `readonly`. The `touch` output fires when the list closes or focus leaves the control, not when the list opens, and `focus()` lets signal forms focus the first invalid control. A value written by the form (`setValue`, `reset`) updates the text shown: the select shows its placeholder for `''` or `null`, and the autocomplete rewrites or clears its field
- `ElCheckbox`, `ElSlideToggle` and `ElRadioGroup` work with Angular forms: signal forms (`[formField]`), reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`ngModel`), with no `ControlValueAccessor`. Checkbox and slide toggle are signal forms `FormCheckboxControl`s (`checked` stays a `model()`); the radio group is a `FormValueControl` (`value` stays a `model()`). The checkbox keeps its `indeterminate` mixed state, which is not part of the form value. New inputs on all three: `invalid`, `touched`, `dirty`, `errors`, `required` and `readonly`. A `touch` output fires on blur (on the group, when focus leaves it), and `focus()` lets signal forms focus the first invalid control. The error state and `aria-invalid` show when the control is invalid and touched, or when `error` is set
- `ElInput` and `ElTextarea` work with Angular forms: signal forms (`[formField]`), reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`ngModel`), with no `ControlValueAccessor`. Both are signal forms `FormValueControl`s: `value` stays a `model()`, so `[(value)]` keeps working. New inputs the forms set: `invalid`, `touched`, `dirty`, `errors`, `readonly` and, on `el-input`, `required`. A `touch` output fires on blur, and `focus()` lets signal forms focus the first invalid control. The error border and `aria-invalid` show when the control is invalid and touched, or when `error` is set
- `ElButton`: `ariaCurrent` and `ariaPressed` set `aria-current` and `aria-pressed` on the native button, for the current page in pagination and for toggle buttons
- `ElAccordion`: `headingLevel` (2–6, default 3) sets the level of the item titles, so an accordion right under the page title does not skip a level
- CLI: `add icon/<name>` (`add icon/calendar`, several at once, or next to components) copies `icon` when it is missing, and adds the icon to an older `icons.ts` without touching the rest of the file. Font Awesome names such as `icon/gear` find our icon. `searchIcons`, `findIcon` and `listIcons` are exported
- MCP: `search_icons` finds icons by name or meaning ("bin" finds trash) and returns the const to import and the CLI command
- Docs: `/docs/icons` lists every icon of the set. Search finds an icon by name, other name or meaning ("bin" finds trash), size and line width controls show it at 16, 18 or 20 px, and the selected icon shows its markup and its import to copy
- Docs: unknown URLs show a "Page not found" page with links to the docs and home, instead of redirecting to the landing page
- `ElSidebar` (`add sidebar`) — app shell with a sidebar next to the content. `el-sidebar-layout` owns `[(open)]`, `[(openMobile)]`, `breakpoint` (768) and `shortcut` (Ctrl/⌘+B); `el-sidebar` has `collapsible` (`icon`, `offcanvas`, `none`), `side`, `variant` (`docked`, `floating`) and header and footer slots. Items go on your own `<a>` or `<button>` with `elSidebarItem`, so `routerLink` works; `el-sidebar-section` nests them, `el-sidebar-group` adds a heading that can fold, and `el-sidebar-trigger` goes anywhere in the layout. As icons, labels show as tooltips and stay readable for screen readers; on phones it is a modal sheet that closes when a link is followed. The scrollbar shows only while the sidebar is in use, and items fade at an edge that has more behind it. One highlight slides to the new current item (`indicator="instant"` turns that off)
- `ElSheet`: `--el-sheet-padding` and `--el-sheet-max-width` (left and right sides) custom properties
- `ElBorderBeam` (`add border-beam`, Motion) — `[elBorderBeam]` draws light around the host's rounded border: `beam` (a short light with a fading tail), `conic` (a turning gradient ring through `beamColors`) or `pulse` (the ring fades in and out). `beamDuration` in seconds, `beamColors` as colour roles, `beamWidth` in px, and `beamActive` to remove it. CSS only: a registered `--el-beam-angle` turns a `conic-gradient` masked to the border band, so content is never covered. Follows the inner border of wrappers such as `el-card` and `el-button`. Pauses off-screen; `aria-hidden`; a still gradient border under reduced motion; nothing on the server
- `ElClickSpark` (`add click-spark`, Motion) — `[elClickSpark]` draws a short burst of lines where its host is clicked: `sparkCount` (8), `sparkSize` (10px), `sparkRadius` (18px), `sparkDuration` (400ms) and `sparkColor` (`current` text colour or an `--el-color-*` role). Enter or Space on a button bursts from the centre. One Canvas 2D overlay per host, DPR-scaled, added on the first click and removed when the last burst ends; `aria-hidden` and `pointer-events: none`. Runs on the shared frame loop; no sparks under reduced motion or on the server
- `ElTilt` (`add tilt`, Motion) — `[elTilt]` rotates a card or image in 3D toward the mouse: `tiltMax` degrees on each axis (default 8, capped at 20), `tiltScale` while hovered, `tiltPerspective` px (default 800), `tiltGlare` for an `aria-hidden` sheen whose bright side faces the pointer, and `tiltReset` (default true) to spring back on leave with `--el-ease-spring`. Writes `--el-tilt-x` / `--el-tilt-y` and an inline `transform`, keeps the host's own transitions, and makes an inline host `inline-block`. Reads the pointer only while it is over the host, once per frame, without change detection; no tilt or glare for touch and pen input, coarse pointers, reduced motion or on the server
- `ElMarquee` (`add marquee`, Motion) — `el-marquee` scrolls a row or column of `*elMarqueeItem` templates in an endless loop. `speed` is px per second and stays the same for any number of items; `direction` is `left`, `right`, `up` or `down`; `gap`, `fadeEdges`, `pauseOnHover`, `repeat` and two-way `paused`. Items are repeated to fill the box as `inert`, `aria-hidden` copies, so links and screen readers meet each item once. Pauses on hover, focus inside and off-screen, and has a pause button (WCAG 2.2.2). One CSS animation; a wrapped static row under reduced motion and on the server
- `ElSpotlight` (`add spotlight`, Motion) — `[elSpotlight]` paints a soft light under the pointer on a card or any surface and lights the nearby border (`spotlightColor` role, `spotlightSize` px diameter, `spotlightBorder`, `spotlightDisabled`). `[elSpotlightGroup]` on an `el-grid`, `el-masonry` or any container tracks the pointer once per frame and feeds every card its local position, so neighbouring borders glow too. Keyboard focus inside a card centres the light on it. The layer is an `aria-hidden` element with `pointer-events: none`; nothing runs until the pointer is over the card or group. Under reduced motion hover and focus show an even border ring; hidden in forced-colours mode; nothing renders on the server
- `ElMagnet` (`add magnet`, Motion) — `[elMagnet]` pulls its host toward the mouse while the pointer is within `magnetRadius` px (default 60) and springs back with `--el-ease-spring` when it leaves. `magnetStrength` (0–1, default 0.25), `magnetDisabled`. Moves the CSS `translate` property, so the host's own `transform` and transitions are kept, and never more than 12px, so the click target stays under the pointer. Inline hosts become `inline-block`. Listens on the document only while the host is on screen, once per frame, without change detection; nothing happens for touch and pen input, under reduced motion or on the server
- `ElAnimatedList` (`add animated-list`, Motion) — `el-animated-list` renders `items` through an `elAnimatedListItem` template and animates them in and out: the first ones enter one after another (`stagger`), later ones grow into place, removed ones fade while their height collapses. `preset` is `fade`, `slide-up`, `slide-left` or `scale`; `trackBy` keeps refetched items still; `maxVisible` with `newest` drops the oldest; `(itemLeft)` fires once the item is out of the DOM. `announce` posts new items to a polite live region. Focus moves to a neighbour when the focused item is removed. Instant under reduced motion
- `ElReveal` / `ElRevealGroup` (`add reveal`, Motion) — attribute directives that animate any element in when it scrolls into view. Presets `fade`, `fade-up`, `fade-down`, `slide-left`, `slide-right`, `scale`, `blur`; `revealDistance`, `revealDuration`, `revealDelay`, `revealOnce`. `revealMode="scrub"` ties progress to the scroll position with a Web Animations view timeline (`entry 0%` to `cover 40%`) and falls back to trigger mode without one. `elRevealGroup` reveals its children together, `stagger` ms apart from the `start`, `end` or `center`. Only opacity, transform and filter change, set as inline styles, so no stylesheet is needed. Hidden state applies in the browser only (server output and reduced motion stay visible), and focus inside a hidden element reveals it at once
- `ElShinyText` (`add shiny-text`, Motion) — CSS-only text effects for projected content: `shine` sweeps a full-contrast band across muted text, `gradient` animates a fill made from theme colour roles (`colors`, mapped to `--el-color-<role>`). `speed` in seconds per cycle and `disabled`. Animates one registered custom property (`@property`), pauses off-screen, and shows static colours under reduced motion and on the server. The shine base colour (`--el-color-on-surface-variant`) meets 4.5:1 on surface in both themes
- `ElDecryptText` (`add decrypt-text`, Motion) — random glyphs that resolve into `text` one character at a time. `order` `start`, `end`, `center` or `random`; `speed` in ms per character; `charset` `alphanumeric`, `hex`, `symbols` or your own characters; `mount`, `in-view` or `hover` triggers (hover and focus run it again) and `play()`. The real text stays in the layout under a scrambled `aria-hidden` copy, so the width never changes and screen readers read it once; monospace by default. Runs on the shared frame loop with one text write per frame. Reduced motion and the server show the plain text, and hover does nothing
- `ElBackground` (`add background`, Motion) — `el-background` fills its parent behind the content with `dots`, `grid`, `aurora` or `particles`. `color` role, `density`, `speed` (0 is still), `fade` (`radial` or `bottom`), `links` between particles, `paused`, and `interactive`: dots and grid light up around the pointer, particles move away from it. The first three are CSS gradients; particles are Canvas 2D on the shared frame loop, scaled for DPR and capped at 160. `aria-hidden`, no pointer events, pauses off-screen, drawn once under reduced motion, hidden in forced-colours mode
- `ElTextType` (`add text-type`, Motion) — typewriter for one or more `strings`: `speed` with `speedJitter`, `deleteSpeed`, `pause` between strings, `loop`, `startDelay`, and `mount` / `in-view` / `manual` triggers with `play()`. Cursor `bar`, `block`, `underscore` or `none`; it blinks with a CSS `steps(1)` animation and holds still while characters go in or out. Typing is grapheme-safe and written to the DOM without change detection on the shared frame loop, so it pauses off-screen. `typed(index)` and `finished` outputs. Screen readers read the text once; reduced motion and the server show the last string with a still cursor
- `ElCardStack` (`add card-stack`, Motion) — `el-card-stack` piles up `*elStackCard` templates; drag the top one sideways, press Previous / Next or use the arrow keys. `mode="cycle"` puts it at the back, `mode="dismiss"` takes it off until an `elStackEmpty` slot shows. `visible`, `offset`, `rotate`, `autoAdvance` in ms with a pause button, two-way `index`, `(swiped)` with index and direction, and `next()` / `previous()`. Cards behind the top one are `inert`; the position is announced; focus is kept when a card leaves. Cross-fades under reduced motion
- `ElRotatingText` (`add rotating-text`, Motion) — cycles through `words` every `interval` ms with `slide-up`, `blur` or `flip` presets, optionally letter by letter (`by="chars"`, grapheme-safe). Built on `animate.enter` / `animate.leave`; the width eases to each word, measured with a ResizeObserver so late-loading fonts are handled. Pauses on hover (`pauseOnHover`), on focus inside, off-screen and in hidden tabs; `paused` lets an app add its own pause control and `loop` stops on the last word. `changed` emits the new index. Screen readers read the whole list once; reduced motion and the server show the first word, or every word with `reducedMode="all"`
- `ElDock` (`add dock`, Motion) — `el-dock` is a bar of `el-dock-item` buttons that grow as the mouse comes near: `magnification` (1.5), `distance` in px (120) and `orientation`. Items take a `label` (accessible name, also shown on hover and focus), an `icon` or projected content, `active`, `disabled` and an `elDockBadge` slot, and emit `(activated)`. A `toolbar` with one Tab stop, arrow keys, Home and End; the focused item is enlarged and Escape hides its label. The bar keeps its height while items grow. No magnification for touch, under reduced motion or on the server

### Changed

- `ElSheet` and `ElDrawer` extend one base class, `ElEdgePanel`, from the new `overlay` registry item (`add sheet`, `add drawer` and `add dialog` copy it). Their inputs, outputs, selectors and class names are the same as before
- Smaller styles for `ElChip`, `ElBadge`, `ElSidebar`, `ElDateRangePicker`, `ElNavItem` and `ElKanban`, all now under 4 kB compiled (chip was 5.5 kB, badge 4.8 kB, nav item 5.5 kB, kanban 7 kB), with no visual change: the chip's status colours share one `el-chip--tone` class and a status colour on a solid chip one `el-chip--tone-solid` class, badge placement comes from custom properties, and rules that repeated a default or styled hover on disabled controls are gone. A nav item's icon, label, sublabel and badge render in an internal `el-nav-item-body` with its own stylesheet, and its muted colours come from one `--el-nav-muted` property. Kanban column and lane headers render in internal `el-kanban-column-header` and `el-kanban-lane-header` components. Selectors, inputs, outputs and class names are unchanged; `npx @ng-elemental/cli add navigation` and `add kanban` copy the new files
- CLI output fits 80 columns. After `add`, a long import puts one name per line, a long example tag puts one attribute per line, and the text says the import path is relative to `src/app` and which class goes in the component's `imports`. `init` without a global stylesheet lists each place it looked (`src/styles.scss`, `src/styles.css`, the `styles` entry of `angular.json` / `project.json`) and points to `--styles`. `--help` is shorter, lists the options and no longer has an incomplete list of components (use `list`)
- `ElDatePicker` and `ElDateRangePicker`: typing a day, month and year that is not a date keeps the text and shows the error state. It used to be replaced by the last value, and `31-02-2026` used to become `28-02-2026`. Emptying all three fields clears the value (or that end of the range); it used to bring the last value back

- `ElIcon` draws inline SVG from small icon objects: `[icon]="invoice"`, or `name` for icons registered with `provideElIcons(...)` in the app, a route or a component. New `strokeWidth`, icons that flip in right-to-left text (`mirror`), and only the icons an app uses are in its bundle. Decorative icons no longer have `role="img"`
- **The library has its own icons.** 151 of them, drawn for it, are in `ui/icon/icons.ts` as consts such as `elIconCheck`. Components use 41 of them, so chevrons, checks and spinners need no Font Awesome. Icon inputs (`icon`, `iconStart`, `iconEnd`, tree nodes) take such a const as well as a name. Update `icon` first with `add icon --force`, then the components
- 35 more icons: `circle-user`, `clipboard`, `clipboard-list`, `history`, `merge`, `list`, `list-ordered`, `headset`, `bot`, `swap`, `ban`, `bank`, `puzzle`, `palette`, `file-download`, `banknote`, `messages`, `pointer`, `type`, `square`, `flag`, `eye`, `eye-off`, `globe`, `map-pin`, `phone`, `briefcase`, `chart-bar`, `chart-pie`, `upload`, `external-link`, `bookmark`, `archive`, `sun` and `moon`. The Font Awesome names the docs used (`clock-rotate-left`, `code-merge`, `list-ul`, `robot`, `building-columns`, `comments`, …) find them as other names
- 33 more icons: `log-in`, `user-minus`, `user-check`, `building`, `wallet`, `percent`, `calculator`, `trending-up`, `trending-down`, `activity`, `database`, `cloud`, `zap`, `camera`, `video`, `mic`, `volume`, `volume-off`, `file-plus`, `grid`, `panel-left`, `maximize`, `minimize`, `redo`, `save`, `share`, `lock-open`, `circle-help`, `circle-plus`, `circle-minus`, `calendar-check`, `gift` and `cart`
- `--el-icon-size-sm` is 1rem (was 0.875rem), because line icons look smaller than solid ones
- Icons from any other set: `elIconFromSvg(name, svg)` and `elIconsFromSvg({ … })` turn SVG files into icons and drop everything that is not a shape, `provideElIconOverrides({ check: … })` replaces an icon in every component, and `provideElIconResolver(…)` looks names up in a whole set. Recipes for Lucide and Material Symbols are on the Icon page
- Left and right chevrons and arrows inside components point the other way in right-to-left text
- `ElButton`: the spinner of `loading` turns. It holds still under reduced motion
- **Font Awesome is gone.** `icon` has no `variant` input, `el-button` has no `iconVariant`, and `font-awesome.ts`, `fontawesome.scss`, `provideElFontAwesome()` and the `@fortawesome/fontawesome-free` dependency of `add icon` are removed. Names come from registered icons only: `provideElIcons(...elIcons)` registers all of ours, and common Font Awesome names (`xmark`, `gear`, `house`, …) find the matching icon with a warning in development. For a set and unset state use `heart` / `heart-filled` or `star` / `star-filled`. The Icon page has a short guide, "Moving from Font Awesome"
- New default colours: neutral greys instead of blue-tinted ones, softer borders (`--el-color-outline-variant`) on cards, dialogs, chips, segmented buttons and the column selector, and a lighter secondary button. `--el-color-outline` stays for controls that need 3:1 contrast. `--el-color-error` now reaches 4.5:1 as text in both modes; in dark mode it is a light red with dark text on it, like the other status colours. New `--el-shadow-xs`. A project that already copied `tokens.scss` keeps its colours until it adds `theme` again
- `ElButton`: medium weight (500), `md` is 2.5rem high to match inputs (was 2.25rem) and `lg` 3rem (was 2.75rem). `ElCard` has 1.25rem padding in the body and footer. The card no longer clips its content, so an `ElSelect` in it can open past its edge; media is still cut to the corners
- `ElDialog`, `ElSheet`, `ElDrawer`, `ElSnackbar` and `ElToaster` animate in and out with the motion tokens, also when opened from their services. Focus still moves the moment they open or close; the leaving panel is `inert` and is removed from the DOM when its animation ends, so tests that check for it right after closing need to wait. `[animated]="false"` (or `animated: false` in the service options) turns it off. Under reduced motion they fade in 150 ms without moving. The five now need the `motion` registry item; `add` copies it when it is missing
- `ElPopover`, `ElMenu` (and the menus of `ElMenubar`), `ElTooltip`, `ElHoverCard`, `ElSelect` and `ElAutocomplete` fade in and out over 150 ms, moving 0.25rem from the trigger; only the fade is left under reduced motion. `ElAccordion` uses the motion tokens and its padding opens with the panel. A closed panel is `inert` and leaves the DOM when the fade ends. Popover, menu, tooltip and hover card now need the `motion` registry item
- `ElTabs`, `ElSegmentedButton` and `ElNav` slide one indicator to the newly selected item instead of jumping. `indicator="instant"` turns it off, and it is off under reduced motion and on the server. The three now need the `motion` registry item; `add` copies it when it is missing. New `elSelectionIndicator` helper in the motion foundation

### Deprecated

- `ElFileUpload`: `files` / `[(files)]`. Bind `value` / `[(value)]` instead; `files` still sets and reads the same list

### Fixed

- Tree: the Tab stop skips a disabled first item; typing a letter moves to the next item that starts with it; `*` opens every item at the same level; rows rendered from `nodes` carry `aria-setsize` and `aria-posinset`; with `checkbox`, items report `aria-checked` only and no `aria-selected`; in a `virtual` tree, `Home`, `End` and typing scroll to the row and focus it (Q5).
- Table: sort buttons are named by the header text and only the sorted column has `aria-sort`; expand buttons name their row ("Expand row Ada Lovelace"); a `virtual` table sets `aria-rowcount` and `aria-rowindex`; the focusable scroll area is a region named like the table; loading and an empty result are announced (Q5).
- Carousel: each slide is a group named "1 of 3" that screen readers call "slide"; a change of slide is announced politely unless the slides turn on their own; keyboard focus stops autoplay until the resume button is pressed, as in the ARIA carousel pattern; reduced motion follows `ElMotion` (and `provideElMotion`), hides the pause button and uses the motion tokens. `add carousel` now also copies `motion` (Q5).
- Dialog, sheet and drawer share one page scroll lock. Before, each kept its own, so closing a sheet under an open dialog let the page scroll behind the dialog
- `ElMenu`: choosing an item (Enter, Space or a click) closes the menu and puts focus back on its trigger, as the ARIA menu button pattern asks. Focus used to drop to `<body>`. The menu now closes before `selected` fires, so a dialog opened from `selected` returns focus to the trigger when it closes
- `ElAutocomplete`: removing an autocomplete while its list is open (navigating away, an `@if` turning false) no longer throws `NG0911: View has already been destroyed`
- `ElSlider`: the value shown above the thumb (`showValue`) follows `--el-font-sans`. It sat inside the thumb's `<button>`, which does not inherit the font, so it was drawn in the browser's button font
- `ElDatePicker` and `ElDateRangePicker`: picking a day or a time, picking the second day of a range, or closing the panel with Escape puts focus back on the trigger. Focus used to drop to the page when the panel closed

- `ElSelect`: picking an option in a single select, or closing the list with Escape, puts focus back on the trigger. Focus used to drop to the page when the list closed
- `ElInput`: typing in an `email` field no longer throws "setSelectionRange … does not support selection"; the caret is only restored for types that have one
- `ElMenu` and `ElPopover` triggers on `el-button`: `aria-haspopup`, `aria-expanded`, `aria-controls` and `aria-disabled` go on the native button inside it, so screen readers announce the open state, and Escape puts focus back on that button. They were set on the `el-button` element, which screen readers do not treat as the button
- `ElMenu`: opening a menu from the keyboard for the first time (ArrowDown, Enter, Space) focuses its first item. Focus used to stay on the trigger until the menu had been opened once
- `ElMenubar`: the triggers are the bar's `menuitem`s and the bar is one tab stop; arrow keys move between them and Tab comes back to the last one used, as in the ARIA menu bar pattern
- `ElPagination`: page buttons are named "Page 2" and the current one has `aria-current="page"` on the native button. Both were on the `el-button` element, so the button was announced as "2" with no current state
- `ElCarousel`: the pause button's `aria-pressed` is on the native button
- `ElTree`: a click or a key in a nested `el-tree-item` no longer counts for every item around it. `activated` reported the outermost folder, and the arrow keys jumped. Enter and Space on a button in a row now press that button
- `ElCarousel`: `peek` shows the edges of the slides beside the current one. The space between slides was as wide as the peek, so they were just out of view
- `ElList`: `divided` draws its lines between the rows again
- `ElAttachmentGroup`: attachments are 14rem wide, as intended, and an edge only fades when there is more behind it. The first attachment always looked cut off
- `ElResizableHandle`: `aria-orientation` is the direction of the line, `vertical` between panes that sit side by side. It was the other way round
- `ElNav` no longer throws when its items come from a loop (`@for`) and `value` is set
- `add datepicker` also copies `input` and `segmented-button`, which the calendar fields and the clock import. Before, a project without them did not compile
- `ElAutocomplete` shows what you put in `elInputPrefix` and `elInputSuffix`. Both slots were dropped before. The `combobox` role is on the input only, no longer on `el-input` too
- `ElDateRangePicker` stacks its two months on screens narrower than 48rem. The panel was 43.5rem wide on phones, so the second month was out of reach. `ElDatePicker` fits a 320 px screen
- `ElButton`: the `destructive` label is light in dark mode too. The fill is darkened in both modes, but the label used the dark `--el-color-on-error` of the dark theme, at 2.2:1
- `ElDatePicker` and `ElDateRangePicker`: with `ariaLabel`, the trigger's name is the label followed by the date it shows ("Invoice date, 14-12-2026"). Before, screen readers did not hear the picked date
- `ElList`: each `el-list-item` is the list item (`role="listitem"`) and the row inside it a `div`, and `el-list` no longer has a second `list` role around its `ul`. Screen readers counted a list inside a list, and items outside a list. A `virtual` list can be scrolled with the keyboard
- `ElFileUpload`: the drop box is a named group with one tab stop inside it, the browse button. It was a `role="button"` around another button
- `ElTable` and `ElAttachmentGroup` get a tab stop when their content is wider or taller than the box, so the keyboard can scroll them
- `ElCalendar`: a sixth week made only of next month's (hidden) days is hidden from screen readers too. It was an empty row in the grid
- `ElAttachmentAction` and the pause button of `ElCarousel` have their names on the button itself. They were on the `el-button` element around it, so the button had no name
- `ElSlider`: the track no longer has `aria-orientation`, which is only allowed on the thumbs
- `ElMenu`: a context-menu area (`trigger="contextmenu"`) no longer gets `aria-expanded`, which is not allowed on it
- Docs: the landing page renders its examples and the row of components when they scroll near, and the paragraph and links under its heading no longer fade in. On docs pages the blocks rise into place without fading from transparent, and the header and the first block stand still. Largest Contentful Paint on a phone drops from 4–5 s to 1.4 s; Lighthouse performance (mobile, measured on a local production build) goes from 56 to 74 on the landing page, 70 to 82 on Installation and 64 to 80 on Button, and on desktop to 98, 98 and 97
- Docs: code blocks, prop and token tables and command output get a tab stop only when they scroll, named for what they hold. Scrolling code blocks were all landmarks named "Code"
- Docs: `/robots.txt` exists. It returned the app's HTML

## [1.4.0] - 2026-12-21

### Added

- CLI: `--dry-run` flag on `add` to preview target directories and file paths without writing to disk.

- `ElCountUp` (`add count-up`, Motion) — counts from `from` to `to` with the `standard` / `decelerate` easing tokens or `linear`, formatted by `Intl.NumberFormat` (`number`, `compact`, `currency`, `percent`, plus `formatOptions` and `locale`; defaults to `LOCALE_ID`). `mount` / `in-view` / `manual` triggers with `play()`, `reset()` and `finished`. Frames are written to the DOM without change detection; width is reserved from the start and end values with tabular digits, so nothing shifts. A new `to` mid-count carries on from the number on screen. Screen readers read the final value once; reduced motion and the server render it immediately. `ElStat` gains an `[elStatValue]` slot for markup such as a count
- `ElSplitText` (`add split-text`, Motion) — splits a heading into letters, words or wrapped lines and staggers them in with CSS keyframes: `fade-up`, `blur-up`, `slide-left` (mirrored in RTL) and `scale` presets, `stagger`, `duration` (token name or ms), `delay`, and `mount` / `in-view` / `manual` triggers with `play()`, `reset()` and a `finished` output. Lines are measured after layout and re-grouped on resize; emoji, combining marks and CJK split safely. Screen readers read a hidden copy once; reduced motion and the server render the final text
- Docs: Motion overview page (`/docs/motion`) opening a new **Motion** sidebar group: installing the base, the duration and easing tokens, reduced motion (app-wide and from a user setting), frame loops, text splitting and performance rules. New `app-docs-motion-preview` frame for motion examples with Replay, a preview-scoped Reduced motion switch, a prop panel built from El* controls and code that follows the chosen values. `website-design.md` gets a Motion pages section and the MCP guidelines say motion is opt-in and must read `ElMotion`
- Motion foundation (`motion` registry item, `npx @ng-elemental/cli add motion`): `ElMotion.reduced()` signal that follows `prefers-reduced-motion` and is always true on the server, `provideElMotion({ reducedMotion: 'system' | 'always' | 'never', mirrorToDocument })` (component-level instances can skip the `<html>` attribute), `elInViewport` (IntersectionObserver signal with `once`), `elRafLoop` (shared requestAnimationFrame loop that pauses off-screen, in hidden tabs and under reduced motion, without a time jump on resume) and `splitText` (grapheme-safe chars, words via `Intl.Segmenter`, lines). Theme tokens gain `--el-duration-*`, `--el-ease-*` (including a `linear()` spring) and `--el-motion-scale`, which drops to 0 under reduced motion. New `motion` catalog category, so MCP search finds it
- `ElKanban` `removableColumns` — a header button removes a column with its cards; `columnRemove` emits the removed column and its index so the app can move the cards or undo, and focus moves to the next column's remove button. `reorderableColumns` now also shows a grip that moves a column by pointer drag (Escape puts it back, `columnMove` on drop)
- `ElKanban` `[(swimlanes)]` — rows across the columns, one drop target per column × lane cell. Cards name their lane in a property (`laneKey`, default `lane`) that the board rewrites when a card changes lane; `cardMove` adds `previousLane` / `currentLane`; lane headers show a count and fold with `collapsible` (`laneToggle` output). Keyboard Right from the last column continues in the next lane. `ElKanbanSwimlane` and `ElKanbanColumnRemove` are now exported from the package index
- Added the reusable `ElInitialsPipe` via `add initials`.
- Added `el-user-profile` with avatar fallback, optional subtitle and email, and projected actions via `add user-profile`.
- MCP `search_components` suggests up to three close catalog names on empty searches, respecting the optional kind filter and retaining the `list_components` hint.

## [1.3.0] - 2026-12-16

### Added

- `@ng-elemental/mcp` can be listed in the official MCP Registry: `mcpName` in its `package.json` and a `packages/mcp/server.json` (npm stdio package plus the hosted `https://ng-elemental.vercel.app/mcp` endpoint). `glama.json` at the repo root lets the maintainer manage the Glama listing
- Resizable docs: "Split pane layout" recipe (nested groups for a file list | diff / comments layout); `split pane`, `splitter` and `split view` now find `resizable` in CLI/MCP search. Replaces the planned `split-pane` component (#100)
- `ElMasonry` — packs uneven-height children into columns on a 1px-row CSS grid, measured with `ResizeObserver` so images and wrapping text re-pack; `columns` or `minColumnWidth`, `--el-space-*` `gap`, DOM order kept for keyboard and screen readers, and a `masonrySpan` helper
- `ElKanban` — board of columns bound with `[(columns)]`; cards move within and between columns by pointer or keyboard (Left/Right while picked up), `cardMove` reports both columns and indexes, per-column `limit` (WIP count turns red above it) and `locked`, an empty-column hint, and an `elKanbanCard` template
- `ElKanban` `enforceLimits` — a column at its `limit` refuses cards from other columns (pointer drops stay put, Left/Right skip it) while its own cards can still move out; `collapsible` adds a header button that folds a column into a strip (`collapsed` on the column, `columnToggle` output). `ElSortableList` gets the matching `acceptIncoming` input
- `ElKanban` `reorderableColumns` and `renamableColumns` — header buttons move a column left or right (focus stays on the moved column, `columnMove` output, a polite announcement) and rename it in place (Enter or blur saves, Escape cancels, empty names ignored, `columnRename` output). Adding a column is appending to `[(columns)]`, shown on the docs page
- `ElSortableList` `autoScroll` (on by default) — a dragged row held within 3rem of a scroll container's edge scrolls that container, then the page, up to the end of the content; scroll snapping is paused during the drag. `ElKanban` boards use it, so a card can be dragged to a column that is off screen. New `sortableEdgeSpeed` helper
- `ElSortableGroup` (`[elSortableGroup]`) — connects the `el-sortable-list`s inside it so rows move between lists by pointer drag or Left/Right while picked up; emits `transfer` with `previousKey` / `currentKey` and both indexes. New `key` input on `ElSortableList`, plus `transferSortableItem` and `sortableInsertIndex` helpers
- Docs: Chip page follows the component page template, with filter, removable tag, action and colour examples, an Accessibility section, and the fixed Icon link (it pointed to `/components/icon`, which redirected to the landing page)
- Docs site theme panel: the preview stays in view while the token list scrolls, the two switches are labelled (Editing light/dark, Show in-preview/all), and token descriptions now say which components read each colour (the secondary and tertiary pairs are mostly unused)

### Fixed

- `ElSegmentedButton`: one arrow key press moved two items (Unpaid → Paid, skipping Overdue). The item forwarded the key to the group and the same event then bubbled to the group's own handler; only the group handles arrow keys now
- CLI `add` takes several components in one command (`add button input select`, or comma-separated) and copies missing registry dependencies such as `icon`; dependencies that already exist are left untouched. Every name is checked first, so an unknown or already-installed component stops the run with nothing copied. Previously only the first name was added and the rest were ignored (#236)
- `ElBreadcrumbItem` host now has `role="listitem"`, so the trail is read as an ordered list with a count of levels; before, the `<ol>` held unlabelled custom elements and screen readers reported no list items
- `ElTooltip` now opens on keyboard focus when it sits on a component host such as `el-button` (listens for `focusin` / `focusout` instead of `focus` / `blur`, which don't bubble from the inner `<button>`)
- `ElTextarea` with `autosize` now fits text it starts with; before, the field rendered at `rows` height and hid the rest until the user typed

## [1.2.0] - 2026-12-15

### Added

- `ElColumnSelector` — popover checklist bound to `[(hidden)]` for showing and hiding table columns, with locked columns, a "Show all" action, and the last visible column kept on
- `ElTable` `hiddenColumns` input to leave columns out of the header and rows by name
- `ElFilterBar` — projects your filter controls and shows applied filters as removable chips with Clear all, a `summary` live region, and focus kept in the bar after removal; `setFilter` / `toggleFilter` / `removeFilter` helpers for wiring selects
- `ElKeyValue` / `ElKeyValueItem` — read-only list of labelled values with `horizontal` or `stacked` layout, `divided` rules, sizes, monospace values, and a per-item copy button (`copyable`, `copyText`, `copied` output)
- User Profile recipe (`/docs/components/user-profile`) — profile card, team list, and loading state built from `el-card`, `el-avatar`, and `el-key-value`; no new package
- `ElCommand` — searchable command list for Ctrl/Cmd+K palettes: `el-command-group` headings, `el-command-item` with `keywords` and `[elCommandShortcut]`, multi-term filtering (or `filter=false` for server-side search), arrow/Page keys with wrap, loading and empty states, and a result-count live region. The docs site search now uses it.
- `ElHoverCard` (`[elHoverCard]`) — preview card that opens after a hover delay or on keyboard focus, stays open while the pointer is over it, closes on Escape, and reuses the popover placement and flip logic
- `ElImage` — image with native lazy loading, `ratio` + `fit`, a loading placeholder (static under reduced motion), `fallbackSrc`, an icon fallback when every source fails, and `loaded` / `failed` outputs
- `ElTimeline` / `ElTimelineItem` — vertical event list with `title`, `time` rendered as `<time datetime>`, dot or icon markers in five tones, and an `[elTimelineMarker]` slot for avatars
- `ElStat` — single metric with label, value, signed `delta` (trend read from the sign), `invertTrend` for lower-is-better metrics, `deltaLabel`, loading placeholders, `outlined` appearance, sizes, and `[elStatChart]` / `[elStatAction]` slots
- `ElTextarea` — multi-line text field with `autosize` (between `rows` and `maxRows`), `maxLength` with `showCount` counter, `resize`, sizes, and error/disabled/read-only states
- `ElSortableList` — reorderable list with a drag handle per row: pointer drag, keyboard pick-up/move/drop (Space/Enter, arrows, Home/End, Escape to cancel), live-region announcements, `[(items)]` and a `reorder` event

## [1.1.0] - 2026-09-16

### Added

- `ElTreeItem` `elTreeMeta` slot for always-visible badges, status icons, and chips

### Changed

- Overlay, alert, toast, and snackbar close controls use `ElButton variant="icon"` (requires `button` plus `icon`)
- Docs theme generator uses preview-linked token groups with label + description on every row, a Preview/All tokens toggle, and live Copy CSS
- Docs prev/next uses `ElPagination` (`showPages` false in compact headers)
- Docs three-column shell uses `ElContainer` and `ElGrid` (`columnsTemplate`)
- `ElTable` empty/loading defaults to compact `ElEmptyState` / indeterminate `ElProgress` (slots still override)
- `ElGrid` accepts `columnsTemplate` and `gap="0"`
- `ElInput` supports `type="color"`
- `ElEmptyState` adds `size` (`sm` | `md` | `lg`)
- `ElPagination` adds `showPages` for previous/next-only controls
- Docs landing page redesigned with a shadcn-style live component collage, compact hero, and unified CLI/MCP install band
- `ElCard` adds optional `elCardTitle` / `elCardDescription` typography, end-aligned footers, compact nowrap actions, and docs recipes for product, stats, profile, settings, and file rows
- `ElTree` defaults to `appearance="plain"` so file trees sit flush; outlined remains available for boxed pickers
- Tree docs and stories use file-manager examples (explorer, row actions, bulk share, remote folders)

### Fixed

- `ElTree` no longer throws NG0950 when nested item `value` inputs are still binding on first render
- Tree checkboxes no longer show a visible "Select {name}" label before the row name

## [1.1.0] - 2026-09-15

### Added

- `ElAutocomplete` / `ElAutocompleteItem` — editable combobox with filtered suggestions, query vs value, and composable empty/loading/prefix slots
- `ElBadge` — notification overlay or inline count pill for unread marks, NEW labels, and filter counts
- `ElNav`, `ElNavItem`, and `ElNavHeading` — sidebar navigation with rail/soft appearance, item slots, and expandable parents
- Docs site command-palette search (Ctrl/Cmd+K) and `ElNav` sidebar chrome

### Changed

- `ElNav` nested rows indent once under the parent label; unread counts and New pills use the `elNavBadge` slot instead of chips
- `ElAutocomplete` `open` is a two-way `model` so hosts can keep the suggestion list visible (e.g. search dialogs)

## [1.0.2] - 2026-09-13

### Added

- `ElButton` `outline` and `destructive` variants

### Changed

- `ElButton` icons use `sm` through `md` buttons and `md` on `lg`

## [1.0.1] - 2026-08-22

### Changed

- Default theme palette remapped to shadcn/ui slate (light/dark); `--el-color-*` token names unchanged
- Typography defaults to Inter + shadcn type scale (`tokens.scss`); text utilities in `typography.scss` (`.el-text-h1` …). Geist font files removed from the repo

## [1.0.0] - 2026-08-19

### Changed

- `ElCard` fills grid cells so footers align, collapses footer padding when the body is omitted, stretches default media, truncates compact titles, and uses `--el-color-outline` for the outlined border
- `ElDialog` uses a native `<dialog>` with `showModal()`, names slot headers, restores focus on close, and makes the scrolling body keyboard-focusable

## [0.0.9] - 2026-08-16

### Fixed

- MCP server version is read from the published package.json instead of a hardcoded value
- Release prepare/publish workflows validate and smoke-test both `@ng-elemental/cli` and `@ng-elemental/mcp`

### Added

- `@ng-elemental/mcp` stdio server so agents can search, inspect, and install copy-paste components (`npx @ng-elemental/mcp`, `npx @ng-elemental/mcp init --client cursor|claude|vscode|codex`)
- `ng-elemental list [--kind]` catalog command, searchable component metadata, and structured `add` / `init` results for MCP
- Layout primitives: `ElContainer`, `ElStack`, `ElGrid`, `ElAspectRatio`, `ElScrollArea`, `ElSeparator`, and `ElResizable` with draggable accessible handles (`ng-elemental add container|stack|grid|aspect-ratio|scroll-area|separator|resizable`)
- `ElDialog` with header/content/footer slots, content scrolling, and `ElDialogService.open()` for custom components with `EL_DIALOG_DATA` (`ng-elemental add dialog`; requires `icon`)
- `ElSheet` edge panel with slots and `ElSheetService.open()` (`ng-elemental add sheet`; requires `icon`)
- `ElDrawer` side panel with slots, focus trap, and `ElDrawerService.open()` (`ng-elemental add drawer`; requires `icon`)
- `ElSnackbar` and `ElSnackbarService.open()` single bar, with projected `elSnackbarActions` for bulk controls (`ng-elemental add snackbar`; requires `icon`)
- `ElEmptyState` placeholder with icon, copy, and action slots (`ng-elemental add empty-state`; requires `icon`)
- `ElTree` and `ElTreeItem` with cascade checkboxes, node slots, virtual rows, lazy children, and load more (`ng-elemental add tree`; requires `icon`, `checkbox`, and `button`)
- `ElCarousel` and `ElCarouselSlide` with prev/next, dots, optional loop, autoplay, peek, and drag (`ng-elemental add carousel`; requires `icon` and `button`)
- `ElStepper` and `ElStep` with tab-like templates, linear mode, and `next()` / `previous()` (`ng-elemental add stepper`; requires `icon`)
- `ElTable` and `ElTableColumn` with string cell fallback, optional header/cell/expand templates, sort, sticky header, and optional virtual rows (`ng-elemental add table`; requires `icon`)
- `ElPagination` page window with ellipsis and optional page size (`ng-elemental add pagination`; requires `icon`, `button`, and `select`)
- `ElAccordion` and `ElAccordionItem` with `variant="single"` or `variant="multiple"`, header title/subtitle templates, header actions, and lazy panel content (`ng-elemental add accordion`; requires `icon`)
- Generic success, warning, and info color roles in `tokens.scss` (`--el-color-success`, `--el-color-warning`, `--el-color-info` and container/on variants)
- `ElChip` `color` input (`neutral`, `success`, `error`, `warning`, `info`) for status chips
- `ElSkeleton` text, circular, and rectangular loading placeholders, plus `[elSkeleton]` to cover any host (`ng-elemental add skeleton`)
- `ElBreadcrumb` and `ElBreadcrumbItem` navigation trail (`ng-elemental add breadcrumb`; requires `icon`)
- `ElTooltip` hover/focus directive with `ElTooltipBubble` and an arrow toward the trigger (`ng-elemental add tooltip`)
- `ElAlert` inline status banner (`ng-elemental add alert`; requires `icon`)
- `ElToast`, `ElToaster`, and `ElToastService` overlay notifications (`ng-elemental add toast`; requires `icon`)
- `ElMenu`, `ElMenuPanel`, and `ElMenuItem` with nested submenus and a context-menu trigger (`ng-elemental add menu`; requires `icon`)
- `ElMenubar` application menu bar (`ng-elemental add menubar`; requires `menu`, `icon`, and `button`)
- `ElPopover` positioned overlay for arbitrary content (`ng-elemental add popover`)
- `ElList` optional virtual window (`virtual`, `[items]`, `elListItemDef`)

## [0.0.8] - 2026-08-16

### Added

- `init` prompts for the components directory (default `src/app/ui`) with `--path` for non-interactive and CI installs
- `init` copies theme tokens by default and patches the global stylesheet with an `@use` plus typography comments

### Changed

- Theme no longer ships Geist font files. Consumers set `--el-font-sans` / `--el-font-mono` after loading their own typeface. Geist remains in this repo for docs and Storybook only.
- `init --yes` skips prompts and still installs theme (`--skip-theme` to opt out)

## [0.0.7] - 2026-08-15

### Added

- `ElList` and `ElListItem` stacked rows with leading/title/description/trailing slots (`ng-elemental add list`)
- `ElInfiniteScroll` attribute directive for paginated `loadMore` (`ng-elemental add infinite-scroll`)
- `ElTabs` and `ElTab` with `ng-template` panels and overflow chevrons (`ng-elemental add tabs`; requires `icon`)
- Docs Theme panel: pick BRAND color tokens, apply them for the session, and copy a `:root` CSS snippet for consumer apps

### Changed

- Theme tokens are now a single generic Material 3 file (`light-dark()` color roles + density). Widgets consume `--el-color-primary` and related roles; widget aliases (`--el-button-*`, `--el-chip-*`) are no longer in `tokens.scss`. `ElThemeService` only toggles light/dark via `data-el-theme` and `color-scheme`.

## [0.0.5] - 2026-08-14

### Added

- `ElAttachment` file/image attachment cards with upload states (`ng-elemental add attachment`; requires `icon`, `button`)
- `ElFileUpload` Dropbox-style dropzone with auto-rendered attachments (`ng-elemental add file-upload`; requires `attachment`, `button`, `icon`, `form-error`)
- `ElAvatar` circular image / initials / icon mark (`ng-elemental add avatar`; requires `icon`)
- `ElCard` presentational slot-based card with media/header/content/footer and compact horizontal size (`ng-elemental add card`)
- `ElProgress` and `ElProgressCircle` line and circle progress indicators with determinate/indeterminate modes (`ng-elemental add progress`)
- `ElSlider` horizontal single/range value picker with step, ticks, and value labels (`ng-elemental add slider`)
- `ElFormError` presentational validation message (`ng-elemental add form-error`)
- `ElInput` text field with types, prefix/suffix slots, error/disabled states, and optional pattern mask (`ng-elemental add input`)
- `ElSlideToggle` on/off switch with size, label position, and optional track/thumb icon slots (`ng-elemental add slide-toggle`)
- `ElIcon` Font Awesome 6 icon component (`ng-elemental add icon`)
- Button and chip integrations for Font Awesome start/end icons
- `ElChip` Material Design 3 chips for assist, filter, and suggestion use cases (`ng-elemental add chip`)
- `ElDatePicker` calendar/clock picker with DD-MM-YYYY and HH:MM fields (`ng-elemental add datepicker`)
- `ElDateRangePicker` start–end calendar with two months side by side (`datepicker` package)
- Bundled Geist fonts in theme package with system-ui fallbacks (no manual font install)

## [0.0.4] - 2026-08-14

### Added

- `ElCheckbox` Material Design 3 checkbox with label text and left/right label placement (`ng-elemental add checkbox`)

### Fixed

- `@ng-elemental/cli` npm package now includes `README.md` in published tarball

## [0.0.3] - 2026-08-14

### Added

- Theme and design tokens (`ng-elemental add theme`) with light/dark palettes and CSS variable customization via `provideElTheme()`
- ESLint rules for Angular 22 patterns and BEM class names; Stylelint for BEM selectors and no hardcoded hex in component SCSS
- `ElSegmentedButton` and `ElSegmentedButtonItem` single-choice control (`ng-elemental add segmented-button`)

### Changed

- Button, label, and segmented-button styles now consume design tokens instead of hardcoded colors

## [0.0.2] - 2026-08-14

### Added

- `ElLabel` form-oriented label component (`ng-elemental add label`)

[Unreleased]: https://github.com/AtulFalle/ng-elemental/compare/v2.4.0...HEAD
[2.4.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v2.4.0
[2.3.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v2.3.0
[2.2.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v2.2.0
[2.1.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v2.1.0
[2.0.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v2.0.0
[1.4.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.4.0
[1.3.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.3.0
[1.2.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.2.0
[1.1.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.1.0
[1.0.2]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.0.2
[1.0.1]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.0.1
[1.0.0]: https://github.com/AtulFalle/ng-elemental/releases/tag/v1.0.0
[0.0.9]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.9
[0.0.8]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.8
[0.0.7]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.7
[0.0.5]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.5
[0.0.4]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.4
[0.0.3]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.3
[0.0.2]: https://github.com/AtulFalle/ng-elemental/releases/tag/v0.0.2
