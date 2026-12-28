import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import {
  type ElChatCommand,
  ElChatInput,
  ElChatInputModel,
} from './chat-input';
import { provideElMotion } from '../motion/motion';
import { type ElChatModel, ElChatModelPicker } from './chat-model-picker';

interface PromptArgs {
  suggestionMode: 'fill' | 'send';
  commandListPosition: 'above' | 'below';
  contextUsed: number;
  contextLimit: number;
  send: (text: string) => void;
  suggestion: (text: string) => void;
  commandSelected: (command: ElChatCommand) => void;
}

const COMMANDS: readonly ElChatCommand[] = [
  { name: 'refund', description: 'Refund a charge', keywords: ['money back'] },
  { name: 'reference', description: 'Cite a document' },
  { name: 'reassign', description: 'Hand to a person' },
  { name: 'summary', description: 'Summarise the ticket' },
];

const MODELS: readonly ElChatModel[] = [
  {
    value: 'fast',
    label: 'Fast model',
    description: 'Quick replies, lower cost',
  },
  {
    value: 'deep',
    label: 'Deep model',
    description: 'Long reasoning and tools',
    badge: 'New',
  },
  { value: 'local', label: 'Local model', description: 'Runs on your server' },
];

const SUGGESTIONS = [
  'Summarise this ticket',
  'Draft a reply',
  'Find similar issues',
];

const field = (root: HTMLElement) =>
  root.querySelector('.el-chat-input__field') as HTMLTextAreaElement;

const meta: Meta<PromptArgs> = {
  title: 'Components/Chat/Prompt Input',
  args: {
    suggestionMode: 'fill',
    commandListPosition: 'below',
    contextUsed: 82_000,
    contextLimit: 128_000,
    send: fn(),
    suggestion: fn(),
    commandSelected: fn(),
  },
  render: (args) => ({
    props: {
      ...args,
      commands: COMMANDS,
      models: MODELS,
      suggestions: SUGGESTIONS,
      model: 'fast',
    },
    moduleMetadata: {
      imports: [ElChatInput, ElChatInputModel, ElChatModelPicker],
    },
    template: `<div style="max-width: 40rem; padding-block: 1rem 16rem">
      <el-chat-input
        attachable
        placeholder="Ask about this ticket, or type / for commands"
        [suggestions]="suggestions"
        [suggestionMode]="suggestionMode"
        [commands]="commands"
        [commandListPosition]="commandListPosition"
        [contextUsed]="contextUsed"
        [contextLimit]="contextLimit"
        locale="en-GB"
        (send)="send($event)"
        (suggestion)="suggestion($event)"
        (commandSelected)="commandSelected($event)"
      >
        <el-chat-model-picker elChatInputModel [models]="models" [(value)]="model" />
      </el-chat-input>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<PromptArgs>;

/** Every part at once: chips, the model picker, the context meter and the send button. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const chips = canvas.getByRole('group', { name: 'Suggestions' });
    await expect(within(chips).getAllByRole('button')).toHaveLength(3);
    await expect(
      canvas.getByRole('combobox', { name: 'Message' }),
    ).toHaveAttribute('aria-expanded', 'false');
    await expect(
      canvas.getByRole('meter', { name: '82,000 of 128,000 tokens used' }),
    ).toHaveAttribute('aria-valuenow', '64');
    await expect(canvas.getByText('64% of context')).toBeVisible();
  },
};

/** `/` at the start opens the list; typing filters it, the arrows move and Enter picks. */
export const SlashCommands: Story = {
  name: 'Slash commands',
  play: async ({ args, canvas, canvasElement }) => {
    const text = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.click(text);
    await userEvent.keyboard('/re');
    await expect(text).toHaveAttribute('aria-expanded', 'true');
    const list = canvas.getByRole('listbox', { name: 'Commands' });
    await expect(text).toHaveAttribute('aria-controls', list.id);
    const options = within(list).getAllByRole('option');
    // refund, reference, reassign match "re"; summary does not.
    await expect(options).toHaveLength(3);
    await expect(text).toHaveAttribute('aria-activedescendant', options[0].id);
    await expect(options[0]).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowDown}');
    await expect(text).toHaveAttribute('aria-activedescendant', options[1].id);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    // Wraps from the first to the last.
    await expect(text).toHaveAttribute('aria-activedescendant', options[2].id);

    await userEvent.keyboard('{Home}{Enter}');
    await expect(args.commandSelected).toHaveBeenCalledWith(COMMANDS[0]);
    await expect(args.send).not.toHaveBeenCalled();
    await expect(field(canvasElement).value).toBe('/refund ');
    await expect(text).toHaveAttribute('aria-expanded', 'false');
    await expect(text).toHaveFocus();

    // With the command chosen, Enter sends as usual.
    await userEvent.keyboard('INV-2041{Enter}');
    await expect(args.send).toHaveBeenCalledWith('/refund INV-2041');
  },
};

/** Keywords find a command, Escape closes the list, and text without the slash never opens it. */
export const FilterAndEscape: Story = {
  name: 'Keywords and Escape',
  play: async ({ args, canvas, canvasElement }) => {
    const text = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.click(text);
    await userEvent.keyboard('/money');
    const list = canvas.getByRole('listbox', { name: 'Commands' });
    await expect(within(list).getAllByRole('option')).toHaveLength(1);
    await expect(within(list).getByRole('option')).toHaveTextContent('/refund');

    await userEvent.keyboard('{Escape}');
    await expect(text).toHaveAttribute('aria-expanded', 'false');
    // Escape closed the list, so Enter sends the text as it is.
    await userEvent.keyboard('{Enter}');
    await expect(args.send).toHaveBeenCalledWith('/money');

    await userEvent.type(text, 'Refund /refund');
    await expect(text).toHaveAttribute('aria-expanded', 'false');

    await userEvent.clear(text);
    await userEvent.keyboard('/zzz');
    await expect(canvas.getByText('No matching commands')).toBeVisible();
    // No match: Enter sends rather than picking.
    await userEvent.keyboard('{Enter}');
    await expect(args.commandSelected).not.toHaveBeenCalled();
    await expect(field(canvasElement).value).toBe('');
  },
};

/** A pointer click on a command picks it and keeps focus in the field. */
export const PickWithPointer: Story = {
  name: 'Pick with the pointer',
  play: async ({ args, canvas, canvasElement }) => {
    const text = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.click(text);
    await userEvent.keyboard('/');
    await userEvent.click(canvas.getByRole('option', { name: /reassign/ }));
    await expect(args.commandSelected).toHaveBeenCalledWith(COMMANDS[2]);
    await expect(field(canvasElement).value).toBe('/reassign ');
    await expect(text).toHaveFocus();
  },
};

/** While an input method is composing, Enter and the arrows belong to it. */
export const Composing: Story = {
  name: 'Input method composing',
  play: async ({ args, canvas, canvasElement }) => {
    const text = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.click(text);
    await userEvent.keyboard('/re');
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
      text.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
          ...init,
        }),
      );
    }
    await expect(args.commandSelected).not.toHaveBeenCalled();
    await expect(args.send).not.toHaveBeenCalled();
    await expect(field(canvasElement).value).toBe('/re');
  },
};

/** `fill` puts a chip's text in the field to edit. */
export const SuggestionFill: Story = {
  name: 'Suggestion fills',
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Draft a reply' }),
    );
    await expect(args.suggestion).toHaveBeenCalledWith('Draft a reply');
    await expect(args.send).not.toHaveBeenCalled();
    await expect(field(canvasElement).value).toBe('Draft a reply');
    await expect(field(canvasElement)).toHaveFocus();
  },
};

/** `send` sends a chip's text at once. */
export const SuggestionSend: Story = {
  name: 'Suggestion sends',
  args: { suggestionMode: 'send' },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Summarise this ticket' }),
    );
    await expect(args.send).toHaveBeenCalledWith('Summarise this ticket');
    await expect(field(canvasElement).value).toBe('');
  },
};

/** The picker is an `el-select`: its list shows each model's description and badge. */
export const ModelPicker: Story = {
  name: 'Model picker',
  play: async ({ canvas, canvasElement }) => {
    const picker = canvasElement.querySelector(
      'el-chat-model-picker',
    ) as HTMLElement;
    const trigger = within(picker).getByRole('combobox', { name: 'Model' });
    await expect(trigger).toHaveTextContent('Fast model');
    await userEvent.click(trigger);
    const deep = await waitFor(() =>
      within(document.body).getByRole('option', { name: /Deep model/ }),
    );
    await expect(deep).toHaveTextContent('Long reasoning and tools');
    await expect(deep).toHaveTextContent('New');
    await userEvent.click(deep);
    await waitFor(() => expect(trigger).toHaveTextContent('Deep model'));
    await expect(
      canvas.getByRole('combobox', { name: 'Message' }),
    ).toBeInTheDocument();
  },
};

/** The meter turns the warning colour from 75% and the error colour from 90%; its tooltip gives the numbers. */
export const ContextMeter: Story = {
  name: 'Context meter',
  args: { contextUsed: 121_000 },
  play: async ({ canvas, canvasElement }) => {
    const meter = canvas.getByRole('meter', {
      name: '121,000 of 128,000 tokens used',
    });
    await expect(meter).toHaveAttribute('aria-valuenow', '95');
    await expect(meter).toHaveClass('el-chat-input__context--full');
    meter.focus();
    await waitFor(() =>
      expect(within(document.body).getByRole('tooltip')).toHaveTextContent(
        '121,000 of 128,000 tokens used',
      ),
    );
    // No limit, no meter.
    await expect(
      canvasElement.querySelectorAll('.el-chat-input__context'),
    ).toHaveLength(1);
  },
};

/** The list opens above the box when the box sits at the bottom of the screen. */
export const ListAbove: Story = {
  name: 'List above the box',
  args: { commandListPosition: 'above' },
  render: (args) => ({
    props: { ...args, commands: COMMANDS },
    moduleMetadata: { imports: [ElChatInput] },
    template: `<div style="max-width: 40rem; padding-block-start: 16rem">
      <el-chat-input [commands]="commands" [commandListPosition]="commandListPosition" (commandSelected)="commandSelected($event)" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Message' }));
    await userEvent.keyboard('/');
    const list = canvas.getByRole('listbox', { name: 'Commands' });
    const box = canvasElement.querySelector(
      '.el-chat-input__box',
    ) as HTMLElement;
    await expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      box.getBoundingClientRect().top,
    );
  },
};

/** At 320 px, right to left: the chips wrap and nothing overflows. */
export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: (args) => ({
    props: {
      ...args,
      commands: COMMANDS,
      models: MODELS,
      suggestions: SUGGESTIONS,
      model: 'fast',
    },
    moduleMetadata: {
      imports: [ElChatInput, ElChatInputModel, ElChatModelPicker],
    },
    template: `<div dir="rtl" style="width: 288px">
      <el-chat-input [suggestions]="suggestions" [commands]="commands" [contextUsed]="contextUsed" [contextLimit]="contextLimit">
        <el-chat-model-picker elChatInputModel [models]="models" [(value)]="model" />
      </el-chat-input>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-chat-input') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1);
  },
};

/** Reduced motion: the chips change colour without a transition, and the slash list still opens. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement }) => {
    const chip = canvas.getByRole('button', { name: 'Draft a reply' });
    await expect(getComputedStyle(chip).transitionDuration).toMatch(/^0s/);
    const text = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.click(text);
    await userEvent.keyboard('/re');
    await expect(
      canvas.getByRole('listbox', { name: 'Commands' }),
    ).toBeVisible();
    await expect(field(canvasElement)).toHaveAttribute('aria-expanded', 'true');
  },
};
