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
import { ElLoaderHalftone } from './loader-halftone';

/**
 * `ring` turns an arc with a fading tail around a track. `dots` bounces three
 * dots in turn. `bars` swells a row of bars in a wave. `grid` lights a 5 × 5
 * grid in rings from the centre. `orbit` sends two bodies round a still centre
 * on tilted paths. `infinity` runs a head with a fading tail along a figure of
 * eight. `hourglass` runs sand from the top half to the bottom, then turns
 * the glass over. `cradle` swings the outer balls of five in turn while the
 * middle three stay still. `cards` moves the front card of a stack of three to
 * the back as the next one steps forward. `halftone` draws a blob as a grid
 * of dots whose size follows a shape that drifts and changes outline.
 */
export type ElLoaderVariant =
  | 'ring'
  | 'dots'
  | 'bars'
  | 'grid'
  | 'orbit'
  | 'infinity'
  | 'hourglass'
  | 'cradle'
  | 'cards'
  | 'halftone';

/**
 * `loading` runs the look. `success` closes into a ring with a check, `error`
 * into a ring with a cross; the label changes to `successLabel` or
 * `errorLabel`.
 */
export type ElLoaderState = 'loading' | 'success' | 'error';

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
 * Figure of eight in a 100 × 100 box. The two lobes meet at the centre with the
 * same tangent, so a head passes through the crossing without a kink. The
 * `infinity` head and tail follow the same path with `offset-path` in the
 * stylesheet; keep the two in step.
 */
const INFINITY_PATH =
  'M 50 50 C 62 30 92 30 92 50 C 92 70 62 70 50 50 C 38 30 8 30 8 50 C 8 70 38 70 50 50 Z';

/** Head plus tail of `infinity`: index 0 is the head. */
const TAIL = Array.from({ length: 12 }, (_, i) => i);

/** Balls of `cradle`, from the start side; only the first and last swing. */
const CRADLE = [0, 1, 2, 3, 4];

/** Dots across the `halftone` grid at each size. */
const HALFTONE_CELLS: Record<ElLoaderSize, number> = { sm: 5, md: 8, lg: 11 };

/** Cards of `cards`, by their place in the stack at the start: 0 is in front. */
const CARDS = [0, 1, 2];

/**
 * Shows that something is happening when you do not know how long it takes.
 * Use `el-progress` when the amount is known and `el-skeleton` when the layout
 * is known.
 *
 * CSS only, except `halftone`, which draws on a canvas: the component sets
 * classes and custom properties. The host is a
 * `role="status"` region whose text is `label`, so a changed label is
 * announced once and the loop never is. The drawing is `aria-hidden`. Off
 * screen the loop pauses; under reduced motion and on the server it shows one
 * still frame.
 */
@Component({
  selector: 'el-loader',
  imports: [ElLoaderHalftone],
  templateUrl: './loader.html',
  styleUrls: ['./loader.scss', './loader-objects.scss', './loader-state.scss'],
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
  /** Finish as a check or a cross where the reader is already looking. */
  readonly state = input<ElLoaderState>('loading');
  /** Read, and shown with `showLabel`, when `state` is `success`. */
  readonly successLabel = input('Done');
  /** Read, and shown with `showLabel`, when `state` is `error`. */
  readonly errorLabel = input('Failed');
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
  protected readonly infinityPath = INFINITY_PATH;
  protected readonly tail = TAIL;
  protected readonly cradle = CRADLE;
  protected readonly cards = CARDS;

  protected readonly halftoneCells = computed(
    () => HALFTONE_CELLS[this.size()] ?? HALFTONE_CELLS.md,
  );

  /** The text of the status region: one change, one announcement. */
  protected readonly currentLabel = computed(() => {
    const state = this.state();
    return state === 'success'
      ? this.successLabel()
      : state === 'error'
        ? this.errorLabel()
        : this.label();
  });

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
      this.state() === 'success' ? 'el-loader--success' : '',
      this.state() === 'error' ? 'el-loader--error' : '',
      this.still() ? 'el-loader--still' : '',
      !this.still() && !this.visible() ? 'el-loader--paused' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
