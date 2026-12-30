import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElIcon } from '../icon/icon';
import { elIconPen } from '../icon/icons';
import { ElInput, type ElInputSize } from '../input/input';

/** What focus leaving the editor does. */
export type ElInlineEditBlur = 'save' | 'cancel' | 'none';

/** Returns an error message for a draft, or `null` when it can be saved. */
export type ElInlineEditValidator = (
  value: string,
) => string | null | undefined;

/** Context of a custom display template. */
export interface ElInlineEditDisplayContext {
  /** The saved value. */
  readonly $implicit: string;
}

/** Context of a custom edit template. */
export interface ElInlineEditEditorContext {
  /** The draft being edited. */
  readonly $implicit: string;
  /** Replaces the draft. Bind it to your control's change event. */
  readonly setValue: (value: string) => void;
  readonly save: () => void;
  readonly cancel: () => void;
  /** The current validation message, or `null`. */
  readonly error: string | null;
  /** Id of the element that shows the error, for `aria-describedby`. */
  readonly errorId: string;
}

/** Template for the value when not editing: `<ng-template elInlineEditDisplay let-value>`. */
@Directive({ selector: 'ng-template[elInlineEditDisplay]' })
export class ElInlineEditDisplay {
  readonly template =
    inject<TemplateRef<ElInlineEditDisplayContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: ElInlineEditDisplay,
    ctx: unknown,
  ): ctx is ElInlineEditDisplayContext {
    return true;
  }
}

/** Template for the editor: `<ng-template elInlineEditEditor let-draft let-edit="setValue">`. */
@Directive({ selector: 'ng-template[elInlineEditEditor]' })
export class ElInlineEditEditor {
  readonly template =
    inject<TemplateRef<ElInlineEditEditorContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: ElInlineEditEditor,
    ctx: unknown,
  ): ctx is ElInlineEditEditorContext {
    return true;
  }
}

let nextId = 0;

/**
 * Text that turns into an input when clicked. Enter or Save keeps the change, Escape or
 * Cancel drops it, and focus goes back to the text. A validator keeps the editor open and
 * announces its message.
 */
@Component({
  selector: 'el-inline-edit',
  templateUrl: './inline-edit.html',
  styleUrl: './inline-edit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, ElButton, ElIcon, ElInput],
  host: {
    class: 'el-inline-edit',
    '[class.el-inline-edit--editing]': 'editing()',
    '[class.el-inline-edit--disabled]': 'disabled()',
    '[class.el-inline-edit--sm]': 'size() === "sm"',
    '[class.el-inline-edit--lg]': 'size() === "lg"',
    '(focusout)': 'onFocusOut($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ElInlineEdit {
  private readonly injector = inject(Injector);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly id = `el-inline-edit-${nextId++}`;

  /** The saved value. Two-way with `[(value)]`; changes only when a draft is saved. */
  readonly value = model('');
  /** True while the editor is open. Two-way with `[(editing)]`. */
  readonly editing = model(false);
  /** What is being edited, in lower case: the button is named "Edit " and this. */
  readonly label = input('value');
  /** Shown in place of an empty value. */
  readonly placeholder = input('Empty');
  /** Checks a draft before it is saved. A message keeps the editor open. */
  readonly validate = input<ElInlineEditValidator | undefined>(undefined);
  /** Shows Save and Cancel buttons next to the input. */
  readonly buttons = input(false, { transform: booleanAttribute });
  /** What focus leaving the editor does: save the draft (default), cancel it, or nothing. */
  readonly blur = input<ElInlineEditBlur>('save');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<ElInputSize>('md');
  readonly saveLabel = input('Save');
  readonly cancelLabel = input('Cancel');

  /** Fires with the new value after a draft passes validation and is saved. */
  readonly saved = output<string>();
  /** Fires when a draft is dropped with Escape, Cancel or blur. */
  readonly canceled = output<void>();

  protected readonly displayTemplate = contentChild(ElInlineEditDisplay);
  protected readonly editorTemplate = contentChild(ElInlineEditEditor);

  private readonly trigger =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private leaving = false;
  private readonly editorBox = viewChild<ElementRef<HTMLElement>>('editor');

  protected readonly draft = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly penIcon = elIconPen;
  protected readonly errorId = `${this.id}-error`;
  protected readonly valueId = `${this.id}-value`;

  protected readonly triggerLabel = computed(() => `Edit ${this.label()}`);
  protected readonly isEmpty = computed(() => this.value() === '');

  protected readonly editorContext = computed<ElInlineEditEditorContext>(
    () => ({
      $implicit: this.draft(),
      setValue: (value: string) => this.onDraft(value),
      save: () => this.save(),
      cancel: () => this.cancel(),
      error: this.error(),
      errorId: this.errorId,
    }),
  );

  /** Opens the editor with the saved value as the draft, and focuses it. */
  edit(): void {
    if (this.disabled() || this.editing()) {
      return;
    }
    this.draft.set(this.value());
    this.error.set(null);
    this.editing.set(true);
    afterNextRender(
      () => {
        const box = this.editorBox()?.nativeElement;
        const control = box?.querySelector<HTMLElement>(
          'input, textarea, select, [contenteditable="true"], [tabindex]:not([tabindex="-1"]), button',
        );
        control?.focus();
        if (
          control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement
        ) {
          control.select();
        }
      },
      { injector: this.injector },
    );
  }

  /** Validates the draft. Saves it and closes the editor, or keeps it open with the message. */
  save(): boolean {
    if (!this.editing()) {
      return false;
    }
    const draft = this.draft();
    const message = this.validate()?.(draft) || null;
    if (message) {
      this.error.set(message);
      return false;
    }
    this.error.set(null);
    this.value.set(draft);
    this.close();
    this.saved.emit(draft);
    return true;
  }

  /** Drops the draft and closes the editor. */
  cancel(): void {
    if (!this.editing()) {
      return;
    }
    this.error.set(null);
    this.close();
    this.canceled.emit();
  }

  protected onDraft(value: string): void {
    this.draft.set(value);
    // Once a message shows, check again as the user types, so it clears when fixed.
    if (this.error()) {
      this.error.set(this.validate()?.(value) || null);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const editor = this.editorBox()?.nativeElement;
    if (!this.editing() || !editor || !editor.contains(event.target as Node)) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.cancel();
    } else if (
      event.key === 'Enter' &&
      !event.isComposing &&
      !(
        event.target instanceof HTMLTextAreaElement &&
        !event.ctrlKey &&
        !event.metaKey
      )
    ) {
      event.preventDefault();
      this.save();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    // Only focus leaving the editor counts. The button losing focus as the editor opens,
    // or the editor's input as it closes, does not.
    const editor = this.editorBox()?.nativeElement;
    if (!this.editing() || !editor || !editor.contains(event.target as Node)) {
      return;
    }
    const next = event.relatedTarget as Node | null;
    if (next && this.host.contains(next)) {
      return;
    }
    const blur = this.blur();
    // Focus stays where the user moved it.
    this.leaving = true;
    try {
      if (blur === 'save') {
        // An invalid draft stays open, so the message is not lost.
        this.save();
      } else if (blur === 'cancel') {
        this.cancel();
      }
    } finally {
      this.leaving = false;
    }
  }

  private close(): void {
    // Take focus back to the button, unless the user moved it elsewhere on the page.
    const doc = this.host.ownerDocument;
    const active = doc.activeElement;
    const hadFocus =
      !this.leaving &&
      (!active || active === doc.body || this.host.contains(active));
    this.editing.set(false);
    if (hadFocus) {
      afterNextRender(() => this.trigger()?.nativeElement.focus(), {
        injector: this.injector,
      });
    }
  }
}
