import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { expect, waitFor, within } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import type { ElMentionOption } from '../mentions/mentions';
import { ElRichText, type ElRichTextFormat } from './rich-text';

/** Sample people: a fictional team. */
const TEAM: ElMentionOption[] = [
  { id: 'ada', label: 'Ada Lovelace', description: 'Design' },
  { id: 'alan', label: 'Alan Turing', description: 'Platform' },
  { id: 'grace', label: 'Grace Hopper', description: 'Release manager' },
  { id: 'katherine', label: 'Katherine Johnson', description: 'QA' },
  { id: 'linus', label: 'Linus Park', description: 'On leave', disabled: true },
];

@Component({
  selector: 'el-rich-text-mentions-story',
  imports: [ElRichText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 36rem">
      <el-rich-text
        [(value)]="value"
        [(mentions)]="mentioned"
        [format]="format()"
        [mentionOptions]="async() ? [] : team"
        [mentionSearch]="async() ? search : null"
        ariaLabel="Review comment"
        placeholder="Type @ to mention someone"
      />
      <output data-testid="value">{{ value() }}</output>
      <output data-testid="mentions">{{ mentioned().join(', ') }}</output>
    </div>
  `,
})
class MentionsStory {
  readonly format = input<ElRichTextFormat>('html');
  /** Answer from a search function after a short wait, as a server would. */
  readonly async = input(false);
  readonly initial = input('<p>Ready for review.</p>');
  readonly value = linkedSignal(() => this.initial());
  readonly mentioned = signal<string[]>([]);
  readonly team = TEAM;

  readonly search = (query: string): Promise<ElMentionOption[]> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            TEAM.filter((person) =>
              person.label.toLowerCase().includes(query.toLowerCase()),
            ),
          ),
        40,
      ),
    );
}

const meta: Meta<MentionsStory> = {
  title: 'Components/Rich Text/Mentions',
  component: MentionsStory,
};

export default meta;
type Story = StoryObj<MentionsStory>;

/** The list, found open or closed. */
function listbox(canvasElement: HTMLElement): HTMLElement {
  return within(canvasElement).getByRole('listbox', { name: 'Suggestions', hidden: true });
}

/** Puts the caret at the end of the last block, after a token if one ends it, as a click there would. */
async function caretAtEnd(editor: HTMLElement): Promise<void> {
  editor.focus();
  const block = editor.lastElementChild;
  const last = block?.lastChild;
  if (block && last) {
    if (last.nodeType === Node.TEXT_NODE) {
      const end = (last.textContent ?? '').length;
      document.getSelection()?.setBaseAndExtent(last, end, last, end);
    } else {
      const end = block.childNodes.length;
      document.getSelection()?.setBaseAndExtent(block, end, block, end);
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 30));
}

export const Mentions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Review comment' });
    const output = canvas.getByTestId('value');
    const mentions = canvas.getByTestId('mentions');
    await waitFor(() => expect(editor).toHaveTextContent('Ready for review.'));
    await expect(editor).toHaveAttribute('aria-autocomplete', 'list');

    await step('@ at the start of a word lists the people that match', async () => {
      await caretAtEnd(editor);
      await userEvent.keyboard(' @gr');
      const list = listbox(canvasElement);
      await waitFor(() =>
        expect(within(list).getAllByRole('option')).toHaveLength(1),
      );
      await expect(within(list).getByRole('option')).toHaveTextContent('Grace Hopper');
      await expect(
        canvasElement.querySelector('.el-mention-list__sr-only'),
      ).toHaveTextContent('1 suggestion');
      await expect(editor.getAttribute('aria-activedescendant')).toMatch(/-0$/);
    });

    await step('Enter puts the pick in as one token, with a space after it', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(output).toHaveTextContent(
        '<p>Ready for review. <span data-mention="grace">@Grace Hopper</span> </p>',
      );
      await expect(mentions).toHaveTextContent('grace');
      const token = editor.querySelector('[data-mention="grace"]');
      await expect(token).toHaveAttribute('contenteditable', 'false');
      await expect(within(listbox(canvasElement)).queryAllByRole('option')).toHaveLength(0);
    });

    await step('Backspace next to the token removes all of it; undo brings it back', async () => {
      await userEvent.keyboard('{Backspace}');
      await expect(output).toHaveTextContent('@Grace Hopper</span></p>');
      await userEvent.keyboard('{Backspace}');
      await expect(output).not.toHaveTextContent('data-mention');
      await expect(mentions).toHaveTextContent('');
      await userEvent.keyboard('{Control>}z{/Control}');
      await expect(output).toHaveTextContent('data-mention="grace"');
      await expect(mentions).toHaveTextContent('grace');
    });

    await step('Arrow keys skip nothing and Escape closes the list', async () => {
      await caretAtEnd(editor);
      await userEvent.keyboard(' @a');
      const list = listbox(canvasElement);
      await waitFor(() =>
        expect(within(list).getAllByRole('option').length).toBeGreaterThan(1),
      );
      await userEvent.keyboard('{ArrowDown}');
      await expect(within(list).getAllByRole('option')[1]).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await userEvent.keyboard('{Escape}');
      await expect(within(list).queryAllByRole('option')).toHaveLength(0);
    });

    await step('A trigger inside a word, such as an email address, opens nothing', async () => {
      await userEvent.keyboard(' ada@exa');
      await expect(within(listbox(canvasElement)).queryAllByRole('option')).toHaveLength(0);
    });
  },
};

export const MarkdownAndSearch: Story = {
  name: 'Markdown value and async search',
  args: {
    format: 'markdown',
    async: true,
    initial: 'Thanks [@Ada Lovelace](#mention:ada) for the review.',
  },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const editor = canvas.getByRole('textbox', { name: 'Review comment' });
    const output = canvas.getByTestId('value');
    const mentions = canvas.getByTestId('mentions');

    await step('A mention in the markdown value shows as a token', async () => {
      await waitFor(() =>
        expect(editor.querySelector('[data-mention="ada"]')).toHaveTextContent('@Ada Lovelace'),
      );
      await expect(mentions).toHaveTextContent('ada');
    });

    await step('Results from a search function fill the list when they arrive', async () => {
      await caretAtEnd(editor);
      await userEvent.keyboard(' cc @tur');
      const list = listbox(canvasElement);
      await waitFor(() =>
        expect(within(list).getByRole('option')).toHaveTextContent('Alan Turing'),
      );
      await userEvent.keyboard('{Tab}');
      await expect(output).toHaveTextContent(
        'Thanks [@Ada Lovelace](#mention:ada) for the review. cc [@Alan Turing](#mention:alan)',
      );
      await expect(mentions).toHaveTextContent('ada, alan');
    });

    await step('A disabled person is listed but cannot be picked', async () => {
      await userEvent.keyboard('@lin');
      const list = listbox(canvasElement);
      await waitFor(() =>
        expect(within(list).getByRole('option')).toHaveAttribute('aria-disabled', 'true'),
      );
      await userEvent.click(within(list).getByRole('option'));
      await expect(output).not.toHaveTextContent('#mention:linus');
    });
  },
};
