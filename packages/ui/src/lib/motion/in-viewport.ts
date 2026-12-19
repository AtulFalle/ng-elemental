import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  assertInInjectionContext,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  type Signal,
} from '@angular/core';

export interface ElInViewportOptions {
  /** Share of the element that must be visible, 0–1. Default 0. */
  readonly threshold?: number;
  /** Grows or shrinks the viewport, as in IntersectionObserver. Default '0px'. */
  readonly rootMargin?: string;
  /** Stay true after the first time the element is seen, and stop observing. */
  readonly once?: boolean;
  /** Needed when called outside an injection context. */
  readonly injector?: Injector;
}

type ElementSource =
  ElementRef<Element> | Element | (() => Element | null | undefined);

function resolve(source: ElementSource): Element | null {
  if (typeof source === 'function') {
    return source() ?? null;
  }
  return source instanceof ElementRef ? source.nativeElement : source;
}

/**
 * Signal that is true while `element` is in the viewport. Observes only in the
 * browser, after the first render, and disconnects when the caller is
 * destroyed. On the server it stays false: read `ElMotion.reduced()` too, which
 * is true there, so the final state renders.
 *
 * Where IntersectionObserver is missing the signal turns true right away.
 */
export function elInViewport(
  element: ElementSource,
  options: ElInViewportOptions = {},
): Signal<boolean> {
  if (!options.injector) {
    assertInInjectionContext(elInViewport);
  }
  const injector = options.injector ?? inject(Injector);
  const visible = signal(false);
  if (!isPlatformBrowser(injector.get(PLATFORM_ID))) {
    return visible.asReadonly();
  }

  let observer: IntersectionObserver | null = null;
  let destroyed = false;
  injector.get(DestroyRef).onDestroy(() => {
    destroyed = true;
    observer?.disconnect();
  });

  afterNextRender(
    () => {
      const target = resolve(element);
      if (destroyed || !target) {
        return;
      }
      if (typeof IntersectionObserver === 'undefined') {
        visible.set(true);
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          const threshold = options.threshold ?? 0;
          const seen =
            entry.isIntersecting && entry.intersectionRatio >= threshold;
          visible.set(seen);
          if (seen && options.once) {
            observer?.disconnect();
            observer = null;
          }
        },
        {
          threshold: options.threshold ?? 0,
          rootMargin: options.rootMargin ?? '0px',
        },
      );
      observer.observe(target);
    },
    { injector },
  );

  return visible.asReadonly();
}
