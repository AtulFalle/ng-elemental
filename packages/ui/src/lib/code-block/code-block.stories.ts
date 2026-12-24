import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, spyOn, userEvent, waitFor } from 'storybook/test';
import {
  ElCodeBlock,
  type ElCodeHighlighter,
  type ElCodeToken,
} from './code-block';

const CONFIG = `import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};`;

const INSTALL = 'npx @ng-elemental/cli add code-block';

const LONG = `// Long lines scroll inside the block; the page does not get wider.
const query = 'SELECT id, email, created_at, last_sign_in_at, plan, seats, billing_country FROM accounts WHERE plan = $1 ORDER BY created_at DESC LIMIT 50';`;

/**
 * A small highlighter for the stories: keywords, strings and comments. Real apps map the
 * output of the highlighter they already use to `ElCodeToken`s.
 */
const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'let',
  'return',
]);
const storyHighlighter: ElCodeHighlighter = (code) => {
  const tokens: ElCodeToken[] = [];
  const pattern = /(\/\/[^\n]*)|('[^'\n]*')|(\b[A-Za-z_]\w*\b)|(\d+)/g;
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) {
      tokens.push({ text: code.slice(last, index) });
    }
    const [text, comment, string, word, number] = match;
    if (comment) {
      tokens.push({ text, kind: 'comment' });
    } else if (string) {
      tokens.push({ text, kind: 'string' });
    } else if (word && KEYWORDS.has(word)) {
      tokens.push({ text, kind: 'keyword' });
    } else if (number) {
      tokens.push({ text, kind: 'number' });
    } else {
      tokens.push({ text });
    }
    last = index + text.length;
  }
  if (last < code.length) {
    tokens.push({ text: code.slice(last) });
  }
  return tokens;
};

const lineTexts = (root: Element) =>
  Array.from(root.querySelectorAll('.el-code-block__content')).map(
    (line) => line.textContent ?? '',
  );

const meta: Meta<ElCodeBlock> = {
  title: 'Components/Code Block',
  component: ElCodeBlock,
  args: {
    code: CONFIG,
    filename: '',
    language: 'ts',
    lineNumbers: false,
    highlightLines: '',
    copyable: true,
  },
  argTypes: {
    filename: { control: 'text' },
    lineNumbers: { control: 'boolean' },
    highlightLines: { control: 'text' },
    copyable: { control: 'boolean' },
  },
  render: (args) => ({
    props: { ...args, highlighter: storyHighlighter },
    moduleMetadata: { imports: [ElCodeBlock] },
    template: `<div style="max-width: 40rem">
      <el-code-block
        [code]="code"
        [language]="language"
        [filename]="filename"
        [lineNumbers]="lineNumbers"
        [highlightLines]="highlightLines"
        [copyable]="copyable"
        [highlighter]="highlighter"
      />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElCodeBlock>;

/** Code with a copy button, coloured by the highlighter the app passes in. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('el-code-block') as HTMLElement;
    await expect(lineTexts(block)).toEqual(CONFIG.split('\n'));
    await expect(block).toHaveAttribute('data-language', 'ts');
    await expect(
      block.querySelector('.el-code-block__token--keyword'),
    ).toHaveTextContent('import');
    await expect(
      block.querySelector('.el-code-block__token--string'),
    ).toHaveTextContent("'@angular/core'");
    // Fits its box, so it is not a stop for the keyboard.
    await expect(block.querySelector('pre')).not.toHaveAttribute('tabindex');
  },
};

/** No highlighter: the code is one colour. A one-line command keeps the button centred. */
export const PlainCommand: Story = {
  name: 'Plain command',
  render: () => ({
    props: { code: INSTALL },
    moduleMetadata: { imports: [ElCodeBlock] },
    template: `<div style="max-width: 40rem"><el-code-block [code]="code" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('el-code-block') as HTMLElement;
    await expect(block.querySelectorAll('.el-code-block__line')).toHaveLength(
      1,
    );
    await expect(
      block.querySelector('.el-code-block__token--keyword'),
    ).toBeNull();
    await expect(block.querySelector('.el-code-block__header')).toBeNull();
  },
};

/** Copy gives exactly the code: no line numbers, no trailing text. */
export const Copy: Story = {
  args: { lineNumbers: true, filename: 'app.config.ts' },
  play: async ({ canvas, canvasElement }) => {
    const writeText = spyOn(
      navigator.clipboard,
      'writeText',
    ).mockResolvedValue();
    const block = canvasElement.querySelector('el-code-block') as HTMLElement;
    await userEvent.click(
      canvas.getByRole('button', { name: 'Copy app.config.ts' }),
    );
    await expect(writeText).toHaveBeenCalledWith(CONFIG);
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Copied app.config.ts' }),
      ).toBeVisible(),
    );
    await expect(
      block.querySelector('.el-code-block__status'),
    ).toHaveTextContent('Copied');
  },
};

/** A bar with the file name, numbered lines, and line 6 marked. */
export const FileNameAndLines: Story = {
  name: 'File name and marked lines',
  args: {
    filename: 'app.config.ts',
    lineNumbers: true,
    highlightLines: '6',
  },
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('el-code-block') as HTMLElement;
    await expect(
      block.querySelector('.el-code-block__filename'),
    ).toHaveTextContent('app.config.ts');
    const numbers = Array.from(
      block.querySelectorAll('.el-code-block__number'),
    );
    await expect(numbers.map((n) => n.textContent)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ]);
    await expect(numbers[0]).toHaveAttribute('aria-hidden', 'true');
    const marked = Array.from(
      block.querySelectorAll('.el-code-block__line--highlighted'),
    ).map((line) => line.querySelector('.el-code-block__content')?.textContent);
    await expect(marked).toEqual(CONFIG.split('\n').slice(5, 6));
  },
};

/** Long lines scroll inside the block, and the block takes keyboard focus so it can scroll. */
export const LongLines: Story = {
  name: 'Long lines',
  args: { code: LONG, lineNumbers: true },
  render: (args) => ({
    props: { ...args, highlighter: storyHighlighter },
    moduleMetadata: { imports: [ElCodeBlock] },
    template: `<button type="button">Before</button>
      <div style="max-width: 20rem; margin-block: 1rem">
        <el-code-block [code]="code" [lineNumbers]="lineNumbers" [highlighter]="highlighter" />
      </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const pre = canvasElement.querySelector('pre') as HTMLElement;
    await waitFor(() => expect(pre).toHaveAttribute('tabindex', '0'));
    await expect(pre).toHaveAttribute('role', 'group');
    await expect(pre).toHaveAttribute('aria-label', 'Code');
    await expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);

    canvas.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();
    await expect(pre).toHaveFocus();
  },
};

/** Without the copy button, for code that is only read. */
export const NoCopy: Story = {
  name: 'Without copy',
  args: { copyable: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/** In a right-to-left page the code still runs left to right; the bar follows the page. */
export const RightToLeft: Story = {
  name: 'Right to left',
  args: { filename: 'app.config.ts', lineNumbers: true },
  render: (args) => ({
    props: { ...args, highlighter: storyHighlighter },
    moduleMetadata: { imports: [ElCodeBlock] },
    template: `<div dir="rtl" style="max-width: 40rem">
      <el-code-block [code]="code" [filename]="filename" [lineNumbers]="lineNumbers" [highlighter]="highlighter" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const pre = canvasElement.querySelector('pre') as HTMLElement;
    await expect(pre).toHaveAttribute('dir', 'ltr');
    await expect(getComputedStyle(pre).direction).toBe('ltr');
  },
};

/** At 320 px the block keeps its width and the code scrolls. */
export const Narrow: Story = {
  args: { filename: 'app.config.ts' },
  render: (args) => ({
    props: { ...args, highlighter: storyHighlighter },
    moduleMetadata: { imports: [ElCodeBlock] },
    template: `<div style="width: 320px">
      <el-code-block [code]="code" [filename]="filename" [highlighter]="highlighter" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector('el-code-block') as HTMLElement;
    await expect(block.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  },
};
