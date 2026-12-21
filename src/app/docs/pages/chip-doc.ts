import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-chip-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElChip,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './chip-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-chip-stack {
      align-items: flex-start;
    }
  `,
})
export class ChipDocPage {
  protected readonly installTab = signal('cli');

  protected readonly mine = signal(true);
  protected readonly hasPr = signal(false);
  protected readonly overdue = signal(false);
  protected readonly issueCount = computed(() => {
    const parts = [
      this.mine() ? 'assigned to you' : '',
      this.hasPr() ? 'with a pull request' : '',
      this.overdue() ? 'past their due date' : '',
    ].filter(Boolean);
    // Illustrative counts for a 64-issue project.
    let count = 64;
    if (this.mine()) count = Math.round(count * 0.19);
    if (this.hasPr()) count = Math.round(count * 0.5);
    if (this.overdue()) count = Math.round(count * 0.34);
    return parts.length
      ? `${count} open issues ${parts.join(', ')}`
      : `${count} open issues`;
  });

  protected readonly statuses = ['Draft', 'Sent', 'Paid', 'Overdue'];
  protected readonly statusFilter = signal<string[]>(['Sent', 'Overdue']);
  protected readonly statusSummary = computed(() => {
    const picked = this.statusFilter();
    return picked.length ? picked.join(', ') : 'all invoices';
  });

  protected readonly allTags = ['Q4', 'Retainer', 'EU VAT', 'Net 30'];
  protected readonly tags = signal([...this.allTags]);

  protected readonly replies = ['Thanks, received', 'Can we move it to Friday?'];
  protected readonly lastAction = signal('');

  protected toggleStatus(status: string, on: boolean): void {
    this.statusFilter.update((picked) =>
      on ? [...picked, status] : picked.filter((s) => s !== status),
    );
  }

  protected removeTag(tag: string): void {
    this.tags.update((items) => items.filter((item) => item !== tag));
  }

  protected resetTags(): void {
    this.tags.set([...this.allTags]);
  }

  protected readonly heroCode = `<div role="group" aria-label="Filter issues">
  <el-chip type="filter" [(selected)]="mine">Assigned to me</el-chip>
  <el-chip type="filter" [(selected)]="hasPr">Has pull request</el-chip>
  <el-chip type="filter" [(selected)]="overdue">Overdue</el-chip>
</div>

// component
mine = signal(true);
hasPr = signal(false);
overdue = signal(false);`;

  protected readonly addCode = `npx @ng-elemental/cli add chip`;

  protected readonly manualFilesCode = `ui/chip/chip.ts
ui/chip/chip.html
ui/chip/chip.scss`;

  protected readonly importSnippet = `import { ElChip } from './ui/chip/chip';`;

  protected readonly usageSnippet = `<el-chip type="filter" [(selected)]="unreadOnly">Unread</el-chip>
<el-chip type="assist" iconStart="paperclip" (clicked)="attach()">Attach file</el-chip>`;

  protected readonly filterCode = `<div role="group" aria-label="Invoice status">
  @for (status of statuses; track status) {
    <el-chip
      type="filter"
      [selected]="picked().includes(status)"
      (selectedChange)="toggle(status, $event)"
    >
      {{ status }}
    </el-chip>
  }
</div>`;

  protected readonly removableCode = `@for (tag of tags(); track tag) {
  <el-chip
    type="suggestion"
    appearance="filled"
    removable
    [removeLabel]="'Remove ' + tag"
    (removed)="tags.update((all) => all.filter((t) => t !== tag))"
  >
    {{ tag }}
  </el-chip>
}`;

  protected readonly assistCode = `<el-chip type="assist" iconStart="paperclip" (clicked)="attach()">
  Attach file
</el-chip>
<el-chip type="suggestion" (clicked)="reply('Thanks, received')">
  Thanks, received
</el-chip>`;

  protected readonly colorCode = `<el-chip type="suggestion" color="success">Paid</el-chip>
<el-chip type="suggestion" color="error">Overdue</el-chip>
<el-chip type="assist" appearance="elevated">Elevated</el-chip>
<el-chip type="assist" disabled>Disabled</el-chip>`;

  protected readonly scopedTokensCode = `.invoice-filters {
  --el-color-secondary-container: var(--el-color-surface-container-high);
  --el-radius-sm: 1rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'type',
      type: "'assist' | 'filter' | 'suggestion'",
      default: "'assist'",
      description: 'filter toggles selected; assist and suggestion emit clicked.',
    },
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description: 'On state of a filter chip. Bind [(selected)]. Ignored by the other types.',
    },
    {
      name: 'appearance',
      type: "'outlined' | 'filled' | 'elevated'",
      default: "'outlined'",
      description: 'Surface of assist and suggestion chips. A filter chip is outlined when off, filled when on.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Status tint. Say the same thing in the label.',
    },
    {
      name: 'iconStart',
      type: 'string | ElIconData',
      default: "''",
      description: 'Icon object or name at the start. A selected filter chip shows a check instead.',
    },
    {
      name: 'removable',
      type: 'boolean',
      default: 'false',
      description: 'Adds a close button that emits removed.',
    },
    {
      name: 'removeLabel',
      type: 'string',
      default: "'Remove'",
      description: "Accessible name of the close button. Include the label: 'Remove Retainer'.",
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the chip and its close button.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Replaces the label as the accessible name, for icon-only chips.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'selectedChange',
      type: 'boolean',
      default: '—',
      description: 'A filter chip was toggled. The change half of [(selected)].',
    },
    {
      name: 'clicked',
      type: 'void',
      default: '—',
      description: 'An assist or suggestion chip was activated.',
    },
    {
      name: 'removed',
      type: 'void',
      default: '—',
      description: 'The close button was activated. Remove the item yourself.',
    },
  ];
}
