import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ElIcon } from '../icon/icon';
import { elIconChevronRight } from '../icon/icons';

@Component({
  selector: 'el-breadcrumb-item',
  imports: [ElIcon, NgTemplateOutlet],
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
  /**
   * Renders a button instead of a link, for a trail that moves within the
   * page, such as a chart's drill path. Handle `(click)` on the item. The
   * current item stays text.
   */
  readonly button = input(false, { transform: booleanAttribute });
  /** What `aria-current` says on the current item: `page`, or `location` for a trail inside the page. */
  readonly currentType = input<'page' | 'location' | 'step'>('page');

  protected readonly isLink = computed(() => !!this.href() && !this.current());
  protected readonly isButton = computed(() => this.button() && !this.current());
}
