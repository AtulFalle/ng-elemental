import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, minLength } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFileUpload } from '@ng-elemental/ui/file-upload/file-upload';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-file-upload-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElFileUpload,
    ElFormError,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './file-upload-doc.html',
  styleUrl: './page.scss',
})
export class FileUploadDocPage {
  protected readonly installTab = signal('cli');

  protected readonly contract = signal<File[]>([]);
  protected readonly receipts = signal<File[]>([]);
  protected readonly invoices = signal<File[]>([]);
  protected readonly sending = signal(false);
  protected readonly sent = signal('Nothing sent yet');

  private readonly claimModel = signal<{ receipts: File[] }>({ receipts: [] });
  protected readonly claim = form(this.claimModel, (path) => {
    minLength(path.receipts, 1, {
      message: 'Add at least one receipt to submit the claim.',
    });
  });
  protected readonly claimSent = signal(false);
  protected readonly receiptsError = computed(() => {
    const field = this.claim.receipts();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected submitClaim(event: Event): void {
    event.preventDefault();
    this.claim().markAsTouched();
    const first = this.claim().errorSummary()[0];
    if (first) {
      this.claimSent.set(false);
      first.fieldTree().focusBoundControl();
      return;
    }
    this.claimSent.set(true);
  }

  protected readonly formCode = `<form novalidate (submit)="submit($event)">
  <el-file-upload [formField]="claim.receipts" multiple accept="image/*,.pdf" dropTitle="Drop receipts here">
    Images or PDFs
  </el-file-upload>
  @if (error(); as message) {
    <el-form-error>{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Submit claim</el-button>
</form>

// component
import { form, FormField, minLength } from '@angular/forms/signals';

model = signal<{ receipts: File[] }>({ receipts: [] });
claim = form(this.model, (path) => {
  // required() treats [] as a value, so ask for at least one file
  minLength(path.receipts, 1, { message: 'Add at least one receipt to submit the claim.' });
});
error = computed(() => {
  const field = this.claim.receipts();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

submit(event: Event) {
  event.preventDefault();
  this.claim().markAsTouched();
  // Focus the first invalid field
  this.claim().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms: new FormControl<File[]>([], { nonNullable: true, validators: Validators.required }) -->
<form [formGroup]="claim">
  <el-file-upload formControlName="receipts" multiple accept="image/*,.pdf">Images or PDFs</el-file-upload>
</form>

<!-- Template-driven forms -->
<form>
  <el-file-upload name="contract" [(ngModel)]="contract" required accept=".pdf">One PDF</el-file-upload>
</form>`;

  protected readonly addCode = `npx @ng-elemental/cli add file-upload`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add attachment button icon form-error`;

  protected readonly manualFilesCode = `ui/file-upload/file-upload.ts
ui/file-upload/file-upload.html
ui/file-upload/file-upload.scss
ui/file-upload/file-upload-utils.ts`;

  protected readonly importSnippet = `import { ElFileUpload } from './ui/file-upload/file-upload';`;

  protected readonly usageSnippet = `<el-file-upload [(value)]="files" accept=".pdf">One PDF</el-file-upload>

// component
files = signal<File[]>([]);`;

  protected readonly heroCode = `<el-file-upload
  [(value)]="contract"
  accept=".pdf"
  [maxSize]="5 * 1024 * 1024"
  dropTitle="Drop the signed contract here"
>
  One PDF, up to 5 MB
</el-file-upload>`;

  protected readonly multipleCode = `<el-file-upload
  multiple
  [(value)]="receipts"
  accept="image/*,.pdf"
  [maxFiles]="3"
  [maxSize]="2 * 1024 * 1024"
  dropTitle="Drop receipts here"
>
  Up to 3 images or PDFs, 2 MB each
</el-file-upload>`;

  protected readonly sendCode = `<el-file-upload multiple [(value)]="files" [disabled]="sending()">Any type</el-file-upload>
<el-button [disabled]="!files().length" [loading]="sending()" (click)="send()">
  Send
</el-button>

// component
private readonly http = inject(HttpClient);

async send(): Promise<void> {
  const body = new FormData();
  for (const file of this.files()) body.append('files', file);

  this.sending.set(true);
  try {
    await firstValueFrom(this.http.post('/api/invoices', body));
    this.files.set([]);
  } finally {
    this.sending.set(false);
  }
}`;

  protected readonly scopedTokensCode = `.expense-form {
  --el-color-outline-variant: var(--el-color-outline);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'File[]',
      default: '[]',
      description: 'The chosen files. Bind [(value)] or an Angular form.',
    },
    {
      name: 'files',
      type: 'File[]',
      default: '[]',
      description: 'Deprecated: the same list as value, for existing [(files)] bindings.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'Allows more than one. Without it a new file replaces the old one.',
    },
    {
      name: 'accept',
      type: 'string',
      default: "''",
      description: 'Types and endings, as on a native file input: image/*,.pdf.',
    },
    {
      name: 'maxFiles',
      type: 'number | null',
      default: 'null',
      description: 'Largest number of files, with multiple.',
    },
    {
      name: 'maxSize',
      type: 'number | null',
      default: 'null',
      description: 'Largest size of one file in bytes.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'At least one file has to be picked. Sets native required on the input while the list is empty.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Shows the files without the box and the remove buttons.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error border and aria-invalid on the box now, whatever the form says.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the control is invalid and touched.',
    },
    {
      name: 'errors',
      type: 'readonly ElFileUploadError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Stops choosing, dropping and removing.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Size of the box and the files.',
    },
    {
      name: 'dropTitle',
      type: 'string',
      default: "'Drop files here'",
      description: 'Title and name of the box.',
    },
    {
      name: 'browseLabel',
      type: 'string',
      default: "'Browse files'",
      description: 'Text of the button.',
    },
  ];

  /** Stands in for a request; the files stay in the browser. */
  protected send(): void {
    this.sending.set(true);
    setTimeout(() => {
      this.sent.set(`Sent ${this.invoices().map((file) => file.name).join(', ')}`);
      this.invoices.set([]);
      this.sending.set(false);
    }, 1200);
  }
}
