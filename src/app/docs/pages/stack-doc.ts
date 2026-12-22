import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElStack } from '@ng-elemental/ui/stack/stack';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-stack-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBadge,
    ElButton,
    ElChip,
    ElStack,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './stack-doc.html',
  styleUrl: './page.scss',
  styles: `
    .muted {
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }

    .shrink {
      min-width: 0;
    }
  `,
})
export class StackDocPage {
  protected readonly installTab = signal('cli');

  protected readonly labels = [
    'Billing',
    'Refund',
    'Card payment',
    'Bank transfer',
    'VAT number',
    'Receipt',
    'Failed payment',
  ];

  protected readonly addCode = `npx @ng-elemental/cli add stack`;

  protected readonly manualFilesCode = `ui/stack/stack.ts
ui/stack/stack.html
ui/stack/stack.scss`;

  protected readonly importSnippet = `import { ElStack } from './ui/stack/stack';`;

  protected readonly usageSnippet = `<el-stack gap="3">
  <el-label htmlFor="email">Email</el-label>
  <el-input inputId="email" type="email" />
  <el-button>Send invite</el-button>
</el-stack>`;

  protected readonly heroCode = `<el-stack gap="4">
  <el-stack gap="1">
    <strong>Card charged twice for March</strong>
    <span>SUP-1042, opened 2 hours ago by Marta Lindqvist</span>
  </el-stack>
  <el-stack direction="row" gap="2">
    <el-badge content="Billing" color="neutral" />
    <el-badge content="Urgent" color="error" />
  </el-stack>
  <el-stack direction="row" gap="3">
    <el-button size="sm">Reply</el-button>
    <el-button size="sm" variant="outline">Assign</el-button>
  </el-stack>
</el-stack>`;

  protected readonly rowCode = `<el-stack direction="row" justify="between" align="center" gap="3">
  <el-stack gap="1" style="min-width: 0">
    <strong>Invoices</strong>
    <span>14 open, 3 overdue</span>
  </el-stack>
  <el-button iconStart="plus">New invoice</el-button>
</el-stack>`;

  protected readonly wrapCode = `<el-stack direction="row" gap="2" wrap>
  @for (label of labels; track label) {
    <el-chip type="suggestion">{{ label }}</el-chip>
  }
</el-stack>`;

  protected readonly scopedTokensCode = `.dense-panel {
  --el-space-4: 0.75rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'direction',
      type: "'row' | 'column'",
      default: "'column'",
      description: 'Side by side or on top of each other.',
    },
    {
      name: 'gap',
      type: "'1' | '2' | '3' | '4' | '5' | '6' | '8'",
      default: "'4'",
      description: 'Step of the spacing scale between the items.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end' | 'stretch'",
      default: "'stretch'",
      description: 'Position across the direction.',
    },
    {
      name: 'justify',
      type: "'start' | 'center' | 'end' | 'between'",
      default: "'start'",
      description: 'Position along the direction.',
    },
    {
      name: 'wrap',
      type: 'boolean',
      default: 'false',
      description: 'Lets items go to a new line.',
    },
  ];
}
