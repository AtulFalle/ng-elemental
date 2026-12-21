import type { AnimationCallbackEvent } from '@angular/core';

/**
 * Plays the exit of an element that is about to be removed. Makes it `inert`,
 * frees its `id` for a panel that opens in the meantime, applies the exit
 * (`start`, usually adding a class) and waits for the element's own animations
 * and transitions. With nothing to wait for it resolves right away.
 *
 * Do not wait for it before moving focus: focus returns when the overlay
 * closes, not when it has faded out.
 */
export async function elLeaveElement(
  element: HTMLElement,
  start: (element: HTMLElement) => void,
): Promise<void> {
  element.inert = true;
  element.removeAttribute('id');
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
}

/** `elLeaveElement` as the body of an `(animate.leave)` listener; Angular removes the element afterwards. */
export async function elLeave(
  event: AnimationCallbackEvent,
  start: (element: HTMLElement) => void,
): Promise<void> {
  await elLeaveElement(event.target as HTMLElement, start);
  event.animationComplete();
}
