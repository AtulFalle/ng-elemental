import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  inject,
  Injector,
  input,
  LOCALE_ID,
  model,
  signal,
} from '@angular/core';
import { ElBreadcrumb } from '../../breadcrumb/breadcrumb';
import { ElBreadcrumbItem } from '../../breadcrumb/breadcrumb-item';
import { ElMotion } from '../../motion/reduced-motion';
import { ElChart, type ElChartDrillEvent } from './chart';

/** One level opened in a drill path: the category's label and its row in the level above. */
export interface ElChartDrillLevel {
  /** The category that was opened, as shown in the breadcrumb: "North". */
  readonly label: string;
  /** Index of that category's row in the data of the level above, where focus returns on the way back. */
  readonly index: number;
}

/**
 * Wraps a drillable `el-chart`: keeps the path of opened categories, shows
 * it as a breadcrumb that goes back up, moves focus to the new level after a
 * drill and back to the category on the way up, and plays a short zoom in or
 * out between levels (none under reduced motion). The app reads `path` and
 * gives the chart the rows of the current level.
 */
@Component({
  selector: 'el-chart-drill',
  imports: [ElBreadcrumb, ElBreadcrumbItem],
  templateUrl: './chart-drill.html',
  styleUrl: './chart-drill.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart-drill',
    '[class.el-chart-drill--in]': 'phase() === "in"',
    '[class.el-chart-drill--out]': 'phase() === "out"',
    '[style.--el-chart-drill-origin]': 'origin()',
  },
})
export class ElChartDrill {
  /** Name of the top level, the first crumb: "All regions". */
  readonly rootLabel = input('All');
  /** Names the breadcrumb for screen readers. */
  readonly label = input('Chart level');
  /** The opened categories, top first. Empty at the top level. Works with `[(path)]`; set it to open a level from code. */
  readonly path = model<readonly ElChartDrillLevel[]>([]);

  private readonly chart = contentChild(ElChart);
  private readonly motion = inject(ElMotion);
  private readonly injector = inject(Injector);
  private readonly locale = inject(LOCALE_ID);

  /** The zoom between levels: `in` after a drill, `out` on the way back, `idle` otherwise. */
  protected readonly phase = signal<'idle' | 'in' | 'out'>('idle');
  /** Horizontal origin of the zoom, at the category that was opened or returned to. */
  protected readonly origin = signal('50%');
  protected readonly announcement = signal('');

  protected readonly crumbs = computed(() => [
    this.rootLabel(),
    ...this.path().map((level) => level.label),
  ]);

  constructor() {
    effect((onCleanup) => {
      const chart = this.chart();
      if (!chart) {
        return;
      }
      const subscription = chart.drillDown.subscribe((event) =>
        this.open(event),
      );
      onCleanup(() => subscription.unsubscribe());
    });
  }

  /** Keeps the first `depth` levels: 0 goes back to the top. Focus returns to the category that was left. */
  goTo(depth: number): void {
    const levels = this.path();
    if (depth < 0 || depth >= levels.length) {
      return;
    }
    const left = levels[depth];
    const rows = this.chart()?.data().length ?? 0;
    this.path.set(levels.slice(0, depth));
    this.play('out', left.index, rows);
    this.afterChange(() => {
      const chart = this.chart();
      chart?.focusRow(left.index, false);
      this.announcement.set(
        `Back to ${this.crumbs()[depth]}. ${left.label} focused.`,
      );
    });
  }

  protected onCrumbClick(event: MouseEvent, depth: number): void {
    // Only the crumb's button goes back, not the separator next to it.
    if ((event.target as Element | null)?.closest?.('button')) {
      this.goTo(depth);
    }
  }

  private open(event: ElChartDrillEvent): void {
    const label = this.labelOf(event.x);
    const rows = this.chart()?.data().length ?? 0;
    this.path.update((levels) => [...levels, { label, index: event.index }]);
    this.play('in', event.index, rows);
    this.afterChange(() => {
      const chart = this.chart();
      chart?.focusRow(0, false);
      const count = chart?.data().length ?? 0;
      this.announcement.set(
        `${label} opened, ${count} ${count === 1 ? 'row' : 'rows'}.`,
      );
    });
  }

  /** Starts the zoom from row `index` of `rows`; under reduced motion the level swaps at once. */
  private play(phase: 'in' | 'out', index: number, rows: number): void {
    if (this.motion.reduced()) {
      this.phase.set('idle');
      return;
    }
    const share = rows > 0 ? ((index + 0.5) / rows) * 100 : 50;
    this.origin.set(`${Math.round(share * 10) / 10}%`);
    // Back to idle first, so a second drill during the zoom starts it again.
    this.phase.set('idle');
    this.afterChange(() => this.phase.set(phase));
  }

  /** Runs `then` once the new level has rendered. */
  private afterChange(then: () => void): void {
    afterNextRender(then, { injector: this.injector });
  }

  protected onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName.includes('el-chart-drill-')) {
      this.phase.set('idle');
    }
  }

  private labelOf(x: ElChartDrillEvent['x']): string {
    if (x instanceof Date) {
      return new Intl.DateTimeFormat(this.locale, {
        dateStyle: 'medium',
      }).format(x);
    }
    return x === null || x === undefined ? '' : String(x);
  }
}
