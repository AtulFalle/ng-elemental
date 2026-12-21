import {
  booleanAttribute,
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
import { ElSidebarItem } from './sidebar-item';
import { EL_SIDEBAR } from './sidebar.token';

/**
 * Items under a small heading, which can fold the group away. A folded group
 * opens again when one of its items becomes `active`.
 */
@Component({
  selector: 'el-sidebar-group',
  templateUrl: './sidebar-group.html',
  styleUrl: './sidebar-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sidebar-group',
    '[class.el-sidebar-group--open]': 'shown()',
    '[class.el-sidebar-group--collapsed]': 'context.collapsed()',
  },
})
export class ElSidebarGroup {
  private static nextId = 0;

  readonly label = input('');
  /** The heading is a button that shows and hides the items. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly open = model(true);

  protected readonly id = `el-sidebar-group-${ElSidebarGroup.nextId++}`;
  protected readonly context = inject(EL_SIDEBAR);
  /** A strip of icons has no headings to open a group with, so it shows them all. */
  protected readonly shown = computed(
    () => this.open() || !this.collapsible() || this.context.collapsed(),
  );

  private readonly items = contentChildren(ElSidebarItem, {
    descendants: true,
  });
  private readonly current = computed(() =>
    this.items().find((item) => item.active()),
  );

  constructor() {
    effect(() => {
      if (this.current()) {
        untracked(() => this.open.set(true));
      }
    });
  }
}
