import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCountUp } from '@ng-elemental/ui/count-up/count-up';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import { ElStat } from '@ng-elemental/ui/stat/stat';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-count-up-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElCountUp,
    ElProgress,
    ElStat,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './count-up-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-count-up-upload {
      display: grid;
      gap: var(--el-space-3);
      width: min(100%, 22rem);
    }

    .docs-count-up-upload__head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--el-space-4);
    }

    .docs-count-up-upload__name {
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }

    .docs-count-up-upload__value {
      font: 600 1.5rem/1.2 var(--el-font-sans);
    }
  `,
})
export class CountUpDocPage {
  protected readonly installTab = signal('cli');
  protected readonly seats = signal(40);
  protected readonly upload = signal(0.12);

  protected nextChunk(): void {
    this.upload.set(
      Math.min(Math.round((this.upload() + 0.29) * 100) / 100, 1),
    );
  }

  protected readonly rollCode = `<span class="upload-value">
  <el-count-up display="roll" [to]="progress()" format="percent" [duration]="500" />
</span>
<el-progress [value]="progress() * 100" size="sm" aria-label="Upload progress" />`;

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add count-up`;

  protected readonly manualFilesCode = `ui/motion/*.ts            (the motion base)
ui/count-up/count-up.ts
ui/count-up/count-up.html
ui/count-up/count-up.scss`;

  protected readonly importSnippet = `import { ElCountUp } from './ui/count-up/count-up';`;

  protected readonly usageSnippet = `<el-count-up [to]="installs()" format="compact" />`;

  protected readonly heroCode = `<p class="headline">
  <el-count-up [to]="12400" locale="en-US" />
  teams ship with it
</p>`;

  protected readonly formatsCode = `<el-count-up [to]="2450000" format="compact" />
<el-count-up [to]="0.274" format="percent" [formatOptions]="{ maximumFractionDigits: 1 }" />
<el-count-up [to]="1240000" format="currency" [formatOptions]="{ currency: 'INR' }" locale="en-IN" />
<el-count-up [to]="48210" format="currency" [formatOptions]="{ maximumFractionDigits: 0 }" />`;

  protected readonly statCode = `<el-stat label="Monthly revenue" delta="+12.4%" deltaLabel="vs November" appearance="outlined">
  <el-count-up
    elStatValue
    [to]="48210"
    format="currency"
    [formatOptions]="{ currency: 'USD', maximumFractionDigits: 0 }"
  />
</el-stat>`;

  protected readonly changeCode = `<el-count-up [to]="seats()" [duration]="600" />

<el-button (click)="seats.set(seats() + 25)">Add 25 seats</el-button>
<el-button (click)="seats.set(seats() - 25)">Remove 25 seats</el-button>`;

  protected readonly downCode = `<el-count-up [from]="10" [to]="0" [duration]="2000" easing="linear" trigger="manual" #countdown />
<el-button (click)="countdown.play()">Start</el-button>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'to',
      type: 'number',
      default: 'required',
      description:
        'Value to end on. Changing it after the count has run counts on from the number on screen.',
    },
    {
      name: 'from',
      type: 'number',
      default: '0',
      description: 'Value shown before the count starts.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '1000',
      description: 'Length of one count, in ms.',
    },
    {
      name: 'easing',
      type: "'standard' | 'decelerate' | 'linear'",
      default: "'decelerate'",
      description:
        'standard and decelerate use the same curves as --el-ease-standard and --el-ease-decelerate. Use linear for countdowns.',
    },
    {
      name: 'format',
      type: "'number' | 'compact' | 'currency' | 'percent'",
      default: "'number'",
      description:
        'Intl.NumberFormat preset. number and percent keep the decimals of from and to on every frame; currency defaults to USD.',
    },
    {
      name: 'formatOptions',
      type: 'Intl.NumberFormatOptions',
      default: 'undefined',
      description:
        "Merged over the preset, e.g. { currency: 'INR' } or { maximumFractionDigits: 1 }.",
    },
    {
      name: 'locale',
      type: 'string',
      default: 'LOCALE_ID',
      description:
        "BCP 47 locale for grouping and symbols, e.g. 'en-IN' or 'de-DE'.",
    },
    {
      name: 'trigger',
      type: "'mount' | 'in-view' | 'manual'",
      default: "'in-view'",
      description:
        'mount counts after the first render, in-view when 40% of the number is on screen, manual only on play().',
    },
    {
      name: 'once',
      type: 'boolean',
      default: 'true',
      description:
        'With in-view, count the first time only. Set to false to count again each time it scrolls back in.',
    },
    {
      name: 'display',
      type: "'text' | 'roll'",
      default: "'text'",
      description:
        'text writes each frame of the count as text. roll turns each digit into a column that rolls to its value, like an odometer; separators and signs stay still.',
    },
    {
      name: '(finished)',
      type: 'void',
      default: '—',
      description:
        'The count reached to. Emitted right away under reduced motion.',
    },
    {
      name: 'play()',
      type: 'method',
      default: '—',
      description: 'Count from from to to.',
    },
    {
      name: 'reset()',
      type: 'method',
      default: '—',
      description: 'Stop and show from again, ready for the trigger or play().',
    },
  ];
}
