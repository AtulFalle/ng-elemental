/**
 * One page scroll lock for every modal panel (dialog, sheet, drawer).
 *
 * Each open panel takes a lock and gives it back when it closes. The page
 * stops scrolling with the first lock and scrolls again after the last one,
 * whatever order the panels close in, and gets back the overflow it had
 * before.
 */
let locks = 0;
let previousOverflow = '';

export function elLockScroll(): void {
  if (typeof document === 'undefined') {
    return;
  }

  if (locks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  locks += 1;
}

export function elUnlockScroll(): void {
  if (typeof document === 'undefined' || locks === 0) {
    return;
  }

  locks -= 1;
  if (locks === 0) {
    document.body.style.overflow = previousOverflow;
  }
}
