import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElDecryptText } from '@ng-elemental/ui/decrypt-text/decrypt-text';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-decrypt-text-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElDecryptText,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './decrypt-text-doc.html',
  styleUrl: './page.scss',
})
export class DecryptTextDocPage {
  protected readonly installTab = signal('cli');

  protected readonly orders = ['start', 'end', 'center', 'random'] as const;

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add decrypt-text`;

  protected readonly manualFilesCode = `ui/motion/*.ts                  (the motion base)
ui/decrypt-text/decrypt-text.ts
ui/decrypt-text/decrypt-text.html
ui/decrypt-text/decrypt-text.scss`;

  protected readonly importSnippet = `import { ElDecryptText } from './ui/decrypt-text/decrypt-text';`;

  protected readonly usageSnippet = `<el-decrypt-text text="ACCESS GRANTED" />`;

  protected readonly heroCode = `<p class="key-row">
  <span>Secret key</span>
  <el-decrypt-text
    #key
    text="key_7f3a91c4e2b8d05f6a1c"
    charset="hex"
    order="random"
    [speed]="30"
    trigger="mount"
  />
</p>
<el-button (click)="key.play()">Reveal key</el-button>`;

  protected readonly hoverCode = `<a href="/status" class="nav-link">
  <el-decrypt-text text="System status" trigger="hover" [monospace]="false" />
</a>`;

  protected readonly ordersCode = `<el-decrypt-text text="BUILD 4127 PASSED" order="start" />
<el-decrypt-text text="BUILD 4127 PASSED" order="end" />
<el-decrypt-text text="BUILD 4127 PASSED" order="center" />
<el-decrypt-text text="BUILD 4127 PASSED" order="random" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'text',
      type: 'string',
      default: 'required',
      description:
        'The real text. It always stays in the layout, so the size never changes.',
    },
    {
      name: 'trigger',
      type: "'mount' | 'in-view' | 'hover'",
      default: "'in-view'",
      description:
        'mount runs after the first render, in-view when half the text is on screen, hover shows the text and runs again on hover or focus inside.',
    },
    {
      name: 'order',
      type: "'start' | 'end' | 'center' | 'random'",
      default: "'start'",
      description: 'Which characters resolve first. Spaces never scramble.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '45',
      description:
        'Milliseconds between two characters resolving. Total time is speed × characters.',
    },
    {
      name: 'charset',
      type: "'alphanumeric' | 'hex' | 'symbols' | string",
      default: "'alphanumeric'",
      description:
        'Glyphs shown before a character resolves: a preset, or your own characters such as "01".',
    },
    {
      name: 'monospace',
      type: 'boolean',
      default: 'true',
      description:
        'Uses --el-font-mono so every glyph is the same width. Turn it off to keep the parent font.',
    },
    {
      name: '(decrypted)',
      type: 'void',
      default: '—',
      description:
        'Every character has resolved. Emitted right away by play() under reduced motion.',
    },
    {
      name: 'play()',
      type: 'method',
      default: '—',
      description: 'Scramble and resolve again from the start.',
    },
  ];
}
