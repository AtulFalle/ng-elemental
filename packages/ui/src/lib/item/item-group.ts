import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EL_ITEM_GROUP } from './item.token';

/** A list of `el-item`s, with a line between them unless `separators` is off. */
@Component({
  selector: 'el-item-group',
  template: '<ng-content />',
  styleUrl: './item-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_ITEM_GROUP, useValue: true }],
  host: {
    class: 'el-item-group',
    role: 'list',
    '[class.el-item-group--separators]': 'separators()',
  },
})
export class ElItemGroup {
  /** Draws a line between rows. */
  readonly separators = input(true, { transform: booleanAttribute });
}
