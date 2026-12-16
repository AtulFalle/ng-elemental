import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElRadio, ElRadioGroup } from '@ng-elemental/ui/radio/radio-group';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-radio-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElFormError,
    ElRadio,
    ElRadioGroup,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './radio-doc.html',
  styleUrl: './page.scss',
})
export class RadioDocPage {
  protected readonly installTab = signal('cli');

  protected readonly delivery = signal('email');
  protected readonly period = signal('monthly');
  protected readonly payment = signal('card');
  protected readonly refundReason = signal('');

  protected readonly heroCode = `<el-radio-group [(value)]="delivery" ariaLabel="Send invoices by">
  <el-radio value="email" inputId="delivery-email">Email</el-radio>
  <el-radio value="portal" inputId="delivery-portal">Customer portal</el-radio>
  <el-radio value="post" inputId="delivery-post">Post</el-radio>
</el-radio-group>`;

  protected readonly addCode = `npx @ng-elemental/cli add radio`;

  protected readonly manualFilesCode = `ui/radio/radio.ts
ui/radio/radio.html
ui/radio/radio.scss
ui/radio/radio-group.ts
ui/radio/radio-group.html
ui/radio/radio-group.scss
ui/radio/radio.token.ts`;

  protected readonly importSnippet = `import { ElRadio, ElRadioGroup } from './ui/radio/radio-group';`;

  protected readonly usageSnippet = `<el-radio-group [(value)]="delivery" ariaLabel="Send invoices by">
  <el-radio value="email">Email</el-radio>
  <el-radio value="post">Post</el-radio>
</el-radio-group>`;

  protected readonly horizontalCode = `<el-radio-group [(value)]="period" direction="horizontal" ariaLabel="Billing period">
  <el-radio value="monthly" inputId="period-monthly">Monthly</el-radio>
  <el-radio value="quarterly" inputId="period-quarterly">Quarterly</el-radio>
  <el-radio value="yearly" inputId="period-yearly">Yearly</el-radio>
</el-radio-group>`;

  protected readonly disabledCode = `<el-radio-group [(value)]="payment" ariaLabel="Payment method">
  <el-radio value="card" inputId="payment-card">Card</el-radio>
  <el-radio value="transfer" inputId="payment-transfer">Bank transfer</el-radio>
  <el-radio value="debit" inputId="payment-debit" [disabled]="true">
    Direct debit (set up a mandate first)
  </el-radio>
</el-radio-group>`;

  protected readonly errorCode = `<el-radio-group
  [(value)]="refundReason"
  [error]="refundReason() === ''"
  ariaLabel="Reason for the refund"
>
  <el-radio value="duplicate" inputId="refund-duplicate">Charged twice</el-radio>
  <el-radio value="cancelled" inputId="refund-cancelled">Order cancelled</el-radio>
  <el-radio value="other" inputId="refund-other">Something else</el-radio>
</el-radio-group>
@if (refundReason() === '') {
  <el-form-error>Pick a reason to issue the refund.</el-form-error>
}

// component
refundReason = signal('');`;

  protected readonly scopedTokensCode = `.billing-settings {
  --el-color-primary: #059669;
}`;

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'value of the selected el-radio. Bind with [(value)]. An empty string selects nothing.',
    },
    {
      name: 'direction',
      type: "'vertical' | 'horizontal'",
      default: "'vertical'",
      description: 'Stack the options, or put them on one wrapping line.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every option in the group.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description:
        'Error outline around the group and aria-invalid="true". Add the message with el-form-error.',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description:
        'name shared by the native inputs, for a native <form>. Generated when empty.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Accessible name of the radiogroup. Set it on every group.',
    },
  ];

  protected readonly radioProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Written to the group\'s value when this option is selected.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this option. Arrow keys skip it.',
    },
    {
      name: 'labelPosition',
      type: "'left' | 'right'",
      default: "'right'",
      description: 'Which side of the circle the label sits on.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: "''",
      description: 'id of the native input, for an external <label for> or tests.',
    },
  ];
}
