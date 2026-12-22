import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElScrollArea } from '@ng-elemental/ui/scroll-area/scroll-area';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-scroll-area-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElScrollArea,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './scroll-area-doc.html',
  styleUrl: './page.scss',
  styles: `
    .box {
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      font-size: 0.875rem;
    }

    .box:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: var(--el-border-width-thick);
    }

    .box--tall {
      height: 13rem;
    }

    .note {
      display: grid;
      gap: var(--el-space-1);
      padding: var(--el-space-3) var(--el-space-4);
    }

    .note + .note {
      border-top: var(--el-border-width) solid var(--el-color-outline-variant);
    }

    .note span,
    .month span {
      color: var(--el-color-on-surface-variant);
    }

    .months {
      display: flex;
      width: max-content;
    }

    .month {
      display: grid;
      gap: var(--el-space-1);
      width: 8rem;
      padding: var(--el-space-4);
      font-variant-numeric: tabular-nums;
    }

    .month + .month {
      border-inline-start: var(--el-border-width) solid var(--el-color-outline-variant);
    }
  `,
})
export class ScrollAreaDocPage {
  protected readonly installTab = signal('cli');

  protected readonly notes = [
    { version: '2026.12', text: 'Reminders can go out on a weekday of your choice.' },
    { version: '2026.11', text: 'Bank transfers are matched to invoices by reference.' },
    { version: '2026.10', text: 'Credit notes show the invoice they belong to.' },
    { version: '2026.9', text: 'Search finds customers by VAT number.' },
    { version: '2026.8', text: 'Exports run in the background and arrive by email.' },
    { version: '2026.7', text: 'Drafts are saved while you type.' },
    { version: '2026.6', text: 'Invoices can be sent in French and Dutch.' },
  ];
  protected readonly months = [
    { name: 'January', total: '€41,200' },
    { name: 'February', total: '€38,950' },
    { name: 'March', total: '€44,010' },
    { name: 'April', total: '€42,700' },
    { name: 'May', total: '€47,320' },
    { name: 'June', total: '€45,880' },
    { name: 'July', total: '€39,640' },
    { name: 'August', total: '€36,410' },
    { name: 'September', total: '€48,900' },
    { name: 'October', total: '€50,150' },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add scroll-area`;

  protected readonly manualFilesCode = `ui/scroll-area/scroll-area.ts
ui/scroll-area/scroll-area.html
ui/scroll-area/scroll-area.scss`;

  protected readonly importSnippet = `import { ElScrollArea } from './ui/scroll-area/scroll-area';`;

  protected readonly usageSnippet = `<el-scroll-area style="max-height: 12rem" ariaLabel="Release notes" tabindex="0">
  …
</el-scroll-area>`;

  protected readonly heroCode = `<el-scroll-area class="notes" ariaLabel="Release notes" tabindex="0">
  @for (note of notes; track note.version) {
    <div class="note">
      <strong>{{ note.version }}</strong>
      <span>{{ note.text }}</span>
    </div>
  }
</el-scroll-area>

/* styles */
.notes {
  height: 12rem;
  border: var(--el-border-width) solid var(--el-color-outline-variant);
  border-radius: var(--el-radius-sm);
}`;

  protected readonly sidewaysCode = `<el-scroll-area orientation="horizontal" ariaLabel="Revenue by month" tabindex="0">
  <div class="months">
    @for (month of months; track month.name) {
      <div class="month">
        <span>{{ month.name }}</span>
        <strong>{{ month.total }}</strong>
      </div>
    }
  </div>
</el-scroll-area>

/* styles */
.months {
  display: flex;
  width: max-content;
}`;

  protected readonly scopedTokensCode = `.audit-log {
  --el-color-outline-variant: var(--el-color-outline);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'orientation',
      type: "'vertical' | 'horizontal' | 'both'",
      default: "'vertical'",
      description: 'Direction that scrolls. The other one is cut off.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the region for screen readers.',
    },
  ];
}
