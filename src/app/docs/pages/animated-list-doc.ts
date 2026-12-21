import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElAnimatedList,
  ElAnimatedListItem,
  type ElAnimatedListPreset,
} from '@ng-elemental/ui/animated-list/animated-list';
import { ElButton } from '@ng-elemental/ui/button/button';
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

interface Notice {
  readonly id: number;
  readonly title: string;
  readonly meta: string;
}

const FEED: readonly Omit<Notice, 'id'>[] = [
  { title: 'INV-2042 is overdue', meta: 'Oakline, 3 days late' },
  { title: 'Tom joined Finance', meta: 'Added by Ines' },
  { title: 'Export is ready', meta: 'Q4-invoices.zip, 118 MB' },
  { title: 'INV-2043 was sent', meta: 'Kestrel Bank, due 21 January' },
];

@Component({
  selector: 'app-animated-list-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAnimatedList,
    ElAnimatedListItem,
    ElButton,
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
  templateUrl: './animated-list-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-feed {
      display: grid;
      gap: var(--el-space-4);
      max-width: 28rem;
    }

    .docs-feed__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-3);
      padding: var(--el-space-3) var(--el-space-4);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface);
    }

    .docs-page .docs-feed p {
      margin: 0;
      font-size: 0.875rem;
    }

    .docs-page .docs-feed .docs-feed__title {
      font-weight: 600;
    }

    .docs-page .docs-feed .docs-feed__meta {
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class AnimatedListDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      options: ['fade', 'slide-up', 'slide-left', 'scale'],
    },
    {
      name: 'stagger',
      label: 'Stagger',
      type: 'number',
      min: 0,
      max: 300,
      step: 20,
      unit: 'ms',
    },
    {
      name: 'maxVisible',
      label: 'Max visible',
      type: 'number',
      min: 0,
      max: 6,
      step: 1,
    },
  ];

  protected readonly values = signal<Values>({
    preset: 'slide-up',
    stagger: 80,
    maxVisible: 4,
  });

  protected readonly preset = computed(
    () => this.values()['preset'] as ElAnimatedListPreset,
  );
  protected readonly stagger = computed(() => Number(this.values()['stagger']));
  protected readonly maxVisible = computed(() =>
    Number(this.values()['maxVisible']),
  );

  protected readonly notices = signal<readonly Notice[]>([
    { id: 1, title: 'INV-2041 was paid', meta: 'Harbour Rail, $1,240' },
    { id: 2, title: 'Ines left a comment', meta: 'Q4 forecast, row 18' },
    { id: 3, title: 'Backup finished', meta: '4 min, 2.1 GB' },
  ]);
  protected readonly byId = (notice: Notice) => notice.id;
  private nextId = 4;

  protected add(): void {
    const id = this.nextId++;
    const notice = { id, ...FEED[id % FEED.length] };
    this.notices.update((rows) => [notice, ...rows]);
  }

  protected dismiss(id: number): void {
    this.notices.update((rows) => rows.filter((row) => row.id !== id));
  }

  protected readonly uploads = signal<readonly string[]>([
    'contract.pdf',
    'site-photos.zip',
    'floor-plan.dwg',
  ]);
  protected readonly lastDone = signal('');

  protected finishUpload(): void {
    this.uploads.update((files) => files.slice(1));
  }

  protected resetUploads(): void {
    this.lastDone.set('');
    this.uploads.set(['contract.pdf', 'site-photos.zip', 'floor-plan.dwg']);
  }

  protected readonly heroCode = computed(
    () => `<el-animated-list
  ariaLabel="Notifications"
  [items]="notices()"
  [trackBy]="byId"
  preset="${this.preset()}"
  [stagger]="${this.stagger()}"
  [maxVisible]="${this.maxVisible()}"
>
  <ng-template elAnimatedListItem let-notice>
    <div class="row">
      <p>{{ notice.title }}</p>
      <el-button
        size="sm"
        variant="ghost"
        [ariaLabel]="'Dismiss ' + notice.title"
        (click)="dismiss(notice.id)"
      >Dismiss</el-button>
    </div>
  </ng-template>
</el-animated-list>`,
  );

  protected readonly usageSnippet = `<el-animated-list ariaLabel="Notifications" [items]="notices()" [trackBy]="byId">
  <ng-template elAnimatedListItem let-notice let-index="index">
    <p>{{ index + 1 }}. {{ notice.title }}</p>
  </ng-template>
</el-animated-list>`;

  protected readonly queueCode = `<el-animated-list
  ariaLabel="Uploads"
  preset="slide-left"
  [items]="uploads()"
  (itemLeft)="lastDone.set($event)"
>
  <ng-template elAnimatedListItem let-file>
    <p class="row">{{ file }}</p>
  </ng-template>
</el-animated-list>
<p>{{ lastDone() ? lastDone() + ' uploaded' : 'Uploading' }}</p>`;

  protected readonly announceCode = `<el-animated-list
  ariaLabel="Notifications"
  [items]="notices()"
  [trackBy]="byId"
  [announce]="toText"
>…</el-animated-list>

// in the component
protected readonly toText = (notice: Notice) => notice.title;`;

  protected readonly listItemCode = `<el-animated-list
  itemRole="none"
  ariaLabel="Notifications"
  [items]="notices()"
  [trackBy]="byId"
>
  <ng-template elAnimatedListItem let-notice>
    <el-list-item><span elListTitle>{{ notice.title }}</span></el-list-item>
  </ng-template>
</el-animated-list>`;

  protected readonly tokensCode = `el-animated-list {
  --el-animated-list-gap: 0.75rem;       /* space between items, 0.5rem by default */
  --el-animated-list-duration: 250ms;    /* --el-duration-slow by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion animated-list`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/animated-list/animated-list.ts
ui/animated-list/animated-list.html
ui/animated-list/animated-list.scss`;

  protected readonly importSnippet = `import {
  ElAnimatedList,
  ElAnimatedListItem,
} from './ui/animated-list/animated-list';`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'readonly T[]',
      default: 'required',
      description: 'What to show, in order. Added and removed entries animate.',
    },
    {
      name: 'trackBy',
      type: '(item: T) => unknown',
      default: 'the item itself',
      description:
        'Key of an item. Items with the same key are kept when the array changes.',
    },
    {
      name: 'preset',
      type: "'fade' | 'slide-up' | 'slide-left' | 'scale'",
      default: "'slide-up'",
      description: 'How items enter. They leave the same way in reverse.',
    },
    {
      name: 'stagger',
      type: 'number',
      default: '40',
      description: 'Delay between items that arrive together, in ms.',
    },
    {
      name: 'maxVisible',
      type: 'number',
      default: '0',
      description:
        'Show at most this many. 0 shows all. Hidden entries stay in items and come back when there is room.',
    },
    {
      name: 'newest',
      type: "'first' | 'last'",
      default: "'first'",
      description:
        'Which end of items is the newest. maxVisible drops from the other end.',
    },
    {
      name: 'announce',
      type: '((item: T) => string) | null',
      default: 'null',
      description: 'Text read by screen readers for each new item.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the list.',
    },
    {
      name: 'itemRole',
      type: "'listitem' | 'none'",
      default: "'listitem'",
      description: 'Set to none when the template brings its own list item.',
    },
    {
      name: '(itemLeft)',
      type: 'T',
      default: '—',
      description: 'The item is out of the DOM.',
    },
    {
      name: 'ng-template[elAnimatedListItem]',
      type: 'template',
      default: 'required',
      description:
        'Template for one item. let-item is the item, let-index="index" its position.',
    },
  ];
}
