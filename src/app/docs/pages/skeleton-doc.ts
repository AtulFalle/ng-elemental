import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElSkeleton,
  ElSkeletonDirective,
  ElSkeletonGroup,
} from '@ng-elemental/ui/skeleton/skeleton';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-skeleton-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElButton,
    ElSkeleton,
    ElSkeletonDirective,
    ElSkeletonGroup,
    ElInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './skeleton-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class SkeletonDocPage {
  protected readonly installTab = signal('cli');
  protected readonly customerLoading = signal(true);
  protected readonly formLoading = signal(true);

  protected readonly addCode = `npx @ng-elemental/cli add skeleton`;

  protected readonly manualFilesCode = `ui/skeleton/skeleton.ts
ui/skeleton/skeleton.html
ui/skeleton/skeleton.scss
ui/skeleton/skeleton-cover.ts
ui/skeleton/skeleton-cover.scss
ui/skeleton/skeleton-target.ts
ui/skeleton/skeleton-group.ts
ui/skeleton/skeleton-group.scss`;

  protected readonly importSnippet = `import { ElSkeleton, ElSkeletonDirective, ElSkeletonGroup } from './ui/skeleton/skeleton';`;

  protected readonly usageSnippet = `<section [attr.aria-busy]="loading()">
  @if (loading()) {
    <el-skeleton [lines]="3" />
  } @else {
    <p>{{ summary() }}</p>
  }
</section>`;

  protected readonly heroCode = `<div class="invoice-row" aria-busy="true">
  <el-skeleton variant="circular" />
  <el-skeleton class="invoice-row__text" [lines]="2" />
  <el-skeleton variant="rectangular" width="4.5rem" height="1.5rem" />
</div>`;

  protected readonly paragraphCode = `<el-skeleton [lines]="4" width="28rem" />`;

  protected readonly swapCode = `<article [attr.aria-busy]="loading()">
  @if (loading()) {
    <el-skeleton variant="circular" width="3rem" height="3rem" />
    <el-skeleton [lines]="2" width="12rem" />
    <el-skeleton variant="rectangular" height="2.5rem" />
  } @else {
    <el-avatar initials="PR" size="lg" />
    <div>
      <strong>Priya Raman</strong>
      <span>Northpeak Logistics · customer since 2021</span>
    </div>
    <p>12 open invoices · €18,420.00 outstanding · last paid 3 Dec</p>
  }
</article>

<el-button variant="secondary" size="sm" (click)="loading.set(!loading())">
  {{ loading() ? 'Show content' : 'Show skeleton' }}
</el-button>`;

  protected readonly coverCode = `<form>
  <el-input ariaLabel="Company name" value="Northpeak Logistics" [elSkeleton]="loading()" />
  <el-input ariaLabel="VAT number" value="DE 811 907 980" [elSkeleton]="loading()" />
  <el-button [elSkeleton]="loading()" [disabled]="loading()">Save details</el-button>
</form>`;

  protected readonly staticCode = `<el-skeleton [animation]="false" [lines]="2" width="16rem" />
<el-button elSkeleton [elSkeletonAnimation]="false" disabled>Export CSV</el-button>`;

  protected readonly scopedTokensCode = `.reports-panel {
  --el-color-surface-container-highest: #e7e5e4;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'variant',
      type: "'text' | 'circular' | 'rectangular'",
      default: "'text'",
      description: 'text draws lines; circular and rectangular draw one block.',
    },
    {
      name: 'lines',
      type: 'number',
      default: '1',
      description:
        'Number of lines for the text variant. The last of several is 70% wide.',
    },
    {
      name: 'width',
      type: 'string',
      default: 'undefined',
      description: 'Any CSS width. Defaults to 100%, or 2.5rem for circular.',
    },
    {
      name: 'height',
      type: 'string',
      default: 'undefined',
      description:
        'Any CSS height for circular (2.5rem) and rectangular (8rem). Text lines are 0.75rem.',
    },
    {
      name: 'animation',
      type: 'boolean',
      default: 'true',
      description: 'Shimmer. Off under prefers-reduced-motion either way.',
    },
  ];

  protected readonly groupCode = `<el-skeleton-group>
  <div class="customer-card">
    <el-skeleton variant="circular" width="2.5rem" height="2.5rem" />
    <div class="customer-card__body">
      <el-skeleton [lines]="2" />
      <el-skeleton variant="rectangular" height="6rem" />
    </div>
  </div>
</el-skeleton-group>`;

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'sweep',
      type: 'boolean',
      default: 'true',
      description:
        'One band crosses every skeleton inside in step. false keeps each skeleton\'s own shimmer. Flat under reduced motion, paused off screen.',
    },
  ];

  protected readonly directiveProps: PropDefinition[] = [
    {
      name: 'elSkeleton',
      type: 'boolean',
      default: 'false',
      description:
        'While true, covers the host with a block of the same size and corner radius, and sets aria-busy="true" on it.',
    },
    {
      name: 'elSkeletonAnimation',
      type: 'boolean',
      default: 'true',
      description: 'Shimmer on the cover.',
    },
  ];
}
