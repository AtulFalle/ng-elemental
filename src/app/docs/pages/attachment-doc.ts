import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAttachment, type ElAttachmentState } from '@ng-elemental/ui/attachment/attachment';
import { ElAttachmentAction } from '@ng-elemental/ui/attachment/attachment-action';
import { ElAttachmentActions } from '@ng-elemental/ui/attachment/attachment-actions';
import { ElAttachmentContent } from '@ng-elemental/ui/attachment/attachment-content';
import { ElAttachmentDescription } from '@ng-elemental/ui/attachment/attachment-description';
import { ElAttachmentGroup } from '@ng-elemental/ui/attachment/attachment-group';
import { ElAttachmentMedia } from '@ng-elemental/ui/attachment/attachment-media';
import { ElAttachmentTitle } from '@ng-elemental/ui/attachment/attachment-title';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** A drawn stand-in for a photo, so the page needs no image files. */
function photo(sky: string, ground: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${sky}"/><circle cx="300" cy="80" r="34" fill="#fde68a"/><path d="M0 300 L120 140 L210 240 L290 170 L400 300 Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-attachment-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAttachment,
    ElAttachmentAction,
    ElAttachmentActions,
    ElAttachmentContent,
    ElAttachmentDescription,
    ElAttachmentGroup,
    ElAttachmentMedia,
    ElAttachmentTitle,
    ElIcon,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './attachment-doc.html',
  styleUrl: './page.scss',
})
export class AttachmentDocPage {
  protected readonly installTab = signal('cli');

  protected readonly states: ElAttachmentState[] = ['uploading', 'processing', 'error', 'done'];
  protected readonly upload = signal<ElAttachmentState>('uploading');
  protected readonly uploadText = computed(() => {
    switch (this.upload()) {
      case 'uploading':
        return '64% of 48 MB';
      case 'processing':
        return 'Checking for viruses';
      case 'error':
        return 'The connection was lost';
      default:
        return 'ZIP, 48 MB';
    }
  });
  protected readonly photos = [
    { name: 'front.jpg', size: '1.8 MB', src: photo('#93c5fd', '#166534') },
    { name: 'left-side.jpg', size: '2.1 MB', src: photo('#fdba74', '#7c2d12') },
    { name: 'back.jpg', size: '1.6 MB', src: photo('#c4b5fd', '#312e81') },
    { name: 'label.jpg', size: '0.9 MB', src: photo('#99f6e4', '#115e59') },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add attachment`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button icon`;

  protected readonly manualFilesCode = `ui/attachment/attachment.ts
ui/attachment/attachment.html
ui/attachment/attachment.scss
ui/attachment/attachment-media.ts
ui/attachment/attachment-media.html
ui/attachment/attachment-media.scss
ui/attachment/attachment-content.ts
ui/attachment/attachment-content.html
ui/attachment/attachment-content.scss
ui/attachment/attachment-title.ts
ui/attachment/attachment-title.html
ui/attachment/attachment-title.scss
ui/attachment/attachment-description.ts
ui/attachment/attachment-description.html
ui/attachment/attachment-description.scss
ui/attachment/attachment-actions.ts
ui/attachment/attachment-actions.html
ui/attachment/attachment-actions.scss
ui/attachment/attachment-action.ts
ui/attachment/attachment-action.html
ui/attachment/attachment-action.scss
ui/attachment/attachment-group.ts
ui/attachment/attachment-group.html
ui/attachment/attachment-group.scss
ui/attachment/attachment.token.ts`;

  protected readonly importSnippet = `import { ElAttachment } from './ui/attachment/attachment';
import { ElAttachmentContent } from './ui/attachment/attachment-content';
import { ElAttachmentMedia } from './ui/attachment/attachment-media';
import { ElAttachmentTitle } from './ui/attachment/attachment-title';`;

  protected readonly usageSnippet = `<el-attachment>
  <el-attachment-media><el-icon name="file-pdf" /></el-attachment-media>
  <el-attachment-content>
    <el-attachment-title>INV-2041.pdf</el-attachment-title>
  </el-attachment-content>
</el-attachment>`;

  protected readonly heroCode = `<el-attachment>
  <el-attachment-media><el-icon name="file-pdf" /></el-attachment-media>
  <el-attachment-content>
    <el-attachment-title>INV-2041.pdf</el-attachment-title>
    <el-attachment-description>PDF, 184 KB</el-attachment-description>
  </el-attachment-content>
  <el-attachment-actions>
    <el-attachment-action
      icon="download"
      ariaLabel="Download INV-2041.pdf"
      (clicked)="download()"
    />
  </el-attachment-actions>
</el-attachment>`;

  protected readonly stateCode = `<el-attachment [state]="state()">
  <el-attachment-media><el-icon name="file-zipper" /></el-attachment-media>
  <el-attachment-content>
    <el-attachment-title>receipts-2026.zip</el-attachment-title>
    <el-attachment-description>{{ details() }}</el-attachment-description>
  </el-attachment-content>
  @if (state() === 'error') {
    <el-attachment-actions>
      <el-attachment-action
        icon="rotate-right"
        ariaLabel="Upload receipts-2026.zip again"
        (clicked)="retry()"
      />
    </el-attachment-actions>
  }
</el-attachment>

// component
state = signal<ElAttachmentState>('uploading');
details = computed(() => {
  switch (this.state()) {
    case 'uploading': return \`\${this.percent()}% of 48 MB\`;
    case 'processing': return 'Checking for viruses';
    case 'error': return 'The connection was lost';
    default: return 'ZIP, 48 MB';
  }
});`;

  protected readonly groupCode = `<el-attachment-group ariaLabel="Photos of the damage">
  @for (photo of photos; track photo.name) {
    <el-attachment orientation="vertical">
      <el-attachment-media variant="image">
        <img [src]="photo.src" alt="" />
      </el-attachment-media>
      <el-attachment-content>
        <el-attachment-title>{{ photo.name }}</el-attachment-title>
        <el-attachment-description>{{ photo.size }}</el-attachment-description>
      </el-attachment-content>
    </el-attachment>
  }
</el-attachment-group>`;

  protected readonly scopedTokensCode = `.message {
  --el-color-surface: var(--el-color-surface-container-low);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'state',
      type: "'idle' | 'uploading' | 'processing' | 'error' | 'done'",
      default: "'done'",
      description: 'Where the upload is. idle looks the same as done.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Padding, text and media size.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Media beside the text or above it.',
    },
  ];

  protected readonly mediaProps: PropDefinition[] = [
    {
      name: 'variant',
      type: "'icon' | 'image'",
      default: "'icon'",
      description: 'image fills the space with an img.',
    },
  ];

  protected readonly actionProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'required',
      description: 'Name of the button. Include the file name.',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: 'elIconX',
      description: 'Icon object or name.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'sm'",
      description: 'Size of the button.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns the button off.',
    },
  ];

  protected setUpload(value: string): void {
    const state = this.states.find((item) => item === value);
    if (state) {
      this.upload.set(state);
    }
  }
}
