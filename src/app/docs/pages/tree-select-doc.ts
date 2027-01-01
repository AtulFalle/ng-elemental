import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { ElTreeNode } from '@ng-elemental/ui/tree/tree';
import {
  ElTreeSelect,
  type ElTreeSelectLoader,
} from '@ng-elemental/ui/tree-select/tree-select';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: sales regions of a fictional company. */
const REGIONS: ElTreeNode[] = [
  {
    id: 'europe',
    label: 'Europe',
    children: [
      {
        id: 'nordics',
        label: 'Nordics',
        children: [
          { id: 'sweden', label: 'Sweden' },
          { id: 'norway', label: 'Norway' },
          { id: 'finland', label: 'Finland' },
        ],
      },
      {
        id: 'dach',
        label: 'DACH',
        children: [
          { id: 'germany', label: 'Germany' },
          { id: 'austria', label: 'Austria' },
          { id: 'switzerland', label: 'Switzerland' },
        ],
      },
    ],
  },
  {
    id: 'americas',
    label: 'Americas',
    children: [
      { id: 'canada', label: 'Canada' },
      { id: 'mexico', label: 'Mexico' },
      { id: 'brazil', label: 'Brazil (closed)', disabled: true },
    ],
  },
];

/** Sample data: a fictional company's folders, loaded one level at a time. */
const DRIVES: ElTreeNode[] = [
  { id: 'finance', label: 'Finance', hasChildren: true },
  { id: 'legal', label: 'Legal', hasChildren: true },
  { id: 'marketing', label: 'Marketing', hasChildren: true },
];

@Component({
  selector: 'app-tree-select-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElFormError,
    ElLabel,
    ElTreeSelect,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tree-select-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class TreeSelectDocPage {
  protected readonly installTab = signal('cli');
  protected readonly regions = REGIONS;
  protected readonly drives = DRIVES;

  protected readonly territory = signal<string | string[]>('norway');
  protected readonly coverage = signal<string | string[]>(['sweden', 'norway']);
  protected readonly coverageOpen = signal<string[]>(['europe', 'nordics']);
  protected readonly folder = signal<string | string[]>('');

  protected readonly coverageText = computed(() => {
    const value = this.coverage();
    const ids = Array.isArray(value) ? value : value ? [value] : [];
    return ids.length ? ids.join(', ') : 'nothing';
  });

  /** Waits 600 ms to stand in for a request, then returns three sample folders. */
  protected readonly loadFolders: ElTreeSelectLoader = (node) =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            ['2025', '2026', 'Archive'].map((name) => ({
              id: `${node.id}-${name.toLowerCase()}`,
              label: `${node.label} ${name}`,
            })),
          ),
        600,
      ),
    );

  private readonly assignModel = signal({ territory: '' });
  protected readonly assign = form(this.assignModel, (path) => {
    required(path.territory, { message: 'Choose a territory for this account.' });
  });
  protected readonly saved = signal('');
  protected readonly territoryError = computed(() => {
    const field = this.assign.territory();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected saveAssign(event: Event): void {
    event.preventDefault();
    this.assign().markAsTouched();
    const first = this.assign().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    this.saved.set(`Account assigned to ${this.assignModel().territory}.`);
  }

  protected readonly heroCode = `<el-label id="territory-label">Sales territory</el-label>
<el-tree-select
  [nodes]="regions"
  [(value)]="territory"
  ariaLabelledby="territory-label"
  ariaLabel="Sales territory"
  searchPlaceholder="Search regions"
/>

// component
regions: ElTreeNode[] = [
  { id: 'europe', label: 'Europe', children: [
    { id: 'nordics', label: 'Nordics', children: [
      { id: 'sweden', label: 'Sweden' },
      { id: 'norway', label: 'Norway' },
    ] },
  ] },
  { id: 'americas', label: 'Americas', children: [ /* … */ ] },
];
territory = signal<string | string[]>('norway');`;

  protected readonly addCode = `npx @ng-elemental/cli add tree-select`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add tree chip icon`;
  protected readonly manualFilesCode = `ui/tree-select/tree-select.ts
ui/tree-select/tree-select.html
ui/tree-select/tree-select.scss
ui/tree-select/tree-select-utils.ts`;
  protected readonly importSnippet = `import { ElTreeSelect } from './ui/tree-select/tree-select';`;

  protected readonly usageCode = `<el-tree-select [nodes]="nodes" [(value)]="value" ariaLabel="Region" />`;

  protected readonly multipleCode = `<el-tree-select
  [nodes]="regions"
  [(value)]="coverage"
  [(expanded)]="open"
  multiple
  ariaLabelledby="coverage-label"
  ariaLabel="Coverage"
  placeholder="Choose regions"
/>

// component
coverage = signal<string | string[]>(['sweden', 'norway']);
open = signal(['europe', 'nordics']);`;

  protected readonly lazyCode = `<el-tree-select
  [nodes]="drives"
  [loader]="loadFolders"
  [(value)]="folder"
  ariaLabel="Save to folder"
  placeholder="Choose a folder"
/>

// component
drives: ElTreeNode[] = [
  { id: 'finance', label: 'Finance', hasChildren: true },
  { id: 'legal', label: 'Legal', hasChildren: true },
];
loadFolders: ElTreeSelectLoader = (node) =>
  firstValueFrom(this.http.get<ElTreeNode[]>(\`/api/folders/\${node.id}\`));`;

  protected readonly formCode = `<form novalidate (submit)="save($event)">
  <el-label id="assign-label" required>Territory</el-label>
  <el-tree-select
    [formField]="assign.territory"
    [nodes]="regions"
    ariaLabelledby="assign-label"
    ariaLabel="Territory"
    [ariaDescribedby]="territoryError() ? 'assign-error' : ''"
  />
  @if (territoryError(); as message) {
    <el-form-error id="assign-error">{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Save</el-button>
</form>

// component
model = signal({ territory: '' });
assign = form(this.model, (path) => {
  required(path.territory, { message: 'Choose a territory for this account.' });
});`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'nodes',
      type: 'ElTreeNode[]',
      default: '[]',
      description:
        'The options: { id, label, children?, hasChildren?, disabled?, icon? }, the same shape as el-tree.',
    },
    {
      name: 'value',
      type: 'string | string[]',
      default: "''",
      description:
        'The picked node id, or the checked ids with multiple. A parent id stands for all its children once every one is checked. Bind with [(value)] or a form.',
    },
    {
      name: 'expanded',
      type: 'string[]',
      default: '[]',
      description: 'Open parents. Bind with [(expanded)].',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description:
        'Checkboxes with partial state, chips for the picks, and the list stays open while picking.',
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the search field at the top of the list.',
    },
    {
      name: 'loader',
      type: '(node: ElTreeNode) => Promise<ElTreeNode[]>',
      default: 'null',
      description:
        'Called the first time a node with hasChildren and no children opens. A rejected promise closes the node so the next open tries again.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Field height, text size and row size.',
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
      type: 'boolean / ElTreeSelectError[]',
      default: 'false / []',
      description:
        'Set by Angular forms. The error border shows once the control is invalid and touched.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Names the trigger, and the tree inside the list.',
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
