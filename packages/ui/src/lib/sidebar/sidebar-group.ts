import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { EL_SIDEBAR } from './sidebar.token';

/** Items under a small heading, which can fold the group away. */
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
}
