import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  ElReveal,
  ElRevealGroup,
  type ElRevealMode,
  type ElRevealPreset,
  type ElRevealStaggerFrom,
} from '@ng-elemental/ui/reveal/reveal';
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

@Component({
  selector: 'app-reveal-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElReveal,
    ElRevealGroup,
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
  templateUrl: './reveal-doc.html',
  styleUrl: './page.scss',
})
export class RevealDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      options: [
        'fade',
        'fade-up',
        'fade-down',
        'slide-left',
        'slide-right',
        'scale',
        'blur',
      ],
    },
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      options: ['trigger', 'scrub'],
    },
    {
      name: 'distance',
      label: 'Distance',
      type: 'number',
      min: 0,
      max: 64,
      step: 4,
      unit: 'px',
    },
    {
      name: 'duration',
      label: 'Duration',
      type: 'number',
      min: 100,
      max: 1200,
      step: 50,
      unit: 'ms',
    },
    {
      name: 'stagger',
      label: 'Stagger',
      type: 'number',
      min: 0,
      max: 300,
      step: 10,
      unit: 'ms',
    },
    {
      name: 'from',
      label: 'Stagger from',
      type: 'select',
      options: ['start', 'center', 'end'],
    },
  ];

  protected readonly values = signal<
    Readonly<Record<string, MotionControlValue>>
  >({
    preset: 'fade-up',
    mode: 'trigger',
    distance: 24,
    duration: 600,
    stagger: 80,
    from: 'start',
  });

  protected readonly preset = computed(
    () => this.values()['preset'] as ElRevealPreset,
  );
  protected readonly mode = computed(
    () => this.values()['mode'] as ElRevealMode,
  );
  protected readonly distance = computed(() =>
    Number(this.values()['distance']),
  );
  protected readonly duration = computed(() =>
    Number(this.values()['duration']),
  );
  protected readonly stagger = computed(() => Number(this.values()['stagger']));
  protected readonly from = computed(
    () => this.values()['from'] as ElRevealStaggerFrom,
  );

  protected readonly plans = [
    { name: 'Starter', price: '€0', detail: '3 projects, community support' },
    { name: 'Team', price: '€12', detail: 'Per seat, unlimited projects' },
    { name: 'Scale', price: '€40', detail: 'Per seat, SSO and audit log' },
  ];

  protected readonly previewCode = computed(
    () => `<section elRevealGroup [stagger]="${this.stagger()}" staggerFrom="${this.from()}">
  @for (plan of plans; track plan.name) {
    <el-card
      elReveal="${this.preset()}"
      [revealDistance]="${this.distance()}"
      [revealDuration]="${this.duration()}"${this.mode() === 'scrub' ? '\n      revealMode="scrub"' : ''}
    >
      …
    </el-card>
  }
</section>`,
  );

  protected readonly addCode = `npx @ng-elemental/cli add theme motion
npx @ng-elemental/cli add reveal`;

  protected readonly manualFilesCode = `ui/motion/*.ts       (the motion base)
ui/reveal/reveal.ts`;

  protected readonly importSnippet = `import { ElReveal, ElRevealGroup } from './ui/reveal/reveal';`;

  protected readonly usageSnippet = `<h2 elReveal>Pricing</h2>
<img elReveal="blur" src="dashboard.png" alt="Dashboard with weekly revenue" />`;

  protected readonly focusCode = `<div elReveal="slide-left">
  <p>Invite your team</p>
  <el-button>Send invites</el-button>
</div>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'elReveal',
      type: "'fade' | 'fade-up' | 'fade-down' | 'slide-left' | 'slide-right' | 'scale' | 'blur'",
      default: "'fade-up'",
      description: 'Preset. An empty attribute uses fade-up.',
    },
    {
      name: 'revealDistance',
      type: 'number',
      default: '16',
      description:
        'Travel for the fade-up, fade-down and slide presets, in px.',
    },
    {
      name: 'revealDuration',
      type: 'number | null',
      default: 'null',
      description:
        'Transition time in ms. null uses --el-duration-slower (700 ms).',
    },
    {
      name: 'revealDelay',
      type: 'number',
      default: '0',
      description:
        'Added before the transition, in ms; on top of the group stagger.',
    },
    {
      name: 'revealOnce',
      type: 'boolean',
      default: 'true',
      description:
        'With false the element hides again when it leaves the screen.',
    },
    {
      name: 'revealMode',
      type: "'trigger' | 'scrub'",
      default: "'trigger'",
      description:
        'trigger transitions once 15% is on screen. scrub follows the scroll position from entry 0% to cover 40% where view timelines exist, and falls back to trigger elsewhere.',
    },
    {
      name: 'elRevealGroup: stagger',
      type: 'number',
      default: '60',
      description:
        'Children reveal together when 20% of the group is on screen, this many ms apart.',
    },
    {
      name: 'elRevealGroup: staggerFrom',
      type: "'start' | 'end' | 'center'",
      default: "'start'",
      description: 'Which child goes first, in document order.',
    },
  ];
}
