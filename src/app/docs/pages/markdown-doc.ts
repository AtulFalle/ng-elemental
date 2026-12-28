import { RouterLink } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import type { ElCodeHighlighter } from '@ng-elemental/ui/code-block/code-block';
import { ElMarkdown } from '@ng-elemental/ui/markdown/markdown';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { highlight } from '../ui/highlight';
import { PropsTable } from '../ui/props-table';

const REPLY = `### Refund for order #4821

The charge of **$48.00** was made twice on 12 March. I refunded the second one; it reaches your card in *3 to 5 working days*.

1. Your bank shows a pending credit today.
2. The credit settles:
   - Visa and Mastercard: 3 days
   - American Express: up to 5 days
3. You get an email from \`billing@northwind.example\` when it lands.

| Charge | Date | Amount | Status |
| :--- | :--- | ---: | :--- |
| Order #4821 | 12 Mar | $48.00 | Kept |
| Duplicate | 12 Mar | $48.00 | Refunded |

> If the credit is not there by 19 March, reply here and I will ask the bank for a trace.

The policy is at [Refunds and returns](https://example.com/help/refunds).`;

const CODE_REPLY = `Add the provider to your app config:

\`\`\`ts
import { provideBilling } from './billing';

export const appConfig = {
  providers: [provideBilling({ currency: 'EUR' })],
};
\`\`\`

Then restart \`ng serve\`.`;

const UNTRUSTED = `<script>alert('hi')</script>

<img src="x" onerror="alert('hi')">

[Open the invoice](javascript:alert('hi')) stays text.
[This link](https://example.com/invoices/4821) works.`;

const CHECKLIST = `Release 2.4 checklist:

- [x] Changelog written
- [x] Migration guide reviewed
- [ ] Tag pushed
  - [ ] npm publish after CI passes`;

@Component({
  selector: 'app-markdown-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElMarkdown,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './markdown-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class MarkdownDocPage {
  protected readonly installTab = signal('cli');

  protected readonly reply = REPLY;
  protected readonly codeReply = CODE_REPLY;
  protected readonly untrusted = UNTRUSTED;
  protected readonly checklist = CHECKLIST;

  /** The site's own highlighter, the same one every code sample on this site uses. */
  protected readonly highlighter: ElCodeHighlighter = (code, language) =>
    highlight(code, language).map((token) =>
      token.kind === 'plain' ? { text: token.text } : token,
    );

  protected readonly streamed = signal(REPLY);
  protected readonly streaming = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected streamReply(): void {
    clearInterval(this.timer);
    this.streamed.set('');
    this.streaming.set(true);
    let end = 0;
    this.timer = setInterval(() => {
      end += 5;
      this.streamed.set(REPLY.slice(0, end));
      if (end >= REPLY.length) {
        clearInterval(this.timer);
        this.streaming.set(false);
      }
    }, 25);
  }

  protected resetStream(): void {
    clearInterval(this.timer);
    this.streamed.set(REPLY);
    this.streaming.set(false);
  }

  protected readonly heroCode = `<el-markdown [source]="reply" />`;

  protected readonly addCode = `npx @ng-elemental/cli add markdown`;

  protected readonly manualFilesCode = `ui/markdown/markdown.ts
ui/markdown/markdown.html
ui/markdown/markdown.scss
ui/markdown/markdown-parse.ts
ui/code-block/code-block.ts (and its html and scss)`;

  protected readonly importSnippet = `import { ElMarkdown } from './ui/markdown/markdown';`;

  protected readonly usageSnippet = `<el-markdown [source]="text" />`;

  protected readonly streamCode = `<el-markdown [source]="reply().text" [streaming]="reply().streaming" />

// component: append each chunk, then clear streaming when the reply is complete
onChunk(chunk: string) {
  this.reply.update((r) => ({ text: r.text + chunk, streaming: true }));
}
onDone() {
  this.reply.update((r) => ({ ...r, streaming: false }));
}`;

  protected readonly highlightCode = `<el-markdown [source]="answer" [highlighter]="highlighter" />

// The same function el-code-block takes: code and language in, tokens out.
highlighter: ElCodeHighlighter = (code, language) => myHighlighter(code, language);`;

  protected readonly untrustedCode = `<el-markdown [source]="userComment" linkTarget="_blank" />`;

  protected readonly checklistCode = `<el-markdown [source]="releaseNotes" />`;

  protected readonly chatCode = `<el-chat-message sender="Billing agent" [streaming]="reply().streaming">
  <el-markdown [source]="reply().text" [streaming]="reply().streaming" />
</el-chat-message>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'source',
      type: 'string',
      default: "''",
      description: 'The markdown text.',
    },
    {
      name: 'streaming',
      type: 'boolean',
      default: 'false',
      description:
        'The text is still arriving. Finished blocks keep their DOM nodes, and the last block hides syntax that is not closed yet. Sets aria-busy.',
    },
    {
      name: 'highlighter',
      type: 'ElCodeHighlighter | null',
      default: 'null',
      description:
        'Colours fenced code. Each fence renders an el-code-block with this highlighter and the fence language.',
    },
    {
      name: 'linkTarget',
      type: "'' | '_blank'",
      default: "''",
      description:
        "'_blank' opens links in a new tab. Links always get rel=\"noopener noreferrer\".",
    },
  ];

  protected readonly syntax = [
    ['# to ######, or a line of = or - under text', 'Headings, at the level written'],
    ['*em*, **strong**, ~~struck~~', 'Emphasis, strong, strikethrough'],
    ['`code`', 'Inline code'],
    ['[text](url "title"), <url>, a bare https:// URL', 'Links'],
    ['- item, 1. item, - [x] done', 'Lists, nested by indent, and task lists'],
    ['> text', 'Block quotes'],
    ['```lang', 'Fenced code, in el-code-block'],
    ['| a | b | with a |---| row', 'Tables, with :--- alignment'],
    ['---, ***', 'Horizontal rules'],
  ];
}
