import { computed, effect, signal, untracked } from '@angular/core';
import type { ElRichText } from './rich-text';
import { activeBlockType, activeMarks } from './rich-text-edit';
import {
  richTextHistory,
  type ElRichTextEditKind,
  type ElRichTextState,
} from './rich-text-history';
import { htmlToDoc } from './rich-text-html';
import { markdownToDoc } from './rich-text-input';
import {
  caret,
  emptyDoc,
  isDocEmpty,
  PLAIN,
  type ElRichTextDoc,
  type ElRichTextMarks,
  type ElRichTextSelection,
} from './rich-text-model';
import { docToHtml, docToMarkdown } from './rich-text-output';

/** The inputs the state reads. */
export type RichTextStateInputs = Pick<ElRichText, 'value' | 'format'>;

/** An edit to put in place: a new document, or a document with its selection. */
export type RichTextEdit = ElRichTextDoc | ElRichTextState;

/**
 * The document of `el-rich-text` and everything kept with it: the selection, marks chosen
 * for the next typed text, undo history, and the two-way `value` in HTML or markdown.
 * `render` draws a document into the editor; it may do nothing until the editor exists.
 */
export function richTextState(
  editor: RichTextStateInputs,
  render: (doc: ElRichTextDoc, selection: ElRichTextSelection | null) => void,
) {
  const doc = signal<ElRichTextDoc>(emptyDoc());
  const selection = signal<ElRichTextSelection | null>(null);
  /** Marks for the next typed text at a collapsed caret, set by Bold or Italic there. */
  const pending = signal<ElRichTextMarks | null>(null);
  const history = richTextHistory();
  /** The last value written to or read from `value`, so our own writes do not re-parse. */
  let lastEmitted: string | null = null;

  const empty = computed(() => isDocEmpty(doc()));

  const marks = computed((): ElRichTextMarks => {
    const chosen = pending();
    if (chosen) {
      return chosen;
    }
    const current = selection();
    return current ? activeMarks(doc(), current) : PLAIN;
  });

  const blockType = computed(() => {
    const current = selection();
    return current ? activeBlockType(doc(), current) : null;
  });

  effect(() => {
    const value = editor.value() ?? '';
    const format = editor.format();
    untracked(() => {
      if (value === lastEmitted) {
        return;
      }
      lastEmitted = value;
      doc.set(
        !value
          ? emptyDoc()
          : format === 'markdown'
            ? markdownToDoc(value)
            : htmlToDoc(value),
      );
      history.clear();
      render(doc(), null);
    });
  });

  /** A caret at the end of the document. */
  function endSelection(): ElRichTextSelection {
    const current = doc();
    const last = current.length - 1;
    const length = current[last].runs.reduce(
      (sum, item) => sum + item.text.length,
      0,
    );
    return caret(last, length);
  }

  /** Writes the document to `value` in the chosen format, when it changed. */
  function emit(): void {
    const out =
      editor.format() === 'markdown' ? docToMarkdown(doc()) : docToHtml(doc());
    if (out === lastEmitted) {
      return;
    }
    lastEmitted = out;
    editor.value.set(out);
  }

  function state(): ElRichTextState {
    return { doc: doc(), selection: selection() ?? endSelection() };
  }

  /** Saves the current state for undo, joining quick typing into one step. */
  function checkpoint(kind: ElRichTextEditKind): void {
    history.checkpoint(kind, state());
  }

  /** Puts a new document in place: history, render, caret and value. */
  function apply(
    edit: RichTextEdit,
    at?: ElRichTextSelection,
    kind: ElRichTextEditKind = 'other',
  ): void {
    const next = 'doc' in edit ? edit : { doc: edit, selection: null };
    const caretAfter = next.selection ?? at ?? endSelection();
    checkpoint(kind);
    doc.set(next.doc);
    render(next.doc, caretAfter);
    selection.set(caretAfter);
    emit();
  }

  function restore(saved: ElRichTextState | undefined): void {
    if (!saved) {
      return;
    }
    doc.set(saved.doc);
    pending.set(null);
    render(saved.doc, saved.selection);
    selection.set(saved.selection);
    emit();
  }

  /** Takes a selection read from the DOM; moving the caret drops marks chosen for typing. */
  function select(next: ElRichTextSelection): void {
    const previous = selection();
    if (
      previous &&
      (previous.focus.block !== next.focus.block ||
        previous.focus.offset !== next.focus.offset)
    ) {
      pending.set(null);
    }
    selection.set(next);
  }

  /** Takes the document the browser edited in place. */
  function read(next: ElRichTextDoc, at: ElRichTextSelection | null): void {
    doc.set(next);
    selection.set(at ?? selection());
    emit();
  }

  return {
    doc,
    selection,
    pending,
    empty,
    marks,
    blockType,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    endSelection,
    checkpoint,
    apply,
    select,
    read,
    undo: () => restore(history.undo(state())),
    redo: () => restore(history.redo(state())),
  };
}

export type RichTextState = ReturnType<typeof richTextState>;
