import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { elIconCheck, elIconX } from '../icon/icons';

export type ElChipType = 'assist' | 'filter' | 'suggestion';
export type ElChipAppearance = 'outlined' | 'filled' | 'elevated';
export type ElChipColor = 'neutral' | 'success' | 'error' | 'warning' | 'info';

@Component({
  selector: 'el-chip',
  imports: [ElIcon],
  templateUrl: './chip.html',
  styleUrl: './chip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chip-host',
  },
})
export class ElChip {
  protected readonly closeIcon = elIconX;

  readonly type = input<ElChipType>('assist');
  readonly appearance = input<ElChipAppearance>('outlined');
  readonly color = input<ElChipColor>('neutral');
  /** Icon before the label. A selected filter chip shows a check instead. */
  readonly iconStart = input<ElIconSource>('');
  readonly selected = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input('Remove');
  readonly ariaLabel = input('');

  readonly clicked = output<void>();
  readonly removed = output<void>();

  protected readonly isFilter = computed(() => this.type() === 'filter');
  protected readonly isSelected = computed(
    () => this.isFilter() && this.selected(),
  );

  protected readonly startIcon = computed(() => {
    if (this.isSelected()) {
      return elIconCheck;
    }

    return this.iconStart() || null;
  });

  protected readonly surface = computed((): ElChipAppearance => {
    if (this.isFilter()) {
      return this.selected() ? 'filled' : 'outlined';
    }

    return this.appearance();
  });

  protected readonly chipModifiers = computed(() => ({
    'el-chip--assist': this.type() === 'assist',
    'el-chip--filter': this.type() === 'filter',
    'el-chip--suggestion': this.type() === 'suggestion',
    'el-chip--outlined': this.surface() === 'outlined',
    'el-chip--filled': this.surface() === 'filled',
    'el-chip--elevated': this.surface() === 'elevated',
    'el-chip--selected': this.isSelected(),
    'el-chip--disabled': this.disabled(),
    'el-chip--with-icon-start': !!this.startIcon(),
    [`el-chip--${this.color()}`]: this.color() !== 'neutral',
    // One class for every status colour, so the styles list each combination once.
    'el-chip--tone': this.color() !== 'neutral',
    // A status colour on a filled, elevated or selected chip, which all fill with the container colour.
    'el-chip--tone-solid':
      this.color() !== 'neutral' &&
      (this.surface() !== 'outlined' || this.isSelected()),
  }));

  protected onChipClick(): void {
    if (this.disabled()) {
      return;
    }

    if (this.isFilter()) {
      this.selected.update((value) => !value);
      return;
    }

    this.clicked.emit();
  }

  protected onRemoveClick(event: Event): void {
    event.stopPropagation();

    if (this.disabled()) {
      return;
    }

    this.removed.emit();
  }
}
