import { computed, Directive, ElementRef, inject, input } from '@angular/core';
import { ElChartSync } from './chart-sync';

/**
 * A value as the sync text charts share: a date as its time in milliseconds,
 * anything else as a string. Null and undefined give null.
 */
export function chartSyncKey(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    return String(value.getTime());
  }
  return String(value);
}

/**
 * Links any element, such as a table row, a list item or a card, to the
 * charts with the same `syncId`. Hovering or focusing it points those charts
 * at the row whose x value is `elChartHighlightKey`; when a chart's crosshair
 * is on that row, the element gets the `el-chart-highlight--active` class
 * and a `data-highlighted` attribute to style. It announces nothing: the
 * element keeps its own semantics. Export it as `elChartHighlight` to read
 * `active()` in a template.
 *
 * On a date axis, pass the row's `Date` or its time in milliseconds.
 */
@Directive({
  selector: '[elChartHighlight]',
  exportAs: 'elChartHighlight',
  host: {
    class: 'el-chart-highlight',
    '[class.el-chart-highlight--active]': 'active()',
    '[attr.data-highlighted]': "active() ? '' : null",
    '(pointerenter)': 'point()',
    '(pointerleave)': 'clear()',
    '(focusin)': 'point()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElChartHighlight {
  private readonly sync = inject(ElChartSync);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The `syncId` of the charts to point at. */
  readonly group = input.required<string>({ alias: 'elChartHighlight' });
  /** The x value of the row this element stands for: a category, or a date on a date axis. */
  readonly key = input.required<unknown>({ alias: 'elChartHighlightKey' });

  private readonly syncKey = computed(() => chartSyncKey(this.key()));

  /** A chart of the group has its crosshair on this element's row. */
  readonly active = computed(() => {
    const id = this.group();
    const key = this.syncKey();
    return !!id && key !== null && this.sync.group(id)().key === key;
  });

  /** Points the group's charts at this element's row. */
  protected point(): void {
    const id = this.group();
    if (id) {
      this.sync.highlight(id, this.syncKey());
    }
  }

  /** Clears the group's crosshair, unless something else has moved it since. */
  protected clear(): void {
    const id = this.group();
    if (id && this.sync.group(id)().key === this.syncKey()) {
      this.sync.highlight(id, null);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) {
      return;
    }
    this.clear();
  }
}
