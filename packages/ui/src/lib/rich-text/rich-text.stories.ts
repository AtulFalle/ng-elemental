import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElRichText } from './rich-text';
import {
  type ElRichTextSelection,
} from './rich-text-model';
import {
  insertFragment,
  splitBlock,
  toggleBlockType,
  toggleMark,
} from './rich-text-edit';
import {
  docToHtml,
  docToMarkdown,
} from './rich-text-output';
import {
  markdownToDoc,
} from './rich-text-input';
import {
  htmlToDoc,
} from './rich-text-html';

/** Sample text: release notes of a fictional app. */
const NOTES =
  '<p>Version 4.2 is out.</p><ul><li>Faster sync</li><li>New export menu</li></ul><p>Read the <a href="https://example.com/notes">full notes</a>.</p>';

@Component({
  selector: 'el-rich-text-story',
  imports: [ElRichText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 36rem">
      <el-rich-text
        [(value)]="value"
        [format]="format()"
        ariaLabel="Release notes"
        placeholder="Write the release notes"
      />
      <output data-testid="value">{{ value() }}</output>
    </div>
  `,
})
class EditorStory {
  readonly value = signal(NOTES);
  readonly format = signal<'html' | 'markdown'>('html');
}

const meta: Meta<ElRichText> = {
  title: 'Components/Rich Text',
  component: ElRichText,
  render: () => ({
    moduleMetadata: { imports: [EditorStory] },
    template: `<el-rich-text-story />`,
  }),
};

export default meta;
type Story = StoryObj<ElRichText>;

/** Selects `text` inside the editor, the way a pointer drag would. */
async function select(editor: HTMLElement, text: string): Promise<void> {
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const index = (node.textContent ?? '').indexOf(text);
    if (index !== -1) {
      editor.focus();
      document
        .getSelection()
        ?.setBaseAndExtent(node, index, node, index + text.length);
      await new Promise((resolve) => setTimeout(resolve, 30));
      return;
    }
    node = walker.nextNode();
  }
  throw new Error(`"${text}" is not in the editor`);
}

/** Puts the caret at the end of the editor. */
async function caretAtEnd(editor: HTMLElement): Promise<void> {
  editor.focus();
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  document.getSelection()?.removeAllRanges();
  document.getSelection()?.addRange(range);
  await new Promise((resolve) => setTimeout(resolve, 30));
}

function paste(editor: HTMLElement, data: Record<string, string>): void {
  const transfer = new DataTransfer();
  for (const [type, value] of Object.entries(data)) {
    transfer.setData(type, value);
  }
  editor.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData: transfer,
      bubbles: true,
      cancelable: true,
    }),
  );
}

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    const output = canvas.getByTestId('value');
    await step(
      'The value renders as paragraphs, a list and a link',
      async () => {
        await waitFor(() =>
          expect(editor.querySelectorAll('li')).toHaveLength(2),
        );
        await expect(editor.querySelector('a')).toHaveAttribute(
          'href',
          'https://example.com/notes',
        );
        await expect(editor).toHaveAttribute('aria-multiline', 'true');
      },
    );
    await step('Bold from the toolbar wraps the selection', async () => {
      await select(editor, 'Faster');
      const bold = canvas.getByRole('button', { name: 'Bold' });
      await userEvent.click(bold);
      await expect(output).toHaveTextContent(
        '<li><strong>Faster</strong> sync</li>',
      );
      await waitFor(() => expect(bold).toHaveAttribute('aria-pressed', 'true'));
    });
    await step('Ctrl+I italicises', async () => {
      await select(editor, 'Version');
      await userEvent.keyboard('{Control>}i{/Control}');
      await expect(output).toHaveTextContent(
        '<p><em>Version</em> 4.2 is out.</p>',
      );
    });
    await step('Undo and redo step through the changes', async () => {
      await userEvent.keyboard('{Control>}z{/Control}');
      await expect(output).not.toHaveTextContent('<em>');
      await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
      await expect(output).not.toHaveTextContent('<strong>');
      await userEvent.click(canvas.getByRole('button', { name: 'Redo' }));
      await expect(output).toHaveTextContent('<strong>Faster</strong>');
      await userEvent.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
      await expect(output).toHaveTextContent('<em>Version</em>');
    });
  },
};

export const Lists: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    const output = canvas.getByTestId('value');
    await waitFor(() => expect(editor.querySelectorAll('li')).toHaveLength(2));
    await step('Numbered list turns the bullets into numbers', async () => {
      await select(editor, 'New export');
      const numbered = canvas.getByRole('button', { name: 'Numbered list' });
      await userEvent.click(numbered);
      await expect(output).toHaveTextContent(
        '<ul><li>Faster sync</li></ul><ol><li>New export menu</li></ol>',
      );
      await waitFor(() =>
        expect(numbered).toHaveAttribute('aria-pressed', 'true'),
      );
    });
    await step('Ctrl+Shift+8 makes a paragraph a bullet', async () => {
      await select(editor, 'Version');
      await userEvent.keyboard('{Control>}{Shift>}8{/Shift}{/Control}');
      await expect(output).toHaveTextContent(
        '<ul><li>Version 4.2 is out.</li><li>Faster sync</li></ul>',
      );
    });
    await step('Pressing the pressed button again ends the list', async () => {
      await select(editor, 'Version');
      await userEvent.click(
        canvas.getByRole('button', { name: 'Bulleted list' }),
      );
      await expect(output).toHaveTextContent(
        '<p>Version 4.2 is out.</p><ul><li>Faster sync</li></ul>',
      );
    });
  },
};

export const Typing: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    const output = canvas.getByTestId('value');
    await waitFor(() => expect(editor.querySelectorAll('li')).toHaveLength(2));
    await step(
      'Enter splits the block; typed text joins the value',
      async () => {
        await caretAtEnd(editor);
        await userEvent.keyboard('{Enter}');
        await expect(editor.querySelectorAll('p')).toHaveLength(3);
        await userEvent.keyboard('Thanks');
        await expect(output).toHaveTextContent('<p>Thanks</p>');
      },
    );
    await step('Bold at a caret applies to the next typed text', async () => {
      await userEvent.keyboard('{Control>}b{/Control}');
      await expect(
        canvas.getByRole('button', { name: 'Bold' }),
      ).toHaveAttribute('aria-pressed', 'true');
      await userEvent.keyboard('!');
      await expect(output).toHaveTextContent('<p>Thanks<strong>!</strong></p>');
    });
  },
};

export const Paste: Story = {
  play: async ({ canvas, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    const output = canvas.getByTestId('value');
    await waitFor(() => expect(editor.querySelectorAll('li')).toHaveLength(2));
    await step(
      'Pasted HTML keeps bold and links, drops scripts, styles and attributes',
      async () => {
        await caretAtEnd(editor);
        paste(editor, {
          'text/html':
            '<style>p{color:red}</style><p style="color:red" onclick="x()">Fixed <b>login</b> <a href="javascript:alert(1)">bug</a></p><script>alert(1)</script><img src=x onerror=alert(1)>',
          'text/plain': 'Fixed login bug',
        });
        await waitFor(() =>
          expect(output).toHaveTextContent(
            'full notes</a>.Fixed <strong>login</strong> bug</p>',
          ),
        );
        await expect(output).not.toHaveTextContent('script');
        await expect(output).not.toHaveTextContent('style');
        await expect(output).not.toHaveTextContent('javascript');
        await expect(editor.querySelector('img, script, style')).toBeNull();
      },
    );
    await step('Plain text pastes as paragraphs', async () => {
      await caretAtEnd(editor);
      paste(editor, { 'text/plain': ' Line one\nLine two' });
      await waitFor(() =>
        expect(output).toHaveTextContent('bug Line one</p><p>Line two</p>'),
      );
    });
  },
};

export const Link: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    const output = canvas.getByTestId('value');
    await waitFor(() => expect(editor.querySelectorAll('li')).toHaveLength(2));
    await step('Ctrl+K opens the link field for the selection', async () => {
      await select(editor, 'export menu');
      await userEvent.keyboard('{Control>}k{/Control}');
      const field = await canvas.findByRole('textbox', { name: 'Link URL' });
      await waitFor(() => expect(field).toHaveFocus());
    });
    await step('An unsafe URL is refused', async () => {
      await userEvent.type(
        canvas.getByRole('textbox', { name: 'Link URL' }),
        'javascript:alert(1)',
      );
      await userEvent.keyboard('{Enter}');
      await expect(
        canvas.getByText('Enter an http, https or mailto link, or a path.'),
      ).toBeVisible();
    });
    await step('A web address links the selection', async () => {
      const field = canvas.getByRole('textbox', { name: 'Link URL' });
      await userEvent.clear(field);
      await userEvent.type(field, 'https://example.com/export');
      await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
      await expect(output).toHaveTextContent(
        '<li>New <a href="https://example.com/export">export menu</a></li>',
      );
      await expect(editor).toHaveFocus();
    });
    await step(
      'Remove link on a caret inside a link unlinks all of it',
      async () => {
        await select(editor, 'full');
        document.getSelection()?.collapseToEnd();
        await new Promise((resolve) => setTimeout(resolve, 30));
        await userEvent.click(canvas.getByRole('button', { name: 'Link' }));
        await userEvent.click(
          await canvas.findByRole('button', { name: 'Remove link' }),
        );
        await expect(output).toHaveTextContent('<p>Read the full notes.</p>');
      },
    );
  },
};

export const Toolbar: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Formatting' });
    const buttons = Array.from(toolbar.querySelectorAll('button'));
    await step('The toolbar is one tab stop', async () => {
      await expect(
        buttons.filter((button) => button.tabIndex === 0),
      ).toHaveLength(1);
      await expect(
        buttons.map((button) => button.getAttribute('aria-label')),
      ).toEqual([
        'Bold',
        'Italic',
        'Bulleted list',
        'Numbered list',
        'Link',
        'Clear formatting',
        'Undo',
        'Redo',
      ]);
    });
    await step('Arrow keys, Home and End move between buttons', async () => {
      buttons[0].focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(buttons[1]).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      await expect(buttons[buttons.length - 1]).toHaveFocus();
      await userEvent.keyboard('{Home}');
      await expect(buttons[0]).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(buttons[buttons.length - 1]).toHaveFocus();
    });
    await step('Undo and redo are disabled with nothing to undo', async () => {
      await expect(
        canvas.getByRole('button', { name: 'Undo' }),
      ).toHaveAttribute('aria-disabled', 'true');
      await expect(
        canvas.getByRole('button', { name: 'Bold' }),
      ).toHaveAttribute('aria-pressed', 'false');
    });
    await step('Alt+F10 moves from the editor to the toolbar', async () => {
      canvas.getByRole('textbox', { name: 'Release notes' }).focus();
      await userEvent.keyboard('{Alt>}{F10}{/Alt}');
      await expect(buttons[buttons.length - 1]).toHaveFocus();
    });
  },
};

@Component({
  selector: 'el-rich-text-markdown-story',
  imports: [ElRichText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 36rem">
      <el-rich-text [(value)]="value" format="markdown" ariaLabel="Comment" />
      <pre data-testid="value">{{ value() }}</pre>
    </div>
  `,
})
class MarkdownStory {
  readonly value = signal(
    'Ship **Friday**, then:\n\n- update the _docs_\n- tell [support](https://example.com/support)',
  );
}

export const Markdown: Story = {
  render: () => ({
    moduleMetadata: { imports: [MarkdownStory] },
    template: `<el-rich-text-markdown-story />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const editor = canvas.getByRole('textbox', { name: 'Comment' });
    await waitFor(() =>
      expect(editor.querySelector('strong')).toHaveTextContent('Friday'),
    );
    await expect(editor.querySelector('em')).toHaveTextContent('docs');
    await select(editor, 'Ship');
    await userEvent.click(canvas.getByRole('button', { name: 'Italic' }));
    await expect(canvas.getByTestId('value').textContent).toBe(
      '_Ship_ **Friday**, then:\n\n- update the _docs_\n- tell [support](https://example.com/support)',
    );
  },
};

export const Empty: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElRichText] },
    template: `<div style="max-width: 36rem"><el-rich-text ariaLabel="Note" placeholder="Add a note" /></div>`,
  }),
  play: async ({ canvas }) => {
    const editor = canvas.getByRole('textbox', { name: 'Note' });
    await expect(editor).toHaveAttribute('aria-placeholder', 'Add a note');
    await expect(canvas.getByText('Add a note')).toBeVisible();
  },
};

export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElRichText] },
    props: { value: NOTES },
    template: `<div style="max-width: 36rem"><el-rich-text [value]="value" disabled ariaLabel="Release notes" /></div>`,
  }),
  play: async ({ canvas }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    await expect(editor).toHaveAttribute('contenteditable', 'false');
    await expect(editor).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  },
};

export const ReadOnly: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElRichText] },
    props: { value: NOTES },
    template: `<div style="max-width: 36rem"><el-rich-text [value]="value" readonly ariaLabel="Release notes" /></div>`,
  }),
  play: async ({ canvas }) => {
    const editor = canvas.getByRole('textbox', { name: 'Release notes' });
    await expect(editor).toHaveAttribute('aria-readonly', 'true');
    await expect(editor).toHaveAttribute('tabindex', '0');
    await waitFor(() =>
      expect(editor).toHaveTextContent('Version 4.2 is out.'),
    );
  },
};

export const ErrorState: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElRichText] },
    template: `<div style="max-width: 36rem"><el-rich-text error ariaLabel="Summary" /></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Summary' }),
    ).toHaveAttribute('aria-invalid', 'true');
  },
};

@Component({
  selector: 'el-rich-text-forms-story',
  imports: [ElRichText, FormField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 36rem">
      <el-rich-text [formField]="post.body" ariaLabel="Body" />
      <el-rich-text
        [formControl]="summary"
        format="markdown"
        ariaLabel="Summary"
      />
      <output data-testid="signal"
        >{{ model().body }}|{{ post.body().invalid() }}</output
      >
      <output data-testid="reactive">{{ summaryText() }}</output>
    </div>
  `,
})
class FormsStory {
  readonly model = signal({ body: '' });
  readonly post = form(this.model, (path) => {
    required(path.body, { message: 'Write something' });
  });
  readonly summary = new FormControl('Short **summary**');
  readonly summaryText = signal('Short **summary**');
  constructor() {
    this.summary.valueChanges.subscribe((value) =>
      this.summaryText.set(value ?? ''),
    );
  }
}

export const Forms: Story = {
  render: () => ({
    moduleMetadata: { imports: [FormsStory] },
    template: `<el-rich-text-forms-story />`,
  }),
  play: async ({ canvas, step }) => {
    await step('Signal forms: required until there is text', async () => {
      await expect(canvas.getByTestId('signal')).toHaveTextContent('|true');
      const editor = canvas.getByRole('textbox', { name: 'Body' });
      await caretAtEnd(editor);
      paste(editor, { 'text/plain': 'Hello' });
      await waitFor(() =>
        expect(canvas.getByTestId('signal')).toHaveTextContent(
          '<p>Hello</p>|false',
        ),
      );
    });
    await step(
      'Reactive forms: the markdown value renders and changes',
      async () => {
        const editor = canvas.getByRole('textbox', { name: 'Summary' });
        await waitFor(() =>
          expect(editor.querySelector('strong')).toHaveTextContent('summary'),
        );
        await select(editor, 'Short');
        editor.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'b',
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
          }),
        );
        await waitFor(() =>
          expect(canvas.getByTestId('reactive')).toHaveTextContent(
            '**Short** **summary**',
          ),
        );
      },
    );
  },
};

const sel = (block: number, from: number, to = from): ElRichTextSelection => ({
  anchor: { block, offset: from },
  focus: { block, offset: to },
});

export const ModelHelpers: Story = {
  name: 'Document model helpers',
  render: () => ({
    template: `<p>Commands are plain functions over the document.</p>`,
  }),
  play: async () => {
    const doc = htmlToDoc('<p>Hello world</p>');
    const bold = toggleMark(doc, sel(0, 0, 5), 'bold');
    await expect(docToHtml(bold)).toBe('<p><strong>Hello</strong> world</p>');
    await expect(docToHtml(toggleMark(bold, sel(0, 0, 5), 'bold'))).toBe(
      '<p>Hello world</p>',
    );
    await expect(docToMarkdown(bold)).toBe('**Hello** world');
    const split = splitBlock(doc, sel(0, 5));
    await expect(docToHtml(split.doc)).toBe('<p>Hello</p><p> world</p>');
    const listed = toggleBlockType(split.doc, sel(0, 0), 'bullet');
    await expect(docToHtml(listed)).toBe(
      '<ul><li>Hello</li></ul><p> world</p>',
    );
    const pasted = insertFragment(
      doc,
      sel(0, 5),
      htmlToDoc('<p>, big</p><p>new</p>'),
    );
    await expect(docToHtml(pasted.doc)).toBe(
      '<p>Hello, big</p><p>new world</p>',
    );
    await expect(docToMarkdown(markdownToDoc('1. one\n2. **two**'))).toBe(
      '1. one\n2. **two**',
    );
    await expect(docToHtml(htmlToDoc('<a href="javascript:x">x</a>'))).toBe(
      '<p>x</p>',
    );
    // The HTML reader: unclosed tags, entities, raw-text elements and attributes.
    await expect(docToHtml(htmlToDoc('<p>one<p>two &amp; <b>three</b>'))).toBe(
      '<p>one</p><p>two &amp; <strong>three</strong></p>',
    );
    await expect(docToHtml(htmlToDoc('<ul><li>a<li>b</ul>'))).toBe(
      '<ul><li>a</li><li>b</li></ul>',
    );
    await expect(
      docToHtml(
        htmlToDoc(
          '<p>x<script>document.write("<p>y</p>")</script><img src=x onerror="alert(1)"></p>',
        ),
      ),
    ).toBe('<p>x</p>');
    await expect(docToHtml(htmlToDoc('<p title="a > b">kept</p>'))).toBe(
      '<p>kept</p>',
    );
    // Thousands of attribute-like repeats finish at once.
    const start = performance.now();
    htmlToDoc('<A !=' + '  !='.repeat(20000));
    await expect(performance.now() - start).toBeLessThan(1000);
    await expect(
      docToHtml(
        htmlToDoc('<span style="font-weight: 700">Bold</span> &#8211; done'),
      ),
    ).toBe('<p><strong>Bold</strong> \u2013 done</p>');
  },
};
