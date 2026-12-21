import {
  afterRenderEffect,
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  untracked,
} from '@angular/core';
import { ElButton } from '../button/button';
import { elIconX } from '../icon/icons';
import { elLeave, ElMotion } from '../motion/motion';

export type ElSnackbarColor = 'neutral' | 'success' | 'error' | 'warning' | 'info';
export type ElSnackbarPosition = 'bottom' | 'top';

@Component({
  selector: 'el-snackbar',
  imports: [ElButton],
  templateUrl: './snackbar.html',
  styleUrl: './snackbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-snackbar-host',
    '[attr.role]': 'liveRole()',
    '[attr.aria-live]': 'livePoliteness()',
    'aria-atomic': 'true',
  },
})
export class ElSnackbar {
  protected readonly closeIcon = elIconX;

  private readonly destroyRef = inject(DestroyRef);

  readonly open = model(false);
  readonly message = input('');
  readonly action = input('');
  readonly color = input<ElSnackbarColor>('neutral');
  readonly duration = input(4000, { transform: numberAttribute });
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly position = input<ElSnackbarPosition>('bottom');
  /** Slide and fade in and out. Off, it appears and disappears at once. */
  readonly animated = input(true, { transform: booleanAttribute });
  readonly actionClick = output<void>();
  /** The bar is out of the DOM. The service waits for it before it cleans up. @internal */
  readonly left = output<void>();

  /** Under reduced motion the bar only fades. */
  private readonly reduced = inject(ElMotion).reduced;

  private timer: ReturnType<typeof setTimeout> | null = null;

  protected readonly liveRole = computed(() =>
    this.color() === 'error' ? 'alert' : 'status',
  );

  protected readonly livePoliteness = computed(() =>
    this.color() === 'error' ? 'assertive' : 'polite',
  );

  protected readonly rootClass = computed(() => ({
    'el-snackbar': true,
    [`el-snackbar--${this.color()}`]: true,
    [`el-snackbar--${this.position()}`]: true,
    'el-snackbar--fade': this.reduced(),
    'el-snackbar--still': !this.animated(),
  }));

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());

    afterRenderEffect(() => {
      const isOpen = this.open();
      const duration = this.duration();
      untracked(() => this.syncTimer(isOpen, duration));
    });
  }

  protected onLeave(event: AnimationCallbackEvent): void {
    void elLeave(event, (bar) =>
      bar.classList.add('el-snackbar--leave'),
    ).then(() => this.left.emit());
  }

  protected onAction(): void {
    this.actionClick.emit();
    this.close();
  }

  close(): void {
    if (!this.open()) {
      return;
    }

    this.open.set(false);
  }

  private syncTimer(isOpen: boolean, duration: number): void {
    this.clearTimer();
    if (!isOpen || duration <= 0) {
      return;
    }

    this.timer = setTimeout(() => this.close(), duration);
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
