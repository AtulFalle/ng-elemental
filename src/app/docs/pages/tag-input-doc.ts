import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, minLength } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import {
  ElTagInput,
  type ElTagValidator,
} from '@ng-elemental/ui/tag-input/tag-input';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-tag-input-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    ElButton,
    ElField,
    ElTagInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tag-input-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class TagInputDocPage {
  protected readonly installTab = signal('cli');

  protected readonly recipients = signal(['ana.lopez@northwind.io']);
  protected readonly workEmail: ElTagValidator = (tag) =>
    /^[^@\s]+@northwind\.io$/i.test(tag) ||
    `${tag} is not a northwind.io address`;
  protected readonly lastRejected = signal('');

  protected readonly labels = signal(['bug']);
  protected readonly allLabels = [
    'accessibility',
    'bug',
    'documentation',
    'performance',
    'regression',
    'security',
    'good first issue',
    'help wanted',
  ];

  protected readonly skills = signal(['Angular', 'TypeScript', 'CSS']);

  private readonly postModel = signal<{ topics: string[] }>({ topics: [] });
  protected readonly post = form(this.postModel, (path) => {
    minLength(path.topics, 1, {
      message: 'Add at least one topic, so readers can find the post.',
    });
  });
  protected readonly published = signal('');

  protected publish(event: Event): void {
    event.preventDefault();
    this.post().markAsTouched();
    if (this.post().valid()) {
      this.published.set(
        `Published with ${this.postModel().topics.join(', ')}.`,
      );
    } else {
      this.published.set('');
      this.post().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="To" description="Only northwind.io addresses can be invited.">
  <el-tag-input
    placeholder="name@northwind.io"
    [validate]="workEmail"
    [(value)]="recipients"
    (rejected)="lastRejected.set($event.message)"
  />
</el-field>

// workEmail: ElTagValidator = (tag) =>
//   /^[^@\\s]+@northwind\\.io$/i.test(tag) || \`\${tag} is not a northwind.io address\`;`;

  protected readonly addCode = `npx @ng-elemental/cli add tag-input`;

  protected readonly manualFilesCode = `ui/tag-input/tag-input.ts
ui/tag-input/tag-input.html
ui/tag-input/tag-input.scss`;

  protected readonly importSnippet = `import { ElTagInput } from './ui/tag-input/tag-input';`;

  protected readonly usageSnippet = `<el-tag-input ariaLabel="Skills" placeholder="Add a skill" [(value)]="skills" />`;

  protected readonly suggestionsCode = `<el-field label="Labels">
  <el-tag-input
    placeholder="Add a label"
    max="4"
    [suggestions]="allLabels"
    [(value)]="labels"
  />
</el-field>`;

  protected readonly readOnlyCode = `<el-field label="Skills">
  <el-tag-input readOnly [value]="skills()" />
</el-field>`;

  protected readonly otherFormsCode = `<!-- Reactive forms: labels = new FormControl<string[]>([], { nonNullable: true, validators: Validators.required }) -->
<el-tag-input ariaLabel="Labels" [formControl]="labels" />

<!-- Template-driven forms -->
<el-tag-input ariaLabel="Labels" name="labels" [(ngModel)]="labels" />`;

  protected readonly formCode = `<form novalidate (submit)="publish($event)">
  <el-field label="Topics" description="Press Enter after each topic.">
    <el-tag-input placeholder="Add a topic" [formField]="post.topics" />
  </el-field>
  <el-button type="submit">Publish</el-button>
</form>

// post = form(this.postModel, (path) => {
//   minLength(path.topics, 1, {
//     message: 'Add at least one topic, so readers can find the post.',
//   });
// });`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string[] (model)',
      default: '[]',
      description:
        'The tags, in order. Two-way with [(value)], and what Angular forms read and write.',
    },
    {
      name: 'max',
      type: 'number',
      default: '0',
      description:
        'Most tags allowed. More are refused and maxMessage is read out. 0 means no limit.',
    },
    {
      name: 'allowDuplicates',
      type: 'boolean',
      default: 'false',
      description:
        'Lets the same tag be added twice. Duplicates are found ignoring case.',
    },
    {
      name: 'validate',
      type: '(tag, tags) => true | string',
      default: 'null',
      description:
        'Checks each tag before it is added. Return true to add it, or the reason it was refused; the reason is read out and the text stays in the box.',
    },
    {
      name: 'suggestions',
      type: 'string[]',
      default: '[]',
      description:
        'Values offered while typing, at most eight at a time. Tags already added are left out.',
    },
    {
      name: 'addOnBlur',
      type: 'boolean',
      default: 'true',
      description: 'Adds what is left in the box when focus leaves the field.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Shown while there are no tags.',
    },
    {
      name: 'disabled, readOnly, required, error',
      type: 'boolean',
      default: 'false',
      description:
        'As on el-input. A read-only field shows its tags without remove buttons.',
    },
    {
      name: 'addedMessage, removedMessage, duplicateMessage, maxMessage, removeLabel',
      type: 'string',
      default: "'{tag} added', …",
      description:
        'What screen readers hear. {tag} is the tag and {max} the limit. Change them to translate the field.',
    },
    {
      name: 'instructions',
      type: 'string',
      default: "'Press Enter or comma to add. …'",
      description: 'How to use the field, read with it by screen readers.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the field is invalid and was left.',
    },
    {
      name: 'inputId, name, ariaLabel, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Passed to the text box. Inside el-field they come from the field.',
    },
  ];
}
