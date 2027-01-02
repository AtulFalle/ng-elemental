import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElRichText } from './rich-text';
import {
  caretAtEnd,
  paste,
  richTextMeta,
  select,
} from './rich-text.story-shared';

const meta: Meta<ElRichText> = {
  ...richTextMeta,
  title: 'Components/Rich Text',
};

export default meta;
type Story = StoryObj<ElRichText>;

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
