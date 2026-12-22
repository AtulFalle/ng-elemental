import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElCardStack,
  type ElCardStackMode,
  type ElCardStackSwipe,
  ElStackCard,
} from '@ng-elemental/ui/card-stack/card-stack';
import { ElCard } from '@ng-elemental/ui/card/card';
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
  selector: 'app-card-stack-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCard,
    ElCardStack,
    ElStackCard,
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
  templateUrl: './card-stack-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-stack-demo {
      max-width: 20rem;
      margin-inline: auto;
    }

    .docs-stack-card {
      display: grid;
      min-height: 9rem;
    }

    .docs-page .docs-stack-card p {
      margin: 0;
    }

    .docs-page .docs-stack-card .docs-stack-card__who {
      margin-top: var(--el-space-2);
      font-size: 0.875rem;
      color: var(--el-color-on-surface-variant);
    }

    .docs-stack-actions {
      display: flex;
      justify-content: center;
      gap: var(--el-space-2);
      margin-top: var(--el-space-4);
    }

    .docs-page .docs-stack-log {
      margin: var(--el-space-3) 0 0;
      font-size: 0.875rem;
      text-align: center;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class CardStackDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      options: ['cycle', 'dismiss'],
    },
    {
      name: 'visible',
      label: 'Visible',
      type: 'number',
      min: 1,
      max: 5,
      step: 1,
    },
    {
      name: 'offset',
      label: 'Offset',
      type: 'number',
      min: 0,
      max: 32,
      step: 2,
      unit: 'px',
    },
    {
      name: 'rotate',
      label: 'Rotate',
      type: 'number',
      min: -8,
      max: 8,
      step: 1,
      unit: '°',
    },
  ];

  protected readonly values = signal<Values>({
    mode: 'cycle',
    visible: 3,
    offset: 12,
    rotate: 0,
  });

  protected readonly mode = computed(
    () => this.values()['mode'] as ElCardStackMode,
  );
  protected readonly visible = computed(() => Number(this.values()['visible']));
  protected readonly offset = computed(() => Number(this.values()['offset']));
  protected readonly rotate = computed(() => Number(this.values()['rotate']));

  protected readonly notes = [
    { text: 'We moved 40 forms over in two weeks.', who: 'Ines, Harbour Rail' },
    { text: 'The table kept our keyboard shortcuts.', who: 'Tom, Oakline' },
    {
      text: 'Reading the source beat reading docs.',
      who: 'Asha, Kestrel Bank',
    },
    { text: 'Dark mode took one line of CSS.', who: 'Piet, Marlow Press' },
    { text: 'Upgrading was a diff we could review.', who: 'Lea, Ferrous Labs' },
  ];
  protected readonly expenses = [
    { text: 'Train to Utrecht, €48.20', who: 'Tom, 14 December' },
    { text: 'Team lunch, €126.00', who: 'Asha, 15 December' },
    { text: 'USB-C dock, €89.95', who: 'Piet, 16 December' },
  ];
  protected readonly verdict = signal(
    'Swipe right to approve, left to send back.',
  );

  protected review(swipe: ElCardStackSwipe): void {
    const name = this.expenses[swipe.index].text;
    this.verdict.set(
      name + (swipe.direction === 'right' ? ': approved' : ': sent back'),
    );
  }

  protected readonly heroCode = computed(
    () => `<el-card-stack
  ariaLabel="Customer notes"
  mode="${this.mode()}"
  [visible]="${this.visible()}"
  [offset]="${this.offset()}"
  [rotate]="${this.rotate()}"
>
  @for (note of notes; track note.id) {
    <el-card *elStackCard>
      <div elCardContent>
        <p>{{ note.text }}</p>
        <p>{{ note.who }}</p>
      </div>
    </el-card>
  }
  <p elStackEmpty>You have read every note.</p>
</el-card-stack>`,
  );

  protected readonly usageSnippet = `<el-card-stack ariaLabel="Customer notes">
  @for (note of notes; track note.id) {
    <el-card *elStackCard><p elCardContent>{{ note.text }}</p></el-card>
  }
</el-card-stack>`;

  protected readonly dismissCode = `<el-card-stack
  ariaLabel="Expenses to review"
  mode="dismiss"
  [controls]="false"
  (swiped)="review($event)"
  #pile
>
  @for (expense of expenses; track expense.id) {
    <el-card *elStackCard>…</el-card>
  }
  <p elStackEmpty>Nothing left to review.</p>
</el-card-stack>

<el-button variant="outline" (click)="pile.next('left')">Send back</el-button>
<el-button (click)="pile.next('right')">Approve</el-button>

// in the component
review({ index, direction }: ElCardStackSwipe) {
  this.decide(this.expenses[index], direction === 'right');
}`;

  protected readonly autoCode = `<el-card-stack ariaLabel="Customer notes, moving on" [autoAdvance]="4000">
  @for (note of notes; track note.id) {
    <el-card *elStackCard>…</el-card>
  }
</el-card-stack>`;

  protected readonly tokensCode = `el-card-stack {
  --el-card-stack-scale: 0.08;   /* how much each card back shrinks, 0.05 by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion icon card-stack`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/icon/            (the buttons use it)
ui/card-stack/card-stack.ts
ui/card-stack/card-stack.html
ui/card-stack/card-stack.scss`;

  protected readonly importSnippet = `import { ElCardStack, ElStackCard } from './ui/card-stack/card-stack';`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'mode',
      type: "'cycle' | 'dismiss'",
      default: "'cycle'",
      description:
        'cycle puts the thrown card at the back. dismiss takes it off the pile.',
    },
    {
      name: 'visible',
      type: 'number',
      default: '3',
      description: 'Cards that show, including the top one.',
    },
    {
      name: 'offset',
      type: 'number',
      default: '12',
      description: 'How far each card behind sticks out below, in px.',
    },
    {
      name: 'rotate',
      type: 'number',
      default: '0',
      description: 'Turn per step back, in degrees.',
    },
    {
      name: 'autoAdvance',
      type: 'number',
      default: '0',
      description:
        'Time each card stays before the pile moves on, in ms. 0 is off.',
    },
    {
      name: '[(index)]',
      type: 'number',
      default: '0',
      description:
        'Index of the top card. In dismiss mode it equals the number of cards once all are gone.',
    },
    {
      name: 'controls',
      type: 'boolean',
      default: 'true',
      description: 'Show the Previous and Next buttons and the position.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the region.',
    },
    {
      name: 'statusText',
      type: '(card: number, total: number) => string',
      default: "'Card 2 of 5'",
      description:
        'Text between the buttons, also announced. In dismiss mode card is total + 1 when the pile is empty.',
    },
    {
      name: 'previousLabel, nextLabel, pauseLabel, playLabel',
      type: 'string',
      default: 'English text',
      description: 'Accessible names of the buttons.',
    },
    {
      name: '(swiped)',
      type: '{ index, direction }',
      default: '—',
      description:
        "The top card was thrown, by any means. direction is 'left' or 'right'.",
    },
    {
      name: 'next(direction?)',
      type: 'method',
      default: '—',
      description: "Throw the top card. 'left' unless you say otherwise.",
    },
    {
      name: 'previous()',
      type: 'method',
      default: '—',
      description: 'Bring the last thrown card back.',
    },
    {
      name: '*elStackCard',
      type: 'directive',
      default: '—',
      description: 'Marks one card. Works inside @for and @if.',
    },
    {
      name: '[elStackEmpty]',
      type: 'content',
      default: '—',
      description: 'Shown when dismiss mode runs out of cards.',
    },
  ];
}
