/** Pasted and stored HTML read into an `el-rich-text` document by a small parser that needs no DOM, so it runs on the server. */
import {
  type ElRichTextDoc,
  type ElRichTextPosition,
  emptyDoc,
  normalizeDoc,
  run,
} from './rich-text-model';
import { type ElRichTextSourceNode, domToDoc } from './rich-text-input';
import { groupBlocks } from './rich-text-output';
const RAW_TEXT = new Set([
  'SCRIPT',
  'STYLE',
  'TEXTAREA',
  'TITLE',
  'NOSCRIPT',
  'IFRAME',
  'NOEMBED',
  'NOFRAMES',
  'XMP',
]);

/** Elements without a closing tag. */
const VOID = new Set([
  'AREA',
  'BASE',
  'BR',
  'COL',
  'EMBED',
  'HR',
  'IMG',
  'INPUT',
  'LINK',
  'META',
  'SOURCE',
  'TRACK',
  'WBR',
]);

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

function decodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, name: string) => {
      if (name[0] === '#') {
        const code =
          name[1] === 'x' || name[1] === 'X'
            ? parseInt(name.slice(2), 16)
            : parseInt(name.slice(1), 10);
        return code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : match;
      }
      return ENTITIES[name.toLowerCase()] ?? match;
    },
  );
}

interface ParsedElement extends ElRichTextSourceNode {
  readonly children: ElRichTextSourceNode[];
}

function textNode(text: string): ElRichTextSourceNode {
  return { nodeType: 3, textContent: text, childNodes: [] };
}

function elementNode(
  tag: string,
  attrs: Record<string, string>,
): ParsedElement {
  const children: ElRichTextSourceNode[] = [];
  return {
    nodeType: 1,
    tagName: tag,
    textContent: null,
    children,
    childNodes: children,
    getAttribute: (name) => attrs[name.toLowerCase()] ?? null,
  };
}

/**
 * A small HTML reader for pasted and passed-in HTML. It builds plain objects, never browser
 * nodes, so nothing in the input can run or load: `<script>` and `<style>` content is
 * skipped, and only the `href` and `style` attributes are read later. Works on the server.
 */
export function parseHtml(html: string): ElRichTextSourceNode {
  const root = elementNode('BODY', {});
  const stack: ParsedElement[] = [root];
  const top = () => stack[stack.length - 1];
  // Attributes are read as quoted strings or single other characters: no nested repeats, so
  // matching stays linear on any input.
  const tagPattern =
    /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\?[^>]*>|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const attrPattern =
    /([^\s/>"'=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*)))?/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(html))) {
    if (match.index > last) {
      top().children.push(
        textNode(decodeEntities(html.slice(last, match.index))),
      );
    }
    last = tagPattern.lastIndex;
    const name = match[1]?.toUpperCase();
    if (!name) {
      continue; // A comment, doctype or processing instruction.
    }
    if (match[0][1] === '/') {
      const index = stack.map((element) => element.tagName).lastIndexOf(name);
      if (index > 0) {
        stack.length = index;
      }
      continue;
    }
    if (RAW_TEXT.has(name)) {
      // Skip everything up to the closing tag.
      const close = html.toLowerCase().indexOf(`</${name.toLowerCase()}`, last);
      const end = close === -1 ? html.length : html.indexOf('>', close);
      last = end === -1 ? html.length : end + 1;
      tagPattern.lastIndex = last;
      continue;
    }
    const attrs: Record<string, string> = {};
    let attr: RegExpExecArray | null;
    attrPattern.lastIndex = 0;
    while ((attr = attrPattern.exec(match[2] ?? ''))) {
      attrs[attr[1].toLowerCase()] = decodeEntities(
        attr[2] ?? attr[3] ?? attr[4] ?? '',
      );
    }
    // A new paragraph or list item closes an open one, as browsers do.
    if (name === 'P' || name === 'LI') {
      const open = stack.map((element) => element.tagName).lastIndexOf(name);
      const list = Math.max(
        stack.map((element) => element.tagName).lastIndexOf('UL'),
        stack.map((element) => element.tagName).lastIndexOf('OL'),
      );
      if (open > 0 && (name === 'P' || open > list)) {
        stack.length = open;
      }
    }
    const element = elementNode(name, attrs);
    top().children.push(element);
    if (!VOID.has(name) && !match[0].endsWith('/>')) {
      stack.push(element);
    }
  }
  if (last < html.length) {
    top().children.push(textNode(decodeEntities(html.slice(last))));
  }
  return root;
}

/** Reads limited HTML: the allowlist above, nothing else. */
export function htmlToDoc(html: string): ElRichTextDoc {
  return html ? domToDoc(parseHtml(html)) : emptyDoc();
}

/** Plain text: one paragraph per line. */
export function textToDoc(text: string): ElRichTextDoc {
  const lines = (text ?? '').replace(/\r\n?/g, '\n').split('\n');
  return normalizeDoc(
    lines.map((line) => ({ type: 'paragraph', runs: [run(line)] })),
  );
}
