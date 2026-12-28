import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  Injector,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ElButton } from '../button/button';
import { ElDialog } from '../dialog/dialog';
import { ElIcon } from '../icon/icon';
import { elIconWarning, elIconCheck } from '../icon/icons';
import { ElProgress } from '../progress/progress';

let nextQuestionnaireId = 0;

/** One choice of a `single` or `multiple` question. */
export interface ElQuestionOption {
  readonly value: string;
  readonly label: string;
}

/** One step of the questionnaire. */
export interface ElQuestion {
  /** Key of the answer in `value`. */
  readonly id: string;
  /** The question, shown as the step's legend. */
  readonly question: string;
  /** `single`: one option. `multiple`: any number. `text`: free text. */
  readonly type: 'single' | 'multiple' | 'text';
  /** The choices of a `single` or `multiple` question. Number keys 1 to 9 pick them. */
  readonly options?: readonly ElQuestionOption[];
  /** The question must be answered: no Skip, and Next shows `requiredText` until it is. */
  readonly required?: boolean;
  /** A line under the question. */
  readonly description?: string;
  /** Placeholder of a `text` question. */
  readonly placeholder?: string;
  /** Message when a required question has no answer. Defaults to the questionnaire's text. */
  readonly requiredText?: string;
  /** A `text` question takes line breaks: Enter adds a line and Ctrl or Cmd + Enter goes on. */
  readonly multiline?: boolean;
}

/** An answer: the option value, the option values, the text, or `null` when skipped. */
export type ElQuestionAnswer = string | readonly string[] | null;

/** All answers so far, by question `id`. */
export type ElQuestionnaireValue = Readonly<Record<string, ElQuestionAnswer>>;

/** `inline`: in the page. `card`: in a bordered box. `dialog`: in an `el-dialog`. */
export type ElQuestionnaireLayout = 'inline' | 'card' | 'dialog';

/** Sent by `answer` each time a step is answered or skipped. */
export interface ElQuestionnaireAnswerEvent {
  readonly id: string;
  readonly value: ElQuestionAnswer;
  readonly skipped: boolean;
}

/** An error from Angular signal forms. */
export interface ElQuestionnaireError {
  readonly kind: string;
  readonly message?: string;
}

/** Fills `{current}` and `{total}`. */
export function elQuestionnaireProgress(
  template: string,
  current: number,
  total: number,
): string {
  return template
    .replace(/\{current\}/g, String(current))
    .replace(/\{total\}/g, String(total));
}

/** True when the answer counts as given: a non-empty option list or text that is not blank. */
export function elQuestionAnswered(
  answer: ElQuestionAnswer | undefined,
): boolean {
  if (answer === null || answer === undefined) {
    return false;
  }
  return typeof answer === 'string' ? answer.trim() !== '' : answer.length > 0;
}

/**
 * Asks one question at a time: one option, several options or free text, with Back, Skip
 * for questions that are not required, and a message when a required one has no answer.
 * Number keys pick options, Enter goes on and Shift + Enter goes back.
 *
 * `value` is a `model()` keyed by question `id`, so it works with signal, reactive and
 * template-driven forms.
 *
 * ```html
 * <el-questionnaire [steps]="steps" [(value)]="answers" (complete)="save($event)" />
 * ```
 */
@Component({
  selector: 'el-questionnaire',
  imports: [ElButton, ElDialog, ElIcon, ElProgress, NgTemplateOutlet],
  templateUrl: './questionnaire.html',
  styleUrl: './questionnaire.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-questionnaire',
    '[class.el-questionnaire--card]': "layout() === 'card'",
    '[class.el-questionnaire--dialog]': "layout() === 'dialog'",
    '[class.el-questionnaire--disabled]': 'disabled()',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElQuestionnaire {
  readonly steps = input<readonly ElQuestion[]>([]);
  /** The answers, by question `id`. Two-way with `[(value)]`. */
  readonly value = model<ElQuestionnaireValue>({});
  /** The question shown, from 0. Two-way with `[(step)]`. */
  readonly step = model(0);
  readonly layout = input<ElQuestionnaireLayout>('card');
  /** With `layout="dialog"`: the dialog is open. Two-way with `[(open)]`. */
  readonly open = model(false);
  /** With `layout="dialog"`: its title. */
  readonly dialogTitle = input('A few questions');

  readonly disabled = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the questionnaire at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: an answer was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; their messages show under the current question. */
  readonly errors = input<readonly ElQuestionnaireError[]>([]);

  /** `{current}` and `{total}` are filled in. */
  readonly progressLabel = input('Question {current} of {total}');
  readonly nextLabel = input('Next');
  readonly backLabel = input('Back');
  readonly skipLabel = input('Skip');
  /** Label of Next on the last question. */
  readonly finishLabel = input('Finish');
  /** Shown when a required `single` or `multiple` question has no answer, unless it has its own. */
  readonly requiredText = input('Choose an answer to go on.');
  /** Shown when a required `text` question is empty, unless it has its own. */
  readonly textRequiredText = input('Write an answer to go on.');
  /** The keys line beside Next. `{count}` is the number of options. Empty hides it. */
  readonly keysHint = input('1–{count} pick · Enter next · Shift+Enter back');
  /** Shown after the last question. */
  readonly doneText = input('Thanks, that is everything.');
  /** Button on the done screen that goes back to the first question. */
  readonly reviewLabel = input('Change answers');

  /** One step was answered or skipped. */
  readonly answer = output<ElQuestionnaireAnswerEvent>();
  /** The last step was answered or skipped. Carries all answers. */
  readonly complete = output<ElQuestionnaireValue>();
  /** Focus left the questionnaire, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly checkIcon = elIconCheck;
  protected readonly alertIcon = elIconWarning;
  protected readonly id = `el-questionnaire-${nextQuestionnaireId++}`;
  protected readonly legendId = `${this.id}-legend`;
  protected readonly errorId = `${this.id}-error`;
  protected readonly descriptionId = `${this.id}-description`;

  /** After the last step. */
  protected readonly done = signal(false);
  /** Next was pressed on a required step with no answer. */
  protected readonly attempted = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly legend = viewChild<ElementRef<HTMLElement>>('legend');

  protected readonly index = computed(() =>
    Math.min(Math.max(this.step(), 0), Math.max(this.steps().length - 1, 0)),
  );
  protected readonly current = computed<ElQuestion | null>(
    () => this.steps()[this.index()] ?? null,
  );
  protected readonly total = computed(() => this.steps().length);
  protected readonly isLast = computed(() => this.index() >= this.total() - 1);
  protected readonly progressText = computed(() =>
    elQuestionnaireProgress(
      this.progressLabel(),
      this.index() + 1,
      this.total(),
    ),
  );
  /** Share of the bar: question 2 of 4 fills half. */
  protected readonly progress = computed(() =>
    this.done() || !this.total()
      ? 100
      : Math.round(((this.index() + 1) / this.total()) * 100),
  );
  protected readonly currentAnswer = computed(() => {
    const question = this.current();
    return question ? ((this.value() ?? {})[question.id] ?? null) : null;
  });
  protected readonly missing = computed(() => {
    const question = this.current();
    return !!question?.required && !elQuestionAnswered(this.currentAnswer());
  });
  protected readonly errorText = computed(() => {
    const question = this.current();
    if (this.attempted() && this.missing()) {
      return (
        question?.requiredText ||
        (question?.type === 'text'
          ? this.textRequiredText()
          : this.requiredText())
      );
    }
    if (this.touched() && this.invalid()) {
      return this.errors().find((error) => error.message)?.message ?? '';
    }
    return '';
  });
  protected readonly hint = computed(() => {
    const question = this.current();
    const count =
      question?.type === 'text' ? 0 : (question?.options?.length ?? 0);
    const template = this.keysHint();
    if (!template) {
      return '';
    }
    return count
      ? template.replace(/\{count\}/g, String(Math.min(count, 9)))
      : template.replace(/^[^·]*·\s*/, '');
  });

  /** The text of a `text` step, or `''`. */
  protected readonly text = computed(() => {
    const answer = this.currentAnswer();
    return typeof answer === 'string' ? answer : '';
  });

  protected isChecked(option: ElQuestionOption): boolean {
    const answer = this.currentAnswer();
    return Array.isArray(answer)
      ? answer.includes(option.value)
      : answer === option.value;
  }

  protected pick(option: ElQuestionOption): void {
    const question = this.current();
    if (!question || this.disabled()) {
      return;
    }
    if (question.type === 'multiple') {
      const answer = this.currentAnswer();
      const list = Array.isArray(answer) ? answer : [];
      this.setAnswer(
        question.id,
        list.includes(option.value)
          ? list.filter((value) => value !== option.value)
          : [...list, option.value],
      );
    } else {
      this.setAnswer(question.id, option.value);
    }
  }

  protected onText(event: Event): void {
    const question = this.current();
    if (question) {
      this.setAnswer(question.id, (event.target as HTMLTextAreaElement).value);
    }
  }

  protected next(): void {
    const question = this.current();
    if (!question || this.disabled()) {
      return;
    }
    if (this.missing()) {
      this.attempted.set(true);
      return;
    }
    const value = this.currentAnswer();
    this.answer.emit({ id: question.id, value, skipped: false });
    this.advance();
  }

  protected skip(): void {
    const question = this.current();
    if (!question || question.required || this.disabled()) {
      return;
    }
    this.setAnswer(question.id, null);
    this.answer.emit({ id: question.id, value: null, skipped: true });
    this.advance();
  }

  protected back(): void {
    if (this.disabled()) {
      return;
    }
    if (this.done()) {
      this.done.set(false);
    } else if (this.index() > 0) {
      this.step.set(this.index() - 1);
    } else {
      return;
    }
    this.attempted.set(false);
    this.focusLegend();
  }

  protected review(): void {
    this.done.set(false);
    this.attempted.set(false);
    this.step.set(0);
    this.focusLegend();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (
      this.disabled() ||
      this.done() ||
      event.isComposing ||
      event.keyCode === 229
    ) {
      return;
    }
    const question = this.current();
    if (!question) {
      return;
    }
    const target = event.target as HTMLElement;
    const inText = target.tagName === 'TEXTAREA';
    const inButton = target.tagName === 'BUTTON';

    if (event.key === 'Enter') {
      if (event.altKey) {
        return;
      }
      if (inText && question.multiline && !(event.ctrlKey || event.metaKey)) {
        return;
      }
      if (inButton && !event.shiftKey) {
        // A focused button does its own job on Enter.
        return;
      }
      event.preventDefault();
      if (event.shiftKey) {
        this.back();
      } else {
        this.next();
      }
      return;
    }

    if (
      !inText &&
      /^[1-9]$/.test(event.key) &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const option = question.options?.[Number(event.key) - 1];
      if (question.type !== 'text' && option) {
        event.preventDefault();
        this.pick(option);
        this.focusOption(Number(event.key) - 1);
      }
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }

  private setAnswer(id: string, answer: ElQuestionAnswer): void {
    this.value.update((value) => ({ ...(value ?? {}), [id]: answer }));
  }

  private advance(): void {
    this.attempted.set(false);
    if (this.isLast()) {
      this.done.set(true);
      this.complete.emit(this.value());
    } else {
      this.step.set(this.index() + 1);
    }
    this.focusLegend();
  }

  private focusLegend(): void {
    afterNextRender(() => this.legend()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  private focusOption(index: number): void {
    const inputs = this.host.nativeElement.querySelectorAll<HTMLInputElement>(
      '.el-questionnaire__option-input',
    );
    inputs[index]?.focus();
  }
}
