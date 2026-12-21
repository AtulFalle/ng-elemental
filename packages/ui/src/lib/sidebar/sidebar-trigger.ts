import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { EL_SIDEBAR } from './sidebar.token';

/** Button that opens and closes the sidebar. Place it anywhere in the layout. */
@Component({
  selector: 'el-sidebar-trigger',
  templateUrl: './sidebar-trigger.html',
  styleUrl: './sidebar-trigger.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sidebar-trigger',
    '[class.el-sidebar-trigger--unused]': 'unused()',
  },
})
export class ElSidebarTrigger {
  /** Accessible name. The open state is announced separately. */
  readonly ariaLabel = input('Sidebar');

  protected readonly context = inject(EL_SIDEBAR);
  protected readonly unused = computed(
    () => !this.context.mobile() && this.context.collapsible() === 'none',
  );
}
