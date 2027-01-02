import { signal, type Signal } from '@angular/core';
import {
  clearMarks,
  insertFragment,
  insertText,
  splitBlock,
  toggleBlockType,
  toggleMark,
} from './rich-text-edit';
import { htmlToDoc, textToDoc } from './rich-text-html';
import type { RichTextLink } from './rich-text-link';
import { mentionBeside } from './rich-text-mention';
import { isCollapsed, isDocEmpty, PLAIN } from './rich-text-model';
import type { RichTextState } from './rich-text-state';
import type { ElRichTextCommand } from './rich-text-tools';
import type { RichTextView } from './rich-text-view';

/**
 * The editing of `el-rich-text`: toolbar commands, and the browser's editing events
 * (typing, Enter, paste, composition, selection changes) turned into edits of the model.
 * Plain typing is left to the browser and read back afterwards, so the caret and IME
 * behave natively.
 */
export function richTextCommands(
  editable: Signal<boolean>,
  state: RichTextState,
  view: RichTextView,
  link: RichTextLink,
) {
  /** True while an IME composes text; the DOM is read once it ends. */
  const composing = signal(false);

  /** Runs a toolbar command on the current selection, as the buttons and shortcuts do. */
  function run(command: ElRichTextCommand): void {
    if (!editable()) {
      return;
    }
    switch (command) {
      case 'undo':
        state.undo();
        return;
      case 'redo':
        state.redo();
        return;
      case 'link':
        link.show(state.doc(), state.selection() ?? state.endSelection());
        return;
    }
    const selection = state.selection() ?? state.endSelection();
    const doc = state.doc();
    if (command === 'bold' || command === 'italic') {
      if (isCollapsed(selection)) {
        const marks = state.marks();
        state.pending.set({ ...marks, [command]: !marks[command] });
        view.restoreFocus(selection);
        return;
      }
      state.apply(toggleMark(doc, selection, command), selection);
      return;
    }
    if (command === 'bullet' || command === 'ordered') {
      state.apply(toggleBlockType(doc, selection, command), selection);
      return;
    }
    if (command === 'clear') {
      if (isCollapsed(selection)) {
        state.pending.set(PLAIN);
        view.restoreFocus(selection);
        return;
      }
      state.apply(clearMarks(doc, selection), selection);
    }
  }

  function onBeforeInput(event: InputEvent): void {
    if (!editable()) {
      event.preventDefault();
      return;
    }
    const selection = view.readSelection() ?? state.endSelection();
    switch (event.inputType) {
      case 'insertParagraph':
      case 'insertLineBreak':
        event.preventDefault();
        state.apply(splitBlock(state.doc(), selection));
        return;
      case 'historyUndo':
        event.preventDefault();
        state.undo();
        return;
      case 'historyRedo':
        event.preventDefault();
        state.redo();
        return;
      case 'formatBold':
        event.preventDefault();
        run('bold');
        return;
      case 'formatItalic':
        event.preventDefault();
        run('italic');
        return;
      case 'insertFromDrop':
      case 'insertFromPasteAsQuotation':
        event.preventDefault();
        return;
      case 'insertText': {
        const pending = state.pending();
        if (pending && event.data) {
          event.preventDefault();
          state.pending.set(null);
          const result = insertText(
            state.doc(),
            selection,
            event.data,
            pending,
          );
          state.apply(result, undefined, 'typing');
          return;
        }
        state.checkpoint('typing');
        return;
      }
      case 'deleteContentBackward':
      case 'deleteContentForward': {
        // A mention token goes as a whole, the same in every browser.
        const token = isCollapsed(selection)
          ? mentionBeside(
              state.doc(),
              selection.focus,
              event.inputType === 'deleteContentBackward' ? 'backward' : 'forward',
            )
          : null;
        if (token) {
          event.preventDefault();
          state.apply(insertFragment(state.doc(), token, []));
          return;
        }
        state.checkpoint('typing');
        return;
      }
      default:
        if (event.inputType.startsWith('format')) {
          // Underline, colours and other browser formatting are not in the model.
          event.preventDefault();
          return;
        }
        state.checkpoint(
          event.inputType.startsWith('delete') ? 'typing' : 'other',
        );
    }
  }

  /** Reads back what the browser typed. */
  function sync(): void {
    const read = view.readDoc();
    if (read) {
      state.read(read.doc, read.selection);
    }
  }

  function onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const data = event.clipboardData;
    if (!editable() || !data) {
      return;
    }
    const html = data.getData('text/html');
    const fragment = html
      ? htmlToDoc(html)
      : textToDoc(data.getData('text/plain'));
    if (isDocEmpty(fragment)) {
      return;
    }
    const selection = view.readSelection() ?? state.endSelection();
    state.apply(insertFragment(state.doc(), selection, fragment));
  }

  return {
    run,
    onBeforeInput,
    onPaste,
    composing: composing.asReadonly(),
    onInput(): void {
      if (!composing()) {
        sync();
      }
    },
    onCompositionStart(): void {
      composing.set(true);
      state.checkpoint('other');
    },
    onCompositionEnd(): void {
      composing.set(false);
      sync();
    },
    onSelectionChange(): void {
      const selection = view.readSelection();
      if (selection) {
        state.select(selection);
      }
    },
  };
}
