import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
  type OutputEmitterRef,
  type WritableSignal,
} from '@angular/core';
import { ElInput } from '../input/input';
import { isDayDisabled, pad2, readDateEntry, splitDateText } from '../calendar/date';

/** Which field row an entry came from. */
export type ElDateFieldsBound = 'date' | 'start' | 'end';

/** Text typed into a row that is not a date. */
export interface ElDateFieldsInvalid {
  readonly bound: ElDateFieldsBound;
  readonly text: string;
}

@Component({
  selector: 'el-date-fields',
  imports: [ElInput],
  templateUrl: './date-fields.html',
  styleUrl: './date-fields.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-date-fields',
    '[class.el-date-fields--range]': 'mode() === "range"',
    '[class.el-date-fields--disabled]': 'disabled()',
  },
})
export class ElDateFields {
  readonly mode = input<'single' | 'range'>('single');
  readonly date = input<Date | null>(null);
  readonly start = input<Date | null>(null);
  readonly end = input<Date | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** Text kept from an earlier entry that was not a date; shown instead of `date`. */
  readonly text = input<string | null>(null);
  readonly startText = input<string | null>(null);
  readonly endText = input<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly dateCommit = output<Date>();
  readonly startCommit = output<Date>();
  readonly endCommit = output<Date>();
  /** A row was left with text that is not a date, such as `31-02-2026`. */
  readonly entryInvalid = output<ElDateFieldsInvalid>();
  /** A row was left with all three fields empty. */
  readonly entryCleared = output<ElDateFieldsBound>();

  protected readonly dayField = linkedSignal(() =>
    this.seed(this.text(), this.date(), 'day'),
  );
  protected readonly monthField = linkedSignal(() =>
    this.seed(this.text(), this.date(), 'month'),
  );
  protected readonly yearField = linkedSignal(() =>
    this.seed(this.text(), this.date(), 'year'),
  );
  protected readonly startDayField = linkedSignal(() =>
    this.seed(this.startText(), this.start(), 'day'),
  );
  protected readonly startMonthField = linkedSignal(() =>
    this.seed(this.startText(), this.start(), 'month'),
  );
  protected readonly startYearField = linkedSignal(() =>
    this.seed(this.startText(), this.start(), 'year'),
  );
  protected readonly endDayField = linkedSignal(() =>
    this.seed(this.endText(), this.end(), 'day'),
  );
  protected readonly endMonthField = linkedSignal(() =>
    this.seed(this.endText(), this.end(), 'month'),
  );
  protected readonly endYearField = linkedSignal(() =>
    this.seed(this.endText(), this.end(), 'year'),
  );

  protected onSingleBlur(event: FocusEvent): void {
    this.commitBound(
      event,
      this.dayField,
      this.monthField,
      this.yearField,
      () => this.date(),
      this.dateCommit,
      'date',
    );
  }

  protected onStartBlur(event: FocusEvent): void {
    this.commitBound(
      event,
      this.startDayField,
      this.startMonthField,
      this.startYearField,
      () => this.start(),
      this.startCommit,
      'start',
    );
  }

  protected onEndBlur(event: FocusEvent): void {
    this.commitBound(
      event,
      this.endDayField,
      this.endMonthField,
      this.endYearField,
      () => this.end(),
      this.endCommit,
      'end',
    );
  }

  private seed(
    text: string | null,
    date: Date | null,
    part: 'day' | 'month' | 'year',
  ): string {
    if (text !== null) {
      const [day, month, year] = splitDateText(text);
      return part === 'day' ? day : part === 'month' ? month : year;
    }

    return this.part(date, part);
  }

  private part(date: Date | null, part: 'day' | 'month' | 'year'): string {
    if (!date) {
      return '';
    }

    if (part === 'day') {
      return pad2(date.getDate());
    }

    if (part === 'month') {
      return pad2(date.getMonth() + 1);
    }

    return String(date.getFullYear());
  }

  private commitBound(
    event: FocusEvent,
    day: WritableSignal<string>,
    month: WritableSignal<string>,
    year: WritableSignal<string>,
    source: () => Date | null,
    dest: OutputEmitterRef<Date>,
    bound: ElDateFieldsBound,
  ): void {
    if (this.focusMovedWithin(event) || this.disabled()) {
      return;
    }

    const entry = readDateEntry(day(), month(), year());
    if (entry.kind === 'empty') {
      this.entryCleared.emit(bound);
      return;
    }

    if (entry.kind === 'invalid') {
      // Keep what was typed: the picker reports it as an error, not as no date.
      this.entryInvalid.emit({ bound, text: entry.text });
      return;
    }

    const next = entry.date;
    if (isDayDisabled(next, this.min(), this.max())) {
      const current = source();
      day.set(this.part(current, 'day'));
      month.set(this.part(current, 'month'));
      year.set(this.part(current, 'year'));
      return;
    }

    dest.emit(next);
  }

  private focusMovedWithin(event: FocusEvent): boolean {
    const next = event.relatedTarget as Node | null;
    const current = event.currentTarget as HTMLElement | null;
    return Boolean(next && current?.contains(next));
  }
}
