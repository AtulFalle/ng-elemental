import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElBadge, type ElBadgeColor } from '../badge/badge';
import { ElButton } from '../button/button';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown, elIconZap } from '../icon/icons';
import { ElLoader } from '../loader/loader';
import { formatTraceDuration } from '../trace/trace-step';

export type ElToolCallState =
  | 'pending'
  | 'awaiting-approval'
  | 'running'
  | 'done'
  | 'error'
  | 'denied';

/** Words for each state, in the badge and the announcement. Pass your own to translate. */
export type ElToolCallStateLabels = Readonly<Record<ElToolCallState, string>>;

export const EL_TOOL_CALL_STATE_LABELS: ElToolCallStateLabels = {
  pending: 'Pending',
  'awaiting-approval': 'Needs approval',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
  denied: 'Denied',
};

const STATE_COLOR: Record<ElToolCallState, ElBadgeColor> = {
  pending: 'neutral',
  'awaiting-approval': 'warning',
  running: 'info',
  done: 'success',
  error: 'error',
  denied: 'neutral',
};

/** Marks what the tool was called with, usually an `el-code-block` of JSON. */
@Directive({ selector: '[elToolCallInput]' })
export class ElToolCallInput {}

/** Marks what the tool returned, or the error. */
@Directive({ selector: '[elToolCallOutput]' })
export class ElToolCallOutput {}

let nextId = 0;

/**
 * A tool the agent calls: its name, state, input and output. In `awaiting-approval` it shows
 * Approve and Deny, with an optional reason. The card is open while the call is in progress
 * and folds once when it is done; the reader can open it again.
 */
@Component({
  selector: 'el-tool-call',
  imports: [ElBadge, ElButton, ElIcon, ElLoader],
  templateUrl: './tool-call.html',
  styleUrl: './tool-call.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-tool-call',
    '[class.el-tool-call--open]': 'open()',
    '[class.el-tool-call--awaiting]': 'awaiting()',
    '[class.el-tool-call--error]': 'state() === "error"',
    '[attr.data-state]': 'state()',
  },
})
export class ElToolCall {
  /** The tool's name, such as `run_sql`. */
  readonly name = input.required<string>();
  readonly state = input<ElToolCallState>('pending');
  /** Milliseconds (shown as `1.4 s`) or your own text. */
  readonly duration = input<number | string | null>(null);
  /** Shows the input and output. Starts open unless the call is already done. */
  readonly open = model(false);
  /** Shows a reason field next to Approve and Deny. */
  readonly reason = input(false, { transform: booleanAttribute });
  /** Label of the reason field. */
  readonly reasonLabel = input('Reason (optional)');
  readonly approveLabel = input('Approve');
  readonly denyLabel = input('Deny');
  readonly stateLabels = input<ElToolCallStateLabels>(EL_TOOL_CALL_STATE_LABELS);

  /** The reader approved the call. Emits the reason, or an empty string. */
  readonly approve = output<string>();
  /** The reader denied the call. Emits the reason, or an empty string. */
  readonly deny = output<string>();

  private readonly injector = inject(Injector);
  private readonly header = viewChild.required<ElementRef<HTMLButtonElement>>('header');

  protected readonly chevronIcon = elIconChevronDown;
  protected readonly toolIcon = elIconZap;
  protected readonly id = `el-tool-call-${nextId++}`;
  protected readonly reasonText = signal('');
  /** Set on Approve or Deny, so the buttons go at once, before the app changes `state`. */
  protected readonly decided = signal(false);
  protected readonly announcement = signal('');
  private touched = false;

  protected readonly awaiting = computed(
    () => this.state() === 'awaiting-approval' && !this.decided(),
  );
  protected readonly stateText = computed(
    () => this.stateLabels()[this.state()] ?? EL_TOOL_CALL_STATE_LABELS[this.state()],
  );
  protected readonly stateColor = computed(() => STATE_COLOR[this.state()]);
  protected readonly durationText = computed(() =>
    formatTraceDuration(this.duration()),
  );

  constructor() {
    let previous: ElToolCallState | null = null;
    effect(() => {
      const state = this.state();
      untracked(() => {
        if (previous === null) {
          if (state !== 'done' && !this.open()) {
            this.open.set(true);
          }
        } else if (previous !== state) {
          this.decided.set(false);
          this.announcement.set(`${this.name()}: ${this.stateText()}`);
          if (state === 'done' && !this.touched) {
            this.open.set(false);
          }
          if (state === 'awaiting-approval' && !this.open()) {
            this.open.set(true);
          }
        }
      });
      previous = state;
    });
  }

  protected toggle(): void {
    this.touched = true;
    this.open.update((value) => !value);
  }

  protected onReason(event: Event): void {
    this.reasonText.set((event.target as HTMLTextAreaElement).value);
  }

  protected decide(approved: boolean): void {
    const reason = this.reasonText().trim();
    this.decided.set(true);
    if (approved) {
      this.approve.emit(reason);
    } else {
      this.deny.emit(reason);
    }
    // The buttons are gone: keep focus on the card, not the page start.
    afterNextRender(() => this.header().nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
