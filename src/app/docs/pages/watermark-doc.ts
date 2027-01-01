import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElWatermark } from '@ng-elemental/ui/watermark/watermark';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: a made-up "draft" stamp, inline so the page loads no image file. */
const STAMP = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"><rect x="2" y="2" width="116" height="36" rx="6" fill="none" stroke="#dc2626" stroke-width="3"/><text x="60" y="26" font-family="sans-serif" font-size="16" font-weight="700" text-anchor="middle" fill="#dc2626">DRAFT</text></svg>',
)}`;

@Component({
  selector: 'app-watermark-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    ElWatermark,
    ElButton,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './watermark-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class WatermarkDocPage {
  protected readonly installTab = signal('cli');
  protected readonly stamp = STAMP;
  protected readonly approvals = signal(0);
  /** Sample data: a fictional viewer. */
  protected readonly viewer = ['Ana Costa', 'ana.costa@example.com'];

  protected readonly heroCode = `<el-watermark text="Confidential">
  <app-pricing-review />
</el-watermark>`;

  protected readonly addCode = `npx @ng-elemental/cli add watermark`;

  protected readonly manualFilesCode = `ui/watermark/watermark.ts
ui/watermark/watermark.scss`;

  protected readonly importSnippet = `import { ElWatermark } from './ui/watermark/watermark';`;

  protected readonly usageSnippet = `<el-watermark text="Draft">…</el-watermark>`;

  protected readonly linesCode = `<el-watermark
  [text]="[user.name, user.email]"
  [fontSize]="13"
  [angle]="-30"
>
  …
</el-watermark>`;

  protected readonly imageCode = `<el-watermark
  image="/stamps/draft.svg"
  [imageWidth]="96"
  [gap]="[64, 56]"
  [opacity]="0.2"
>
  …
</el-watermark>`;

  protected readonly colorCode = `<el-watermark text="Do not share" color="error" [opacity]="0.16">
  …
</el-watermark>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'text',
      type: 'string | readonly string[]',
      default: "''",
      description:
        'Text to repeat. An array, or a string with line breaks, gives one line each.',
    },
    {
      name: 'image',
      type: 'string',
      default: "''",
      description:
        'URL of an image to repeat instead of text, in its own colours. Rotation needs a same-origin image or one served with CORS headers; other images repeat unrotated.',
    },
    {
      name: 'imageWidth',
      type: 'number',
      default: '120',
      description: 'Width of the image in CSS pixels.',
    },
    {
      name: 'imageHeight',
      type: 'number | undefined',
      default: 'undefined',
      description:
        "Height of the image in CSS pixels. Unset, it keeps the image's aspect ratio.",
    },
    {
      name: 'angle',
      type: 'number',
      default: '-22',
      description:
        'Rotation in degrees. Negative values make the text rise to the right.',
    },
    {
      name: 'gap',
      type: 'number | readonly number[]',
      default: '[96, 72]',
      description:
        'Space between marks in CSS pixels: one number, or [across, down]. Every second row is shifted by half a tile.',
    },
    {
      name: 'opacity',
      type: 'number',
      default: '0.12',
      description: 'Opacity of the layer, from 0 to 1.',
    },
    {
      name: 'fontSize',
      type: 'number',
      default: '14',
      description: 'Font size of the text in CSS pixels.',
    },
    {
      name: 'fontWeight',
      type: 'number',
      default: '500',
      description: 'Font weight of the text.',
    },
    {
      name: 'color',
      type: "'neutral' | 'primary' | 'info' | 'error'",
      default: "'neutral'",
      description:
        'Colour role of the text. neutral is --el-color-on-surface. Images keep their own colours.',
    },
    {
      name: 'zIndex',
      type: 'number',
      default: '10',
      description: 'Stacking order of the layer over the content.',
    },
  ];
}
