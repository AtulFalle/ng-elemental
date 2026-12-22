import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFileUpload } from '@ng-elemental/ui/file-upload/file-upload';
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
    ElButton,
    ElFileUpload,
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

  protected readonly addCode = `npx @ng-elemental/cli add file-upload`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add attachment button icon form-error`;

  protected readonly manualFilesCode = `ui/file-upload/file-upload.ts
ui/file-upload/file-upload.html
ui/file-upload/file-upload.scss
ui/file-upload/file-upload-utils.ts`;

  protected readonly importSnippet = `import { ElFileUpload } from './ui/file-upload/file-upload';`;

  protected readonly usageSnippet = `<el-file-upload [(files)]="files" accept=".pdf">One PDF</el-file-upload>

// component
files = signal<File[]>([]);`;

  protected readonly heroCode = `<el-file-upload
  [(files)]="contract"
  accept=".pdf"
  [maxSize]="5 * 1024 * 1024"
  dropTitle="Drop the signed contract here"
>
  One PDF, up to 5 MB
</el-file-upload>`;

  protected readonly multipleCode = `<el-file-upload
  multiple
  [(files)]="receipts"
  accept="image/*,.pdf"
  [maxFiles]="3"
  [maxSize]="2 * 1024 * 1024"
  dropTitle="Drop receipts here"
>
  Up to 3 images or PDFs, 2 MB each
</el-file-upload>`;

  protected readonly sendCode = `<el-file-upload multiple [(files)]="files" [disabled]="sending()">Any type</el-file-upload>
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
      name: 'files',
      type: 'File[]',
      default: '[]',
      description: 'The chosen files. Bind [(files)].',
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
