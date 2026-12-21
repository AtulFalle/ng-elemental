import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconChevronRight } from '../icon/icons';

@Component({
  selector: 'el-breadcrumb-item',
  imports: [ElIcon],
  templateUrl: './breadcrumb-item.html',
  styleUrl: './breadcrumb-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-breadcrumb-item',
    role: 'listitem',
  },
})
export class ElBreadcrumbItem {
  protected readonly chevronRightIcon = elIconChevronRight;

  readonly href = input<string>();
  readonly current = input(false, { transform: booleanAttribute });

  protected readonly isLink = computed(() => !!this.href() && !this.current());
}
