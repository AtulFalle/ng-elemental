import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';
import {
  EL_TRACE,
  EL_TRACE_STATUS_LABELS,
  type ElTraceContext,
  type ElTraceStatus,
  type ElTraceStatusLabels,
} from './trace.token';

export {
  EL_TRACE,
  EL_TRACE_STATUS_LABELS,
  type ElTraceContext,
  type ElTraceStatus,
  type ElTraceStatusLabels,
} from './trace.token';

let nextId = 0;

/**
 * The steps an agent takes, as a list of `el-trace-step`. With `summary`, the list folds
 * behind one line such as "Ran 6 steps in 14 s" that the reader can open.
 *
 * Status changes of its steps are read out once, through one polite live region. A trace
 * inside another trace (nested steps) hands its announcements to the outermost one.
 */
@Component({
  selector: 'el-trace',
  imports: [ElIcon],
  templateUrl: './trace.html',
  styleUrl: './trace.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_TRACE, useExisting: ElTrace }],
  host: {
    class: 'el-trace',
    '[class.el-trace--nested]': '!!parent',
    '[class.el-trace--collapsed]': 'folded()',
  },
})
export class ElTrace implements ElTraceContext {
  /** Names the list for screen readers, such as "Agent steps". */
  readonly ariaLabel = input('');
  /**
   * A line that folds the list behind it, such as "Ran 6 steps in 14 s". Without it the
   * list is always shown.
   */
  readonly summary = input('');
  /** Folds the list behind `summary`. Has no effect without a summary. */
  readonly collapsed = model(false);
  /** Words for each status, read out with the step's label. */
  readonly statusLabels = input<ElTraceStatusLabels>(EL_TRACE_STATUS_LABELS);

  protected readonly parent = inject(EL_TRACE, { optional: true, skipSelf: true });
  protected readonly chevronIcon = elIconChevronDown;
  protected readonly listId = `el-trace-${nextId++}`;
  protected readonly message = signal('');
  protected readonly folded = computed(() => !!this.summary() && this.collapsed());

  announce(message: string): void {
    if (this.parent) {
      this.parent.announce(message);
      return;
    }
    // The same words twice in a row are not read again by every screen reader, so the
    // region is cleared first when they repeat.
    if (this.message() === message) {
      this.message.set('');
      queueMicrotask(() => this.message.set(message));
      return;
    }
    this.message.set(message);
  }

  statusLabel(status: ElTraceStatus): string {
    return this.statusLabels()[status] ?? EL_TRACE_STATUS_LABELS[status];
  }

  toggle(): void {
    this.collapsed.update((value) => !value);
  }
}
