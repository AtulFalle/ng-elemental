import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElChatInput } from '@ng-elemental/ui/chat/chat-input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import {
  ElMentions,
  type ElMentionFormat,
  type ElMentionOption,
  type ElMentionSearch,
} from '@ng-elemental/ui/mentions/mentions';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTextarea } from '@ng-elemental/ui/textarea/textarea';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: people and invoices of a fictional support team. */
const PEOPLE: ElMentionOption[] = [
  { id: 'u-maya', label: 'Maya Lindqvist', description: 'Support · maya@example.com' },
  { id: 'u-daniel', label: 'Daniel Okafor', description: 'Support · daniel@example.com' },
  { id: 'u-dana', label: 'Dana Whitfield', description: 'Billing · dana@example.com' },
  { id: 'u-ravi', label: 'Ravi Menon', description: 'Engineering · ravi@example.com' },
  { id: 'u-sofia', label: 'Sofia Brandt', description: 'Engineering · sofia@example.com' },
];

const INVOICES: ElMentionOption[] = [
  { id: 'inv-2041', label: 'INV-2041', description: 'Refund requested', trigger: '#' },
  { id: 'inv-2057', label: 'INV-2057', description: 'Paid', trigger: '#' },
  { id: 'inv-2063', label: 'INV-2063', description: 'Overdue', trigger: '#' },
];

@Component({
  selector: 'app-mentions-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElChatInput,
    ElLabel,
    ElMentions,
    ElTabs,
    ElTab,
    ElTabContent,
    ElTextarea,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './mentions-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class MentionsDocPage {
  protected readonly installTab = signal('cli');
  protected readonly options = [...PEOPLE, ...INVOICES];
  protected readonly people = PEOPLE;

  protected readonly comment = signal('Can @Maya Lindqvist check the refund for ');
  protected readonly commentIds = signal<string[]>([]);
  protected readonly commentIdsText = computed(
    () => this.commentIds().join(', ') || 'none yet',
  );

  protected readonly note = signal('');
  protected readonly markdownFormat: ElMentionFormat = (option) =>
    `[@${option.label}](user:${option.id})`;
  /** Waits 300 ms to stand in for a request, then filters the sample people. */
  protected readonly searchPeople: ElMentionSearch = (query) =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            PEOPLE.filter((person) =>
              person.label.toLowerCase().includes(query.toLowerCase()),
            ),
          ),
        300,
      ),
    );

  protected readonly lastSent = signal('');
  protected readonly chatIds = signal<string[]>([]);
  protected send(text: string): void {
    const ids = this.chatIds().join(', ') || 'nobody';
    this.lastSent.set(`Sent "${text}", mentioning ${ids}.`);
  }

  protected readonly heroCode = `<el-label htmlFor="comment">Comment</el-label>
<el-mentions [options]="options" [triggers]="['@', '#']" [(mentions)]="mentioned">
  <el-textarea inputId="comment" [(value)]="comment" rows="3" />
</el-mentions>

// component
options: ElMentionOption[] = [
  { id: 'u-maya', label: 'Maya Lindqvist', description: 'Support · maya@example.com' },
  { id: 'u-dana', label: 'Dana Whitfield', description: 'Billing · dana@example.com' },
  { id: 'inv-2041', label: 'INV-2041', description: 'Refund requested', trigger: '#' },
];
mentioned = signal<string[]>([]);`;

  protected readonly addCode = `npx @ng-elemental/cli add mentions`;
  protected readonly manualFilesCode = `ui/mentions/mentions.ts
ui/mentions/mentions.html
ui/mentions/mentions.scss
ui/mentions/mentions-utils.ts
ui/mentions/mention-list.ts
ui/mentions/mention-list.html
ui/mentions/mention-list.scss`;
  protected readonly importSnippet = `import { ElMentions } from './ui/mentions/mentions';`;

  protected readonly usageCode = `<el-mentions [options]="people">
  <textarea aria-label="Comment"></textarea>
</el-mentions>`;

  protected readonly searchCode = `<el-mentions [search]="searchPeople" [format]="markdownFormat">
  <el-textarea [(value)]="note" ariaLabel="Release note" rows="3" />
</el-mentions>

// component
markdownFormat: ElMentionFormat = (option) => \`[@\${option.label}](user:\${option.id})\`;
searchPeople: ElMentionSearch = (query) =>
  firstValueFrom(this.http.get<ElMentionOption[]>('/api/people', { params: { q: query } }));`;

  protected readonly chatCode = `<el-mentions [options]="people" [(mentions)]="mentioned">
  <el-chat-input (send)="send($event)" />
</el-mentions>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'options',
      type: 'ElMentionOption[]',
      default: '[]',
      description:
        '{ id, label, description?, trigger?, disabled? }. Filtered by label, any case, as the user types. An option with trigger only shows after that character.',
    },
    {
      name: 'triggers',
      type: 'string[]',
      default: "['@']",
      description:
        'Characters that open the list. A trigger counts at the start of the text or after a space or an opening bracket or quote.',
    },
    {
      name: 'search',
      type: '(query, trigger) => ElMentionOption[] | Promise<ElMentionOption[]>',
      default: 'null',
      description:
        'Used instead of filtering options. Answers to older queries are dropped; a rejected promise shows no results.',
    },
    {
      name: 'format',
      type: '(option, trigger) => string',
      default: 'trigger + label',
      description: 'The text that replaces the trigger and the typed query. A space follows it.',
    },
    {
      name: 'mentions',
      type: 'string[]',
      default: '[]',
      description:
        'Ids of picked options whose inserted text is still in the field. Bind with [(mentions)].',
    },
    {
      name: 'limit',
      type: 'number',
      default: '8',
      description: 'Most suggestions shown at once.',
    },
    {
      name: 'listLabel',
      type: 'string',
      default: "'Suggestions'",
      description: 'Accessible name of the list.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'No matches'",
      description: 'Shown when nothing matches. An empty string hides the list instead.',
    },
  ];
}
