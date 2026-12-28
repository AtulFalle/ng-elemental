import {
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { cleanFontStack } from '../docs/theme-generator/brand-tokens';

/** `--el-color-primary`, `-on-primary` and `-primary-hover`. Neutral is the theme's own value. */
export const LANDING_COLOURS: Readonly<
  Record<string, readonly [string, string, string]>
> = {
  Blue: [
    'light-dark(#1d4ed8, #93c5fd)',
    'light-dark(#ffffff, #172554)',
    'light-dark(#1e40af, #bfdbfe)',
  ],
  Green: [
    'light-dark(#047857, #6ee7b7)',
    'light-dark(#ffffff, #022c22)',
    'light-dark(#065f46, #a7f3d0)',
  ],
  Orange: [
    'light-dark(#c2410c, #fdba74)',
    'light-dark(#ffffff, #431407)',
    'light-dark(#9a3412, #fed7aa)',
  ],
};

/** `--el-radius-xs`, `-sm`, `-md` and `-lg`. Default is the theme's own value. */
const RADII: Readonly<Record<string, readonly string[]>> = {
  Square: ['0.125rem', '0.125rem', '0.25rem', '0.25rem'],
  Round: ['0.625rem', '0.875rem', '1.125rem', '1.5rem'],
};

/** `--el-space-1` to `--el-space-8`, the density steps in tokens.scss. Comfortable is the theme's own value. */
const DENSITY: Readonly<Record<string, readonly string[]>> = {
  Compact: ['0.1875rem', '0.375rem', '0.5rem', '0.75rem', '1rem', '1.125rem', '1.5rem'],
  Spacious: ['0.3125rem', '0.625rem', '1rem', '1.25rem', '1.5rem', '1.875rem', '2.5rem'],
};
const SPACE_STEPS = [1, 2, 3, 4, 5, 6, 8] as const;

const SYSTEM_FONT = 'ui-sans-serif, system-ui, sans-serif';

export type LandingFont = 'Inter' | 'System' | 'Custom';

/**
 * The home page's theme playground. Every choice is a CSS variable on the root element,
 * so the whole page follows it, overlays included. Leaving the page removes them.
 */
@Injectable()
export class LandingTheme {
  private readonly document = inject(DOCUMENT);

  readonly colours = ['Neutral', ...Object.keys(LANDING_COLOURS)];
  readonly radii = ['Square', 'Default', 'Round'];
  readonly densities = ['Compact', 'Comfortable', 'Spacious'];
  readonly fonts: readonly LandingFont[] = ['Inter', 'System', 'Custom'];

  readonly colour = signal('Neutral');
  readonly radius = signal('Default');
  readonly density = signal('Comfortable');
  readonly font = signal<LandingFont>('Inter');
  /** The stack used when `font` is Custom. Any font installed on the reader's device works. */
  readonly customFont = signal('Georgia, serif');

  /** The variables that differ from the theme, in the order the CSS snippet lists them. */
  readonly overrides = computed<readonly (readonly [string, string])[]>(() => {
    const vars: (readonly [string, string])[] = [];
    const colour = LANDING_COLOURS[this.colour()];
    if (colour) {
      vars.push(
        ['--el-color-primary', colour[0]],
        ['--el-color-on-primary', colour[1]],
        ['--el-color-primary-hover', colour[2]],
      );
    }
    const radii = RADII[this.radius()];
    if (radii) {
      ['xs', 'sm', 'md', 'lg'].forEach((size, i) =>
        vars.push([`--el-radius-${size}`, radii[i]]),
      );
    }
    const space = DENSITY[this.density()];
    if (space) {
      SPACE_STEPS.forEach((step, i) => vars.push([`--el-space-${step}`, space[i]]));
    }
    const font = this.fontStack();
    if (font) {
      vars.push(['--el-font-sans', font]);
    }
    return vars;
  });

  readonly css = computed(() => {
    const lines = this.overrides().map(([name, value]) => `  ${name}: ${value};`);
    return lines.length
      ? `:root {\n${lines.join('\n')}\n}`
      : '/* The default theme. Pick a colour, radius, density or font. */';
  });

  private applied: readonly string[] = [];

  constructor() {
    effect(() => this.apply(this.overrides()));
    inject(DestroyRef).onDestroy(() => this.apply([]));
  }

  reset(): void {
    this.colour.set('Neutral');
    this.radius.set('Default');
    this.density.set('Comfortable');
    this.font.set('Inter');
  }

  private fontStack(): string {
    switch (this.font()) {
      case 'System':
        return SYSTEM_FONT;
      case 'Custom': {
        const stack = cleanFontStack(this.customFont());
        return stack ? `${stack}, ${SYSTEM_FONT}` : SYSTEM_FONT;
      }
      default:
        return '';
    }
  }

  private apply(vars: readonly (readonly [string, string])[]): void {
    const style = this.document.documentElement?.style;
    if (!style) {
      return;
    }
    for (const name of this.applied) {
      style.removeProperty(name);
    }
    for (const [name, value] of vars) {
      style.setProperty(name, value);
    }
    this.applied = vars.map(([name]) => name);
  }
}
