import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElLoader,
  type ElLoaderColor,
  type ElLoaderSize,
  type ElLoaderState,
  type ElLoaderVariant,
} from '@ng-elemental/ui/loader/loader';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

type Values = Readonly<Record<string, MotionControlValue>>;

const IMPORT_STEPS = [
  'Reading invoices.csv',
  'Matching 214 customers',
  'Writing the import report',
];

@Component({
  selector: 'app-loader-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElLoader,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './loader-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-loader-looks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: var(--el-space-6);
      width: 100%;
      justify-items: center;
    }

    .docs-loader-files {
      display: grid;
      width: 100%;
      max-width: 26rem;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 0.875rem;
    }

    .docs-loader-files li {
      display: flex;
      gap: var(--el-space-3);
      justify-content: space-between;
      align-items: center;
      padding: var(--el-space-2) 0;
      border-bottom: var(--el-border-width) solid
        var(--el-color-outline-variant);
    }

    .docs-loader-files__status {
      display: inline-flex;
      gap: var(--el-space-2);
      align-items: center;
      color: var(--el-color-on-surface-variant);
    }

    .docs-loader-panel {
      display: grid;
      gap: var(--el-space-4);
      justify-items: center;
      width: 100%;
      max-width: 26rem;
      padding: var(--el-space-6) var(--el-space-4);
      border: var(--el-border-width) dashed var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
    }

    .docs-loader-inline {
      margin: 0;
      font-size: 1rem;
    }
  `,
})
export class LoaderDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'variant',
      label: 'Look',
      type: 'select',
      options: [
        'ring',
        'dots',
        'bars',
        'grid',
        'orbit',
        'infinity',
        'hourglass',
        'cradle',
        'cards',
        'halftone',
      ],
    },
    {
      name: 'size',
      label: 'Size',
      type: 'select',
      options: ['sm', 'md', 'lg'],
    },
    {
      name: 'color',
      label: 'Colour',
      type: 'select',
      options: ['currentColor', 'primary', 'info', 'success', 'warning'],
    },
    {
      name: 'speed',
      label: 'Speed',
      type: 'number',
      min: 0.25,
      max: 3,
      step: 0.25,
      unit: '×',
    },
    { name: 'showLabel', label: 'Show label', type: 'boolean' },
  ];

  protected readonly values = signal<Values>({
    variant: 'ring',
    size: 'lg',
    color: 'currentColor',
    speed: 1,
    showLabel: true,
  });

  protected readonly variant = computed(
    () => this.values()['variant'] as ElLoaderVariant,
  );
  protected readonly size = computed(
    () => this.values()['size'] as ElLoaderSize,
  );
  protected readonly color = computed(() => {
    const color = String(this.values()['color']);
    return color === 'currentColor' ? undefined : (color as ElLoaderColor);
  });
  protected readonly speed = computed(() => Number(this.values()['speed']));
  protected readonly showLabel = computed(() =>
    Boolean(this.values()['showLabel']),
  );

  protected readonly heroCode = computed(() => {
    const attrs = [
      this.variant() !== 'ring' ? `variant="${this.variant()}"` : '',
      this.size() !== 'md' ? `size="${this.size()}"` : '',
      this.color() ? `color="${this.color()}"` : '',
      this.speed() !== 1 ? `[speed]="${this.speed()}"` : '',
      this.showLabel() ? 'showLabel' : '',
      'label="Loading invoices"',
    ].filter(Boolean);
    return `<el-loader\n  ${attrs.join('\n  ')}\n/>`;
  });

  protected readonly looks: readonly ElLoaderVariant[] = [
    'ring',
    'dots',
    'bars',
    'grid',
    'orbit',
    'infinity',
    'hourglass',
    'cradle',
    'cards',
    'halftone',
  ];

  protected readonly looksCode = `<el-loader variant="ring" />
<el-loader variant="dots" />
<el-loader variant="bars" />
<el-loader variant="grid" />
<el-loader variant="orbit" />
<el-loader variant="infinity" />
<el-loader variant="hourglass" />
<el-loader variant="cradle" />
<el-loader variant="cards" />
<el-loader variant="halftone" />`;

  protected readonly inlineCode = `<p>
  Syncing 3 calendars
  <el-loader size="sm" label="Syncing calendars" />
</p>`;

  private readonly step = signal(0);
  protected readonly stepLabel = computed(() => IMPORT_STEPS[this.step()]);
  protected nextStep(): void {
    this.step.update((step) => (step + 1) % IMPORT_STEPS.length);
  }

  protected readonly result = signal<ElLoaderState>('loading');

  protected readonly resultCode = `<el-loader
  color="primary"
  showLabel
  label="Publishing release notes"
  successLabel="Published"
  errorLabel="Could not publish"
  [state]="state()"
/>

// state() is 'loading' while the request runs, then 'success' or 'error'.`;

  protected readonly labelCode = `<el-loader
  variant="bars"
  color="primary"
  showLabel
  [label]="step()"
/>

// step() goes from "Reading invoices.csv" to "Matching 214 customers"
// to "Writing the import report"; each change is announced once.`;

  protected readonly decorativeCode = `<li aria-busy="true">
  receipt-0412.pdf
  <span class="status">
    <el-loader size="sm" decorative />
    Uploading
  </span>
</li>`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion loader`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/loader/loader.ts
ui/loader/loader.html
ui/loader/loader.scss
ui/loader/loader-objects.scss
ui/loader/loader-halftone.ts
ui/loader/loader-state.scss`;

  protected readonly importSnippet = `import { ElLoader } from './ui/loader/loader';`;

  protected readonly usageSnippet = `<el-loader label="Loading invoices" />`;

  protected readonly tokensCode = `/* Set by the component on <el-loader> */
--el-loader-color: var(--el-color-primary);  /* color, unset = currentColor */
--el-loader-speed: 1;                        /* speed */

/* Or colour it from a parent: the drawing uses currentColor */
.toolbar el-loader { color: var(--el-color-on-surface-variant); }`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'variant',
      type: "'ring' | 'dots' | 'bars' | 'grid' | 'orbit' | 'infinity' | 'hourglass' | 'cradle' | 'cards' | 'halftone'",
      default: "'ring'",
      description:
        'ring turns an arc with a fading tail. dots bounces three dots in turn. bars swells five bars in a wave. grid lights a 5 × 5 grid from the centre out. orbit sends two bodies round a still centre, behind it for half of each lap; at sm it keeps one. infinity runs a head with a fading tail along a figure of eight. hourglass runs sand into the bottom bulb, then turns over. cradle swings the outer two of five balls in turn. cards moves the front card of a stack of three to the back. halftone draws a drifting blob as a grid of dots of different sizes, on a canvas.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: '16, 32 or 56 px square. sm fits in a line of text.',
    },
    {
      name: 'color',
      type: 'ElLoaderColor | undefined',
      default: 'undefined',
      description:
        'primary, secondary, tertiary, info, success, warning or error. Unset uses currentColor.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '1',
      description:
        'Multiplies the speed of the loop. 2 is twice as fast; 0 or less falls back to 1.',
    },
    {
      name: 'label',
      type: 'string',
      default: "'Loading'",
      description:
        'What is loading. It is the text of the status region, so a change is announced once.',
    },
    {
      name: 'showLabel',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the label beside a sm loader and under md and lg. Otherwise only screen readers get it.',
    },
    {
      name: 'state',
      type: "'loading' | 'success' | 'error'",
      default: "'loading'",
      description:
        'success closes into a ring with a check, error into a ring with a cross. The ring look runs its arc on to a full circle; the others cross-fade to the same mark. Going back to loading works from any point.',
    },
    {
      name: 'successLabel',
      type: 'string',
      default: "'Done'",
      description:
        'Replaces label in the status region when state is success, so it is announced once.',
    },
    {
      name: 'errorLabel',
      type: 'string',
      default: "'Failed'",
      description:
        'Replaces label in the status region when state is error, so it is announced once.',
    },
    {
      name: 'decorative',
      type: 'boolean',
      default: 'false',
      description:
        'Drops the status role and the label and hides the loader from assistive technology. Use it when visible text next to it already says what is happening.',
    },
  ];
}
