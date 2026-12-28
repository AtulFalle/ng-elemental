import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElCitation, type ElSource } from '@ng-elemental/ui/citation/citation';
import { ElMarkdown } from '@ng-elemental/ui/markdown/markdown';
import { ElSources } from '@ng-elemental/ui/sources/sources';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample sources for a support answer; the URLs are example domains. */
const SOURCES: readonly ElSource[] = [
  {
    title: 'Refund policy for duplicate charges',
    url: 'https://help.example.com/refunds/duplicates',
    snippet:
      'If you were charged twice for one invoice, we refund the extra charge in full within 60 days of the payment.',
  },
  {
    title: 'How long card refunds take',
    url: 'https://bank.example/help/card-refunds',
    site: 'bank.example',
    snippet:
      'Card refunds usually appear on your statement within 5 to 10 business days.',
  },
  {
    title: 'Ticket #4821 history',
    site: 'internal',
    snippet: 'Two charges of €960 for INV-2041 on 14 Dec, four seconds apart.',
  },
];

const REPLY = `INV-2041 was charged twice on 14 Dec[^3]. Duplicate charges are refunded in full within 60 days[^1], so I refunded the second charge of **€960**.

Card refunds take 5 to 10 business days to appear[^2].`;

@Component({
  selector: 'app-sources-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElCitation,
    ElMarkdown,
    ElSources,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './sources-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class SourcesDocPage {
  protected readonly installTab = signal('cli');
  protected readonly sources = SOURCES;
  protected readonly reply = REPLY;

  protected readonly heroCode = `<el-markdown [source]="reply" [sources]="sources" />
<el-sources [sources]="sources" />

// sources: ElSource[]
{ title: 'How long card refunds take', url: 'https://bank.example/help/card-refunds', snippet: '…' }`;

  protected readonly addCode = `npx @ng-elemental/cli add sources`;
  protected readonly addCitationCode = `npx @ng-elemental/cli add citation`;

  protected readonly manualFilesCode = `ui/citation/citation.ts
ui/citation/citation.html
ui/citation/citation.scss
ui/sources/sources.ts
ui/sources/sources.html
ui/sources/sources.scss
ui/hover-card, ui/popover, ui/collapsible, ui/icon and ui/motion`;

  protected readonly importSnippet = `import { ElCitation, type ElSource } from './ui/citation/citation';
import { ElSources } from './ui/sources/sources';`;

  protected readonly usageSnippet = `Refunds take 5 to 10 days <el-citation [index]="2" [source]="sources[1]" />.

<el-sources [sources]="sources" />`;

  protected readonly inlineCode = `<p>
  Duplicate charges are refunded in full within 60 days
  <el-citation [index]="1" [source]="sources[0]" />. Card refunds take 5 to 10
  business days <el-citation [index]="2" [source]="sources[1]" />.
</p>`;

  protected readonly markdownCode = `<!-- reply: '… refunded in full within 60 days[^1]. Card refunds take 5 to 10 days[^2].' -->
<el-markdown [source]="reply()" [streaming]="streaming()" [sources]="sources()" />
<el-sources [sources]="sources()" />`;

  protected readonly iconCode = `<el-sources [sources]="sources">
  <ng-template elSourceIcon let-source>
    <img [src]="'/icons/' + source.site + '.svg'" alt="" width="16" height="16" />
  </ng-template>
</el-sources>`;

  protected readonly translateCode = `<el-citation [index]="2" [source]="source" label="Source {index} : {title}" />
<el-sources [sources]="sources" label="5 sources utilisées" listLabel="Sources" />`;

  protected readonly sourceProps: PropDefinition[] = [
    {
      name: 'title',
      type: 'string',
      default: '—',
      description: 'Link text, and the title in the hover card. Required.',
    },
    {
      name: 'url',
      type: 'string',
      default: '—',
      description:
        'Where the source lives. Without one the citation is a button and the list shows plain text.',
    },
    {
      name: 'site',
      type: 'string',
      default: 'host of url',
      description: 'Short origin shown beside the title, such as internal.',
    },
    {
      name: 'snippet',
      type: 'string',
      default: '—',
      description:
        'A line or two from the source, in the hover card. Clamped to three lines.',
    },
    {
      name: 'favicon',
      type: 'string',
      default: '—',
      description:
        'Image URL of the site icon in the hover card. A globe is shown when there is none.',
    },
  ];

  protected readonly citationProps: PropDefinition[] = [
    {
      name: 'source',
      type: 'ElSource',
      default: '—',
      description: 'The source this citation points to. Required.',
    },
    {
      name: 'index',
      type: 'number',
      default: '—',
      description: 'Its number in the answer, from 1. Required.',
    },
    {
      name: 'label',
      type: 'string',
      default: "'Source {index}: {title}'",
      description: 'Accessible name; {index} and {title} are filled in.',
    },
    {
      name: 'placement',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'bottom'",
      description: 'Where the hover card opens.',
    },
    {
      name: 'openDelay',
      type: 'number',
      default: '300',
      description: 'Ms after hover or keyboard focus before the card opens.',
    },
  ];

  protected readonly sourcesProps: PropDefinition[] = [
    {
      name: 'sources',
      type: 'ElSource[]',
      default: '[]',
      description: 'The sources, in the order their citations number them.',
    },
    {
      name: 'open',
      type: 'boolean (model)',
      default: 'false',
      description: 'Open or closed, two-way with [(open)].',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Toggle title. Empty uses elSourcesLabel(count): "Used 3 sources".',
    },
    {
      name: 'listLabel',
      type: 'string',
      default: "'Sources'",
      description: 'Accessible name of the list.',
    },
  ];
}
