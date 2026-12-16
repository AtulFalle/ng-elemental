import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElChip } from '@ng-elemental/ui/chip/chip';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElLabel } from '@ng-elemental/ui/label/label';
import {
  ElSelect,
  ElSelectGroup,
  ElSelectItem,
  ElSelectValue,
} from '@ng-elemental/ui/select/select';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-select-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    RouterLink,
    ElChip,
    ElFormError,
    ElLabel,
    ElSelect,
    ElSelectGroup,
    ElSelectItem,
    ElSelectValue,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './select-doc.html',
  styleUrl: './page.scss',
})
export class SelectDocPage {
  protected readonly installTab = signal('cli');

  protected readonly termOptions = [
    { value: 'net-15', label: 'Net 15' },
    { value: 'net-30', label: 'Net 30' },
    { value: 'net-45', label: 'Net 45' },
    { value: 'due-on-receipt', label: 'Due on receipt' },
  ];

  protected readonly terms = signal('net-30');
  protected readonly events = signal<string | string[]>(['paid', 'disputed']);
  protected readonly timezone = signal<string | string[]>('Europe/Berlin');
  protected readonly ticketLabels = signal<string | string[]>(['billing', 'refund']);
  protected readonly region = signal<string | string[]>('');

  protected readonly heroCode = `<el-label id="terms-label">Payment terms</el-label>
<el-select [(value)]="terms" ariaLabelledby="terms-label" ariaLabel="Payment terms">
  <el-select-item value="net-15" label="Net 15">Net 15</el-select-item>
  <el-select-item value="net-30" label="Net 30">Net 30</el-select-item>
  <el-select-item value="net-45" label="Net 45">Net 45</el-select-item>
  <el-select-item value="due-on-receipt" label="Due on receipt">Due on receipt</el-select-item>
</el-select>`;

  protected readonly addCode = `npx @ng-elemental/cli add select`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/select/select.ts
ui/select/select.html
ui/select/select.scss
ui/select/select-item.ts
ui/select/select-item.html
ui/select/select-item.scss
ui/select/select-group.ts
ui/select/select-group.html
ui/select/select-group.scss
ui/select/select-value.ts
ui/select/select.token.ts`;

  protected readonly importSnippet = `import { ElSelect, ElSelectItem } from './ui/select/select';`;

  protected readonly usageSnippet = `<el-select [(value)]="status" ariaLabel="Status">
  <el-select-item value="draft" label="Draft">Draft</el-select-item>
  <el-select-item value="sent" label="Sent">Sent</el-select-item>
</el-select>`;

  protected readonly multipleCode = `<el-label id="notify-label">Notify on</el-label>
<el-select
  multiple
  [(value)]="events"
  placeholder="No notifications"
  ariaLabelledby="notify-label" ariaLabel="Notify on"
>
  <el-select-item value="paid" label="Invoice paid">Invoice paid</el-select-item>
  <el-select-item value="overdue" label="Invoice overdue">Invoice overdue</el-select-item>
  <el-select-item value="disputed" label="Payment disputed">Payment disputed</el-select-item>
  <el-select-item value="refunded" label="Refund issued">Refund issued</el-select-item>
</el-select>

// component
events = signal<string | string[]>(['paid', 'disputed']);`;

  protected readonly groupCode = `<el-label id="timezone-label">Send reports in</el-label>
<el-select [(value)]="timezone" ariaLabelledby="timezone-label" ariaLabel="Send reports in">
  <el-select-group label="Europe">
    <el-select-item value="Europe/London" label="London (GMT)">London (GMT)</el-select-item>
    <el-select-item value="Europe/Berlin" label="Berlin (CET)">Berlin (CET)</el-select-item>
  </el-select-group>
  <el-select-group label="Americas">
    <el-select-item value="America/New_York" label="New York (ET)">New York (ET)</el-select-item>
    <el-select-item value="America/Los_Angeles" label="Los Angeles (PT)" disabled>
      Los Angeles (PT), on the Team plan
    </el-select-item>
  </el-select-group>
</el-select>`;

  protected readonly valueTemplateCode = `<el-select #labelSelect multiple [(value)]="labels" ariaLabelledby="labels-label" ariaLabel="Ticket labels">
  <ng-template elSelectValue let-selected>
    @if (selected.length === 0) {
      <span>No labels</span>
    } @else {
      @for (item of selected; track item.value) {
        <el-chip
          type="suggestion"
          appearance="filled"
          [removable]="true"
          (click)="$event.stopPropagation()"
          (removed)="labelSelect.toggle(item.value)"
        >
          {{ item.label }}
        </el-chip>
      }
    }
  </ng-template>
  <el-select-item value="billing" label="Billing">Billing</el-select-item>
  <el-select-item value="bug" label="Bug">Bug</el-select-item>
  <el-select-item value="refund" label="Refund">Refund</el-select-item>
  <el-select-item value="vip" label="VIP customer">VIP customer</el-select-item>
</el-select>`;

  protected readonly statesCode = `<el-label id="region-label" required>Data region</el-label>
<el-select
  [(value)]="region"
  [error]="!region()"
  [ariaDescribedby]="region() ? '' : 'region-error'"
  placeholder="Choose a region"
  ariaLabelledby="region-label" ariaLabel="Data region"
>
  <el-select-item value="eu" label="EU (Frankfurt)">EU (Frankfurt)</el-select-item>
  <el-select-item value="us" label="US (Virginia)">US (Virginia)</el-select-item>
</el-select>
@if (!region()) {
  <el-form-error id="region-error">Pick where customer data is stored.</el-form-error>
}

<el-label id="plan-label">Plan (managed by your reseller)</el-label>
<el-select value="team" disabled ariaLabelledby="plan-label" ariaLabel="Plan">
  <el-select-item value="team" label="Team">Team</el-select-item>
</el-select>`;

  protected readonly scopedTokensCode = `.ticket-filters {
  --el-select-trigger-min-height: 2rem;
  --el-color-primary-container: #e0f2fe;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string | string[]',
      default: "''",
      description:
        'The picked value; a string[] when multiple. Bind with [(value)].',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description:
        'Check boxes on options, Select all / Unselect all, list stays open while picking.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Trigger height and text size.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Select'",
      description: 'Trigger text while nothing is picked.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the trigger and every option.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error border and aria-invalid="true" on the trigger.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name for the trigger and the list.',
    },
    {
      name: 'ariaLabelledby',
      type: 'string',
      default: "''",
      description: 'Id of a visible label for the trigger. Wins over ariaLabel.',
    },
    {
      name: 'ariaDescribedby',
      type: 'string',
      default: "''",
      description: 'Ids of help or error text for the trigger.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'The value written to the select when this option is picked.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Text shown in the trigger once picked. Falls back to value, so set it when they differ.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Cannot be picked; skipped by the arrow keys.',
    },
  ];

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description: 'Heading above the options; also the group\'s aria-label.',
    },
  ];
}
