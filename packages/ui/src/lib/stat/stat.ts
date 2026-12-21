import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconArrowDown, elIconArrowUp, elIconMinus } from '../icon/icons';

export type ElStatTrend = 'up' | 'down' | 'neutral';
export type ElStatSize = 'sm' | 'md' | 'lg';
export type ElStatAppearance = 'plain' | 'outlined';

let nextStatId = 0;

/**
 * Reads the direction from a formatted delta such as `+12.4%`, `-3`,
 * `−0.8 pp`, or `0%`. Unsigned non-zero numbers count as up.
 */
export function statTrendFromDelta(delta: string): ElStatTrend {
  const text = delta.trim();
  if (!text) {
    return 'neutral';
  }
  if (/^[-−–]/.test(text)) {
    return 'down';
  }
  const digits = text.replace(/[^0-9.]/g, '');
  if (digits && Number(digits) === 0) {
    return 'neutral';
  }
  return 'up';
}

@Component({
  selector: 'el-stat',
  imports: [ElIcon],
  templateUrl: './stat.html',
  styleUrl: './stat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    class: 'el-stat',
    '[class.el-stat--sm]': 'size() === "sm"',
    '[class.el-stat--md]': 'size() === "md"',
    '[class.el-stat--lg]': 'size() === "lg"',
    '[class.el-stat--outlined]': 'appearance() === "outlined"',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
})
export class ElStat {
  /** What is measured, e.g. "Monthly revenue". */
  readonly label = input.required<string>();
  /**
   * Formatted value, e.g. "$48,210" or "1.2 s". For markup such as an
   * animated count, leave it empty and project an `[elStatValue]` element.
   */
  readonly value = input<string | number>('');
  /** Formatted change, e.g. "+12.4%". Hidden when empty. */
  readonly delta = input('');
  /** Direction of the change. Read from the sign of `delta` when not set. */
  readonly trend = input<ElStatTrend | ''>('');
  /** Context for the delta, e.g. "vs last month". */
  readonly deltaLabel = input('');
  /** For metrics where lower is better (churn, latency): down is shown as good. */
  readonly invertTrend = input(false, { transform: booleanAttribute });
  readonly size = input<ElStatSize>('md');
  readonly appearance = input<ElStatAppearance>('plain');
  /** Shows placeholders instead of the value and delta. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly labelId = `el-stat-label-${nextStatId++}`;

  protected readonly resolvedTrend = computed<ElStatTrend>(
    () => this.trend() || statTrendFromDelta(this.delta()),
  );

  /** `good`, `bad`, or `neutral`, after applying `invertTrend`. */
  protected readonly tone = computed(() => {
    const trend = this.resolvedTrend();
    if (trend === 'neutral') {
      return 'neutral';
    }
    const good = trend === 'up' ? !this.invertTrend() : this.invertTrend();
    return good ? 'good' : 'bad';
  });

  protected readonly trendIcon = computed(
    () =>
      ({ up: elIconArrowUp, down: elIconArrowDown, neutral: elIconMinus })[
        this.resolvedTrend()
      ],
  );

  protected readonly trendText = computed(
    () =>
      ({ up: 'Up', down: 'Down', neutral: 'No change' })[this.resolvedTrend()],
  );
}
