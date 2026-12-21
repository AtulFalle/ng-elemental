import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import {
  ElAnimatedList,
  ElAnimatedListItem,
  type ElAnimatedListPreset,
} from './animated-list';

export interface DemoNotice {
  id: number;
  title: string;
}

export const NOTICES: readonly DemoNotice[] = [
  { id: 1, title: 'INV-2041 was paid' },
  { id: 2, title: 'Ines commented on Q4 forecast' },
  { id: 3, title: 'Backup finished in 4 min' },
];

const EXTRA = [
  'INV-2042 is overdue',
  'Tom joined the Finance team',
  'Export is ready to download',
  'INV-2043 was sent to Oakline',
];

/** Feed with add, dismiss and refresh, used by the stories. */
@Component({
  selector: 'el-animated-list-demo',
  imports: [ElAnimatedList, ElAnimatedListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="el-demo__bar">
      <button type="button" (click)="add()">Add</button>
      <button type="button" (click)="addTwo()">Add two</button>
      <button type="button" (click)="refresh()">Refresh</button>
    </div>
    <el-animated-list
      ariaLabel="Notifications"
      [items]="rows()"
      [trackBy]="byId"
      [preset]="preset()"
      [stagger]="stagger()"
      [maxVisible]="maxVisible()"
      [announce]="announce() ? title : null"
      (itemLeft)="onLeft($event)"
    >
      <ng-template elAnimatedListItem let-notice>
        <div class="el-demo__card">
          <span>{{ notice.title }}</span>
          <button
            type="button"
            [attr.aria-label]="'Dismiss ' + notice.title"
            (click)="dismiss(notice.id)"
          >
            Dismiss
          </button>
        </div>
      </ng-template>
    </el-animated-list>
    <p data-testid="left">{{ left().join(',') }}</p>
  `,
  styles: `
    :host {
      display: block;
      max-width: 24rem;
      font: 400 0.875rem/1.5 var(--el-font-sans);
      color: var(--el-color-on-surface);
    }

    .el-demo__bar {
      display: flex;
      gap: var(--el-space-2);
      margin-block-end: var(--el-space-4);
    }

    .el-demo__card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-3);
      padding: var(--el-space-3) var(--el-space-4);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface);
    }
  `,
})
export class ElAnimatedListDemo {
  readonly notices = input<readonly DemoNotice[]>(NOTICES);
  readonly preset = input<ElAnimatedListPreset>('slide-up');
  readonly stagger = input(40);
  readonly maxVisible = input(0);
  readonly announce = input(false);

  protected readonly rows = linkedSignal(() => this.notices());
  protected readonly left = signal<readonly number[]>([]);
  protected readonly byId = (notice: DemoNotice) => notice.id;
  protected readonly title = (notice: DemoNotice) => notice.title;
  private nextId = 4;

  private create(): DemoNotice {
    const id = this.nextId++;
    return { id, title: EXTRA[(id - 4) % EXTRA.length] };
  }

  protected add(): void {
    const notice = this.create();
    this.rows.update((rows) => [notice, ...rows]);
  }

  protected addTwo(): void {
    const added = [this.create(), this.create()];
    this.rows.update((rows) => [...added, ...rows]);
  }

  /** Same notices in new objects, as after a refetch. */
  protected refresh(): void {
    this.rows.update((rows) => rows.map((row) => ({ ...row })));
  }

  protected dismiss(id: number): void {
    this.rows.update((rows) => rows.filter((row) => row.id !== id));
  }

  protected onLeft(notice: DemoNotice): void {
    this.left.update((ids) => [...ids, notice.id]);
  }
}
