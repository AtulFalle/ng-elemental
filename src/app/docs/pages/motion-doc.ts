import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { CodeBlock } from '../ui/code-block';
import { DocsSnippet } from '../ui/docs-snippet';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { ScrollFocus } from '../ui/scroll-focus';

interface Token {
  name: string;
  value: string;
  use: string;
}

const EASING: Record<string, string> = {
  standard: 'var(--el-ease-standard)',
  emphasized: 'var(--el-ease-emphasized)',
  decelerate: 'var(--el-ease-decelerate)',
  spring: 'var(--el-ease-spring)',
};

@Component({
  selector: 'app-motion-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    DocsSnippet,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    ScrollFocus,
  ],
  templateUrl: './motion-doc.html',
  styleUrls: ['./page.scss', './guide.scss'],
  styles: `
    ul.docs-motion-demo {
      display: grid;
      gap: var(--el-space-2);
      max-width: 28rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .docs-motion-demo__row {
      display: flex;
      justify-content: space-between;
      gap: var(--el-space-3);
      padding: var(--el-space-3) var(--el-space-4);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface);
      font-size: 0.875rem;
      animation: docs-motion-rise calc(var(--duration) * var(--el-motion-scale))
        var(--ease) both;
      animation-delay: calc(var(--i) * var(--stagger) * var(--el-motion-scale));
    }

    .docs-motion-demo__amount {
      font-variant-numeric: tabular-nums;
      color: var(--el-color-on-surface-variant);
    }

    @keyframes docs-motion-rise {
      from {
        opacity: 0;
        translate: 0 var(--distance);
      }
    }
  `,
})
export class MotionDocPage {
  protected readonly installCode = 'npx @ng-elemental/cli add motion';

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'duration',
      label: 'Duration',
      type: 'select',
      options: ['fast', 'normal', 'slow', 'slower'],
    },
    {
      name: 'easing',
      label: 'Easing',
      type: 'select',
      options: Object.keys(EASING),
    },
    {
      name: 'distance',
      label: 'Distance',
      type: 'number',
      min: 0,
      max: 48,
      step: 4,
      unit: 'px',
    },
    {
      name: 'stagger',
      label: 'Stagger',
      type: 'number',
      min: 0,
      max: 200,
      step: 10,
      unit: 'ms',
    },
  ];

  protected readonly values = signal<
    Readonly<Record<string, MotionControlValue>>
  >({
    duration: 'slow',
    easing: 'decelerate',
    distance: 12,
    stagger: 60,
  });

  protected readonly invoices = [
    { id: 'INV-1042', customer: 'Harbor Bikes', amount: '€1,280.00' },
    { id: 'INV-1043', customer: 'Lindqvist Dental', amount: '€640.00' },
    { id: 'INV-1044', customer: 'Okafor & Sons', amount: '€2,015.50' },
    { id: 'INV-1045', customer: 'Studio Mare', amount: '€399.00' },
  ];

  protected readonly duration = computed(
    () => `var(--el-duration-${this.values()['duration']})`,
  );
  protected readonly easing = computed(
    () => EASING[String(this.values()['easing'])] ?? EASING['standard'],
  );
  protected readonly distance = computed(
    () => `${this.values()['distance']}px`,
  );
  protected readonly stagger = computed(() => `${this.values()['stagger']}ms`);

  protected readonly listCode = computed(
    () => `<ul class="invoice-list">
  @for (invoice of invoices; track invoice.id; let i = $index) {
    <li [style.--i]="i">{{ invoice.customer }} · {{ invoice.amount }}</li>
  }
</ul>

/* invoice-list.scss */
.invoice-list li {
  animation: rise calc(${this.duration()} * var(--el-motion-scale)) ${this.easing()} both;
  animation-delay: calc(var(--i) * ${this.stagger()} * var(--el-motion-scale));
}

@keyframes rise {
  from {
    opacity: 0;
    translate: 0 ${this.distance()};
  }
}`,
  );

  protected readonly durations: Token[] = [
    {
      name: '--el-duration-instant',
      value: '80ms',
      use: 'Colour and opacity changes on hover and press.',
    },
    {
      name: '--el-duration-fast',
      value: '150ms',
      use: 'Small parts and overlays: a chevron turning, a checkbox mark, menus, popovers, tooltips and select lists opening.',
    },
    {
      name: '--el-duration-normal',
      value: '250ms',
      use: 'Tab and nav indicators, accordion panels, dialogs opening.',
    },
    {
      name: '--el-duration-slow',
      value: '400ms',
      use: 'Sheets, drawers and list entrances.',
    },
    {
      name: '--el-duration-slower',
      value: '700ms',
      use: 'Headline and number entrances on page load.',
    },
  ];

  protected readonly easings: Token[] = [
    {
      name: '--el-ease-standard',
      value: 'cubic-bezier(0.2, 0, 0, 1)',
      use: 'Anything that moves on screen and stays there.',
    },
    {
      name: '--el-ease-emphasized',
      value: 'cubic-bezier(0.3, 0, 0, 1)',
      use: 'Large surfaces: a sheet sliding in.',
    },
    {
      name: '--el-ease-decelerate',
      value: 'cubic-bezier(0, 0, 0, 1)',
      use: 'Elements entering the page.',
    },
    {
      name: '--el-ease-accelerate',
      value: 'cubic-bezier(0.3, 0, 1, 1)',
      use: 'Elements leaving the page.',
    },
    {
      name: '--el-ease-spring',
      value: 'linear(0, 0.103, … 1)',
      use: 'A short overshoot, about 12%. Pair with slow or slower.',
    },
  ];

  protected readonly provideCode = `// app.config.ts
import { provideElMotion } from './ui/motion/motion';

export const appConfig: ApplicationConfig = {
  providers: [
    // 'system' (default) follows the OS setting; 'always' turns motion off everywhere.
    provideElMotion({ reducedMotion: 'system' }),
  ],
};`;

  protected readonly settingCode = `// A "Reduce motion" switch in your settings page
private readonly motion = inject(ElMotion);

setReduceMotion(on: boolean) {
  this.motion.setReducedMotion(on ? 'always' : 'system');
}`;

  protected readonly reducedCode = `private readonly motion = inject(ElMotion);
private readonly host = inject(ElementRef);

// true while the element is on screen; stays true after the first time with once
private readonly seen = elInViewport(this.host, { once: true, threshold: 0.3 });

// Play only when seen and motion is allowed; otherwise show the final state.
protected readonly play = computed(() => this.seen() && !this.motion.reduced());`;

  protected readonly cssScaleCode = `.toast {
  /* 0 under reduced motion, so the transition finishes at once */
  transition: translate calc(var(--el-duration-normal) * var(--el-motion-scale))
    var(--el-ease-decelerate);
}`;

  protected readonly loopCode = `private readonly host = inject(ElementRef);
protected readonly angle = signal(0);

// Pauses off-screen, in a hidden tab and under reduced motion; dt is in ms.
private readonly loop = elRafLoop(
  (dt) => this.angle.update((a) => (a + dt * 0.09) % 360),
  { host: this.host },
);`;

  protected readonly indicatorCode = `// The container needs position: relative
protected readonly indicated = elSelectionIndicator({
  container: () => this.list()?.nativeElement,
  selector: '.step--current',
  track: () => this.current(),
  mode: () => 'slide',
});

// template
@if (indicated()) { <span class="marker"></span> }

// styles
.marker {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--el-indicator-width);
  height: var(--el-indicator-height);
  transform: translate(var(--el-indicator-x), var(--el-indicator-y));
}
.list[data-el-sliding] .marker {
  transition: transform var(--el-duration-normal) var(--el-ease-emphasized);
}`;

  protected readonly splitCode = `splitText('Paid on time', 'words');
// [{ text: 'Paid', index: 0, whitespace: false },
//  { text: ' ', index: -1, whitespace: true },
//  { text: 'on', index: 1, whitespace: false }, …]

splitText('Done 👍🏽', 'chars').map((s) => s.text);
// ['D', 'o', 'n', 'e', ' ', '👍🏽']`;
}
