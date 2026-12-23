import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElFilterBar, setFilter, type ElFilter } from '@ng-elemental/ui/filter-bar/filter-bar';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface Order {
  id: string;
  customer: string;
  status: 'shipped' | 'pending' | 'returned';
  region: 'eu' | 'na' | 'apac';
}

const STATUS_LABELS: Record<Order['status'], string> = {
  shipped: 'Shipped',
  pending: 'Pending',
  returned: 'Returned',
};

const REGION_LABELS: Record<Order['region'], string> = {
  eu: 'Europe',
  na: 'North America',
  apac: 'Asia Pacific',
};

const ORDERS: Order[] = [
  { id: '10482', customer: 'Acme Tools', status: 'shipped', region: 'eu' },
  { id: '10483', customer: 'Birch & Co', status: 'pending', region: 'na' },
  { id: '10484', customer: 'Kettle Labs', status: 'shipped', region: 'apac' },
  { id: '10485', customer: 'Acme Tools', status: 'returned', region: 'eu' },
  { id: '10486', customer: 'Northwind', status: 'pending', region: 'eu' },
  { id: '10487', customer: 'Lumen Print', status: 'shipped', region: 'na' },
];

@Component({
  selector: 'app-filter-bar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElFilterBar,
    ElInput,
    ElSelect,
    ElSelectItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './filter-bar-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class FilterBarDocPage {
  protected readonly installTab = signal('cli');

  // Each control owns its value; the chips are derived from them.
  protected readonly status = signal<string[]>(['pending']);
  protected readonly region = signal('');
  protected readonly search = signal('');

  protected readonly filters = computed<ElFilter[]>(() => {
    let next: ElFilter[] = this.status().map((value) => ({
      key: 'status',
      label: 'Status',
      value,
      valueLabel: STATUS_LABELS[value as Order['status']],
    }));
    const region = this.region() as Order['region'] | '';
    if (region) {
      next = setFilter(next, {
        key: 'region',
        label: 'Region',
        value: region,
        valueLabel: REGION_LABELS[region],
      });
    }
    const search = this.search().trim();
    if (search) {
      next = setFilter(next, {
        key: 'search',
        label: 'Customer',
        value: search,
      });
    }
    return next;
  });

  protected readonly results = computed(() => {
    const status = this.status();
    const region = this.region();
    const search = this.search().trim().toLowerCase();
    return ORDERS.filter(
      (order) =>
        (status.length === 0 || status.includes(order.status)) &&
        (!region || order.region === region) &&
        (!search || order.customer.toLowerCase().includes(search)),
    );
  });

  protected readonly summary = computed(
    () => `${this.results().length} of ${ORDERS.length} orders`,
  );

  protected readonly statusLabel = (status: Order['status']) =>
    STATUS_LABELS[status];

  protected onRemoved(filter: ElFilter): void {
    switch (filter.key) {
      case 'status':
        this.status.update((values) =>
          values.filter((value) => value !== filter.value),
        );
        break;
      case 'region':
        this.region.set('');
        break;
      case 'search':
        this.search.set('');
        break;
    }
  }

  protected onCleared(): void {
    this.status.set([]);
    this.region.set('');
    this.search.set('');
  }

  // Two-way example: the filter list itself is the state.
  protected readonly tags = signal<ElFilter[]>([
    { key: 'label', label: 'Label', value: 'bug', valueLabel: 'bug' },
    { key: 'label', label: 'Label', value: 'p1', valueLabel: 'p1' },
    { key: 'assignee', label: 'Assignee', value: 'me', valueLabel: 'Me' },
  ]);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add filter-bar`;

  protected readonly manualFilesCode = `ui/filter-bar/filter-bar.ts
ui/filter-bar/filter-bar.html
ui/filter-bar/filter-bar.scss
ui/icon/…    (dependency)
ui/button/…  (dependency)`;

  protected readonly importSnippet = `import { ElFilterBar, type ElFilter } from './ui/filter-bar/filter-bar';`;

  protected readonly usageSnippet = `<el-filter-bar ariaLabel="Order filters" [(filters)]="filters">
  <el-select [(value)]="status" ariaLabel="Status">…</el-select>
</el-filter-bar>`;

  protected readonly heroCode = `<el-filter-bar
  ariaLabel="Order filters"
  [filters]="filters()"
  [summary]="summary()"
  (filterRemoved)="onRemoved($event)"
  (cleared)="onCleared()"
>
  <el-input [(value)]="search" ariaLabel="Customer" placeholder="Customer name" />
  <el-select [(value)]="status" multiple ariaLabel="Status" placeholder="Status">
    <el-select-item value="shipped" label="Shipped">Shipped</el-select-item>
    <el-select-item value="pending" label="Pending">Pending</el-select-item>
    <el-select-item value="returned" label="Returned">Returned</el-select-item>
  </el-select>
  <el-select [(value)]="region" ariaLabel="Region" placeholder="Region">
    <el-select-item value="eu" label="Europe">Europe</el-select-item>
    <el-select-item value="na" label="North America">North America</el-select-item>
    <el-select-item value="apac" label="Asia Pacific">Asia Pacific</el-select-item>
  </el-select>
</el-filter-bar>`;

  protected readonly derivedCode = `readonly status = signal<string[]>([]);
readonly region = signal('');

readonly filters = computed<ElFilter[]>(() => {
  let next = this.status().map((value) => ({
    key: 'status', label: 'Status', value, valueLabel: STATUS_LABELS[value],
  }));
  if (this.region()) {
    next = setFilter(next, {
      key: 'region', label: 'Region', value: this.region(),
      valueLabel: REGION_LABELS[this.region()],
    });
  }
  return next;
});

onRemoved(filter: ElFilter) {
  if (filter.key === 'status') {
    this.status.update((v) => v.filter((s) => s !== filter.value));
  } else if (filter.key === 'region') {
    this.region.set('');
  }
}`;

  protected readonly twoWayCode = `readonly tags = signal<ElFilter[]>([
  { key: 'label', label: 'Label', value: 'bug' },
  { key: 'label', label: 'Label', value: 'p1' },
  { key: 'assignee', label: 'Assignee', value: 'me', valueLabel: 'Me' },
]);

<el-filter-bar ariaLabel="Issue filters" [(filters)]="tags" />`;

  protected readonly helpersCode = `setFilter(filters, f)          // one value per key: replaces any filter with f.key
toggleFilter(filters, f)       // many values per key: adds or removes f.key + f.value
removeFilter(filters, key)     // drops every filter for key
removeFilter(filters, key, v)  // drops only key + v`;

  protected readonly scopedTokensCode = `.orders-toolbar {
  --el-color-surface-container: #f6f5f1;
  --el-color-outline-variant: #dcd9d0;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'filters',
      type: 'readonly ElFilter[]',
      default: '[]',
      description:
        'Applied filters, one chip each. Bind [(filters)], or pass a computed list and handle the outputs.',
    },
    {
      name: 'summary',
      type: 'string',
      default: "''",
      description:
        'Result text under the chips, such as "24 of 312 orders". Announced politely when it changes.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Filters'",
      description: 'Accessible name of the group that holds your controls.',
    },
    {
      name: 'activeLabel',
      type: 'string',
      default: "'Active filters'",
      description: 'Accessible name of the chip list.',
    },
    {
      name: 'clearLabel',
      type: 'string',
      default: "'Clear all'",
      description: 'Text of the button that removes every chip.',
    },
    {
      name: '(filterRemoved)',
      type: 'ElFilter',
      default: '—',
      description:
        'The filter whose chip was removed. Reset that control here.',
    },
    {
      name: '(cleared)',
      type: 'void',
      default: '—',
      description: 'Clear all was pressed. Reset every control here.',
    },
  ];

  protected readonly filterShape: PropDefinition[] = [
    {
      name: 'key',
      type: 'string',
      default: 'required',
      description: 'Field the filter applies to, such as status.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description: 'Visible field name before the colon.',
    },
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'The filter value. key + value identifies a chip.',
    },
    {
      name: 'valueLabel',
      type: 'string',
      default: 'value',
      description: 'Visible value, when it differs from value.',
    },
  ];
}
