import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  ElIcon,
  type ElIconSize,
  type ElIconSource,
} from '../icon/icon';
import { elIconCheck, elIconSpinner } from '../icon/icons';
import { ElLoader } from '../loader/loader';
import { ElMotion } from '../motion/motion';

export type ElButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'icon';
export type ElButtonSize = 'sm' | 'md' | 'lg';
export type ElButtonType = 'button' | 'submit' | 'reset';
/**
 * `inline` swaps the icon for a spinner and the label for `loadingLabel`. `morph` closes the
 * button into a round loader that keeps the button's place in the layout, and opens it again
 * for `success`.
 */
export type ElButtonLoadingStyle = 'inline' | 'morph';

@Component({
  selector: 'el-button',
  imports: [ElIcon, ElLoader],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.el-button-host--morph]': 'isMorph()',
  },
})
export class ElButton {
  protected readonly spinnerIcon = elIconSpinner;
  protected readonly checkIcon = elIconCheck;
  private readonly motion = inject(ElMotion);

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
  /** How `loading` looks: `inline` (a spinner and `loadingLabel`) or `morph` (a round loader). */
  readonly loadingStyle = input<ElButtonLoadingStyle>('inline');
  /**
   * Shows a check and `successLabel`, and ignores presses until you set it back to `false`.
   * `loading` wins while both are set.
   */
  readonly success = input(false, { transform: booleanAttribute });
  /** Text shown and announced while `success` is set. */
  readonly successLabel = input('Done');

  protected readonly isMorph = computed(() => this.loadingStyle() === 'morph');
  protected readonly showSuccess = computed(
    () => this.success() && !this.loading(),
  );
  /** Inline loading keeps today's behaviour: the native button is disabled. */
  protected readonly isDisabled = computed(
    () => this.disabled() || (this.loading() && !this.isMorph()),
  );
  /**
   * Morph loading and success keep the button focusable, so focus stays where it was, and
   * ignore presses instead of disabling the native button.
   */
  protected readonly isBlocked = computed(
    () =>
      !this.disabled() &&
      ((this.loading() && this.isMorph()) || this.showSuccess()),
  );
  /** Round only with motion: under reduced motion the state changes without the shape change. */
  protected readonly isRound = computed(
    () => this.isMorph() && this.loading() && !this.motion.reduced(),
  );
  protected readonly inlineLoading = computed(
    () => this.loading() && !this.isMorph(),
  );
  protected readonly inlineSuccess = computed(
    () => this.showSuccess() && !this.isMorph(),
  );
  /** Text of the status region next to the button: one change, one announcement. */
  protected readonly statusText = computed(() =>
    this.loading() ? this.loadingLabel() : this.showSuccess() ? this.successLabel() : '',
  );
  protected readonly isIconOnly = computed(() => this.variant() === 'icon');

  protected readonly iconSize = computed((): ElIconSize =>
    this.size() === 'lg' ? 'md' : 'sm',
  );

  /** Swallows presses while blocked, before they reach `(click)` on `el-button` or a form. */
  protected onClick(event: MouseEvent): void {
    if (this.isBlocked()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
