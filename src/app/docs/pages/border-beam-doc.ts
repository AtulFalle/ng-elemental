import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElBorderBeam,
  type ElBorderBeamColor,
  type ElBorderBeamVariant,
} from '@ng-elemental/ui/border-beam/border-beam';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

type Values = Readonly<Record<string, MotionControlValue>>;

const COLOR_SETS: Record<string, readonly ElBorderBeamColor[]> = {
  info: ['info'],
  success: ['success'],
  warning: ['warning'],
  'info, success, warning': ['info', 'success', 'warning'],
};

function colorList(colors: readonly string[]): string {
  return `[${colors.map((c) => `'${c}'`).join(', ')}]`;
}

@Component({
  selector: 'app-border-beam-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBorderBeam,
    ElButton,
    ElCard,
    ElInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './border-beam-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-beam-plans {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
      gap: var(--el-space-4);
      width: 100%;
    }

    .docs-page .docs-beam-plans h2 {
      margin: 0;
      font-size: 1rem;
      letter-spacing: normal;
    }

    .docs-page .docs-beam-plans p {
      margin: 0;
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }

    .docs-page .docs-beam-plans .docs-beam-price {
      font-size: 1.5rem;
      font-weight: 650;
      color: var(--el-color-on-surface);
    }

    .docs-beam-stack {
      display: grid;
      gap: var(--el-space-3);
      width: 100%;
      max-width: 26rem;
    }

    .docs-beam-prompt {
      border-radius: var(--el-radius-xs);
    }
  `,
})
export class BorderBeamDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'variant',
      label: 'Variant',
      type: 'select',
      options: ['beam', 'conic', 'pulse'],
    },
    {
      name: 'colors',
      label: 'Colours',
      type: 'select',
      options: Object.keys(COLOR_SETS),
    },
    {
      name: 'duration',
      label: 'Duration',
      type: 'number',
      min: 1,
      max: 12,
      step: 0.5,
      unit: 's',
    },
    {
      name: 'width',
      label: 'Width',
      type: 'number',
      min: 1,
      max: 4,
      step: 0.5,
      unit: 'px',
    },
  ];

  protected readonly values = signal<Values>({
    variant: 'beam',
    colors: 'info',
    duration: 6,
    width: 1.5,
  });

  protected readonly variant = computed(
    () => this.values()['variant'] as ElBorderBeamVariant,
  );
  protected readonly colors = computed(
    () => COLOR_SETS[String(this.values()['colors'])] ?? ['info'],
  );
  protected readonly duration = computed(() =>
    Number(this.values()['duration']),
  );
  protected readonly width = computed(() => Number(this.values()['width']));

  protected readonly heroCode = computed(
    () => `<el-card
  elBorderBeam
  beamVariant="${this.variant()}"
  [beamColors]="${colorList(this.colors())}"
  [beamDuration]="${this.duration()}"
  [beamWidth]="${this.width()}"
>
  <h3 elCardHeader>Team</h3>
  <p elCardContent>$12 per seat each month</p>
</el-card>`,
  );

  protected readonly uploading = signal(true);

  protected readonly uploadCode = `<el-card
  elBorderBeam
  beamVariant="conic"
  [beamColors]="['info', 'success']"
  [beamDuration]="3"
  [beamActive]="uploading()"
>
  <p elCardContent>Q4-invoices.zip · 42 of 118 MB</p>
</el-card>`;

  protected readonly promptCode = `<div
  class="prompt"
  elBorderBeam
  beamVariant="pulse"
  [beamColors]="['info']"
  [beamDuration]="3"
>
  <el-input
    ariaLabel="Ask about this invoice"
    placeholder="Ask about this invoice"
  />
</div>

/* The wrapper takes the input's corner radius */
.prompt { border-radius: var(--el-radius-xs); }`;

  protected readonly buttonCode = `<el-button elBorderBeam [beamColors]="['warning']" variant="outline">
  Renew licence
</el-button>`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion border-beam`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/border-beam/border-beam.ts
ui/border-beam/border-beam.scss`;

  protected readonly importSnippet = `import { ElBorderBeam } from './ui/border-beam/border-beam';`;

  protected readonly usageSnippet = `<el-card elBorderBeam [beamColors]="['info']">…</el-card>`;

  protected readonly tokensCode = `/* The directive sets these on the ring element (.el-border-beam). */
--el-beam-width: 1.5px;          /* beamWidth */
--el-beam-duration: 6s;          /* beamDuration */
--el-beam-color: var(--el-color-info);   /* first of beamColors */
--el-beam-tail: var(--el-color-info);    /* second of beamColors, for beam */
--el-beam-stops: …;              /* every colour, for conic */

/* Registered with @property so it can be animated */
--el-beam-angle: 0deg;`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'beamVariant',
      type: "'beam' | 'conic' | 'pulse'",
      default: "'beam'",
      description:
        'beam is a short light with a fading tail. conic turns a full gradient ring. pulse fades the ring in and out without turning.',
    },
    {
      name: 'beamDuration',
      type: 'number',
      default: '6',
      description:
        'Seconds for one lap, or for one fade in and out with pulse.',
    },
    {
      name: 'beamColors',
      type: 'ElBorderBeamColor[]',
      default: "['primary']",
      description:
        'Colour roles: primary, secondary, tertiary, info, success, warning, error. beam uses the first for the light and the second for its tail; conic cycles through all of them; pulse uses the first.',
    },
    {
      name: 'beamWidth',
      type: 'number',
      default: '1.5',
      description: 'Width of the ring, in px.',
    },
    {
      name: 'beamActive',
      type: 'boolean',
      default: 'true',
      description:
        'false removes the ring from the DOM. Bind it to the state the beam stands for, such as an upload in progress.',
    },
  ];
}
