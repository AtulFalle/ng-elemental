import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  TemplateRef,
} from '@angular/core';
import type { ElPopoverPlacement } from '../popover/popover-position';

/** Floating card rendered by `[elHoverCard]`. Not used directly. */
@Component({
  selector: 'el-hover-card-panel',
  imports: [NgTemplateOutlet],
  template: `<div
    class="el-hover-card"
    [class.el-hover-card--top]="placement() === 'top'"
    [class.el-hover-card--bottom]="placement() === 'bottom'"
    [class.el-hover-card--start]="placement() === 'start'"
    [class.el-hover-card--end]="placement() === 'end'"
    [id]="panelId()"
    [style.left.px]="left()"
    [style.top.px]="top()"
    (mouseenter)="pointerEnter.emit()"
    (mouseleave)="pointerLeave.emit()"
  >
    @if (content(); as tpl) {
      <ng-container [ngTemplateOutlet]="tpl" />
    }
  </div>`,
  styleUrl: './hover-card-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-hover-card-host',
  },
})
export class ElHoverCardPanel {
  readonly content = input<TemplateRef<unknown> | null>(null);
  readonly panelId = input('');
  readonly left = input(0);
  readonly top = input(0);
  readonly placement = input<ElPopoverPlacement>('bottom');

  readonly pointerEnter = output<void>();
  readonly pointerLeave = output<void>();
}
