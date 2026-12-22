import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTooltip } from '@ng-elemental/ui/tooltip/tooltip';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-tooltip-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElTooltip,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tooltip-doc.html',
  styleUrl: './page.scss',
})
export class TooltipDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add tooltip`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the exit animation)
ui/tooltip/tooltip.ts
ui/tooltip/tooltip-bubble.ts
ui/tooltip/tooltip-bubble.html
ui/tooltip/tooltip-bubble.scss`;

  protected readonly importSnippet = `import { ElTooltip } from './ui/tooltip/tooltip';`;

  protected readonly usageSnippet = `<el-button variant="icon" iconStart="download" ariaLabel="Download PDF" elTooltip="Download PDF" />`;

  protected readonly heroCode = `<el-button variant="icon" iconStart="download" ariaLabel="Download PDF" elTooltip="Download PDF" />
<el-button variant="icon" iconStart="copy" ariaLabel="Duplicate" elTooltip="Duplicate" />
<el-button variant="icon" iconStart="trash" ariaLabel="Delete" elTooltip="Delete" />`;

  protected readonly iconOnlyCode = `<el-button variant="icon" iconStart="pen" ariaLabel="Edit invoice" elTooltip="Edit (E)" />
<el-button variant="icon" iconStart="copy" ariaLabel="Duplicate invoice" elTooltip="Duplicate (D)" />
<el-button variant="icon" iconStart="trash" ariaLabel="Delete invoice" elTooltip="Delete (Del)" />`;

  protected readonly positionsCode = `<el-button elTooltip="Top" elTooltipPosition="top">Top</el-button>
<el-button elTooltip="Bottom" elTooltipPosition="bottom">Bottom</el-button>
<el-button elTooltip="Start" elTooltipPosition="start">Start</el-button>
<el-button elTooltip="End" elTooltipPosition="end">End</el-button>`;

  protected readonly delayCode = `<el-button
  variant="icon"
  iconStart="printer"
  ariaLabel="Print"
  elTooltip="Print (Ctrl+P)"
  [elTooltipDelay]="0"
/>

<!-- labelled on wide screens, so the tip is off -->
<el-button
  variant="secondary"
  iconStart="download"
  elTooltip="Download PDF"
  [elTooltipDisabled]="wide()"
>
  Download PDF
</el-button>`;

  protected readonly scopedTokensCode = `:root {
  --el-color-inverse-surface: #1f2937;
  --el-color-inverse-on-surface: #f9fafb;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'elTooltip',
      type: 'string',
      default: "''",
      description: 'Text of the tip. An empty string never opens.',
    },
    {
      name: 'elTooltipPosition',
      type: "'top' | 'bottom' | 'start' | 'end'",
      default: "'top'",
      description:
        'Side of the host the tip appears on. start and end follow the text direction.',
    },
    {
      name: 'elTooltipDelay',
      type: 'number',
      default: '200',
      description:
        'Milliseconds between hover or focus and the tip opening. Closing is immediate.',
    },
    {
      name: 'elTooltipDisabled',
      type: 'boolean',
      default: 'false',
      description: 'Stops the tip from opening and removes aria-describedby.',
    },
    {
      name: 'elTooltipOpen',
      type: 'boolean',
      default: 'false',
      description:
        'Open state, two-way with [(elTooltipOpen)]. Hover, focus and Escape write it; set it to true to keep a tip visible.',
    },
  ];
}
