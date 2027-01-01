import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElBackToTop } from '@ng-elemental/ui/fab/back-to-top';
import { ElFab, ElFabAction } from '@ng-elemental/ui/fab/fab';
import {
  elIconFile,
  elIconFolder,
  elIconPen,
} from '@ng-elemental/ui/icon/icons';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-fab-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElFab,
    ElFabAction,
    ElBackToTop,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './fab-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class FabDocPage {
  protected readonly installTab = signal('cli');
  protected readonly fileIcon = elIconFile;
  protected readonly folderIcon = elIconFolder;
  protected readonly penIcon = elIconPen;
  protected readonly last = signal('Nothing created yet.');

  protected readonly heroCode = `<el-fab label="Create">
  <el-fab-action [icon]="fileIcon" label="New document" (selected)="newDocument()" />
  <el-fab-action [icon]="folderIcon" label="New folder" (selected)="newFolder()" />
  <el-fab-action [icon]="penIcon" label="New note" (selected)="newNote()" />
</el-fab>`;

  protected readonly addCode = `npx @ng-elemental/cli add fab`;

  protected readonly manualFilesCode = `ui/fab/fab.ts
ui/fab/fab.html
ui/fab/fab.scss
ui/fab/fab-action.scss
ui/fab/back-to-top.ts
ui/fab/back-to-top.scss`;

  protected readonly importSnippet = `import { ElFab, ElFabAction } from './ui/fab/fab';
import { ElBackToTop } from './ui/fab/back-to-top';`;

  protected readonly usageSnippet = `<el-fab label="New project" (action)="createProject()" />`;

  protected readonly singleCode = `<el-fab label="New invoice" extended (action)="newInvoice()" />`;

  protected readonly fanCode = `<el-fab label="Create" layout="fan" position="bottom-start">
  <el-fab-action [icon]="fileIcon" label="New document" />
  <el-fab-action [icon]="folderIcon" label="New folder" />
  <el-fab-action [icon]="penIcon" label="New note" />
</el-fab>`;

  protected readonly backToTopCode = `<h1 #title>Changelog</h1>
…
<el-back-to-top [threshold]="600" [focusTarget]="title" />`;

  protected readonly reserveCode = `/* Keep the last row of content clear of a fixed button. */
main {
  padding-block-end: calc(5.5rem + env(safe-area-inset-bottom));
}`;

  protected readonly fabProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: '(required)',
      description:
        'Name of the button and of its menu; the visible text when extended.',
    },
    {
      name: 'icon',
      type: 'ElIconSource',
      default: 'plus icon',
      description:
        'Icon of the main button. It turns 45° while the actions are open.',
    },
    {
      name: 'extended',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the label beside the icon. On screens 30rem wide or less only the icon shows; the label still names it.',
    },
    {
      name: 'position',
      type: "'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'",
      default: "'bottom-end'",
      description:
        'Corner, 1rem from the edges plus the safe-area inset. Start and end follow the text direction.',
    },
    {
      name: 'fixed',
      type: 'boolean',
      default: 'true',
      description:
        'Fixed to the viewport. False places it in the nearest positioned parent.',
    },
    {
      name: 'layout',
      type: "'list' | 'fan'",
      default: "'list'",
      description:
        'list stacks actions with labels; fan places icons on a quarter circle 80px from the button.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the main button.',
    },
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Whether the actions are open. Two-way with [(open)].',
    },
  ];

  protected readonly fabOutputs: PropDefinition[] = [
    {
      name: 'action',
      type: 'void',
      default: '',
      description: 'el-fab: a click on the main button when it has no actions.',
    },
    {
      name: 'selected',
      type: 'void',
      default: '',
      description:
        'el-fab-action: the action was chosen. The menu closes and focus returns to the main button.',
    },
  ];

  protected readonly actionProps: PropDefinition[] = [
    {
      name: 'icon',
      type: 'ElIconSource',
      default: '(required)',
      description: 'Icon of the action.',
    },
    {
      name: 'label',
      type: 'string',
      default: '(required)',
      description: 'Name of the action, shown beside it in the list layout.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the action; arrow keys skip it.',
    },
  ];

  protected readonly backToTopProps: PropDefinition[] = [
    {
      name: 'threshold',
      type: 'number',
      default: '400',
      description: 'Pixels scrolled before the button appears.',
    },
    {
      name: 'scrollRoot',
      type: 'HTMLElement | null | undefined',
      default: 'undefined',
      description: 'The element that scrolls. Unset, the page scrolls.',
    },
    {
      name: 'focusTarget',
      type: 'HTMLElement | null | undefined',
      default: 'undefined',
      description:
        'Gets focus after scrolling up, such as the main heading. Unset: the scroll root, or the page body.',
    },
    {
      name: 'label',
      type: 'string',
      default: "'Back to top'",
      description: 'Name of the button.',
    },
    {
      name: 'icon',
      type: 'ElIconSource',
      default: 'arrow-up icon',
      description: 'Icon of the button.',
    },
    {
      name: 'position',
      type: 'ElFabPosition',
      default: "'bottom-end'",
      description:
        'Corner, as for el-fab. Use another corner when the page also has an el-fab.',
    },
    {
      name: 'fixed',
      type: 'boolean',
      default: 'true',
      description:
        'Fixed to the viewport, or in the nearest positioned parent.',
    },
  ];

  protected readonly keys: readonly [string, string][] = [
    [
      'Enter, Space',
      'On the main button: opens the actions and focuses the first one, next to the button.',
    ],
    [
      'Up arrow, Down arrow',
      'On the main button: opens at the first or the last action. In the menu: moves along the actions and wraps.',
    ],
    ['Home, End', 'Focuses the first or the last action.'],
    [
      'Enter, Space',
      'On an action: chooses it, closes the menu and returns focus to the main button.',
    ],
    ['Escape', 'Closes the menu and returns focus to the main button.'],
    ['Tab', 'Closes the menu and moves on.'],
  ];
}
