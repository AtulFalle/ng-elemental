import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/** One entry in a chart legend. */
export interface ElChartLegendItem {
  readonly label: string;
  /** Any CSS colour, usually `chartColor(index)`. */
  readonly color: string;
  /** This item's marker, when series of one chart are drawn differently. Defaults to the legend's `marker`. */
  readonly marker?: ElChartLegendMarker;
  /** Drawn as switched off, when the legend toggles series. */
  readonly hidden?: boolean;
  /** A formatted value shown after the name, such as the series' value under the crosshair. */
  readonly value?: string;
}

/** `square` for bars and slices, `line` for lines. */
export type ElChartLegendMarker = 'square' | 'line';

/** Where a chart puts its legend: above the plot, beside it at the inline end, below it, or nowhere. */
export type ElChartLegendPosition = 'top' | 'right' | 'bottom' | 'none';

/** `row` wraps the items in a line, for a legend above or below a chart. `column` stacks them, for one beside it. */
export type ElChartLegendOrientation = 'row' | 'column';

/** A last row under the items, such as the sum of the values. */
export interface ElChartLegendTotal {
  readonly label: string;
  readonly value: string;
}

/** What a `template` gets for each item. */
export interface ElChartLegendItemContext {
  /** The item. */
  readonly $implicit: ElChartLegendItem;
  /** Its index in `items`. */
  readonly index: number;
}

/** A legend item that was pressed: the key of its series (or slice), and whether it is now hidden. */
export interface ElChartLegendChange {
  readonly key: string;
  readonly hidden: boolean;
}

/** `hidden` with `key` switched: added when it was shown, removed when it was hidden. */
export function toggleHiddenKey(hidden: readonly string[], key: string): string[] {
  return hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
}

/**
 * The hidden keys that show `key` alone. When it is already the only one
 * shown, every key comes back (an empty list).
 */
export function isolateHiddenKey(
  keys: readonly string[],
  hidden: readonly string[],
  key: string,
): string[] {
  const others = keys.filter((k) => k !== key);
  const alone = others.every((k) => hidden.includes(k)) && !hidden.includes(key);
  return alone ? [] : others;
}

let nextLegendId = 0;

/**
 * The names and colours of a chart's series, as a list that wraps. Text stays
 * in the text colour; the marker beside it carries the series colour.
 */
@Component({
  selector: 'el-chart-legend',
  imports: [NgTemplateOutlet],
  templateUrl: './chart-legend.html',
  styleUrl: './chart-legend.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart-legend',
    '[class.el-chart-legend--column]': 'orientation() === "column"',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class ElChartLegend {
  readonly items = input.required<readonly ElChartLegendItem[]>();
  readonly marker = input<ElChartLegendMarker>('square');
  /** Accessible name of the list. */
  readonly ariaLabel = input('Legend');
  /** Makes each item a button that switches its series on and off, with `aria-pressed`. */
  readonly toggleable = input(false, { transform: booleanAttribute });
  /**
   * With `toggleable`: Alt+click, a double-click or Alt+Enter on an item emits
   * `itemIsolate`, and a Show all button appears while any item is switched off.
   */
  readonly isolatable = input(false, { transform: booleanAttribute });
  /** `row` for a legend above or below the chart, `column` for one beside it. */
  readonly orientation = input<ElChartLegendOrientation>('row');
  /** A last row under the items, such as a total of the values. */
  readonly total = input<ElChartLegendTotal | null>(null);
  /**
   * Most items listed before the rest go behind a "+ N more" button that opens
   * them in a popover. Undefined lists every item.
   */
  readonly max = input<number | undefined, unknown>(undefined, {
    transform: (value: unknown) =>
      value === undefined || value === null || value === '' ? undefined : Number(value),
  });
  /** Custom content for each item, in place of the marker and name. The button around it stays. */
  readonly template = input<TemplateRef<ElChartLegendItemContext> | null>(null);
  /** Index of the item pressed. */
  readonly itemToggle = output<number>();
  /** Index of the item to show alone: Alt+click, double-click or Alt+Enter. */
  readonly itemIsolate = output<number>();
  /** The Show all button was pressed. */
  readonly showAll = output<void>();
  /** Index of the item under the pointer or focused, or null when it leaves. */
  readonly itemHover = output<number | null>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly moreButton = viewChild<ElementRef<HTMLButtonElement>>('more');
  private readonly morePanel = viewChild<ElementRef<HTMLElement>>('panel');
  protected readonly panelId = `el-chart-legend-more-${nextLegendId++}`;
  protected readonly moreOpen = signal(false);
  /** True when the popover opens from the button's end edge, because it would leave the screen. */
  protected readonly moreFlipped = signal(false);

  /** Items listed in the legend, each with its index in `items`. */
  protected readonly shown = computed(() => {
    const max = this.max();
    const all = this.items().map((item, index) => ({ item, index }));
    return max !== undefined && max >= 0 && all.length > max ? all.slice(0, max) : all;
  });

  /** Items behind the "+ N more" button. */
  protected readonly rest = computed(() => {
    const max = this.max();
    const all = this.items().map((item, index) => ({ item, index }));
    return max !== undefined && max >= 0 && all.length > max ? all.slice(max) : [];
  });

  /** Shows the Show all button: some item is off. */
  protected readonly anyHidden = computed(
    () => this.toggleable() && this.isolatable() && this.items().some((item) => item.hidden),
  );

  /** How many of the items behind "+ N more" are switched off, for its name. */
  protected readonly restHidden = computed(() => this.rest().filter((r) => r.item.hidden).length);

  protected onClick(event: MouseEvent, index: number): void {
    if (this.isolatable() && event.altKey) {
      this.itemIsolate.emit(index);
      return;
    }
    this.itemToggle.emit(index);
  }

  /** The two clicks of a double-click have toggled the item off and on again; this shows it alone. */
  protected onDoubleClick(index: number): void {
    if (this.isolatable()) {
      this.itemIsolate.emit(index);
    }
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.isolatable() && event.altKey && event.key === 'Enter') {
      event.preventDefault();
      this.itemIsolate.emit(index);
    }
  }

  /** Emits `showAll`, then moves focus to the first item, since the Show all button goes away. */
  protected onShowAll(): void {
    this.showAll.emit();
    setTimeout(() =>
      this.host.nativeElement.querySelector<HTMLElement>('.el-chart-legend__toggle')?.focus(),
    );
  }

  protected toggleMore(): void {
    if (this.moreOpen()) {
      this.closeMore(false);
      return;
    }
    this.moreFlipped.set(false);
    this.moreOpen.set(true);
    setTimeout(() => {
      const panel = this.morePanel()?.nativeElement;
      if (!panel) {
        return;
      }
      const box = panel.getBoundingClientRect();
      if (box.left < 0 || box.right > document.documentElement.clientWidth) {
        this.moreFlipped.set(true);
      }
      panel.querySelector<HTMLElement>('button, [tabindex]')?.focus();
    });
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeMore(true);
    }
  }

  protected onPanelFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    const panel = this.morePanel()?.nativeElement;
    if (next && panel && !panel.contains(next) && next !== this.moreButton()?.nativeElement) {
      this.closeMore(false);
    }
  }

  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.moreOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.closeMore(false);
    }
  }

  private closeMore(restoreFocus: boolean): void {
    if (!this.moreOpen()) {
      return;
    }
    this.moreOpen.set(false);
    if (restoreFocus) {
      this.moreButton()?.nativeElement.focus();
    }
  }
}
