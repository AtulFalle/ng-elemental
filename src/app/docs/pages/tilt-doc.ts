import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElImage } from '@ng-elemental/ui/image/image';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTilt } from '@ng-elemental/ui/tilt/tilt';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import {
  DocsMotionPreview,
  DocsMotionPreviewContent,
  type MotionControl,
  type MotionControlValue,
} from '../ui/docs-motion-preview';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Self-contained product picture so the page has no external image requests. */
const SHOE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#e2e8f0"/><ellipse cx="400" cy="470" rx="260" ry="28" fill="#cbd5e1"/><path d="M170 420 C200 300 300 260 380 300 C440 330 520 330 600 360 C660 382 650 440 600 445 L200 450 C175 450 165 435 170 420 Z" fill="#0f172a"/><path d="M200 440 L610 440" stroke="#f8fafc" stroke-width="14"/></svg>`,
)}`;

@Component({
  selector: 'app-tilt-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElCard,
    ElImage,
    ElTilt,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tilt-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-tilt-stage {
      display: flex;
      justify-content: center;
      padding: var(--el-space-6) var(--el-space-4);
    }

    .docs-tilt-product {
      width: min(100%, 18rem);
    }

    .docs-page .docs-tilt-title {
      margin: 0;
      font: 600 1rem/1.4 var(--el-font-sans);
      letter-spacing: normal;
    }

    .docs-tilt-text {
      margin: 0;
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }

    .docs-tilt-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--el-space-4) var(--el-space-4);
      font-weight: 600;
    }

    .docs-tilt-badge {
      width: min(100%, 20rem);
    }
  `,
})
export class TiltDocPage {
  protected readonly installTab = signal('cli');
  protected readonly shoe = SHOE;

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add tilt`;

  protected readonly manualFilesCode = `ui/motion/*.ts            (the motion base)
ui/tilt/tilt.ts
ui/tilt/tilt-glare.ts
ui/tilt/tilt-glare.scss`;

  protected readonly importSnippet = `import { ElTilt } from './ui/tilt/tilt';`;

  protected readonly usageSnippet = `<el-card elTilt>…</el-card>`;

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'max',
      label: 'Max angle',
      type: 'number',
      min: 2,
      max: 20,
      step: 1,
      unit: '°',
    },
    {
      name: 'scale',
      label: 'Scale',
      type: 'select',
      options: ['1', '1.02', '1.04', '1.06'],
    },
    {
      name: 'perspective',
      label: 'Perspective',
      type: 'number',
      min: 400,
      max: 1600,
      step: 100,
      unit: 'px',
    },
    { name: 'glare', label: 'Glare', type: 'boolean' },
  ];

  protected readonly values = signal<
    Readonly<Record<string, MotionControlValue>>
  >({ max: 10, scale: '1.04', perspective: 800, glare: true });

  protected readonly max = computed(() => Number(this.values()['max']));
  protected readonly scale = computed(() => Number(this.values()['scale']));
  protected readonly perspective = computed(() =>
    Number(this.values()['perspective']),
  );
  protected readonly glare = computed(() => this.values()['glare'] === true);

  protected readonly productCode = computed(() => {
    const attrs = [
      'elTilt',
      this.max() !== 8 ? `[tiltMax]="${this.max()}"` : '',
      this.scale() !== 1 ? `[tiltScale]="${this.scale()}"` : '',
      this.perspective() !== 800
        ? `[tiltPerspective]="${this.perspective()}"`
        : '',
      this.glare() ? 'tiltGlare' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<el-card ${attrs}>
  <el-image elCardMedia src="/products/trail-runner.jpg" alt="Black trail running shoe" ratio="4/3" />
  <h3 elCardHeader>Trail runner</h3>
  <p elCardContent>Grippy outsole for wet rock, 280 g in size 42.</p>
  <div elCardFooter>€129 <el-button size="sm">Add to cart</el-button></div>
</el-card>`;
  });

  protected readonly badgeCode = `<el-card elTilt [tiltMax]="6" [tiltReset]="false">
  <h3 elCardHeader>Priya Raman</h3>
  <p elCardContent>Platform team · Talk in Hall B at 14:30</p>
</el-card>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'tiltMax',
      type: 'number',
      default: '8',
      description:
        'Largest rotation on each axis, in degrees, reached when the pointer is at an edge. Capped at 20 so text stays readable.',
    },
    {
      name: 'tiltScale',
      type: 'number',
      default: '1',
      description:
        'Scale while the pointer is over the host. 1.02 to 1.05 lifts a card without covering its neighbours.',
    },
    {
      name: 'tiltGlare',
      type: 'boolean',
      default: 'false',
      description:
        'Add a sheen whose bright side faces the pointer. It is strongest at the edges and gone at the centre.',
    },
    {
      name: 'tiltPerspective',
      type: 'number',
      default: '800',
      description:
        'Distance of the viewer, in px. Smaller values exaggerate the depth; 600 to 1000 looks natural for a card.',
    },
    {
      name: 'tiltReset',
      type: 'boolean',
      default: 'true',
      description:
        'Spring back to flat when the pointer leaves. Turn it off to keep the last angle, for a badge or a hero image.',
    },
  ];
}
