import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElBackground,
  type ElBackgroundColor,
  type ElBackgroundFade,
  type ElBackgroundPreset,
} from '@ng-elemental/ui/background/background';
import { ElButton } from '@ng-elemental/ui/button/button';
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

@Component({
  selector: 'app-background-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBackground,
    ElButton,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsMotionPreview,
    DocsMotionPreviewContent,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './background-doc.html',
  styleUrl: './page.scss',
  styles: `
    /* The one-word title cannot wrap; at 320px it needs the room. */
    @media (max-width: 22rem) {
      .docs-page .docs-page__header-row {
        gap: var(--el-space-2);
      }
    }

    .docs-backdrop {
      position: relative;
      isolation: isolate;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: var(--el-space-2);
      min-height: 18rem;
      margin: 0;
      padding: var(--el-space-6);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface);
      text-align: center;
    }

    .docs-page .docs-backdrop {
      margin-top: 0;
    }

    .docs-page .docs-backdrop p {
      margin: 0;
    }

    .docs-page .docs-backdrop .docs-backdrop__title {
      font-size: 1.25rem;
      font-weight: 600;
    }

    .docs-backdrop-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: var(--el-space-4);
    }

    .docs-backdrop-grid .docs-backdrop {
      min-height: 11rem;
    }
  `,
})
export class BackgroundDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      options: ['dots', 'grid', 'aurora', 'particles'],
    },
    {
      name: 'color',
      label: 'Colour',
      type: 'select',
      options: ['primary', 'info', 'success', 'warning', 'error'],
    },
    {
      name: 'fade',
      label: 'Fade',
      type: 'select',
      options: ['none', 'radial', 'bottom'],
    },
    {
      name: 'density',
      label: 'Density',
      type: 'number',
      min: 0.5,
      max: 3,
      step: 0.25,
    },
    {
      name: 'speed',
      label: 'Speed',
      type: 'number',
      min: 0,
      max: 4,
      step: 0.5,
    },
    { name: 'interactive', label: 'Interactive', type: 'boolean' },
  ];

  protected readonly values = signal<Values>({
    preset: 'dots',
    color: 'info',
    fade: 'none',
    density: 1,
    speed: 1,
    interactive: true,
  });

  protected readonly preset = computed(
    () => this.values()['preset'] as ElBackgroundPreset,
  );
  protected readonly color = computed(
    () => this.values()['color'] as ElBackgroundColor,
  );
  protected readonly fade = computed(
    () => this.values()['fade'] as ElBackgroundFade,
  );
  protected readonly density = computed(() => Number(this.values()['density']));
  protected readonly speed = computed(() => Number(this.values()['speed']));
  protected readonly interactive = computed(
    () => this.values()['interactive'] === true,
  );

  protected readonly presets: readonly ElBackgroundPreset[] = [
    'dots',
    'grid',
    'aurora',
    'particles',
  ];
  protected readonly stopped = signal(false);

  protected readonly heroCode = computed(
    () => `<section class="empty">
  <el-background
    preset="${this.preset()}"
    color="${this.color()}"
    fade="${this.fade()}"
    [density]="${this.density()}"
    [speed]="${this.speed()}"
    [interactive]="${this.interactive()}"
  />
  <h2>No invoices yet</h2>
  <p>Create one, or import them from a CSV file.</p>
</section>`,
  );

  protected readonly usageSnippet = `<section class="hero">
  <el-background preset="dots" color="info" />
  <h1>Q4 close</h1>
</section>

.hero {
  position: relative;
  isolation: isolate;
}`;

  protected readonly presetsCode = `<el-background preset="dots" color="info" />
<el-background preset="grid" color="info" />
<el-background preset="aurora" color="info" />
<el-background preset="particles" color="info" />`;

  protected readonly fadeCode = `<section class="empty">
  <el-background preset="grid" color="info" fade="bottom" />
  <p>Text sits where the lines have faded out.</p>
</section>`;

  protected readonly pauseCode = `<section class="empty">
  <el-background preset="particles" color="info" [paused]="stopped()" />
  <el-button variant="outline" (click)="stopped.set(!stopped())">
    {{ stopped() ? 'Resume' : 'Stop' }} background
  </el-button>
</section>`;

  protected readonly tokensCode = `el-background {
  --el-background-light: 14rem;   /* reach of the pointer highlight, 10rem by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion background`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/background/background.ts
ui/background/background.html
ui/background/background.scss
ui/background/background-particles.ts`;

  protected readonly importSnippet = `import { ElBackground } from './ui/background/background';`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'preset',
      type: "'dots' | 'grid' | 'aurora' | 'particles'",
      default: "'dots'",
      description: 'The pattern.',
    },
    {
      name: 'color',
      type: "'primary' | 'info' | 'success' | 'warning' | 'error'",
      default: "'primary'",
      description: 'Colour role of the pattern. Follows light and dark mode.',
    },
    {
      name: 'density',
      type: 'number',
      default: '1',
      description:
        '2 is twice as many dots, lines or particles in the same space. Particles stop at 160. No effect on aurora.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '1',
      description: '2 is twice as fast. 0 keeps the pattern still.',
    },
    {
      name: 'interactive',
      type: 'boolean',
      default: 'false',
      description:
        'Dots and grid light up around the pointer. Particles move away from it. No effect on aurora or touch.',
    },
    {
      name: 'fade',
      type: "'none' | 'radial' | 'bottom'",
      default: "'none'",
      description:
        'Fade the pattern out toward the edges, or toward the bottom.',
    },
    {
      name: 'links',
      type: 'boolean',
      default: 'true',
      description: 'Join nearby particles with lines.',
    },
    {
      name: 'paused',
      type: 'boolean',
      default: 'false',
      description: 'Stop where it is, for example from a button.',
    },
  ];
}
