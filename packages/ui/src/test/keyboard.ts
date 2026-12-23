import { type ComponentFixture } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

/** Presses keys with real keyboard events (Playwright), then lets Angular render. */
export async function press(
  fixture: ComponentFixture<unknown>,
  keys: string,
): Promise<void> {
  await userEvent.keyboard(keys);
  await settle(fixture);
}

/** Waits for change detection and `afterNextRender` callbacks such as moving focus. */
export async function settle(
  fixture: ComponentFixture<unknown>,
): Promise<void> {
  await fixture.whenStable();
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  await fixture.whenStable();
}

/** Text of the focused element, trimmed. */
export function focusedText(): string {
  return (document.activeElement?.textContent ?? '').trim();
}

/**
 * Moves the pointer to the bottom-right corner, so a list that opens under a resting
 * pointer does not get a pointerenter that changes the active option.
 */
export async function parkPointer(): Promise<void> {
  const corner = document.createElement('div');
  corner.style.cssText = 'position:fixed;right:0;bottom:0;width:4px;height:4px';
  document.body.appendChild(corner);
  await userEvent.hover(corner);
  corner.remove();
}
