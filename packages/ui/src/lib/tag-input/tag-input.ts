import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElChip } from '../chip/chip';
import { EL_FIELD } from '../field/field.token';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElTagInputError {
  readonly kind: string;
  readonly message?: string;
}

/**
 * Checks a tag before it is added. Return `true` to add it, or a short reason such as
 * "Use a work email address." to leave it in the box. The reason is read out.
 */
export type ElTagValidator = (
  tag: string,
  tags: readonly string[],
) => true | string;

/** Why a tag was not added. */
export type ElTagRejectReason = 'duplicate' | 'max' | 'invalid';

export interface ElTagRejected {
  readonly tag: string;
  readonly reason: ElTagRejectReason;
  /** The text read out: the validator's reason, or the duplicate or max message. */
  readonly message: string;
}

/**
 * Splits typed or pasted text into tags: commas, semicolons, tabs and new lines
 * separate them, spaces around each tag are dropped and empty ones are skipped.
 */
export function splitTags(text: string): string[] {
  return text
    .split(/[,;\t\r\n]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

/** Fills `{tag}` and `{max}` in a message. */
function fill(message: string, tag: string, max: number): string {
  return message.split('{tag}').join(tag).split('{max}').join(String(max));
}

let nextTagInputId = 0;

/**
 * Several short values in one field, such as email recipients, labels or skills.
 * Enter, a comma or paste adds a tag; Backspace in the empty box removes the last
 * one. Tags are `el-chip`s; the arrow keys move between them and Delete removes the
 * focused one.
 */
@Component({
  selector: 'el-tag-input',
  imports: [ElChip],
  templateUrl: './tag-input.html',
  styleUrl: './tag-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-tag-input',
    '[class.el-tag-input--disabled]': 'disabled()',
    '[class.el-tag-input--readonly]': 'isReadOnly()',
    '[class.el-tag-input--error]': 'showError()',
    '[class.el-tag-input--full]': 'isFull()',
  },
})
export class ElTagInput {
  /** The tags, in order. Two-way with `[(value)]`, and what Angular forms read and write. */
  readonly value = model<string[]>([]);
  /**
   * The tags, never null. Angular forms write null before the first value (`ngModel`) and on
   * `reset()` of a nullable `FormControl`.
   */
  protected readonly tags = computed<readonly string[]>(() => this.value() ?? []);
  /** Most tags allowed. 0 means no limit. */
  readonly max = input(0, { transform: numberAttribute });
  /** Lets the same tag be added twice. Duplicates are found ignoring case. */
  readonly allowDuplicates = input(false, { transform: booleanAttribute });
  /** Checks each tag before it is added. */
  readonly validate = input<ElTagValidator | null>(null);
  /** Values offered while typing. Picking one adds it as a tag. */
  readonly suggestions = input<readonly string[]>([]);
  /** Adds what is left in the box when focus leaves the field. */
  readonly addOnBlur = input(true, { transform: booleanAttribute });
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElTagInputError[]>([]);
  readonly inputId = input('');
  readonly name = input('');
  /** Accessible name when there is no `el-field` label. */
  readonly ariaLabel = input('');
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Read out after a tag is added. `{tag}` is the tag. */
  readonly addedMessage = input('{tag} added');
  /** Read out after a tag is removed. */
  readonly removedMessage = input('{tag} removed');
  /** Read out when a tag is already in the list. */
  readonly duplicateMessage = input('{tag} is already added');
  /** Read out when the list is full. `{max}` is the limit. */
  readonly maxMessage = input('You can add up to {max}');
  /** Label of each tag's remove button. */
  readonly removeLabel = input('Remove {tag}');
  /** How to use the field, read with it by screen readers. */
  readonly instructions = input(
    'Press Enter or comma to add. Left arrow moves to the tags, Delete removes one.',
  );

  /** A tag was added by the user. */
  readonly added = output<string>();
  /** A tag was removed by the user. */
  readonly removed = output<string>();
  /** A tag was not added: a duplicate, the list is full, or `validate` said no. */
  readonly rejected = output<ElTagRejected>();
  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly id = `el-tag-input-${nextTagInputId++}`;

  protected readonly draft = signal('');
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(-1);
  protected readonly announcement = signal('');
  /** Tag that should get focus after the next render, or -1. */
  private readonly pendingFocus = signal(-1);

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || `${this.id}-control`,
  );
  protected readonly listboxId = `${this.id}-listbox`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly isReadOnly = computed(
    () => this.readOnly() || this.readonly(),
  );
  protected readonly locked = computed(
    () => this.disabled() || this.isReadOnly(),
  );
  protected readonly isFull = computed(
    () => this.max() > 0 && this.tags().length >= this.max(),
  );
  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );
  protected readonly describedBy = computed(
    () =>
      [
        this.ariaDescribedby(),
        this.field?.describedBy() ?? '',
        this.locked() ? '' : this.instructionsId,
      ]
        .filter(Boolean)
        .join(' ') || null,
  );
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );
  protected readonly labelledBy = computed(() => this.ariaLabelledby() || null);
  protected readonly label = computed(() =>
    this.ariaLabelledby() || this.field ? null : this.ariaLabel() || null,
  );

  /** Suggestions that match the draft and are not tags yet, at most eight. */
  protected readonly matches = computed(() => {
    const query = this.draft().trim().toLowerCase();
    const taken = new Set(
      this.allowDuplicates() ? [] : this.tags().map((t) => t.toLowerCase()),
    );
    return this.suggestions()
      .filter(
        (s) =>
          !taken.has(s.toLowerCase()) &&
          (!query || s.toLowerCase().includes(query)),
      )
      .slice(0, 8);
  });
  protected readonly hasSuggestions = computed(
    () => this.suggestions().length > 0,
  );
  protected readonly expanded = computed(
    () => this.open() && this.matches().length > 0 && !this.locked(),
  );
  protected readonly activeOptionId = computed(() =>
    this.expanded() && this.activeIndex() >= 0
      ? this.optionId(this.activeIndex())
      : null,
  );

  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }

    // The arrow keys reach the tags, so they leave the tab order: one tab stop for
    // the whole field. The chip renders its own buttons, so they are set here.
    afterRenderEffect(() => {
      this.tags();
      const buttons = this.host.nativeElement.querySelectorAll<HTMLElement>(
        '.el-tag-input__tag button',
      );
      for (const button of buttons) {
        button.tabIndex = -1;
      }
      const index = this.pendingFocus();
      if (index >= 0) {
        this.pendingFocus.set(-1);
        this.focusTag(index);
      }
    });
  }

  /** Focuses the text box. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  /** Adds tags as if the user typed them. Returns the tags that were added. */
  add(...tags: string[]): string[] {
    const added: string[] = [];
    let next = [...this.tags()];
    for (const tag of tags.map((t) => t.trim()).filter(Boolean)) {
      const reason = this.check(tag, next);
      if (reason) {
        this.rejected.emit({ tag, ...reason });
        this.announce(reason.message);
        continue;
      }
      next = [...next, tag];
      added.push(tag);
    }
    if (added.length) {
      this.value.set(next);
      for (const tag of added) {
        this.added.emit(tag);
      }
      this.announce(
        added
          .map((tag) => fill(this.addedMessage(), tag, this.max()))
          .join(', '),
      );
    }
    return added;
  }

  /** Removes the tag at `index`. */
  removeAt(index: number): void {
    const tags = this.tags();
    const tag = tags[index];
    if (tag === undefined || this.locked()) {
      return;
    }
    this.value.set(tags.filter((_, i) => i !== index));
    this.removed.emit(tag);
    this.announce(fill(this.removedMessage(), tag, this.max()));
  }

  protected removeLabelFor(tag: string): string {
    return fill(this.removeLabel(), tag, this.max());
  }

  protected onRemoveClick(index: number): void {
    this.removeAt(index);
    this.focus();
  }

  protected onFieldPointerDown(event: PointerEvent): void {
    // A press on the empty part of the field puts the caret in the box.
    if (event.target === event.currentTarget && !this.disabled()) {
      event.preventDefault();
      this.focus();
    }
  }

  protected onInput(): void {
    const el = this.inputRef().nativeElement;
    if (this.locked()) {
      el.value = this.draft();
      return;
    }
    const text = el.value;
    if (/[,;\r\n]/.test(text)) {
      // A comma, or a paste with several values: everything before the last
      // separator becomes tags, the rest stays in the box.
      const lastBreak = Math.max(
        text.lastIndexOf(','),
        text.lastIndexOf(';'),
        text.lastIndexOf('\n'),
      );
      const rest = text.slice(lastBreak + 1).trimStart();
      const rejected = this.addFromText(text.slice(0, lastBreak));
      this.setDraft([rejected, rest].filter(Boolean).join(', '));
    } else if (text !== text.trimStart()) {
      // The space typed after a comma does not start the next tag.
      this.setDraft(text.trimStart());
    } else {
      this.draft.set(text);
    }
    this.open.set(true);
    this.activeIndex.set(-1);
  }

  protected onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (this.locked() || !/[,;\t\r\n]/.test(text)) {
      return;
    }
    event.preventDefault();
    const rejected = this.addFromText(this.draft() + text);
    this.setDraft(rejected);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const el = this.inputRef().nativeElement;
    const matches = this.matches();
    switch (event.key) {
      case 'Enter': {
        if (event.isComposing) {
          return;
        }
        const picked = this.expanded()
          ? matches[this.activeIndex()]
          : undefined;
        if (picked !== undefined) {
          event.preventDefault();
          this.commit(picked);
        } else if (this.draft().trim()) {
          event.preventDefault();
          this.commit(this.draft());
        }
        return;
      }
      case 'Backspace':
        if (!this.draft() && el.selectionStart === 0 && el.selectionEnd === 0) {
          const last = this.tags().length - 1;
          if (last >= 0 && !this.locked()) {
            event.preventDefault();
            this.removeAt(last);
          }
        }
        return;
      case 'ArrowDown':
        if (this.hasSuggestions() && !this.locked()) {
          event.preventDefault();
          this.open.set(true);
          this.activeIndex.update((i) =>
            matches.length ? (i + 1) % matches.length : -1,
          );
        }
        return;
      case 'ArrowUp':
        if (this.expanded()) {
          event.preventDefault();
          this.activeIndex.update((i) => (i <= 0 ? matches.length - 1 : i - 1));
        }
        return;
      case 'Escape':
        if (this.expanded()) {
          event.preventDefault();
          this.open.set(false);
          this.activeIndex.set(-1);
        }
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home': {
        const towardTags =
          event.key === 'Home' ||
          event.key === (this.isRtl() ? 'ArrowRight' : 'ArrowLeft');
        if (
          towardTags &&
          this.tags().length &&
          el.selectionStart === 0 &&
          el.selectionEnd === 0
        ) {
          event.preventDefault();
          this.open.set(false);
          this.focusTag(event.key === 'Home' ? 0 : this.tags().length - 1);
        }
        return;
      }
    }
  }

  protected onTagKeydown(event: KeyboardEvent, index: number): void {
    const last = this.tags().length - 1;
    const back = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';
    const forward = this.isRtl() ? 'ArrowLeft' : 'ArrowRight';
    switch (event.key) {
      case back:
        event.preventDefault();
        this.focusTag(Math.max(0, index - 1));
        return;
      case forward:
        event.preventDefault();
        if (index >= last) {
          this.focus();
        } else {
          this.focusTag(index + 1);
        }
        return;
      case 'Home':
        event.preventDefault();
        this.focusTag(0);
        return;
      case 'End':
        event.preventDefault();
        this.focus();
        return;
      case 'Delete':
      case 'Backspace': {
        event.preventDefault();
        if (this.locked()) {
          return;
        }
        this.removeAt(index);
        const remaining = this.tags().length;
        if (!remaining) {
          this.focus();
        } else {
          // Backspace goes to the tag before, Delete stays on the one that moves up.
          const next =
            event.key === 'Backspace'
              ? Math.max(0, index - 1)
              : Math.min(index, remaining - 1);
          this.pendingFocus.set(next);
        }
        return;
      }
      case 'Escape':
        event.preventDefault();
        this.focus();
        return;
    }
    // Typing on a tag goes on in the box.
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      this.focus();
    }
  }

  protected onOptionPointerDown(event: PointerEvent, option: string): void {
    event.preventDefault();
    this.commit(option);
    this.focus();
  }

  protected onFocus(): void {
    if (this.hasSuggestions()) {
      this.open.set(true);
    }
  }

  protected onBlur(event: FocusEvent): void {
    this.open.set(false);
    this.activeIndex.set(-1);
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    if (this.addOnBlur() && this.draft().trim() && !this.locked()) {
      this.setDraft(this.addFromText(this.draft()));
    }
    this.touch.emit();
  }

  protected onTagBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }

  /** Adds `text` as one tag and clears the box, or keeps it there if it was refused. */
  private commit(text: string): void {
    const added = this.add(text);
    if (added.length) {
      this.setDraft('');
    }
    this.activeIndex.set(-1);
  }

  /** Adds every tag in `text`; returns the refused ones, joined, to keep in the box. */
  private addFromText(text: string): string {
    const tags = splitTags(text);
    const added = new Set(this.add(...tags));
    return tags.filter((t) => !added.has(t)).join(', ');
  }

  private setDraft(text: string): void {
    this.draft.set(text);
    const el = this.inputRef().nativeElement;
    el.value = text;
  }

  private check(
    tag: string,
    tags: readonly string[],
  ): { reason: ElTagRejectReason; message: string } | null {
    const max = this.max();
    if (max > 0 && tags.length >= max) {
      return { reason: 'max', message: fill(this.maxMessage(), tag, max) };
    }
    if (
      !this.allowDuplicates() &&
      tags.some((t) => t.toLowerCase() === tag.toLowerCase())
    ) {
      return {
        reason: 'duplicate',
        message: fill(this.duplicateMessage(), tag, max),
      };
    }
    const result = this.validate()?.(tag, tags) ?? true;
    if (result !== true) {
      return { reason: 'invalid', message: result || `${tag} is not valid` };
    }
    return null;
  }

  private announce(message: string): void {
    // Clearing first makes the same message read again.
    this.announcement.set('');
    queueMicrotask(() => this.announcement.set(message));
  }

  private focusTag(index: number): void {
    this.host.nativeElement
      .querySelectorAll<HTMLElement>('.el-tag-input__tag')
      [index]?.querySelector<HTMLElement>('button')
      ?.focus();
  }

  private isRtl(): boolean {
    return getComputedStyle(this.host.nativeElement).direction === 'rtl';
  }
}
