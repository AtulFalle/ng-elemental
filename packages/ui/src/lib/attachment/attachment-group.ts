import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'el-attachment-group',
  templateUrl: './attachment-group.html',
  styleUrl: './attachment-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-attachment-group-host',
    role: 'group',
    '[attr.aria-label]': 'ariaLabel() || null',
  },
})
export class ElAttachmentGroup {
  readonly ariaLabel = input('Attachments');

  /** More attachments than fit, so the keyboard needs a tab stop to scroll the row. */
  protected readonly scrollable = signal(false);

  private readonly scroller =
    viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    afterRenderEffect((onCleanup) => {
      const el = this.scroller().nativeElement;
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() =>
        this.scrollable.set(el.scrollWidth > el.clientWidth),
      );
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }
}
