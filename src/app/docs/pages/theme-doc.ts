import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElThemeService } from '@ng-elemental/ui/theme/theme';
import { COLOR_TOKENS, DENSITY_TOKENS } from '../theme-tokens';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { TokensTable } from '../ui/tokens-table';

@Component({
  selector: 'app-theme-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, CodeBlock, DocsExample, TokensTable],
  templateUrl: './theme-doc.html',
  styleUrls: ['./page.scss', './guide.scss'],
})
export class ThemeDocPage {
  private readonly theme = inject(ElThemeService);

  protected readonly colorTokens = COLOR_TOKENS;
  protected readonly densityTokens = DENSITY_TOKENS;

  protected readonly brandCode = `// src/app/ui/theme/tokens.scss, BRAND block
:root {
  --el-color-primary: light-dark(#0f172a, #f8fafc);
  --el-color-on-primary: light-dark(#f8fafc, #0f172a);
  --el-color-error: light-dark(#ef4444, #7f1d1d);
  --el-color-surface: light-dark(#ffffff, #000000);
  --el-color-on-surface: light-dark(#000000, #ffffff);
  --el-color-outline: light-dark(#94a3b8, #64748b);
}`;

  protected readonly scopedOverrideCode = `.checkout-panel {
  --el-color-primary: light-dark(#047857, #34d399);
  --el-color-on-primary: light-dark(#ffffff, #022c22);
}`;

  protected readonly scopedTemplateCode = `<section class="checkout-panel">
  <el-button variant="primary">Pay €120.00</el-button>
  <el-button variant="ghost">Back to cart</el-button>
</section>`;

  protected readonly provideThemeCode = `// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideElTheme } from './ui/theme/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideElTheme({ mode: 'dark' })],
};`;

  protected readonly runtimeThemeCode = `// src/app/appearance-settings.ts
import { Component, computed, inject } from '@angular/core';
import { ElSlideToggle } from './ui/slide-toggle/slide-toggle';
import { ElThemeService } from './ui/theme/theme';

@Component({
  selector: 'app-appearance-settings',
  imports: [ElSlideToggle],
  template: \`<el-slide-toggle [checked]="dark()" (checkedChange)="setDark($event)">
    Dark mode
  </el-slide-toggle>\`,
})
export class AppearanceSettings {
  private readonly theme = inject(ElThemeService);
  protected readonly dark = computed(() => this.theme.mode() === 'dark');

  protected setDark(on: boolean): void {
    this.theme.setMode(on ? 'dark' : 'light');
  }
}`;

  protected readonly darkModeCode = `<!-- src/index.html -->
<html lang="en" data-el-theme="dark">`;

  protected readonly toggleExampleCode = `<el-button variant="primary" (click)="toggleMode()">
  Switch to {{ isDark() ? 'light' : 'dark' }} mode
</el-button>
<el-button variant="secondary">Save draft</el-button>
<el-button variant="ghost">Cancel</el-button>`;

  protected readonly systemCode = `// src/app/follow-system-theme.ts
import { DestroyRef, inject } from '@angular/core';
import { ElThemeService } from './ui/theme/theme';

export function followSystemTheme(): void {
  const theme = inject(ElThemeService);
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (): void => theme.setMode(query.matches ? 'dark' : 'light');

  apply();
  query.addEventListener('change', apply);
  inject(DestroyRef).onDestroy(() => query.removeEventListener('change', apply));
}

// Call it once from your root component's constructor.`;

  protected isDark(): boolean {
    return this.theme.mode() === 'dark';
  }

  protected toggleMode(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }
}
