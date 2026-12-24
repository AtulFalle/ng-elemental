import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { ElIcon, type ElIconSize, type ElIconSource } from '../icon/icon';
import { EL_TOGGLE_GROUP } from './toggle.token';

export type ElToggleVariant = 'ghost' | 'outline';
export type ElToggleSize = 'sm' | 'md' | 'lg';

export { EL_TOGGLE_GROUP, type ElToggleGroupApi } from './toggle.token';

/**
 * A button that stays pressed until it is clicked again, such as Bold in an editor toolbar.
 * Screen readers hear it as a toggle button (`aria-pressed`). Inside `el-toggle-group` the
 * group holds the pressed state, by `value`.
 */
@Component({
  selector: 'el-toggle',
  imports: [ElIcon],
  templateUrl: './toggle.html',
  styleUrl: './toggle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElToggle {
  private readonly group = inject(EL_TOGGLE_GROUP, { optional: true });

  /** Pressed or not, two-way with `[(pressed)]`. Ignored inside `el-toggle-group`. */
  readonly pressed = model(false);
  /** The value this toggle stands for inside `el-toggle-group`. */
  readonly value = input('');
  readonly variant = input<ElToggleVariant>('ghost');
  readonly size = input<ElToggleSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Icon before the label. With no label, give the toggle an `ariaLabel`. */
  readonly icon = input<ElIconSource>('');
  readonly ariaLabel = input('');

  protected readonly isPressed = computed(() =>
    this.group ? this.group.isPressed(this.value()) : this.pressed(),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || !!this.group?.disabled(),
  );
  protected readonly iconSize = computed((): ElIconSize =>
    this.size() === 'lg' ? 'md' : 'sm',
  );

  protected onClick(): void {
    if (this.group) {
      this.group.toggle(this.value());
    } else {
      this.pressed.set(!this.pressed());
    }
  }
}
