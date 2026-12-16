import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
    ElFileUpload,
    ElTabs,
    ElTab,
    ElTabContent,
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

  protected readonly singleFiles = signal<File[]>([]);
  protected readonly multiFiles = signal<File[]>([]);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button
npx @ng-elemental/cli add form-error
npx @ng-elemental/cli add attachment
npx @ng-elemental/cli add file-upload`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/file-upload/file-upload.ts
ui/file-upload/file-upload.html
ui/file-upload/file-upload.scss
ui/file-upload/file-upload-utils.ts`;

  protected readonly importSnippet = `import { ElFileUpload } from './ui/file-upload/file-upload'`;

  protected readonly usageSnippet = `<el-file-upload [(files)]="files" multiple accept="image/*,.pdf">
  PNG, JPG, or PDF up to 5 MB
</el-file-upload>`;

  protected readonly heroCode = `<el-file-upload [(files)]="files">
  Drag and drop, or browse to select a file
</el-file-upload>`;

  protected readonly multipleCode = `<el-file-upload
  [(files)]="files"
  multiple
  accept="image/*,.pdf"
  [maxFiles]="5"
  [maxSize]="5242880"
  dropTitle="Drop images or PDFs"
>
  PNG, JPG, or PDF — up to 5 files, 5 MB each
</el-file-upload>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'files',
      type: 'File[]',
      default: '[]',
      description: 'Selected files (two-way via model).',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'Allow more than one file. When false, keeps at most one.',
    },
    {
      name: 'accept',
      type: 'string',
      default: "''",
      description: 'Native accept filter (e.g. image/*,.pdf).',
    },
    {
      name: 'maxFiles',
      type: 'number | null',
      default: 'null',
      description: 'Maximum files when multiple is on.',
    },
    {
      name: 'maxSize',
      type: 'number | null',
      default: 'null',
      description: 'Maximum size per file in bytes.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Blocks browse, drop, and remove.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Dropzone and attachment density.',
    },
    {
      name: 'browseLabel',
      type: 'string',
      default: "'Browse files'",
      description: 'Label for the browse button.',
    },
    {
      name: 'dropTitle',
      type: 'string',
      default: "'Drop files here'",
      description: 'Accessible name and primary title inside the dropzone.',
    },
  ];
}
