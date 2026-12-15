import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElSortableItem,
  ElSortableList,
  type ElSortableListReorder,
  ElTab,
  ElTabContent,
  ElTabs,
} from '@ng-elemental/ui';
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
ui/sortable-list/sortable-list-utils.ts`;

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
      name: 'instructions',
      type: 'string',
      default: 'English keyboard hint',
      description:
        'Text linked to each handle with aria-describedby. Override it to translate.',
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
