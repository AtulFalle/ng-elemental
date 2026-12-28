import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  inject,
  input,
  model,
  TemplateRef,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import {
  elIconCheck,
  elIconChevronDown,
  elIconX,
} from '../icon/icons';
import { ElLoader } from '../loader/loader';
import { ElShinyText } from '../shiny-text/shiny-text';
import {
  EL_TRACE,
  EL_TRACE_STATUS_LABELS,
  type ElTraceStatus,
} from './trace.token';

let nextId = 0;

/**
 * The detail of a step, rendered only while the step is open: text, an `el-code-block`,
 * an `el-markdown`, or an `el-trace` of nested steps.
 */
@Directive({ selector: 'ng-template[elTraceStepDetail]' })
export class ElTraceStepDetail {
  readonly template = inject(TemplateRef);
}

/** Shows `420 ms`, `1.4 s` or `2 min 5 s`. Strings are shown as they are. */
export function formatTraceDuration(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (!Number.isFinite(value) || value < 0) {
    return '';
  }
  if (value < 1000) {
    return `${Math.round(value)} ms`;
  }
  const seconds = value / 1000;
  if (seconds < 60) {
    return `${seconds < 10 ? seconds.toFixed(1).replace(/\.0$/, '') : Math.round(seconds)} s`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

/**
 * One step in an `el-trace`: a status marker, a label, an optional description and
 * duration. With an `elTraceStepDetail` template the label is a button that opens the
 * detail. Other content (a link, a button that opens a dialog) sits after the label.
 */
@Component({
  selector: 'el-trace-step',
  imports: [ElIcon, ElLoader, ElShinyText, NgTemplateOutlet],
  templateUrl: './trace-step.html',
  styleUrl: './trace-step.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    class: 'el-trace-step',
    '[class.el-trace-step--pending]': 'status() === "pending"',
    '[class.el-trace-step--running]': 'status() === "running"',
    '[class.el-trace-step--done]': 'status() === "done"',
    '[class.el-trace-step--error]': 'status() === "error"',
    '[class.el-trace-step--open]': 'open() && !!detail()',
  },
})
export class ElTraceStep {
  /** What the step does, such as "Search orders for #4821". */
  readonly label = input.required<string>();
  /** One line under the label, such as the query or the file. */
  readonly description = input('');
  readonly status = input<ElTraceStatus>('done');
  /** Shown before the label, such as a search or file icon. */
  readonly icon = input<ElIconSource>();
  /** Milliseconds (shown as `1.4 s`) or your own text. */
  readonly duration = input<number | string | null>(null);
  /** Shows the detail. Only steps with an `elTraceStepDetail` template open. */
  readonly open = model(false);

  private readonly trace = inject(EL_TRACE, { optional: true });
  protected readonly detail = contentChild(ElTraceStepDetail);
  protected readonly detailId = `el-trace-step-${nextId++}`;
  protected readonly checkIcon = elIconCheck;
  protected readonly errorIcon = elIconX;
  protected readonly chevronIcon = elIconChevronDown;

  protected readonly durationText = computed(() =>
    formatTraceDuration(this.duration()),
  );
  protected readonly statusText = computed(() =>
    this.trace
      ? this.trace.statusLabel(this.status())
      : EL_TRACE_STATUS_LABELS[this.status()],
  );

  constructor() {
    // Read a change out once. The first status is part of the page, not a change.
    let previous: ElTraceStatus | null = null;
    effect(() => {
      const status = this.status();
      const label = this.label();
      if (previous !== null && previous !== status && this.trace) {
        this.trace.announce(`${label}: ${this.trace.statusLabel(status)}`);
      }
      previous = status;
    });
  }

  toggle(): void {
    if (this.detail()) {
      this.open.update((value) => !value);
    }
  }
}
