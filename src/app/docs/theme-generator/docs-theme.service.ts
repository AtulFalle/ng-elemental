import { computed, Injectable, signal } from '@angular/core';
import type { ElThemeMode } from '@ng-elemental/ui/theme/theme';
import {
  BRAND_TOKENS,
  cleanFontStack,
  DEFAULT_FONT_SANS,
  defaultPalette,
  toRootOverrideCss,
  type ThemePalette,
} from './brand-tokens';

const STYLE_ID = 'el-docs-custom-theme';
const STORAGE_KEY = 'el-docs-theme';
const FONT_STORAGE_KEY = 'el-docs-theme-font';

@Injectable({ providedIn: 'root' })
export class DocsThemeService {
  readonly draft = signal<ThemePalette>(defaultPalette());
  readonly applied = signal<ThemePalette | null>(null);
  /** The `--el-font-sans` stack being edited; tokens.scss's value until changed. */
  readonly fontSans = signal(DEFAULT_FONT_SANS);
  readonly isCustom = computed(() => this.applied() !== null);

  constructor() {
    this.restore();
  }

  colorOf(name: string, mode: ElThemeMode): string {
    return this.draft()[name]?.[mode] ?? '';
  }

  setColor(name: string, mode: ElThemeMode, value: string): void {
    this.draft.update((palette) => ({
      ...palette,
      [name]: { ...palette[name], [mode]: value },
    }));
  }

  setFontSans(value: string): void {
    this.fontSans.set(cleanFontStack(value) || DEFAULT_FONT_SANS);
  }

  apply(): void {
    const palette = this.draft();
    this.applied.set(palette);
    this.writeStyle(this.toCss());
    this.writeSession(palette);
  }

  reset(): void {
    this.draft.set(defaultPalette());
    this.fontSans.set(DEFAULT_FONT_SANS);
    this.applied.set(null);
    this.removeStyle();
    this.clearSession();
  }

  toCss(): string {
    return toRootOverrideCss(this.draft(), this.fontSans());
  }

  private restore(): void {
    const stored = this.readSession();
    if (!stored) {
      return;
    }

    this.draft.set(stored);
    this.fontSans.set(this.readSessionFont());
    this.applied.set(stored);
    this.writeStyle(this.toCss());
  }

  private writeStyle(css: string): void {
    if (typeof document === 'undefined') {
      return;
    }

    let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }

  private removeStyle(): void {
    if (typeof document === 'undefined') {
      return;
    }

    document.getElementById(STYLE_ID)?.remove();
  }

  private writeSession(palette: ThemePalette): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
    sessionStorage.setItem(FONT_STORAGE_KEY, this.fontSans());
  }

  private clearSession(): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(FONT_STORAGE_KEY);
  }

  private readSessionFont(): string {
    if (typeof sessionStorage === 'undefined') {
      return DEFAULT_FONT_SANS;
    }
    return cleanFontStack(sessionStorage.getItem(FONT_STORAGE_KEY) ?? '') || DEFAULT_FONT_SANS;
  }

  private readSession(): ThemePalette | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return mergePalette(JSON.parse(raw) as unknown);
    } catch {
      return null;
    }
  }
}

function mergePalette(stored: unknown): ThemePalette | null {
  if (!stored || typeof stored !== 'object') {
    return null;
  }

  const source = stored as Record<string, unknown>;
  const next = defaultPalette();

  for (const token of BRAND_TOKENS) {
    const entry = source[token.name];
    if (!entry || typeof entry !== 'object') {
      continue;
    }

    const { light, dark } = entry as { light?: unknown; dark?: unknown };
    if (typeof light === 'string' && typeof dark === 'string') {
      next[token.name] = { light, dark };
    }
  }

  return next;
}
