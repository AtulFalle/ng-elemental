import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import type { ElIconSource } from '../icon/icon';
import { ElSidebarItem } from './sidebar-item';
import { EL_SIDEBAR, EL_SIDEBAR_SECTION } from './sidebar.token';

/**
 * Item with its own pages below it. It opens by itself when one of them has
 * `active`. In a sidebar of icons, choosing it opens the sidebar first.
 */
@Component({
  selector: 'el-sidebar-section',
  imports: [ElSidebarItem],
  templateUrl: './sidebar-section.html',
  styleUrl: './sidebar-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [{ provide: EL_SIDEBAR_SECTION, useValue: null }],
  providers: [{ provide: EL_SIDEBAR_SECTION, useExisting: ElSidebarSection }],
  host: {
    class: 'el-sidebar-section',
    '[class.el-sidebar-section--open]': 'shown()',
  },
})
export class ElSidebarSection {
  private static nextId = 0;

  readonly label = input.required<string>();
  readonly icon = input<ElIconSource>('');
  readonly open = model(false);

  protected readonly id = `el-sidebar-section-${ElSidebarSection.nextId++}`;
  protected readonly context = inject(EL_SIDEBAR);
  protected readonly shown = computed(
    () => this.open() && !this.context.collapsed(),
  );

  private readonly items = contentChildren(ElSidebarItem, {
    descendants: true,
  });

  constructor() {
    effect(() => {
      if (this.items().some((item) => item.active())) {
        untracked(() => this.open.set(true));
      }
    });
  }

  protected toggle(): void {
    if (this.context.collapsed()) {
      this.context.expand();
      this.open.set(true);
      return;
    }
    this.open.update((open) => !open);
  }
}
