import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElColumnSelector,
  type ElColumnOption,
} from '@ng-elemental/ui/column-selector/column-selector';
import { ElTable, ElTableColumn } from '@ng-elemental/ui/table/table';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const ORDERS = [
  {
    id: 'ORD-1042',
    customer: 'Northwind Traders',
    status: 'Shipped',
    total: '€1,240.00',
    placed: '28 Nov 2026',
    owner: 'Priya Shah',
  },
  {
    id: 'ORD-1043',
    customer: 'Contoso Ltd',
    status: 'Pending',
    total: '€86.50',
    placed: '29 Nov 2026',
    owner: 'Jonas Berg',
  },
  {
    id: 'ORD-1044',
    customer: 'Fabrikam',
    status: 'Refunded',
    total: '€410.00',
    placed: '1 Dec 2026',
    owner: 'Priya Shah',
  },
];

@Component({
  selector: 'app-column-selector-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElColumnSelector,
    ElTable,
    ElTableColumn,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './column-selector-doc.html',
  styleUrl: './page.scss',
})
export class ColumnSelectorDocPage {
  protected readonly installTab = signal('cli');

  protected readonly orders = ORDERS;

  protected readonly columns: ElColumnOption[] = [
    { name: 'id', label: 'Order', locked: true },
    { name: 'customer', label: 'Customer' },
    { name: 'status', label: 'Status' },
    { name: 'total', label: 'Total' },
    { name: 'placed', label: 'Placed' },
    { name: 'owner', label: 'Account owner' },
  ];

  protected readonly hidden = signal<readonly string[]>(['placed', 'owner']);
  protected readonly compactHidden = signal<readonly string[]>([]);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add column-selector`;

  protected readonly manualFilesCode = `ui/column-selector/column-selector.ts
ui/column-selector/column-selector.html
ui/column-selector/column-selector.scss`;

  protected readonly dependenciesNote = `ui/popover/
ui/checkbox/
ui/icon/`;

  protected readonly importSnippet = `import { ElColumnSelector, type ElColumnOption } from './ui/column-selector/column-selector';`;

  protected readonly usageSnippet = `<el-column-selector [columns]="columns" [(hidden)]="hidden" />`;

  protected readonly heroCode = `<el-column-selector [columns]="columns" [(hidden)]="hidden" />

<el-table [data]="orders" [hiddenColumns]="hidden()" ariaLabel="Orders">
  <el-table-column name="id" label="Order" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="status" label="Status" />
  <el-table-column name="total" label="Total" align="end" />
  <el-table-column name="placed" label="Placed" />
  <el-table-column name="owner" label="Account owner" />
</el-table>`;

  protected readonly componentCode = `columns: ElColumnOption[] = [
  { name: 'id', label: 'Order', locked: true },
  { name: 'customer', label: 'Customer' },
  { name: 'status', label: 'Status' },
  { name: 'total', label: 'Total' },
  { name: 'placed', label: 'Placed' },
  { name: 'owner', label: 'Account owner' },
];

hidden = signal<readonly string[]>(['placed', 'owner']);`;

  protected readonly persistCode = `const KEY = 'orders.hiddenColumns';

hidden = signal<readonly string[]>(
  JSON.parse(localStorage.getItem(KEY) ?? '["placed","owner"]'),
);

constructor() {
  effect(() => localStorage.setItem(KEY, JSON.stringify(this.hidden())));
}`;

  protected readonly compactCode = `<el-column-selector
  [columns]="columns"
  [(hidden)]="hidden"
  size="sm"
  label="View"
  legend="Visible fields"
  position="end"
/>`;

  protected readonly scopedTokensCode = `.orders-toolbar {
  --el-color-outline-variant: #94a3b8;
  --el-color-hover: #f1f5f9;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'columns',
      type: 'readonly ElColumnOption[]',
      default: 'required',
      description:
        'Columns in display order: { name, label?, locked? }. name matches el-table-column name.',
    },
    {
      name: 'hidden',
      type: 'readonly string[]',
      default: '[]',
      description:
        'Names of hidden columns via [(hidden)]. Pass the same signal to el-table [hiddenColumns].',
    },
    {
      name: 'label',
      type: 'string',
      default: "'Columns'",
      description:
        'Trigger text. The accessible name adds the count, e.g. "Columns, 4 of 6 shown".',
    },
    {
      name: 'legend',
      type: 'string',
      default: "'Show columns'",
      description: 'Fieldset legend and dialog name inside the panel.',
    },
    {
      name: 'showAllLabel',
      type: 'string',
      default: "'Show all'",
      description: 'Text of the button that clears hidden.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: 'Trigger height and font size. Matches el-button sizes.',
    },
    {
      name: 'position',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'bottom'",
      description: 'Preferred panel side; flips when there is no room.',
    },
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Panel state via [(open)].',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the trigger.',
    },
  ];
}
