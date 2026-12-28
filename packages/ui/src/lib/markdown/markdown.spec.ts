import {
  parseInline,
  parseMarkdown,
  plainText,
  safeMarkdownUrl,
  type ElMarkdownBlock,
  type ElMarkdownInline,
} from './markdown-parse';

/** Blocks without their `raw` source, for shorter expectations. */
function shape(blocks: readonly ElMarkdownBlock[]): unknown[] {
  return blocks.map((block) => {
    const { raw: _raw, ...rest } = block;
    void _raw;
    if (rest.type === 'quote') {
      return { ...rest, children: shape(rest.children) };
    }
    if (rest.type === 'list') {
      return {
        ...rest,
        items: rest.items.map((item) => ({
          ...item,
          children: shape(item.children),
        })),
      };
    }
    return rest;
  });
}

const text = (value: string): ElMarkdownInline => ({ type: 'text', text: value });

describe('parseMarkdown blocks', () => {
  it('reads ATX and setext headings and keeps their level', () => {
    expect(shape(parseMarkdown('# One\n### Three ###\nTwo\n---'))).toEqual([
      { type: 'heading', level: 1, children: [text('One')] },
      { type: 'heading', level: 3, children: [text('Three')] },
      { type: 'heading', level: 2, children: [text('Two')] },
    ]);
    expect(shape(parseMarkdown('#hashtag'))).toEqual([
      { type: 'paragraph', children: [text('#hashtag')] },
    ]);
  });

  it('splits paragraphs on blank lines and keeps soft breaks', () => {
    expect(shape(parseMarkdown('Line one\nline two\n\nNext'))).toEqual([
      { type: 'paragraph', children: [text('Line one\nline two')] },
      { type: 'paragraph', children: [text('Next')] },
    ]);
  });

  it('reads hard breaks from two spaces or a backslash', () => {
    expect(parseInline('a  \nb\\\nc')).toEqual([
      text('a'),
      { type: 'break' },
      text('b'),
      { type: 'break' },
      text('c'),
    ]);
  });

  it('reads fenced code with its language and keeps the code as written', () => {
    const [block] = parseMarkdown('```ts\nconst a = 1;\n\n<b>x</b>\n```\nafter');
    expect(block).toMatchObject({
      type: 'code',
      language: 'ts',
      code: 'const a = 1;\n\n<b>x</b>',
    });
    expect(shape(parseMarkdown('~~~\nopen fence'))).toEqual([
      { type: 'code', language: '', code: 'open fence' },
    ]);
  });

  it('reads nested lists, tight and loose', () => {
    const blocks = parseMarkdown('- one\n- two\n  - two a\n  - two b\n- three');
    expect(shape(blocks)).toEqual([
      {
        type: 'list',
        ordered: false,
        start: 1,
        tight: true,
        items: [
          { checked: null, children: [{ type: 'paragraph', children: [text('one')] }] },
          {
            checked: null,
            children: [
              { type: 'paragraph', children: [text('two')] },
              {
                type: 'list',
                ordered: false,
                start: 1,
                tight: true,
                items: [
                  { checked: null, children: [{ type: 'paragraph', children: [text('two a')] }] },
                  { checked: null, children: [{ type: 'paragraph', children: [text('two b')] }] },
                ],
              },
            ],
          },
          { checked: null, children: [{ type: 'paragraph', children: [text('three')] }] },
        ],
      },
    ]);
    const [loose] = parseMarkdown('1. first\n\n2. second');
    expect(loose).toMatchObject({ type: 'list', ordered: true, tight: false });
    const [started] = parseMarkdown('3) three\n4) four');
    expect(started).toMatchObject({ type: 'list', ordered: true, start: 3 });
  });

  it('reads task list items', () => {
    const [list] = parseMarkdown('- [x] Ship the fix\n- [ ] Write the notes');
    expect(list.type === 'list' && list.items.map((item) => item.checked)).toEqual([
      true,
      false,
    ]);
    expect(
      list.type === 'list' && plainText(
        (list.items[0].children[0] as { children: ElMarkdownInline[] }).children,
      ),
    ).toBe('Ship the fix');
  });

  it('reads block quotes with lazy lines and nested blocks', () => {
    expect(shape(parseMarkdown('> Quoted\nlazy\n>\n> - item'))).toEqual([
      {
        type: 'quote',
        children: [
          { type: 'paragraph', children: [text('Quoted\nlazy')] },
          {
            type: 'list',
            ordered: false,
            start: 1,
            tight: true,
            items: [{ checked: null, children: [{ type: 'paragraph', children: [text('item')] }] }],
          },
        ],
      },
    ]);
  });

  it('reads tables with alignment and pads short rows', () => {
    expect(
      shape(parseMarkdown('| Plan | Price |\n| :--- | ---: |\n| Team | $8 |\n| Free |')),
    ).toEqual([
      {
        type: 'table',
        align: ['left', 'right'],
        head: [[text('Plan')], [text('Price')]],
        rows: [
          [[text('Team')], [text('$8')]],
          [[text('Free')], []],
        ],
      },
    ]);
  });

  it('reads horizontal rules', () => {
    expect(shape(parseMarkdown('a\n\n***\n\n- - -'))).toEqual([
      { type: 'paragraph', children: [text('a')] },
      { type: 'rule' },
      { type: 'rule' },
    ]);
  });
});

describe('parseInline', () => {
  it('reads emphasis, strong and strikethrough', () => {
    expect(parseInline('*a* **b** _c_ __d__ ~~e~~')).toEqual([
      { type: 'em', children: [text('a')] },
      text(' '),
      { type: 'strong', children: [text('b')] },
      text(' '),
      { type: 'em', children: [text('c')] },
      text(' '),
      { type: 'strong', children: [text('d')] },
      text(' '),
      { type: 'del', children: [text('e')] },
    ]);
    expect(parseInline('***both***')).toEqual([
      { type: 'em', children: [{ type: 'strong', children: [text('both')] }] },
    ]);
  });

  it('leaves intraword underscores and lone stars as text', () => {
    expect(parseInline('snake_case_name and 2 * 3')).toEqual([
      text('snake_case_name and 2 * 3'),
    ]);
    expect(parseInline('an **open')).toEqual([text('an **open')]);
  });

  it('reads code spans and does not format inside them', () => {
    expect(parseInline('run `npm *ci*` now')).toEqual([
      text('run '),
      { type: 'code', text: 'npm *ci*' },
      text(' now'),
    ]);
    expect(parseInline('`` a ` b ``')).toEqual([{ type: 'code', text: 'a ` b' }]);
  });

  it('reads links, titles, autolinks and bare URLs', () => {
    expect(parseInline('[Docs](https://example.com/a_(b) "Read")')).toEqual([
      {
        type: 'link',
        href: 'https://example.com/a_(b)',
        title: 'Read',
        children: [text('Docs')],
      },
    ]);
    expect(parseInline('<https://x.dev> or <me@x.dev>')).toEqual([
      { type: 'link', href: 'https://x.dev', title: '', children: [text('https://x.dev')] },
      text(' or '),
      { type: 'link', href: 'mailto:me@x.dev', title: '', children: [text('me@x.dev')] },
    ]);
    expect(parseInline('See https://x.dev/path.')).toEqual([
      text('See '),
      { type: 'link', href: 'https://x.dev/path', title: '', children: [text('https://x.dev/path')] },
      text('.'),
    ]);
    expect(parseInline('[a [b](/b)](/a)')).toEqual([
      text('[a '),
      { type: 'link', href: '/b', title: '', children: [text('b')] },
      text('](/a)'),
    ]);
  });

  it('decodes escapes and entities', () => {
    expect(parseInline('\\*not em\\* &amp; &#169; &copy; &bogus;')).toEqual([
      text('*not em* & © © &bogus;'),
    ]);
  });

  it('turns images into links named by their alt text', () => {
    expect(parseInline('![Chart of Q3](https://x.dev/q3.png)')).toEqual([
      { type: 'link', href: 'https://x.dev/q3.png', title: '', children: [text('Chart of Q3')] },
    ]);
  });
});

describe('safety', () => {
  it('keeps raw HTML as text', () => {
    const blocks = parseMarkdown(
      '<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">',
    );
    expect(shape(blocks)).toEqual([
      { type: 'paragraph', children: [text('<script>alert(1)</script>')] },
      { type: 'paragraph', children: [text('<img src=x onerror="alert(1)">')] },
    ]);
  });

  it('drops javascript:, data: and other schemes from links', () => {
    for (const url of [
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      '<java\tscript:alert(1)>',
      ' javascript:alert(1)',
      'jav&#x09;ascript:alert(1)',
      'javascript&#58;alert(1)',
      'data:text/html,<b>x</b>',
      'vbscript:msgbox',
      'file:///etc/passwd',
    ]) {
      const nodes = parseInline(`[click](${url})`);
      expect(nodes.some((node) => node.type === 'link')).toBe(false);
      expect(plainText(nodes)).toBe('click');
    }
    expect(parseInline('<javascript:alert(1)>').some((n) => n.type === 'link')).toBe(
      false,
    );
  });

  it('keeps http, https, mailto and relative URLs', () => {
    expect(safeMarkdownUrl('https://x.dev')).toBe('https://x.dev');
    expect(safeMarkdownUrl('HTTP://x.dev')).toBe('HTTP://x.dev');
    expect(safeMarkdownUrl('mailto:a@b.co')).toBe('mailto:a@b.co');
    expect(safeMarkdownUrl('/docs/a?b=c:d#e')).toBe('/docs/a?b=c:d#e');
    expect(safeMarkdownUrl('#install')).toBe('#install');
    expect(safeMarkdownUrl('tel:123')).toBeNull();
  });
});

describe('streaming', () => {
  it('hides an open ** or ` at the end of the stream', () => {
    expect(shape(parseMarkdown('Refunds take **five', { streaming: true }))).toEqual([
      { type: 'paragraph', children: [text('Refunds take five')] },
    ]);
    expect(shape(parseMarkdown('Run `npm', { streaming: true }))).toEqual([
      { type: 'paragraph', children: [text('Run '), { type: 'code', text: 'npm' }] },
    ]);
    expect(shape(parseMarkdown('Done *', { streaming: true }))).toEqual([
      { type: 'paragraph', children: [text('Done ')] },
    ]);
  });

  it('shows only the text of a link whose URL is still arriving', () => {
    expect(
      shape(parseMarkdown('See [the policy](https://x.dev/ref', { streaming: true })),
    ).toEqual([{ type: 'paragraph', children: [text('See the policy')] }]);
  });

  it('holds back a table header until its divider arrives', () => {
    expect(
      shape(parseMarkdown('Prices:\n\n| Plan | Price |', { streaming: true })),
    ).toEqual([{ type: 'paragraph', children: [text('Prices:')] }]);
  });

  it('only treats the last block as unfinished', () => {
    const blocks = parseMarkdown('an **open\n\nnext **one', { streaming: true });
    expect(shape(blocks)).toEqual([
      { type: 'paragraph', children: [text('an **open')] },
      { type: 'paragraph', children: [text('next one')] },
    ]);
  });

  it('never throws on any prefix of a reply', () => {
    const reply =
      '## Refund\n\n| A | B |\n|:-:|--|\n| `x` | [y](https://y.dev) |\n\n- [x] **done** _ok_\n  1. nested\n\n> quote ~~old~~\n\n```js\nlet a\n```\n';
    for (let end = 0; end <= reply.length; end++) {
      expect(() =>
        parseMarkdown(reply.slice(0, end), { streaming: true }),
      ).not.toThrow();
    }
  });
});

describe('parseMarkdown citations', () => {
  const citation = (index: number): ElMarkdownInline => ({
    type: 'citation',
    index,
    text: `[^${index}]`,
  });

  it('reads [^n] as a numbered citation', () => {
    expect(parseInline('Refunds take 5 days [^2].')).toEqual([
      text('Refunds take 5 days '),
      citation(2),
      text('.'),
    ]);
  });

  it('leaves [^0], [^x] and links alone', () => {
    expect(plainText(parseInline('[^0] [^x]'))).toBe('[^0] [^x]');
    expect(parseInline('[^1](https://x.dev)')[0]).toEqual(citation(1));
  });

  it('keeps the reference text for plainText', () => {
    expect(plainText(parseInline('Within 60 days[^1][^3]'))).toBe('Within 60 days[^1][^3]');
  });

  it('hides a reference that is still arriving', () => {
    expect(
      shape(parseMarkdown('Card refunds take 5 days [^1', { streaming: true })),
    ).toEqual([{ type: 'paragraph', children: [text('Card refunds take 5 days ')] }]);
  });
});
