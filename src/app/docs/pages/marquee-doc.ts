import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElCard } from '@ng-elemental/ui/card/card';
import {
  ElMarquee,
  ElMarqueeItem,
  type ElMarqueeDirection,
} from '@ng-elemental/ui/marquee/marquee';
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

@Component({
  selector: 'app-marquee-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElCard,
    ElMarquee,
    ElMarqueeItem,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './marquee-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-marquee-logo {
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 2.5rem;
      white-space: nowrap;
      color: var(--el-color-on-surface-variant);
    }

    .docs-marquee-quote {
      display: block;
      width: 16rem;
    }

    .docs-page .docs-marquee-quote p {
      margin: 0;
      font-size: 0.875rem;
    }

    .docs-page .docs-marquee-quote p + p {
      margin-top: var(--el-space-2);
      color: var(--el-color-on-surface-variant);
    }

    .docs-marquee-column {
      width: 17rem;
      max-width: 100%;
      height: 18rem;
    }
  `,
})
export class MarqueeDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      options: ['left', 'right'],
    },
    {
      name: 'speed',
      label: 'Speed',
      type: 'number',
      min: 10,
      max: 200,
      step: 10,
      unit: 'px/s',
    },
    {
      name: 'gap',
      label: 'Gap',
      type: 'number',
      min: 0,
      max: 96,
      step: 8,
      unit: 'px',
    },
    { name: 'fadeEdges', label: 'Fade edges', type: 'boolean' },
    { name: 'pauseOnHover', label: 'Pause on hover', type: 'boolean' },
  ];

  protected readonly values = signal<Values>({
    direction: 'left',
    speed: 40,
    gap: 40,
    fadeEdges: true,
    pauseOnHover: true,
  });

  protected readonly direction = computed(
    () => this.values()['direction'] as ElMarqueeDirection,
  );
  protected readonly speed = computed(() => Number(this.values()['speed']));
  protected readonly gap = computed(() => Number(this.values()['gap']));
  protected readonly fadeEdges = computed(
    () => this.values()['fadeEdges'] === true,
  );
  protected readonly pauseOnHover = computed(
    () => this.values()['pauseOnHover'] === true,
  );

  protected readonly customers = [
    'Harbour Rail',
    'Kestrel Bank',
    'Oakline',
    'Pinefield Clinic',
    'Tallow & Sons',
    'Northgate Freight',
    'Ferrous Labs',
    'Marlow Press',
  ];
  protected readonly quotes = [
    { text: 'We moved 40 forms over in two weeks.', who: 'Ines, Harbour Rail' },
    { text: 'The table kept our keyboard shortcuts.', who: 'Tom, Oakline' },
    {
      text: 'Reading the source beat reading docs.',
      who: 'Asha, Kestrel Bank',
    },
    { text: 'Dark mode took one line of CSS.', who: 'Piet, Marlow Press' },
  ];

  protected readonly heroCode = computed(
    () => `<el-marquee
  ariaLabel="Customers"
  direction="${this.direction()}"
  [speed]="${this.speed()}"
  [gap]="${this.gap()}"
  [fadeEdges]="${this.fadeEdges()}"
  [pauseOnHover]="${this.pauseOnHover()}"
>
  @for (customer of customers; track customer.name) {
    <img *elMarqueeItem [src]="customer.logo" [alt]="customer.name" height="40" />
  }
</el-marquee>`,
  );

  protected readonly usageSnippet = `<el-marquee ariaLabel="Customers">
  @for (customer of customers; track customer.name) {
    <img *elMarqueeItem [src]="customer.logo" [alt]="customer.name" height="40" />
  }
</el-marquee>`;

  protected readonly cardsCode = `<el-marquee ariaLabel="Customer notes" [speed]="30" [gap]="16">
  @for (quote of quotes; track quote.who) {
    <el-card *elMarqueeItem class="quote">
      <div elCardContent>
        <p>{{ quote.text }}</p>
        <p>{{ quote.who }}</p>
      </div>
    </el-card>
  }
</el-marquee>

/* Items keep their own width */
.quote { display: block; width: 16rem; }`;

  protected readonly verticalCode = `<el-marquee class="column" direction="up" ariaLabel="Customer notes" [speed]="30" [gap]="16">
  @for (quote of quotes; track quote.who) {
    <el-card *elMarqueeItem>…</el-card>
  }
</el-marquee>

.column { width: 17rem; height: 18rem; }`;

  protected readonly fewCode = `<el-marquee ariaLabel="Notice" [speed]="30">
  <span *elMarqueeItem>Orders close at 17:00 on 23 December</span>
</el-marquee>`;

  protected readonly tokensCode = `el-marquee {
  --el-marquee-fade: 6rem;   /* width of the faded edge, 3rem by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion icon marquee`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/icon/            (the pause button uses it)
ui/marquee/marquee.ts
ui/marquee/marquee.html
ui/marquee/marquee.scss`;

  protected readonly importSnippet = `import { ElMarquee, ElMarqueeItem } from './ui/marquee/marquee';`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'speed',
      type: 'number',
      default: '40',
      description:
        'Pixels per second. The lap time is worked out from the measured size, so adding items does not speed the row up.',
    },
    {
      name: 'direction',
      type: "'left' | 'right' | 'up' | 'down'",
      default: "'left'",
      description:
        'Where the items move to. It is the same in right-to-left pages.',
    },
    {
      name: 'gap',
      type: 'number',
      default: '32',
      description: 'Space between items, in px.',
    },
    {
      name: 'pauseOnHover',
      type: 'boolean',
      default: 'true',
      description:
        'Stop while the pointer is over the items. Keyboard focus on an item always stops it.',
    },
    {
      name: 'fadeEdges',
      type: 'boolean',
      default: 'true',
      description: 'Fade the items out at both ends.',
    },
    {
      name: 'repeat',
      type: 'number',
      default: '0',
      description:
        'Minimum number of copies after the first set. 0 works it out from the size of the box. At most 50 are rendered.',
    },
    {
      name: '[(paused)]',
      type: 'boolean',
      default: 'false',
      description:
        'State of the pause button. Bind it to stop the row from your own control.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the list, read by screen readers.',
    },
    {
      name: 'pauseLabel',
      type: 'string',
      default: "'Pause scrolling'",
      description: 'Accessible name of the pause button while the row moves.',
    },
    {
      name: 'playLabel',
      type: 'string',
      default: "'Resume scrolling'",
      description:
        'Accessible name of the pause button while the row is stopped.',
    },
    {
      name: '*elMarqueeItem',
      type: 'directive',
      default: '—',
      description: 'Marks one item. Works inside @for and @if.',
    },
  ];
}
