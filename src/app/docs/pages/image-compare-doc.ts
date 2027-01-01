import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElImageCompare } from '@ng-elemental/ui/image-compare/image-compare';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Self-contained sample pictures so the page has no external image requests. */
function scene(sky: string, ground: string, sun: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${sky}"/><circle cx="620" cy="140" r="70" fill="${sun}"/><path d="M0 500 L260 220 L430 400 L560 280 L800 500 Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

@Component({
  selector: 'app-image-compare-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElImageCompare,
    RouterLink,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './image-compare-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ImageCompareDocPage {
  protected readonly installTab = signal('cli');
  protected readonly raw = scene('#94a3b8', '#475569', '#e2e8f0');
  protected readonly graded = scene('#0ea5e9', '#166534', '#fde68a');
  protected readonly night = scene('#1e293b', '#0f172a', '#cbd5e1');
  protected readonly position = signal(35);

  protected readonly heroCode = `<el-image-compare
  before="/photos/harbour-raw.jpg"
  after="/photos/harbour-graded.jpg"
  beforeAlt="Unedited photo of hills under a grey sky"
  afterAlt="The same photo, colour graded, with a blue sky"
  ratio="16 / 10"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add image-compare`;

  protected readonly manualFilesCode = `ui/image-compare/image-compare.ts
ui/image-compare/image-compare.html
ui/image-compare/image-compare.scss`;

  protected readonly importSnippet = `import { ElImageCompare } from './ui/image-compare/image-compare';`;

  protected readonly usageSnippet = `<el-image-compare
  [before]="photo.original"
  [after]="photo.edited"
  beforeAlt="Original photo"
  afterAlt="Edited photo"
/>`;

  protected readonly verticalCode = `<el-image-compare
  orientation="vertical"
  before="/photos/day.jpg"
  after="/photos/night.jpg"
  beforeAlt="Hills by day"
  afterAlt="Hills at night"
  beforeLabel="Day"
  afterLabel="Night"
  ratio="4 / 3"
/>`;

  protected readonly modelCode = `<el-image-compare
  [(position)]="position"
  [step]="5"
  before="/photos/harbour-raw.jpg"
  after="/photos/harbour-graded.jpg"
  beforeAlt="Unedited photo"
  afterAlt="Colour graded photo"
  beforeLabel=""
  afterLabel=""
/>
<p>Divider at {{ position() }}%</p>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'before',
      type: 'string',
      default: 'required',
      description: 'Source of the before image.',
    },
    {
      name: 'after',
      type: 'string',
      default: 'required',
      description:
        'Source of the after image. Without ratio, its size sets the size of the frame.',
    },
    {
      name: 'beforeAlt',
      type: 'string',
      default: 'required',
      description: 'Alternative text of the before image.',
    },
    {
      name: 'afterAlt',
      type: 'string',
      default: 'required',
      description: 'Alternative text of the after image.',
    },
    {
      name: 'beforeLabel',
      type: 'string',
      default: "'Before'",
      description:
        'Visible label in the before corner, also used in the slider value text. Empty hides it.',
    },
    {
      name: 'afterLabel',
      type: 'string',
      default: "'After'",
      description: 'Visible label in the after corner. Empty hides it.',
    },
    {
      name: 'position',
      type: 'number (model)',
      default: '50',
      description:
        'Where the divider sits, in percent from the before side. Two-way: [(position)].',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description:
        'Horizontal puts before on the inline-start side (left, or right on right to left pages); vertical puts it on top.',
    },
    {
      name: 'step',
      type: 'number',
      default: '1',
      description:
        'How far one arrow key press moves the divider, in percent. Page Up and Page Down move 10.',
    },
    {
      name: 'ratio',
      type: 'string',
      default: "''",
      description:
        "CSS aspect ratio of the frame, such as '16 / 9'. Both images cover it.",
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Divider between the before and after images'",
      description: 'Accessible name of the divider.',
    },
  ];

  protected readonly keys = [
    ['Arrow right / left', 'Moves the divider by step (horizontal)'],
    [
      'Arrow down / up',
      'Moves the divider by step (vertical, and also horizontal)',
    ],
    ['Page Down / Page Up', 'Moves the divider by 10'],
    ['Home / End', 'Shows only the after or only the before image'],
  ];
}
