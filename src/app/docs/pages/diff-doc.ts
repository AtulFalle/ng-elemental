import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ElCodeHighlighter } from '@ng-elemental/ui/code-block/code-block';
import { ElDiff, type ElDiffView } from '@ng-elemental/ui/diff/diff';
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
import { highlight } from '../ui/highlight';
import { PropsTable } from '../ui/props-table';

/** Sample code: settings of a fictional service, before and after a change. */
const BEFORE = `export const settings = {
  retries: 3,
  timeout: 5000,
  region: 'eu-west',
  cache: true,
};
`;

const AFTER = `export const settings = {
  retries: 5,
  timeout: 5000,
  region: 'eu-north',
  logging: 'warn',
  cache: true,
};
`;

/** Sample patch, as `git diff` prints it, for a fictional file. */
const PATCH = `diff --git a/src/load.ts b/src/load.ts
--- a/src/load.ts
+++ b/src/load.ts
@@ -12,6 +12,7 @@ import { settings } from './settings';
 export async function load(url: string) {
-  const response = await fetch(url);
+  const response = await fetch(url, { cache: 'no-store' });
+  validate(response);
   const data = await response.json();
   return { ...settings, ...data };
 }
`;

/** 200 sample log lines with one change at line 120, to show folding. */
const LOG_BEFORE = Array.from(
  { length: 200 },
  (_, i) => `step ${String(i + 1).padStart(3, '0')}: ok`,
).join('\n');
const LOG_AFTER = LOG_BEFORE.replace('step 120: ok', 'step 120: retried');

@Component({
  selector: 'app-diff-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElDiff,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './diff-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class DiffDocPage {
  protected readonly installTab = signal('cli');
  protected readonly view = signal<ElDiffView>('unified');
  protected readonly before = BEFORE;
  protected readonly after = AFTER;
  protected readonly patch = PATCH;
  protected readonly logBefore = LOG_BEFORE;
  protected readonly logAfter = LOG_AFTER;

  /** The site's own highlighter, the same one every code sample on this site uses. */
  protected readonly highlighter: ElCodeHighlighter = (code, language) =>
    highlight(code, language).map((token) =>
      token.kind === 'plain' ? { text: token.text } : token,
    );

  protected setView(value: string): void {
    this.view.set(value === 'split' ? 'split' : 'unified');
  }

  protected readonly heroCode = `<el-diff
  [before]="before"
  [after]="after"
  [view]="view()"
  [highlighter]="highlighter"
  language="ts"
  filename="settings.ts"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add diff`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add code-block`;
  protected readonly manualFilesCode = `ui/diff/diff.ts
ui/diff/diff.html
ui/diff/diff.scss
ui/diff/diff-utils.ts`;
  protected readonly importSnippet = `import { ElDiff } from './ui/diff/diff';`;

  protected readonly usageCode = `<el-diff [before]="oldText" [after]="newText" />`;

  protected readonly patchCode = `<el-diff [patch]="patch" [highlighter]="highlighter" language="ts" />

// component: the output of git diff for one file
patch = \`--- a/src/load.ts
+++ b/src/load.ts
@@ -12,6 +12,7 @@
 export async function load(url: string) {
-  const response = await fetch(url);
+  const response = await fetch(url, { cache: 'no-store' });
…\`;`;

  protected readonly foldCode = `<el-diff [before]="logBefore" [after]="logAfter" [context]="2" filename="build.log" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'before',
      type: 'string',
      default: "''",
      description: 'The old text. Ignored when patch is set.',
    },
    {
      name: 'after',
      type: 'string',
      default: "''",
      description: 'The new text. Ignored when patch is set.',
    },
    {
      name: 'patch',
      type: 'string',
      default: "''",
      description:
        'A unified diff for one file, as git diff prints it. Used instead of before and after.',
    },
    {
      name: 'view',
      type: "'unified' | 'split'",
      default: "'unified'",
      description: 'One column, or old and new side by side.',
    },
    {
      name: 'context',
      type: 'number',
      default: '3',
      description: 'Unchanged lines kept around each change. Longer runs fold.',
    },
    {
      name: 'filename',
      type: 'string',
      default: "''",
      description:
        'Shown in the header. With patch, the name in the patch is used when this is empty.',
    },
    {
      name: 'highlighter',
      type: 'ElCodeHighlighter | null',
      default: 'null',
      description:
        'The same function el-code-block takes. With before and after, each whole text is highlighted, then split into lines.',
    },
    {
      name: 'language',
      type: 'string',
      default: "''",
      description: 'Passed to the highlighter.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Names the table. Defaults to "Changes to <filename>", or "Changes".',
    },
  ];
}
