import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElKanban,
  ElKanbanCard,
  type ElKanbanCardMove,
  type ElKanbanColumn,
  type ElKanbanColumnMove,
  type ElKanbanColumnRemove,
  type ElKanbanColumnRename,
  type ElKanbanSwimlane,
} from '@ng-elemental/ui/kanban/kanban';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface Ticket {
  id: string;
  title: string;
  assignee: string;
}

const sprintBoard = (): ElKanbanColumn<Ticket>[] => [
  {
    id: 'backlog',
    title: 'Backlog',
    cards: [
      { id: 'PAY-224', title: 'Export payouts as CSV', assignee: 'Lena' },
      { id: 'PAY-219', title: 'Show VAT on receipts', assignee: 'Marco' },
      { id: 'PAY-231', title: 'Fix rounding in FX quotes', assignee: 'Priya' },
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    limit: 2,
    cards: [
      { id: 'PAY-212', title: 'Retry failed card payments', assignee: 'Priya' },
    ],
  },
  { id: 'review', title: 'In review', cards: [] },
];

interface LaneTicket extends Ticket {
  lane: string;
}

@Component({
  selector: 'app-kanban-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    RouterLink,
    ElKanban,
    ElKanbanCard,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './kanban-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-kanban-demo__card {
      display: grid;
      gap: 0.125rem;
    }

    .docs-kanban-demo__meta {
      font-size: 0.75rem;
      color: var(--el-color-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }

    .docs-kanban-demo__status {
      min-height: 1.25rem;
      margin: 0.75rem 0 0;
      font-size: 0.8125rem;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class KanbanDocPage {
  protected readonly installTab = signal('cli');

  protected readonly board =
    signal<readonly ElKanbanColumn<Ticket>[]>(sprintBoard());

  protected readonly releaseBoard = signal<readonly ElKanbanColumn<Ticket>[]>([
    {
      id: 'ready',
      title: 'Ready to ship',
      cards: [
        { id: 'WEB-88', title: 'New pricing page', assignee: 'Marco' },
        { id: 'WEB-91', title: 'Cookie banner copy', assignee: 'Lena' },
      ],
    },
    {
      id: 'staging',
      title: 'On staging',
      limit: 1,
      cards: [
        { id: 'WEB-84', title: 'Checkout redesign', assignee: 'Priya' },
        { id: 'WEB-86', title: 'Saved addresses', assignee: 'Marco' },
      ],
    },
    {
      id: 'live',
      title: 'Live (frozen)',
      locked: true,
      cards: [{ id: 'WEB-80', title: 'Order tracking', assignee: 'Lena' }],
    },
  ]);

  protected readonly supportBoard = signal<readonly ElKanbanColumn<Ticket>[]>([
    {
      id: 'new',
      title: 'New',
      cards: [
        { id: 'SUP-512', title: 'Refund not received', assignee: 'Unassigned' },
        {
          id: 'SUP-514',
          title: 'Invoice shows old address',
          assignee: 'Unassigned',
        },
      ],
    },
    {
      id: 'triage',
      title: 'Triage',
      limit: 2,
      cards: [
        {
          id: 'SUP-505',
          title: 'Card declined at checkout',
          assignee: 'Priya',
        },
        {
          id: 'SUP-508',
          title: 'Two-factor code not arriving',
          assignee: 'Marco',
        },
      ],
    },
    {
      id: 'closed',
      title: 'Closed this week',
      collapsed: true,
      cards: [
        { id: 'SUP-481', title: 'Duplicate charge', assignee: 'Lena' },
        { id: 'SUP-486', title: 'Change billing email', assignee: 'Marco' },
        { id: 'SUP-490', title: 'Cancel annual plan', assignee: 'Priya' },
      ],
    },
  ]);

  protected readonly lastMove = signal('');

  protected readonly lanes = signal<readonly ElKanbanSwimlane[]>([
    { id: 'api', title: 'API' },
    { id: 'web', title: 'Web app' },
    { id: 'mobile', title: 'Mobile' },
  ]);

  protected readonly laneBoard = signal<readonly ElKanbanColumn<LaneTicket>[]>([
    {
      id: 'todo',
      title: 'To do',
      cards: [
        { id: 'PLT-88', title: 'Rate-limit the export endpoint', assignee: 'Marco', lane: 'api' },
        { id: 'PLT-93', title: 'Empty state for saved filters', assignee: 'Lena', lane: 'web' },
        { id: 'PLT-95', title: 'Offline banner on Android', assignee: 'Priya', lane: 'mobile' },
      ],
    },
    {
      id: 'doing',
      title: 'Doing',
      limit: 3,
      cards: [
        { id: 'PLT-81', title: 'Paginate the audit log', assignee: 'Marco', lane: 'api' },
        { id: 'PLT-90', title: 'Keyboard shortcuts sheet', assignee: 'Lena', lane: 'web' },
      ],
    },
    {
      id: 'shipped',
      title: 'Shipped',
      cards: [
        { id: 'PLT-72', title: 'Webhook retries with backoff', assignee: 'Priya', lane: 'api' },
        { id: 'PLT-79', title: 'Push notification settings', assignee: 'Marco', lane: 'mobile' },
      ],
    },
  ]);

  protected readonly lastLaneMove = signal('');

  protected onLaneMove(event: ElKanbanCardMove<LaneTicket>): void {
    const lane = (id?: string) => this.lanes().find((l) => l.id === id)?.title ?? id;
    const column = (id: string) => this.laneBoard().find((c) => c.id === id)?.title ?? id;
    this.lastLaneMove.set(
      event.previousLane === event.currentLane
        ? `${event.card.id} moved to ${column(event.currentColumn)} in ${lane(event.currentLane)}.`
        : `${event.card.id} moved from ${lane(event.previousLane)} to ${lane(event.currentLane)}, ${column(event.currentColumn)}.`,
    );
  }

  protected readonly lanesCode = `lanes = signal<ElKanbanSwimlane[]>([
  { id: 'api', title: 'API' },
  { id: 'web', title: 'Web app' },
  { id: 'mobile', title: 'Mobile' },
]);

// Each card names its lane; the board rewrites it when the card changes lane.
columns = signal<ElKanbanColumn<Ticket>[]>([
  { id: 'todo', title: 'To do', cards: [
    { id: 'PLT-88', title: 'Rate-limit the export endpoint', lane: 'api' },
  ] },
  ...
]);

<el-kanban
  [(columns)]="columns"
  [(swimlanes)]="lanes"
  ariaLabel="Platform sprint"
  collapsible
  (cardMove)="save($event)"
>
  <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
</el-kanban>

// save(): { card, previousColumn, currentColumn, previousLane, currentLane, ... }`;

  protected readonly editorialBoard = signal<readonly ElKanbanColumn<Ticket>[]>([
    {
      id: 'ideas',
      title: 'Ideas',
      cards: [
        { id: 'BLOG-41', title: 'Migrating from Angular Material', assignee: 'Sam' },
        { id: 'BLOG-44', title: 'Theming with three tokens', assignee: 'Noor' },
      ],
    },
    {
      id: 'drafting',
      title: 'Drafting',
      cards: [{ id: 'BLOG-39', title: 'Release notes for 1.2', assignee: 'Atul' }],
    },
    {
      id: 'published',
      title: 'Published',
      cards: [{ id: 'BLOG-35', title: 'Why copy-paste components', assignee: 'Noor' }],
    },
  ]);

  protected readonly lastColumnChange = signal('');
  private addedColumns = 0;

  protected addColumn(): void {
    this.addedColumns += 1;
    const id = `new-${this.addedColumns}`;
    this.editorialBoard.update((columns) => [
      ...columns,
      { id, title: `New column ${this.addedColumns}`, cards: [] },
    ]);
    this.lastColumnChange.set(`Added "New column ${this.addedColumns}".`);
  }

  protected onColumnMove(event: ElKanbanColumnMove): void {
    this.lastColumnChange.set(
      `Saved: ${event.column} moved from position ${event.previousIndex + 1} to ${event.currentIndex + 1}.`,
    );
  }

  protected onColumnRename(event: ElKanbanColumnRename): void {
    this.lastColumnChange.set(`Saved: "${event.previousTitle}" renamed to "${event.title}".`);
  }

  protected readonly lastRemoved = signal<ElKanbanColumnRemove<Ticket> | null>(null);

  protected onColumnRemove(event: ElKanbanColumnRemove<Ticket>): void {
    this.lastRemoved.set(event);
    const count = event.column.cards.length;
    this.lastColumnChange.set(
      `Removed "${event.column.title}" and ${count} ${count === 1 ? 'card' : 'cards'}.`,
    );
  }

  protected undoRemove(): void {
    const removed = this.lastRemoved();
    if (!removed) {
      return;
    }
    this.editorialBoard.update((columns) => {
      const next = [...columns];
      next.splice(Math.min(removed.index, next.length), 0, removed.column);
      return next;
    });
    this.lastRemoved.set(null);
    this.lastColumnChange.set(`Restored "${removed.column.title}".`);
  }

  protected readonly columnsCode = `<el-kanban
  [(columns)]="board"
  ariaLabel="Editorial calendar"
  reorderableColumns
  renamableColumns
  removableColumns
  (columnMove)="saveLayout()"
  (columnRename)="saveLayout()"
  (columnRemove)="lastRemoved = $event"
>
  <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
</el-kanban>
<el-button variant="outline" size="sm" (click)="addColumn()">Add column</el-button>

// component
addColumn(): void {
  const id = crypto.randomUUID();
  this.board.update((columns) => [...columns, { id, title: 'New column', cards: [] }]);
}

undoRemove({ column, index }: ElKanbanColumnRemove<Ticket>): void {
  this.board.update((columns) => columns.toSpliced(index, 0, column));
}`;

  protected onCardMove(event: ElKanbanCardMove<Ticket>): void {
    const to = this.board().find((c) => c.id === event.currentColumn);
    this.lastMove.set(
      event.previousColumn === event.currentColumn
        ? `Saved: ${event.card.id} moved to position ${event.currentIndex + 1} in ${to?.title}.`
        : `Saved: ${event.card.id} moved to ${to?.title}, position ${event.currentIndex + 1}.`,
    );
  }

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add sortable-list
npx @ng-elemental/cli add kanban`;

  protected readonly manualFilesCode = `ui/kanban/kanban.ts
ui/kanban/kanban.html
ui/kanban/kanban.scss
ui/kanban/kanban-card-def.ts
ui/kanban/kanban-column-header.ts
ui/kanban/kanban-column-header.html
ui/kanban/kanban-column-header.scss
ui/kanban/kanban-lane-header.ts
ui/kanban/kanban-lane-header.html
ui/kanban/kanban-lane-header.scss

# plus every file of sortable-list (Kanban imports it)
ui/sortable-list/…`;

  protected readonly importSnippet = `import { ElKanban, ElKanbanCard, type ElKanbanColumn } from './ui/kanban/kanban';`;

  protected readonly usageSnippet = `columns = signal<ElKanbanColumn<Ticket>[]>([
  { id: 'backlog', title: 'Backlog', cards: [...] },
  { id: 'progress', title: 'In progress', limit: 2, cards: [...] },
  { id: 'done', title: 'Done', cards: [] },
]);

<el-kanban [(columns)]="columns" ariaLabel="Payments sprint">
  <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
</el-kanban>`;

  protected readonly heroCode = `<el-kanban [(columns)]="board" ariaLabel="Payments sprint" (cardMove)="save($event)">
  <ng-template elKanbanCard let-card>
    <div class="ticket">
      <span>{{ card.title }}</span>
      <span class="ticket__meta">{{ card.id }} · {{ card.assignee }}</span>
    </div>
  </ng-template>
</el-kanban>

save(event: ElKanbanCardMove<Ticket>) {
  // columns are already updated; persist the single move
  this.api.moveTicket(event.card.id, event.currentColumn, event.currentIndex);
}`;

  protected readonly limitsCode = `{ id: 'staging', title: 'On staging', limit: 1, cards: [...] },
{ id: 'live', title: 'Live (frozen)', locked: true, cards: [...] },`;

  protected readonly enforcedCode = `<el-kanban
  [(columns)]="queue"
  ariaLabel="Support queue"
  enforceLimits
  collapsible
  (columnToggle)="saveLayout($event)"
>…</el-kanban>

// in the columns
{ id: 'triage', title: 'Triage', limit: 2, cards: [...] },
{ id: 'closed', title: 'Closed this week', collapsed: true, cards: [...] },`;

  protected readonly keyboardCode = `Tab              Move between the board and each column's handles
Up / Down        Focus the previous / next card in a column
Home / End       Focus the first / last card
Space / Enter    Pick up the focused card

While a card is picked up:
Up / Down        Move it one position
Home / End       Move it to the top / bottom of the column
Left / Right     Move it to the previous / next column (locked, collapsed and
                 full columns are skipped). With swimlanes, Right from the
                 last column continues in the next lane
Space / Enter    Drop it
Escape           Put it back where it started`;

  protected readonly scopedTokensCode = `.sprint-board {
  --el-color-surface-container-low: #f4f4f5;
  --el-color-error: #b91c1c;
  --el-radius-md: 0.5rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'columns',
      type: 'readonly ElKanbanColumn<T>[]',
      default: '[]',
      description:
        'Columns in display order, via [(columns)]. Each move replaces the affected columns with new objects and new cards arrays.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Board'",
      description: 'Name of the scrollable board region.',
    },
    {
      name: 'track',
      type: 'string',
      default: "'id'",
      description: 'Card property that identifies a card.',
    },
    {
      name: 'labelKey',
      type: 'string',
      default: "'title'",
      description:
        'Card property used for the handle name ("Move …") and announcements.',
    },
    {
      name: 'headingLevel',
      type: '2 | 3 | 4 | 5 | 6',
      default: '3',
      description:
        'aria-level of the column headings. Match your page outline.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'No cards'",
      description: 'Hint shown inside an empty column.',
    },
    {
      name: 'enforceLimits',
      type: 'boolean',
      default: 'false',
      description:
        'A column holding limit cards takes no cards from other columns: pointer drops land back in the source column and Left / Right skip it. Its own cards can still be reordered and moved out.',
    },
    {
      name: 'collapsible',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a button to each column header that collapses the column to a narrow strip with its title and count. Collapsed columns take no moves.',
    },
    {
      name: 'reorderableColumns',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a drag grip and "Move left" / "Move right" buttons to each column header. Escape cancels a grip drag. Focus stays on the moved column after a button move.',
    },
    {
      name: 'renamableColumns',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a rename button to each column header. Enter or blur saves, Escape cancels, an empty name is ignored.',
    },
    {
      name: 'removableColumns',
      type: 'boolean',
      default: 'false',
      description:
        "Adds a remove button to each column header. The column's cards go with it. Focus moves to the same button on the next column, or the board when none is left.",
    },
    {
      name: 'swimlanes',
      type: 'readonly ElKanbanSwimlane[]',
      default: '[]',
      description:
        'Rows across the columns, via [(swimlanes)]: { id, title, collapsed? }. Each column × lane cell is a drop target, and a card moved to another lane gets the lane id in its laneKey property. Cards with no matching lane show in the first lane.',
    },
    {
      name: 'laneKey',
      type: 'string',
      default: "'lane'",
      description: 'Card property that holds the lane id.',
    },
  ];

  protected readonly columnProps: PropDefinition[] = [
    {
      name: 'id',
      type: 'string',
      default: '—',
      description: 'Stable id, reported in cardMove.',
    },
    {
      name: 'title',
      type: 'string',
      default: '—',
      description: 'Column heading and list name.',
    },
    {
      name: 'cards',
      type: 'readonly T[]',
      default: '—',
      description: 'Cards in display order.',
    },
    {
      name: 'limit',
      type: 'number',
      default: '—',
      description:
        'Work-in-progress limit. Shown as "3 / 2" and in the error colour above the limit. Moves are only blocked with enforceLimits.',
    },
    {
      name: 'locked',
      type: 'boolean',
      default: 'false',
      description:
        'Cards stay visible but cannot be moved into, out of, or within the column.',
    },
    {
      name: 'collapsed',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the column as a narrow strip. Only applies with collapsible; the header button toggles it and updates columns.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'cardMove',
      type: 'ElKanbanCardMove<T>',
      default: '—',
      description:
        '{ card, previousColumn, currentColumn, previousIndex, currentIndex } once per completed move, within a column or between two. Not emitted for cancelled moves. With swimlanes it also has previousLane and currentLane, and the indexes are within the column × lane cell.',
    },
    {
      name: 'laneToggle',
      type: '{ lane: string; collapsed: boolean }',
      default: '—',
      description: 'A lane was collapsed or expanded from its header button. swimlanes is already updated.',
    },
    {
      name: 'columnToggle',
      type: '{ column: string; collapsed: boolean }',
      default: '—',
      description:
        'A column was collapsed or expanded from its header button. columns is already updated; use this to remember the layout.',
    },
    {
      name: 'columnMove',
      type: 'ElKanbanColumnMove',
      default: '—',
      description: '{ column, previousIndex, currentIndex } after a header move button or a grip drag changed the column order. Not emitted for a cancelled drag.',
    },
    {
      name: 'columnRename',
      type: 'ElKanbanColumnRename',
      default: '—',
      description: '{ column, previousTitle, title } after a rename was saved. Not emitted for an empty or unchanged name.',
    },
    {
      name: 'columnRemove',
      type: 'ElKanbanColumnRemove<T>',
      default: '—',
      description: '{ column, index } after a column was removed. column is the full column with its cards, for moving them or undoing.',
    },
  ];

  protected readonly slots: PropDefinition[] = [
    {
      name: 'ng-template[elKanbanCard]',
      type: '{ $implicit: T; index: number; column: string; lane?: string }',
      default: 'labelKey text',
      description: 'Card content next to the handle.',
    },
  ];
}
