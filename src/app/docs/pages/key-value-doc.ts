import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElKeyValue } from '@ng-elemental/ui/key-value/key-value';
import { ElKeyValueItem } from '@ng-elemental/ui/key-value/key-value-item';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-key-value-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElKeyValue,
    ElKeyValueItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './key-value-doc.html',
  styleUrl: './page.scss',
})
export class KeyValueDocPage {
  protected readonly installTab = signal('cli');
  protected readonly lastCopied = signal('');
  protected readonly sizes = ['sm', 'md', 'lg'] as const;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon button key-value`;

  protected readonly manualFilesCode = `ui/key-value/key-value.ts
ui/key-value/key-value.scss
ui/key-value/key-value-item.ts
ui/key-value/key-value-item.html
ui/key-value/key-value-item.scss`;

  protected readonly importSnippet = `import { ElKeyValue } from './ui/key-value/key-value';
import { ElKeyValueItem } from './ui/key-value/key-value-item';`;

  protected readonly usageSnippet = `<el-key-value ariaLabel="Order details">
  <el-key-value-item label="Order">#10482</el-key-value-item>
</el-key-value>`;

  protected readonly heroCode = `<el-key-value ariaLabel="Order details" divided>
  <el-key-value-item label="Order">#10482</el-key-value-item>
  <el-key-value-item label="Placed">12 Dec 2026, 14:05</el-key-value-item>
  <el-key-value-item label="Ship to">
    Mara Okafor, 18 Wren Lane, Leeds LS6 2QB
  </el-key-value-item>
  <el-key-value-item label="Total">£84.20</el-key-value-item>
</el-key-value>`;

  protected readonly stackedCode = `<el-key-value layout="stacked" ariaLabel="Invoice">
  <el-key-value-item label="Billed to">Northwind Ltd</el-key-value-item>
  <el-key-value-item label="Due">31 Dec 2026</el-key-value-item>
  <el-key-value-item label="Amount">€2,400.00</el-key-value-item>
</el-key-value>`;

  protected readonly copyCode = `<el-key-value ariaLabel="API credentials" divided>
  <el-key-value-item label="Project ID" copyable mono>
    prj_7fk2m9qx41
  </el-key-value-item>
  <el-key-value-item
    label="Publishable key"
    copyable
    mono
    copyText="pk_live_51HkT2vLx9qPz0aB"
    (copied)="lastCopied.set($event)"
  >
    pk_live_51Hk…0aB
  </el-key-value-item>
</el-key-value>`;

  protected readonly sizesCode = `<el-key-value size="sm" ariaLabel="Plan">…</el-key-value>
<el-key-value size="md" ariaLabel="Plan">…</el-key-value>
<el-key-value size="lg" ariaLabel="Plan">…</el-key-value>`;

  protected readonly keyWidthCode = `<el-key-value keyWidth="7rem" ariaLabel="Server">
  <el-key-value-item label="Host">db-primary-03</el-key-value-item>
  <el-key-value-item label="Uptime">41 days</el-key-value-item>
</el-key-value>`;

  protected readonly scopedTokensCode = `.order-summary {
  --el-color-on-surface-variant: #52525b; /* keys */
  --el-color-outline-variant: #e4e4e7; /* dividers */
}`;

  protected readonly keyValueProps: PropDefinition[] = [
    {
      name: 'layout',
      type: "'horizontal' | 'stacked'",
      default: "'horizontal'",
      description:
        'Key beside the value, or above it. Horizontal falls back to stacked when the list is narrower than 24rem.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Font size and row spacing.',
    },
    {
      name: 'divided',
      type: 'boolean',
      default: 'false',
      description: 'Rule between items.',
    },
    {
      name: 'keyWidth',
      type: 'string',
      default: "'12rem'",
      description: 'Key column width in the horizontal layout. Any CSS length.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Accessible name of the list, e.g. "Order details".',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description: 'Key text. Also names the value for screen readers.',
    },
    {
      name: 'copyable',
      type: 'boolean',
      default: 'false',
      description: 'Adds a copy button after the value.',
    },
    {
      name: 'copyText',
      type: 'string',
      default: "''",
      description:
        'Text written to the clipboard. Defaults to the rendered value, so set it when the value is truncated or formatted.',
    },
    {
      name: 'mono',
      type: 'boolean',
      default: 'false',
      description: 'Monospace value for IDs, hashes, and keys.',
    },
    {
      name: '(copied)',
      type: 'string',
      default: '—',
      description: 'Emits the copied text after the clipboard write succeeds.',
    },
  ];
}
