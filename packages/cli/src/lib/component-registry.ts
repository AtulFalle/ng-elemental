/** Filename fragments that must never ship in the CLI registry or consumer copies. */
export const REGISTRY_FORBIDDEN_FILENAME_PARTS = [
  '.stories.',
  '.story-host.',
] as const;

export interface ComponentRegistryEntry {
  /** CLI component id (folder name under registry/). */
  readonly name: string;
  /** Source directory relative to repo root. Defaults to packages/ui/src/lib/<name>. */
  readonly sourceDir?: string;
  /**
   * Explicit nx/esbuild asset globs for packages/cli/project.json.
   * Do not use `*` wildcards — they can accidentally include story files.
   */
  readonly assetGlobs: readonly string[];
  /** TypeScript file basenames that must exist in the built registry (e.g. "button"). */
  readonly requiredBasenames: readonly string[];
  /** Additional required files with extensions (e.g. "tokens.scss"). */
  readonly requiredFiles?: readonly string[];
  /** Main file without `.ts`, when it is not the last part of the name (`donut-chart` for `charts/donut`). */
  readonly mainFile?: string;
}

/**
 * Single source of truth for CLI registry components.
 * When adding a component, update this list and matching project.json assets.
 */
export const COMPONENT_REGISTRY = [
  {
    name: 'icon',
    assetGlobs: [
      'icon.{ts,html,scss}',
      'icon-data.ts',
      'icon-from-svg.ts',
      'icons.ts',
    ],
    requiredBasenames: ['icon', 'icon-data', 'icon-from-svg', 'icons'],
  },
  {
    name: 'button',
    assetGlobs: ['button.{ts,html,scss}'],
    requiredBasenames: ['button'],
  },
  {
    name: 'button-group',
    assetGlobs: ['button-group.{ts,scss}'],
    requiredBasenames: ['button-group'],
  },
  {
    name: 'toggle',
    assetGlobs: ['toggle.{ts,html,scss}', 'toggle-group.ts', 'toggle.token.ts'],
    requiredBasenames: ['toggle', 'toggle-group', 'toggle.token'],
  },
  {
    name: 'label',
    assetGlobs: ['label.{ts,html,scss}'],
    requiredBasenames: ['label'],
  },
  {
    name: 'form-error',
    assetGlobs: ['form-error.{ts,html,scss}'],
    requiredBasenames: ['form-error'],
  },
  {
    name: 'field',
    assetGlobs: ['field.{ts,html,scss}', 'fieldset.{ts,html,scss}', 'field.token.ts'],
    requiredBasenames: ['field', 'fieldset', 'field.token'],
  },
  {
    name: 'input',
    assetGlobs: ['input.{ts,html,scss}'],
    requiredBasenames: ['input'],
  },
  {
    name: 'inline-edit',
    assetGlobs: ['inline-edit.{ts,html,scss}'],
    requiredBasenames: ['inline-edit'],
  },
  {
    name: 'input-group',
    assetGlobs: ['input-group.{ts,html,scss}'],
    requiredBasenames: ['input-group'],
  },
  {
    name: 'number-input',
    assetGlobs: ['number-input.{ts,html,scss}'],
    requiredBasenames: ['number-input'],
  },
  {
    name: 'otp-input',
    assetGlobs: ['otp-input.{ts,html,scss}'],
    requiredBasenames: ['otp-input'],
  },
  {
    name: 'password-input',
    assetGlobs: ['password-input.{ts,html,scss}'],
    requiredBasenames: ['password-input'],
  },
  {
    name: 'textarea',
    assetGlobs: ['textarea.{ts,html,scss}'],
    requiredBasenames: ['textarea'],
  },
  {
    name: 'mentions',
    assetGlobs: ['mentions.{ts,html,scss}', 'mentions-utils.ts'],
    requiredBasenames: ['mentions', 'mentions-utils'],
  },
  {
    name: 'tag-input',
    assetGlobs: ['tag-input.{ts,html,scss}'],
    requiredBasenames: ['tag-input'],
  },
  {
    name: 'checkbox',
    assetGlobs: ['checkbox.{ts,html,scss}'],
    requiredBasenames: ['checkbox'],
  },
  {
    name: 'slide-toggle',
    assetGlobs: ['slide-toggle.{ts,html,scss}'],
    requiredBasenames: ['slide-toggle'],
  },
  {
    name: 'questionnaire',
    assetGlobs: ['questionnaire.{ts,html,scss}'],
    requiredBasenames: ['questionnaire'],
  },
  {
    name: 'rating',
    assetGlobs: ['rating.{ts,html,scss}'],
    requiredBasenames: ['rating'],
  },
  {
    name: 'radio',
    assetGlobs: [
      'radio.{ts,html,scss}',
      'radio-group.{ts,html,scss}',
      'radio.token.ts',
    ],
    requiredBasenames: ['radio', 'radio-group', 'radio.token'],
  },
  {
    name: 'select',
    assetGlobs: [
      'select.{ts,html,scss}',
      'select-item.{ts,html,scss}',
      'select-group.{ts,html,scss}',
      'select-value.ts',
      'select.token.ts',
    ],
    requiredBasenames: [
      'select',
      'select-item',
      'select-group',
      'select-value',
      'select.token',
    ],
  },
  {
    name: 'native-select',
    assetGlobs: ['native-select.{ts,html,scss}'],
    requiredBasenames: ['native-select'],
  },
  {
    name: 'autocomplete',
    assetGlobs: [
      'autocomplete.{ts,html,scss}',
      'autocomplete-item.{ts,html,scss}',
      'autocomplete-empty.ts',
      'autocomplete-loading.ts',
      'autocomplete.token.ts',
    ],
    requiredBasenames: [
      'autocomplete',
      'autocomplete-item',
      'autocomplete-empty',
      'autocomplete-loading',
      'autocomplete.token',
    ],
  },
  {
    name: 'chip',
    assetGlobs: ['chip.{ts,html,scss}'],
    requiredBasenames: ['chip'],
  },
  {
    name: 'filter-bar',
    assetGlobs: ['filter-bar.{ts,html,scss}'],
    requiredBasenames: ['filter-bar'],
  },
  {
    name: 'badge',
    assetGlobs: ['badge.{ts,html,scss}'],
    requiredBasenames: ['badge'],
  },
  {
    name: 'progress',
    assetGlobs: [
      'progress.{ts,html,scss}',
      'progress-circle.{ts,html,scss}',
      'progress-utils.ts',
    ],
    requiredBasenames: ['progress', 'progress-circle', 'progress-utils'],
  },
  {
    name: 'slider',
    assetGlobs: ['slider.{ts,html,scss}', 'slider-utils.ts'],
    requiredBasenames: ['slider', 'slider-utils'],
  },
  {
    name: 'carousel',
    assetGlobs: [
      'carousel.{ts,html,scss}',
      'carousel-slide.{ts,html,scss}',
      'carousel.token.ts',
      'carousel-utils.ts',
    ],
    requiredBasenames: [
      'carousel',
      'carousel-slide',
      'carousel.token',
      'carousel-utils',
    ],
  },
  {
    name: 'avatar',
    assetGlobs: ['avatar.{ts,html,scss}'],
    requiredBasenames: ['avatar'],
  },
  {
    name: 'initials',
    assetGlobs: ['initials.ts'],
    requiredBasenames: ['initials'],
  },
  {
    name: 'user-profile',
    assetGlobs: ['user-profile.{ts,html,scss}'],
    requiredBasenames: ['user-profile'],
  },
  {
    name: 'key-value',
    assetGlobs: ['key-value.{ts,scss}', 'key-value-item.{ts,html,scss}'],
    requiredBasenames: ['key-value', 'key-value-item'],
  },
  {
    name: 'code-block',
    assetGlobs: ['code-block.{ts,html,scss}'],
    requiredBasenames: ['code-block'],
  },
  {
    name: 'diff',
    assetGlobs: ['diff.{ts,html,scss}', 'diff-utils.ts'],
    requiredBasenames: ['diff', 'diff-utils'],
  },
  {
    name: 'citation',
    assetGlobs: ['citation.{ts,html,scss}'],
    requiredBasenames: ['citation'],
  },
  {
    name: 'sources',
    assetGlobs: ['sources.{ts,html,scss}'],
    requiredBasenames: ['sources'],
  },
  {
    name: 'markdown',
    assetGlobs: ['markdown.{ts,html,scss}', 'markdown-parse.ts'],
    requiredBasenames: ['markdown', 'markdown-parse'],
  },
  {
    name: 'json-viewer',
    assetGlobs: ['json-viewer.{ts,html,scss}', 'json-viewer-utils.ts'],
    requiredBasenames: ['json-viewer', 'json-viewer-utils'],
  },
  {
    name: 'rich-text',
    assetGlobs: [
      'rich-text.{ts,html,scss}',
      'rich-text-model.ts',
      'rich-text-edit.ts',
      'rich-text-output.ts',
      'rich-text-input.ts',
      'rich-text-html.ts',
      'rich-text-dom.ts',
      'rich-text-tools.ts',
      'rich-text-history.ts',
      'rich-text-view.ts',
      'rich-text-link.ts',
      'rich-text-state.ts',
      'rich-text-commands.ts',
    ],
    requiredBasenames: [
      'rich-text',
      'rich-text-model',
      'rich-text-edit',
      'rich-text-output',
      'rich-text-input',
      'rich-text-html',
      'rich-text-dom',
      'rich-text-tools',
      'rich-text-history',
      'rich-text-view',
      'rich-text-link',
      'rich-text-state',
      'rich-text-commands',
    ],
  },
  {
    name: 'reasoning',
    assetGlobs: ['reasoning.{ts,html,scss}'],
    requiredBasenames: ['reasoning'],
  },
  {
    name: 'card',
    assetGlobs: ['card.{ts,html,scss}'],
    requiredBasenames: ['card'],
  },
  {
    name: 'stat',
    assetGlobs: ['stat.{ts,html,scss}'],
    requiredBasenames: ['stat'],
  },
  // Charts: one entry per chart and a shared core, copied to <componentsDir>/charts/<name>.
  {
    name: 'charts/core',
    assetGlobs: [
      'core.ts',
      'scale.ts',
      'chart-legend.{ts,html,scss}',
      'chart-tooltip.{ts,html,scss}',
      'chart-table.{ts,html,scss}',
      'chart-export.ts',
      'chart-toolbar.{ts,html,scss}',
      'chart-sync.ts',
      'chart-highlight.ts',
    ],
    requiredBasenames: [
      'core',
      'scale',
      'chart-legend',
      'chart-tooltip',
      'chart-table',
      'chart-export',
      'chart-toolbar',
      'chart-sync',
      'chart-highlight',
    ],
  },
  {
    name: 'charts/chart',
    assetGlobs: [
      'chart.{ts,html,scss}',
      'chart-types.ts',
      'chart-layout.ts',
      'chart-tween.ts',
      'chart-axes.ts',
      'chart-keys.ts',
      'chart-label-buttons.ts',
      'chart-marks.ts',
      'chart-notes.ts',
      'chart-points.ts',
      'chart-reference-handles.ts',
      'chart-reference-labels.ts',
      'chart-references.ts',
      'chart-rows.ts',
      'chart-selection.ts',
      'chart-series.ts',
      'chart-series-legend.ts',
      'chart-sync-link.ts',
      'chart-tooltip-place.ts',
      'chart-update.ts',
      'chart-value-labels.ts',
      'chart-values.ts',
      'chart-zoom.ts',
      'chart-motion.scss',
      'chart-legend-layout.scss',
      'chart-selection.scss',
      'chart-handles.scss',
      'chart-brush.{ts,html,scss}',
      'chart-drill.{ts,html,scss}',
    ],
    requiredBasenames: [
      'chart',
      'chart-types',
      'chart-layout',
      'chart-tween',
      'chart-axes',
      'chart-keys',
      'chart-label-buttons',
      'chart-marks',
      'chart-notes',
      'chart-points',
      'chart-reference-handles',
      'chart-reference-labels',
      'chart-references',
      'chart-rows',
      'chart-selection',
      'chart-series',
      'chart-series-legend',
      'chart-sync-link',
      'chart-tooltip-place',
      'chart-update',
      'chart-value-labels',
      'chart-values',
      'chart-zoom',
      'chart-brush',
      'chart-drill',
    ],
    mainFile: 'chart',
  },
  {
    name: 'charts/sparkline',
    assetGlobs: ['sparkline.{ts,html,scss}'],
    requiredBasenames: ['sparkline'],
  },
  {
    name: 'charts/donut',
    assetGlobs: ['donut-chart.{ts,html,scss}'],
    requiredBasenames: ['donut-chart'],
    mainFile: 'donut-chart',
  },
  {
    name: 'charts/gauge',
    assetGlobs: ['gauge.{ts,html,scss}'],
    requiredBasenames: ['gauge'],
  },
  {
    name: 'charts/radial-bar',
    assetGlobs: ['radial-bar-chart.{ts,html,scss}'],
    requiredBasenames: ['radial-bar-chart'],
    mainFile: 'radial-bar-chart',
  },
  {
    name: 'charts/scatter',
    assetGlobs: ['scatter-chart.{ts,html,scss}'],
    requiredBasenames: ['scatter-chart'],
    mainFile: 'scatter-chart',
  },
  {
    name: 'charts/radar',
    assetGlobs: ['radar-chart.{ts,html,scss}'],
    requiredBasenames: ['radar-chart'],
    mainFile: 'radar-chart',
  },
  {
    name: 'charts/heatmap',
    assetGlobs: ['heatmap.{ts,html,scss}'],
    requiredBasenames: ['heatmap'],
  },
  {
    name: 'container',
    assetGlobs: ['container.{ts,html,scss}'],
    requiredBasenames: ['container'],
  },
  {
    name: 'stack',
    assetGlobs: ['stack.{ts,html,scss}'],
    requiredBasenames: ['stack'],
  },
  {
    name: 'grid',
    assetGlobs: ['grid.{ts,html,scss}'],
    requiredBasenames: ['grid'],
  },
  {
    name: 'masonry',
    assetGlobs: ['masonry.{ts,html,scss}'],
    requiredBasenames: ['masonry'],
  },
  {
    name: 'aspect-ratio',
    assetGlobs: ['aspect-ratio.{ts,html,scss}'],
    requiredBasenames: ['aspect-ratio'],
  },
  {
    name: 'image',
    assetGlobs: ['image.{ts,html,scss}'],
    requiredBasenames: ['image'],
  },
  {
    name: 'qr-code',
    assetGlobs: ['qr-code.{ts,html,scss}', 'qr-encode.ts'],
    requiredBasenames: ['qr-code', 'qr-encode'],
  },
  {
    name: 'gallery',
    assetGlobs: ['gallery.{ts,html,scss}'],
    requiredBasenames: ['gallery'],
  },
  {
    name: 'image-compare',
    assetGlobs: ['image-compare.{ts,html,scss}'],
    requiredBasenames: ['image-compare'],
  },
  {
    name: 'scroll-area',
    assetGlobs: ['scroll-area.{ts,html,scss}'],
    requiredBasenames: ['scroll-area'],
  },
  {
    name: 'separator',
    assetGlobs: ['separator.{ts,scss}'],
    requiredBasenames: ['separator'],
  },
  {
    name: 'resizable',
    assetGlobs: [
      'resizable.{ts,html,scss}',
      'resizable-panel.{ts,html,scss}',
      'resizable-handle.{ts,html,scss}',
      'resizable.token.ts',
      'resizable-utils.ts',
    ],
    requiredBasenames: [
      'resizable',
      'resizable-panel',
      'resizable-handle',
      'resizable.token',
      'resizable-utils',
    ],
  },
  {
    name: 'list',
    assetGlobs: [
      'list.{ts,html,scss}',
      'list-item.{ts,html,scss}',
      'list-item-def.ts',
      'list-virtual.ts',
    ],
    requiredBasenames: ['list', 'list-item', 'list-item-def', 'list-virtual'],
  },
  {
    name: 'item',
    assetGlobs: ['item.{ts,html,scss}', 'item-group.{ts,scss}', 'item.token.ts'],
    requiredBasenames: ['item', 'item-group', 'item.token'],
  },
  {
    name: 'tree',
    assetGlobs: [
      'tree.{ts,html,scss}',
      'tree-item.{ts,html,scss}',
      'tree-node-def.ts',
      'tree.token.ts',
      'tree-utils.ts',
      'tree-virtual.ts',
    ],
    requiredBasenames: [
      'tree',
      'tree-item',
      'tree-node-def',
      'tree.token',
      'tree-utils',
      'tree-virtual',
    ],
  },
  {
    name: 'tree-select',
    assetGlobs: ['tree-select.{ts,html,scss}', 'tree-select-utils.ts'],
    requiredBasenames: ['tree-select', 'tree-select-utils'],
  },
  {
    name: 'cascader',
    assetGlobs: [
      'cascader.{ts,html,scss}',
      'cascader-utils.ts',
      'cascader-columns.ts',
      'cascader-selection.ts',
      'cascader-roving.ts',
      'cascader-panel.{ts,scss}',
    ],
    requiredBasenames: [
      'cascader',
      'cascader-utils',
      'cascader-columns',
      'cascader-selection',
      'cascader-roving',
      'cascader-panel',
    ],
  },
  {
    name: 'sortable-list',
    assetGlobs: [
      'sortable-list.{ts,html,scss}',
      'sortable-item-def.ts',
      'sortable-list-utils.ts',
      'sortable-group.ts',
    ],
    requiredBasenames: [
      'sortable-list',
      'sortable-item-def',
      'sortable-list-utils',
      'sortable-group',
    ],
  },
  {
    name: 'transfer',
    assetGlobs: ['transfer.{ts,html,scss}'],
    requiredBasenames: ['transfer'],
  },
  {
    name: 'kanban',
    assetGlobs: [
      'kanban.{ts,html,scss}',
      'kanban-card-def.ts',
      'kanban-column-header.{ts,html,scss}',
      'kanban-lane-header.{ts,html,scss}',
    ],
    requiredBasenames: [
      'kanban',
      'kanban-card-def',
      'kanban-column-header',
      'kanban-lane-header',
    ],
  },
  {
    name: 'timeline',
    assetGlobs: ['timeline.{ts,scss}', 'timeline-item.{ts,html,scss}'],
    requiredBasenames: ['timeline', 'timeline-item'],
  },
  {
    name: 'trace',
    assetGlobs: [
      'trace.{ts,html,scss}',
      'trace-step.{ts,html,scss}',
      'trace.token.ts',
    ],
    requiredBasenames: ['trace', 'trace-step', 'trace.token'],
  },
  {
    name: 'tool-call',
    assetGlobs: ['tool-call.{ts,html,scss}'],
    requiredBasenames: ['tool-call'],
  },
  {
    name: 'infinite-scroll',
    assetGlobs: ['infinite-scroll.ts'],
    requiredBasenames: ['infinite-scroll'],
  },
  {
    name: 'attachment',
    assetGlobs: [
      'attachment.{ts,html,scss}',
      'attachment-media.{ts,html,scss}',
      'attachment-content.{ts,html,scss}',
      'attachment-title.{ts,html,scss}',
      'attachment-description.{ts,html,scss}',
      'attachment-actions.{ts,html,scss}',
      'attachment-action.{ts,html,scss}',
      'attachment-group.{ts,html,scss}',
      'attachment.token.ts',
    ],
    requiredBasenames: [
      'attachment',
      'attachment-media',
      'attachment-content',
      'attachment-title',
      'attachment-description',
      'attachment-actions',
      'attachment-action',
      'attachment-group',
      'attachment.token',
    ],
  },
  {
    name: 'file-upload',
    assetGlobs: [
      'file-upload.{ts,html,scss}',
      'file-upload-utils.ts',
    ],
    requiredBasenames: ['file-upload', 'file-upload-utils'],
  },
  {
    name: 'chat',
    assetGlobs: [
      'chat-list.{ts,html,scss}',
      'chat-message.{ts,html,scss}',
      'chat-input.{ts,html,scss}',
      'chat-model-picker.{ts,scss}',
      'chat-marker.{ts,html,scss}',
      'chat.token.ts',
    ],
    requiredBasenames: ['chat-list', 'chat-message', 'chat-input', 'chat-model-picker', 'chat-marker', 'chat.token'],
  },
  {
    name: 'table',
    assetGlobs: [
      'table.{ts,html,scss}',
      'table-column.ts',
      'table-header.ts',
      'table-cell-def.ts',
      'table-expand.ts',
      'table-virtual.ts',
      'table.token.ts',
      'table-select.scss',
      'table-filter.ts',
      'table-query.ts',
      'table-pinned.scss',
      'table-layout.ts',
      'table-layout.scss',
      'table-group.ts',
      'table-grouping.ts',
      'table-group.scss',
      'table-csv.ts',
      'table-csv-button.ts',
      'table-edit.ts',
      'table-edit-value.ts',
      'table-cell-editor.ts',
      'table-edit.scss',
      'table-tree.ts',
      'table-tree-data.ts',
      'table-tree.scss',
    ],
    requiredBasenames: [
      'table',
      'table-column',
      'table-header',
      'table-cell-def',
      'table-expand',
      'table-virtual',
      'table.token',
      'table-filter',
      'table-query',
      'table-layout',
      'table-group',
      'table-grouping',
      'table-csv',
      'table-csv-button',
      'table-edit',
      'table-edit-value',
      'table-cell-editor',
      'table-tree',
      'table-tree-data',
    ],
    requiredFiles: ['table-select.scss', 'table-pinned.scss', 'table-layout.scss', 'table-group.scss', 'table-edit.scss', 'table-tree.scss'],
  },
  {
    name: 'column-selector',
    assetGlobs: ['column-selector.{ts,html,scss}'],
    requiredBasenames: ['column-selector'],
  },
  {
    name: 'pagination',
    assetGlobs: ['pagination.{ts,html,scss}', 'pagination-utils.ts'],
    requiredBasenames: ['pagination', 'pagination-utils'],
  },
  {
    name: 'skeleton',
    assetGlobs: [
      'skeleton.{ts,html,scss}',
      'skeleton-cover.{ts,scss}',
      'skeleton-target.ts',
      'skeleton-group.{ts,scss}',
    ],
    requiredBasenames: [
      'skeleton',
      'skeleton-cover',
      'skeleton-target',
      'skeleton-group',
    ],
  },
  {
    name: 'breadcrumb',
    assetGlobs: [
      'breadcrumb.{ts,html,scss}',
      'breadcrumb-item.{ts,html,scss}',
    ],
    requiredBasenames: ['breadcrumb', 'breadcrumb-item'],
  },
  {
    name: 'anchor',
    assetGlobs: ['anchor.{ts,html,scss}'],
    requiredBasenames: ['anchor'],
  },
  {
    name: 'tooltip',
    assetGlobs: ['tooltip.ts', 'tooltip-bubble.{ts,html,scss}'],
    requiredBasenames: ['tooltip', 'tooltip-bubble'],
  },
  {
    name: 'tour',
    assetGlobs: ['tour.{ts,html,scss}'],
    requiredBasenames: ['tour'],
  },
  {
    name: 'kbd',
    assetGlobs: ['kbd.{ts,html,scss}'],
    requiredBasenames: ['kbd'],
  },
  {
    name: 'menu',
    assetGlobs: [
      'menu.{ts,html,scss}',
      'menu-trigger.ts',
      'menu-panel.{ts,html,scss}',
      'menu-item.{ts,html,scss}',
      'menu-separator.ts',
      'menu-label.ts',
      'menu-position.ts',
      'menu.token.ts',
    ],
    requiredBasenames: [
      'menu',
      'menu-trigger',
      'menu-panel',
      'menu-item',
      'menu-separator',
      'menu-label',
      'menu-position',
      'menu.token',
    ],
  },
  {
    name: 'menubar',
    sourceDir: 'packages/ui/src/lib/menubar',
    assetGlobs: ['menubar.{ts,html,scss}'],
    requiredBasenames: ['menubar'],
  },
  {
    name: 'fab',
    assetGlobs: ['fab.{ts,html,scss}', 'fab-action.scss', 'back-to-top.{ts,scss}'],
    requiredBasenames: ['fab', 'back-to-top'],
  },
  {
    name: 'navigation-menu',
    assetGlobs: [
      'navigation-menu.{ts,html,scss}',
      'navigation-menu-item.{ts,html,scss}',
      'navigation-menu-group.{ts,html,scss}',
      'navigation-menu-link.ts',
      'navigation-menu.token.ts',
    ],
    requiredBasenames: [
      'navigation-menu',
      'navigation-menu-item',
      'navigation-menu-group',
      'navigation-menu-link',
      'navigation-menu.token',
    ],
  },
  {
    name: 'command',
    assetGlobs: [
      'command.{ts,html,scss}',
      'command-item.{ts,html,scss}',
      'command-group.{ts,html,scss}',
      'command-empty.ts',
      'command-shortcut.ts',
      'command.token.ts',
    ],
    requiredBasenames: [
      'command',
      'command-item',
      'command-group',
      'command-empty',
      'command-shortcut',
      'command.token',
    ],
  },
  {
    name: 'popover',
    assetGlobs: [
      'popover.{ts,html,scss}',
      'popover-trigger.ts',
      'popover-panel.{ts,html,scss}',
      'popover-close.ts',
      'popover-position.ts',
      'popover.token.ts',
    ],
    requiredBasenames: [
      'popover',
      'popover-trigger',
      'popover-panel',
      'popover-close',
      'popover-position',
      'popover.token',
    ],
  },
  {
    name: 'hover-card',
    assetGlobs: ['hover-card.ts', 'hover-card-panel.{ts,scss}'],
    requiredBasenames: ['hover-card', 'hover-card-panel'],
  },
  {
    name: 'dialog',
    assetGlobs: [
      'dialog.{ts,html,scss}',
      'dialog-close.ts',
      'dialog.token.ts',
      'dialog-ref.ts',
      'dialog.service.ts',
      'dialog-outlet.ts',
    ],
    requiredBasenames: [
      'dialog',
      'dialog-close',
      'dialog.token',
      'dialog-ref',
      'dialog.service',
      'dialog-outlet',
    ],
  },
  {
    name: 'confirm',
    assetGlobs: ['confirm.{ts,html,scss}'],
    requiredBasenames: ['confirm'],
  },
  {
    name: 'alert',
    assetGlobs: ['alert.{ts,html,scss}'],
    requiredBasenames: ['alert'],
  },
  {
    name: 'toast',
    assetGlobs: [
      'toast.{ts,html,scss}',
      'toaster.{ts,html,scss}',
      'toast.service.ts',
    ],
    requiredBasenames: ['toast', 'toaster', 'toast.service'],
  },
  {
    name: 'empty-state',
    assetGlobs: ['empty-state.{ts,html,scss}'],
    requiredBasenames: ['empty-state'],
  },
  {
    name: 'watermark',
    assetGlobs: ['watermark.{ts,scss}'],
    requiredBasenames: ['watermark'],
  },
  {
    name: 'meter-group',
    assetGlobs: ['meter-group.{ts,html,scss}'],
    requiredBasenames: ['meter-group'],
  },
  {
    name: 'snackbar',
    assetGlobs: [
      'snackbar.{ts,html,scss}',
      'snackbar.service.ts',
      'snackbar-ref.ts',
    ],
    requiredBasenames: ['snackbar', 'snackbar.service', 'snackbar-ref'],
  },
  {
    name: 'sheet',
    assetGlobs: [
      'sheet.{ts,html,scss}',
      'sheet-close.ts',
      'sheet.token.ts',
      'sheet-ref.ts',
      'sheet.service.ts',
      'sheet-outlet.ts',
    ],
    requiredBasenames: [
      'sheet',
      'sheet-close',
      'sheet.token',
      'sheet-ref',
      'sheet.service',
      'sheet-outlet',
    ],
  },
  {
    name: 'drawer',
    assetGlobs: [
      'drawer.{ts,html,scss}',
      'drawer-close.ts',
      'drawer.token.ts',
      'drawer-ref.ts',
      'drawer.service.ts',
      'drawer-outlet.ts',
    ],
    requiredBasenames: [
      'drawer',
      'drawer-close',
      'drawer.token',
      'drawer-ref',
      'drawer.service',
      'drawer-outlet',
    ],
  },

  {
    name: 'tabs',
    assetGlobs: [
      'tabs.{ts,html,scss}',
      'tab.{ts,html,scss}',
      'tab-content.ts',
      'tab-label.ts',
    ],
    requiredBasenames: ['tabs', 'tab', 'tab-content', 'tab-label'],
  },
  {
    name: 'stepper',
    assetGlobs: [
      'stepper.{ts,html,scss}',
      'step.{ts,html,scss}',
      'step-content.ts',
      'step-label.ts',
    ],
    requiredBasenames: ['stepper', 'step', 'step-content', 'step-label'],
  },
  {
    name: 'accordion',
    assetGlobs: [
      'accordion.{ts,html,scss}',
      'accordion-item.{ts,html,scss}',
      'accordion-title.ts',
      'accordion-subtitle.ts',
      'accordion-content.ts',
      'accordion.token.ts',
    ],
    requiredBasenames: [
      'accordion',
      'accordion-item',
      'accordion-title',
      'accordion-subtitle',
      'accordion-content',
      'accordion.token',
    ],
  },
  {
    name: 'collapsible',
    assetGlobs: ['collapsible.{ts,scss}'],
    requiredBasenames: ['collapsible'],
  },
  {
    name: 'navigation',
    assetGlobs: [
      'navigation.{ts,html,scss}',
      'navigation-item.{ts,html,scss}',
      'navigation-item-body.{ts,html,scss}',
      'navigation-heading.{ts,html,scss}',
      'navigation.token.ts',
    ],
    requiredBasenames: [
      'navigation',
      'navigation-item',
      'navigation-item-body',
      'navigation-heading',
      'navigation.token',
    ],
  },
  {
    name: 'sidebar',
    assetGlobs: [
      'sidebar.{ts,html,scss}',
      'sidebar-layout.{ts,html,scss}',
      'sidebar-group.{ts,html,scss}',
      'sidebar-section.{ts,html,scss}',
      'sidebar-item.{ts,html,scss}',
      'sidebar-trigger.{ts,html,scss}',
      'sidebar.token.ts',
    ],
    requiredBasenames: [
      'sidebar',
      'sidebar-layout',
      'sidebar-group',
      'sidebar-section',
      'sidebar-item',
      'sidebar-trigger',
      'sidebar.token',
    ],
  },
  {
    name: 'segmented-button',
    assetGlobs: [
      'segmented-button.{ts,html,scss}',
      'segmented-button-item.{ts,html,scss}',
      'segmented-button.token.ts',
    ],
    requiredBasenames: [
      'segmented-button',
      'segmented-button-item',
      'segmented-button.token',
    ],
  },
  {
    name: 'calendar',
    assetGlobs: ['date.ts', 'calendar.{ts,html,scss}'],
    requiredBasenames: ['date', 'calendar'],
  },
  {
    name: 'datepicker',
    assetGlobs: [
      'clock.{ts,html,scss}',
      'date-fields.{ts,html,scss}',
      'date-picker.{ts,html,scss}',
      'date-range-picker.{ts,html,scss}',
    ],
    requiredBasenames: [
      'clock',
      'date-fields',
      'date-picker',
      'date-range-picker',
    ],
  },
  {
    name: 'color-picker',
    assetGlobs: ['color.ts', 'color-area.{ts,html,scss}', 'color-picker.{ts,html,scss}'],
    requiredBasenames: ['color', 'color-area', 'color-picker'],
  },
  {
    name: 'time-picker',
    assetGlobs: [
      'time.ts',
      'time-list.{ts,html,scss}',
      'time-picker.{ts,html,scss}',
      'date-time-picker.{ts,html,scss}',
    ],
    requiredBasenames: ['time', 'time-list', 'time-picker', 'date-time-picker'],
  },
  {
    name: 'spotlight',
    assetGlobs: ['spotlight.ts', 'spotlight-layer.{ts,scss}'],
    requiredBasenames: ['spotlight', 'spotlight-layer'],
  },
  {
    name: 'tilt',
    assetGlobs: ['tilt.ts', 'tilt-glare.{ts,scss}'],
    requiredBasenames: ['tilt', 'tilt-glare'],
  },
  {
    name: 'overlay',
    assetGlobs: ['overlay.ts', 'edge-panel.ts', 'scroll-lock.ts'],
    requiredBasenames: ['overlay', 'edge-panel', 'scroll-lock'],
  },
  {
    name: 'motion',
    assetGlobs: [
      'motion.ts',
      'reduced-motion.ts',
      'in-viewport.ts',
      'raf-loop.ts',
      'leave.ts',
      'split-text.ts',
      'selection-indicator.ts',
    ],
    requiredBasenames: [
      'motion',
      'reduced-motion',
      'in-viewport',
      'raf-loop',
      'leave',
      'split-text',
      'selection-indicator',
    ],
  },
  {
    name: 'split-text',
    assetGlobs: ['split-text.{ts,html,scss}'],
    requiredBasenames: ['split-text'],
  },
  {
    name: 'marquee',
    assetGlobs: ['marquee.{ts,html,scss}'],
    requiredBasenames: ['marquee'],
  },
  {
    name: 'decrypt-text',
    assetGlobs: ['decrypt-text.{ts,html,scss}'],
    requiredBasenames: ['decrypt-text'],
  },
  {
    name: 'background',
    assetGlobs: ['background.{ts,html,scss}', 'background-particles.ts'],
    requiredBasenames: ['background', 'background-particles'],
  },
  {
    name: 'shiny-text',
    assetGlobs: ['shiny-text.{ts,scss}'],
    requiredBasenames: ['shiny-text'],
  },
  {
    name: 'reveal',
    assetGlobs: ['reveal.ts'],
    requiredBasenames: ['reveal'],
  },
  {
    name: 'magnet',
    assetGlobs: ['magnet.ts'],
    requiredBasenames: ['magnet'],
  },
  {
    name: 'click-spark',
    assetGlobs: ['click-spark.ts'],
    requiredBasenames: ['click-spark'],
  },
  {
    name: 'count-up',
    assetGlobs: ['count-up.{ts,html,scss}'],
    requiredBasenames: ['count-up'],
  },
  {
    name: 'animated-list',
    assetGlobs: ['animated-list.{ts,html,scss}'],
    requiredBasenames: ['animated-list'],
  },
  {
    name: 'rotating-text',
    assetGlobs: ['rotating-text.{ts,html,scss}'],
    requiredBasenames: ['rotating-text'],
  },
  {
    name: 'dock',
    assetGlobs: ['dock.{ts,html,scss}', 'dock-item.{ts,html,scss}'],
    requiredBasenames: ['dock', 'dock-item'],
  },
  {
    name: 'text-type',
    assetGlobs: ['text-type.{ts,html,scss}'],
    requiredBasenames: ['text-type'],
  },
  {
    name: 'card-stack',
    assetGlobs: ['card-stack.{ts,html,scss}'],
    requiredBasenames: ['card-stack'],
  },
  {
    name: 'border-beam',
    assetGlobs: ['border-beam.{ts,scss}'],
    requiredBasenames: ['border-beam'],
  },
  {
    name: 'loader',
    assetGlobs: [
      'loader.{ts,html,scss}',
      'loader-objects.scss',
      'loader-halftone.ts',
      'loader-state.scss',
    ],
    requiredBasenames: ['loader', 'loader-halftone'],
    requiredFiles: ['loader-objects.scss', 'loader-state.scss'],
  },
  // Blocks: whole page parts, copied to <componentsDir>/block/<name>.
  {
    name: 'block/not-found',
    assetGlobs: ['not-found.{ts,html,scss}'],
    requiredBasenames: ['not-found'],
  },
  {
    name: 'block/sign-in',
    assetGlobs: ['sign-in.{ts,html,scss}'],
    requiredBasenames: ['sign-in'],
  },
  {
    name: 'block/sign-up',
    assetGlobs: ['sign-up.{ts,html,scss}'],
    requiredBasenames: ['sign-up'],
  },
  {
    name: 'block/reset-password',
    assetGlobs: ['reset-password.{ts,html,scss}'],
    requiredBasenames: ['reset-password'],
  },
  {
    name: 'block/two-factor',
    assetGlobs: ['two-factor.{ts,html,scss}'],
    requiredBasenames: ['two-factor'],
  },
  {
    name: 'block/dashboard',
    assetGlobs: ['dashboard.{ts,html,scss}'],
    requiredBasenames: ['dashboard'],
  },
  {
    name: 'block/analytics-overview',
    assetGlobs: ['analytics-overview.{ts,html,scss}'],
    requiredBasenames: ['analytics-overview'],
  },
  {
    name: 'block/report-chart-card',
    assetGlobs: ['report-chart-card.{ts,html,scss}'],
    requiredBasenames: ['report-chart-card'],
  },
  {
    name: 'block/sidebar-shell',
    assetGlobs: ['sidebar-shell.{ts,html,scss}'],
    requiredBasenames: ['sidebar-shell'],
  },
  {
    name: 'block/top-nav-shell',
    assetGlobs: ['top-nav-shell.{ts,html,scss}'],
    requiredBasenames: ['top-nav-shell'],
  },
  {
    name: 'block/billing',
    assetGlobs: ['billing.{ts,html,scss}'],
    requiredBasenames: ['billing'],
  },
  {
    name: 'block/settings',
    assetGlobs: ['settings.{ts,html,scss}'],
    requiredBasenames: ['settings'],
  },
  {
    name: 'block/team-members',
    assetGlobs: ['team-members.{ts,html,scss}'],
    requiredBasenames: ['team-members'],
  },
  {
    name: 'block/agent-chat',
    assetGlobs: ['agent-chat.{ts,html,scss}'],
    requiredBasenames: ['agent-chat'],
  },
  {
    name: 'theme',
    sourceDir: 'packages/ui/src/lib/theme',
    assetGlobs: ['theme.ts', 'theme.token.ts', 'tokens.scss', 'typography.scss'],
    requiredBasenames: ['theme', 'theme.token'],
    requiredFiles: ['tokens.scss', 'typography.scss'],
  },
  {
    name: 'font-inter',
    assetGlobs: ['inter.scss', 'inter-latin-wght-normal.woff2', 'OFL.txt'],
    requiredBasenames: [],
    requiredFiles: ['inter.scss', 'inter-latin-wght-normal.woff2', 'OFL.txt'],
  },
] as const satisfies readonly ComponentRegistryEntry[];

export type AvailableComponent = (typeof COMPONENT_REGISTRY)[number]['name'];

export const AVAILABLE_COMPONENTS: AvailableComponent[] = COMPONENT_REGISTRY.map(
  (entry) => entry.name,
);

/** Registry asset globs must be explicit — never use `*`. */
export const REGISTRY_GLOB_MUST_NOT_CONTAIN = '*';

export function getComponentSourceDir(entry: ComponentRegistryEntry): string {
  return entry.sourceDir ?? `packages/ui/src/lib/${entry.name}`;
}

/** Registry names of blocks start with this, such as `block/not-found`. */
export const BLOCK_PREFIX = 'block/';

/** Registry names of charts start with this, such as `charts/sparkline`. */
export const CHARTS_PREFIX = 'charts/';

/** Folders that hold one component per subfolder: `block/<name>` and `charts/<name>`. */
export const MODULE_PREFIXES = [BLOCK_PREFIX, CHARTS_PREFIX] as const;

/**
 * Old registry names that still work with `add`, and what they install now.
 * `chart` was one entry with every chart until the charts module split it.
 */
export const COMPONENT_ALIASES: Readonly<Record<string, AvailableComponent>> = {
  chart: 'charts/chart',
};

/** File name a component's main file has: `not-found` for `block/not-found`, `donut-chart` for `charts/donut`. */
export function componentBasename(name: string): string {
  const entry = (COMPONENT_REGISTRY as readonly ComponentRegistryEntry[]).find(
    (item) => item.name === name,
  );
  return entry?.mainFile ?? name.slice(name.lastIndexOf('/') + 1);
}

export function isRegistryFilenameAllowed(filename: string): boolean {
  return !REGISTRY_FORBIDDEN_FILENAME_PARTS.some((part) => filename.includes(part));
}
