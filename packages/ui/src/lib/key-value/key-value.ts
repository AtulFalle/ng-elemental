import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type ElKeyValueLayout = 'horizontal' | 'stacked';
export type ElKeyValueSize = 'sm' | 'md' | 'lg';

/**
 * Read-only list of labelled values (order details, account settings,
 * resource metadata). Items render as term/definition pairs.
 */
@Component({
  selector: 'el-key-value',
  template: '<ng-content />',
  styleUrl: './key-value.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'list',
    class: 'el-key-value',
    '[class.el-key-value--horizontal]': 'layout() === "horizontal"',
    '[class.el-key-value--stacked]': 'layout() === "stacked"',
    '[class.el-key-value--divided]': 'divided()',
    '[style.--el-key-value-key-width]': 'keyWidth()',
    '[attr.aria-label]': 'ariaLabel() || null',
  },
})
export class ElKeyValue {
  /** `horizontal` puts the key beside the value; `stacked` puts it above. */
  readonly layout = input<ElKeyValueLayout>('horizontal');
  readonly size = input<ElKeyValueSize>('md');
  /** Rule between items. */
  readonly divided = input(false, { transform: booleanAttribute });
  /** Key column width in the horizontal layout (any CSS length). */
  readonly keyWidth = input('12rem');
  readonly ariaLabel = input('');
}
