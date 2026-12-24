import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElKbd } from '@ng-elemental/ui/kbd/kbd';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-kbd-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElKbd,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuTrigger,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './kbd-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class KbdDocPage {
  protected readonly installTab = signal('cli');

  protected readonly heroCode = `<p>Press <el-kbd keys="mod+k" /> to search, or <el-kbd keys="shift+?" /> for all shortcuts.</p>`;

  protected readonly addCode = `npx @ng-elemental/cli add kbd`;

  protected readonly manualFilesCode = `ui/kbd/kbd.ts
ui/kbd/kbd.html
ui/kbd/kbd.scss`;

  protected readonly importSnippet = `import { ElKbd } from './ui/kbd/kbd';`;

  protected readonly usageSnippet = `<el-kbd keys="mod+k" />`;

  protected readonly platformCode = `<el-kbd keys="mod+shift+p" platform="mac" />
<el-kbd keys="mod+shift+p" platform="other" />`;

  protected readonly plainCode = `<el-kbd keys="mod+s" variant="plain" size="sm" />`;

  protected readonly menuCode = `<el-menu ariaLabel="Edit">
  <el-button elMenuTrigger variant="secondary">Edit</el-button>
  <el-menu-panel>
    <el-menu-item shortcut="mod+z">Undo</el-menu-item>
    <el-menu-item shortcut="mod+shift+z">Redo</el-menu-item>
    <el-menu-item shortcut="mod+x">Cut</el-menu-item>
  </el-menu-panel>
</el-menu>`;

  protected readonly serverCode = `// app.config.server.ts: isMac() is your own check of the User-Agent header
{ provide: EL_KBD_PLATFORM, useFactory: () => (isMac(inject(REQUEST)) ? 'mac' : 'other') }`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'keys',
      type: 'string',
      default: "''",
      description:
        'Keys joined with +: mod+k, shift+?, ctrl+alt+delete. mod is Command on a Mac and Ctrl elsewhere. Write a plus key as mod++.',
    },
    {
      name: 'variant',
      type: "'key' | 'plain'",
      default: "'key'",
      description: 'Each key in a box, or plain text as in menus (Ctrl+K, ⌘K).',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: '11 or 12 px text; the boxes grow with it.',
    },
    {
      name: 'platform',
      type: "'mac' | 'other'",
      default: 'detected',
      description:
        'Fixes the platform for this shortcut. Without it, EL_KBD_PLATFORM, else the browser after it has started.',
    },
  ];

  protected readonly keyNames = [
    ['mod', '⌘ Command', 'Ctrl'],
    ['cmd, meta', '⌘ Command', 'Win'],
    ['ctrl', '⌃ Control', 'Ctrl'],
    ['alt, option', '⌥ Option', 'Alt'],
    ['shift', '⇧ Shift', 'Shift'],
    ['enter', '↵ Return', 'Enter'],
    ['esc, tab, space', 'Esc, ⇥, Space', 'Esc, Tab, Space'],
    ['up, down, left, right', '↑ ↓ ← →', '↑ ↓ ← →'],
    ['backspace, delete', '⌫ ⌦', 'Backspace, Del'],
  ];
}
