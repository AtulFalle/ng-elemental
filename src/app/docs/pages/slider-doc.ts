import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElSlider } from '@ng-elemental/ui/slider/slider';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-slider-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElSlider,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './slider-doc.html',
  styleUrl: './page.scss',
})
export class SliderDocPage {
  protected readonly installTab = signal('cli');

  protected readonly volume = signal(40);
  protected readonly minPrice = signal(25);
  protected readonly maxPrice = signal(75);
  protected readonly rating = signal(3);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add slider`;

  protected readonly manualFilesCode = `ui/slider/slider.ts
ui/slider/slider.html
ui/slider/slider.scss
ui/slider/slider-utils.ts`;

  protected readonly importSnippet = `import { ElSlider } from './ui/slider/slider';`;

  protected readonly usageSnippet = `<el-slider [(value)]="volume" showValue ariaLabel="Volume" />
<el-slider range [(start)]="min" [(end)]="max" [step]="5" showTicks showValue
  ariaLabelStart="Min price" ariaLabelEnd="Max price" />`;

  protected readonly heroCode = `<el-slider [(value)]="volume" showValue ariaLabel="Volume" />`;

  protected readonly rangeCode = `<el-slider
  range
  [(start)]="minPrice"
  [(end)]="maxPrice"
  [step]="5"
  showTicks
  showValue
  ariaLabelStart="Minimum price"
  ariaLabelEnd="Maximum price"
/>`;

  protected readonly statesCode = `<el-slider [value]="45" disabled showValue ariaLabel="Disabled" />
<el-slider [value]="20" error showValue ariaLabel="Amount" />`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'ModelSignal<number>',
      default: '0',
      description: 'Current value in single-thumb mode (`[(value)]`).',
    },
    {
      name: 'start',
      type: 'ModelSignal<number>',
      default: '0',
      description: 'Range lower thumb (`[(start)]`). Used when `range` is set.',
    },
    {
      name: 'end',
      type: 'ModelSignal<number>',
      default: '100',
      description: 'Range upper thumb (`[(end)]`). Used when `range` is set.',
    },
    {
      name: 'min',
      type: 'number',
      default: '0',
      description: 'Lower bound. Invalid min/max pairs fall back to 0…100.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'Upper bound.',
    },
    {
      name: 'step',
      type: 'number',
      default: '1',
      description: 'Snap increment. Non-positive values fall back to 1.',
    },
    {
      name: 'range',
      type: 'boolean',
      default: 'false',
      description: 'Enable dual thumbs bound to `start` / `end`.',
    },
    {
      name: 'showTicks',
      type: 'boolean',
      default: 'false',
      description: 'Show tick marks at each step (density capped when many).',
    },
    {
      name: 'showValue',
      type: 'boolean',
      default: 'false',
      description: 'Show the current value label above each thumb.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Track thickness and thumb diameter.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disable pointer and keyboard interaction.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error styling on the fill and thumb border.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Value'",
      description: 'Accessible name for the single thumb.',
    },
    {
      name: 'ariaLabelStart',
      type: 'string',
      default: "'Minimum value'",
      description: 'Accessible name for the range lower thumb.',
    },
    {
      name: 'ariaLabelEnd',
      type: 'string',
      default: "'Maximum value'",
      description: 'Accessible name for the range upper thumb.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Exposed on thumbs via aria-orientation.',
    },
  ];
}
