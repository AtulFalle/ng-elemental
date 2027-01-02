import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElLabel } from '@ng-elemental/ui/label/label';
import type { ElMentionOption } from '@ng-elemental/ui/mentions/mentions';
import { ElRichText } from '@ng-elemental/ui/rich-text/rich-text';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample text: release notes of a fictional app. */
const NOTES =
  '<p>Version 4.2 is out.</p><ul><li><strong>Faster sync</strong> on slow connections</li><li>A new export menu</li></ul><p>Read the <a href="https://example.com/notes">full notes</a>.</p>';

@Component({
  selector: 'app-rich-text-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElFormError,
    ElLabel,
    ElRichText,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './rich-text-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class RichTextDocPage {
  protected readonly installTab = signal('cli');

  protected readonly notes = signal(NOTES);
  protected readonly comment = signal(
    'Ship on **Friday**, then:\n\n- update the _docs_\n- tell [support](https://example.com/support)',
  );

  /** Sample people: a fictional team. */
  protected readonly team: ElMentionOption[] = [
    { id: 'ada', label: 'Ada Lovelace', description: 'Design' },
    { id: 'alan', label: 'Alan Turing', description: 'Platform' },
    { id: 'grace', label: 'Grace Hopper', description: 'Release manager' },
    { id: 'katherine', label: 'Katherine Johnson', description: 'QA' },
  ];
  protected readonly review = signal(
    '<p>Looks good. <span data-mention="grace">@Grace Hopper</span> can you schedule it?</p>',
  );
  protected readonly mentioned = signal<string[]>([]);

  private readonly postModel = signal({ body: '' });
  protected readonly post = form(this.postModel, (path) => {
    required(path.body, { message: 'Write the announcement before posting.' });
  });
  protected readonly posted = signal('');
  protected readonly bodyError = computed(() => {
    const field = this.post.body();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected submitPost(event: Event): void {
    event.preventDefault();
    this.post().markAsTouched();
    const first = this.post().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    this.posted.set(
      `Posted: ${this.postModel().body.length} characters of HTML.`,
    );
  }

  protected readonly heroCode = `<el-label id="notes-label">Release notes</el-label>
<el-rich-text
  [(value)]="notes"
  ariaLabelledby="notes-label"
  placeholder="Write the release notes"
/>

// component
notes = signal('<p>Version 4.2 is out.</p><ul><li>…</li></ul>');`;

  protected readonly addCode = `npx @ng-elemental/cli add rich-text`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add markdown icon mentions`;
  protected readonly manualFilesCode = `ui/rich-text/rich-text.ts
ui/rich-text/rich-text.html
ui/rich-text/rich-text.scss
ui/rich-text/rich-text-model.ts
ui/rich-text/rich-text-edit.ts
ui/rich-text/rich-text-output.ts
ui/rich-text/rich-text-input.ts
ui/rich-text/rich-text-html.ts
ui/rich-text/rich-text-dom.ts
ui/rich-text/rich-text-tools.ts
ui/rich-text/rich-text-history.ts
ui/rich-text/rich-text-view.ts
ui/rich-text/rich-text-link.ts
ui/rich-text/rich-text-state.ts
ui/rich-text/rich-text-commands.ts
ui/rich-text/rich-text-mention.ts
ui/rich-text/rich-text-mentions.ts`;
  protected readonly importSnippet = `import { ElRichText } from './ui/rich-text/rich-text';`;

  protected readonly usageCode = `<el-rich-text [(value)]="html" ariaLabel="Description" />`;

  protected readonly markdownCode = `<el-rich-text [(value)]="comment" format="markdown" ariaLabel="Comment" />

// component
comment = signal('Ship on **Friday**, then:\\n\\n- update the _docs_\\n- tell [support](https://example.com/support)');`;

  protected readonly mentionsCode = `<el-rich-text
  [(value)]="review"
  [(mentions)]="mentioned"
  [mentionOptions]="team"
  ariaLabel="Review comment"
/>

// component
team: ElMentionOption[] = [
  { id: 'ada', label: 'Ada Lovelace', description: 'Design' },
  { id: 'grace', label: 'Grace Hopper', description: 'Release manager' },
];
review = signal('');
mentioned = signal<string[]>([]); // ids of the people mentioned, in order`;

  protected readonly searchCode = `<el-rich-text [(value)]="review" [mentionSearch]="findPeople" ariaLabel="Review comment" />

// component: called with the text after the trigger, may return a promise
findPeople = (query: string) =>
  fetch(\`/api/people?q=\${encodeURIComponent(query)}\`).then((response) => response.json());`;

  protected readonly formCode = `<form novalidate (submit)="submit($event)">
  <el-label id="post-label" required>Announcement</el-label>
  <el-rich-text
    [formField]="post.body"
    ariaLabelledby="post-label"
    [ariaDescribedby]="bodyError() ? 'post-error' : ''"
  />
  @if (bodyError(); as message) {
    <el-form-error id="post-error">{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Post</el-button>
</form>

// component
model = signal({ body: '' });
post = form(this.model, (path) => {
  required(path.body, { message: 'Write the announcement before posting.' });
});`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'The content: HTML, or markdown with format="markdown". An empty editor is an empty string. Bind with [(value)] or a form.',
    },
    {
      name: 'format',
      type: "'html' | 'markdown'",
      default: "'html'",
      description: 'What value reads and writes.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description:
        'Shown while the editor is empty, and set as aria-placeholder.',
    },
    {
      name: 'toolbarLabel',
      type: 'string',
      default: "'Formatting'",
      description: 'Accessible name of the toolbar.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Not editable, not focusable, toolbar off.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description:
        'Not editable, but focusable so the text can be read and copied.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Shows the error border now, whatever the form says.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Sets aria-required on the editor.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: 'boolean / ElRichTextError[]',
      default: 'false / []',
      description:
        'Set by Angular forms. The error border shows once the control is invalid and touched.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Names the editor when there is no visible label.',
    },
    {
      name: 'ariaLabelledby',
      type: 'string',
      default: "''",
      description: 'Id of a visible label for the editor.',
    },
    {
      name: 'ariaDescribedby',
      type: 'string',
      default: "''",
      description: 'Id of help or error text for the editor.',
    },
    {
      name: 'mentionOptions',
      type: 'ElMentionOption[]',
      default: '[]',
      description:
        'People, tags or anything else to mention. Typing a trigger at the start of a word lists the options whose label contains the typed text. Setting it (or mentionSearch) turns mentions on.',
    },
    {
      name: 'mentionSearch',
      type: '(query, trigger) => ElMentionOption[] | Promise<ElMentionOption[]>',
      default: 'null',
      description:
        'Called with the text after the trigger instead of filtering mentionOptions. An answer to an older query is dropped.',
    },
    {
      name: 'mentionTriggers',
      type: 'string[]',
      default: "['@']",
      description: 'Characters that open the list. An option with a trigger is only offered after that one.',
    },
    {
      name: 'mentionFormat',
      type: '(option, trigger) => string',
      default: 'trigger + label',
      description: 'The text of a picked mention, such as @Ada Lovelace.',
    },
    {
      name: 'mentionLimit',
      type: 'number',
      default: '8',
      description: 'Most suggestions shown at once.',
    },
    {
      name: 'mentionListLabel',
      type: 'string',
      default: "'Suggestions'",
      description: 'Accessible name of the list.',
    },
    {
      name: 'mentionEmptyText',
      type: 'string',
      default: "'No matches'",
      description: 'Shown when nothing matches. Empty hides the list instead.',
    },
    {
      name: 'mentions',
      type: 'string[]',
      default: '[]',
      description:
        'Ids of the mentions in the document, in order, each once. It follows the document (picks, deletes, undo, paste); bind it with [(mentions)]. Writing it changes nothing.',
    },
  ];
}
