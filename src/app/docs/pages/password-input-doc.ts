import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { form, FormField, minLength, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElPasswordInput } from '@ng-elemental/ui/password-input/password-input';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/**
 * A rough score for the demo: length and kinds of characters. In an app, use
 * a real estimator on your side (for example zxcvbn) and pass its 0–4 score.
 */
function demoScore(password: string): number | null {
  if (!password) {
    return null;
  }
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((r) =>
    r.test(password),
  ).length;
  return Math.max(0, Math.min(4, Math.floor(password.length / 4) + kinds - 2));
}

@Component({
  selector: 'app-password-input-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    ElButton,
    ElField,
    ElInput,
    ElPasswordInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './password-input-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class PasswordInputDocPage {
  protected readonly installTab = signal('cli');

  protected readonly email = signal('maya@lindqvist.design');
  protected readonly password = signal('');

  protected readonly newPassword = signal('');
  protected readonly score = computed(() => demoScore(this.newPassword()));

  private readonly accountModel = signal({ password: '' });
  protected readonly account = form(this.accountModel, (path) => {
    required(path.password, { message: 'Choose a password.' });
    minLength(path.password, 12);
  });
  protected readonly created = signal('');

  protected createAccount(event: Event): void {
    event.preventDefault();
    this.account().markAsTouched();
    if (this.account().valid()) {
      this.created.set('Password saved.');
    } else {
      this.account().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="Email">
  <el-input type="email" autocomplete="username" [(value)]="email" />
</el-field>
<el-field label="Password">
  <el-password-input capsLockHint [(value)]="password" />
</el-field>`;

  protected readonly addCode = `npx @ng-elemental/cli add password-input`;

  protected readonly manualFilesCode = `ui/password-input/password-input.ts
ui/password-input/password-input.html
ui/password-input/password-input.scss`;

  protected readonly importSnippet = `import { ElPasswordInput } from './ui/password-input/password-input';`;

  protected readonly usageSnippet = `<el-password-input ariaLabel="Password" [(value)]="password" />`;

  protected readonly strengthCode = `<el-field label="New password">
  <el-password-input
    autocomplete="new-password"
    [strength]="score()"
    [(value)]="password"
  />
</el-field>

// score = computed(() => {
//   const p = this.password();
//   return p ? zxcvbn(p).score : null; // or your own 0–4 check
// });`;

  protected readonly formCode = `<form novalidate (submit)="save($event)">
  <el-field label="New password" description="At least 12 characters.">
    <el-password-input autocomplete="new-password" [formField]="account.password" />
  </el-field>
  <el-button type="submit">Save password</el-button>
</form>

// account = form(this.accountModel, (path) => {
//   required(path.password, { message: 'Choose a password.' });
//   minLength(path.password, 12);
// });`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<el-password-input ariaLabel="Password" [formControl]="password" />

<!-- Template-driven forms -->
<el-password-input ariaLabel="Password" [(ngModel)]="password" name="password" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string (model)',
      default: "''",
      description:
        'The password. Two-way with [(value)], and what Angular forms read and write.',
    },
    {
      name: 'autocomplete',
      type: "'current-password' | 'new-password'",
      default: "'current-password'",
      description:
        'current-password lets password managers fill a saved one; new-password makes them suggest one.',
    },
    {
      name: 'toggle',
      type: 'boolean',
      default: 'true',
      description: 'Shows the show / hide button.',
    },
    {
      name: 'visible',
      type: 'boolean (model)',
      default: 'false',
      description: 'The text is shown. Two-way with [(visible)].',
    },
    {
      name: 'capsLockHint',
      type: 'boolean',
      default: 'false',
      description:
        'Says "Caps Lock is on" under the field while it is on and the field has focus.',
    },
    {
      name: 'strength',
      type: 'number | null',
      default: 'null',
      description:
        'Score from 0 (very weak) to 4 (strong) from your own check. Null hides the meter.',
    },
    {
      name: 'strengthLabels',
      type: 'string[]',
      default: "['Very weak', 'Weak', 'Fair', 'Good', 'Strong']",
      description: 'Words for the scores 0 to 4.',
    },
    {
      name: 'name',
      type: 'string',
      default: "'password'",
      description: 'Name of the native input; password managers look for it.',
    },
    {
      name: 'minLength',
      type: 'number',
      default: '0',
      description: 'Native minlength, also set by signal forms.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height 32, 40 or 48 px, like el-input.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Shown while the field is empty.',
    },
    {
      name: 'disabled, readOnly, required, error',
      type: 'boolean',
      default: 'false',
      description: 'As on el-input.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the field is invalid and was left.',
    },
    {
      name: 'inputId, ariaLabel, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Passed to the native input. Inside el-field the id and descriptions come from the field.',
    },
    {
      name: 'toggleLabel, capsLockText, strengthText',
      type: 'string',
      default: "'Show password', 'Caps Lock is on', 'Strength'",
      description:
        'Text of the button name, the hint and the meter, for other languages.',
    },
  ];
}
