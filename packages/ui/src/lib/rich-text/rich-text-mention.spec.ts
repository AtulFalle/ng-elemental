import { htmlToDoc } from './rich-text-html';
import { markdownToDoc } from './rich-text-input';
import {
  insertMentionToken,
  mentionBeside,
  mentionIds,
  mentionQueryAt,
} from './rich-text-mention';
import { caret, run, type ElRichTextDoc } from './rich-text-model';
import { docToHtml, docToMarkdown } from './rich-text-output';

const token = (text: string, id: string) => ({ ...run(text), mention: id });
const doc: ElRichTextDoc = [
  { type: 'paragraph', runs: [run('Hi '), token('@Ada', 'ada'), run(' and @gr')] },
];

describe('rich text mentions', () => {
  it('finds the query before the caret, not inside a token or a word', () => {
    expect(mentionQueryAt(doc, caret(0, 15), ['@'])?.query).toMatchObject({
      trigger: '@',
      query: 'gr',
      start: 12,
    });
    expect(mentionQueryAt(doc, caret(0, 7), ['@'])).toBeNull();
    const email: ElRichTextDoc = [{ type: 'paragraph', runs: [run('ada@ex')] }];
    expect(mentionQueryAt(email, caret(0, 6), ['@'])).toBeNull();
  });

  it('puts a token with a space after it in place of the query', () => {
    const match = mentionQueryAt(doc, caret(0, 15), ['@']);
    if (!match) {
      throw new Error('no query');
    }
    const result = insertMentionToken(doc, match, 'grace', '@Grace Hopper');
    expect(docToHtml(result.doc)).toBe(
      '<p>Hi <span data-mention="ada">@Ada</span> and <span data-mention="grace">@Grace Hopper</span> </p>',
    );
    expect(result.selection.focus).toEqual({ block: 0, offset: 26 });
    expect(mentionIds(result.doc)).toEqual(['ada', 'grace']);
  });

  it('reaches the whole token from either edge', () => {
    const whole = { anchor: { block: 0, offset: 3 }, focus: { block: 0, offset: 7 } };
    expect(mentionBeside(doc, { block: 0, offset: 7 }, 'backward')).toEqual(whole);
    expect(mentionBeside(doc, { block: 0, offset: 3 }, 'forward')).toEqual(whole);
    expect(mentionBeside(doc, { block: 0, offset: 3 }, 'backward')).toBeNull();
    expect(mentionBeside(doc, { block: 0, offset: 8 }, 'backward')).toBeNull();
  });

  it('keeps tokens through HTML and markdown', () => {
    const html = docToHtml(doc);
    expect(mentionIds(htmlToDoc(html))).toEqual(['ada']);
    const markdown = docToMarkdown(doc);
    expect(markdown).toBe('Hi [@Ada](#mention:ada) and @gr');
    expect(docToHtml(markdownToDoc(markdown))).toBe(html);
  });

  it('escapes the id in HTML and encodes it in markdown', () => {
    const odd: ElRichTextDoc = [{ type: 'paragraph', runs: [token('@x', 'a"b c')] }];
    expect(docToHtml(odd)).toBe('<p><span data-mention="a&quot;b c">@x</span></p>');
    expect(mentionIds(markdownToDoc(docToMarkdown(odd)))).toEqual(['a"b c']);
  });
});
