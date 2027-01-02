import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElRichText } from './rich-text';
import { type ElRichTextSelection } from './rich-text-model';
import {
  insertFragment,
  splitBlock,
  toggleBlockType,
  toggleMark,
} from './rich-text-edit';
import { docToHtml, docToMarkdown } from './rich-text-output';
import { markdownToDoc } from './rich-text-input';
import { htmlToDoc } from './rich-text-html';
import {
  caretAtEnd,
  NOTES,
  paste,
  richTextMeta,
  select,
} from './rich-text.story-shared';

const meta: Meta<ElRichText> = {
  ...richTextMeta,
  title: 'Components/Rich Text/Markdown, states and forms',
};

export default meta;
type Story = StoryObj<ElRichText>;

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
