import { isPlatformBrowser } from '@angular/common';
import {
  assertInInjectionContext,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  PLATFORM_ID,
  signal,
  type Signal,
  untracked,
} from '@angular/core';
import { elInViewport } from './in-viewport';
import { ElMotion } from './reduced-motion';

export interface ElRafLoopOptions {
  /** Pause while this element is off-screen. Without it, only tab visibility pauses the loop. */
  readonly host?:
    ElementRef<Element> | Element | (() => Element | null | undefined);
  /** Start ticking right away (once the conditions allow). Default true. */
  readonly autoStart?: boolean;
  /**
   * Keep ticking under reduced motion. Default false: a loop is motion, so it
   * stops. Set it only for work that is not movement, such as sampling.
   */
  readonly ignoreReducedMotion?: boolean;
  /** Needed when called outside an injection context. */
  readonly injector?: Injector;
}

export interface ElRafLoop {
  start(): void;
  stop(): void;
  /** `start()` was called and `stop()` was not. */
  readonly running: Signal<boolean>;
  /** Frames are being delivered: running, on screen, tab visible, motion allowed. */
  readonly active: Signal<boolean>;
}

/**
 * Shared requestAnimationFrame loop. `tick(dt, t)` gets the milliseconds since
 * the previous frame and the total active time; paused time is not counted,
 * so an effect resumes where it stopped instead of jumping.
 *
 * Pauses when the host is off-screen, the tab is hidden, or `ElMotion.reduced()`
 * is true, and stops for good when the caller is destroyed. Does nothing on the
 * server.
 */
export function elRafLoop(
  tick: (dt: number, t: number) => void,
  options: ElRafLoopOptions = {},
): ElRafLoop {
  if (!options.injector) {
    assertInInjectionContext(elRafLoop);
  }
  const injector = options.injector ?? inject(Injector);
  const running = signal(options.autoStart ?? true);
  const browser = isPlatformBrowser(injector.get(PLATFORM_ID));
  const loop = {
    start: () => running.set(true),
    stop: () => running.set(false),
    running: running.asReadonly(),
  };
  if (!browser) {
    return { ...loop, active: signal(false).asReadonly() };
  }

  const document = injector.get(DOCUMENT);
  const motion = injector.get(ElMotion);
  const pageVisible = signal(document.visibilityState !== 'hidden');
  const onVisibility = () =>
    pageVisible.set(document.visibilityState !== 'hidden');
  document.addEventListener('visibilitychange', onVisibility);

  const onScreen = options.host
    ? elInViewport(options.host, { injector })
    : signal(true);

  const active = computed(
    () =>
      running() &&
      pageVisible() &&
      onScreen() &&
      (options.ignoreReducedMotion || !motion.reduced()),
  );

  let frame = 0;
  let last: number | null = null;
  let total = 0;
  const step = (now: number) => {
    const dt = last === null ? 0 : now - last;
    last = now;
    total += dt;
    tick(dt, total);
    frame = requestAnimationFrame(step);
  };
  const cancel = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  };

  const watcher = effect(
    () => {
      const on = active();
      untracked(() => {
        if (on && !frame) {
          frame = requestAnimationFrame(step);
        } else if (!on && frame) {
          cancel();
        }
      });
    },
    { injector },
  );

  injector.get(DestroyRef).onDestroy(() => {
    watcher.destroy();
    cancel();
    document.removeEventListener('visibilitychange', onVisibility);
  });

  return { ...loop, active };
}
