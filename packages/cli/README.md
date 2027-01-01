# @ng-elemental/cli

CLI for [NgElemental](https://ng-elemental.co.in): Angular components you copy into your project as source. Plain Angular and SCSS on CSS variables, with no Tailwind, no CDK and no runtime package.

Every form control works with signal forms (`[formField]`), reactive forms and `ngModel`. `update` brings copied components up to date and keeps the files you changed. [Docs and live examples](https://ng-elemental.co.in/docs) · [Forms guide](https://ng-elemental.co.in/docs/forms) · [Icons](https://ng-elemental.co.in/docs/icons) · [Repo](https://github.com/AtulFalle/ng-elemental)

## Install

No global install required. Use `npx`:

```sh
npx @ng-elemental/cli init
npx @ng-elemental/cli add button
```

## Commands

### `init`

Creates `elemental.json`, asks where to copy components, and installs theme tokens.

```sh
npx @ng-elemental/cli init
npx @ng-elemental/cli init --yes                 # non-interactive (default path, installs theme)
npx @ng-elemental/cli init --path libs/ui --yes  # Nx / custom folder
npx @ng-elemental/cli init --skip-theme          # tokens later via `add theme`
npx @ng-elemental/cli init --yes --font system   # system font instead of Inter
npx @ng-elemental/cli init --yes --font custom --font-family "IBM Plex Sans"
```

Default config:

```json
{
  "componentsDir": "src/app/ui"
}
```

`init` also appends `@use` of `theme/tokens` and `theme/typography` to `src/styles.scss` when that file exists.

`init` asks which font every component uses. Nothing is loaded from another server:

| Choice | `--font` | What `init` does |
| --- | --- | --- |
| Inter (default) | `inter` | Copies `font-inter` (one variable woff2, Latin, weights 100–900, 48 KB, plus `OFL.txt`) and adds `@use '…/font-inter/inter'` |
| My own font | `custom` | Asks for the family name (or takes `--font-family`) and sets `--el-font-sans` to it |
| System font | `system` | Sets `--el-font-sans` to the system UI font stack |

While Inter loads, text uses `Inter Fallback`: a local Arial or Liberation Sans scaled to Inter's metrics (`size-adjust`, `ascent-override`, `descent-override`), so the page does not jump when Inter arrives. `npx @ng-elemental/cli add font-inter` copies the font on its own.

### `list`

Prints the copy-paste catalog (name, title, kind). Use `--kind` and `--category` (`components`, `layout`, `motion`, `theming`, `blocks`) to filter.

```sh
npx @ng-elemental/cli list
npx @ng-elemental/cli list --kind directive
npx @ng-elemental/cli list --category motion
npx @ng-elemental/cli list --installed --json
```

In an initialized project, `list` marks existing component destinations and `--json` adds an `installed` boolean. `--installed` restricts results to installed entries (empty outside an initialized project). Ordinary list output outside a project is unchanged.

### `add <component> [more components…]`

Copies component source files into `componentsDir`. Pass several names to add them in one run. Missing dependencies are copied too (for example `icon` for `checkbox`); dependencies you already have are left as they are.

```sh
npx @ng-elemental/cli add button
npx @ng-elemental/cli add button input select checkbox
npx @ng-elemental/cli add button,input,select          # commas work too
npx @ng-elemental/cli add button --force               # overwrite existing files
npx @ng-elemental/cli add button --dry-run             # preview files without writing anything
```

### `add icon/<name>`

Makes one icon of the set available. If `icon` is not in the project yet, it is copied, with every icon. If your `icons.ts` is an older copy without that icon, the icon is added to it and to `elIcons`, and the rest of the file stays as you left it. Font Awesome names such as `icon/gear` find the matching icon. Browse the set at https://ng-elemental.co.in/docs/icons.

```sh
npx @ng-elemental/cli add icon/calendar
npx @ng-elemental/cli add icon/trash icon/download
npx @ng-elemental/cli add button icon/send            # components and icons in one run
```

All names are checked first. If one is unknown, or one you asked for already exists and `--force` is not set, the command stops and nothing is copied.

### `update [component…]`

`add` writes `elemental-lock.json` next to `elemental.json`: the CLI version and a hash of every copied file. Commit it. `update` lists the copied components that have a newer version in this CLI, and which files you changed:

```sh
npx @ng-elemental/cli update                   # list
npx @ng-elemental/cli update --json            # the same list as JSON, for CI
npx @ng-elemental/cli update card              # update card
npx @ng-elemental/cli update --all             # update everything listed
npx @ng-elemental/cli update card --dry-run    # print every difference, write nothing
npx @ng-elemental/cli update card --force      # take the new version of files you changed too
```

Files you never edited are replaced in one step. For a file you edited, `update <name>` prints the difference between your version and the new one and keeps yours; in a terminal it asks first (default no). Components copied before the lock file existed show as `not tracked`, and every file that differs is treated as edited.

### `verify`

Checks the project and prints each problem with the command that fixes it:

```sh
npx @ng-elemental/cli verify          # report, exit code 1 when something is missing
npx @ng-elemental/cli verify --json   # the same report as JSON, for CI
```

Problems: no `elemental.json`, no theme, a global stylesheet that does not load `theme/tokens`, a copied file or component folder that is gone, a component dependency that is not in your folder, an npm package missing from `package.json`, and `--el-*` tokens a component reads that your theme does not define (usually an older theme). Notes, which do not fail the check: files you changed, newer versions, and components `elemental-lock.json` does not track.

After adding a component, import it from the path shown in the CLI output:

```ts
import { ElButton } from './ui/button/button';

@Component({
  imports: [ElButton],
  template: `<el-button variant="primary">Save</el-button>`,
})
export class MyComponent {}
```

## Agents / MCP

Coding agents should use `@ng-elemental/mcp` instead of guessing CLI flags:

```sh
npx @ng-elemental/mcp
npx @ng-elemental/mcp init --client cursor
```

See the [@ng-elemental/mcp README](https://github.com/AtulFalle/ng-elemental/blob/master/packages/mcp/README.md) for Cursor, Claude Code, VS Code, and Codex config.

## Available components

| Name | Selector | Class |
| --- | --- | --- |
| `theme` | — | `ElThemeService` (+ `tokens.scss`) |
| `font-inter` | — | — (`inter.scss`, one Inter woff2, `OFL.txt`) |
| `button` | `el-button` | `ElButton` |
| `button-group` | `el-button-group` | `ElButtonGroup` |
| `toggle` | `el-toggle`, `el-toggle-group` | `ElToggle`, `ElToggleGroup` |
| `label` | `el-label` | `ElLabel` |
| `form-error` | `el-form-error` | `ElFormError` |
| `field` | `el-field`, `el-fieldset` | `ElField`, `ElFieldset` |
| `input` | `el-input` | `ElInput` |
| `input-group` | `el-input-group` | `ElInputGroup`, `ElInputGroupAddon` |
| `number-input` | `el-number-input` | `ElNumberInput` |
| `otp-input` | `el-otp-input` | `ElOtpInput` |
| `password-input` | `el-password-input` | `ElPasswordInput` |
| `textarea` | `el-textarea` | `ElTextarea` |
| `tag-input` | `el-tag-input` | `ElTagInput` |
| `checkbox` | `el-checkbox` | `ElCheckbox` |
| `slide-toggle` | `el-slide-toggle` | `ElSlideToggle` |
| `rating` | `el-rating` | `ElRating` |
| `questionnaire` | `el-questionnaire`, `[elQuestionnaireDone]` | `ElQuestionnaire` |
| `radio` | `el-radio-group`, `el-radio` | `ElRadioGroup`, `ElRadio` |
| `select` | `el-select`, `el-select-item`, `el-select-group` | `ElSelect`, `ElSelectItem`, `ElSelectGroup` |
| `autocomplete` | `el-autocomplete`, `el-autocomplete-item` | `ElAutocomplete`, `ElAutocompleteItem` |
| `calendar` | `el-calendar` | `ElCalendar`, `ElCalendarDay` |
| `datepicker` | `el-date-picker`, `el-date-range-picker` | `ElDatePicker`, `ElDateRangePicker` |
| `time-picker` | `el-time-picker`, `el-date-time-picker`, `el-time-list` | `ElTimePicker`, `ElDateTimePicker`, `ElTimeList` |
| `color-picker` | `el-color-picker`, `el-color-area` | `ElColorPicker`, `ElColorArea` |
| `native-select` | `el-native-select` | `ElNativeSelect` |
| `tree-select` | `el-tree-select` | `ElTreeSelect` |
| `cascader` | `el-cascader` | `ElCascader` |
| `mentions` | `el-mentions` | `ElMentions` |
| `transfer` | `el-transfer` | `ElTransfer` |
| `inline-edit` | `el-inline-edit` | `ElInlineEdit`, `ElInlineEditDisplay`, `ElInlineEditEditor` |
| `rich-text` | `el-rich-text` | `ElRichText` |
| `chip` | `el-chip` | `ElChip` |
| `filter-bar` | `el-filter-bar` | `ElFilterBar` |
| `badge` | `el-badge` | `ElBadge` |
| `progress` | `el-progress`, `el-progress-circle` | `ElProgress`, `ElProgressCircle` |
| `meter-group` | `el-meter-group` | `ElMeterGroup` |
| `loader` | `el-loader` | `ElLoader` |
| `slider` | `el-slider` | `ElSlider` |
| `carousel` | `el-carousel`, `el-carousel-slide` | `ElCarousel`, `ElCarouselSlide` |
| `avatar` | `el-avatar` | `ElAvatar` |
| `initials` | `elInitials` (pipe) | `ElInitialsPipe` |
| `user-profile` | `el-user-profile` | `ElUserProfile` |
| `key-value` | `el-key-value`, `el-key-value-item` | `ElKeyValue`, `ElKeyValueItem` |
| `code-block` | `el-code-block` | `ElCodeBlock` |
| `diff` | `el-diff` | `ElDiff` |
| `json-viewer` | `el-json-viewer` | `ElJsonViewer` |
| `qr-code` | `el-qr-code` | `ElQrCode` |
| `markdown` | `el-markdown` | `ElMarkdown` |
| `citation` | `el-citation`, `ng-template[elSourceIcon]` | `ElCitation`, `ElSourceIcon` |
| `sources` | `el-sources` | `ElSources` |
| `card` | `el-card` | `ElCard` |
| `stat` | `el-stat` | `ElStat` |
| `charts/core` | `el-chart-legend`, `el-chart-tooltip`, `el-chart-table`, `el-chart-toolbar`, `[elChartHighlight]` | `ElChartLegend`, `ElChartTooltip`, `ElChartTable`, `ElChartToolbar`, `ElChartSync`, `ElChartHighlight` |
| `charts/chart` | `el-chart`, `el-chart-brush`, `el-chart-drill` | `ElChart`, `ElChartBrush`, `ElChartDrill` |
| `charts/sparkline` | `el-sparkline` | `ElSparkline` |
| `charts/donut` | `el-donut-chart` | `ElDonutChart` |
| `charts/gauge` | `el-gauge` | `ElGauge` |
| `charts/radial-bar` | `el-radial-bar-chart` | `ElRadialBarChart` |
| `charts/scatter` | `el-scatter-chart` | `ElScatterChart` |
| `charts/radar` | `el-radar-chart` | `ElRadarChart` |
| `charts/heatmap` | `el-heatmap` | `ElHeatmap` |
| `container` | `el-container` | `ElContainer` |
| `stack` | `el-stack` | `ElStack` |
| `grid` | `el-grid` | `ElGrid` |
| `masonry` | `el-masonry` | `ElMasonry` |
| `aspect-ratio` | `el-aspect-ratio` | `ElAspectRatio` |
| `scroll-area` | `el-scroll-area` | `ElScrollArea` |
| `separator` | `el-separator` | `ElSeparator` |
| `resizable` | `el-resizable`, `el-resizable-panel`, `el-resizable-handle` | `ElResizable`, `ElResizablePanel`, `ElResizableHandle` |
| `item` | `el-item`, `el-item-group`, `[elItemMedia]`, `[elItemTitle]`, `[elItemDescription]`, `[elItemActions]` | `ElItem`, `ElItemGroup`, `ElItemMedia`, `ElItemTitle`, `ElItemDescription`, `ElItemActions` |
| `list` | `el-list`, `el-list-item` | `ElList`, `ElListItem`, `ElListItemDef` |
| `tree` | `el-tree`, `el-tree-item` | `ElTree`, `ElTreeItem`, `ElTreeNodeDef` |
| `sortable-list` | `el-sortable-list`, `[elSortableGroup]` | `ElSortableList`, `ElSortableItem`, `ElSortableGroup` |
| `kanban` | `el-kanban` | `ElKanban`, `ElKanbanCard` |
| `timeline` | `el-timeline`, `el-timeline-item` | `ElTimeline`, `ElTimelineItem`, `ElTimelineMarker` |
| `infinite-scroll` | `[elInfiniteScroll]` | `ElInfiniteScroll` |
| `attachment` | `el-attachment` (+ parts) | `ElAttachment`, … |
| `image` | `el-image` | `ElImage` |
| `image-compare` | `el-image-compare` | `ElImageCompare` |
| `file-upload` | `el-file-upload` | `ElFileUpload` |
| `chat` | `el-chat-list`, `el-chat-message`, `[elChatMessageAvatar]`, `[elChatMessageActions]`, `el-chat-input`, `[elChatInputAttachments]`, `[elChatInputActions]`, `[elChatInputModel]`, `el-chat-model-picker`, `el-chat-marker` | `ElChatList`, `ElChatMessage`, `ElChatMessageAvatar`, `ElChatMessageActions`, `ElChatInput`, `ElChatInputAttachments`, `ElChatInputActions`, `ElChatInputModel`, `ElChatModelPicker`, `ElChatMarker` |
| `trace` | `el-trace`, `el-trace-step`, `ng-template[elTraceStepDetail]` | `ElTrace`, `ElTraceStep`, `ElTraceStepDetail` |
| `reasoning` | `el-reasoning` | `ElReasoning` |
| `tool-call` | `el-tool-call`, `[elToolCallInput]`, `[elToolCallOutput]` | `ElToolCall`, `ElToolCallInput`, `ElToolCallOutput` |
| `icon` | `el-icon` | `ElIcon` |
| `overlay` | — (base class and functions; added with dialog, sheet and drawer) | `ElEdgePanel`, `elLockScroll`, `elUnlockScroll` |
| `motion` | — (services and functions) | `ElMotion`, `provideElMotion`, `elInViewport`, `elRafLoop`, `splitText`, `elSelectionIndicator` |
| `split-text` | `el-split-text` | `ElSplitText` |
| `marquee` | `el-marquee`, `[elMarqueeItem]` | `ElMarquee`, `ElMarqueeItem` |
| `decrypt-text` | `el-decrypt-text` | `ElDecryptText` |
| `background` | `el-background` | `ElBackground` |
| `shiny-text` | `el-shiny-text` | `ElShinyText` |
| `reveal` | `[elReveal]`, `[elRevealGroup]` | `ElReveal`, `ElRevealGroup` |
| `magnet` | `[elMagnet]` | `ElMagnet` |
| `spotlight` | `[elSpotlight]`, `[elSpotlightGroup]` | `ElSpotlight`, `ElSpotlightGroup` |
| `tilt` | `[elTilt]` | `ElTilt` |
| `click-spark` | `[elClickSpark]` | `ElClickSpark` |
| `count-up` | `el-count-up` | `ElCountUp` |
| `animated-list` | `el-animated-list`, `ng-template[elAnimatedListItem]` | `ElAnimatedList`, `ElAnimatedListItem` |
| `rotating-text` | `el-rotating-text` | `ElRotatingText` |
| `dock` | `el-dock`, `el-dock-item` | `ElDock`, `ElDockItem` |
| `text-type` | `el-text-type` | `ElTextType` |
| `card-stack` | `el-card-stack`, `[elStackCard]` | `ElCardStack`, `ElStackCard` |
| `border-beam` | `[elBorderBeam]` | `ElBorderBeam` |
| `tabs` | `el-tabs`, `el-tab` | `ElTabs`, `ElTab`, `ElTabContent`, `ElTabLabel` |
| `stepper` | `el-stepper`, `el-step` | `ElStepper`, `ElStep`, `ElStepContent` |
| `accordion` | `el-accordion`, `el-accordion-item` | `ElAccordion`, `ElAccordionItem`, `ElAccordionTitle`, `ElAccordionSubtitle`, `ElAccordionContent` |
| `collapsible` | `el-collapsible`, `el-collapsible-content`, `[elCollapsibleTrigger]` | `ElCollapsible`, `ElCollapsibleTrigger`, `ElCollapsibleContent` |
| `table` | `el-table`, `el-table-column` | `ElTable`, `ElTableColumn`, `ElTableHeader`, `ElTableCell`, `ElTableExpand` |
| `column-selector` | `el-column-selector` | `ElColumnSelector` |
| `pagination` | `el-pagination` | `ElPagination` |
| `skeleton` | `el-skeleton`, `[elSkeleton]` | `ElSkeleton`, `ElSkeletonDirective` |
| `breadcrumb` | `el-breadcrumb`, `el-breadcrumb-item` | `ElBreadcrumb`, `ElBreadcrumbItem` |
| `navigation` | `el-nav`, `el-nav-item`, `el-nav-heading` | `ElNav`, `ElNavItem`, `ElNavHeading` |
| `tooltip` | `[elTooltip]` | `ElTooltip` |
| `kbd` | `el-kbd` | `ElKbd` |
| `menu` | `el-menu`, `el-menu-panel`, `el-menu-item` | `ElMenu`, `ElMenuPanel`, `ElMenuItem`, `ElMenuTrigger` |
| `sidebar` | `el-sidebar-layout`, `el-sidebar`, `el-sidebar-group`, `el-sidebar-section`, `[elSidebarItem]`, `el-sidebar-trigger` | `ElSidebarLayout`, `ElSidebar`, `ElSidebarGroup`, `ElSidebarSection`, `ElSidebarItem`, `ElSidebarTrigger` |
| `menubar` | `el-menubar` | `ElMenubar` |
| `navigation-menu` | `el-navigation-menu`, `el-navigation-menu-item`, `el-navigation-menu-group`, `[elNavigationMenuLink]`, `[elNavigationMenuDescription]` | `ElNavigationMenu`, `ElNavigationMenuItem`, `ElNavigationMenuGroup`, `ElNavigationMenuLink`, `ElNavigationMenuDescription` |
| `anchor` | `el-anchor` | `ElAnchor` |
| `fab` | `el-fab`, `el-fab-action`, `el-back-to-top` | `ElFab`, `ElFabAction`, `ElBackToTop` |
| `command` | `el-command`, `el-command-group`, `el-command-item` | `ElCommand`, `ElCommandGroup`, `ElCommandItem` |
| `popover` | `el-popover`, `el-popover-panel` | `ElPopover`, `ElPopoverPanel`, `ElPopoverTrigger` |
| `hover-card` | `[elHoverCard]` | `ElHoverCard` |
| `tour` | `el-tour`, `el-tour-step`, `[elTourTarget]` | `ElTour`, `ElTourStep`, `ElTourTarget` |
| `dialog` | `el-dialog` | `ElDialog`, `ElDialogClose`, `ElDialogService` |
| `confirm` | `el-confirm-dialog` | `ElConfirmService`, `ElConfirmDialog` |
| `sheet` | `el-sheet` | `ElSheet`, `ElSheetClose`, `ElSheetService` |
| `drawer` | `el-drawer` | `ElDrawer`, `ElDrawerClose`, `ElDrawerService` |
| `alert` | `el-alert` | `ElAlert` |
| `toast` | `el-toast`, `el-toaster` | `ElToast`, `ElToaster`, `ElToastService` |
| `snackbar` | `el-snackbar` | `ElSnackbar`, `ElSnackbarService` |
| `empty-state` | `el-empty-state` | `ElEmptyState` |
| `watermark` | `el-watermark` | `ElWatermark` |
| `segmented-button` | `el-segmented-button`, `el-segmented-button-item` | `ElSegmentedButton`, `ElSegmentedButtonItem` |

### Blocks

Whole page parts, added with `add block/<name>` and copied to `<componentsDir>/block/<name>/`.

| Name | Selector | Class |
| --- | --- | --- |
| `block/not-found` | `el-not-found-block` | `ElNotFoundBlock` |
| `block/sign-in` | `el-sign-in-block` | `ElSignInBlock` |
| `block/sign-up` | `el-sign-up-block` | `ElSignUpBlock` |
| `block/reset-password` | `el-reset-password-block` | `ElResetPasswordBlock` |
| `block/two-factor` | `el-two-factor-block` | `ElTwoFactorBlock` |
| `block/sidebar-shell` | `el-sidebar-shell-block` | `ElSidebarShellBlock` |
| `block/top-nav-shell` | `el-top-nav-shell-block` | `ElTopNavShellBlock` |
| `block/dashboard` | `el-dashboard-block` | `ElDashboardBlock` |
| `block/analytics-overview` | `el-analytics-overview-block` | `ElAnalyticsOverviewBlock` |
| `block/report-chart-card` | `el-report-chart-card-block` | `ElReportChartCardBlock` |
| `block/settings` | `el-settings-block` | `ElSettingsBlock` |
| `block/billing` | `el-billing-block` | `ElBillingBlock` |
| `block/team-members` | `el-team-members-block` | `ElTeamMembersBlock` |
| `block/agent-chat` | `el-agent-chat-block` | `ElAgentChatBlock` |

## Requirements

- Angular 22+
- An existing Angular project (`@angular/core` in package.json, or `angular.json` / `project.json`)

## Documentation

Live examples and the API of every component: **https://ng-elemental.co.in/docs**

Theming, typography and the full CLI reference: [the repository README](https://github.com/AtulFalle/ng-elemental#readme)

## License

[MIT](https://github.com/AtulFalle/ng-elemental/blob/master/LICENSE)
