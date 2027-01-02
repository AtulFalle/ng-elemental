import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./landing/landing').then((m) => m.LandingPage),
  },
  {
    path: 'docs',
    loadComponent: () => import('./docs/layout/doc-layout').then((m) => m.DocLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./docs/pages/home').then((m) => m.HomePage),
      },
      {
        path: 'installation',
        loadComponent: () =>
          import('./docs/pages/installation').then((m) => m.InstallationPage),
      },
      {
        path: 'mcp',
        loadComponent: () => import('./docs/pages/mcp-doc').then((m) => m.McpDocPage),
      },
      {
        path: 'theming',
        loadComponent: () => import('./docs/pages/theme-doc').then((m) => m.ThemeDocPage),
      },
      {
        path: 'icons',
        loadComponent: () =>
          import('./docs/pages/icons-browser').then((m) => m.IconsBrowserPage),
      },
      {
        path: 'typography',
        loadComponent: () =>
          import('./docs/pages/typography-doc').then((m) => m.TypographyDocPage),
      },
      {
        path: 'fonts',
        loadComponent: () => import('./docs/pages/fonts-doc').then((m) => m.FontsDocPage),
      },
      {
        path: 'forms',
        loadComponent: () => import('./docs/pages/forms-doc').then((m) => m.FormsDocPage),
      },
      {
        path: 'motion',
        loadComponent: () => import('./docs/pages/motion-doc').then((m) => m.MotionDocPage),
      },
      {
        path: 'agent-ui',
        loadComponent: () => import('./docs/pages/agent-ui-doc').then((m) => m.AgentUiDocPage),
      },
      {
        path: 'loading',
        loadComponent: () =>
          import('./docs/pages/loading-doc').then((m) => m.LoadingDocPage),
      },
      {
        path: 'cli',
        loadComponent: () => import('./docs/pages/cli-doc').then((m) => m.CliDocPage),
      },
      {
        path: 'components/button',
        loadComponent: () =>
          import('./docs/pages/button-doc').then((m) => m.ButtonDocPage),
      },
      {
        path: 'components/button-group',
        loadComponent: () =>
          import('./docs/pages/button-group-doc').then((m) => m.ButtonGroupDocPage),
      },
      {
        path: 'components/toggle',
        loadComponent: () =>
          import('./docs/pages/toggle-doc').then((m) => m.ToggleDocPage),
      },
      {
        path: 'components/icon',
        loadComponent: () =>
          import('./docs/pages/icon-doc').then((m) => m.IconDocPage),
      },
      {
        path: 'components/label',
        loadComponent: () =>
          import('./docs/pages/label-doc').then((m) => m.LabelDocPage),
      },
      {
        path: 'components/form-error',
        loadComponent: () =>
          import('./docs/pages/form-error-doc').then((m) => m.FormErrorDocPage),
      },
      {
        path: 'components/field',
        loadComponent: () =>
          import('./docs/pages/field-doc').then((m) => m.FieldDocPage),
      },
      {
        path: 'components/input',
        loadComponent: () =>
          import('./docs/pages/input-doc').then((m) => m.InputDocPage),
      },
      {
        path: 'components/inline-edit',
        loadComponent: () =>
          import('./docs/pages/inline-edit-doc').then((m) => m.InlineEditDocPage),
      },
      {
        path: 'components/input-group',
        loadComponent: () =>
          import('./docs/pages/input-group-doc').then((m) => m.InputGroupDocPage),
      },
      {
        path: 'components/number-input',
        loadComponent: () =>
          import('./docs/pages/number-input-doc').then(
            (m) => m.NumberInputDocPage,
          ),
      },
      {
        path: 'components/color-picker',
        loadComponent: () =>
          import('./docs/pages/color-picker-doc').then(
            (m) => m.ColorPickerDocPage,
          ),
      },
      {
        path: 'components/item',
        loadComponent: () =>
          import('./docs/pages/item-doc').then((m) => m.ItemDocPage),
      },
      {
        path: 'components/navigation-menu',
        loadComponent: () =>
          import('./docs/pages/navigation-menu-doc').then(
            (m) => m.NavigationMenuDocPage,
            ),
      },
      {
        path: 'components/time-picker',
        loadComponent: () =>
          import('./docs/pages/time-picker-doc').then(
            (m) => m.TimePickerDocPage,
          ),
      },
      {
        path: 'components/otp-input',
        loadComponent: () =>
          import('./docs/pages/otp-input-doc').then((m) => m.OtpInputDocPage),
      },
      {
        path: 'components/password-input',
        loadComponent: () =>
          import('./docs/pages/password-input-doc').then(
            (m) => m.PasswordInputDocPage,
          ),
      },
      {
        path: 'components/textarea',
        loadComponent: () =>
          import('./docs/pages/textarea-doc').then((m) => m.TextareaDocPage),
      },
      {
        path: 'components/tag-input',
        loadComponent: () =>
          import('./docs/pages/tag-input-doc').then((m) => m.TagInputDocPage),
      },
      {
        path: 'components/checkbox',
        loadComponent: () =>
          import('./docs/pages/checkbox-doc').then((m) => m.CheckboxDocPage),
      },
      {
        path: 'components/slide-toggle',
        loadComponent: () =>
          import('./docs/pages/slide-toggle-doc').then((m) => m.SlideToggleDocPage),
      },
      {
        path: 'components/questionnaire',
        loadComponent: () =>
          import('./docs/pages/questionnaire-doc').then((m) => m.QuestionnaireDocPage),
      },
      {
        path: 'components/rating',
        loadComponent: () =>
          import('./docs/pages/rating-doc').then((m) => m.RatingDocPage),
      },
      {
        path: 'components/radio',
        loadComponent: () =>
          import('./docs/pages/radio-doc').then((m) => m.RadioDocPage),
      },
      {
        path: 'components/select',
        loadComponent: () =>
          import('./docs/pages/select-doc').then((m) => m.SelectDocPage),
      },
      {
        path: 'components/native-select',
        loadComponent: () =>
          import('./docs/pages/native-select-doc').then(
            (m) => m.NativeSelectDocPage,
          ),
      },
      {
        path: 'components/mentions',
        loadComponent: () =>
          import('./docs/pages/mentions-doc').then((m) => m.MentionsDocPage),
      },
      {
        path: 'components/cascader',
        loadComponent: () =>
          import('./docs/pages/cascader-doc').then((m) => m.CascaderDocPage),
      },
      {
        path: 'components/tree-select',
        loadComponent: () =>
          import('./docs/pages/tree-select-doc').then(
            (m) => m.TreeSelectDocPage,
          ),
      },
      {
        path: 'components/transfer',
        loadComponent: () =>
          import('./docs/pages/transfer-doc').then((m) => m.TransferDocPage),
      },
      {
        path: 'components/autocomplete',
        loadComponent: () =>
          import('./docs/pages/autocomplete-doc').then(
            (m) => m.AutocompleteDocPage,
          ),
      },
      {
        path: 'components/calendar',
        loadComponent: () =>
          import('./docs/pages/calendar-doc').then((m) => m.CalendarDocPage),
      },
      {
        path: 'components/scheduler',
        loadComponent: () =>
          import('./docs/pages/scheduler-doc').then((m) => m.SchedulerDocPage),
      },
      {
        path: 'components/datepicker',
        loadComponent: () =>
          import('./docs/pages/datepicker-doc').then((m) => m.DatepickerDocPage),
      },
      {
        path: 'components/date-range-picker',
        loadComponent: () =>
          import('./docs/pages/date-range-picker-doc').then(
            (m) => m.DateRangePickerDocPage,
          ),
      },
      {
        path: 'components/chip',
        loadComponent: () =>
          import('./docs/pages/chip-doc').then((m) => m.ChipDocPage),
      },
      {
        path: 'components/filter-bar',
        loadComponent: () =>
          import('./docs/pages/filter-bar-doc').then((m) => m.FilterBarDocPage),
      },
      {
        path: 'components/badge',
        loadComponent: () =>
          import('./docs/pages/badge-doc').then((m) => m.BadgeDocPage),
      },
      {
        path: 'components/progress',
        loadComponent: () =>
          import('./docs/pages/progress-doc').then((m) => m.ProgressDocPage),
      },
      {
        path: 'components/slider',
        loadComponent: () =>
          import('./docs/pages/slider-doc').then((m) => m.SliderDocPage),
      },
      {
        path: 'components/carousel',
        loadComponent: () =>
          import('./docs/pages/carousel-doc').then((m) => m.CarouselDocPage),
      },
      {
        path: 'components/avatar',
        loadComponent: () =>
          import('./docs/pages/avatar-doc').then((m) => m.AvatarDocPage),
      },
      {
        path: 'components/diff',
        loadComponent: () =>
          import('./docs/pages/diff-doc').then((m) => m.DiffDocPage),
      },
      {
        path: 'components/code-block',
        loadComponent: () =>
          import('./docs/pages/code-block-doc').then((m) => m.CodeBlockDocPage),
      },
      {
        path: 'components/json-viewer',
        loadComponent: () =>
          import('./docs/pages/json-viewer-doc').then((m) => m.JsonViewerDocPage),
      },
      {
        path: 'components/rich-text',
        loadComponent: () =>
          import('./docs/pages/rich-text-doc').then((m) => m.RichTextDocPage),
      },
      {
        path: 'components/markdown',
        loadComponent: () =>
          import('./docs/pages/markdown-doc').then((m) => m.MarkdownDocPage),
      },
      {
        path: 'components/sources',
        loadComponent: () =>
          import('./docs/pages/sources-doc').then((m) => m.SourcesDocPage),
      },
      {
        path: 'components/reasoning',
        loadComponent: () =>
          import('./docs/pages/reasoning-doc').then((m) => m.ReasoningDocPage),
      },
      {
        path: 'components/key-value',
        loadComponent: () =>
          import('./docs/pages/key-value-doc').then((m) => m.KeyValueDocPage),
      },
      {
        path: 'components/user-profile',
        loadComponent: () =>
          import('./docs/pages/user-profile-doc').then(
            (m) => m.UserProfileDocPage,
          ),
      },
      {
        path: 'components/spotlight',
        loadComponent: () =>
          import('./docs/pages/spotlight-doc').then((m) => m.SpotlightDocPage),
      },
      {
        path: 'components/tilt',
        loadComponent: () =>
          import('./docs/pages/tilt-doc').then((m) => m.TiltDocPage),
      },
      {
        path: 'components/card',
        loadComponent: () =>
          import('./docs/pages/card-doc').then((m) => m.CardDocPage),
      },
      {
        path: 'components/decrypt-text',
        loadComponent: () =>
          import('./docs/pages/decrypt-text-doc').then(
            (m) => m.DecryptTextDocPage,
          ),
      },
      {
        path: 'components/background',
        loadComponent: () =>
          import('./docs/pages/background-doc').then((m) => m.BackgroundDocPage),
      },
      {
        path: 'components/shiny-text',
        loadComponent: () =>
          import('./docs/pages/shiny-text-doc').then((m) => m.ShinyTextDocPage),
      },
      {
        path: 'components/reveal',
        loadComponent: () =>
          import('./docs/pages/reveal-doc').then((m) => m.RevealDocPage),
      },
      {
        path: 'components/magnet',
        loadComponent: () =>
          import('./docs/pages/magnet-doc').then((m) => m.MagnetDocPage),
      },
      {
        path: 'components/count-up',
        loadComponent: () =>
          import('./docs/pages/count-up-doc').then((m) => m.CountUpDocPage),
      },
      {
        path: 'components/animated-list',
        loadComponent: () =>
          import('./docs/pages/animated-list-doc').then((m) => m.AnimatedListDocPage),
      },
      {
        path: 'components/rotating-text',
        loadComponent: () =>
          import('./docs/pages/rotating-text-doc').then((m) => m.RotatingTextDocPage),
      },
      {
        path: 'components/dock',
        loadComponent: () =>
          import('./docs/pages/dock-doc').then((m) => m.DockDocPage),
      },
      {
        path: 'components/text-type',
        loadComponent: () =>
          import('./docs/pages/text-type-doc').then((m) => m.TextTypeDocPage),
      },
      {
        path: 'components/card-stack',
        loadComponent: () =>
          import('./docs/pages/card-stack-doc').then((m) => m.CardStackDocPage),
      },
      {
        path: 'components/border-beam',
        loadComponent: () =>
          import('./docs/pages/border-beam-doc').then(
            (m) => m.BorderBeamDocPage,
          ),
      },
      {
        path: 'components/loader',
        loadComponent: () =>
          import('./docs/pages/loader-doc').then((m) => m.LoaderDocPage),
      },
      {
        path: 'blocks',
        loadComponent: () =>
          import('./docs/pages/blocks/blocks').then((m) => m.BlocksPage),
      },
      {
        path: 'blocks/not-found',
        loadComponent: () =>
          import('./docs/pages/blocks/not-found-doc').then(
            (m) => m.NotFoundBlockDocPage,
          ),
      },
      {
        path: 'blocks/sign-in',
        loadComponent: () =>
          import('./docs/pages/blocks/sign-in-doc').then(
            (m) => m.SignInBlockDocPage,
          ),
      },
      {
        path: 'blocks/sign-up',
        loadComponent: () =>
          import('./docs/pages/blocks/sign-up-doc').then(
            (m) => m.SignUpBlockDocPage,
          ),
      },
      {
        path: 'blocks/reset-password',
        loadComponent: () =>
          import('./docs/pages/blocks/reset-password-doc').then(
            (m) => m.ResetPasswordBlockDocPage,
          ),
      },
      {
        path: 'blocks/two-factor',
        loadComponent: () =>
          import('./docs/pages/blocks/two-factor-doc').then(
            (m) => m.TwoFactorBlockDocPage,
          ),
      },
      {
        path: 'blocks/dashboard',
        loadComponent: () =>
          import('./docs/pages/blocks/dashboard-doc').then(
            (m) => m.DashboardBlockDocPage,
          ),
      },
      {
        path: 'blocks/analytics-overview',
        loadComponent: () =>
          import('./docs/pages/blocks/analytics-overview-doc').then(
            (m) => m.AnalyticsOverviewBlockDocPage,
          ),
      },
      {
        path: 'blocks/report-chart-card',
        loadComponent: () =>
          import('./docs/pages/blocks/report-chart-card-doc').then(
            (m) => m.ReportChartCardBlockDocPage,
          ),
      },
      {
        path: 'blocks/sidebar-shell',
        loadComponent: () =>
          import('./docs/pages/blocks/sidebar-shell-doc').then(
            (m) => m.SidebarShellBlockDocPage,
          ),
      },
      {
        path: 'blocks/top-nav-shell',
        loadComponent: () =>
          import('./docs/pages/blocks/top-nav-shell-doc').then(
            (m) => m.TopNavShellBlockDocPage,
          ),
      },
      {
        path: 'blocks/billing',
        loadComponent: () =>
          import('./docs/pages/blocks/billing-doc').then(
            (m) => m.BillingBlockDocPage,
          ),
      },
      {
        path: 'blocks/settings',
        loadComponent: () =>
          import('./docs/pages/blocks/settings-doc').then(
            (m) => m.SettingsBlockDocPage,
          ),
      },
      {
        path: 'blocks/team-members',
        loadComponent: () =>
          import('./docs/pages/blocks/team-members-doc').then(
            (m) => m.TeamMembersBlockDocPage,
          ),
      },
      {
        path: 'blocks/agent-chat',
        loadComponent: () =>
          import('./docs/pages/blocks/agent-chat-doc').then((m) => m.AgentChatBlockDocPage),
      },
      {
        path: 'components/stat',
        loadComponent: () =>
          import('./docs/pages/stat-doc').then((m) => m.StatDocPage),
      },
      {
        path: 'charts',
        loadComponent: () =>
          import('./docs/pages/charts/charts-overview').then((m) => m.ChartsOverviewPage),
      },
      {
        path: 'charts/chart',
        loadComponent: () =>
          import('./docs/pages/charts/chart-doc').then((m) => m.ChartDocPage),
      },
      {
        path: 'charts/sparkline',
        loadComponent: () =>
          import('./docs/pages/charts/sparkline-doc').then((m) => m.SparklineDocPage),
      },
      {
        path: 'charts/donut',
        loadComponent: () =>
          import('./docs/pages/charts/donut-doc').then((m) => m.DonutDocPage),
      },
      {
        path: 'charts/gauge',
        loadComponent: () =>
          import('./docs/pages/charts/gauge-doc').then((m) => m.GaugeDocPage),
      },
      {
        path: 'charts/radial-bar',
        loadComponent: () =>
          import('./docs/pages/charts/radial-bar-doc').then((m) => m.RadialBarDocPage),
      },
      {
        path: 'charts/scatter',
        loadComponent: () =>
          import('./docs/pages/charts/scatter-doc').then((m) => m.ScatterDocPage),
      },
      {
        path: 'charts/radar',
        loadComponent: () =>
          import('./docs/pages/charts/radar-doc').then((m) => m.RadarDocPage),
      },
      {
        path: 'charts/heatmap',
        loadComponent: () =>
          import('./docs/pages/charts/heatmap-doc').then((m) => m.HeatmapDocPage),
      },
      // The charts had one page under components until they became a module.
      { path: 'components/chart', redirectTo: 'charts/chart', pathMatch: 'full' },
      {
        path: 'components/split-text',
        loadComponent: () =>
          import('./docs/pages/split-text-doc').then((m) => m.SplitTextDocPage),
      },
      {
        path: 'components/marquee',
        loadComponent: () =>
          import('./docs/pages/marquee-doc').then((m) => m.MarqueeDocPage),
      },
      {
        path: 'components/click-spark',
        loadComponent: () =>
          import('./docs/pages/click-spark-doc').then((m) => m.ClickSparkDocPage),
      },
      {
        path: 'components/container',
        loadComponent: () =>
          import('./docs/pages/container-doc').then((m) => m.ContainerDocPage),
      },
      {
        path: 'components/stack',
        loadComponent: () =>
          import('./docs/pages/stack-doc').then((m) => m.StackDocPage),
      },
      {
        path: 'components/grid',
        loadComponent: () =>
          import('./docs/pages/grid-doc').then((m) => m.GridDocPage),
      },
      {
        path: 'components/masonry',
        loadComponent: () =>
          import('./docs/pages/masonry-doc').then((m) => m.MasonryDocPage),
      },
      {
        path: 'components/aspect-ratio',
        loadComponent: () =>
          import('./docs/pages/aspect-ratio-doc').then((m) => m.AspectRatioDocPage),
      },
      {
        path: 'components/image',
        loadComponent: () =>
          import('./docs/pages/image-doc').then((m) => m.ImageDocPage),
      },
      {
        path: 'components/gallery',
        loadComponent: () =>
          import('./docs/pages/gallery-doc').then((m) => m.GalleryDocPage),
      },
      {
        path: 'components/image-compare',
        loadComponent: () =>
          import('./docs/pages/image-compare-doc').then(
            (m) => m.ImageCompareDocPage,
          ),
      },
      {
        path: 'components/scroll-area',
        loadComponent: () =>
          import('./docs/pages/scroll-area-doc').then((m) => m.ScrollAreaDocPage),
      },
      {
        path: 'components/separator',
        loadComponent: () =>
          import('./docs/pages/separator-doc').then((m) => m.SeparatorDocPage),
      },
      {
        path: 'components/resizable',
        loadComponent: () =>
          import('./docs/pages/resizable-doc').then((m) => m.ResizableDocPage),
      },
      {
        path: 'components/list',
        loadComponent: () =>
          import('./docs/pages/list-doc').then((m) => m.ListDocPage),
      },
      {
        path: 'components/tree',
        loadComponent: () =>
          import('./docs/pages/tree-doc').then((m) => m.TreeDocPage),
      },
      {
        path: 'components/sortable-list',
        loadComponent: () =>
          import('./docs/pages/sortable-list-doc').then(
            (m) => m.SortableListDocPage,
          ),
      },
      {
        path: 'components/kanban',
        loadComponent: () =>
          import('./docs/pages/kanban-doc').then((m) => m.KanbanDocPage),
      },
      {
        path: 'components/timeline',
        loadComponent: () =>
          import('./docs/pages/timeline-doc').then((m) => m.TimelineDocPage),
      },
      {
        path: 'components/trace',
        loadComponent: () =>
          import('./docs/pages/trace-doc').then((m) => m.TraceDocPage),
      },
      {
        path: 'components/tool-call',
        loadComponent: () =>
          import('./docs/pages/tool-call-doc').then((m) => m.ToolCallDocPage),
      },
      {
        path: 'components/infinite-scroll',
        loadComponent: () =>
          import('./docs/pages/infinite-scroll-doc').then(
            (m) => m.InfiniteScrollDocPage,
          ),
      },
      {
        path: 'components/attachment',
        loadComponent: () =>
          import('./docs/pages/attachment-doc').then((m) => m.AttachmentDocPage),
      },
      {
        path: 'components/chat',
        loadComponent: () =>
          import('./docs/pages/chat-doc').then((m) => m.ChatDocPage),
      },
      {
        path: 'components/file-upload',
        loadComponent: () =>
          import('./docs/pages/file-upload-doc').then((m) => m.FileUploadDocPage),
      },
      {
        path: 'components/tabs',
        loadComponent: () =>
          import('./docs/pages/tabs-doc').then((m) => m.TabsDocPage),
      },
      {
        path: 'components/stepper',
        loadComponent: () =>
          import('./docs/pages/stepper-doc').then((m) => m.StepperDocPage),
      },
      {
        path: 'components/accordion',
        loadComponent: () =>
          import('./docs/pages/accordion-doc').then((m) => m.AccordionDocPage),
      },
      {
        path: 'components/collapsible',
        loadComponent: () =>
          import('./docs/pages/collapsible-doc').then((m) => m.CollapsibleDocPage),
      },
      {
        path: 'components/table',
        loadComponent: () =>
          import('./docs/pages/table-doc').then((m) => m.TableDocPage),
      },
      {
        path: 'components/column-selector',
        loadComponent: () =>
          import('./docs/pages/column-selector-doc').then(
            (m) => m.ColumnSelectorDocPage,
          ),
      },
      {
        path: 'components/pagination',
        loadComponent: () =>
          import('./docs/pages/pagination-doc').then((m) => m.PaginationDocPage),
      },
      {
        path: 'components/skeleton',
        loadComponent: () =>
          import('./docs/pages/skeleton-doc').then((m) => m.SkeletonDocPage),
      },
      {
        path: 'components/breadcrumb',
        loadComponent: () =>
          import('./docs/pages/breadcrumb-doc').then((m) => m.BreadcrumbDocPage),
      },
      {
        path: 'components/anchor',
        loadComponent: () =>
          import('./docs/pages/anchor-doc').then((m) => m.AnchorDocPage),
      },
      {
        path: 'components/navigation',
        loadComponent: () =>
          import('./docs/pages/navigation-doc').then((m) => m.NavigationDocPage),
      },
      {
        path: 'components/sidebar',
        loadComponent: () =>
          import('./docs/pages/sidebar-doc').then((m) => m.SidebarDocPage),
      },
      {
        path: 'components/tooltip',
        loadComponent: () =>
          import('./docs/pages/tooltip-doc').then((m) => m.TooltipDocPage),
      },
      {
        path: 'components/kbd',
        loadComponent: () => import('./docs/pages/kbd-doc').then((m) => m.KbdDocPage),
      },
      {
        path: 'components/qr-code',
        loadComponent: () =>
          import('./docs/pages/qr-code-doc').then((m) => m.QrCodeDocPage),
      },
      {
        path: 'components/menu',
        loadComponent: () =>
          import('./docs/pages/menu-doc').then((m) => m.MenuDocPage),
      },
      {
        path: 'components/menubar',
        loadComponent: () =>
          import('./docs/pages/menubar-doc').then((m) => m.MenubarDocPage),
      },
      {
        path: 'components/fab',
        loadComponent: () => import('./docs/pages/fab-doc').then((m) => m.FabDocPage),
      },
      {
        path: 'components/command',
        loadComponent: () =>
          import('./docs/pages/command-doc').then((m) => m.CommandDocPage),
      },
      {
        path: 'components/popover',
        loadComponent: () =>
          import('./docs/pages/popover-doc').then((m) => m.PopoverDocPage),
      },
      {
        path: 'components/hover-card',
        loadComponent: () =>
          import('./docs/pages/hover-card-doc').then((m) => m.HoverCardDocPage),
      },
      {
        path: 'components/tour',
        loadComponent: () =>
          import('./docs/pages/tour-doc').then((m) => m.TourDocPage),
      },
      {
        path: 'components/dialog',
        loadComponent: () =>
          import('./docs/pages/dialog-doc').then((m) => m.DialogDocPage),
      },
      {
        path: 'components/confirm',
        loadComponent: () =>
          import('./docs/pages/confirm-doc').then((m) => m.ConfirmDocPage),
      },
      {
        path: 'components/sheet',
        loadComponent: () =>
          import('./docs/pages/sheet-doc').then((m) => m.SheetDocPage),
      },
      {
        path: 'components/drawer',
        loadComponent: () =>
          import('./docs/pages/drawer-doc').then((m) => m.DrawerDocPage),
      },
      {
        path: 'components/alert',
        loadComponent: () =>
          import('./docs/pages/alert-doc').then((m) => m.AlertDocPage),
      },
      {
        path: 'components/toast',
        loadComponent: () =>
          import('./docs/pages/toast-doc').then((m) => m.ToastDocPage),
      },
      {
        path: 'components/snackbar',
        loadComponent: () =>
          import('./docs/pages/snackbar-doc').then((m) => m.SnackbarDocPage),
      },
      {
        path: 'components/empty-state',
        loadComponent: () =>
          import('./docs/pages/empty-state-doc').then((m) => m.EmptyStateDocPage),
      },
      {
        path: 'components/meter-group',
        loadComponent: () =>
          import('./docs/pages/meter-group-doc').then((m) => m.MeterGroupDocPage),
      },
      {
        path: 'components/watermark',
        loadComponent: () =>
          import('./docs/pages/watermark-doc').then((m) => m.WatermarkDocPage),
      },
      {
        path: 'components/segmented-button',
        loadComponent: () =>
          import('./docs/pages/segmented-button-doc').then(
            (m) => m.SegmentedButtonDocPage,
          ),
      },
    ],
  },
  {
    path: 'contact',
    loadComponent: () => import('./site/contact').then((m) => m.ContactPage),
  },
  {
    path: 'privacy',
    loadComponent: () => import('./site/privacy').then((m) => m.PrivacyPage),
  },
  {
    // Prerendered once and served as 404.html for every address that matches no page.
    path: '404',
    loadComponent: () =>
      import('./not-found/not-found').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./not-found/not-found').then((m) => m.NotFoundPage),
  },
];
