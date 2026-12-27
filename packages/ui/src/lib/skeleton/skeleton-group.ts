import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { elInViewport, ElMotion } from '../motion/motion';

/**
 * Wraps the skeletons of one surface, such as a card's avatar, lines and image.
 * With `sweep` (the default) one light band crosses the whole group in step,
 * instead of every bar running its own shimmer.
 *
 * The group animates one custom property that every bar inside reads, and
 * gives each bar its distance from the group's start edge, so the band lines
 * up across items at different positions. The distances are measured again
 * when the group resizes or its content changes. Right-to-left groups sweep
 * the other way. Off screen the sweep pauses; under reduced motion and on the
 * server the bars are flat.
 */
@Component({
  selector: 'el-skeleton-group',
  template: '<ng-content />',
  styleUrl: './skeleton-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-skeleton-group',
    '[class.el-skeleton-group--sweep]': 'sweep()',
    '[class.el-skeleton-group--still]': 'still()',
    '[class.el-skeleton-group--paused]': '!visible()',
  },
})
export class ElSkeletonGroup {
  /** One band crosses every skeleton in the group. `false` keeps each skeleton's own shimmer. */
  readonly sweep = input(true, { transform: booleanAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(ElMotion);
  protected readonly visible = elInViewport(this.host);
  protected readonly still = computed(() => this.motion.reduced());

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const element = this.host.nativeElement;
      let frame = 0;
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => this.measure());
      };
      schedule();
      const resize =
        typeof ResizeObserver === 'undefined'
          ? null
          : new ResizeObserver(schedule);
      resize?.observe(element);
      const mutation =
        typeof MutationObserver === 'undefined'
          ? null
          : new MutationObserver(schedule);
      mutation?.observe(element, { childList: true, subtree: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        resize?.disconnect();
        mutation?.disconnect();
      });
    });
  }

  /** Writes the group width and each bar's offset from the group's left edge. */
  private measure(): void {
    const element = this.host.nativeElement;
    const box = element.getBoundingClientRect();
    element.style.setProperty('--el-skeleton-group-width', `${box.width}px`);
    for (const bar of element.querySelectorAll<HTMLElement>(
      '.el-skeleton__bar',
    )) {
      const left = bar.getBoundingClientRect().left - box.left;
      bar.style.setProperty('--el-skeleton-offset', `${left}px`);
    }
  }
}
