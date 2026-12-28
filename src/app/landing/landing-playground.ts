import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChart, type ElChartSeries } from '@ng-elemental/ui/charts/chart/chart';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElThemeService } from '@ng-elemental/ui/theme/theme';
import { CodeBlock } from '../docs/ui/code-block';
import { type LandingFont, LandingTheme } from './landing-theme';

/** "Make it look like your product": the theme playground. Its choices restyle the whole page. */
@Component({
  selector: 'app-landing-playground',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    ElBadge,
    ElButton,
    ElChart,
    ElInput,
    ElLabel,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSlideToggle,
  ],
  templateUrl: './landing-playground.html',
  styleUrl: './landing-playground.scss',
})
export class LandingPlayground {
  protected readonly theme = inject(LandingTheme);
  private readonly mode = inject(ElThemeService);

  protected readonly dark = computed(() => this.mode.mode() === 'dark');

  /** Seats sold per quarter (sample data). */
  protected readonly quarters = [
    { quarter: 'Q1', seats: 120 },
    { quarter: 'Q2', seats: 164 },
    { quarter: 'Q3', seats: 151 },
    { quarter: 'Q4', seats: 198 },
  ];
  protected readonly seats: readonly ElChartSeries[] = [
    { key: 'seats', label: 'Seats', color: 'var(--el-color-primary)' },
  ];

  protected setMode(value: string): void {
    this.mode.setMode(value === 'Dark' ? 'dark' : 'light');
  }

  protected setFont(value: string): void {
    if ((this.theme.fonts as readonly string[]).includes(value)) {
      this.theme.font.set(value as LandingFont);
    }
  }
}
