import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { ElMotion, elInViewport } from '../motion/motion';

export type ElShinyTextVariant = 'shine' | 'gradient';

const ROLE = /^[a-z]+(-[a-z]+)*$/;

/**
 * Text with a light band sweeping across it (`shine`) or an animated
 * multi-colour fill (`gradient`). CSS only: the component sets custom
 * properties and classes, the stylesheet does the rest.
 *
 * The text stays real text. The animation stops off-screen, when `disabled`,
 * under reduced motion and on the server. `thinking` adds three dots that
 * appear in turn; they are drawn shapes, not text, so the clipped text fill
 * does not paint them.
 */
@Component({
  selector: 'el-shiny-text',
  template: `<ng-content />@if (thinking()) {<span class="el-shiny-text__dots" aria-hidden="true"
      ><span class="el-shiny-text__dot"></span><span class="el-shiny-text__dot"></span
      ><span class="el-shiny-text__dot"></span></span>}`,
  styleUrl: './shiny-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-shiny-text',
    '[class.el-shiny-text--shine]': 'variant() === "shine"',
    '[class.el-shiny-text--gradient]': 'variant() === "gradient"',
    '[class.el-shiny-text--still]': 'still()',
    '[class.el-shiny-text--thinking]': 'thinking()',
    '[class.el-shiny-text--paused]': '!visible()',
    '[style.--el-shiny-text-speed]': 'speed() + "s"',
    '[style.--el-shiny-text-colors]': 'gradientColors()',
  },
})
export class ElShinyText {
  readonly variant = input<ElShinyTextVariant>('shine');
  /** Seconds per cycle. */
  readonly speed = input(3);
  /**
   * Colour roles for `gradient`, mapped to `--el-color-<role>`: `primary`,
   * `info`, `success`, `warning`, `error`, `on-surface`… At least two.
   */
  readonly colors = input<readonly string[]>(['info', 'success', 'warning']);
  /**
   * Adds three dots after the text that appear in turn, for the wait before a
   * reply starts, such as "Thinking". The dots keep their width, so the text
   * never moves, and screen readers skip them.
   */
  readonly thinking = input(false, { transform: booleanAttribute });
  /** Show the static colours without animation. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly visible = elInViewport(this.host);
  protected readonly still = computed(
    () => this.disabled() || this.motion.reduced(),
  );

  /** `var(--el-color-a), var(--el-color-b), …, var(--el-color-a)` so the loop has no seam. */
  protected readonly gradientColors = computed(() => {
    const roles = this.colors().filter((role) => ROLE.test(role));
    if (roles.length < 2) {
      return null;
    }
    return [...roles, roles[0]]
      .map((role) => `var(--el-color-${role})`)
      .join(', ');
  });
}
