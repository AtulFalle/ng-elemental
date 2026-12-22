import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElIcon, type ElIconData, type ElIconSource } from '../icon/icon';
import {
  elIconCircleCheck,
  elIconCircleInfo,
  elIconCircleX,
  elIconWarning,
  elIconX,
} from '../icon/icons';

export type ElAlertColor = 'neutral' | 'success' | 'error' | 'warning' | 'info';

const DEFAULT_ICONS: Record<ElAlertColor, ElIconData> = {
  success: elIconCircleCheck,
  error: elIconCircleX,
  warning: elIconWarning,
  info: elIconCircleInfo,
  neutral: elIconCircleInfo,
};

@Component({
  selector: 'el-alert',
  imports: [ElButton, ElIcon],
  templateUrl: './alert.html',
  styleUrl: './alert.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-alert-host',
    '[attr.role]': 'role()',
  },
})
export class ElAlert {
  protected readonly closeIcon = elIconX;

  readonly color = input<ElAlertColor>('info');
  readonly title = input('');
  readonly icon = input<ElIconSource | undefined>(undefined);
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = output<void>();

  protected readonly iconName = computed(() => {
    const icon = this.icon();
    if (icon === '') {
      return null;
    }

    if (icon) {
      return icon;
    }

    return DEFAULT_ICONS[this.color()];
  });

  protected readonly role = computed(() => {
    const color = this.color();
    return color === 'error' || color === 'warning' ? 'alert' : 'status';
  });

  protected readonly rootClass = computed(() => ({
    'el-alert': true,
    [`el-alert--${this.color()}`]: true,
  }));

  protected onDismiss(): void {
    this.dismissed.emit();
  }
}
