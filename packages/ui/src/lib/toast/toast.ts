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
import type { ElToastColor } from './toast.service';

export type { ElToastColor } from './toast.service';
export {
  ElToastService,
  type ElToastOptions,
  type ElToastRecord,
} from './toast.service';

const DEFAULT_ICONS: Record<ElToastColor, ElIconData> = {
  success: elIconCircleCheck,
  error: elIconCircleX,
  warning: elIconWarning,
  info: elIconCircleInfo,
  neutral: elIconCircleInfo,
};

@Component({
  selector: 'el-toast',
  imports: [ElButton, ElIcon],
  templateUrl: './toast.html',
  styleUrl: './toast.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-toast-host',
    role: 'status',
  },
})
export class ElToast {
  protected readonly closeIcon = elIconX;

  readonly color = input<ElToastColor>('neutral');
  readonly title = input('');
  readonly icon = input<ElIconSource | undefined>(undefined);
  readonly dismissible = input(true, { transform: booleanAttribute });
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

  protected readonly rootClass = computed(() => ({
    'el-toast': true,
    [`el-toast--${this.color()}`]: true,
  }));

  protected onDismiss(): void {
    this.dismissed.emit();
  }
}
