import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  InjectionToken,
  input,
  output,
  type Signal,
  viewChild,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { ElTooltipBubble } from '../tooltip/tooltip-bubble';

export type ElDockOrientation = 'horizontal' | 'vertical';

/** What an item needs from the dock around it. */
export interface ElDockContext {
  readonly orientation: Signal<ElDockOrientation>;
  /** The item Tab lands on. */
  readonly current: Signal<ElDockItem | null>;
}

export const EL_DOCK = new InjectionToken<ElDockContext>('EL_DOCK');

/**
 * One button in an `el-dock`. `label` is its accessible name and the text shown
 * on hover and focus. The content is `icon`, or whatever you project.
 */
@Component({
  selector: 'el-dock-item',
  imports: [ElIcon, ElTooltipBubble],
  templateUrl: './dock-item.html',
  styleUrl: './dock-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-dock-item',
    '[class.el-dock-item--vertical]': 'vertical()',
    '[class.el-dock-item--active]': 'active()',
  },
})
export class ElDockItem {
  readonly label = input.required<string>();
  /** Icon object or name for `el-icon`. Leave it out to project your own content. */
  readonly icon = input<ElIconSource>();
  /** Marks the open app or current page with a dot and `aria-current`. */
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Clicked, or pressed with Enter or Space. */
  readonly activated = output<void>();

  private readonly dock = inject(EL_DOCK);
  private readonly button =
    viewChild.required<ElementRef<HTMLButtonElement>>('button');
  /** The host, which carries `--el-dock-scale`. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly vertical = computed(
    () => this.dock.orientation() === 'vertical',
  );
  protected readonly tabIndex = computed(() =>
    this.dock.current() === this ? 0 : -1,
  );

  focus(): void {
    this.button().nativeElement.focus();
  }
}
