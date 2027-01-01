import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  model,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElColorPicker } from '@ng-elemental/ui/color-picker/color-picker';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import { ElSheet } from '@ng-elemental/ui/sheet/sheet';
import { ElStack } from '@ng-elemental/ui/stack/stack';
import { ElThemeService, type ElThemeMode } from '@ng-elemental/ui/theme/theme';
import {
  BRAND_TOKEN_GROUPS,
  BRAND_TOKENS,
  DEFAULT_FONT_SANS,
  PREVIEW_TOKEN_GROUPS,
  type BrandToken,
  type BrandTokenGroup,
} from './brand-tokens';
import { DocsThemeService } from './docs-theme.service';

const HEX = /^#[0-9a-fA-F]{6}$/;

export type ThemeTokenScope = 'preview' | 'all';

interface FontPreset {
  value: string;
  label: string;
  stack: string;
}

/** Fonts every system has, so a pick shows at once without loading a file. */
const FONT_PRESETS: readonly FontPreset[] = [
  { value: 'inter', label: 'Inter (default)', stack: DEFAULT_FONT_SANS },
  {
    value: 'system',
    label: 'System UI',
    stack: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  { value: 'serif', label: 'Serif', stack: "Georgia, 'Times New Roman', serif" },
  {
    value: 'mono',
    label: 'Monospace',
    stack: "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace",
  },
];

@Component({
  selector: 'app-theme-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElChip,
    ElColorPicker,
    ElInput,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSelect,
    ElSelectItem,
    ElSheet,
    ElStack,
  ],
  templateUrl: './theme-panel.html',
  styleUrl: './theme-panel.scss',
})
export class ThemePanel {
  private readonly elTheme = inject(ElThemeService);
  protected readonly docsTheme = inject(DocsThemeService);

  readonly open = model(false);
  protected readonly allCount = BRAND_TOKENS.length;
  protected readonly tokenScope = signal<ThemeTokenScope>('preview');
  protected readonly copied = signal(false);
  private readonly hexDraft = signal<Record<string, string>>({});
  protected readonly fontPresets = FONT_PRESETS;
  /** What is typed in the font field, kept as typed while the applied stack is cleaned. */
  private readonly fontDraft = signal<string | null>(null);

  protected readonly fontPreset = computed(
    () =>
      FONT_PRESETS.find((preset) => preset.stack === this.docsTheme.fontSans())?.value ??
      'custom',
  );

  protected readonly fontText = computed(
    () => this.fontDraft() ?? this.docsTheme.fontSans(),
  );

  protected readonly displayGroups = computed((): readonly BrandTokenGroup[] =>
    this.tokenScope() === 'all' ? BRAND_TOKEN_GROUPS : PREVIEW_TOKEN_GROUPS,
  );

  protected readonly modeLabel = computed(() =>
    this.mode() === 'dark' ? 'dark mode' : 'light mode',
  );

  protected mode(): ElThemeMode {
    return this.elTheme.mode();
  }

  protected setMode(value: string): void {
    this.elTheme.setMode(value === 'dark' ? 'dark' : 'light');
  }

  protected setTokenScope(value: string): void {
    this.tokenScope.set(value === 'all' ? 'all' : 'preview');
  }

  protected colorOf(token: BrandToken): string {
    return this.docsTheme.colorOf(token.name, this.mode());
  }

  protected hexOf(token: BrandToken): string {
    return this.hexDraft()[this.draftKey(token)] ?? this.colorOf(token);
  }

  protected hexId(token: BrandToken): string {
    return `docs-theme-hex-${token.name.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  }

  protected onPicker(token: BrandToken, value: string | null): void {
    if (!value || !HEX.test(value)) {
      return;
    }
    this.clearDraft(token);
    this.commitColor(token, value);
  }

  protected onHex(token: BrandToken, value: string): void {
    const next = value.trim();
    this.hexDraft.update((draft) => ({
      ...draft,
      [this.draftKey(token)]: next,
    }));
    if (!HEX.test(next)) {
      return;
    }
    this.commitColor(token, next.toLowerCase());
  }

  protected onFontPreset(value: string | readonly string[]): void {
    const preset = FONT_PRESETS.find((item) => item.value === value);
    if (!preset) {
      return;
    }
    this.fontDraft.set(null);
    this.docsTheme.setFontSans(preset.stack);
    this.docsTheme.apply();
  }

  protected onFontText(value: string): void {
    this.fontDraft.set(value);
    this.docsTheme.setFontSans(value);
    this.docsTheme.apply();
  }

  protected reset(): void {
    this.hexDraft.set({});
    this.fontDraft.set(null);
    this.docsTheme.reset();
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.docsTheme.toCss());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  private commitColor(token: BrandToken, value: string): void {
    this.docsTheme.setColor(token.name, this.mode(), value);
    this.docsTheme.apply();
  }

  private draftKey(token: BrandToken): string {
    return `${token.name}:${this.mode()}`;
  }

  private clearDraft(token: BrandToken): void {
    const key = this.draftKey(token);
    this.hexDraft.update((draft) => {
      if (!(key in draft)) {
        return draft;
      }
      const next = { ...draft };
      delete next[key];
      return next;
    });
  }
}
