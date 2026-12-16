import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElSortableGroup,
  ElSortableItem,
  ElSortableList,
  type ElSortableListReorder,
  type ElSortableTransfer,
} from '@ng-elemental/ui/sortable-list/sortable-list';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface ReleaseStep {
  id: string;
  label: string;
  owner: string;
}

interface Ticket {
  id: string;
  label: string;
  points: number;
}

interface Track {
  id: number;
  label: string;
  length: string;
}

@Component({
  selector: 'app-sortable-list-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElSortableList,
    ElSortableItem,
    ElSortableGroup,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './sortable-list-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-sortable-demo__row {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .docs-sortable-demo__meta {
      color: var(--el-color-on-surface-variant);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .docs-sortable-demo__board {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: 1.5rem;
    }

    .docs-sortable-demo__column-title {
      margin: 0 0 0.5rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--el-color-on-surface-variant);
    }

    .docs-sortable-demo__status {
      min-height: 1.25rem;
      margin: 0.75rem 0 0;
      font-size: 0.8125rem;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class SortableListDocPage {
  protected readonly installTab = signal('cli');

  protected readonly steps = signal<readonly ReleaseStep[]>([
    { id: 'freeze', label: 'Freeze the release branch', owner: 'Priya' },
    { id: 'changelog', label: 'Write the changelog', owner: 'Marco' },
    { id: 'smoke', label: 'Run smoke tests on staging', owner: 'Lena' },
    { id: 'tag', label: 'Tag v2.4.0', owner: 'Priya' },
    { id: 'announce', label: 'Post in #releases', owner: 'Marco' },
  ]);

  protected readonly columns = signal<readonly string[]>([
    'Name',
    'Email',
    'Role',
    'Last active',
  ]);

  protected readonly tracks = signal<readonly Track[]>([
    { id: 1, label: 'Opening credits', length: '1:12' },
    { id: 2, label: 'Interview with the founders', length: '18:40' },
    { id: 3, label: 'Listener questions', length: '9:05' },
    { id: 4, label: 'Outro', length: '0:45' },
  ]);
  protected readonly lastMove = signal('');

  protected readonly backlog = signal<readonly Ticket[]>([
    { id: 'PAY-212', label: 'Retry failed card payments', points: 5 },
    { id: 'PAY-219', label: 'Show VAT on receipts', points: 2 },
    { id: 'PAY-224', label: 'Export payouts as CSV', points: 3 },
  ]);
  protected readonly sprint = signal<readonly Ticket[]>([
    { id: 'PAY-198', label: 'Refund partial orders', points: 8 },
  ]);
  protected readonly lastTransfer = signal('');

  protected onTicketTransfer(event: ElSortableTransfer): void {
    const ticket = event.item as Ticket;
    const column = event.currentKey === 'sprint' ? 'This sprint' : 'Backlog';
    this.lastTransfer.set(
      `Saved: ${ticket.id} moved to ${column}, position ${event.currentIndex + 1}.`,
    );
  }

  protected onTrackReorder(event: ElSortableListReorder<Track>): void {
    this.lastMove.set(
      `Saved: "${event.item.label}" moved from ${event.previousIndex + 1} to ${event.currentIndex + 1}.`,
    );
  }

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add sortable-list`;

  protected readonly manualFilesCode = `ui/sortable-list/sortable-list.ts
ui/sortable-list/sortable-list.html
ui/sortable-list/sortable-list.scss
ui/sortable-list/sortable-item-def.ts
ui/sortable-list/sortable-list-utils.ts
ui/sortable-list/sortable-group.ts`;

  protected readonly importSnippet = `import { ElSortableItem, ElSortableList } from './ui/sortable-list/sortable-list';`;

  protected readonly usageSnippet = `<el-sortable-list [(items)]="steps" ariaLabel="Release checklist">
  <ng-template elSortableItem let-step>{{ step.label }}</ng-template>
</el-sortable-list>`;

  protected readonly heroCode = `<el-sortable-list [(items)]="steps" ariaLabel="Release checklist">
  <ng-template elSortableItem let-step>
    <div class="release-step">
      <span>{{ step.label }}</span>
      <span class="release-step__owner">{{ step.owner }}</span>
    </div>
  </ng-template>
</el-sortable-list>`;

  protected readonly stringsCode = `columns = signal(['Name', 'Email', 'Role', 'Last active']);

<el-sortable-list [(items)]="columns" ariaLabel="Column order" />`;

  protected readonly saveCode = `<el-sortable-list
  [(items)]="tracks"
  ariaLabel="Episode running order"
  (reorder)="save($event)"
>
  <ng-template elSortableItem let-track let-i="index">
    {{ i + 1 }}. {{ track.label }} · {{ track.length }}
  </ng-template>
</el-sortable-list>

save(event: ElSortableListReorder<Track>) {
  // event.item, event.previousIndex, event.currentIndex
  this.api.moveTrack(event.item.id, event.currentIndex);
}`;

  protected readonly connectedCode = `<div class="board" elSortableGroup (transfer)="save($event)">
  <section>
    <h3 id="backlog-title">Backlog</h3>
    <el-sortable-list key="backlog" [(items)]="backlog" ariaLabelledby="backlog-title">
      <ng-template elSortableItem let-ticket>{{ ticket.id }} {{ ticket.label }}</ng-template>
    </el-sortable-list>
  </section>
  <section>
    <h3 id="sprint-title">This sprint</h3>
    <el-sortable-list key="sprint" [(items)]="sprint" ariaLabelledby="sprint-title">
      <ng-template elSortableItem let-ticket>{{ ticket.id }} {{ ticket.label }}</ng-template>
    </el-sortable-list>
  </section>
</div>

save(event: ElSortableTransfer) {
  // Both arrays are already updated.
  // event.previousKey 'backlog', event.currentKey 'sprint', plus both indexes
  this.api.moveTicket(event.item.id, event.currentKey, event.currentIndex);
}`;

  protected readonly disabledCode = `<el-sortable-list [(items)]="steps" [disabled]="saving()" ariaLabel="Release checklist">
  ...
</el-sortable-list>`;

  protected readonly keyboardCode = `Tab              Move into or out of the list
Up / Down        Focus the previous / next handle
Home / End       Focus the first / last handle
Space / Enter    Pick up the focused row

While a row is picked up:
Up / Down        Move it one position
Home / End       Move it to the top / bottom
Space / Enter    Drop it
Left / Right     Move it to the previous / next list (inside elSortableGroup)
Escape           Put it back where it started (also cancels a pointer drag)`;

  protected readonly scopedTokensCode = `.release-board {
  --el-color-primary: #0f766e;
  --el-color-outline-variant: #cbd5e1;
  --el-radius-sm: 0.25rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'readonly T[]',
      default: '[]',
      description:
        'Rows in display order, via [(items)]. Replaced with a new array once per completed move.',
    },
    {
      name: 'track',
      type: 'string',
      default: "'id'",
      description:
        'Property that identifies a row. Strings and numbers are tracked by value; missing keys fall back to the index.',
    },
    {
      name: 'labelKey',
      type: 'string',
      default: "'label'",
      description:
        'Property used for the handle name ("Move …") and announcements. Strings and numbers are used as-is.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name of the list.',
    },
    {
      name: 'ariaLabelledby',
      type: 'string',
      default: "''",
      description: 'Id of a visible heading that names the list.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every handle. Rows stay visible and readable.',
    },
    {
      name: 'acceptIncoming',
      type: 'boolean',
      default: 'true',
      description:
        'Inside an elSortableGroup, false stops rows from other lists landing here (pointer drops stay in their list, Left / Right skip this one). Its own rows can still be reordered and moved out.',
    },
    {
      name: 'key',
      type: 'string',
      default: "'el-sortable-list-N'",
      description:
        'Identifies the list in elSortableGroup transfer events (previousKey / currentKey).',
    },
    {
      name: 'autoScroll',
      type: 'boolean',
      default: 'true',
      description:
        'Scrolls the nearest scrollable ancestors, then the page, while a dragged row is held within 3rem of their edge.',
    },
    {
      name: 'instructions',
      type: 'string',
      default: 'English keyboard hint',
      description:
        'Text linked to each handle with aria-describedby. Override it to translate. Inside a group the default also mentions Left / Right.',
    },
  ];

  protected readonly groupOutputs: PropDefinition[] = [
    {
      name: 'transfer',
      type: 'ElSortableTransfer',
      default: '—',
      description:
        "{ item, previousKey, currentKey, previousIndex, currentIndex } after a row moves to another list. Both lists' items are already updated; reorder is not emitted for these moves.",
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'reorder',
      type: 'ElSortableListReorder<T>',
      default: '—',
      description:
        '{ item, previousIndex, currentIndex } after a drop that changed the order. Not emitted for cancelled moves or drops in place.',
    },
  ];

  protected readonly slots: PropDefinition[] = [
    {
      name: 'ng-template[elSortableItem]',
      type: '{ $implicit: T; index: number }',
      default: 'label text',
      description:
        'Row content next to the handle. Without it, the row shows the labelKey value.',
    },
  ];
}
