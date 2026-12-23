export interface BrandToken {
  readonly name: string;
  readonly label: string;
  readonly description: string;
  readonly light: string;
  readonly dark: string;
  readonly preview?: boolean;
}

export interface BrandTokenGroup {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly tokens: readonly BrandToken[];
}

export type ThemePalette = Record<string, { light: string; dark: string }>;

/** Colors wired to the panel preview — one row per visible change. */
export const PREVIEW_TOKEN_GROUPS: readonly BrandTokenGroup[] = [
  {
    id: 'primary-action',
    label: 'Primary action',
    description: 'The Primary button, and the Ghost button text',
    tokens: [
      {
        name: '--el-color-primary',
        label: 'Fill',
        description: 'Primary button background and ghost button label',
        light: '#1f1f1f',
        dark: '#f5f5f5',
        preview: true,
      },
      {
        name: '--el-color-on-primary',
        label: 'Label',
        description: 'Text and icons on the primary button',
        light: '#fafafa',
        dark: '#1a1a1a',
        preview: true,
      },
    ],
  },
  {
    id: 'quiet-action',
    label: 'Quiet action',
    description: 'The Secondary button in the preview',
    tokens: [
      {
        name: '--el-color-surface-container-high',
        label: 'Fill',
        description: 'Secondary button background. A surface token, not --el-color-secondary',
        light: '#ededed',
        dark: '#262626',
        preview: true,
      },
      {
        name: '--el-color-on-surface',
        label: 'Label',
        description: 'Secondary button text and default body copy',
        light: '#171717',
        dark: '#fafafa',
        preview: true,
      },
    ],
  },
  {
    id: 'ghost-action',
    label: 'Ghost action',
    description: 'Hover state for the Ghost button',
    tokens: [
      {
        name: '--el-color-primary-container',
        label: 'Hover fill',
        description: 'Ghost button background on hover',
        light: '#f5f5f5',
        dark: '#262626',
        preview: true,
      },
    ],
  },
  {
    id: 'chip',
    label: 'Chip',
    description: 'The outlined Chip in the preview',
    tokens: [
      {
        name: '--el-color-on-surface-variant',
        label: 'Label',
        description: 'Chip text and other muted labels',
        light: '#666666',
        dark: '#a3a3a3',
        preview: true,
      },
      {
        name: '--el-color-outline-variant',
        label: 'Border',
        description: 'Chip outline, card borders, and dividers',
        light: '#e5e5e5',
        dark: '#2b2b2b',
        preview: true,
      },
    ],
  },
  {
    id: 'canvas',
    label: 'Preview canvas',
    description: 'Background behind the preview buttons',
    tokens: [
      {
        name: '--el-color-surface-container',
        label: 'Fill',
        description: 'Preview panel, cards, and grouped surfaces',
        light: '#f5f5f5',
        dark: '#1c1c1c',
        preview: true,
      },
    ],
  },
];

export const BRAND_TOKEN_GROUPS: readonly BrandTokenGroup[] = [
  {
    id: 'primary',
    label: 'Primary',
    description: 'Your brand colour. The most visible change',
    tokens: [
      {
        name: '--el-color-primary',
        label: 'Primary',
        description: 'Primary buttons, ghost text, links, and focus rings',
        light: '#1f1f1f',
        dark: '#f5f5f5',
        preview: true,
      },
      {
        name: '--el-color-on-primary',
        label: 'On primary',
        description: 'Text and icons placed on primary fills',
        light: '#fafafa',
        dark: '#1a1a1a',
        preview: true,
      },
      {
        name: '--el-color-primary-container',
        label: 'Primary container',
        description: 'Ghost hover, selected chips, and soft primary tints',
        light: '#f5f5f5',
        dark: '#262626',
        preview: true,
      },
      {
        name: '--el-color-on-primary-container',
        label: 'On primary container',
        description: 'Text on primary container backgrounds',
        light: '#171717',
        dark: '#fafafa',
      },
    ],
  },
  {
    id: 'secondary',
    label: 'Secondary',
    description: 'The container pair colours selected chips, segmented buttons, badges, and selected list, tree and nav rows. The Secondary button uses surface tokens instead',
    tokens: [
      {
        name: '--el-color-secondary',
        label: 'Secondary',
        description: 'Not read by any component. Kept for your own styles',
        light: '#f5f5f5',
        dark: '#262626',
      },
      {
        name: '--el-color-on-secondary',
        label: 'On secondary',
        description: 'Not read by any component. Kept for your own styles',
        light: '#171717',
        dark: '#fafafa',
      },
      {
        name: '--el-color-secondary-container',
        label: 'Secondary container',
        description: 'Selected chip, segmented button, badge, and selected rows',
        light: '#f2f2f2',
        dark: '#262626',
      },
      {
        name: '--el-color-on-secondary-container',
        label: 'On secondary container',
        description: 'Text and icons on the secondary container',
        light: '#171717',
        dark: '#fafafa',
      },
    ],
  },
  {
    id: 'tertiary',
    label: 'Tertiary',
    description: 'No component reads these. Kept for your own styles',
    tokens: [
      {
        name: '--el-color-tertiary',
        label: 'Tertiary',
        description: 'Not read by any component',
        light: '#f5f5f5',
        dark: '#262626',
      },
      {
        name: '--el-color-on-tertiary',
        label: 'On tertiary',
        description: 'Not read by any component',
        light: '#171717',
        dark: '#fafafa',
      },
      {
        name: '--el-color-tertiary-container',
        label: 'Tertiary container',
        description: 'Not read by any component',
        light: '#ebebeb',
        dark: '#333333',
      },
      {
        name: '--el-color-on-tertiary-container',
        label: 'On tertiary container',
        description: 'Not read by any component',
        light: '#171717',
        dark: '#fafafa',
      },
    ],
  },
  {
    id: 'error',
    label: 'Error',
    description: 'Destructive actions, alerts, and invalid fields',
    tokens: [
      {
        name: '--el-color-error',
        label: 'Error',
        description: 'Destructive buttons, error borders, and alert fills',
        light: '#dc2626',
        dark: '#f87171',
      },
      {
        name: '--el-color-on-error',
        label: 'On error',
        description: 'Text and icons on error fills',
        light: '#ffffff',
        dark: '#450a0a',
      },
      {
        name: '--el-color-error-container',
        label: 'Error container',
        description: 'Soft error backgrounds and inline messages',
        light: '#fee2e2',
        dark: '#7f1d1d',
      },
      {
        name: '--el-color-on-error-container',
        label: 'On error container',
        description: 'Text on error container backgrounds',
        light: '#7f1d1d',
        dark: '#fee2e2',
      },
    ],
  },
  {
    id: 'surface',
    label: 'Surfaces',
    description: 'Page backgrounds, cards, and elevation steps',
    tokens: [
      {
        name: '--el-color-surface',
        label: 'Surface',
        description: 'App background and sheet/dialog panels',
        light: '#ffffff',
        dark: '#0a0a0a',
      },
      {
        name: '--el-color-on-surface',
        label: 'On surface',
        description: 'Default body text and secondary button labels',
        light: '#171717',
        dark: '#fafafa',
        preview: true,
      },
      {
        name: '--el-color-on-surface-variant',
        label: 'On surface variant',
        description: 'Muted text, placeholders, and chip labels',
        light: '#666666',
        dark: '#a3a3a3',
        preview: true,
      },
      {
        name: '--el-color-surface-container',
        label: 'Surface container',
        description: 'Cards, preview panels, and grouped blocks',
        light: '#f5f5f5',
        dark: '#1c1c1c',
        preview: true,
      },
      {
        name: '--el-color-surface-container-low',
        label: 'Surface container low',
        description: 'Recessed panels and subtle background steps',
        light: '#fafafa',
        dark: '#121212',
      },
      {
        name: '--el-color-surface-container-high',
        label: 'Surface container high',
        description: 'Secondary button fill and raised cards',
        light: '#ededed',
        dark: '#262626',
      },
      {
        name: '--el-color-surface-container-highest',
        label: 'Surface container highest',
        description: 'Secondary button hover and highest elevation',
        light: '#e0e0e0',
        dark: '#333333',
        preview: true,
      },
    ],
  },
  {
    id: 'outline',
    label: 'Outlines',
    description: 'Borders, dividers, and input chrome',
    tokens: [
      {
        name: '--el-color-outline',
        label: 'Outline',
        description: 'Input outlines and other controls that need 3:1 contrast',
        light: '#8c8c8c',
        dark: '#737373',
        preview: true,
      },
      {
        name: '--el-color-outline-variant',
        label: 'Outline variant',
        description: 'Borders of cards, chips, dialogs, and dividers',
        light: '#e5e5e5',
        dark: '#2b2b2b',
      },
    ],
  },
  {
    id: 'inverse',
    label: 'Inverse',
    description: 'High-contrast overlays, snackbars, and tooltips',
    tokens: [
      {
        name: '--el-color-inverse-surface',
        label: 'Inverse surface',
        description: 'Dark overlays on light UI (and the reverse in dark mode)',
        light: '#1f1f1f',
        dark: '#f5f5f5',
      },
      {
        name: '--el-color-inverse-on-surface',
        label: 'Inverse on surface',
        description: 'Text on inverse surfaces',
        light: '#fafafa',
        dark: '#171717',
      },
      {
        name: '--el-color-inverse-primary',
        label: 'Inverse primary',
        description: 'Primary accents on inverse surfaces',
        light: '#fafafa',
        dark: '#171717',
      },
    ],
  },
];

export const BRAND_TOKENS: readonly BrandToken[] = BRAND_TOKEN_GROUPS.flatMap(
  (group) => group.tokens,
);

export function defaultPalette(): ThemePalette {
  return Object.fromEntries(
    BRAND_TOKENS.map((token) => [token.name, { light: token.light, dark: token.dark }]),
  );
}

/** The `--el-font-sans` value in tokens.scss. */
export const DEFAULT_FONT_SANS = "'Inter', ui-sans-serif, system-ui, sans-serif";

/**
 * Keeps a typed font stack inside its declaration: drops characters that
 * would end it (`;`, braces, angle brackets) and collapses whitespace.
 */
export function cleanFontStack(value: string): string {
  return value.replace(/[;{}<>\\]/g, '').replace(/\s+/g, ' ').trim();
}

export function toRootOverrideCss(
  palette: ThemePalette,
  fontSans: string = DEFAULT_FONT_SANS,
): string {
  const lines = BRAND_TOKENS.map((token) => {
    const pair = palette[token.name] ?? { light: token.light, dark: token.dark };
    return `  ${token.name}: light-dark(${pair.light}, ${pair.dark});`;
  });
  const font = cleanFontStack(fontSans);
  if (font && font !== DEFAULT_FONT_SANS) {
    lines.push(`  --el-font-sans: ${font};`);
  }
  return `/* Paste after @use of tokens.scss */\n:root {\n${lines.join('\n')}\n}\n`;
}
