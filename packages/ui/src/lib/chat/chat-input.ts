import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { commandMatches } from '../command/command';
import { ElTooltip } from '../tooltip/tooltip';
import { elIconArrowUp, elIconPaperclip, elIconSquare } from '../icon/icons';

let nextChatInputId = 0;

/** Marks the files waiting to be sent, usually `el-attachment` items. Shown above the text. */
@Directive({ selector: '[elChatInputAttachments]' })
export class ElChatInputAttachments {}

/** Marks the model picker, usually `el-chat-model-picker`. Shown after the attach button. */
@Directive({ selector: '[elChatInputModel]' })
export class ElChatInputModel {}

/** A command offered when the text starts with `/`. */
export interface ElChatCommand {
  /** Typed after the slash, such as `refund` for `/refund`. No spaces. */
  readonly name: string;
  /** One line beside the name in the list. */
  readonly description?: string;
  /** More words that find it, such as `['money back']`. */
  readonly keywords?: readonly string[];
}

/** What a suggestion chip does: put its text in the field, or send it at once. */
export type ElChatSuggestionMode = 'fill' | 'send';

/** Where the command list opens. Above suits a box at the bottom of the screen. */
export type ElChatCommandListPosition = 'above' | 'below';

/** Marks extra buttons for the bar under the text, between the attach and send buttons. */
@Directive({ selector: '[elChatInputActions]' })
export class ElChatInputActions {}

/**
 * The box under a chat where a message is written. It grows with the text up
 * to `maxRows`. Enter sends and Shift + Enter adds a line, but never while an
 * input method is composing. While a reply is coming (`busy`), the send
 * button becomes a stop button.
 */
@Component({
  selector: 'el-chat-input',
  imports: [ElButton, ElTooltip],
  templateUrl: './chat-input.html',
  styleUrl: './chat-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chat-input',
    '[class.el-chat-input--disabled]': 'disabled()',
    '[class.el-chat-input--dragging]': 'dragging()',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'dragging.set(false)',
    '(drop)': 'onDrop($event)',
    '(click)': 'onBoxClick($event)',
  },
})
export class ElChatInput {
  /**
   * The text being written. Two-way with `[(value)]`; Angular forms can bind
   * to it too, as with `el-textarea`. Cleared after sending.
   */
  readonly value = model('');
  readonly placeholder = input('Write a message');
  /** Accessible name of the text field. */
  readonly ariaLabel = input('Message');
  /** Read by screen readers after the name: how to send. */
  readonly keyHint = input('Enter sends, Shift + Enter adds a line.');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** A reply is on its way: shows Stop instead of Send. Enter does not send meanwhile. */
  readonly busy = input(false, { transform: booleanAttribute });
  /** Lines the field grows to before it scrolls. */
  readonly maxRows = input(8, { transform: numberAttribute });
  /** Native maxlength. 0 means no limit. */
  readonly maxLength = input(0, { transform: numberAttribute });
  /** Shows the attach button and accepts dropped and pasted files. */
  readonly attachable = input(false, { transform: booleanAttribute });
  /** File types for the attach button, as in `<input type="file" accept>`. */
  readonly accept = input('');
  /** Allows sending with no text, e.g. when files are attached. */
  readonly allowEmpty = input(false, { transform: booleanAttribute });
  readonly sendLabel = input('Send');
  readonly stopLabel = input('Stop');
  readonly attachLabel = input('Attach files');

  /** Prompts shown as chips above the box, such as "Summarise this ticket". */
  readonly suggestions = input<readonly string[]>([]);
  /** `fill` puts a chip's text in the field to edit; `send` sends it at once. */
  readonly suggestionMode = input<ElChatSuggestionMode>('fill');
  /** Accessible name of the group of chips. */
  readonly suggestionsLabel = input('Suggestions');

  /**
   * Slash commands. Typing `/` at the start of the field opens a list of the
   * ones that match what follows; the arrow keys move and Enter or Tab picks.
   */
  readonly commands = input<readonly ElChatCommand[]>([]);
  readonly commandListPosition = input<ElChatCommandListPosition>('below');
  /** Accessible name of the command list. */
  readonly commandsLabel = input('Commands');
  /** Shown in the list when no command matches. Empty hides the list instead. */
  readonly noCommandsText = input('No matching commands');

  /** Tokens used so far. With `contextLimit` above 0, shows the context meter. */
  readonly contextUsed = input(0, { transform: numberAttribute });
  /** Tokens the model accepts. 0 hides the meter. */
  readonly contextLimit = input(0, { transform: numberAttribute });
  /** Text beside the ring. `{percent}` is replaced by the share used. */
  readonly contextText = input('{percent}% of context');
  /** Tooltip and accessible name. `{used}`, `{limit}` and `{percent}` are replaced. */
  readonly contextDetail = input('{used} of {limit} tokens used');
  /** Locale for the numbers in the meter. Defaults to the browser's. */
  readonly locale = input<string>();

  /** The trimmed text, when Enter or the send button is pressed. */
  readonly send = output<string>();
  /** The stop button or Escape was pressed while `busy`. */
  readonly stop = output<void>();
  /** Files chosen with the attach button, dropped on the box or pasted. */
  readonly attach = output<File[]>();
  /** Fires when focus leaves the field, so forms mark it touched. */
  readonly touch = output<void>();
  /** A suggestion chip was pressed. With `suggestionMode="send"`, `send` fires too. */
  readonly suggestion = output<string>();
  /** A slash command was picked. The field then holds `/name ` for its arguments. */
  readonly commandSelected = output<ElChatCommand>();

  protected readonly sendIcon = elIconArrowUp;
  protected readonly stopIcon = elIconSquare;
  protected readonly attachIcon = elIconPaperclip;
  protected readonly hasAttachments = contentChild(ElChatInputAttachments);
  private readonly uid = nextChatInputId++;
  protected readonly hintId = `el-chat-input-${this.uid}-hint`;
  protected readonly listId = `el-chat-input-${this.uid}-commands`;
  protected readonly optionId = (index: number) => `${this.listId}-${index}`;
  /** Index of the highlighted command. */
  protected readonly active = signal(0);
  /** The text the list was closed for with Escape; it stays shut until the text changes. */
  private readonly dismissedFor = signal<string | null>(null);

  /** What follows the slash, or null when the field is not a command in progress. */
  private readonly commandQuery = computed(() => {
    const match = /^\/(\S*)$/.exec(this.value());
    return match ? match[1] : null;
  });

  protected readonly matches = computed(() => {
    const query = this.commandQuery();
    if (query === null) {
      return [];
    }
    return this.commands().filter((command) =>
      commandMatches(
        [command.name, command.description ?? '', ...(command.keywords ?? [])].join(' '),
        query,
      ),
    );
  });

  protected readonly listOpen = computed(
    () =>
      this.commands().length > 0 &&
      !this.disabled() &&
      this.commandQuery() !== null &&
      this.dismissedFor() !== this.value() &&
      (this.matches().length > 0 || this.noCommandsText() !== ''),
  );

  protected readonly activeOptionId = computed(() =>
    this.listOpen() && this.matches().length ? this.optionId(this.active()) : null,
  );

  protected readonly showContext = computed(() => this.contextLimit() > 0);
  protected readonly contextPercent = computed(() => {
    const limit = this.contextLimit();
    if (limit <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, Math.round((this.contextUsed() / limit) * 100)));
  });
  /** Stroke length of the ring, out of 100. */
  protected readonly contextDash = computed(() => `${this.contextPercent()} 100`);
  protected readonly contextLevel = computed(() => {
    const percent = this.contextPercent();
    return percent >= 90 ? 'full' : percent >= 75 ? 'high' : 'normal';
  });
  protected readonly contextLabel = computed(() =>
    this.fillIn(this.contextText()),
  );
  protected readonly contextTitle = computed(() =>
    this.fillIn(this.contextDetail()),
  );
  protected readonly dragging = signal(false);

  protected readonly canSend = computed(
    () =>
      !this.disabled() &&
      !this.busy() &&
      (this.allowEmpty() || this.value().trim().length > 0),
  );

  private readonly field =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('field');
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('file');
  private readonly injector = inject(Injector);

  constructor() {
    // A new list starts at its first match.
    effect(() => {
      this.matches();
      this.active.set(0);
    });

    effect(() => {
      const value = this.value();
      this.maxRows();
      const el = this.field().nativeElement;
      if (el.value !== value) {
        el.value = value;
      }
      afterNextRender(() => this.fit(), { injector: this.injector });
    });
  }

  /** Focuses the text field. */
  focus(options?: FocusOptions): void {
    this.field().nativeElement.focus(options);
  }

  /** Sends the text now, as the send button does. Does nothing when `canSend` is false. */
  submit(): void {
    if (!this.canSend()) {
      return;
    }
    const text = this.value().trim();
    this.send.emit(text);
    this.value.set('');
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
    this.fit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    // An input method (Japanese, Chinese, Korean) uses Enter and the arrows to pick a word.
    // keyCode 229 covers browsers that fire keydown after compositionend.
    const composing = event.isComposing || event.keyCode === 229;
    if (this.listOpen() && !composing && this.onListKey(event)) {
      return;
    }
    if (event.key === 'Escape' && this.busy()) {
      event.preventDefault();
      this.stop.emit();
      return;
    }
    if (event.key !== 'Enter' || event.shiftKey || event.altKey) {
      return;
    }
    if (composing) {
      return;
    }
    event.preventDefault();
    this.submit();
  }

  /** Keys while the command list is open. Returns true when the key was handled. */
  private onListKey(event: KeyboardEvent): boolean {
    const count = this.matches().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        if (!count) {
          return false;
        }
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.active.update((index) => (index + step + count) % count);
        return true;
      }
      case 'Home':
      case 'End':
        if (!count || event.shiftKey) {
          return false;
        }
        event.preventDefault();
        this.active.set(event.key === 'Home' ? 0 : count - 1);
        return true;
      case 'Enter':
      case 'Tab':
        if (event.shiftKey || !count) {
          return false;
        }
        event.preventDefault();
        this.pickCommand(this.matches()[this.active()]);
        return true;
      case 'Escape':
        event.preventDefault();
        this.dismissedFor.set(this.value());
        return true;
      default:
        return false;
    }
  }

  protected pickCommand(command: ElChatCommand | undefined): void {
    if (!command) {
      return;
    }
    this.value.set(`/${command.name} `);
    this.commandSelected.emit(command);
    this.focus();
    afterNextRender(
      () => {
        const el = this.field().nativeElement;
        el.setSelectionRange(el.value.length, el.value.length);
      },
      { injector: this.injector },
    );
  }

  /** Keeps focus in the field when an option is pressed with the pointer. */
  protected keepFocus(event: Event): void {
    event.preventDefault();
  }

  protected onBlur(): void {
    this.dismissedFor.set(this.value());
    this.touch.emit();
  }

  protected pickSuggestion(text: string): void {
    if (this.disabled()) {
      return;
    }
    this.suggestion.emit(text);
    if (this.suggestionMode() === 'send' && !this.busy()) {
      this.send.emit(text);
      this.value.set('');
      return;
    }
    this.value.set(text);
    this.focus();
  }

  private fillIn(template: string): string {
    const numbers = new Intl.NumberFormat(this.locale());
    return template
      .replace('{used}', numbers.format(this.contextUsed()))
      .replace('{limit}', numbers.format(this.contextLimit()))
      .replace('{percent}', String(this.contextPercent()));
  }

  protected onPaste(event: ClipboardEvent): void {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (this.attachable() && !this.disabled() && files.length) {
      event.preventDefault();
      this.attach.emit(files);
    }
  }

  protected onDragOver(event: DragEvent): void {
    if (
      this.attachable() &&
      !this.disabled() &&
      event.dataTransfer?.types.includes('Files')
    ) {
      event.preventDefault();
      this.dragging.set(true);
    }
  }

  protected onDrop(event: DragEvent): void {
    this.dragging.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (this.attachable() && !this.disabled() && files.length) {
      event.preventDefault();
      this.attach.emit(files);
    }
  }

  protected openFiles(): void {
    this.fileInput()?.nativeElement.click();
  }

  protected onFiles(event: Event): void {
    const el = event.target as HTMLInputElement;
    const files = Array.from(el.files ?? []);
    el.value = '';
    if (files.length) {
      this.attach.emit(files);
    }
  }

  /** A click on the empty part of the box, such as the bar's spacer, focuses the field. */
  protected onBoxClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      this.disabled() ||
      !target?.matches(
        '.el-chat-input__box, .el-chat-input__bar, .el-chat-input__spacer, .el-chat-input__context',
      )
    ) {
      return;
    }
    this.focus();
  }

  protected onStop(): void {
    this.stop.emit();
    this.focus();
  }

  protected onSendClick(): void {
    this.submit();
    this.focus();
  }

  /** Grows the field with its text, up to `maxRows` lines. */
  private fit(): void {
    const el = this.field().nativeElement;
    if (!el.isConnected || typeof getComputedStyle === 'undefined') {
      return;
    }
    const style = getComputedStyle(el);
    const fontSize = parseFloat(style.fontSize) || 16;
    const line = parseFloat(style.lineHeight) || fontSize * 1.5;
    const padding =
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0);
    const max = Math.max(1, this.maxRows()) * line + padding;
    el.style.height = 'auto';
    const height = Math.min(el.scrollHeight, max);
    el.style.height = `${height}px`;
    el.style.overflowY = el.scrollHeight > max + 1 ? 'auto' : 'hidden';
  }
}
