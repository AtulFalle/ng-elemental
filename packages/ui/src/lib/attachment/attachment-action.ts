import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import type { ElIconSource } from '../icon/icon';
import { ElButton, type ElButtonSize } from '../button/button';
import { elIconX } from '../icon/icons';

@Component({
  selector: 'el-attachment-action',
  imports: [ElButton],
  templateUrl: './attachment-action.html',
  styleUrl: './attachment-action.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-attachment-action-host',
  },
})
export class ElAttachmentAction {
  /** Accessible name for icon-only actions. */
  readonly ariaLabel = input.required<string>();
  /** Icon of the button. */
  readonly icon = input<ElIconSource>(elIconX);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<ElButtonSize>('sm');

  readonly clicked = output<MouseEvent>();

  protected readonly buttonSize = computed((): ElButtonSize => this.size());

  protected onClick(event: MouseEvent): void {
    this.clicked.emit(event);
  }
}
