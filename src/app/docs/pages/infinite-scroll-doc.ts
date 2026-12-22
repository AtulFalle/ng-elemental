import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElInfiniteScroll } from '@ng-elemental/ui/infinite-scroll/infinite-scroll';
import { ElList, ElListItem } from '@ng-elemental/ui/list/list';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-infinite-scroll-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElInfiniteScroll,
    ElList,
    ElListItem,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './infinite-scroll-doc.html',
  styleUrl: './page.scss',
  styles: `
    .feed {
      height: 14rem;
      overflow: auto;
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
    }

    .feed:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: var(--el-border-width-thick);
    }

    .feed .feed__note {
      margin: 0;
      padding: var(--el-space-3);
      color: var(--el-color-on-surface-variant);
      font-size: 0.8125rem;
      text-align: center;
    }
  `,
})
export class InfiniteScrollDocPage {
  protected readonly installTab = signal('cli');

  protected readonly rows = signal(Array.from({ length: 12 }, (_, i) => 10_001 + i));
  protected readonly loading = signal(false);
  protected readonly tickets = signal([1042, 1043, 1045, 1046, 1049]);

  protected readonly addCode = `npx @ng-elemental/cli add infinite-scroll`;

  protected readonly manualFilesCode = `ui/infinite-scroll/infinite-scroll.ts`;

  protected readonly importSnippet = `import { ElInfiniteScroll } from './ui/infinite-scroll/infinite-scroll';`;

  protected readonly usageSnippet = `<div
  elInfiniteScroll
  style="max-height: 20rem; overflow: auto"
  [disabled]="loading()"
  [complete]="done()"
  (loadMore)="load()"
>
  …
</div>`;

  protected readonly heroCode = `<div
  class="feed"
  elInfiniteScroll
  tabindex="0"
  role="region"
  aria-label="Payments"
  [disabled]="loading()"
  [complete]="done()"
  (loadMore)="load()"
>
  <el-list appearance="plain" ariaLabel="Payments">
    @for (row of rows(); track row.id) {
      <el-list-item>{{ row.id }}</el-list-item>
    }
  </el-list>
</div>
<p aria-live="polite">{{ rows().length }} loaded</p>

// component
rows = signal<Payment[]>([]);
loading = signal(false);
done = signal(false);

async load(): Promise<void> {
  this.loading.set(true);
  const page = await this.payments.after(this.rows().at(-1)?.id);
  this.rows.update((rows) => [...rows, ...page.items]);
  this.done.set(page.last);
  this.loading.set(false);
}`;

  protected readonly buttonCode = `<div
  elInfiniteScroll
  root="viewport"
  rootMargin="400px"
  [disabled]="loading()"
  [complete]="done() || pages() >= 3"
  (loadMore)="load()"
>
  <el-list ariaLabel="Tickets">…</el-list>
</div>
@if (pages() >= 3 && !done()) {
  <el-button variant="outline" (click)="load()">Load more</el-button>
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'No requests while this is on. Bind it to your loading state.',
    },
    {
      name: 'complete',
      type: 'boolean',
      default: 'false',
      description: 'No more requests. Set it after the last page.',
    },
    {
      name: 'root',
      type: "'host' | 'viewport'",
      default: "'host'",
      description: 'What scrolls: this element or the window.',
    },
    {
      name: 'rootMargin',
      type: 'string',
      default: "'160px'",
      description: 'How far from the end it reacts.',
    },
    {
      name: 'threshold',
      type: 'number',
      default: '0',
      description: 'How much of the end mark has to be in view, 0 to 1.',
    },
  ];

  /** Stands in for a request. */
  protected load(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.rows.update((rows) => [
        ...rows,
        ...Array.from({ length: 12 }, (_, i) => 10_001 + rows.length + i),
      ]);
      this.loading.set(false);
    }, 700);
  }

  protected moreTickets(): void {
    this.tickets.update((ids) => [
      ...ids,
      ...Array.from({ length: 5 }, (_, i) => ids[ids.length - 1] + 1 + i),
    ]);
  }
}
