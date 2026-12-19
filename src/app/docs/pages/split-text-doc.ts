import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElSplitText,
  type ElSplitTextBy,
  type ElSplitTextDuration,
  type ElSplitTextPreset,
} from '@ng-elemental/ui/split-text/split-text';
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
  selector: 'app-split-text-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElSplitText,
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
  templateUrl: './split-text-doc.html',
  styleUrl: './page.scss',
  styles: `
    /* .docs-page p sets a body line height; these demos are headings. */
    .docs-page .docs-split-demo__heading {
      max-width: 36rem;
      margin: 0;
      font-size: clamp(1.75rem, 4vw, 2.5rem);
      font-weight: 650;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    .docs-page .docs-split-demo__lead {
      max-width: 26rem;
      margin: 0;
      font-size: 1.25rem;
      line-height: 1.4;
    }

    .docs-split-demo__row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--el-space-2);
      margin-top: var(--el-space-4);
    }

    .docs-split-demo__status {
      font-size: 0.8125rem;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class SplitTextDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    { name: 'text', label: 'Text', type: 'text' },
    {
      name: 'by',
      label: 'Split by',
      type: 'select',
      options: ['chars', 'words', 'lines'],
    },
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      options: ['fade-up', 'blur-up', 'slide-left', 'scale'],
    },
    {
      name: 'stagger',
      label: 'Stagger',
      type: 'number',
      min: 0,
      max: 120,
      step: 5,
      unit: 'ms',
    },
    {
      name: 'duration',
      label: 'Duration',
      type: 'select',
      options: ['fast', 'normal', 'slow', 'slower'],
    },
  ];

  protected readonly values = signal<Values>({
    text: 'Close the books in days, not weeks',
    by: 'words',
    preset: 'blur-up',
    stagger: 40,
    duration: 'slow',
  });

  protected readonly text = computed(() => String(this.values()['text']));
  protected readonly by = computed(() => this.values()['by'] as ElSplitTextBy);
  protected readonly preset = computed(
    () => this.values()['preset'] as ElSplitTextPreset,
  );
  protected readonly stagger = computed(() => Number(this.values()['stagger']));
  protected readonly duration = computed(
    () => this.values()['duration'] as ElSplitTextDuration,
  );

  protected readonly heroCode = computed(
    () => `<h1>
  <el-split-text
    text="${this.text().replace(/"/g, '&quot;')}"
    by="${this.by()}"
    preset="${this.preset()}"
    [stagger]="${this.stagger()}"
    duration="${this.duration()}"
    trigger="in-view"
  />
</h1>`,
  );

  protected readonly lineControls: readonly MotionControl[] = [
    {
      name: 'stagger',
      label: 'Stagger',
      type: 'number',
      min: 40,
      max: 240,
      step: 20,
      unit: 'ms',
    },
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      options: ['fade-up', 'blur-up', 'slide-left', 'scale'],
    },
  ];

  protected readonly lineValues = signal<Values>({
    stagger: 120,
    preset: 'fade-up',
  });

  protected readonly linePreset = computed(
    () => this.lineValues()['preset'] as ElSplitTextPreset,
  );
  protected readonly lineStagger = computed(() =>
    Number(this.lineValues()['stagger']),
  );

  protected readonly lineCode = computed(
    () => `<p class="lead">
  <el-split-text
    text="Match bank lines to invoices as they arrive. Anything that doesn't match waits in one list for a person to check."
    by="lines"
    preset="${this.linePreset()}"
    [stagger]="${this.lineStagger()}"
  />
</p>`,
  );

  protected readonly lastPlay = signal('');

  protected readonly manualCode = `<h2>
  <el-split-text #title text="Payment received" preset="scale" trigger="manual"
    (finished)="showReceipt()" />
</h2>
<el-button (click)="title.play()">Play</el-button>
<el-button variant="outline" (click)="title.reset()">Reset</el-button>`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion split-text`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/split-text/split-text.ts
ui/split-text/split-text.html
ui/split-text/split-text.scss`;

  protected readonly importSnippet = `import { ElSplitText } from './ui/split-text/split-text';`;

  protected readonly usageSnippet = `<h1><el-split-text text="Ship forms faster" /></h1>`;

  protected readonly tokensCode = `/* Per instance, on the element or an ancestor */
.hero-title {
  --el-split-text-distance: 0.6em;   /* how far fade-up and slide-left travel */
  --el-split-text-blur: 0.4em;       /* start blur for blur-up */
  --el-split-text-ease: var(--el-ease-emphasized);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'text',
      type: 'string',
      default: '—',
      description:
        'Required. Plain text; a line break (\\n) stays a line break.',
    },
    {
      name: 'by',
      type: "'chars' | 'words' | 'lines'",
      default: "'words'",
      description:
        'What animates. chars splits into graphemes, so emoji and accented letters stay whole. lines groups words by the line they wrap onto, measured after layout and again on resize.',
    },
    {
      name: 'preset',
      type: "'fade-up' | 'blur-up' | 'slide-left' | 'scale'",
      default: "'fade-up'",
      description:
        'Start state of each piece. slide-left comes from the right, or from the left in right-to-left text. scale uses the spring easing.',
    },
    {
      name: 'stagger',
      type: 'number',
      default: '30',
      description: 'Milliseconds between two pieces starting.',
    },
    {
      name: 'duration',
      type: "'instant' | 'fast' | 'normal' | 'slow' | 'slower' | number",
      default: "'slow'",
      description: 'A --el-duration-* token or milliseconds, for each piece.',
    },
    {
      name: 'delay',
      type: 'number',
      default: '0',
      description: 'Milliseconds before the first piece starts.',
    },
    {
      name: 'trigger',
      type: "'mount' | 'in-view' | 'manual'",
      default: "'in-view'",
      description:
        'in-view waits until a fifth of the text is visible. manual keeps the text hidden until play() is called.',
    },
    {
      name: 'once',
      type: 'boolean',
      default: 'true',
      description:
        'With in-view: play the first time only. Set it to false to hide the text again when it leaves the viewport and replay it on return.',
    },
    {
      name: 'locale',
      type: 'string',
      default: 'runtime locale',
      description: 'Locale for word and grapheme boundaries (Intl.Segmenter).',
    },
    {
      name: '(finished)',
      type: 'void',
      default: '—',
      description:
        'The last piece finished. Under reduced motion it fires as soon as play() is called.',
    },
    {
      name: 'play()',
      type: 'method',
      default: '—',
      description: 'Plays the entrance from the start, even if it already ran.',
    },
    {
      name: 'reset()',
      type: 'method',
      default: '—',
      description: 'Hides the pieces again, ready for play().',
    },
  ];
}
