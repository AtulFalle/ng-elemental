import { DestroyRef, inject } from '@angular/core';

/**
 * Timeouts for the button recipes. Cleared when the recipe is destroyed, and shortened to
 * 80 ms under `prefers-reduced-motion` so the state still changes without the wait.
 * Call from an injection context.
 */
export function recipeTimers(): (fn: () => void, ms: number) => void {
  const timeouts = new Set<ReturnType<typeof setTimeout>>();
  inject(DestroyRef).onDestroy(() => {
    for (const id of timeouts) {
      clearTimeout(id);
    }
    timeouts.clear();
  });

  return (fn, ms) => {
    const reduced =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = setTimeout(
      () => {
        timeouts.delete(id);
        fn();
      },
      reduced ? Math.min(ms, 80) : ms,
    );
    timeouts.add(id);
  };
}
