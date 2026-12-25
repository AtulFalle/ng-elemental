import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElMotion } from '@ng-elemental/ui/motion/motion';

const KEY = 'docs-motion';

/** The visitor's own choice to play animations, kept in this browser. */
export function storedMotionChoice(): 'never' | 'system' {
  try {
    return localStorage.getItem(KEY) === 'play' ? 'never' : 'system';
  } catch {
    return 'system';
  }
}

/**
 * Shown when the device asks for less motion. The site respects that, but its
 * subject is partly animation, so the visitor can choose to see it.
 */
@Component({
  selector: 'app-docs-motion-choice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  template: `
    @if (!inBrowser()) {
      <!-- Prerendered pages cannot know the device setting, so nothing is shown until the browser can. -->
    } @else if (playing()) {
      <p class="choice">
        Animations play here although your device asks for less motion.
        <el-button size="sm" variant="ghost" (click)="set(false)"
          >Stop them</el-button
        >
      </p>
    } @else if (motion.reduced()) {
      <p class="choice">
        Your device asks for less motion, so the animations rest.
        <el-button size="sm" variant="outline" (click)="set(true)"
          >Play them here</el-button
        >
      </p>
    }
  `,
  styles: `
    .choice {
      display: flex;
      flex-wrap: wrap;
      gap: var(--el-space-2) var(--el-space-3);
      align-items: center;
      justify-content: center;
      margin: 0;
      padding: var(--el-space-2) var(--el-space-4);
      border-block-end: var(--el-border-width) solid var(--docs-border);
      background: var(--docs-sidebar-bg);
      font-size: 0.875rem;
      line-height: 1.25rem;
      color: var(--docs-muted);
    }
  `,
})
export class DocsMotionChoice {
  protected readonly motion = inject(ElMotion);
  protected readonly inBrowser = signal(false);
  protected readonly playing = computed(
    () => this.motion.preference() === 'never',
  );

  constructor() {
    afterNextRender(() => this.inBrowser.set(true));
  }

  protected set(play: boolean): void {
    this.motion.setReducedMotion(play ? 'never' : 'system');
    try {
      if (play) {
        localStorage.setItem(KEY, 'play');
      } else {
        localStorage.removeItem(KEY);
      }
    } catch {
      // The choice then lasts until the page is reloaded.
    }
  }
}
