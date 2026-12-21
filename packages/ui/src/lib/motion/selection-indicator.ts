import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  assertInInjectionContext,
  DestroyRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  type Signal,
  untracked,
} from '@angular/core';
import { ElMotion } from './reduced-motion';

/** `slide` moves one indicator between items; `instant` styles the selected item itself. */
export type ElIndicator = 'slide' | 'instant';

export interface ElSelectionIndicatorOptions {
  /** Positioned element that holds the items and the indicator. */
  readonly container: () => HTMLElement | null | undefined;
  /** Finds the selected item inside the container. */
  readonly selector: string;
  /** Read the signals that change the selection or the layout in here. */
  readonly track: () => unknown;
  readonly mode: () => ElIndicator;
  /** Needed when called outside an injection context. */
  readonly injector?: Injector;
}

/**
 * Measures the selected item and writes its box to `--el-indicator-x`, `-y`,
 * `-width` and `-height` on the container, relative to the container's padding
 * box. The container has `data-el-sliding` when the selection moved, and not
 * when something was resized, so only a new selection animates.
 *
 * The returned signal is true once there is a box to draw. Until then, on the
 * server, with `instant` and under reduced motion it is false: keep the
 * selected item's own style for those.
 */
export function elSelectionIndicator(
  options: ElSelectionIndicatorOptions,
): Signal<boolean> {
  if (!options.injector) {
    assertInInjectionContext(elSelectionIndicator);
  }
  const injector = options.injector ?? inject(Injector);
  const ready = signal(false);
  if (!isPlatformBrowser(injector.get(PLATFORM_ID))) {
    return ready.asReadonly();
  }
  const motion = injector.get(ElMotion);
  let current: HTMLElement | null = null;
  let last = '';
  let observer: ResizeObserver | null = null;

  const clear = () => {
    observer?.disconnect();
    current = null;
    last = '';
    ready.set(false);
  };

  const measure = (container: HTMLElement) => {
    const item = container.querySelector<HTMLElement>(options.selector);
    const box = item?.getBoundingClientRect();
    if (!item || !box?.width || !box.height) {
      // Nothing selected, or it sits in a collapsed group.
      clear();
      return;
    }
    const origin = container.getBoundingClientRect();
    const values = {
      x: box.left - origin.left - container.clientLeft + container.scrollLeft,
      y: box.top - origin.top - container.clientTop + container.scrollTop,
      width: box.width,
      height: box.height,
    };
    const next = Object.values(values)
      .map((value) => value.toFixed(2))
      .join();
    const moved = item !== current;
    if (moved) {
      container.toggleAttribute('data-el-sliding', current !== null);
      current = item;
      observer?.disconnect();
      observer?.observe(container);
      observer?.observe(item);
    } else if (next !== last) {
      container.removeAttribute('data-el-sliding');
    }
    if (next !== last) {
      last = next;
      for (const [name, value] of Object.entries(values)) {
        container.style.setProperty(
          `--el-indicator-${name}`,
          `${value.toFixed(2)}px`,
        );
      }
    }
    ready.set(true);
  };

  afterRenderEffect(
    () => {
      const container = options.container();
      const on = options.mode() === 'slide' && !motion.reduced();
      options.track();
      untracked(() => {
        if (!container || !on) {
          clear();
          return;
        }
        observer ??=
          typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(() => {
                const element = options.container();
                if (element && current) {
                  measure(element);
                }
              });
        measure(container);
      });
    },
    { injector },
  );
  injector.get(DestroyRef).onDestroy(() => observer?.disconnect());

  return ready.asReadonly();
}
