import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { elIconCheck, elIconCopy } from '@ng-elemental/ui/icon/icons';
import { ElLoader, type ElLoaderVariant } from '@ng-elemental/ui/loader/loader';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import { ElProgressCircle } from '@ng-elemental/ui/progress/progress-circle';
import { ElShinyText } from '@ng-elemental/ui/shiny-text/shiny-text';
import { ElSkeleton, ElSkeletonGroup } from '@ng-elemental/ui/skeleton/skeleton';
import { CodeBlock } from '../ui/code-block';
import { DocsPager } from '../ui/docs-pager';

type Kind =
  | 'loader'
  | 'progress'
  | 'progress-circle'
  | 'liquid'
  | 'skeleton'
  | 'button'
  | 'button-morph'
  | 'skeleton-group'
  | 'thinking';

interface Look {
  readonly name: string;
  readonly kind: Kind;
  readonly variant?: ElLoaderVariant;
  readonly note: string;
  readonly markup: string;
  readonly docs: string;
}

const LOADERS: readonly [ElLoaderVariant, string][] = [
  ['ring', 'An arc with a fading tail'],
  ['dots', 'Three dots jump in turn'],
  ['bars', 'A wave through five bars'],
  ['grid', 'A 5 × 5 grid lights from the centre'],
  ['orbit', 'Two bodies circle a still centre'],
  ['infinity', 'A head runs a figure of eight'],
  ['hourglass', 'Sand runs down, the glass turns'],
  ['cradle', 'The outer balls swing in turn'],
  ['cards', 'The front card moves to the back'],
  ['halftone', 'A drifting blob of dots'],
];

/** Every look that is merged, at the same size. */
const LOOKS: readonly Look[] = [
  ...LOADERS.map(([variant, note]): Look => ({
    name: `Loader · ${variant}`,
    kind: 'loader',
    variant,
    note,
    markup:
      variant === 'ring'
        ? `<el-loader label="Loading invoices" />`
        : `<el-loader variant="${variant}" label="Loading invoices" />`,
    docs: '/docs/components/loader',
  })),
  {
    name: 'Progress bar',
    kind: 'progress',
    note: 'A known amount: rows, bytes, steps',
    markup: `<el-progress aria-label="Importing customers" [value]="64" />`,
    docs: '/docs/components/progress',
  },
  {
    name: 'Progress circle',
    kind: 'progress-circle',
    note: 'A known amount in a small space',
    markup: `<el-progress-circle aria-label="Uploading" [value]="64" />`,
    docs: '/docs/components/progress',
  },
  {
    name: 'Progress circle · liquid',
    kind: 'liquid',
    note: 'A fill level, such as storage',
    markup: `<el-progress-circle variant="liquid" aria-label="Backup" [value]="64" />`,
    docs: '/docs/components/progress',
  },
  {
    name: 'Skeleton',
    kind: 'skeleton',
    note: 'The layout is known, the content is not',
    markup: `<el-skeleton variant="circular" />
<el-skeleton [lines]="2" />`,
    docs: '/docs/components/skeleton',
  },
  {
    name: 'Skeleton group',
    kind: 'skeleton-group',
    note: 'One band crosses the whole card',
    markup: `<el-skeleton-group>
  <el-skeleton variant="circular" />
  <el-skeleton [lines]="2" />
</el-skeleton-group>`,
    docs: '/docs/components/skeleton',
  },
  {
    name: 'Thinking text',
    kind: 'thinking',
    note: 'A model is preparing a reply',
    markup: `<el-shiny-text thinking>Checking the order history</el-shiny-text>`,
    docs: '/docs/components/shiny-text',
  },
  {
    name: 'Button · loading',
    kind: 'button',
    note: 'The wait belongs to one action',
    markup: `<el-button [loading]="saving()" loadingLabel="Saving…">Save</el-button>`,
    docs: '/docs/components/button',
  },
  {
    name: 'Button · morph',
    kind: 'button-morph',
    note: 'Closes into a loader, keeps its place and focus',
    markup: `<el-button
  loadingStyle="morph"
  loadingLabel="Paying invoice"
  successLabel="Paid"
  [loading]="paying()"
  [success]="paid()"
>
  Pay invoice
</el-button>`,
    docs: '/docs/components/button',
  },
];

@Component({
  selector: 'app-loading-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElLoader,
    ElProgress,
    ElProgressCircle,
    ElShinyText,
    ElSkeleton,
    ElSkeletonGroup,
    CodeBlock,
    DocsPager,
  ],
  templateUrl: './loading-doc.html',
  styleUrls: ['./page.scss', './loading-doc.scss'],
})
export class LoadingDocPage {
  protected readonly looks = LOOKS;
  protected readonly copyIcon = elIconCopy;
  protected readonly checkIcon = elIconCheck;
  /** The look whose markup was copied last, for the check and the announcement. */
  protected readonly copied = signal('');
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly delayCode = `// Show the loader only when the wait passes 300 ms.
readonly loading = signal(false);
readonly showLoader = signal(false);

load() {
  this.loading.set(true);
  const timer = setTimeout(() => this.showLoader.set(true), 300);
  this.api.invoices().subscribe({
    next: (rows) => this.rows.set(rows),
    complete: () => {
      clearTimeout(timer);
      this.loading.set(false);
      this.showLoader.set(false);
    },
  });
}`;

  protected async copy(look: Look): Promise<void> {
    try {
      await navigator.clipboard.writeText(look.markup);
    } catch {
      return;
    }
    this.copied.set(look.name);
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(''), 2000);
  }
}
