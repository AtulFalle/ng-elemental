// The site shows the CLI's published version; reading the JSON keeps the header in step with each release.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { version as CLI_VERSION } from '../../../packages/cli/package.json';

/** Site-facing release label (docs header / landing), read from the CLI package at build time. */
export const DOCS_VERSION: string = CLI_VERSION;

export interface DocNavItem {
  label: string;
  path: string;
}

export interface DocNavSection {
  title: string;
  items: DocNavItem[];
}

export interface DocNavLink {
  label: string;
  href: string;
}

export type ComponentGroup =
  | 'Layout'
  | 'Forms'
  | 'Data display'
  | 'Navigation'
  | 'Overlays'
  | 'Feedback'
  | 'Utility'
  | 'Motion';

/** Sidebar order of the component groups. */
export const COMPONENT_GROUPS: readonly ComponentGroup[] = [
  'Layout',
  'Forms',
  'Data display',
  'Navigation',
  'Overlays',
  'Feedback',
  'Utility',
  // Opens with the /docs/motion guide; motion components join it as they land.
  'Motion',
];

export interface ComponentPage extends DocNavItem {
  group: ComponentGroup;
}

/**
 * Every page under /docs/components. Add one row when you add a page; the sidebar,
 * search and pager pick it up, sorted by label inside its group.
 */
export const COMPONENT_PAGES: readonly ComponentPage[] = [
  { label: 'Accordion', path: '/docs/components/accordion', group: 'Layout' },
  { label: 'Aspect Ratio', path: '/docs/components/aspect-ratio', group: 'Layout' },
  { label: 'Collapsible', path: '/docs/components/collapsible', group: 'Layout' },
  { label: 'Container', path: '/docs/components/container', group: 'Layout' },
  { label: 'Grid', path: '/docs/components/grid', group: 'Layout' },
  { label: 'Masonry', path: '/docs/components/masonry', group: 'Layout' },
  { label: 'Resizable', path: '/docs/components/resizable', group: 'Layout' },
  { label: 'Scroll Area', path: '/docs/components/scroll-area', group: 'Layout' },
  { label: 'Separator', path: '/docs/components/separator', group: 'Layout' },
  { label: 'Stack', path: '/docs/components/stack', group: 'Layout' },

  { label: 'Autocomplete', path: '/docs/components/autocomplete', group: 'Forms' },
  { label: 'Button', path: '/docs/components/button', group: 'Forms' },
  { label: 'Button Group', path: '/docs/components/button-group', group: 'Forms' },
  { label: 'Cascader', path: '/docs/components/cascader', group: 'Forms' },
  { label: 'Checkbox', path: '/docs/components/checkbox', group: 'Forms' },
  { label: 'Chip', path: '/docs/components/chip', group: 'Forms' },
  { label: 'Color Picker', path: '/docs/components/color-picker', group: 'Forms' },
  { label: 'Date Picker', path: '/docs/components/datepicker', group: 'Forms' },
  { label: 'Date Range Picker', path: '/docs/components/date-range-picker', group: 'Forms' },
  { label: 'Field', path: '/docs/components/field', group: 'Forms' },
  { label: 'File Upload', path: '/docs/components/file-upload', group: 'Forms' },
  { label: 'Form Error', path: '/docs/components/form-error', group: 'Forms' },
  { label: 'Inline Edit', path: '/docs/components/inline-edit', group: 'Forms' },
  { label: 'Input', path: '/docs/components/input', group: 'Forms' },
  { label: 'Input Group', path: '/docs/components/input-group', group: 'Forms' },
  { label: 'Number Input', path: '/docs/components/number-input', group: 'Forms' },
  { label: 'Label', path: '/docs/components/label', group: 'Forms' },
  { label: 'Native Select', path: '/docs/components/native-select', group: 'Forms' },
  { label: 'Mentions', path: '/docs/components/mentions', group: 'Forms' },
  { label: 'One-time Code', path: '/docs/components/otp-input', group: 'Forms' },
  { label: 'Password Input', path: '/docs/components/password-input', group: 'Forms' },
  { label: 'Radio', path: '/docs/components/radio', group: 'Forms' },
  { label: 'Questionnaire', path: '/docs/components/questionnaire', group: 'Forms' },
  { label: 'Rating', path: '/docs/components/rating', group: 'Forms' },
  { label: 'Rich Text', path: '/docs/components/rich-text', group: 'Forms' },
  { label: 'Segmented Button', path: '/docs/components/segmented-button', group: 'Forms' },
  { label: 'Select', path: '/docs/components/select', group: 'Forms' },
  { label: 'Slide Toggle', path: '/docs/components/slide-toggle', group: 'Forms' },
  { label: 'Slider', path: '/docs/components/slider', group: 'Forms' },
  { label: 'Tag Input', path: '/docs/components/tag-input', group: 'Forms' },
  { label: 'Textarea', path: '/docs/components/textarea', group: 'Forms' },
  { label: 'Time Picker', path: '/docs/components/time-picker', group: 'Forms' },
  { label: 'Toggle', path: '/docs/components/toggle', group: 'Forms' },
  { label: 'Tree Select', path: '/docs/components/tree-select', group: 'Forms' },
  { label: 'Transfer', path: '/docs/components/transfer', group: 'Forms' },

  { label: 'Attachment', path: '/docs/components/attachment', group: 'Data display' },
  { label: 'Chat', path: '/docs/components/chat', group: 'Data display' },
  { label: 'Avatar', path: '/docs/components/avatar', group: 'Data display' },
  { label: 'Badge', path: '/docs/components/badge', group: 'Data display' },
  { label: 'Calendar', path: '/docs/components/calendar', group: 'Data display' },
  { label: 'Card', path: '/docs/components/card', group: 'Data display' },
  { label: 'Carousel', path: '/docs/components/carousel', group: 'Data display' },
  { label: 'Code Block', path: '/docs/components/code-block', group: 'Data display' },
  { label: 'Column Selector', path: '/docs/components/column-selector', group: 'Data display' },
  { label: 'Diff', path: '/docs/components/diff', group: 'Data display' },
  { label: 'Filter Bar', path: '/docs/components/filter-bar', group: 'Data display' },
  { label: 'Image', path: '/docs/components/image', group: 'Data display' },
  { label: 'JSON Viewer', path: '/docs/components/json-viewer', group: 'Data display' },
  { label: 'Item', path: '/docs/components/item', group: 'Data display' },
  { label: 'Gallery', path: '/docs/components/gallery', group: 'Data display' },
  { label: 'Image Compare', path: '/docs/components/image-compare', group: 'Data display' },
  { label: 'Kbd', path: '/docs/components/kbd', group: 'Data display' },
  { label: 'Kanban', path: '/docs/components/kanban', group: 'Data display' },
  { label: 'Key-Value', path: '/docs/components/key-value', group: 'Data display' },
  { label: 'List', path: '/docs/components/list', group: 'Data display' },
  { label: 'Markdown', path: '/docs/components/markdown', group: 'Data display' },
  { label: 'QR Code', path: '/docs/components/qr-code', group: 'Data display' },
  { label: 'Reasoning', path: '/docs/components/reasoning', group: 'Data display' },
  { label: 'Scheduler', path: '/docs/components/scheduler', group: 'Data display' },
  { label: 'Sources', path: '/docs/components/sources', group: 'Data display' },
  { label: 'Sortable List', path: '/docs/components/sortable-list', group: 'Data display' },
  { label: 'Stat', path: '/docs/components/stat', group: 'Data display' },
  { label: 'Table', path: '/docs/components/table', group: 'Data display' },
  { label: 'Timeline', path: '/docs/components/timeline', group: 'Data display' },
  { label: 'Tool Call', path: '/docs/components/tool-call', group: 'Data display' },
  { label: 'Trace', path: '/docs/components/trace', group: 'Data display' },
  { label: 'Tree', path: '/docs/components/tree', group: 'Data display' },
  { label: 'User Profile', path: '/docs/components/user-profile', group: 'Data display' },

  { label: 'Anchor', path: '/docs/components/anchor', group: 'Navigation' },
  { label: 'Breadcrumb', path: '/docs/components/breadcrumb', group: 'Navigation' },
  { label: 'Floating Action Button', path: '/docs/components/fab', group: 'Navigation' },
  { label: 'Menubar', path: '/docs/components/menubar', group: 'Navigation' },
  { label: 'Navigation', path: '/docs/components/navigation', group: 'Navigation' },
  { label: 'Navigation Menu', path: '/docs/components/navigation-menu', group: 'Navigation' },
  { label: 'Pagination', path: '/docs/components/pagination', group: 'Navigation' },
  { label: 'Sidebar', path: '/docs/components/sidebar', group: 'Navigation' },
  { label: 'Stepper', path: '/docs/components/stepper', group: 'Navigation' },
  { label: 'Tabs', path: '/docs/components/tabs', group: 'Navigation' },

  { label: 'Command', path: '/docs/components/command', group: 'Overlays' },
  { label: 'Confirm', path: '/docs/components/confirm', group: 'Overlays' },
  { label: 'Dialog', path: '/docs/components/dialog', group: 'Overlays' },
  { label: 'Drawer', path: '/docs/components/drawer', group: 'Overlays' },
  { label: 'Hover Card', path: '/docs/components/hover-card', group: 'Overlays' },
  { label: 'Menu', path: '/docs/components/menu', group: 'Overlays' },
  { label: 'Popover', path: '/docs/components/popover', group: 'Overlays' },
  { label: 'Sheet', path: '/docs/components/sheet', group: 'Overlays' },
  { label: 'Tooltip', path: '/docs/components/tooltip', group: 'Overlays' },
  { label: 'Tour', path: '/docs/components/tour', group: 'Overlays' },

  { label: 'Alert', path: '/docs/components/alert', group: 'Feedback' },
  { label: 'Empty State', path: '/docs/components/empty-state', group: 'Feedback' },
  { label: 'Meter Group', path: '/docs/components/meter-group', group: 'Feedback' },
  { label: 'Progress', path: '/docs/components/progress', group: 'Feedback' },
  { label: 'Skeleton', path: '/docs/components/skeleton', group: 'Feedback' },
  { label: 'Snackbar', path: '/docs/components/snackbar', group: 'Feedback' },
  { label: 'Toast', path: '/docs/components/toast', group: 'Feedback' },
  { label: 'Watermark', path: '/docs/components/watermark', group: 'Feedback' },

  { label: 'Icon', path: '/docs/components/icon', group: 'Utility' },
  { label: 'Infinite Scroll', path: '/docs/components/infinite-scroll', group: 'Utility' },

  { label: 'Split Text', path: '/docs/components/split-text', group: 'Motion' },
  { label: 'Marquee', path: '/docs/components/marquee', group: 'Motion' },
  { label: 'Decrypt Text', path: '/docs/components/decrypt-text', group: 'Motion' },
  { label: 'Background', path: '/docs/components/background', group: 'Motion' },
  { label: 'Shiny Text', path: '/docs/components/shiny-text', group: 'Motion' },
  { label: 'Reveal', path: '/docs/components/reveal', group: 'Motion' },
  { label: 'Magnet', path: '/docs/components/magnet', group: 'Motion' },
  { label: 'Spotlight', path: '/docs/components/spotlight', group: 'Motion' },
  { label: 'Tilt', path: '/docs/components/tilt', group: 'Motion' },
  { label: 'Click Spark', path: '/docs/components/click-spark', group: 'Motion' },
  { label: 'Count Up', path: '/docs/components/count-up', group: 'Motion' },
  { label: 'Animated List', path: '/docs/components/animated-list', group: 'Motion' },
  { label: 'Rotating Text', path: '/docs/components/rotating-text', group: 'Motion' },
  { label: 'Dock', path: '/docs/components/dock', group: 'Motion' },
  { label: 'Text Type', path: '/docs/components/text-type', group: 'Motion' },
  { label: 'Card Stack', path: '/docs/components/card-stack', group: 'Motion' },
  { label: 'Border Beam', path: '/docs/components/border-beam', group: 'Motion' },
  { label: 'Loader', path: '/docs/components/loader', group: 'Motion' },
];

export interface ChartPage extends DocNavItem {
  /** One line for the list on /docs/charts. */
  description: string;
  /** Registry name, for `npx @ng-elemental/cli add <name>`. */
  name: string;
  /** Element the page documents. */
  selector: string;
}

/** Every chart page under /docs/charts, in the order the sidebar shows them. */
export const CHART_PAGES: readonly ChartPage[] = [
  {
    label: 'Chart',
    path: '/docs/charts/chart',
    name: 'charts/chart',
    selector: 'el-chart',
    description: 'Bars, lines or areas over categories or dates, side by side or stacked.',
  },
  {
    label: 'Sparkline',
    path: '/docs/charts/sparkline',
    name: 'charts/sparkline',
    selector: 'el-sparkline',
    description: 'A small trend with no axes, for the slot of a stat.',
  },
  {
    label: 'Donut Chart',
    path: '/docs/charts/donut',
    name: 'charts/donut',
    selector: 'el-donut-chart',
    description: 'Shares of a total as a ring or a pie, with every value written out.',
  },
  {
    label: 'Gauge',
    path: '/docs/charts/gauge',
    name: 'charts/gauge',
    selector: 'el-gauge',
    description: 'One value against a range, as a half ring.',
  },
  {
    label: 'Radial Bar Chart',
    path: '/docs/charts/radial-bar',
    name: 'charts/radial-bar',
    selector: 'el-radial-bar-chart',
    description: 'A few values against one maximum, as concentric bars.',
  },
  {
    label: 'Scatter Chart',
    path: '/docs/charts/scatter',
    name: 'charts/scatter',
    selector: 'el-scatter-chart',
    description: 'How two measures relate, as points or bubbles on two value axes.',
  },
  {
    label: 'Radar Chart',
    path: '/docs/charts/radar',
    name: 'charts/radar',
    selector: 'el-radar-chart',
    description: 'Several measures of one or more things, on axes around a centre.',
  },
  {
    label: 'Heatmap',
    path: '/docs/charts/heatmap',
    name: 'charts/heatmap',
    selector: 'el-heatmap',
    description: 'Values on a grid as colour steps, or a contribution calendar by day.',
  },
];

export interface BlockPage extends DocNavItem {
  /** One line for the list on /docs/blocks. */
  description: string;
}

/** Every page under /docs/blocks, in the order the sidebar shows them. */
export const BLOCK_PAGES: readonly BlockPage[] = [
  {
    label: 'Not found page',
    path: '/docs/blocks/not-found',
    description: 'For addresses the app does not know: a way home, a way back and suggested pages.',
  },
  {
    label: 'Sign in page',
    path: '/docs/blocks/sign-in',
    description: 'Email and password, keep me signed in, and links to reset and sign up.',
  },
  {
    label: 'Sign up page',
    path: '/docs/blocks/sign-up',
    description: 'Name, email, a new password with a strength meter, and the terms.',
  },
  {
    label: 'Reset password page',
    path: '/docs/blocks/reset-password',
    description: 'Ask for a link by email, then choose a new password from it.',
  },
  {
    label: 'Two-factor page',
    path: '/docs/blocks/two-factor',
    description: 'A one-time code from an app or SMS, with a recovery code as the way out.',
  },
  {
    label: 'App shell with a sidebar',
    path: '/docs/blocks/sidebar-shell',
    description: 'A menu down the side that closes to icons, and a bar above your page.',
  },
  {
    label: 'App shell with top navigation',
    path: '/docs/blocks/top-nav-shell',
    description: 'Links across the top that move behind a Menu button on phones.',
  },
  {
    label: 'Dashboard page',
    path: '/docs/blocks/dashboard',
    description: 'Four figures with trends, revenue by month and the latest invoices.',
  },
  {
    label: 'Analytics overview',
    path: '/docs/blocks/analytics-overview',
    description: 'Four figures, visitors per day with a 7, 30 or 90 day range, and visitors by source.',
  },
  {
    label: 'Report chart card',
    path: '/docs/blocks/report-chart-card',
    description: 'A chart in a card with a period select, download, copy as CSV and the total.',
  },
  {
    label: 'Account settings page',
    path: '/docs/blocks/settings',
    description: 'Profile, time zone and email switches, saved together.',
  },
  {
    label: 'Billing page',
    path: '/docs/blocks/billing',
    description: 'The plan, the card on file and past invoices.',
  },
  {
    label: 'Team members page',
    path: '/docs/blocks/team-members',
    description: 'Invite by email, change roles and remove people.',
  },
  {
    label: 'Agent chat page',
    path: '/docs/blocks/agent-chat',
    description: 'Conversations, a thread with reasoning, steps, approval and citations, and the prompt box.',
  },
];

function byLabel(a: DocNavItem, b: DocNavItem): number {
  return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
}

/** Guide page listed first in a component group, ahead of the sorted pages. */
const GROUP_OVERVIEWS: Partial<Record<ComponentGroup, DocNavItem>> = {
  Motion: { label: 'Overview', path: '/docs/motion' },
};

function componentSections(): DocNavSection[] {
  return COMPONENT_GROUPS.map((group) => {
    const overview = GROUP_OVERVIEWS[group];
    const pages = COMPONENT_PAGES.filter((page) => page.group === group)
      .map(({ label, path }) => ({ label, path }))
      .sort(byLabel);
    return { title: group, items: overview ? [overview, ...pages] : pages };
  }).filter((section) => section.items.length > 0);
}

/** The Charts group: its overview, then one page per chart. */
function chartSection(): DocNavSection {
  return {
    title: 'Charts',
    items: [
      { label: 'Overview', path: '/docs/charts' },
      ...CHART_PAGES.map(({ label, path }) => ({ label, path })),
    ],
  };
}

/**
 * Site pages in reading order. Guide sections keep the order written here; component
 * groups are sorted by label. The sidebar, search and previous/next pager all read this.
 */
export const DOC_NAV: DocNavSection[] = [
  {
    title: 'Getting started',
    items: [
      { label: 'Introduction', path: '/docs' },
      { label: 'Installation', path: '/docs/installation' },
    ],
  },
  {
    title: 'Tooling',
    items: [
      { label: 'CLI', path: '/docs/cli' },
      { label: 'MCP server', path: '/docs/mcp' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { label: 'Theming', path: '/docs/theming' },
      { label: 'Typography', path: '/docs/typography' },
      { label: 'Fonts', path: '/docs/fonts' },
      { label: 'Icons', path: '/docs/icons' },
      { label: 'Forms', path: '/docs/forms' },
      { label: 'Loading states', path: '/docs/loading' },
      { label: 'Agent UI', path: '/docs/agent-ui' },
    ],
  },
  ...componentSections().flatMap((section) =>
    section.title === 'Motion' ? [chartSection(), section] : [section],
  ),
  {
    title: 'Blocks',
    items: [
      { label: 'Overview', path: '/docs/blocks' },
      ...BLOCK_PAGES.map(({ label, path }) => ({ label, path })),
    ],
  },
];

/** The label of the page at `path`. An "Overview" goes by its section, which tells it from the others. */
export function docPageName(path: string): string | undefined {
  for (const { title, items } of DOC_NAV) {
    const item = items.find((page) => page.path === path);
    if (item) return item.label === 'Overview' ? title : item.label;
  }
  return undefined;
}

/** Sidebar-only links to files kept in the repository. */
export const DOC_REFERENCE_LINKS: readonly DocNavLink[] = [
  {
    label: 'Changelog',
    href: 'https://github.com/AtulFalle/ng-elemental/blob/master/CHANGELOG.md',
  },
  {
    label: 'Roadmap',
    href: 'https://github.com/AtulFalle/ng-elemental/blob/master/ROADMAP.md',
  },
  {
    label: 'Contributing',
    href: 'https://github.com/AtulFalle/ng-elemental/blob/master/CONTRIBUTING.md',
  },
];

export interface PropDefinition {
  name: string;
  type: string;
  default: string;
  description: string;
}
