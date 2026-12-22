import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

let nextFieldsetId = 0;

/**
 * A group of related fields or options under one legend, such as an address or a set of
 * checkboxes. A description and a group error are read when focus enters the group.
 */
@Component({
  selector: 'el-fieldset',
  templateUrl: './fieldset.html',
  styleUrl: './fieldset.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-fieldset',
  },
})
export class ElFieldset {
  /** The group's name, shown as its legend. */
  readonly legend = input.required<string>();
  /** A hint under the legend. */
  readonly description = input('');
  /** An error about the whole group, such as "Pick at least one day". */
  readonly error = input('');
  /** Disables every native control in the group. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the required mark after the legend. */
  readonly required = input(false, { transform: booleanAttribute });

  private readonly baseId = `el-fieldset-${nextFieldsetId++}`;
  protected readonly descriptionId = `${this.baseId}-description`;
  protected readonly errorId = `${this.baseId}-error`;

  protected readonly describedBy = computed(
    () =>
      [
        this.description() ? this.descriptionId : '',
        this.error() ? this.errorId : '',
      ]
        .filter(Boolean)
        .join(' ') || null,
  );
}
