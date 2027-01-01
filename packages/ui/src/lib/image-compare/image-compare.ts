import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';

export type ElImageCompareOrientation = 'horizontal' | 'vertical';

/** Keeps a position between 0 and 100, rounded to two decimals. */
export function clampComparePosition(value: number): number {
  if (!Number.isFinite(value)) {
    return 50;
  }
  return Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;
}

/**
 * Two images on top of each other with a divider between them. The before
 * image shows on the inline-start side (top when vertical), the after image
 * on the other side. The divider is a slider: drag it, or focus it and use
 * the arrow keys.
 */
@Component({
  selector: 'el-image-compare',
  templateUrl: './image-compare.html',
  styleUrl: './image-compare.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-image-compare',
    '[class.el-image-compare--vertical]': 'orientation() === "vertical"',
    '[class.el-image-compare--dragging]': 'dragging()',
    '[style.--el-image-compare-position]': 'position() + "%"',
  },
})
export class ElImageCompare {
  /** Source of the before image. */
  readonly before = input.required<string>();
  /** Source of the after image. */
  readonly after = input.required<string>();
  /** Alternative text of the before image. */
  readonly beforeAlt = input.required<string>();
  /** Alternative text of the after image. */
  readonly afterAlt = input.required<string>();
  /** Visible label on the before side. Empty hides it. */
  readonly beforeLabel = input('Before');
  /** Visible label on the after side. Empty hides it. */
  readonly afterLabel = input('After');
  /** Where the divider sits, in percent from the before side. */
  readonly position = model(50);
  /** `horizontal`: before and after side by side. `vertical`: before on top. */
  readonly orientation = input<ElImageCompareOrientation>('horizontal');
  /** How far one arrow key press moves the divider, in percent. Page Up and Page Down move 10. */
  readonly step = input(1, { transform: numberAttribute });
  /** CSS aspect ratio of the frame, such as `16 / 9`. Empty uses the after image's own size. */
  readonly ratio = input('');
  /** Accessible name of the divider. */
  readonly ariaLabel = input('Divider between the before and after images');

  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly dragging = signal(false);

  protected readonly valueText = computed(() => {
    const before = Math.round(this.position());
    return `${before}% ${this.beforeLabel() || 'before'}, ${100 - before}% ${this.afterLabel() || 'after'}`;
  });

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    try {
      this.frame().nativeElement.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is already gone; the drag still follows pointermove.
    }
    this.dragging.set(true);
    this.moveTo(event);
    this.host.nativeElement
      .querySelector<HTMLElement>('.el-image-compare__handle')
      ?.focus({ preventScroll: true });
    event.preventDefault();
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragging()) {
      this.moveTo(event);
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.dragging()) {
      return;
    }
    const frame = this.frame().nativeElement;
    if (frame.hasPointerCapture?.(event.pointerId)) {
      frame.releasePointerCapture(event.pointerId);
    }
    this.dragging.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const step = Math.max(0.01, this.step());
    const vertical = this.orientation() === 'vertical';
    // In a right-to-left page the before image is on the right, so the
    // divider still moves the way the arrow points.
    const rtl = !vertical && this.isRtl();
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next: number;
    switch (event.key) {
      case forward:
      case 'ArrowDown':
        next = this.position() + step;
        break;
      case backward:
      case 'ArrowUp':
        next = this.position() - step;
        break;
      case 'PageDown':
        next = this.position() + 10;
        break;
      case 'PageUp':
        next = this.position() - 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 100;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.position.set(clampComparePosition(next));
  }

  private moveTo(event: PointerEvent): void {
    const rect = this.frame().nativeElement.getBoundingClientRect();
    let percent: number;
    if (this.orientation() === 'vertical') {
      percent = rect.height
        ? ((event.clientY - rect.top) / rect.height) * 100
        : 50;
    } else {
      percent = rect.width
        ? ((event.clientX - rect.left) / rect.width) * 100
        : 50;
      if (this.isRtl()) {
        percent = 100 - percent;
      }
    }
    this.position.set(clampComparePosition(percent));
  }

  private isRtl(): boolean {
    return getComputedStyle(this.host.nativeElement).direction === 'rtl';
  }
}
