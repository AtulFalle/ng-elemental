import { afterNextRender, signal, type Injector } from '@angular/core';
import { safeMarkdownUrl } from '../markdown/markdown-parse';
import { activeMarks, insertText, linkExtent, setLink } from './rich-text-edit';
import type { ElRichTextState } from './rich-text-history';
import {
  isCollapsed,
  type ElRichTextDoc,
  type ElRichTextSelection,
} from './rich-text-model';

/**
 * The link form of `el-rich-text`: which text it edits, the URL field and its error, and
 * the document after a link is applied or removed. The editor applies that document.
 */
export function richTextLink(
  field: () => HTMLInputElement | undefined,
  injector: Injector,
) {
  const open = signal(false);
  const url = signal('');
  const error = signal('');
  /** The text the form links: the selection, or the whole link at a caret inside one. */
  let target: ElRichTextSelection | null = null;

  /** Opens the form for `selection` and focuses the URL with its text selected. */
  function show(doc: ElRichTextDoc, selection: ElRichTextSelection): void {
    target = isCollapsed(selection)
      ? (linkExtent(doc, selection.focus) ?? selection)
      : selection;
    url.set(activeMarks(doc, target).link ?? '');
    error.set('');
    open.set(true);
    afterNextRender(
      () => {
        field()?.focus();
        field()?.select();
      },
      { injector },
    );
  }

  function onInput(event: Event): void {
    url.set((event.target as HTMLInputElement).value);
    error.set('');
  }

  /**
   * The document with the URL applied: linking the target text, or inserting the URL as
   * linked text at a caret. `null`, with an error shown, when the URL is not allowed.
   */
  function submit(
    doc: ElRichTextDoc,
    fallback: ElRichTextSelection,
  ): ElRichTextState | null {
    const at = target ?? fallback;
    const raw = url().trim();
    const href = raw ? safeMarkdownUrl(raw) : null;
    if (!href) {
      error.set('Enter an http, https or mailto link, or a path.');
      return null;
    }
    open.set(false);
    if (isCollapsed(at)) {
      return insertText(doc, at, raw, { ...activeMarks(doc, at), link: href });
    }
    return { doc: setLink(doc, at, href), selection: at };
  }

  /** Closes the form and returns the document without the target's link, if it had text. */
  function remove(doc: ElRichTextDoc): ElRichTextState | null {
    open.set(false);
    if (!target || isCollapsed(target)) {
      return null;
    }
    return { doc: setLink(doc, target, null), selection: target };
  }

  return {
    open: open.asReadonly(),
    url: url.asReadonly(),
    error: error.asReadonly(),
    target: () => target,
    show,
    onInput,
    submit,
    remove,
    close: () => open.set(false),
    /** True when the target text is a link already, so the form offers Remove link. */
    hasValue: (doc: ElRichTextDoc) =>
      !!target && !!activeMarks(doc, target).link,
  };
}

export type RichTextLink = ReturnType<typeof richTextLink>;
