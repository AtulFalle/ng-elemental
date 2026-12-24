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
import { elIconArrowUp, elIconPaperclip, elIconSquare } from '../icon/icons';

let nextChatInputId = 0;

/** Marks the files waiting to be sent, usually `el-attachment` items. Shown above the text. */
@Directive({ selector: '[elChatInputAttachments]' })
export class ElChatInputAttachments {}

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
  imports: [ElButton],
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

  /** The trimmed text, when Enter or the send button is pressed. */
  readonly send = output<string>();
  /** The stop button or Escape was pressed while `busy`. */
  readonly stop = output<void>();
  /** Files chosen with the attach button, dropped on the box or pasted. */
  readonly attach = output<File[]>();
  /** Fires when focus leaves the field, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly sendIcon = elIconArrowUp;
  protected readonly stopIcon = elIconSquare;
  protected readonly attachIcon = elIconPaperclip;
  protected readonly hasAttachments = contentChild(ElChatInputAttachments);
  protected readonly hintId = `el-chat-input-${nextChatInputId++}-hint`;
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
    if (event.key === 'Escape' && this.busy()) {
      event.preventDefault();
      this.stop.emit();
      return;
    }
    if (event.key !== 'Enter' || event.shiftKey || event.altKey) {
      return;
    }
    // An input method (Japanese, Chinese, Korean) uses Enter to pick a word.
    // keyCode 229 covers browsers that fire keydown after compositionend.
    if (event.isComposing || event.keyCode === 229) {
      return;
    }
    event.preventDefault();
    this.submit();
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
        '.el-chat-input__box, .el-chat-input__bar, .el-chat-input__spacer',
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
