import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import {
  ElCollapsible,
  ElCollapsibleContent,
  ElCollapsibleTrigger,
} from '../collapsible/collapsible';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';
import { ElShinyText } from '../shiny-text/shiny-text';

/** `Thought for 12 s`, or `Thought` without a duration. Replace it to translate. */
export function elReasoningDoneLabel(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return 'Thought';
  }
  if (seconds < 60) {
    return `Thought for ${Math.max(1, Math.round(seconds))} s`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return rest
    ? `Thought for ${minutes} min ${rest} s`
    : `Thought for ${minutes} min`;
}

/**
 * The model's reasoning. While `streaming` it is open, with a shimmering "Thinking"
 * title. When streaming ends it folds once to "Thought for 12 s", so the answer stays in
 * front, unless the reader opened or closed it on purpose. The reader can open it again.
 *
 * Screen readers hear the title and whether it is open; the streamed words are not read
 * out as they arrive.
 */
@Component({
  selector: 'el-reasoning',
  imports: [
    ElCollapsible,
    ElCollapsibleContent,
    ElCollapsibleTrigger,
    ElIcon,
    ElShinyText,
  ],
  templateUrl: './reasoning.html',
  styleUrl: './reasoning.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-reasoning',
    '[class.el-reasoning--streaming]': 'streaming()',
    '[class.el-reasoning--open]': 'open()',
  },
})
export class ElReasoning {
  /** The reasoning is still arriving. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Seconds the model spent thinking, for the folded title. */
  readonly duration = input<number | null>(null);
  /** Title while streaming. */
  readonly thinkingLabel = input('Thinking');
  /** Title once done. Empty uses `elReasoningDoneLabel(duration)`: "Thought for 12 s". */
  readonly doneLabel = input('');
  /** Open or closed, two-way with `[(open)]`. */
  readonly open = model(false);

  protected readonly chevronIcon = elIconChevronDown;
  /** The reader toggled it themselves, so streaming ending leaves it as it is. */
  private touched = false;
  /** Read out once when streaming ends. */
  protected readonly announcement = signal('');

  protected readonly title = computed(() =>
    this.streaming()
      ? this.thinkingLabel()
      : this.doneLabel() || elReasoningDoneLabel(this.duration()),
  );

  constructor() {
    let previous: boolean | null = null;
    effect(() => {
      const streaming = this.streaming();
      untracked(() => {
        if (streaming && previous !== true) {
          // A new stream starts open, whatever the reader did before.
          this.touched = false;
          this.open.set(true);
        } else if (!streaming && previous === true) {
          if (!this.touched) {
            this.open.set(false);
          }
          this.announcement.set(this.title());
        }
      });
      previous = streaming;
    });
  }

  protected onOpenChange(open: boolean): void {
    this.touched = true;
    this.open.set(open);
  }
}
