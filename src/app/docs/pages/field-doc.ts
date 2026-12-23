import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  email,
  form,
  FormField,
  minLength,
  required,
} from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElFieldset } from '@ng-elemental/ui/field/fieldset';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElTextarea } from '@ng-elemental/ui/textarea/textarea';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-field-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElCheckbox,
    ElField,
    ElFieldset,
    ElInput,
    ElTextarea,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './field-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class FieldDocPage {
  protected readonly installTab = signal('cli');

  protected readonly invite = form(signal({ email: '' }), (path) => {
    required(path.email, {
      message: 'Enter the email address to send the invite to.',
    });
    email(path.email);
  });

  protected readonly workspace = form(
    signal({ name: '', slug: '' }),
    (path) => {
      required(path.name);
      required(path.slug);
      minLength(path.slug, 3);
    },
  );

  protected readonly createdWorkspace = signal('');

  protected createWorkspace(event: Event): void {
    event.preventDefault();
    this.workspace().markAsTouched();
    if (this.workspace().valid()) {
      this.createdWorkspace.set(this.workspace.name().value());
    }
  }

  protected resetWorkspace(): void {
    this.workspace().reset({ name: '', slug: '' });
    this.createdWorkspace.set('');
  }

  protected readonly slugTaken = signal(true);

  protected readonly heroCode = `<el-field label="Email" description="We send the invite to this address.">
  <el-input [formField]="invite.email" type="email" autocomplete="email" />
</el-field>

// component
invite = form(signal({ email: '' }), (path) => {
  required(path.email, { message: 'Enter the email address to send the invite to.' });
  email(path.email);
});`;

  protected readonly addCode = `npx @ng-elemental/cli add field`;

  protected readonly manualFilesCode = `ui/field/field.ts
ui/field/field.html
ui/field/field.scss
ui/field/fieldset.ts
ui/field/fieldset.html
ui/field/fieldset.scss
ui/field/field.token.ts`;

  protected readonly importSnippet = `import { ElField } from './ui/field/field';
import { ElFieldset } from './ui/field/fieldset';`;

  protected readonly usageSnippet = `<el-field label="Company">
  <el-input [formField]="profile.company" />
</el-field>`;

  protected readonly submitCode = `<form (submit)="create($event)" novalidate>
  <el-field label="Workspace name">
    <el-input [formField]="workspace.name" />
  </el-field>
  <el-field label="Address" description="Lowercase letters and dashes, used in links.">
    <el-input [formField]="workspace.slug" />
  </el-field>
  <el-button type="submit">Create workspace</el-button>
  <el-button type="reset" variant="ghost" (click)="reset()">Reset</el-button>
</form>`;

  protected readonly messagesCode = `// app.config.ts
import { provideElFieldMessages } from './ui/field/field.token';

export const appConfig: ApplicationConfig = {
  providers: [
    provideElFieldMessages({
      required: 'Pflichtfeld',
      minLength: (error) => \`Mindestens \${error['minLength']} Zeichen\`,
    }),
  ],
};`;

  protected readonly serverCode = `<el-field
  label="Address"
  [error]="slugTaken() ? 'acme is taken. Try acme-eu or acme-team.' : ''"
>
  <el-input [(value)]="slug" />
</el-field>`;

  protected readonly horizontalCode = `<el-field label="Company" layout="horizontal">
  <el-input autocomplete="organization" />
</el-field>
<el-field label="VAT number" layout="horizontal" description="Starts with the country code, such as DE.">
  <el-input />
</el-field>
<el-field label="Notes for the courier" layout="horizontal">
  <el-textarea [rows]="3" />
</el-field>`;

  protected readonly fieldsetCode = `<el-fieldset legend="Delivery address" description="We can't deliver to PO boxes.">
  <el-field label="Street and number"><el-input autocomplete="street-address" /></el-field>
  <el-field label="Postcode"><el-input autocomplete="postal-code" /></el-field>
</el-fieldset>

<el-fieldset legend="Delivery days" required [error]="noDay() ? 'Pick at least one day.' : ''">
  <el-checkbox [(checked)]="monday">Monday</el-checkbox>
  <el-checkbox [(checked)]="wednesday">Wednesday</el-checkbox>
  <el-checkbox [(checked)]="friday">Friday</el-checkbox>
</el-fieldset>`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<el-field label="Email">
  <el-input formControlName="email" type="email" />
</el-field>

<!-- Template-driven forms -->
<el-field label="Email">
  <el-input name="email" [(ngModel)]="email" required />
</el-field>`;

  protected readonly days = {
    monday: signal(false),
    wednesday: signal(false),
    friday: signal(false),
  };

  protected noDay(): boolean {
    return !this.days.monday() && !this.days.wednesday() && !this.days.friday();
  }

  protected readonly fieldProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Text of the label. Its for attribute points at the control inside.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'A hint under the control, read after its name.',
    },
    {
      name: 'layout',
      type: "'vertical' | 'horizontal'",
      default: "'vertical'",
      description:
        'Label above the control, or beside it when the field is at least 32rem wide.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the required mark. The mark also shows when the form marks the control required.',
    },
    {
      name: 'error',
      type: 'string',
      default: "''",
      description:
        'A message from outside the form, such as the server. Shows at once and wins over form errors.',
    },
  ];

  protected readonly fieldsetProps: PropDefinition[] = [
    {
      name: 'legend',
      type: 'string',
      default: '(required)',
      description: 'Name of the group, shown as its legend.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'A hint under the legend, read when focus enters the group.',
    },
    {
      name: 'error',
      type: 'string',
      default: "''",
      description: 'An error about the whole group, read when focus enters it.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Shows the required mark after the legend.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every native control in the group.',
    },
  ];

  protected readonly defaultMessages = [
    ['required', 'Fill in this field.'],
    ['email', 'Enter an email address like name@example.com.'],
    ['min / max', 'Enter 5 or more. / Enter 10 or less.'],
    [
      'minLength / maxLength',
      'Use at least 3 characters. / Use at most 20 characters.',
    ],
    ['pattern', 'Check the format of this value.'],
    ['parse', 'This value could not be read.'],
    ['any other', 'Check this value.'],
  ];

  protected readonly scopedTokensCode = `.checkout el-field {
  --el-color-error: #b91c1c;
}`;
}
