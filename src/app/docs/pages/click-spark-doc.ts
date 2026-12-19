import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElClickSpark,
  type ElClickSparkColor,
} from '@ng-elemental/ui/click-spark/click-spark';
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
  selector: 'app-click-spark-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElClickSpark,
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
  templateUrl: './click-spark-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-spark-demo__row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--el-space-4);
    }

    .docs-spark-demo__command {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-3);
      width: min(100%, 26rem);
      padding: var(--el-space-2) var(--el-space-2) var(--el-space-2)
        var(--el-space-4);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface-container-low);
      font: 0.8125rem/1.4 var(--el-font-mono);
      color: var(--el-color-on-surface);
    }

    .docs-spark-demo__command code {
      overflow-wrap: anywhere;
    }

    .docs-spark-demo__status {
      font-size: 0.8125rem;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class ClickSparkDocPage {
  protected readonly installTab = signal('cli');

  protected readonly controls: readonly MotionControl[] = [
    {
      name: 'count',
      label: 'Count',
      type: 'number',
      min: 3,
      max: 16,
      step: 1,
    },
    {
      name: 'size',
      label: 'Size',
      type: 'number',
      min: 4,
      max: 24,
      step: 1,
      unit: 'px',
    },
    {
      name: 'radius',
      label: 'Radius',
      type: 'number',
      min: 8,
      max: 48,
      step: 2,
      unit: 'px',
    },
    {
      name: 'duration',
      label: 'Duration',
      type: 'number',
      min: 200,
      max: 1000,
      step: 50,
      unit: 'ms',
    },
    {
      name: 'color',
      label: 'Colour',
      type: 'select',
      options: ['current', 'primary', 'success', 'error', 'info', 'warning'],
    },
  ];

  protected readonly values = signal<Values>({
    count: 8,
    size: 10,
    radius: 18,
    duration: 400,
    color: 'current',
  });

  protected readonly count = computed(() => Number(this.values()['count']));
  protected readonly size = computed(() => Number(this.values()['size']));
  protected readonly radius = computed(() => Number(this.values()['radius']));
  protected readonly duration = computed(() =>
    Number(this.values()['duration']),
  );
  protected readonly color = computed(
    () => this.values()['color'] as ElClickSparkColor,
  );

  protected readonly heroCode = computed(() => {
    const attrs = [
      this.count() !== 8 ? `[sparkCount]="${this.count()}"` : '',
      this.size() !== 10 ? `[sparkSize]="${this.size()}"` : '',
      this.radius() !== 18 ? `[sparkRadius]="${this.radius()}"` : '',
      this.duration() !== 400 ? `[sparkDuration]="${this.duration()}"` : '',
      this.color() !== 'current' ? `sparkColor="${this.color()}"` : '',
    ].filter(Boolean);
    return attrs.length
      ? `<el-button\n  elClickSpark\n  ${attrs.join('\n  ')}\n>\n  Save draft\n</el-button>`
      : `<el-button elClickSpark>Save draft</el-button>`;
  });

  protected readonly copied = signal(false);
  protected readonly favourite = signal(false);

  protected readonly copyCode = `<div class="command">
  <code>npx @ng-elemental/cli add click-spark</code>
  <el-button
    elClickSpark
    sparkColor="primary"
    [sparkCount]="6"
    [sparkRadius]="14"
    size="sm"
    variant="ghost"
    (click)="copy()"
  >
    {{ copied() ? 'Copied' : 'Copy' }}
  </el-button>
</div>`;

  protected readonly favouriteCode = `<el-button
  elClickSpark
  sparkColor="error"
  [sparkCount]="12"
  [sparkRadius]="24"
  variant="icon"
  iconStart="heart"
  [iconVariant]="favourite() ? 'solid' : 'regular'"
  [ariaLabel]="favourite() ? 'Remove from favourites' : 'Add to favourites'"
  (click)="favourite.set(!favourite())"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add motion click-spark`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, if you don't have it yet)
ui/click-spark/click-spark.ts`;

  protected readonly importSnippet = `import { ElClickSpark } from './ui/click-spark/click-spark';`;

  protected readonly usageSnippet = `<el-button elClickSpark>Save draft</el-button>`;

  protected readonly tokensCode = `/* sparkColor="current" follows the host's text colour */
.copy-button {
  color: var(--el-color-success);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'sparkCount',
      type: 'number',
      default: '8',
      description: 'Lines in each burst, spread evenly around the click.',
    },
    {
      name: 'sparkSize',
      type: 'number',
      default: '10',
      description:
        'Length of each line when the burst starts, in px. Lines shrink to nothing as they travel.',
    },
    {
      name: 'sparkRadius',
      type: 'number',
      default: '18',
      description: 'How far the lines travel from the click, in px.',
    },
    {
      name: 'sparkDuration',
      type: 'number',
      default: '400',
      description: 'Length of one burst, in ms.',
    },
    {
      name: 'sparkColor',
      type: "'current' | 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'error' | 'info'",
      default: "'current'",
      description:
        'current uses the host’s text colour; the others read the matching --el-color-* role, so the sparks follow light and dark mode.',
    },
  ];

  protected copy(): void {
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}
