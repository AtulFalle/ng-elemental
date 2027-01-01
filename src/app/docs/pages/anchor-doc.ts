import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElAnchor, type ElAnchorItem } from '@ng-elemental/ui/anchor/anchor';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-anchor-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElAnchor,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './anchor-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class AnchorDocPage {
  protected readonly installTab = signal('cli');
  protected readonly heroActive = signal('');

  /** Sample data: sections of a fictional release guide. */
  protected readonly guideItems: readonly ElAnchorItem[] = [
    { id: 'anchor-demo-freeze', label: 'Code freeze', level: 2 },
    { id: 'anchor-demo-qa', label: 'QA sign-off', level: 2 },
    { id: 'anchor-demo-notes', label: 'Release notes', level: 3 },
    { id: 'anchor-demo-ship', label: 'Ship', level: 2 },
  ];

  protected readonly heroCode = `<article #settings class="settings">
  <h2>Profile</h2> …
  <h2>Notifications</h2> …
  <h3>Quiet hours</h3> …
</article>

<el-anchor [container]="settings" [scrollRoot]="settings" />`;

  protected readonly addCode = `npx @ng-elemental/cli add anchor`;

  protected readonly manualFilesCode = `ui/anchor/anchor.ts
ui/anchor/anchor.html
ui/anchor/anchor.scss`;

  protected readonly importSnippet = `import { ElAnchor } from './ui/anchor/anchor';`;

  protected readonly usageSnippet = `<!-- The page scrolls; a 64px header is sticky. -->
<el-anchor [container]="article" [offset]="64" />`;

  protected readonly offsetCode = `<div #guide class="guide">
  <header class="guide__header">Release guide</header>
  <h2 id="freeze">Code freeze</h2> …
</div>

<el-anchor [items]="items" [scrollRoot]="guide" [offset]="48" />`;

  protected readonly itemsCode = `items: ElAnchorItem[] = [
  { id: 'freeze', label: 'Code freeze', level: 2 },
  { id: 'qa', label: 'QA sign-off', level: 2 },
  { id: 'notes', label: 'Release notes', level: 3 },
  { id: 'ship', label: 'Ship', level: 2 },
];`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'readonly ElAnchorItem[]',
      default: '[]',
      description:
        'The links: id of the target, label and an optional heading level. Leave empty to read them from container.',
    },
    {
      name: 'container',
      type: 'HTMLElement | null | undefined',
      default: 'undefined',
      description:
        'Element to read headings from when items is empty. A heading without an id gets one from its text.',
    },
    {
      name: 'selector',
      type: 'string',
      default: "'h2, h3'",
      description: 'Headings to read from container.',
    },
    {
      name: 'scrollRoot',
      type: 'HTMLElement | null | undefined',
      default: 'undefined',
      description: 'The element that scrolls. Unset, the page scrolls.',
    },
    {
      name: 'offset',
      type: 'number',
      default: '0',
      description:
        'Height of a sticky header in pixels. Clicked sections scroll to below it, and a section is current once its top reaches it.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'On this page'",
      description: 'Name of the nav landmark.',
    },
    {
      name: 'updateHash',
      type: 'boolean',
      default: 'true',
      description:
        'Writes #id to the address bar on click with history.replaceState, so no history entry is added.',
    },
    {
      name: 'active',
      type: 'string',
      default: "''",
      description: 'Id of the current section. Two-way with [(active)].',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'navigate',
      type: 'ElAnchorItem',
      default: '',
      description: 'The item a reader clicked.',
    },
  ];
}
