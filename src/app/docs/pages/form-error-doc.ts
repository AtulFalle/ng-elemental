import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';

@Component({
  selector: 'app-form-error-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElFormError,
    ElInput,
    ElLabel,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
  ],
  templateUrl: './form-error-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class FormErrorDocPage {
  protected readonly installTab = signal('cli');

  protected readonly password = signal('autumn-2026');
  protected readonly passwordInvalid = computed(
    () => this.password().length < 12,
  );

  protected readonly submitted = signal(true);
  protected readonly inviteName = signal('');
  protected readonly inviteEmail = signal('priya.shah@');
  protected readonly nameError = computed(
    () => this.submitted() && this.inviteName().trim() === '',
  );
  protected readonly emailError = computed(
    () =>
      this.submitted() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.inviteEmail().trim()),
  );

  protected readonly saveFailed = signal(true);

  protected submitInvite(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
  }

  protected resetInvite(): void {
    this.submitted.set(false);
    this.inviteName.set('');
    this.inviteEmail.set('');
  }

  protected readonly heroCode = `<el-label htmlFor="new-password" required>New password</el-label>
<el-input
  [(value)]="password"
  type="password"
  autocomplete="new-password"
  [error]="tooShort()"
  [ariaDescribedby]="tooShort() ? 'new-password-error' : ''"
  inputId="new-password"
/>
@if (tooShort()) {
  <el-form-error id="new-password-error">
    Use at least 12 characters. You have {{ password().length }}.
  </el-form-error>
}`;

  protected readonly addCode = `npx @ng-elemental/cli add form-error`;

  protected readonly manualFilesCode = `ui/form-error/form-error.ts
ui/form-error/form-error.html
ui/form-error/form-error.scss`;

  protected readonly importSnippet = `import { ElFormError } from './ui/form-error/form-error';`;

  protected readonly usageSnippet = `@if (invalid()) {
  <el-form-error id="po-error">Purchase order numbers start with PO-.</el-form-error>
}`;

  protected readonly submitCode = `<form (submit)="submit($event)" novalidate>
  <el-label htmlFor="invite-name" required>Full name</el-label>
  <el-input
    [(value)]="name"
    [error]="nameError()"
    [ariaDescribedby]="nameError() ? 'invite-name-error' : ''"
    inputId="invite-name"
  />
  @if (nameError()) {
    <el-form-error id="invite-name-error">Enter the person's name.</el-form-error>
  }
  <!-- email field the same way -->
  <el-button type="submit">Send invite</el-button>
</form>

// component
submitted = signal(false);
nameError = computed(() => this.submitted() && this.name().trim() === '');

submit(event: Event) {
  event.preventDefault();
  this.submitted.set(true);
}`;

  protected readonly saveCode = `<el-button (click)="save()">Save payment details</el-button>
@if (saveFailed()) {
  <el-form-error>
    The bank didn't respond, so nothing was saved. Your changes are still here; try again.
  </el-form-error>
}`;

  protected readonly scopedTokensCode = `.checkout {
  --el-color-error: #b91c1c;
}`;
}
