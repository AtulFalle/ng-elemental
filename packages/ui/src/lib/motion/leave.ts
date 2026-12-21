import type { AnimationCallbackEvent } from '@angular/core';

/**
 * Body of an `(animate.leave)` listener for overlays. Makes the leaving element
 * `inert`, applies the exit (`start`, usually adding a class), waits for the
 * element's own animations and transitions, and then lets Angular remove it.
 * With nothing to wait for, the element goes right away.
 *
 * Resolves once the element may be removed. Do not wait for it before moving
 * focus: focus returns when the overlay closes, not when it has faded out.
 */
export async function elLeave(
  event: AnimationCallbackEvent,
  start: (element: HTMLElement) => void,
): Promise<void> {
  const element = event.target as HTMLElement;
  element.inert = true;
  start(element);
  const own = (element.getAnimations?.({ subtree: true }) ?? []).filter(
    ({ effect }) =>
      // Children may run endless animations of their own, such as a spinner.
      (effect as KeyframeEffect | null)?.target === element &&
      effect?.getComputedTiming().endTime !== Infinity,
  );
  if (own.length > 0) {
    await Promise.allSettled(own.map((animation) => animation.finished));
  }
  event.animationComplete();
}
