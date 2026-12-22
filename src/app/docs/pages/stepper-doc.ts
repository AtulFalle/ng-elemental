import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElDialog } from '@ng-elemental/ui/dialog/dialog';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElStep, ElStepContent, ElStepper } from '@ng-elemental/ui/stepper/stepper';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-stepper-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElDialog,
    ElInput,
    ElLabel,
    ElStep,
    ElStepContent,
    ElStepper,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './stepper-doc.html',
  styleUrl: './page.scss',
})
export class StepperDocPage {
  protected readonly installTab = signal('cli');

  protected readonly step = signal('account');
  protected readonly orderStep = signal('email');
  protected readonly email = signal('');
  protected readonly validEmail = computed(() => /^\S+@\S+\.\S+$/.test(this.email()));
  protected readonly importStep = signal('columns');
  protected readonly wizardOpen = signal(false);
  protected readonly wizardStep = signal('name');

  protected readonly addCode = `npx @ng-elemental/cli add stepper`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/stepper/stepper.ts
ui/stepper/stepper.html
ui/stepper/stepper.scss
ui/stepper/step.ts
ui/stepper/step.html
ui/stepper/step.scss
ui/stepper/step-content.ts
ui/stepper/step-label.ts`;

  protected readonly importSnippet = `import { ElStep, ElStepContent, ElStepper } from './ui/stepper/stepper';`;

  protected readonly usageSnippet = `<el-stepper #stepper [(value)]="step" ariaLabel="Connect a bank account">
  <el-step value="bank" label="Bank">
    <ng-template elStepContent>…</ng-template>
  </el-step>
  <el-step value="confirm" label="Confirm">
    <ng-template elStepContent>…</ng-template>
  </el-step>
</el-stepper>
<el-button (click)="stepper.next()">Next</el-button>`;

  protected readonly heroCode = `<el-stepper #stepper [(value)]="step" ariaLabel="Connect a bank account">
  <el-step value="bank" label="Bank" [completed]="step() !== 'bank'">
    <ng-template elStepContent>Pick the bank that holds your payout account.</ng-template>
  </el-step>
  <el-step value="account" label="Account" [completed]="step() === 'confirm'">
    <ng-template elStepContent>Enter the IBAN and the name on the account.</ng-template>
  </el-step>
  <el-step value="confirm" label="Confirm">
    <ng-template elStepContent>Payouts start on the next working day.</ng-template>
  </el-step>
</el-stepper>

<el-button variant="outline" [disabled]="stepper.isFirst()" (click)="stepper.previous()">
  Back
</el-button>
<el-button [disabled]="stepper.isLast()" (click)="stepper.next()">Next</el-button>`;

  protected readonly linearCode = `<el-stepper #stepper linear [(value)]="step" ariaLabel="Invite a colleague">
  <el-step value="email" label="Email" [completed]="validEmail()">
    <ng-template elStepContent>
      <el-label htmlFor="email">Work email</el-label>
      <el-input inputId="email" type="email" [(value)]="email" />
    </ng-template>
  </el-step>
  <el-step value="role" label="Role" [disabled]="!validEmail()">
    <ng-template elStepContent>…</ng-template>
  </el-step>
</el-stepper>
<el-button [disabled]="stepper.isLast() || !validEmail()" (click)="stepper.next()">
  Next
</el-button>`;

  protected readonly verticalCode = `<el-stepper orientation="vertical" [(value)]="step" ariaLabel="Import customers">
  <el-step value="file" label="File" description="CSV or Excel" completed>
    <ng-template elStepContent>customers.csv, 214 rows</ng-template>
  </el-step>
  <el-step value="columns" label="Columns" description="Match them to fields">
    <ng-template elStepContent>…</ng-template>
  </el-step>
  <el-step value="import" label="Import" description="Takes about a minute">
    <ng-template elStepContent>…</ng-template>
  </el-step>
</el-stepper>`;

  protected readonly dialogCode = `<el-dialog [(open)]="open" title="Set up the workspace" size="lg">
  <div elDialogContent>
    <el-stepper #wizard [(value)]="step" ariaLabel="Set up the workspace">…</el-stepper>
  </div>
  <div elDialogFooter>
    <el-button variant="ghost" [disabled]="wizard.isFirst()" (click)="wizard.previous()">
      Back
    </el-button>
    @if (wizard.isLast()) {
      <el-button (click)="create()">Create workspace</el-button>
    } @else {
      <el-button (click)="wizard.next()">Next</el-button>
    }
  </div>
</el-dialog>`;

  protected readonly scopedTokensCode = `.setup {
  --el-color-primary: var(--el-color-success);
  --el-color-on-primary: var(--el-color-on-success);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'The current step. Bind [(value)].',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Steps in a row above the content, or in a column beside it.',
    },
    {
      name: 'linear',
      type: 'boolean',
      default: 'false',
      description: 'Lets people go back or one step ahead, but not skip.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every step.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the steps for screen readers.',
    },
  ];

  protected readonly stepProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Identifies the step in value of the stepper.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Name of the step. Falls back to value.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'Second line under the name.',
    },
    {
      name: 'completed',
      type: 'boolean',
      default: 'false',
      description: 'Shows a check mark instead of the number.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this step.',
    },
  ];
}
