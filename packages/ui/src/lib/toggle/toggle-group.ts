import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { ElButtonGroupBase } from '../button-group/button-group';
import { EL_TOGGLE_GROUP } from './toggle.token';

/** One value, `null` for none, or a list of values with `multiple`. */
export type ElToggleGroupValue = string | readonly string[] | null;

/**
 * Toggles that share one value: one choice at most (text alignment), or several with
 * `multiple` (bold, italic, underline). Clicking a pressed toggle releases it. Same shape,
 * orientation and `toolbar` keys as `el-button-group`.
 */
@Component({
  selector: 'el-toggle-group',
  template: '<ng-content />',
  styleUrl: '../button-group/button-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_TOGGLE_GROUP, useExisting: ElToggleGroup }],
  host: { class: 'el-button-group el-toggle-group' },
})
export class ElToggleGroup extends ElButtonGroupBase {
  /**
   * The pressed value, or with `multiple` the list of pressed values. Two-way with
   * `[(value)]`.
   */
  readonly value = model<ElToggleGroupValue>(null);
  /** Lets several toggles be pressed at once. `value` is then a list. */
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  isPressed(value: string): boolean {
    const current = this.value();
    return Array.isArray(current) ? current.includes(value) : current === value;
  }

  toggle(value: string): void {
    const current = this.value();
    if (this.multiple()) {
      const list: readonly string[] = Array.isArray(current)
        ? current
        : current == null
          ? []
          : [current as string];
      this.value.set(
        list.includes(value)
          ? list.filter((v) => v !== value)
          : [...list, value],
      );
    } else {
      this.value.set(this.isPressed(value) ? null : value);
    }
  }
}
