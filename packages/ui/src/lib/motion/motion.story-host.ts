import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { elInViewport, ElMotion, elRafLoop, splitText } from './motion';

const DURATIONS = ['instant', 'fast', 'normal', 'slow', 'slower'] as const;

const CURVES: readonly { name: string; points: string }[] = [
  { name: 'standard', points: 'M0,100 C20,100 0,0 100,0' },
  { name: 'emphasized', points: 'M0,100 C30,100 0,0 100,0' },
  { name: 'decelerate', points: 'M0,100 C0,100 0,0 100,0' },
  { name: 'accelerate', points: 'M0,100 C30,100 100,0 100,0' },
];

// Same samples as --el-ease-spring in tokens.scss.
const SPRING = [
  0, 0.103, 0.331, 0.589, 0.815, 0.98, 1.079, 1.122, 1.123, 1.101, 1.069, 1.038,
  1.012, 0.996, 0.987, 0.984, 0.986, 0.989, 0.993, 0.997, 1,
];

/** Plots each easing token and plays each duration token. */
@Component({
  selector: 'el-motion-demo-tokens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="el-motion-demo" aria-labelledby="el-motion-demo-durations">
      <div class="el-motion-demo__head">
        <h3 class="el-motion-demo__title" id="el-motion-demo-durations">
          Durations
        </h3>
        <button
          type="button"
          class="el-motion-demo__button"
          (click)="played.set(!played())"
        >
          {{ played() ? 'Reset' : 'Play' }}
        </button>
      </div>
      @for (name of durations; track name) {
        <div class="el-motion-demo__row">
          <code class="el-motion-demo__label">--el-duration-{{ name }}</code>
          <div class="el-motion-demo__track">
            <span
              class="el-motion-demo__dot"
              [class.el-motion-demo__dot--end]="played()"
              [style.transition-duration]="
                'calc(var(--el-duration-' + name + ') * var(--el-motion-scale))'
              "
            ></span>
          </div>
          <span class="el-motion-demo__value" data-testid="duration-value">{{
            value('--el-duration-' + name)
          }}</span>
        </div>
      }
    </section>
    <section class="el-motion-demo" aria-labelledby="el-motion-demo-easing">
      <h3 class="el-motion-demo__title" id="el-motion-demo-easing">Easing</h3>
      <div class="el-motion-demo__curves">
        @for (curve of curves; track curve.name) {
          <figure class="el-motion-demo__curve">
            <svg
              viewBox="-10 -30 120 140"
              aria-hidden="true"
              class="el-motion-demo__plot"
            >
              <rect
                x="0"
                y="0"
                width="100"
                height="100"
                class="el-motion-demo__frame"
              />
              <path [attr.d]="curve.points" class="el-motion-demo__line" />
            </svg>
            <figcaption>
              <code>--el-ease-{{ curve.name }}</code>
            </figcaption>
          </figure>
        }
        <figure class="el-motion-demo__curve">
          <svg
            viewBox="-10 -30 120 140"
            aria-hidden="true"
            class="el-motion-demo__plot"
          >
            <rect
              x="0"
              y="0"
              width="100"
              height="100"
              class="el-motion-demo__frame"
            />
            <polyline
              [attr.points]="springPoints"
              class="el-motion-demo__line"
            />
          </svg>
          <figcaption><code>--el-ease-spring</code></figcaption>
        </figure>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-6);
      max-width: 40rem;
      font-family: var(--el-font-sans);
      color: var(--el-color-on-surface);
    }

    .el-motion-demo {
      display: grid;
      gap: var(--el-space-2);
    }

    .el-motion-demo__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .el-motion-demo__title {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .el-motion-demo__button {
      padding: var(--el-space-1) var(--el-space-3);
      border: var(--el-border-width) solid var(--el-color-outline);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface);
      color: var(--el-color-on-surface);
      font: inherit;
      font-size: 0.8125rem;
      cursor: pointer;
    }

    .el-motion-demo__button:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: 2px;
    }

    .el-motion-demo__row {
      display: grid;
      grid-template-columns: 11rem 1fr 3.5rem;
      align-items: center;
      gap: var(--el-space-3);
      font-size: 0.8125rem;
    }

    .el-motion-demo__value {
      color: var(--el-color-on-surface-variant);
      font-variant-numeric: tabular-nums;
      text-align: end;
    }

    .el-motion-demo__track {
      position: relative;
      overflow: hidden;
      height: 0.75rem;
      border-radius: var(--el-radius-full);
      background: var(--el-color-surface-container-high);
    }

    .el-motion-demo__dot {
      position: absolute;
      inset: 0;
      border-radius: var(--el-radius-full);
      background: var(--el-color-primary);
      scale: 0 1;
      transform-origin: left center;
      transition-property: scale;
      transition-timing-function: var(--el-ease-standard);
    }

    .el-motion-demo__dot--end {
      scale: 1 1;
    }

    .el-motion-demo__curves {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
      gap: var(--el-space-3);
    }

    .el-motion-demo__curve {
      display: grid;
      gap: var(--el-space-1);
      margin: 0;
      font-size: 0.75rem;
      color: var(--el-color-on-surface-variant);
    }

    .el-motion-demo__plot {
      width: 100%;
      overflow: visible;
    }

    .el-motion-demo__frame {
      fill: none;
      stroke: var(--el-color-outline-variant);
      stroke-width: 1;
    }

    .el-motion-demo__line {
      fill: none;
      stroke: var(--el-color-primary);
      stroke-width: 2.5;
      stroke-linejoin: round;
    }
  `,
})
export class ElMotionDemoTokens {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly durations = DURATIONS;
  protected readonly curves = CURVES;
  protected readonly springPoints = SPRING.map(
    (y, i) => `${(i / (SPRING.length - 1)) * 100},${100 - y * 100}`,
  ).join(' ');
  protected readonly played = signal(false);

  protected value(token: string): string {
    return getComputedStyle(this.host.nativeElement)
      .getPropertyValue(token)
      .trim();
  }
}

/** Shows `splitText` output as chips, one per segment. */
@Component({
  selector: 'el-motion-demo-split',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (sample of samples; track sample.label) {
      <div class="el-motion-demo__sample" [attr.data-sample]="sample.label">
        <span class="el-motion-demo__label"
          >{{ sample.label }} · {{ sample.mode }}</span
        >
        <p class="el-motion-demo__segments" [attr.dir]="sample.dir">
          @for (segment of split(sample.text, sample.mode); track $index) {
            <span
              class="el-motion-demo__segment"
              [class.el-motion-demo__segment--space]="segment.whitespace"
              >{{ segment.text }}</span
            >
          }
        </p>
      </div>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-4);
      font-family: var(--el-font-sans);
      color: var(--el-color-on-surface);
    }

    .el-motion-demo__sample {
      display: grid;
      gap: var(--el-space-1);
    }

    .el-motion-demo__label {
      font-size: 0.75rem;
      color: var(--el-color-on-surface-variant);
    }

    .el-motion-demo__segments {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      margin: 0;
      font-size: 1.125rem;
      white-space: pre;
    }

    .el-motion-demo__segment {
      padding: 0 2px;
      border-radius: 3px;
      background: var(--el-color-surface-container-high);
    }

    .el-motion-demo__segment--space {
      background: transparent;
      outline: 1px dashed var(--el-color-outline-variant);
    }
  `,
})
export class ElMotionDemoSplit {
  protected readonly samples = [
    { label: 'ASCII', text: 'Ship it today.', mode: 'chars', dir: 'ltr' },
    { label: 'Emoji', text: 'Done 👍🏽 🇮🇳', mode: 'chars', dir: 'ltr' },
    {
      label: 'Words',
      text: 'Invoices, paid on time.',
      mode: 'words',
      dir: 'ltr',
    },
    { label: 'RTL', text: 'שלום עולם', mode: 'words', dir: 'rtl' },
    { label: 'CJK', text: '今日は晴れです', mode: 'words', dir: 'ltr' },
  ] as const;

  protected readonly split = splitText;
}

/**
 * Counts frames from `elRafLoop` and shows whether the host is on screen.
 * "Move off-screen" pins the box outside the viewport to test pausing.
 */
@Component({
  selector: 'el-motion-demo-loop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="el-motion-demo__controls">
      <button
        type="button"
        class="el-motion-demo__button"
        (click)="loop.running() ? loop.stop() : loop.start()"
      >
        {{ loop.running() ? 'Stop' : 'Start' }}
      </button>
      <button
        type="button"
        class="el-motion-demo__button"
        (click)="offscreen.set(!offscreen())"
      >
        {{ offscreen() ? 'Move on-screen' : 'Move off-screen' }}
      </button>
    </div>
    <div
      #box
      class="el-motion-demo__box"
      [class.el-motion-demo__box--away]="offscreen()"
    >
      <span class="el-motion-demo__spinner" [style.rotate.deg]="angle()"></span>
    </div>
    <dl class="el-motion-demo__stats">
      <dt>Frames</dt>
      <dd data-testid="frames">{{ frames() }}</dd>
      <dt>Active</dt>
      <dd data-testid="active">{{ loop.active() }}</dd>
      <dt>In viewport</dt>
      <dd data-testid="in-viewport">{{ inView() }}</dd>
      <dt>Reduced motion</dt>
      <dd data-testid="reduced">{{ motion.reduced() }}</dd>
      <dt>Largest frame gap (ms)</dt>
      <dd data-testid="max-dt">{{ maxDt() }}</dd>
    </dl>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-3);
      font-family: var(--el-font-sans);
      font-size: 0.875rem;
      color: var(--el-color-on-surface);
    }

    .el-motion-demo__controls {
      display: flex;
      gap: var(--el-space-2);
    }

    .el-motion-demo__button {
      padding: var(--el-space-1) var(--el-space-3);
      border: var(--el-border-width) solid var(--el-color-outline);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface);
      color: var(--el-color-on-surface);
      font: inherit;
      cursor: pointer;
    }

    .el-motion-demo__button:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: 2px;
    }

    .el-motion-demo__box {
      display: grid;
      place-items: center;
      width: 4rem;
      height: 4rem;
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface-container-high);
    }

    .el-motion-demo__box--away {
      position: fixed;
      top: -200vh;
    }

    .el-motion-demo__spinner {
      width: 1.5rem;
      height: 0.25rem;
      border-radius: var(--el-radius-full);
      background: var(--el-color-primary);
    }

    .el-motion-demo__stats {
      display: grid;
      grid-template-columns: max-content max-content;
      gap: var(--el-space-1) var(--el-space-4);
      margin: 0;
    }

    .el-motion-demo__stats dd {
      margin: 0;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class ElMotionDemoLoop {
  protected readonly motion = inject(ElMotion);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  protected readonly offscreen = signal(false);
  protected readonly frames = signal(0);
  protected readonly angle = signal(0);
  protected readonly maxDt = signal(0);
  protected readonly inView = elInViewport(() => this.box().nativeElement);
  protected readonly loop = elRafLoop(
    (dt, t) => {
      this.frames.update((n) => n + 1);
      this.angle.set((t / 4) % 360);
      if (dt > this.maxDt()) {
        this.maxDt.set(Math.round(dt));
      }
    },
    { host: () => this.box().nativeElement },
  );
}
