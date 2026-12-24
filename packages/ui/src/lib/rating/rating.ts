import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { elIconStar, elIconStarFilled } from '../icon/icons';

export type ElRatingSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElRatingError {
  readonly kind: string;
  readonly message?: string;
}

/**
 * How much of each of `max` icons is filled for `value`, from 0 to 1:
 * 3.4 out of 5 gives [1, 1, 1, 0.4, 0].
 */
export function ratingFills(value: number, max: number): number[] {
  const v = Number.isFinite(value) ? value : 0;
  return Array.from({ length: max }, (_, i) => Math.max(0, Math.min(1, v - i)));
}

/** Formats a rating for reading: at most one decimal, so 4.25 reads "4.3". */
export function formatRating(value: number): string {
  return String(Math.round((Number.isFinite(value) ? value : 0) * 10) / 10);
}

function fill(template: string, value: number, max: number): string {
  return template
    .split('{value}')
    .join(formatRating(value))
    .split('{max}')
    .join(String(max));
}

let nextRatingId = 0;

/**
 * Stars, or any icon, to read a score or to set one: product reviews,
 * feedback forms. Editable, it is a group of radio buttons with a label for
 * each value. Read-only, it is one image named with the value, and it shows
 * fractions such as 4.3.
 */
@Component({
  selector: 'el-rating',
  imports: [ElIcon],
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-rating',
    '[class.el-rating--sm]': "size() === 'sm'",
    '[class.el-rating--lg]': "size() === 'lg'",
    '[class.el-rating--readonly]': 'isReadOnly()',
    '[class.el-rating--disabled]': 'disabled()',
    '[class.el-rating--error]': 'showError()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElRating {
  /** The score. 0 means none yet. Two-way with `[(value)]`, and what Angular forms read and write. */
  readonly value = model(0);
  /** Number of icons, from 1 to 10. */
  readonly max = input(5, { transform: numberAttribute });
  /** Lets the user pick half steps: 0.5, 1, 1.5 and so on. */
  readonly allowHalf = input(false, { transform: booleanAttribute });
  /** Clicking the picked value again, or Space on it, sets the score back to 0. */
  readonly clearable = input(true, { transform: booleanAttribute });
  /** Shows the score as text after the icons, such as "4.3". */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Icon for an empty step. */
  readonly icon = input<ElIconSource>(elIconStar);
  /** Icon for a filled step. Use the filled form of `icon`, so a filled step differs in shape, not only colour. */
  readonly iconFilled = input<ElIconSource>(elIconStarFilled);
  readonly size = input<ElRatingSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the score as an image that cannot be changed. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElRatingError[]>([]);
  /** Name of the radio buttons. One is made up when empty. */
  readonly name = input('');
  /** Name of the group when there is no `el-field` label. */
  readonly ariaLabel = input('Rating');
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');
  /** Label of each radio button. `{value}` and `{max}` are filled in. */
  readonly itemLabel = input('{value} out of {max}');
  /** Name of the read-only image. */
  readonly readOnlyLabel = input('Rated {value} out of {max}');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly id = `el-rating-${nextRatingId++}`;

  /** The value under the pointer, shown instead of `value` while hovering. */
  protected readonly hovered = signal<number | null>(null);

  protected readonly count = computed(() =>
    Math.max(1, Math.min(10, Math.round(this.max()) || 5)),
  );
  protected readonly isReadOnly = computed(
    () => this.readOnly() || this.readonly(),
  );
  protected readonly groupName = computed(() => this.name() || this.id);
  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  /** The value clamped to 0…max, rounded to a step when it can be changed. */
  private readonly clamped = computed(() => {
    const v = Math.max(0, Math.min(this.count(), Number(this.value()) || 0));
    if (this.isReadOnly()) {
      return v;
    }
    const step = this.allowHalf() ? 2 : 1;
    return Math.round(v * step) / step;
  });

  protected readonly steps = computed(() => {
    const shown = this.isReadOnly()
      ? this.clamped()
      : (this.hovered() ?? this.clamped());
    const fills = ratingFills(shown, this.count());
    const max = this.count();
    return fills.map((fillRatio, i) => ({
      fill: fillRatio,
      half: i + 0.5,
      full: i + 1,
      halfLabel: fill(this.itemLabel(), i + 0.5, max),
      fullLabel: fill(this.itemLabel(), i + 1, max),
    }));
  });

  protected readonly valueText = computed(() => formatRating(this.clamped()));
  protected readonly imageLabel = computed(() =>
    fill(this.readOnlyLabel(), this.clamped(), this.count()),
  );
  protected readonly checked = computed(() => this.clamped());

  protected readonly labelledBy = computed(
    () => this.ariaLabelledby() || this.field?.labelId() || null,
  );
  protected readonly label = computed(() =>
    this.labelledBy() ? null : this.ariaLabel() || null,
  );
  protected readonly describedBy = computed(
    () =>
      [this.ariaDescribedby(), this.field?.describedBy() ?? '']
        .filter(Boolean)
        .join(' ') || null,
  );
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }
  }

  /** Focuses the picked radio button, or the first. Signal forms call this for the first invalid control. */
  focus(options?: FocusOptions): void {
    const inputs = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLInputElement>(
        '.el-rating__input',
      ),
    );
    (inputs.find((i) => i.checked) ?? inputs[0])?.focus(options);
  }

  protected onClick(step: number): void {
    if (this.disabled()) {
      return;
    }
    // A click runs before the change, so value() is still the old score here.
    if (this.clearable() && step === this.clamped()) {
      this.value.set(0);
      this.hovered.set(null);
    }
  }

  protected onChange(step: number): void {
    if (!this.disabled()) {
      this.value.set(step);
    }
  }

  protected onHover(step: number | null): void {
    if (!this.disabled()) {
      this.hovered.set(step);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }
}
