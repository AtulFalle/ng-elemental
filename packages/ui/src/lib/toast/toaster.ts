import {
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { elLeave, ElMotion } from '../motion/motion';
import { ElToast } from './toast';
import { ElToastService } from './toast.service';

export type ElToasterPosition =
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end';

@Component({
  selector: 'el-toaster',
  imports: [ElToast],
  templateUrl: './toaster.html',
  styleUrl: './toaster.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-toaster',
    '[class.el-toaster--fade]': 'reduced()',
    '[class.el-toaster--still]': '!animated()',
    '[class.el-toaster--top-start]': 'position() === "top-start"',
    '[class.el-toaster--top-end]': 'position() === "top-end"',
    '[class.el-toaster--bottom-start]': 'position() === "bottom-start"',
    '[class.el-toaster--bottom-end]': 'position() === "bottom-end"',
  },
})
export class ElToaster {
  private readonly toastService = inject(ElToastService);

  readonly position = input<ElToasterPosition>('bottom-end');
  /** Slide and fade in and out. Off, toasts appear and disappear at once. */
  readonly animated = input(true, { transform: booleanAttribute });

  /** Under reduced motion toasts only fade. */
  protected readonly reduced = inject(ElMotion).reduced;

  protected readonly toasts = this.toastService.toasts;

  protected onLeave(event: AnimationCallbackEvent): void {
    void elLeave(event, (item) =>
      item.classList.add('el-toaster__item--leave'),
    );
  }

  protected onDismissed(id: string): void {
    this.toastService.dismiss(id);
  }
}
