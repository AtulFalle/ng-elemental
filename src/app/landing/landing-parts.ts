import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElNotFoundBlock } from '@ng-elemental/ui/block/not-found/not-found';
import { ElButton } from '@ng-elemental/ui/button/button';
import type { ElChartType } from '@ng-elemental/ui/charts/chart/chart';
import { ElSparkline } from '@ng-elemental/ui/charts/sparkline/sparkline';
import { ElLoader } from '@ng-elemental/ui/loader/loader';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { BRAND_TOKENS } from '../docs/theme-generator/brand-tokens';
import { BLOCK_PAGES, CHART_PAGES, COMPONENT_GROUPS, COMPONENT_PAGES } from '../docs/nav';
import { LandingScaled } from './landing-scaled';
import { LANDING_COLOURS, LandingTheme } from './landing-theme';

/** `ElChartType` in packages/ui/src/lib/charts/chart/chart.ts. */
export const CHART_TYPES = ['bar', 'line', 'area'] as const satisfies readonly ElChartType[];
/** The commands in packages/cli/src/lib/cli.ts. */
export const CLI_COMMANDS = ['init', 'add', 'update', 'list', 'verify'] as const;

const components = COMPONENT_PAGES.filter((page) => page.group !== 'Motion');
const groups = COMPONENT_GROUPS.filter(
  (group) => group !== 'Motion' && components.some((page) => page.group === group),
);
const motion = COMPONENT_PAGES.filter((page) => page.group === 'Motion');

/** "One system, six parts": a tile per part, each with a small live demo and one counted fact. */
@Component({
  selector: 'app-landing-parts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBadge,
    ElButton,
    ElLoader,
    ElNotFoundBlock,
    ElShinyText,
    ElSlideToggle,
    ElSparkline,
    LandingScaled,
  ],
  templateUrl: './landing-parts.html',
  styleUrl: './landing-parts.scss',
})
export class LandingParts {
  protected readonly theme = inject(LandingTheme);

  protected readonly componentCount = components.length;
  protected readonly groupCount = groups.length;
  protected readonly motionCount = motion.length;
  protected readonly chartTypes = CHART_TYPES.length;
  protected readonly chartCount = CHART_PAGES.length;
  protected readonly blockCount = BLOCK_PAGES.length;
  protected readonly tokenCount = BRAND_TOKENS.length;
  protected readonly commandCount = CLI_COMMANDS.length;
  protected readonly commands = CLI_COMMANDS.join(', ');

  protected readonly swatch = (name: string) =>
    LANDING_COLOURS[name]?.[0] ?? 'var(--el-color-on-surface)';

  /** Invoices paid per month (sample data). */
  protected readonly paid = [14, 18, 16, 21, 19, 24, 23, 27];
}
