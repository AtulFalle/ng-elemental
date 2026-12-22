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
  type ElIconVariant,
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
  readonly iconVariant = input<ElIconVariant>('solid');
  readonly ariaLabel = input('');
  readonly loadingLabel = input('Loading');

  protected readonly isDisabled = computed(
    () => this.disabled() || this.loading(),
  );
  protected readonly isIconOnly = computed(() => this.variant() === 'icon');

  protected readonly iconSize = computed((): ElIconSize =>
    this.size() === 'lg' ? 'md' : 'sm',
  );
}
