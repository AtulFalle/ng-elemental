import {
  computed,
  inject,
  signal,
  type ElementRef,
  type Signal,
} from '@angular/core';
import { elInViewport } from '../../motion/in-viewport';
import { elRafLoop, type ElRafLoop } from '../../motion/raf-loop';
import { ElMotion } from '../../motion/reduced-motion';
import type { ElChartStackSpan } from '../core/scale';
import type { ElChartDatum } from './chart-types';
import {
  easeOut,
  parseDuration,
  sameRows,
  tweenDomain,
  tweenRows,
  type ChartTween,
} from './chart-tween';

type Stacks = (ElChartStackSpan | null)[][] | null;

/** What the enter and update animations read from the chart. */
export interface ChartUpdateHost {
  readonly host: ElementRef<HTMLElement>;
  readonly animate: () => boolean;
  readonly xKey: () => string;
  readonly log: () => boolean;
  /** The rows of `data` on screen. */
  readonly inView: (data: readonly ElChartDatum[]) => readonly ElChartDatum[];
  readonly stacksOf: (rows: readonly ElChartDatum[]) => Stacks;
  readonly domainOf: (
    rows: readonly ElChartDatum[],
    stacks: Stacks,
  ) => [number, number];
  readonly domain2Of: (
    rows: readonly ElChartDatum[],
    stacks: Stacks,
  ) => [number, number];
}

/**
 * The enter animation of `el-chart`, once it is first seen, and the update
 * that moves the marks to new data. Create it in an injection context.
 */
export class ChartUpdate {
  private readonly motion = inject(ElMotion);
  /** True once a fifth of the chart has been on screen. */
  private readonly seen: Signal<boolean>;
  /** Set when the enter animation has run or was skipped, so it never runs again. */
  private readonly entered = signal(false);

  /** The update in progress, if any. */
  readonly tween = signal<ChartTween | null>(null);
  /** How far the update has gone, eased, from 0 to 1. */
  readonly progress = signal(0);
  private elapsed = 0;
  private duration = 0;
  /** The data drawn before the latest change. */
  private lastData: readonly ElChartDatum[] | null = null;
  /** True while any part of the chart is on screen. */
  readonly onScreen: Signal<boolean>;
  private readonly loop: ElRafLoop;

  constructor(private readonly chart: ChartUpdateHost) {
    this.seen = elInViewport(chart.host, { once: true, threshold: 0.2 });
    this.onScreen = elInViewport(chart.host);
    this.loop = elRafLoop((dt) => this.step(dt), {
      host: chart.host,
      autoStart: false,
    });
  }

  /**
   * The enter animation: `pending` hides the marks until the chart is seen,
   * `entering` runs it, `done` draws the final state. Reduced motion, the
   * server and `animate=false` go straight to `done`.
   */
  readonly enter = computed<'pending' | 'entering' | 'done'>(() => {
    if (this.entered() || !this.chart.animate() || this.motion.reduced()) {
      return 'done';
    }
    return this.seen() ? 'entering' : 'pending';
  });

  /** The host animation that marks the end of the enter animation. */
  onAnimationEnd(event: AnimationEvent): void {
    // Encapsulated styles prefix keyframe names, so match the end of the name.
    if (
      event.target === this.chart.host.nativeElement &&
      event.animationName.endsWith('el-chart-entered')
    ) {
      this.entered.set(true);
    }
  }

  /**
   * After the enter animation, new data moves the marks from where they are
   * to their new values over `--el-duration-slower`. A change during an update
   * starts from the shapes on screen. Rows that differ in number or x values,
   * reduced motion, `animate=false` and a chart off screen draw at once.
   */
  onData(data: readonly ElChartDatum[]): void {
    const chart = this.chart;
    const before = this.lastData;
    this.lastData = data;
    const running = this.tween();
    const duration =
      before &&
      this.entered() &&
      chart.animate() &&
      !this.motion.reduced() &&
      this.onScreen()
        ? this.updateDuration()
        : 0;
    if (
      !before ||
      !duration ||
      chart.host.nativeElement.ownerDocument.visibilityState === 'hidden' ||
      !sameRows(before, data, chart.xKey())
    ) {
      this.end();
      return;
    }
    const t = this.progress();
    // Where the marks and axes are now: mid-update, or the old data at rest.
    const from = running
      ? tweenRows(running.from, running.to, t, chart.xKey())
      : before;
    const rows = chart.inView(before);
    const stacks = chart.stacksOf(rows);
    const domain = running
      ? tweenDomain(
          running.domain,
          chart.domainOf(rows, stacks),
          t,
          chart.log(),
        )
      : chart.domainOf(rows, stacks);
    const domain2 = running
      ? tweenDomain(running.domain2, chart.domain2Of(rows, stacks), t, false)
      : chart.domain2Of(rows, stacks);
    this.elapsed = 0;
    this.duration = duration;
    this.progress.set(0);
    this.tween.set({ from, to: data, domain, domain2 });
    this.loop.start();
  }

  /** `--el-duration-slower` times `--el-motion-scale`, in milliseconds. */
  private updateDuration(): number {
    const style = getComputedStyle(this.chart.host.nativeElement);
    const base =
      parseDuration(style.getPropertyValue('--el-duration-slower')) ?? 700;
    const scale = parseFloat(style.getPropertyValue('--el-motion-scale'));
    return Math.max(0, base * (Number.isFinite(scale) ? scale : 1));
  }

  private step(dt: number): void {
    if (!this.tween()) {
      this.loop.stop();
      return;
    }
    this.elapsed += dt;
    const t = Math.min(1, this.elapsed / this.duration);
    if (t >= 1) {
      this.end();
      return;
    }
    this.progress.set(easeOut(t));
  }

  /** Draws the new data as it is, ending any update. */
  end(): void {
    this.loop.stop();
    this.tween.set(null);
    this.progress.set(0);
  }
}
