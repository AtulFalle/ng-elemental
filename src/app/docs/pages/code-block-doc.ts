import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElCodeBlock,
  type ElCodeHighlighter,
} from '@ng-elemental/ui/code-block/code-block';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { highlight } from '../ui/highlight';
import { PropsTable } from '../ui/props-table';

const ROUTES_TS = `import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home') },
  {
    path: 'settings',
    canActivate: [authGuard],
    loadComponent: () => import('./settings/settings'),
  },
  { path: '**', redirectTo: '' },
];`;

const WEBHOOK = `curl -X POST https://api.example.com/v1/webhooks -H "Authorization: Bearer $API_TOKEN" -H "Content-Type: application/json" -d '{"url":"https://shop.example.com/hooks/orders","events":["order.paid","order.refunded"]}'`;

@Component({
  selector: 'app-code-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElCodeBlock,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './code-block-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class CodeBlockDocPage {
  protected readonly installTab = signal('cli');

  /** The site's own highlighter, the same one every code sample on this site uses. */
  protected readonly highlighter: ElCodeHighlighter = (code, language) =>
    highlight(code, language).map((token) =>
      token.kind === 'plain' ? { text: token.text } : token,
    );

  protected readonly routes = ROUTES_TS;
  protected readonly install = 'npm install @angular/cdk';
  protected readonly webhook = WEBHOOK;
  protected readonly lastCopied = signal('');

  protected readonly heroCode = `<el-code-block
  filename="app.routes.ts"
  language="ts"
  [code]="routes"
  [highlighter]="highlighter"
  lineNumbers
  highlightLines="6-10"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add code-block`;

  protected readonly manualFilesCode = `ui/code-block/code-block.ts
ui/code-block/code-block.html
ui/code-block/code-block.scss`;

  protected readonly importSnippet = `import { ElCodeBlock } from './ui/code-block/code-block';`;

  protected readonly usageSnippet = `<el-code-block [code]="'npm install @angular/cdk'" />`;

  protected readonly plainCode = `<el-code-block code="npm install @angular/cdk" />`;

  protected readonly linesCode = `<el-code-block [code]="routes" lineNumbers highlightLines="2,6-10" />`;

  protected readonly highlighterCode = `import { ElCodeHighlighter, ElCodeToken } from './ui/code-block/code-block';

// Your highlighter returns pieces of text with a kind. They must add up to the code.
export const highlighter: ElCodeHighlighter = (code, language) =>
  myHighlighter.tokenize(code, language).map(
    (piece): ElCodeToken => ({ text: piece.text, kind: kindFor(piece.type) }),
  );`;

  protected readonly highlighterTemplate = `<el-code-block language="ts" [code]="code" [highlighter]="highlighter" />`;

  protected readonly coloursCode = `el-code-block {
  --el-code-block-keyword: var(--el-color-primary);
  --el-code-block-string: var(--el-color-success);
  --el-code-block-max-height: 24rem;
}`;

  protected readonly longCode = `<el-code-block language="text" [code]="webhook" (copied)="lastCopied.set($event)" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'code',
      type: 'string',
      default: 'required',
      description:
        'The code, exactly as the copy button copies it. Trailing line breaks are not drawn as an empty line.',
    },
    {
      name: 'language',
      type: 'string',
      default: "''",
      description:
        'Passed to the highlighter and set as data-language on the element. The block does not show it.',
    },
    {
      name: 'filename',
      type: 'string',
      default: "''",
      description:
        'Shows a bar above the code with this name, such as app.config.ts. It also names the copy button and the scrolling area.',
    },
    {
      name: 'lineNumbers',
      type: 'boolean',
      default: 'false',
      description:
        'Numbers each line. The numbers are hidden from screen readers, cannot be selected, and stay in place while long lines scroll.',
    },
    {
      name: 'highlightLines',
      type: 'string | number[]',
      default: "''",
      description:
        'Lines to mark, counted from 1: "3", "2,6-10" or [2, 6, 7]. Marked lines get a tinted background and a bar on the left.',
    },
    {
      name: 'copyable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the copy button.',
    },
    {
      name: 'highlighter',
      type: 'ElCodeHighlighter | null',
      default: 'null',
      description:
        '(code, language) => ElCodeToken[]. Each token has text and an optional kind; without a highlighter the code is one colour.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Name of the scrolling area for screen readers. Defaults to filename, then "Code".',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'copied',
      type: 'string',
      default: '',
      description: 'Emits the copied code after the clipboard accepted it.',
    },
  ];

  protected readonly kinds = [
    ['comment', 'Comments'],
    ['keyword', 'const, import, return'],
    ['string', '\'text\' and "text"'],
    ['number', '42, 0.5'],
    ['tag', 'el-button in templates'],
    ['attr', 'variant, [disabled]'],
    ['name', 'Class and function names'],
    ['punct', 'Brackets, commas, =>'],
  ];
}
