import { domToPosition, positionToDom, renderDoc } from './rich-text-dom';
import { domToDoc } from './rich-text-input';
import type { ElRichTextDoc, ElRichTextSelection } from './rich-text-model';

/**
 * The editable element of `el-rich-text`: drawing a document into it, reading back what
 * the browser typed, and moving the DOM selection to and from model positions.
 */
export function richTextView(
  editor: () => HTMLElement | undefined,
  document: Document,
) {
  /** Puts `selection` on the DOM, focusing the editor first when needed. */
  function select(selection: ElRichTextSelection): void {
    const element = editor();
    const domSelection = document.getSelection();
    if (!element || !domSelection) {
      return;
    }
    if (document.activeElement !== element) {
      element.focus({ preventScroll: true });
    }
    const anchor = positionToDom(element, selection.anchor);
    const focus = positionToDom(element, selection.focus);
    if (anchor && focus) {
      domSelection.setBaseAndExtent(
        anchor.node,
        anchor.offset,
        focus.node,
        focus.offset,
      );
    }
  }

  /** Redraws the editor, keeping `selection` when the editor has focus. */
  function render(
    doc: ElRichTextDoc,
    selection: ElRichTextSelection | null,
  ): void {
    const element = editor();
    if (!element) {
      return;
    }
    element.replaceChildren(renderDoc(doc, document));
    if (selection && document.activeElement === element) {
      select(selection);
    }
  }

  /** Focuses the editor without scrolling and puts `selection` back. */
  function restoreFocus(selection: ElRichTextSelection | null): void {
    const element = editor();
    if (!element) {
      return;
    }
    element.focus({ preventScroll: true });
    if (selection) {
      select(selection);
    }
  }

  /** The DOM selection as model positions, or `null` when it is not inside the editor. */
  function readSelection(): ElRichTextSelection | null {
    const element = editor();
    const domSelection = document.getSelection?.();
    if (
      !element ||
      !domSelection ||
      !domSelection.anchorNode ||
      !domSelection.focusNode ||
      !element.contains(domSelection.anchorNode) ||
      !element.contains(domSelection.focusNode)
    ) {
      return null;
    }
    const anchor = domToPosition(
      element,
      domSelection.anchorNode,
      domSelection.anchorOffset,
    );
    const focus = domToPosition(
      element,
      domSelection.focusNode,
      domSelection.focusOffset,
    );
    return anchor && focus ? { anchor, focus } : null;
  }

  /**
   * Reads the document the browser left after an edit, and redraws the editor when that
   * markup differs from what the model draws. Also returns the selection read before that
   * redraw. `null` before the editor exists.
   */
  function readDoc(): {
    doc: ElRichTextDoc;
    selection: ElRichTextSelection | null;
  } | null {
    const element = editor();
    if (!element) {
      return null;
    }
    const doc = domToDoc(element, { editor: true });
    const selection = readSelection();
    const canonical = document.createElement('div');
    canonical.appendChild(renderDoc(doc, document));
    if (canonical.innerHTML !== element.innerHTML) {
      render(doc, selection);
    }
    return { doc, selection };
  }

  return { render, restoreFocus, readSelection, readDoc };
}

export type RichTextView = ReturnType<typeof richTextView>;
