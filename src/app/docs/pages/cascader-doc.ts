import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElCascader,
  type ElCascaderLoader,
  type ElCascaderOption,
  type ElCascaderValue,
} from '@ng-elemental/ui/cascader/cascader';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: delivery areas of a fictional courier. */
const AREAS: ElCascaderOption[] = [
  {
    id: 'se',
    label: 'Sweden',
    children: [
      {
        id: 'se-ab',
        label: 'Stockholm län',
        children: [
          { id: 'stockholm', label: 'Stockholm' },
          { id: 'sodertalje', label: 'Södertälje' },
        ],
      },
      {
        id: 'se-o',
        label: 'Västra Götaland',
        children: [
          { id: 'goteborg', label: 'Göteborg' },
          { id: 'boras', label: 'Borås' },
          { id: 'trollhattan', label: 'Trollhättan' },
        ],
      },
      {
        id: 'se-m',
        label: 'Skåne',
        children: [
          { id: 'malmo', label: 'Malmö' },
          { id: 'lund', label: 'Lund (no deliveries)', disabled: true },
        ],
      },
    ],
  },
  {
    id: 'no',
    label: 'Norway',
    children: [
      { id: 'oslo', label: 'Oslo' },
      { id: 'bergen', label: 'Bergen' },
    ],
  },
  {
    id: 'dk',
    label: 'Denmark',
    children: [
      { id: 'copenhagen', label: 'Copenhagen' },
      { id: 'aarhus', label: 'Aarhus' },
    ],
  },
];

/** Sample data: product categories of a fictional shop, loaded one level at a time. */
const CATEGORIES: ElCascaderOption[] = [
  { id: 'kitchen', label: 'Kitchen', hasChildren: true },
  { id: 'garden', label: 'Garden', hasChildren: true },
  { id: 'office', label: 'Office', hasChildren: true },
];

@Component({
  selector: 'app-cascader-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElCascader,
    ElFormError,
    ElLabel,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './cascader-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class CascaderDocPage {
  protected readonly installTab = signal('cli');
  protected readonly areas = AREAS;
  protected readonly categories = CATEGORIES;

  protected readonly area = signal<ElCascaderValue>('goteborg');
  protected readonly coverage = signal<ElCascaderValue>(['oslo', 'malmo']);
  protected readonly category = signal<ElCascaderValue>('');
  protected readonly narrowArea = signal<ElCascaderValue>('');

  protected readonly coverageText = computed(() => {
    const value = this.coverage();
    const ids = Array.isArray(value) ? value : value ? [value] : [];
    return ids.length ? ids.join(', ') : 'nothing';
  });

  /** Waits 600 ms to stand in for a request, then returns three sample subcategories. */
  protected readonly loadCategories: ElCascaderLoader = (option) =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            ['Storage', 'Lighting', 'Tools'].map((name) => ({
              id: `${option.id}-${name.toLowerCase()}`,
              label: `${option.label} ${name.toLowerCase()}`,
            })),
          ),
        600,
      ),
    );

  private readonly shipModel = signal({ area: '' });
  protected readonly ship = form(this.shipModel, (path) => {
    required(path.area, { message: 'Choose where the parcel goes.' });
  });
  protected readonly saved = signal('');
  protected readonly areaError = computed(() => {
    const field = this.ship.area();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected saveShip(event: Event): void {
    event.preventDefault();
    this.ship().markAsTouched();
    const first = this.ship().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    this.saved.set(`Delivery area saved: ${this.shipModel().area}.`);
  }

  protected readonly heroCode = `<el-label id="area-label">Delivery area</el-label>
<el-cascader
  [options]="areas"
  [(value)]="area"
  ariaLabelledby="area-label"
  ariaLabel="Delivery area"
  searchPlaceholder="Search areas"
/>

// component
areas: ElCascaderOption[] = [
  { id: 'se', label: 'Sweden', children: [
    { id: 'se-o', label: 'Västra Götaland', children: [
      { id: 'goteborg', label: 'Göteborg' },
      { id: 'boras', label: 'Borås' },
    ] },
  ] },
  { id: 'no', label: 'Norway', children: [ /* … */ ] },
];
area = signal<ElCascaderValue>('goteborg');`;

  protected readonly addCode = `npx @ng-elemental/cli add cascader`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add chip icon`;
  protected readonly manualFilesCode = `ui/cascader/cascader.ts
ui/cascader/cascader.html
ui/cascader/cascader.scss
ui/cascader/cascader-utils.ts
ui/cascader/cascader-columns.ts
ui/cascader/cascader-selection.ts
ui/cascader/cascader-roving.ts
ui/cascader/cascader-panel.ts
ui/cascader/cascader-panel.scss`;
  protected readonly importSnippet = `import { ElCascader } from './ui/cascader/cascader';`;

  protected readonly usageCode = `<el-cascader [options]="options" [(value)]="value" ariaLabel="Delivery area" />`;

  protected readonly multipleCode = `<el-cascader
  [options]="areas"
  [(value)]="coverage"
  multiple
  ariaLabelledby="coverage-label"
  ariaLabel="Coverage"
  placeholder="Choose areas"
/>

// component
coverage = signal<ElCascaderValue>(['oslo', 'malmo']);`;

  protected readonly lazyCode = `<el-cascader
  [options]="categories"
  [loader]="loadCategories"
  [(value)]="category"
  [searchable]="false"
  ariaLabel="Category"
  placeholder="Choose a category"
/>

// component
categories: ElCascaderOption[] = [
  { id: 'kitchen', label: 'Kitchen', hasChildren: true },
  { id: 'garden', label: 'Garden', hasChildren: true },
];
loadCategories: ElCascaderLoader = (option) =>
  firstValueFrom(this.http.get<ElCascaderOption[]>(\`/api/categories/\${option.id}\`));`;

  protected readonly narrowCode = `<div style="max-width: 18rem">
  <el-cascader
    [options]="areas"
    [(value)]="area"
    [searchable]="false"
    ariaLabel="Delivery area"
  />
</div>`;

  protected readonly formCode = `<form novalidate (submit)="save($event)">
  <el-label id="ship-label" required>Deliver to</el-label>
  <el-cascader
    [formField]="ship.area"
    [options]="areas"
    ariaLabelledby="ship-label"
    ariaLabel="Deliver to"
    [ariaDescribedby]="areaError() ? 'ship-error' : ''"
  />
  @if (areaError(); as message) {
    <el-form-error id="ship-error">{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Save</el-button>
</form>

// component
model = signal({ area: '' });
ship = form(this.model, (path) => {
  required(path.area, { message: 'Choose where the parcel goes.' });
});`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'options',
      type: 'ElCascaderOption[]',
      default: '[]',
      description:
        'The options: { id, label, children?, hasChildren?, disabled? }. An option with children opens a column; one without can be picked.',
    },
    {
      name: 'value',
      type: 'string | string[]',
      default: "''",
      description:
        'The id of the picked option at the end of the path, or the picked ids with multiple. Bind with [(value)] or a form.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description:
        'Picks several options. They show as chips, parents count the picks under them, and the list stays open while picking.',
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description:
        'Shows a search field that lists the full path of every match.',
    },
    {
      name: 'loader',
      type: '(option: ElCascaderOption) => Promise<ElCascaderOption[]>',
      default: 'null',
      description:
        'Called the first time an option with hasChildren and no children opens. A rejected promise closes the column so the next open tries again.',
    },
    {
      name: 'compactWidth',
      type: 'number',
      default: '480',
      description:
        'Below this width of the cascader, in pixels, the columns become one list with a Back button.',
    },
    {
      name: 'separator',
      type: 'string',
      default: "' / '",
      description:
        'Goes between the labels of a path in the field, search results, announcements and chip remove buttons.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Field height and text size.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Select'",
      description: 'Field text while nothing is picked.',
    },
    {
      name: 'searchPlaceholder',
      type: 'string',
      default: "'Search'",
      description: 'Placeholder and accessible name of the search field.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'No matches'",
      description: 'Shown when the search finds nothing.',
    },
    {
      name: 'loadingText',
      type: 'string',
      default: "'Loading'",
      description: 'Shown in a column while its loader runs.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the field and the chips.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Shows the error border now, whatever the form says.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Sets aria-required on the trigger.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: 'boolean / ElCascaderError[]',
      default: 'false / []',
      description:
        'Set by Angular forms. The error border shows once the control is invalid and touched.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Names the trigger, and the first column of the list.',
    },
    {
      name: 'ariaLabelledby',
      type: 'string',
      default: "''",
      description: 'Id of a visible label for the trigger.',
    },
    {
      name: 'ariaDescribedby',
      type: 'string',
      default: "''",
      description: 'Id of help or error text for the trigger.',
    },
  ];
}
