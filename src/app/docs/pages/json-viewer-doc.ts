import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElJsonViewer,
  type ElJsonCopyEvent,
} from '@ng-elemental/ui/json-viewer/json-viewer';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: a reply from a fictional weather API. */
const FORECAST = {
  city: 'Lisbon',
  updated: '2026-12-30T06:00:00Z',
  units: { temperature: 'celsius', wind: 'km/h' },
  current: { temperature: 14.2, wind: 11, raining: false, alert: null },
  days: [
    { date: '2026-12-30', high: 16, low: 9, summary: 'Cloudy' },
    { date: '2026-12-31', high: 15, low: 8, summary: 'Light rain' },
    { date: '2027-01-01', high: 17, low: 10, summary: 'Sunny' },
  ],
  sources: ['station-12', 'satellite'],
};

/** Sample data: 1,250 rows from a fictional event log. */
const EVENTS = Array.from({ length: 1250 }, (_item, index) => ({
  id: index + 1,
  type: index % 5 === 0 ? 'signup' : 'page_view',
}));

/** Sample data: a tool call with a long text field. */
const TOOL_OUTPUT = {
  tool: 'summarise_ticket',
  ok: true,
  summary:
    'The customer ordered two mugs and a tin of green tea on 12 December. The parcel was marked as delivered on 15 December but the customer says it never arrived. They asked for a replacement rather than a refund, and would like it sent to their office address instead.',
};

@Component({
  selector: 'app-json-viewer-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElJsonViewer,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './json-viewer-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class JsonViewerDocPage {
  protected readonly installTab = signal('cli');
  protected readonly forecast = FORECAST;
  protected readonly events = EVENTS;
  protected readonly toolOutput = TOOL_OUTPUT;
  protected readonly lastCopy = signal<ElJsonCopyEvent | null>(null);

  protected readonly heroCode = `<el-json-viewer
  [value]="forecast"
  rootLabel="forecast"
  [expandDepth]="2"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add json-viewer`;

  protected readonly manualFilesCode = `ui/json-viewer/json-viewer.ts
ui/json-viewer/json-viewer.html
ui/json-viewer/json-viewer.scss
ui/json-viewer/json-viewer-utils.ts`;

  protected readonly importSnippet = `import { ElJsonViewer } from './ui/json-viewer/json-viewer';`;

  protected readonly usageSnippet = `<el-json-viewer [value]="response()" rootLabel="response" />`;

  protected readonly depthCode = `<el-json-viewer [value]="forecast" [expandDepth]="0" />`;

  protected readonly pagesCode = `<el-json-viewer [value]="events" rootLabel="events" />`;

  protected readonly stringsCode = `<el-json-viewer
  [value]="toolOutput"
  rootLabel="result"
  [maxStringLength]="80"
/>`;

  protected readonly copyCode = `<el-json-viewer
  [value]="forecast"
  rootLabel="forecast"
  (copied)="lastCopy.set($event)"
/>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'unknown',
      default: 'null',
      description:
        'The value to show: anything JSON.parse returns, or a plain object. A value that contains itself is shown once and not opened again.',
    },
    {
      name: 'expandDepth',
      type: 'number',
      default: '1',
      description:
        'Objects and arrays nested less deeply than this start open. The root is depth 0, so 1 opens the root only and 0 starts closed. Opening and closing resets when value changes.',
    },
    {
      name: 'pageSize',
      type: 'number',
      default: '100',
      description:
        'Objects and arrays with more children than this show them in pages of this size, such as [0 … 99]. A page renders its rows only when it is open.',
    },
    {
      name: 'maxStringLength',
      type: 'number',
      default: '120',
      description:
        'Strings longer than this are cut, with a button to show the rest. 0 never cuts.',
    },
    {
      name: 'rootLabel',
      type: 'string',
      default: "''",
      description:
        'Name shown before the root value, such as response. Empty shows the value alone.',
    },
    {
      name: 'copyable',
      type: 'boolean',
      default: 'true',
      description:
        'Shows copy value and copy path on each row, and turns on the C and P keys.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'JSON value'",
      description: 'Accessible name of the tree.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'copied',
      type: 'ElJsonCopyEvent',
      default: '',
      description:
        "{ kind: 'value' | 'path', path, text }, after the clipboard accepted the text.",
    },
  ];

  protected readonly keys = [
    ['Arrow down / up', 'Next or previous row'],
    [
      'Arrow right',
      'Opens a closed row; on an open row, moves to its first child',
    ],
    ['Arrow left', 'Closes an open row; otherwise moves to its parent'],
    ['Home / End', 'First or last row'],
    [
      'Enter or Space',
      'Opens or closes the row, or shows the rest of a cut string',
    ],
    ['*', 'Opens every sibling of the row'],
    ['C', 'Copies the value'],
    ['P', 'Copies the path'],
  ];
}
