import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTransfer, type ElTransferItem } from '@ng-elemental/ui/transfer/transfer';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: columns of a fictional invoice report. */
const COLUMNS: ElTransferItem[] = [
  { id: 'invoice', label: 'Invoice' },
  { id: 'customer', label: 'Customer' },
  { id: 'country', label: 'Country' },
  { id: 'created', label: 'Created' },
  { id: 'owner', label: 'Owner' },
  { id: 'plan', label: 'Plan' },
  { id: 'amount', label: 'Amount' },
  { id: 'status', label: 'Status' },
  { id: 'tax-id', label: 'Tax ID', description: 'Needs the finance role', disabled: true },
];

/** Sample data: notification channels of a fictional on-call rota. */
const CHANNELS: ElTransferItem[] = [
  { id: 'email', label: 'Email', description: 'ops@example.com' },
  { id: 'sms', label: 'SMS', description: '+00 5550 0100' },
  { id: 'slack', label: 'Chat channel', description: '#incidents' },
  { id: 'phone', label: 'Phone call', description: 'After 10 minutes' },
  { id: 'pager', label: 'Pager app', description: 'Primary on-call' },
];

@Component({
  selector: 'app-transfer-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElTransfer,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './transfer-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class TransferDocPage {
  protected readonly installTab = signal('cli');
  protected readonly columns = COLUMNS;
  protected readonly channels = CHANNELS;
  protected readonly shown = signal(['invoice', 'amount', 'status']);
  protected readonly escalation = signal(['pager', 'phone']);
  protected readonly escalationText = computed(() => this.escalation().join(' → ') || 'none');

  protected readonly heroCode = `<el-transfer
  [items]="columns"
  [(value)]="shown"
  sourceTitle="Available columns"
  targetTitle="Selected"
/>

// component
columns: ElTransferItem[] = [
  { id: 'invoice', label: 'Invoice' },
  { id: 'customer', label: 'Customer' },
  { id: 'tax-id', label: 'Tax ID', description: 'Needs the finance role', disabled: true },
  // …
];
shown = signal(['invoice', 'amount', 'status']);`;

  protected readonly addCode = `npx @ng-elemental/cli add transfer`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add button checkbox icon sortable-list`;
  protected readonly manualFilesCode = `ui/transfer/transfer.ts
ui/transfer/transfer.html
ui/transfer/transfer.scss`;
  protected readonly importSnippet = `import { ElTransfer } from './ui/transfer/transfer';`;

  protected readonly reorderCode = `<el-transfer
  [items]="channels"
  [(value)]="escalation"
  sourceTitle="Channels"
  targetTitle="Escalation order"
  reorderable
/>`;

  protected readonly formCode = `<el-transfer [formField]="report.columns" [items]="columns" />

// component
model = signal({ columns: ['invoice', 'status'] });
report = form(this.model);`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'ElTransferItem[]',
      default: '[]',
      description: '{ id, label, description?, disabled? }. The source list keeps this order.',
    },
    {
      name: 'value',
      type: 'string[]',
      default: '[]',
      description: 'Ids in the target list, in its order. Bind with [(value)] or a form.',
    },
    { name: 'sourceTitle', type: 'string', default: "'Available'", description: 'Heading of the source list, also used in the move button names.' },
    { name: 'targetTitle', type: 'string', default: "'Selected'", description: 'Heading of the target list, also used in the move button names.' },
    { name: 'searchable', type: 'boolean', default: 'true', description: 'A search field above each list. It matches label and description, any case.' },
    { name: 'searchPlaceholder', type: 'string', default: "'Search'", description: 'Placeholder of both search fields.' },
    {
      name: 'reorderable',
      type: 'boolean',
      default: 'false',
      description: 'Drag handles in the target list, built on el-sortable-list. Hidden while the target search has text.',
    },
    { name: 'emptyText', type: 'string', default: "'No items'", description: 'Shown in a list with no rows.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables checkboxes, search fields and buttons.' },
    { name: 'invalid, touched', type: 'boolean', default: 'false', description: 'Set by Angular forms.' },
  ];
}
