import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTextType } from '@ng-elemental/ui/text-type/text-type';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-text-type-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElTextType,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './text-type-doc.html',
  styleUrl: './page.scss',
})
export class TextTypeDocPage {
  protected readonly installTab = signal('cli');

  protected readonly command = ['npx @ng-elemental/cli add button'];
  protected readonly prompts = [
    'Summarise this ticket',
    'Draft a reply to the customer',
    'Find similar incidents',
  ];
  protected readonly status = ['Deploy finished in 42 s'];
  protected readonly cursors = ['bar', 'block', 'underscore', 'none'] as const;

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add text-type`;

  protected readonly manualFilesCode = `ui/motion/*.ts            (the motion base)
ui/text-type/text-type.ts
ui/text-type/text-type.html
ui/text-type/text-type.scss`;

  protected readonly importSnippet = `import { ElTextType } from './ui/text-type/text-type';`;

  protected readonly usageSnippet = `<el-text-type [strings]="['npx @ng-elemental/cli add button']" />`;

  protected readonly heroCode = `<pre class="terminal">$ <el-text-type
  #cli
  [strings]="['npx @ng-elemental/cli add button']"
  [speed]="45"
  cursor="block"
/></pre>
<el-button (click)="cli.play()">Replay</el-button>`;

  protected readonly loopCode = `<div class="prompt-placeholder">
  <el-text-type
    [strings]="['Summarise this ticket', 'Draft a reply to the customer', 'Find similar incidents']"
    loop
    [pause]="1400"
  />
</div>`;

  protected readonly cursorsCode = `<el-text-type [strings]="['Deploy finished in 42 s']" cursor="bar" />
<el-text-type [strings]="['Deploy finished in 42 s']" cursor="block" />
<el-text-type [strings]="['Deploy finished in 42 s']" cursor="underscore" />
<el-text-type [strings]="['Deploy finished in 42 s']" cursor="none" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'strings',
      type: 'readonly string[]',
      default: 'required',
      description:
        'Typed one after another. The last one stays when loop is off.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '50',
      description: 'Milliseconds per character while typing.',
    },
    {
      name: 'speedJitter',
      type: 'number',
      default: '0.3',
      description: 'Random variation of speed, 0–1. 0 types at a fixed rate.',
    },
    {
      name: 'deleteSpeed',
      type: 'number',
      default: '30',
      description: 'Milliseconds per character while deleting.',
    },
    {
      name: 'pause',
      type: 'number',
      default: '1500',
      description: 'How long a typed string stays before it is deleted, in ms.',
    },
    {
      name: 'loop',
      type: 'boolean',
      default: 'false',
      description:
        'After the last string, delete it and start again from the first.',
    },
    {
      name: 'cursor',
      type: "'bar' | 'block' | 'underscore' | 'none'",
      default: "'bar'",
      description: 'Blinks when idle and holds still while characters change.',
    },
    {
      name: 'startDelay',
      type: 'number',
      default: '0',
      description: 'Delay before the first character, in ms.',
    },
    {
      name: 'trigger',
      type: "'mount' | 'in-view' | 'manual'",
      default: "'in-view'",
      description:
        'mount types after the first render, in-view when 40% is on screen, manual only on play().',
    },
    {
      name: '(typed)',
      type: 'number',
      default: '—',
      description: 'A string was typed out in full; its index.',
    },
    {
      name: '(finished)',
      type: 'void',
      default: '—',
      description:
        'The last string was typed and loop is off. Emitted right away under reduced motion.',
    },
    {
      name: 'play()',
      type: 'method',
      default: '—',
      description: 'Start again from the first string.',
    },
  ];
}
