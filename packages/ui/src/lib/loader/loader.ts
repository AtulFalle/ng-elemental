import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { elInViewport, ElMotion } from '../motion/motion';

/**
 * `ring` turns an arc with a fading tail around a track. `dots` bounces three
 * dots in turn. `bars` swells a row of bars in a wave. `grid` lights a 5 × 5
 * grid in rings from the centre.
 */
export type ElLoaderVariant = 'ring' | 'dots' | 'bars' | 'grid';

/** `sm` is 16 px and fits in a line of text, `md` 32 px, `lg` 56 px. */
export type ElLoaderSize = 'sm' | 'md' | 'lg';

/** Colour roles the drawing can take; each maps to `--el-color-<role>`. */
export type ElLoaderColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

const ROLE = /^[a-z][a-z-]*$/;

/** Ring of each grid cell, counted from the centre of the 5 × 5 grid. */
const GRID_RINGS = Array.from({ length: 25 }, (_, i) =>
  Math.max(Math.abs((i % 5) - 2), Math.abs(Math.floor(i / 5) - 2)),
);

/**
 * Shows that something is happening when you do not know how long it takes.
 * Use `el-progress` when the amount is known and `el-skeleton` when the layout
 * is known.
 *
 * CSS only: the component sets classes and custom properties. The host is a
 * `role="status"` region whose text is `label`, so a changed label is
 * announced once and the loop never is. The drawing is `aria-hidden`. Off
 * screen the loop pauses; under reduced motion and on the server it shows one
 * still frame.
 */
@Component({
  selector: 'el-loader',
  templateUrl: './loader.html',
  styleUrl: './loader.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-loader',
    '[class]': 'hostClasses()',
    '[attr.role]': 'decorative() ? null : "status"',
    '[attr.aria-hidden]': 'decorative() ? "true" : null',
    '[style.--el-loader-color]': 'colorToken()',
    '[style.--el-loader-speed]': 'safeSpeed()',
  },
})
export class ElLoader {
  readonly variant = input<ElLoaderVariant>('ring');
  readonly size = input<ElLoaderSize>('md');
  /** Colour role. Unset uses `currentColor`. */
  readonly color = input<ElLoaderColor | undefined>(undefined);
  /** Multiplies the speed of the loop: 2 is twice as fast. */
  readonly speed = input(1, { transform: numberAttribute });
  /** What is loading. Read by screen readers, and shown with `showLabel`. */
  readonly label = input('Loading');
  /** Show the label next to (`sm`) or under (`md`, `lg`) the drawing. */
  readonly showLabel = input(false, { transform: booleanAttribute });
  /**
   * Drop the status role and the label, for a loader inside a control that
   * already announces its state, such as a busy button.
   */
  readonly decorative = input(false, { transform: booleanAttribute });

  private readonly motion = inject(ElMotion);
  private readonly visible = elInViewport(
    inject<ElementRef<HTMLElement>>(ElementRef),
  );

  protected readonly gridRings = GRID_RINGS;

  protected readonly still = computed(() => this.motion.reduced());

  protected readonly colorToken = computed(() => {
    const role = this.color();
    return role && ROLE.test(role) ? `var(--el-color-${role})` : null;
  });

  protected readonly safeSpeed = computed(() => {
    const speed = Number(this.speed());
    return Number.isFinite(speed) && speed > 0 ? speed : 1;
  });

  protected readonly hostClasses = computed(() =>
    [
      `el-loader--${this.variant()}`,
      `el-loader--${this.size()}`,
      this.showLabel() ? 'el-loader--labelled' : '',
      this.still() ? 'el-loader--still' : '',
      !this.still() && !this.visible() ? 'el-loader--paused' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
