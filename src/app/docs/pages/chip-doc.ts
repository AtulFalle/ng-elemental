import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
})
export class ChipDocPage {
  protected readonly installTab = signal('cli');

  protected readonly filterActive = signal(true);
  protected readonly tags = signal(['Angular', 'Material', 'Design']);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add chip`;

  protected readonly manualFilesCode = `ui/chip/chip.ts
ui/chip/chip.html
ui/chip/chip.scss`;

  protected readonly importSnippet = `import { ElChip } from './ui/chip/chip';`;

  protected readonly usageSnippet = `<el-chip type="filter" [(selected)]="active">Filter</el-chip>`;

  protected readonly assistCode = `<el-chip type="assist" iconStart="key">Assist</el-chip>
<el-chip type="assist" (clicked)="onAssist()">Action</el-chip>`;

  protected readonly filterCode = `<el-chip type="filter" [(selected)]="active">Filter</el-chip>`;

  protected readonly suggestionCode = `<el-chip type="suggestion" appearance="filled" [removable]="true" (removed)="onRemove()">
  Tag
</el-chip>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'type',
      type: "'assist' | 'filter' | 'suggestion'",
      default: "'assist'",
      description: 'Chip category: assist actions, filter toggles, or suggestions.',
    },
    {
      name: 'appearance',
      type: "'outlined' | 'filled' | 'elevated'",
      default: "'outlined'",
      description:
        'Surface style for suggestion chips. Filter chips switch between outlined and filled based on selection.',
    },
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'neutral'",
      description: 'Semantic tone for status chips.',
    },
    {
      name: 'iconStart',
      type: 'string',
      default: "''",
      description:
        'Font Awesome icon name for the start icon. Filter chips show check automatically when selected.',
    },
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description: 'Two-way bindable selection state for filter chips via [(selected)].',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Non-interactive chip state.',
    },
    {
      name: 'removable',
      type: 'boolean',
      default: 'false',
      description: 'Shows a close button at the end.',
    },
    {
      name: 'removeLabel',
      type: 'string',
      default: "'Remove'",
      description: 'Accessible label for the close button.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Accessible name when visible label text is insufficient.',
    },
    {
      name: 'clicked',
      type: 'void',
      default: '—',
      description: 'Emitted when assist or suggestion chip body is activated.',
    },
    {
      name: 'removed',
      type: 'void',
      default: '—',
      description: 'Emitted when the close button is clicked.',
    },
  ];

  protected removeTag(tag: string): void {
    this.tags.update((items) => items.filter((item) => item !== tag));
  }
}
