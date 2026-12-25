import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
} from '@angular/core';

export type ElMasonryGap = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '8';

/**
 * Rows needed by an item `height` pixels tall when the grid uses 1px rows and
 * `gap` pixels between items.
 */
export function masonrySpan(height: number, gap: number): number {
  return Math.max(1, Math.ceil(height + gap));
}

/**
 * Lays out its children in columns of uneven height, packing each item into
 * the first column with room. Items keep their DOM order, so keyboard and
 * screen reader order follow the rows left to right.
 */
@Component({
  selector: 'el-masonry',
  templateUrl: './masonry.html',
  styleUrl: './masonry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-masonry',
    '[style.column-gap]': 'gapCss()',
    '[style.grid-template-columns]': 'templateColumns()',
  },
})
export class ElMasonry {
  /** Fixed number of columns. Ignored when `minColumnWidth` is set. */
  readonly columns = input(3, { transform: numberAttribute });
  /** Fit as many columns of at least this width as the container allows, e.g. `'14rem'`. */
  readonly minColumnWidth = input<string>();
  /** Space between items, in both directions, as an `--el-space-*` step. */
  readonly gap = input<ElMasonryGap>('4');

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly gapCss = computed(() => {
    const gap = this.gap();
    return gap === '0' ? '0' : `var(--el-space-${gap})`;
  });

  protected readonly templateColumns = computed(() => {
    const min = this.minColumnWidth()?.trim();
    if (min) {
      return `repeat(auto-fill, minmax(min(${min}, 100%), 1fr))`;
    }
    const cols = Math.max(1, Math.floor(this.columns()) || 1);
    return `repeat(${cols}, minmax(0, 1fr))`;
  });

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private resize: ResizeObserver | null = null;
  private mutations: MutationObserver | null = null;

  constructor() {
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      this.resize = new ResizeObserver((entries) => {
        // Width changes re-wrap text, so every observed item reports its new
        // height here; only the changed items are re-spanned.
        const gap = this.gapPx();
        for (const entry of entries) {
          this.applySpan(entry.target as HTMLElement, gap);
        }
      });
      this.observeChildren();
      this.mutations = new MutationObserver(() => this.observeChildren());
      this.mutations.observe(this.host, { childList: true });
    });

    // A new gap changes every span, even when no item changed size.
    effect(() => {
      this.gapCss();
      queueMicrotask(() => this.relayout());
    });

    inject(DestroyRef).onDestroy(() => {
      this.resize?.disconnect();
      this.mutations?.disconnect();
    });
  }

  /** Recomputes every item's span. Call after changing item content that the browser cannot observe. */
  relayout(): void {
    // Spans come from measured heights, so there is nothing to do when rendering on a server.
    if (!this.browser) {
      return;
    }
    const gap = this.gapPx();
    for (const item of this.items()) {
      this.applySpan(item, gap);
    }
  }

  private observeChildren(): void {
    if (!this.resize) {
      return;
    }
    this.resize.disconnect();
    for (const item of this.items()) {
      this.resize.observe(item);
    }
  }

  private items(): HTMLElement[] {
    return Array.from(this.host.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
  }

  private gapPx(): number {
    return parseFloat(getComputedStyle(this.host).columnGap) || 0;
  }

  private applySpan(item: HTMLElement, gap: number): void {
    const height = item.getBoundingClientRect().height;
    item.style.gridRowEnd = `span ${masonrySpan(height, gap)}`;
  }
}
