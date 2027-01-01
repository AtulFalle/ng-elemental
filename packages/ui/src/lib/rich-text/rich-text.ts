import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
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
import { ElIcon, type ElIconData } from '../icon/icon';
import {
  elIconBold,
  elIconItalic,
  elIconLink,
  elIconList,
  elIconListOrdered,
  elIconRedo,
  elIconType,
  elIconUndo,
} from '../icon/icons';
import { safeMarkdownUrl } from '../markdown/markdown-parse';
import {
  caret,
  emptyDoc,
  isCollapsed,
  isDocEmpty,
  type ElRichTextDoc,
  type ElRichTextMarks,
  type ElRichTextSelection,
} from './rich-text-model';
import {
  activeBlockType,
  activeMarks,
  clearMarks,
  insertFragment,
  insertText,
  linkExtent,
  setLink,
  splitBlock,
  toggleBlockType,
  toggleMark,
} from './rich-text-edit';
import { docToHtml, docToMarkdown } from './rich-text-output';
import { domToDoc, markdownToDoc } from './rich-text-input';
import { htmlToDoc, textToDoc } from './rich-text-html';
import { domToPosition, positionToDom, renderDoc } from './rich-text-dom';

export type ElRichTextFormat = 'html' | 'markdown';

/** A validation error as Angular signal forms pass it to a control. */
export interface ElRichTextError {
  readonly kind: string;
  readonly message?: string;
}

export type ElRichTextCommand =
  'bold' | 'italic' | 'bullet' | 'ordered' | 'link' | 'clear' | 'undo' | 'redo';

export {
  type ElRichTextBlock,
  type ElRichTextBlockType,
  type ElRichTextDoc,
  type ElRichTextRun,
} from './rich-text-model';
export { docToHtml, docToMarkdown } from './rich-text-output';
export { markdownToDoc } from './rich-text-input';
export { htmlToDoc } from './rich-text-html';

interface ElRichTextTool {
  readonly id: ElRichTextCommand;
  readonly label: string;
  readonly keys: string;
  readonly hint: string;
  readonly icon: ElIconData;
  readonly toggle: boolean;
  /** Draws a divider before the button. */
  readonly group: boolean;
}

interface ElRichTextState {
  readonly doc: ElRichTextDoc;
  readonly selection: ElRichTextSelection;
}

const HISTORY_LIMIT = 100;
/** Typing within this many milliseconds of the last keystroke undoes as one step. */
const TYPING_GROUP_MS = 800;

@Component({
  selector: 'el-rich-text',
  imports: [ElIcon],
  templateUrl: './rich-text.html',
  styleUrl: './rich-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-rich-text',
    '[class.el-rich-text--disabled]': 'disabled()',
    '[class.el-rich-text--readonly]': 'readonly()',
    '[class.el-rich-text--error]': 'showError()',
    '(document:selectionchange)': 'onSelectionChange()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElRichText {
  private static nextId = 0;

  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);

  /**
   * The content as sanitised HTML, or markdown with `format="markdown"`. Two-way with
   * `[(value)]`, and the value Angular forms bind to: the editor is a signal forms
   * `FormValueControl`. An empty editor is `''`.
   */
  readonly value = model<string>('');
  /** What `value` holds: `html` (`<p>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<em>`, `<a href>`) or `markdown`. */
  readonly format = input<ElRichTextFormat>('html');
  readonly placeholder = input('');
  /** Accessible name of the formatting toolbar. */
  readonly toolbarLabel = input('Formatting');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms. */
  readonly errors = input<readonly ElRichTextError[]>([]);
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when focus leaves the editor and its toolbar, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly editorRef = viewChild<ElementRef<HTMLElement>>('editor');
  private readonly linkInputRef =
    viewChild<ElementRef<HTMLInputElement>>('linkInput');

  private readonly uid = ElRichText.nextId++;
  protected readonly editorId = `el-rich-text-editor-${this.uid}`;
  protected readonly linkInputId = `el-rich-text-link-${this.uid}`;
  protected readonly linkErrorId = `el-rich-text-link-error-${this.uid}`;

  protected readonly tools: readonly ElRichTextTool[] = [
    {
      id: 'bold',
      label: 'Bold',
      keys: 'Control+B Meta+B',
      hint: 'Ctrl+B',
      icon: elIconBold,
      toggle: true,
      group: false,
    },
    {
      id: 'italic',
      label: 'Italic',
      keys: 'Control+I Meta+I',
      hint: 'Ctrl+I',
      icon: elIconItalic,
      toggle: true,
      group: false,
    },
    {
      id: 'bullet',
      label: 'Bulleted list',
      keys: 'Control+Shift+8 Meta+Shift+8',
      hint: 'Ctrl+Shift+8',
      icon: elIconList,
      toggle: true,
      group: true,
    },
    {
      id: 'ordered',
      label: 'Numbered list',
      keys: 'Control+Shift+7 Meta+Shift+7',
      hint: 'Ctrl+Shift+7',
      icon: elIconListOrdered,
      toggle: true,
      group: false,
    },
    {
      id: 'link',
      label: 'Link',
      keys: 'Control+K Meta+K',
      hint: 'Ctrl+K',
      icon: elIconLink,
      toggle: true,
      group: true,
    },
    {
      id: 'clear',
      label: 'Clear formatting',
      keys: 'Control+\\ Meta+\\',
      hint: 'Ctrl+\\',
      icon: elIconType,
      toggle: false,
      group: false,
    },
    {
      id: 'undo',
      label: 'Undo',
      keys: 'Control+Z Meta+Z',
      hint: 'Ctrl+Z',
      icon: elIconUndo,
      toggle: false,
      group: true,
    },
    {
      id: 'redo',
      label: 'Redo',
      keys: 'Control+Shift+Z Meta+Shift+Z Control+Y',
      hint: 'Ctrl+Shift+Z',
      icon: elIconRedo,
      toggle: false,
      group: false,
    },
  ];

  protected readonly doc = signal<ElRichTextDoc>(emptyDoc());
  protected readonly selection = signal<ElRichTextSelection | null>(null);
  /** Marks for the next typed text at a collapsed caret, set by Bold or Italic there. */
  private readonly pending = signal<ElRichTextMarks | null>(null);
  protected readonly focusedTool = signal(0);
  protected readonly linkOpen = signal(false);
  protected readonly linkUrl = signal('');
  protected readonly linkError = signal('');
  private linkTarget: ElRichTextSelection | null = null;

  private readonly undoStack = signal<readonly ElRichTextState[]>([]);
  private readonly redoStack = signal<readonly ElRichTextState[]>([]);
  private lastKind: 'typing' | 'other' | null = null;
  private lastTime = 0;
  private composing = false;
  private ready = false;
  private lastEmitted: string | null = null;

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  protected readonly editable = computed(
    () => !this.disabled() && !this.readonly(),
  );

  protected readonly empty = computed(() => isDocEmpty(this.doc()));

  protected readonly marks = computed((): ElRichTextMarks => {
    const pending = this.pending();
    if (pending) {
      return pending;
    }
    const selection = this.selection();
    return selection
      ? activeMarks(this.doc(), selection)
      : { bold: false, italic: false, link: null };
  });

  protected readonly blockType = computed(() => {
    const selection = this.selection();
    return selection ? activeBlockType(this.doc(), selection) : null;
  });

  protected readonly canUndo = computed(() => this.undoStack().length > 0);
  protected readonly canRedo = computed(() => this.redoStack().length > 0);

  constructor() {
    effect(() => {
      const value = this.value() ?? '';
      const format = this.format();
      untracked(() => {
        if (value === this.lastEmitted) {
          return;
        }
        this.lastEmitted = value;
        this.doc.set(this.parse(value, format));
        this.undoStack.set([]);
        this.redoStack.set([]);
        if (this.ready) {
          this.render(null);
        }
      });
    });
    afterNextRender(() => {
      this.ready = true;
      this.render(null);
    });
  }

  /** Focuses the editor. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.editorRef()?.nativeElement.focus(options);
  }

  /** Runs a toolbar command on the current selection, as the buttons and shortcuts do. */
  run(command: ElRichTextCommand): void {
    if (!this.editable()) {
      return;
    }
    switch (command) {
      case 'undo':
        this.undo();
        return;
      case 'redo':
        this.redo();
        return;
      case 'link':
        this.openLink();
        return;
    }
    const selection = this.selection() ?? this.endSelection();
    const doc = this.doc();
    if (command === 'bold' || command === 'italic') {
      if (isCollapsed(selection)) {
        const marks = this.marks();
        this.pending.set({ ...marks, [command]: !marks[command] });
        this.restoreFocus(selection);
        return;
      }
      this.apply(toggleMark(doc, selection, command), selection);
      return;
    }
    if (command === 'bullet' || command === 'ordered') {
      this.apply(toggleBlockType(doc, selection, command), selection);
      return;
    }
    if (command === 'clear') {
      if (isCollapsed(selection)) {
        this.pending.set({ bold: false, italic: false, link: null });
        this.restoreFocus(selection);
        return;
      }
      this.apply(clearMarks(doc, selection), selection);
    }
  }

  protected isPressed(id: ElRichTextCommand): boolean {
    const marks = this.marks();
    switch (id) {
      case 'bold':
        return marks.bold;
      case 'italic':
        return marks.italic;
      case 'link':
        return !!marks.link || this.linkOpen();
      case 'bullet':
      case 'ordered':
        return this.blockType() === id;
      default:
        return false;
    }
  }

  protected isToolDisabled(id: ElRichTextCommand): boolean {
    if (!this.editable()) {
      return true;
    }
    if (id === 'undo') {
      return !this.canUndo();
    }
    if (id === 'redo') {
      return !this.canRedo();
    }
    return false;
  }

  protected toolTitle(tool: ElRichTextTool): string {
    return `${tool.label} (${tool.hint})`;
  }

  protected onToolClick(tool: ElRichTextTool, index: number): void {
    this.focusedTool.set(index);
    if (this.isToolDisabled(tool.id)) {
      return;
    }
    this.run(tool.id);
  }

  protected onToolbarKeydown(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const next = rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = rtl ? 'ArrowRight' : 'ArrowLeft';
    const count = this.tools.length;
    let index = this.focusedTool();
    switch (event.key) {
      case next:
        index = (index + 1) % count;
        break;
      case previous:
        index = (index - 1 + count) % count;
        break;
      case 'Home':
        index = 0;
        break;
      case 'End':
        index = count - 1;
        break;
      case 'Escape':
        event.preventDefault();
        this.restoreFocus(this.selection());
        return;
      default:
        return;
    }
    event.preventDefault();
    this.focusedTool.set(index);
    this.host.nativeElement
      .querySelectorAll<HTMLButtonElement>('.el-rich-text__tool')
      [index]?.focus();
  }

  protected onBeforeInput(event: InputEvent): void {
    if (!this.editable()) {
      event.preventDefault();
      return;
    }
    const selection = this.readSelection() ?? this.endSelection();
    switch (event.inputType) {
      case 'insertParagraph':
      case 'insertLineBreak':
        event.preventDefault();
        this.apply(splitBlock(this.doc(), selection));
        return;
      case 'historyUndo':
        event.preventDefault();
        this.undo();
        return;
      case 'historyRedo':
        event.preventDefault();
        this.redo();
        return;
      case 'formatBold':
        event.preventDefault();
        this.run('bold');
        return;
      case 'formatItalic':
        event.preventDefault();
        this.run('italic');
        return;
      case 'insertFromDrop':
      case 'insertFromPasteAsQuotation':
        event.preventDefault();
        return;
      case 'insertText': {
        const pending = this.pending();
        if (pending && event.data) {
          event.preventDefault();
          this.pending.set(null);
          const result = insertText(this.doc(), selection, event.data, pending);
          this.apply(result.doc, result.selection, 'typing');
          return;
        }
        this.checkpoint('typing');
        return;
      }
      default:
        if (event.inputType.startsWith('format')) {
          // Underline, colours and other browser formatting are not in the model.
          event.preventDefault();
          return;
        }
        this.checkpoint(
          event.inputType.startsWith('delete') ? 'typing' : 'other',
        );
    }
  }

  protected onInput(): void {
    if (this.composing) {
      return;
    }
    this.syncFromDom();
  }

  protected onCompositionStart(): void {
    this.composing = true;
    this.checkpoint('other');
  }

  protected onCompositionEnd(): void {
    this.composing = false;
    this.syncFromDom();
  }

  protected onEditorKeydown(event: KeyboardEvent): void {
    if (event.altKey && event.key === 'F10') {
      event.preventDefault();
      this.host.nativeElement
        .querySelectorAll<HTMLButtonElement>('.el-rich-text__tool')
        [this.focusedTool()]?.focus();
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    if (!mod || event.altKey) {
      return;
    }
    const key = event.key.toLowerCase();
    let command: ElRichTextCommand | null = null;
    if (key === 'b') {
      command = 'bold';
    } else if (key === 'i') {
      command = 'italic';
    } else if (key === 'k') {
      command = 'link';
    } else if (key === '\\') {
      command = 'clear';
    } else if (key === 'z') {
      command = event.shiftKey ? 'redo' : 'undo';
    } else if (key === 'y') {
      command = 'redo';
    } else if (event.shiftKey && event.code === 'Digit8') {
      command = 'bullet';
    } else if (event.shiftKey && event.code === 'Digit7') {
      command = 'ordered';
    } else if (key === 'u') {
      // No underline in the model: keep the browser from adding one.
      event.preventDefault();
      return;
    }
    if (command) {
      event.preventDefault();
      this.selection.set(this.readSelection() ?? this.selection());
      this.run(command);
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    if (!this.editable()) {
      return;
    }
    const data = event.clipboardData;
    if (!data) {
      return;
    }
    const html = data.getData('text/html');
    const text = data.getData('text/plain');
    const fragment = html ? htmlToDoc(html) : textToDoc(text);
    if (isDocEmpty(fragment)) {
      return;
    }
    const selection = this.readSelection() ?? this.endSelection();
    const result = insertFragment(this.doc(), selection, fragment);
    this.apply(result.doc, result.selection);
  }

  onSelectionChange(): void {
    const selection = this.readSelection();
    if (!selection) {
      return;
    }
    const previous = this.selection();
    if (
      previous &&
      (previous.focus.block !== selection.focus.block ||
        previous.focus.offset !== selection.focus.offset)
    ) {
      // Moving the caret drops marks chosen for typing.
      this.pending.set(null);
    }
    this.selection.set(selection);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    this.touch.emit();
  }

  protected onLinkInput(event: Event): void {
    this.linkUrl.set((event.target as HTMLInputElement).value);
    this.linkError.set('');
  }

  protected onLinkKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.applyLink();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeLink();
    }
  }

  protected applyLink(): void {
    const target = this.linkTarget ?? this.endSelection();
    const raw = this.linkUrl().trim();
    const href = raw ? safeMarkdownUrl(raw) : null;
    if (!href) {
      this.linkError.set('Enter an http, https or mailto link, or a path.');
      return;
    }
    this.linkOpen.set(false);
    if (isCollapsed(target)) {
      const marks = { ...activeMarks(this.doc(), target), link: href };
      const result = insertText(this.doc(), target, raw, marks);
      this.apply(result.doc, result.selection);
    } else {
      this.apply(setLink(this.doc(), target, href), target);
    }
    this.restoreFocus(this.selection());
  }

  protected removeLink(): void {
    const target = this.linkTarget;
    this.linkOpen.set(false);
    if (!target || isCollapsed(target)) {
      this.restoreFocus(target);
      return;
    }
    this.apply(setLink(this.doc(), target, null), target);
    this.restoreFocus(target);
  }

  protected closeLink(): void {
    this.linkOpen.set(false);
    this.restoreFocus(this.linkTarget);
  }

  protected linkHasValue(): boolean {
    const target = this.linkTarget;
    return !!target && !!activeMarks(this.doc(), target).link;
  }

  private openLink(): void {
    let target = this.selection() ?? this.endSelection();
    if (isCollapsed(target)) {
      target = linkExtent(this.doc(), target.focus) ?? target;
    }
    this.linkTarget = target;
    this.linkUrl.set(activeMarks(this.doc(), target).link ?? '');
    this.linkError.set('');
    this.linkOpen.set(true);
    afterNextRender(
      () => {
        const field = this.linkInputRef()?.nativeElement;
        field?.focus();
        field?.select();
      },
      { injector: this.injector },
    );
  }

  private undo(): void {
    const stack = this.undoStack();
    const previous = stack[stack.length - 1];
    if (!previous) {
      return;
    }
    this.redoStack.update((redo) => [...redo, this.state()]);
    this.undoStack.set(stack.slice(0, -1));
    this.lastKind = null;
    this.restore(previous);
  }

  private redo(): void {
    const stack = this.redoStack();
    const next = stack[stack.length - 1];
    if (!next) {
      return;
    }
    this.undoStack.update((undo) => [...undo, this.state()]);
    this.redoStack.set(stack.slice(0, -1));
    this.lastKind = null;
    this.restore(next);
  }

  private restore(state: ElRichTextState): void {
    this.doc.set(state.doc);
    this.pending.set(null);
    this.render(state.selection);
    this.selection.set(state.selection);
    this.emit();
  }

  private state(): ElRichTextState {
    return {
      doc: this.doc(),
      selection: this.selection() ?? this.endSelection(),
    };
  }

  /** Saves the current state for undo, joining quick typing into one step. */
  private checkpoint(kind: 'typing' | 'other'): void {
    const now = Date.now();
    if (
      kind === 'typing' &&
      this.lastKind === 'typing' &&
      now - this.lastTime < TYPING_GROUP_MS
    ) {
      this.lastTime = now;
      return;
    }
    this.lastKind = kind;
    this.lastTime = now;
    this.undoStack.update((stack) =>
      [...stack, this.state()].slice(-HISTORY_LIMIT),
    );
    this.redoStack.set([]);
  }

  /** Puts a new document in place: history, render, caret and value. */
  private apply(
    result:
      ElRichTextDoc | { doc: ElRichTextDoc; selection: ElRichTextSelection },
    selection?: ElRichTextSelection,
    kind: 'typing' | 'other' = 'other',
  ): void {
    const doc = 'doc' in result ? result.doc : result;
    const next =
      'doc' in result ? result.selection : (selection ?? this.endSelection());
    this.checkpoint(kind);
    this.doc.set(doc);
    this.render(next);
    this.selection.set(next);
    this.emit();
  }

  /** Reads the DOM after the browser edited it, and tidies it when it left markup the model does not use. */
  private syncFromDom(): void {
    const editor = this.editorRef()?.nativeElement;
    if (!editor) {
      return;
    }
    const doc = domToDoc(editor, { editor: true });
    const selection = this.readSelection();
    this.doc.set(doc);
    const canonical = this.document.createElement('div');
    canonical.appendChild(renderDoc(doc, this.document));
    if (canonical.innerHTML !== editor.innerHTML) {
      this.render(selection);
    }
    this.selection.set(selection ?? this.selection());
    this.emit();
  }

  private render(selection: ElRichTextSelection | null): void {
    const editor = this.editorRef()?.nativeElement;
    if (!editor || !this.ready) {
      return;
    }
    editor.replaceChildren(renderDoc(this.doc(), this.document));
    if (selection && this.document.activeElement === editor) {
      this.setDomSelection(selection);
    }
  }

  private restoreFocus(selection: ElRichTextSelection | null): void {
    const editor = this.editorRef()?.nativeElement;
    if (!editor) {
      return;
    }
    editor.focus({ preventScroll: true });
    if (selection) {
      this.setDomSelection(selection);
    }
  }

  private setDomSelection(selection: ElRichTextSelection): void {
    const editor = this.editorRef()?.nativeElement;
    const domSelection = this.document.getSelection();
    if (!editor || !domSelection) {
      return;
    }
    if (this.document.activeElement !== editor) {
      editor.focus({ preventScroll: true });
    }
    const anchor = positionToDom(editor, selection.anchor);
    const focus = positionToDom(editor, selection.focus);
    if (anchor && focus) {
      domSelection.setBaseAndExtent(
        anchor.node,
        anchor.offset,
        focus.node,
        focus.offset,
      );
    }
  }

  private readSelection(): ElRichTextSelection | null {
    const editor = this.editorRef()?.nativeElement;
    const domSelection = this.document.getSelection?.();
    if (
      !editor ||
      !domSelection ||
      !domSelection.anchorNode ||
      !domSelection.focusNode ||
      !editor.contains(domSelection.anchorNode) ||
      !editor.contains(domSelection.focusNode)
    ) {
      return null;
    }
    const anchor = domToPosition(
      editor,
      domSelection.anchorNode,
      domSelection.anchorOffset,
    );
    const focus = domToPosition(
      editor,
      domSelection.focusNode,
      domSelection.focusOffset,
    );
    return anchor && focus ? { anchor, focus } : null;
  }

  private endSelection(): ElRichTextSelection {
    const doc = this.doc();
    const last = doc.length - 1;
    const length = doc[last].runs.reduce(
      (sum, item) => sum + item.text.length,
      0,
    );
    return caret(last, length);
  }

  private emit(): void {
    const doc = this.doc();
    const out =
      this.format() === 'markdown' ? docToMarkdown(doc) : docToHtml(doc);
    if (out === this.lastEmitted) {
      return;
    }
    this.lastEmitted = out;
    this.value.set(out);
  }

  private parse(value: string, format: ElRichTextFormat): ElRichTextDoc {
    if (!value) {
      return emptyDoc();
    }
    return format === 'markdown' ? markdownToDoc(value) : htmlToDoc(value);
  }
}
