import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElRotatingText } from '@ng-elemental/ui/rotating-text/rotating-text';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-rotating-text-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElRotatingText,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './rotating-text-doc.html',
  styleUrl: './page.scss',
})
export class RotatingTextDocPage {
  protected readonly installTab = signal('cli');
  protected readonly paused = signal(false);
  protected readonly lastIndex = signal(0);

  protected readonly words = ['forms', 'tables', 'dashboards'];
  protected readonly roles = ['support teams', 'finance', 'field engineers'];
  protected readonly steps = ['Import', 'Review', 'Approve', 'Pay'];

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add rotating-text`;

  protected readonly manualFilesCode = `ui/motion/*.ts            (the motion base)
ui/rotating-text/rotating-text.ts
ui/rotating-text/rotating-text.html
ui/rotating-text/rotating-text.scss`;

  protected readonly importSnippet = `import { ElRotatingText } from './ui/rotating-text/rotating-text';`;

  protected readonly usageSnippet = `<h1>Build <el-rotating-text [words]="['forms', 'tables', 'dashboards']" /></h1>`;

  protected readonly heroCode = `<p class="headline">
  Build
  <el-rotating-text [words]="['forms', 'tables', 'dashboards']" [interval]="2200" />
  in an afternoon
</p>`;

  protected readonly presetsCode = `<el-rotating-text [words]="words" preset="slide-up" />
<el-rotating-text [words]="words" preset="blur" />
<el-rotating-text [words]="words" preset="flip" />`;

  protected readonly charsCode = `Invoices for
<el-rotating-text
  [words]="['support teams', 'finance', 'field engineers']"
  by="chars"
  preset="blur"
  [stagger]="30"
/>`;

  protected readonly pauseCode = `<el-rotating-text [words]="words" [paused]="paused()" />

<el-button (click)="paused.set(!paused())">
  {{ paused() ? 'Resume' : 'Pause' }} rotation
</el-button>`;

  protected readonly noLoopCode = `<el-rotating-text
  [words]="['Import', 'Review', 'Approve', 'Pay']"
  [interval]="1400"
  [loop]="false"
  (changed)="lastIndex.set($event)"
/>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'words',
      type: 'readonly string[]',
      default: 'required',
      description:
        'Words to cycle through. A new array starts over at the first word.',
    },
    {
      name: 'interval',
      type: 'number',
      default: '2500',
      description: 'Time each word stays, in ms, counting its entrance.',
    },
    {
      name: 'preset',
      type: "'slide-up' | 'blur' | 'flip'",
      default: "'slide-up'",
      description:
        'slide-up clips to the line, so words come up from below the baseline.',
    },
    {
      name: 'by',
      type: "'word' | 'chars'",
      default: "'word'",
      description: 'chars staggers the letters of the incoming word.',
    },
    {
      name: 'stagger',
      type: 'number',
      default: '25',
      description: 'Delay between letters with by="chars", in ms.',
    },
    {
      name: 'pauseOnHover',
      type: 'boolean',
      default: 'true',
      description:
        'Stop while the pointer is over the text. Focus inside always pauses.',
    },
    {
      name: 'paused',
      type: 'boolean',
      default: 'false',
      description: 'Stop rotating, for example from a pause button.',
    },
    {
      name: 'loop',
      type: 'boolean',
      default: 'true',
      description:
        'Start over after the last word. Off, it stays on the last word.',
    },
    {
      name: 'reducedMode',
      type: "'first' | 'all'",
      default: "'first'",
      description:
        'Under reduced motion show only the first word, or all words joined by " / ".',
    },
    {
      name: '(changed)',
      type: 'number',
      default: '—',
      description: 'Index of the word now shown.',
    },
  ];
}
