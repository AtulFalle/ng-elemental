import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElCollapsible,
  ElCollapsibleContent,
  ElCollapsibleTrigger,
} from '@ng-elemental/ui/collapsible/collapsible';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-collapsible-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCollapsible,
    ElCollapsibleContent,
    ElCollapsibleTrigger,
    ElField,
    ElInput,
    ElSlideToggle,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './collapsible-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class CollapsibleDocPage {
  protected readonly installTab = signal('cli');
  protected readonly advancedOpen = signal(false);
  protected readonly filesOpen = signal(false);
  protected readonly notesOpen = signal(false);

  protected readonly files = [
    'invoice-january.pdf',
    'invoice-february.pdf',
    'invoice-march.pdf',
  ];
  protected readonly moreFiles = [
    'invoice-april.pdf',
    'invoice-may.pdf',
    'invoice-june.pdf',
  ];

  protected readonly heroCode = `<el-field label="Project name">
  <el-input value="Billing" />
</el-field>
<el-collapsible [(open)]="advancedOpen">
  <el-button elCollapsibleTrigger variant="ghost"
    [iconEnd]="advancedOpen() ? 'chevron-up' : 'chevron-down'">
    Advanced settings
  </el-button>
  <el-collapsible-content>
    <el-field label="Region"><el-input value="eu-west-1" /></el-field>
    <el-slide-toggle>Keep logs for 90 days</el-slide-toggle>
  </el-collapsible-content>
</el-collapsible>`;

  protected readonly addCode = `npx @ng-elemental/cli add collapsible`;

  protected readonly manualFilesCode = `ui/collapsible/collapsible.ts
ui/collapsible/collapsible.scss`;

  protected readonly importSnippet = `import {
  ElCollapsible,
  ElCollapsibleContent,
  ElCollapsibleTrigger,
} from './ui/collapsible/collapsible';`;

  protected readonly usageSnippet = `<el-collapsible>
  <button elCollapsibleTrigger type="button">Advanced settings</button>
  <el-collapsible-content>…</el-collapsible-content>
</el-collapsible>`;

  protected readonly listCode = `<ul>
  @for (file of files; track file) { <li>{{ file }}</li> }
</ul>
<el-collapsible [(open)]="filesOpen">
  <el-collapsible-content>
    <ul>
      @for (file of moreFiles; track file) { <li>{{ file }}</li> }
    </ul>
  </el-collapsible-content>
  <el-button elCollapsibleTrigger variant="ghost" size="sm">
    {{ filesOpen() ? 'Show fewer' : 'Show 3 more' }}
  </el-button>
</el-collapsible>`;

  protected readonly previewCode = `<el-collapsible [(open)]="notesOpen">
  <el-collapsible-content previewHeight="4.5rem">
    <p>Version 2.1 adds a split button…</p>
  </el-collapsible-content>
  <el-button elCollapsibleTrigger variant="ghost" size="sm">
    {{ notesOpen() ? 'Show less' : 'Show more' }}
  </el-button>
</el-collapsible>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean (model)',
      default: 'false',
      description: 'Open or closed, two-way with [(open)].',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description:
        'The trigger does nothing and gets aria-disabled. The content keeps its state.',
    },
  ];

  protected readonly contentProps: PropDefinition[] = [
    {
      name: 'previewHeight',
      type: 'string',
      default: "''",
      description:
        'Height shown while closed, such as 4.5rem for three lines, with a fade at the end. Empty hides the content.',
    },
  ];
}
