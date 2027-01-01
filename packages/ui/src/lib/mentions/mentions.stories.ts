import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElChatInput } from '../chat/chat-input';
import { ElTextarea } from '../textarea/textarea';
import { ElMentions, type ElMentionOption, type ElMentionSearch } from './mentions';
import { findMentionQuery, insertMention } from './mentions-utils';

/** Sample data: people and invoices of a fictional support team. */
const PEOPLE: ElMentionOption[] = [
  { id: 'u-maya', label: 'Maya Lindqvist', description: 'Support · maya@example.com' },
  { id: 'u-daniel', label: 'Daniel Okafor', description: 'Support · daniel@example.com' },
  { id: 'u-dana', label: 'Dana Whitfield', description: 'Billing · dana@example.com' },
  { id: 'u-ravi', label: 'Ravi Menon', description: 'Engineering · ravi@example.com' },
  { id: 'inv-2041', label: 'INV-2041', description: 'Refund requested', trigger: '#' },
  { id: 'inv-2057', label: 'INV-2057', description: 'Paid', trigger: '#' },
];

@Component({
  selector: 'el-mentions-story',
  imports: [ElMentions, ElTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 32rem; min-height: 20rem">
      <el-mentions [options]="people" [triggers]="['@', '#']" [(mentions)]="mentioned">
        <el-textarea [(value)]="text" ariaLabel="Comment" placeholder="Type @ to mention someone, # for an invoice" />
      </el-mentions>
      <output data-testid="text">{{ text() }}</output>
      <output data-testid="ids">{{ mentioned().join(',') }}</output>
    </div>
  `,
})
class MentionsStory {
  readonly people = PEOPLE;
  readonly text = signal('');
  readonly mentioned = signal<string[]>([]);
}

const meta: Meta<ElMentions> = {
  title: 'Components/Mentions',
  component: ElMentions,
  render: () => ({
    moduleMetadata: { imports: [MentionsStory] },
    template: `<el-mentions-story />`,
  }),
};

export default meta;
type Story = StoryObj<ElMentions>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Comment' });
    await step('Typing @da opens the list with matches', async () => {
      await userEvent.type(field, 'Can @da');
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      const options = canvas.getAllByRole('option');
      await expect(options.map((o) => o.textContent)).toEqual([
        expect.stringContaining('Daniel Okafor'),
        expect.stringContaining('Dana Whitfield'),
      ]);
      await expect(field).toHaveAttribute('aria-activedescendant', options[0].id);
    });
    await step('ArrowDown and Enter pick the second match', async () => {
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await expect(canvas.getByTestId('text')).toHaveTextContent('Can @Dana Whitfield');
      await expect(canvas.getByTestId('ids')).toHaveTextContent('u-dana');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
    });
    await step('# offers only options for that trigger; Tab picks', async () => {
      await userEvent.type(field, 'check #20');
      await expect(canvas.getAllByRole('option')).toHaveLength(2);
      await userEvent.keyboard('{Tab}');
      await expect(canvas.getByTestId('text')).toHaveTextContent('check #INV-2041');
      await expect(canvas.getByTestId('ids')).toHaveTextContent('u-dana,inv-2041');
    });
    await step('Deleting a mention drops its id', async () => {
      await userEvent.clear(field);
      await expect(canvas.getByTestId('ids')).toHaveTextContent('');
    });
  },
};

export const EscapeKeepsText: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Comment' });
    await userEvent.type(field, 'Ask @ma');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByTestId('text')).toHaveTextContent('Ask @ma');
  },
};

export const ClickToPick: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Comment' });
    await userEvent.type(field, '@ravi');
    await userEvent.click(canvas.getByRole('option', { name: /Ravi Menon/ }));
    await expect(canvas.getByTestId('text')).toHaveTextContent('@Ravi Menon');
    await expect(field).toHaveFocus();
  },
};

export const NoMatches: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Comment' });
    await userEvent.type(field, '@zz');
    await waitFor(() => expect(canvas.getByText('No matches', { selector: 'li' })).toBeVisible());
    const statuses = canvas.getAllByRole('status').map((el) => el.textContent?.trim());
    await expect(statuses).toContain('No matches');
  },
};

export const ImeComposition: Story = {
  name: 'IME composition',
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Comment' }) as HTMLTextAreaElement;
    await step('No list while composing', async () => {
      field.focus();
      field.dispatchEvent(new CompositionEvent('compositionstart'));
      field.value = '@ma';
      field.setSelectionRange(3, 3);
      field.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
      await expect(field).toHaveAttribute('aria-expanded', 'false');
    });
    await step('The list opens when composition ends', async () => {
      field.dispatchEvent(new CompositionEvent('compositionend'));
      await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
      await waitFor(() =>
        expect(canvas.getByRole('option', { name: /Maya Lindqvist/ })).toBeVisible(),
      );
    });
    await userEvent.keyboard('{Escape}');
  },
};

const searchPeople: ElMentionSearch = (query) =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          PEOPLE.filter(
            (p) => !p.trigger && p.label.toLowerCase().startsWith(query.toLowerCase()),
          ),
        ),
      200,
    ),
  );

export const AsyncSearch: Story = {
  render: () => ({
    props: { search: searchPeople },
    moduleMetadata: { imports: [ElMentions, ElTextarea] },
    template: `
      <div style="max-width: 32rem; min-height: 18rem">
        <el-mentions [search]="search" emptyText="">
          <el-textarea ariaLabel="Note" />
        </el-mentions>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Note' });
    await userEvent.type(field, '@d');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(2));
    await userEvent.type(field, 'x');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'false'));
  },
};

@Component({
  selector: 'el-mentions-chat-story',
  imports: [ElMentions, ElChatInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 32rem; min-height: 18rem">
      <el-mentions [options]="people" [(mentions)]="mentioned">
        <el-chat-input (send)="sent.set($event)" />
      </el-mentions>
      <output data-testid="sent">{{ sent() }}|{{ mentioned().join(',') }}</output>
    </div>
  `,
})
class ChatStory {
  readonly people = PEOPLE;
  readonly sent = signal('');
  readonly mentioned = signal<string[]>([]);
}

export const InChatInput: Story = {
  render: () => ({
    moduleMetadata: { imports: [ChatStory] },
    template: `<el-mentions-chat-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Message' });
    await step('Enter picks the mention instead of sending', async () => {
      await userEvent.type(field, 'Ping @mai');
      await userEvent.keyboard('{Backspace}{Enter}');
      await expect(canvas.getByTestId('sent')).toHaveTextContent('|u-maya');
    });
    await step('With the list closed, Enter sends', async () => {
      await userEvent.type(field, 'about the refund');
      await userEvent.keyboard('{Enter}');
      await expect(canvas.getByTestId('sent')).toHaveTextContent(
        'Ping @Maya Lindqvist about the refund|',
      );
    });
  },
};

export const Helpers: Story = {
  render: () => ({ template: `<p>findMentionQuery and insertMention.</p>` }),
  play: async () => {
    await expect(findMentionQuery('mail a@b.c', 10, ['@'])).toBeNull();
    await expect(findMentionQuery('hi @jo', 6, ['@'])).toEqual({
      trigger: '@',
      query: 'jo',
      start: 3,
      end: 6,
    });
    await expect(findMentionQuery('hi @jo x', 8, ['@'])).toBeNull();
    const match = { trigger: '@', query: 'jo', start: 3, end: 6 };
    await expect(insertMention('hi @jo', match, '@Jo Park')).toEqual({
      text: 'hi @Jo Park ',
      caret: 12,
    });
  },
};
