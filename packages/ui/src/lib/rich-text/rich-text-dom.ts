/** Draws an `el-rich-text` document into the editor and maps DOM caret positions to document positions and back. */
import { type ElRichTextDoc, type ElRichTextPosition } from './rich-text-model';
import { groupBlocks } from './rich-text-output';
/** Builds the editor DOM for a document: one `<p>` or `<li>` per block. */
export function renderDoc(
  doc: ElRichTextDoc,
  target: Document,
): DocumentFragment {
  const fragment = target.createDocumentFragment();
  for (const group of groupBlocks(doc)) {
    const parent =
      group.type === 'paragraph'
        ? fragment
        : fragment.appendChild(
            target.createElement(group.type === 'bullet' ? 'ul' : 'ol'),
          );
    for (const block of group.blocks) {
      const element = target.createElement(
        group.type === 'paragraph' ? 'p' : 'li',
      );
      for (const item of block.runs) {
        let node: Node = target.createTextNode(item.text);
        if (item.italic) {
          const em = target.createElement('em');
          em.appendChild(node);
          node = em;
        }
        if (item.bold) {
          const strong = target.createElement('strong');
          strong.appendChild(node);
          node = strong;
        }
        if (item.mention !== undefined) {
          // One token: the caret steps over it and typing cannot split it.
          const token = target.createElement('span');
          token.className = 'el-rich-text__mention';
          token.setAttribute('data-mention', item.mention);
          token.setAttribute('contenteditable', 'false');
          token.appendChild(node);
          node = token;
        }
        if (item.link) {
          const anchor = target.createElement('a');
          anchor.setAttribute('href', item.link);
          anchor.appendChild(node);
          node = anchor;
        }
        element.appendChild(node);
      }
      if (!block.runs.length) {
        element.appendChild(target.createElement('br'));
      }
      parent.appendChild(element);
    }
  }
  return fragment;
}

/** The `<p>` and `<li>` elements of the editor, in block order. */
export function blockElements(root: Element): Element[] {
  return Array.from(
    root.querySelectorAll(':scope > p, :scope > ul > li, :scope > ol > li'),
  );
}

/** The model position of a DOM point inside the editor, or `null` outside a block. */
export function domToPosition(
  root: Element,
  node: Node,
  offset: number,
): ElRichTextPosition | null {
  const elements = blockElements(root);
  if (!elements.length) {
    return null;
  }
  const index = elements.findIndex(
    (element) => element === node || element.contains(node),
  );
  if (index === -1) {
    // A point between blocks, such as the editor itself: the block after it, or the end.
    const child = node === root ? root.childNodes[offset] : null;
    const next = child
      ? elements.findIndex(
          (element) => element === child || child.contains(element),
        )
      : -1;
    if (next !== -1) {
      return { block: next, offset: 0 };
    }
    const last = elements.length - 1;
    return { block: last, offset: (elements[last].textContent ?? '').length };
  }
  const range = root.ownerDocument.createRange();
  range.setStart(elements[index], 0);
  range.setEnd(node, offset);
  return { block: index, offset: range.toString().length };
}

/** The DOM point for a model position, for restoring the caret after a render. */
export function positionToDom(
  root: Element,
  position: ElRichTextPosition,
): { node: Node; offset: number } | null {
  const element = blockElements(root)[position.block];
  if (!element) {
    return null;
  }
  const walker = element.ownerDocument.createTreeWalker(element, 4);
  let text = walker.nextNode();
  let count = 0;
  let last: Node | null = null;
  while (text) {
    const length = (text.textContent ?? '').length;
    if (position.offset <= count + length) {
      return { node: text, offset: position.offset - count };
    }
    count += length;
    last = text;
    text = walker.nextNode();
  }
  return last
    ? { node: last, offset: (last.textContent ?? '').length }
    : { node: element, offset: 0 };
}
