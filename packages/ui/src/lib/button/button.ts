import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  ElIcon,
  type ElIconSize,
  type ElIconSource,
} from '../icon/icon';
import { elIconSpinner } from '../icon/icons';

export type ElButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'icon';
export type ElButtonSize = 'sm' | 'md' | 'lg';
export type ElButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'el-button',
  imports: [ElIcon],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElButton {
  protected readonly spinnerIcon = elIconSpinner;

  readonly variant = input<ElButtonVariant>('primary');
  readonly size = input<ElButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly type = input<ElButtonType>('button');
  readonly iconStart = input<ElIconSource>('');
  readonly iconEnd = input<ElIconSource>('');
  readonly ariaLabel = input('');
  /**
   * Set on the native button, for a button that marks the current item, such as the current
   * page in pagination (`'page'`). `aria-current` on the `el-button` element does not reach
   * the button that screen readers meet.
   */
  readonly ariaCurrent = input<
    'page' | 'step' | 'location' | 'date' | 'time' | 'true' | ''
  >('');
  /**
   * Makes this a toggle button: `true` or `false` is set as `aria-pressed` on the native
   * button. Leave it unset for an ordinary button.
   */
  readonly ariaPressed = input<boolean | undefined>(undefined);
  readonly loadingLabel = input('Loading');

  protected readonly isDisabled = computed(
    () => this.disabled() || this.loading(),
  );
  protected readonly isIconOnly = computed(() => this.variant() === 'icon');

  protected readonly iconSize = computed((): ElIconSize =>
    this.size() === 'lg' ? 'md' : 'sm',
  );
}
