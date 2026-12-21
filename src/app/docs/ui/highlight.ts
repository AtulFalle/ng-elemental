/** What a piece of code is, for its colour. `plain` text keeps the default colour. */
export type CodeTokenKind =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'string'
  | 'tag'
  | 'attr'
  | 'name'
  | 'punct';

export interface CodeToken {
  readonly kind: CodeTokenKind;
  readonly text: string;
}

type Mode = 'html' | 'ts' | 'css' | 'shell';

const TS_KEYWORDS = new Set(
  (
    'abstract as async await boolean break case catch class const continue declare default delete do else enum ' +
    'export extends false finally for from function get if implements import in instanceof interface is keyof let ' +
    'never new null number object of private protected public readonly return satisfies set static string super ' +
    'switch this throw true try type typeof undefined unknown var void while yield'
  ).split(' '),
);

const SHELL_LINE = /^(npx|npm|pnpm|yarn|bun|ng|nx|git|curl|cd|mkdir)\s/;
const TEMPLATE_BLOCK =
  /@(if|else if|else|for|empty|switch|case|default|defer|placeholder|loading|error|let)\b/y;
const CSS_LINE =
  /^(@(use|forward|import|media|layer|include|mixin|font-face|supports|property|keyframes|container)\b|--[\w-]+\s*:|\$[\w-]+\s*:|:root|:host|[.#&*:[][\w-]*[^;]*[{,]$)/;
const CSS_ELEMENT_RULE = /^[a-z][\w-]*(?:[\s.#:>,][^;=()]*)?\{$/;
const TS_LINE =
  /^(export|import|const|let|class|interface|type|function|if|for|return|async|private|protected|readonly|@[A-Z])\b/;

/**
 * Splits code into coloured pieces. Small on purpose: it knows the four things the docs show
 * (Angular templates, TypeScript, SCSS and shell commands) and one snippet can mix them, with
 * a blank line in between. The pieces always add up to the input.
 */
export function highlight(code: string, language = ''): CodeToken[] {
  if (language === 'text') {
    return code ? [{ kind: 'plain', text: code }] : [];
  }
  const out = new Tokens();
  for (const part of splitByMode(code, language)) {
    scan(part.text, part.mode, out);
  }
  return out.list;
}

class Tokens {
  readonly list: CodeToken[] = [];

  add(kind: CodeTokenKind, text: string): void {
    const last = this.list[this.list.length - 1] as CodeToken | undefined;
    if (!text) {
      return;
    }
    if (last?.kind === kind) {
      this.list[this.list.length - 1] = { kind, text: last.text + text };
    } else {
      this.list.push({ kind, text });
    }
  }
}

function splitByMode(code: string, language: string) {
  const parts: { mode: Mode; text: string }[] = [];
  let mode: Mode =
    language === 'html'
      ? 'html'
      : language === 'scss' || language === 'css'
        ? 'css'
        : 'ts';
  // Blocks between blank lines; the blank lines stay with the block before them.
  for (const block of code.match(/[^]+?(?:\n[ \t]*\n+|$)/g) ?? []) {
    mode = modeOf(block, mode);
    const last = parts[parts.length - 1] as (typeof parts)[number] | undefined;
    if (last?.mode === mode) {
      last.text += block;
    } else {
      parts.push({ mode, text: block });
    }
  }
  return parts;
}

/** Mode of a block, from its first line that is not a comment. Indented blocks continue the one before. */
function modeOf(block: string, current: Mode): Mode {
  const line = block
    .replace(/^(?:\s*(?:\/\*[^]*?\*\/|\/\/.*|#\s.*)(?:\n|$))+/, '')
    .split('\n')[0]
    .trimEnd();
  if (/^\s/.test(line) || !line) {
    return current;
  }
  if (line.startsWith('<')) {
    return 'html';
  }
  if (SHELL_LINE.test(line)) {
    return 'shell';
  }
  if (TS_LINE.test(line)) {
    return 'ts';
  }
  if (CSS_LINE.test(line) || CSS_ELEMENT_RULE.test(line)) {
    return 'css';
  }
  TEMPLATE_BLOCK.lastIndex = 0;
  if (TEMPLATE_BLOCK.test(line)) {
    return 'html';
  }
  // `expanded = signal(…)` after a template.
  return current === 'html' && /^[\w$]+\s*[=(:{]/.test(line) ? 'ts' : current;
}

function scan(code: string, mode: Mode, out: Tokens): void {
  switch (mode) {
    case 'html':
      return scanHtml(code, out);
    case 'ts':
      return scanTs(code, out);
    case 'css':
      return scanCss(code, out);
    case 'shell':
      return scanShell(code, out);
  }
}

/** Reads `pattern` (sticky) at `at`; returns the matched text or ''. */
function read(pattern: RegExp, code: string, at: number): string {
  pattern.lastIndex = at;
  return pattern.exec(code)?.[0] ?? '';
}

type Rule = readonly [RegExp, CodeTokenKind];

/** First rule that matches wins; anything else is plain text, one character at a time. */
function scanRules(code: string, rules: readonly Rule[], out: Tokens): void {
  let at = 0;
  while (at < code.length) {
    let text = '';
    for (const [pattern, kind] of rules) {
      text = read(pattern, code, at);
      if (text) {
        out.add(kind, text);
        break;
      }
    }
    if (!text) {
      text = code[at];
      out.add('plain', text);
    }
    at += text.length;
  }
}

const HTML_TAG: readonly Rule[] = [
  [/\s+/y, 'plain'],
  [/"[^"]*"|'[^']*'/y, 'string'],
  [/[^\s=>/"']+/y, 'attr'],
  [/=/y, 'punct'],
];

function scanHtml(code: string, out: Tokens): void {
  let at = 0;
  while (at < code.length) {
    const comment = read(/<!--[^]*?-->|^[ \t]*(?:\/\/.*|\/\*[^]*?\*\/)/my, code, at);
    if (comment) {
      out.add('comment', comment);
      at += comment.length;
      continue;
    }
    const open = read(/<\/?[a-zA-Z][\w-]*/y, code, at);
    if (open) {
      const name = open.replace(/^<\/?/, '');
      out.add('punct', open.slice(0, open.length - name.length));
      out.add('tag', name);
      at += open.length;
      const rest = read(/(?:"[^"]*"|'[^']*'|[^"'>])*/y, code, at);
      const attrs = rest.endsWith('/') ? rest.slice(0, -1) : rest;
      scanRules(attrs, HTML_TAG, out);
      at += attrs.length;
      const close = read(/\/?>/y, code, at);
      out.add('punct', close);
      at += close.length;
      if (name === 'style' || name === 'script') {
        const end = code.indexOf(`</${name}`, at);
        if (end > at && !open.startsWith('</')) {
          scan(code.slice(at, end), name === 'style' ? 'css' : 'ts', out);
          at = end;
        }
      }
      continue;
    }
    const binding = read(/\{\{[^]*?\}\}/y, code, at);
    if (binding) {
      out.add('punct', '{{');
      scanTs(binding.slice(2, -2), out);
      out.add('punct', '}}');
      at += binding.length;
      continue;
    }
    const block = read(TEMPLATE_BLOCK, code, at);
    if (block) {
      out.add('keyword', block);
      at += block.length;
      const condition = read(/\s*\([^\n]*\)(?=\s*\{)/y, code, at);
      scanTs(condition, out);
      at += condition.length;
      continue;
    }
    out.add('plain', code[at]);
    at += 1;
  }
}

function scanTs(code: string, out: Tokens): void {
  let at = 0;
  /** The name before a `:`, to know what a template literal holds. */
  let key = '';
  while (at < code.length) {
    const comment = read(/\/\/.*|\/\*[^]*?\*\//y, code, at);
    if (comment) {
      out.add('comment', comment);
      at += comment.length;
      continue;
    }
    const literal = read(/`(?:\\[^]|[^`\\])*`/y, code, at);
    if (literal && (key === 'template' || key === 'styles')) {
      out.add('punct', '`');
      scan(literal.slice(1, -1), key === 'template' ? 'html' : 'css', out);
      out.add('punct', '`');
      at += literal.length;
      continue;
    }
    const quoted =
      literal || read(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/y, code, at);
    if (quoted) {
      // A quoted key in JSON.
      const isKey = !!read(/\s*:/y, code, at + quoted.length);
      out.add(isKey && quoted[0] === '"' ? 'attr' : 'string', quoted);
      at += quoted.length;
      continue;
    }
    const decorator = read(/@[A-Z]\w*/y, code, at);
    if (decorator) {
      out.add('name', decorator);
      at += decorator.length;
      continue;
    }
    const word = read(/[A-Za-z_$][\w$]*/y, code, at);
    if (word) {
      const afterDot = code[at - 1] === '.' && code[at - 2] !== '.';
      const isKey = !!read(/\??\s*:/y, code, at + word.length);
      if (!afterDot && !isKey && TS_KEYWORDS.has(word)) {
        out.add('keyword', word);
      } else if (/^[A-Z]/.test(word)) {
        out.add('tag', word);
      } else if (read(/\s*(?:<[^()\n]*>)?\(/y, code, at + word.length)) {
        out.add('name', word);
      } else {
        out.add('plain', word);
      }
      at += word.length;
      key = isKey ? word : '';
      continue;
    }
    const number = read(/\d[\d_.]*(?:e\d+)?/y, code, at);
    if (number) {
      out.add('attr', number);
      at += number.length;
      continue;
    }
    if (/[^\s:]/.test(code[at])) {
      // `styles: [`…`]` keeps its key; any other character ends it.
      key = code[at] === '[' ? key : '';
    }
    out.add(/[{}()[\];,.]/.test(code[at]) ? 'punct' : 'plain', code[at]);
    at += 1;
  }
}

const CSS_RULES: readonly Rule[] = [
  [/\/\/.*|\/\*[^]*?\*\//y, 'comment'],
  [/"[^"\n]*"|'[^'\n]*'/y, 'string'],
  [/@[\w-]+/y, 'keyword'],
  [/!important\b/y, 'keyword'],
  [/--[\w-]+|\$[\w-]+/y, 'attr'],
  [/#[0-9a-fA-F]{3,8}\b(?=[\s;,)])/y, 'name'],
  // A property ends in `: value;`, a selector such as `a:hover {` does not.
  [/[a-z-]+(?=\s*:[^{}]*[;}])/y, 'tag'],
  [/[a-z-]+(?=\()/y, 'name'],
  [/[.#&:]{1,2}[a-zA-Z][\w-]*(?=[^;{}]*\{)/y, 'keyword'],
  [/-?\d*\.?\d+(?:[a-z]+|%)?/y, 'name'],
  [/[\w-]+/y, 'plain'],
  [/[{}();,:]/y, 'punct'],
];

function scanCss(code: string, out: Tokens): void {
  scanRules(code, CSS_RULES, out);
}

const SHELL_RULES: readonly Rule[] = [
  [/(?<=^|\s)#.*/my, 'comment'],
  [/"[^"\n]*"|'[^'\n]*'/y, 'string'],
  [/^[ \t]*[\w./-]+/my, 'tag'],
  [/(?<=\s)--?[a-zA-Z][\w-]*/y, 'attr'],
  [/\S+/y, 'plain'],
];

function scanShell(code: string, out: Tokens): void {
  scanRules(code, SHELL_RULES, out);
}
