import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// animation durations come from them.
import '../../styles/tokens.scss';
import { ElAvatar } from '../avatar/avatar';
import { ElButton } from '../button/button';
import { elIconCopy } from '../icon/icons';
import { provideElMotion } from '../motion/motion';
import { ElChatList } from './chat-list';
import {
  ElChatMessage,
  ElChatMessageActions,
  ElChatMessageAvatar,
} from './chat-message';
import { ElChatDemo, REPLY } from './chat.story-host';

const imports = [
  ElAvatar,
  ElButton,
  ElChatList,
  ElChatMessage,
  ElChatMessageActions,
  ElChatMessageAvatar,
];

const onRetry = fn();

const frame =
  'display: block; max-width: 40rem; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md)';

const meta: Meta<ElChatDemo> = {
  title: 'Components/Chat',
  component: ElChatDemo,
  args: { height: '24rem', history: 0, chunk: 6, interval: 60 },
};

export default meta;
type Story = StoryObj<ElChatDemo>;

const viewport = (root: Element) =>
  root.querySelector('.el-chat-list__viewport') as HTMLElement;
const live = (root: Element) =>
  root.querySelector(
    '.el-chat-list__sr-only[aria-live="polite"]',
  ) as HTMLElement;
const articles = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('el-chat-message'));
const distanceFromBottom = (element: HTMLElement) =>
  element.scrollHeight - element.scrollTop - element.clientHeight;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A support ticket: replies from the agent on the start side, yours on the end side. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const log = canvas.getByRole('log', { name: 'Ticket #4821' });
    await expect(log).toHaveAttribute('aria-live', 'off');
    await expect(log).toHaveAttribute('tabindex', '0');
    const messages = canvas.getAllByRole('article');
    await expect(messages).toHaveLength(4);
    await expect(messages[0]).toHaveAccessibleName('Daniel Okafor');
    await expect(messages[1]).toHaveClass('el-chat-message--outgoing');
    await expect(messages[1]).toHaveTextContent('Read');
    await expect(messages[3]).toHaveTextContent('Delivered');
    await expect(messages[0].querySelector('time')).toHaveTextContent('09:12');
    // Loaded with the page: no rise, nothing announced.
    await expect(messages[0]).not.toHaveClass('el-chat-message--enter');
    await expect(live(canvasElement)).toBeEmptyDOMElement();
    const end = messages[1].getBoundingClientRect().right;
    const start = messages[0].getBoundingClientRect().left;
    await expect(
      messages[1]
        .querySelector('.el-chat-message__bubble')!
        .getBoundingClientRect().right,
    ).toBeCloseTo(end, 0);
    await expect(
      messages[0]
        .querySelector('.el-chat-message__avatar')!
        .getBoundingClientRect().left,
    ).toBeCloseTo(start, 0);
  },
};

/** New messages from the agent are read once; your own are not read back to you. */
export const Announcements: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Agent replies' }),
    );
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        'Daniel Okafor: Done. The corrected invoice is attached to ticket #4821.',
      ),
    );
    const newest = articles(canvasElement).at(-1)!;
    await expect(newest).toHaveClass('el-chat-message--enter');

    await userEvent.click(
      canvas.getByRole('button', { name: 'Send a message' }),
    );
    await waitFor(() => expect(articles(canvasElement)).toHaveLength(6));
    await expect(articles(canvasElement).at(-1)).toHaveTextContent('Sending');
    await pause(50);
    await expect(live(canvasElement).querySelectorAll('p')).toHaveLength(1);
    await expect(live(canvasElement)).not.toHaveTextContent(
      'corrected invoice?',
    );

    await userEvent.click(
      canvas.getByRole('button', { name: 'Fail the last sent' }),
    );
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        'Not sent: Could you also send me a corrected invoice?',
      ),
    );
  },
};

/** Text that grows while it streams in: three dots first, then a caret, read once at the end. */
export const Streaming: Story = {
  args: { chunk: 8, interval: 120 },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Agent streams a reply' }),
    );
    const message = () => articles(canvasElement).at(-1)!;
    await waitFor(() => expect(message()).toHaveAttribute('aria-busy', 'true'));
    const typing = message().querySelector('.el-chat-message__typing');
    await expect(typing).toBeInTheDocument();
    await expect(typing).toHaveTextContent('Typing');
    await expect(message().querySelector('.el-chat-message__caret')).toBeNull();

    await waitFor(() =>
      expect(
        message().querySelector('.el-chat-message__text'),
      ).not.toBeEmptyDOMElement(),
    );
    await waitFor(() =>
      expect(
        message().querySelector('.el-chat-message__caret'),
      ).toBeInTheDocument(),
    );
    await expect(
      message().querySelector('.el-chat-message__typing'),
    ).toBeNull();
    // Still streaming: nothing announced yet, and the list follows the text.
    await expect(live(canvasElement)).toBeEmptyDOMElement();
    await expect(
      distanceFromBottom(viewport(canvasElement)),
    ).toBeLessThanOrEqual(16);

    await waitFor(() => expect(message()).not.toHaveAttribute('aria-busy'), {
      timeout: 5000,
    });
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(`Daniel Okafor: ${REPLY}`),
    );
    await expect(live(canvasElement).querySelectorAll('p')).toHaveLength(1);
    await expect(message().querySelector('.el-chat-message__caret')).toBeNull();
    await expect(
      distanceFromBottom(viewport(canvasElement)),
    ).toBeLessThanOrEqual(16);
  },
};

/** Forty earlier messages. Scrolling up stops the automatic scroll until you jump back down. */
export const LongList: Story = {
  args: { history: 40, height: '22rem' },
  play: async ({ canvas, canvasElement }) => {
    const list = viewport(canvasElement);
    await waitFor(() =>
      expect(distanceFromBottom(list)).toBeLessThanOrEqual(16),
    );
    await expect(
      canvas.queryByRole('button', { name: 'Jump to latest' }),
    ).toBeNull();

    list.scrollTop = 0;
    const jump = await canvas.findByRole('button', { name: 'Jump to latest' });
    await expect(jump).toBeVisible();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Agent replies' }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'New messages' }),
      ).toBeVisible(),
    );
    await pause(100);
    await expect(list.scrollTop).toBe(0);

    await userEvent.click(canvas.getByRole('button', { name: 'New messages' }));
    await waitFor(() =>
      expect(distanceFromBottom(list)).toBeLessThanOrEqual(16),
    );
    await waitFor(() =>
      expect(
        canvas.queryByRole('button', { name: /latest|new messages/i }),
      ).toBeNull(),
    );
    await expect(list).toHaveFocus();

    // Sending your own message brings you back down from anywhere.
    list.scrollTop = 0;
    await canvas.findByRole('button', { name: 'Jump to latest' });
    await userEvent.click(
      canvas.getByRole('button', { name: 'Send a message' }),
    );
    await waitFor(() =>
      expect(distanceFromBottom(list)).toBeLessThanOrEqual(16),
    );
  },
};

/**
 * The log takes focus so arrow keys, Page Up and Home scroll it. From there Tab
 * reaches the jump button; Enter goes to the latest message and focus returns to the log.
 */
export const Keyboard: Story = {
  args: { history: 30, height: '20rem' },
  play: async ({ canvas, canvasElement }) => {
    const list = viewport(canvasElement);
    list.focus();
    await expect(list).toHaveFocus();
    // What Home does in a focused scroll box.
    list.scrollTop = 0;
    const jump = await canvas.findByRole('button', { name: 'Jump to latest' });
    await userEvent.tab();
    await expect(jump).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(distanceFromBottom(list)).toBeLessThanOrEqual(16),
    );
    await expect(list).toHaveFocus();
    await waitFor(() =>
      expect(
        canvas.queryByRole('button', { name: 'Jump to latest' }),
      ).toBeNull(),
    );
  },
};

/** One of your messages did not go out: marked in the error colour, with Retry. */
export const Failed: Story = {
  render: () => ({
    props: { onRetry },
    moduleMetadata: { imports },
    template: `<el-chat-list ariaLabel="Ticket #4821" style="${frame}">
      <el-chat-message outgoing time="09:21" status="failed" (retry)="onRetry()">
        Here is the screenshot of the duplicate charge.
      </el-chat-message>
    </el-chat-list>`,
  }),
  play: async ({ canvas }) => {
    onRetry.mockClear();
    const message = canvas.getByRole('article');
    await expect(message).toHaveClass('el-chat-message--failed');
    await expect(message).toHaveTextContent('Not sent');
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(onRetry).toHaveBeenCalledOnce();
  },
};

/** Actions show on hover and keyboard focus, and stay in the Tab order. */
export const MessageActions: Story = {
  render: () => ({
    props: { copy: elIconCopy },
    moduleMetadata: { imports },
    template: `<el-chat-list ariaLabel="Ticket #4821" style="${frame}">
      <el-chat-message sender="Daniel Okafor" time="09:15">
        <el-avatar elChatMessageAvatar initials="DO" size="sm" />
        Your refund reference is RF-20931.
        <el-button elChatMessageActions variant="icon" size="sm" [iconStart]="copy" ariaLabel="Copy message" />
      </el-chat-message>
    </el-chat-list>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const actions = canvasElement.querySelector('.el-chat-message__actions')!;
    await expect(getComputedStyle(actions).opacity).toBe('0');
    const log = canvas.getByRole('log');
    log.focus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'Copy message' }),
    ).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(actions).opacity).toBe('1'));
    // The avatar repeats the sender and is hidden from screen readers.
    await expect(
      canvasElement.querySelector('.el-chat-message__avatar'),
    ).toHaveAttribute('aria-hidden', 'true');
  },
};

export const Empty: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<el-chat-list ariaLabel="Ticket #4822" style="${frame}; height: 16rem">
      <p elChatEmpty>No messages yet. Describe the problem and an agent will reply within 2 hours.</p>
    </el-chat-list>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No messages yet/)).toBeVisible();
    await expect(canvas.queryAllByRole('article')).toHaveLength(0);
  },
};

export const Loading: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<el-chat-list ariaLabel="Ticket #4821" loading style="${frame}; height: 16rem">
      <p elChatEmpty>No messages yet.</p>
    </el-chat-list>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const log = canvas.getByRole('log');
    await expect(log).toHaveAttribute('aria-busy', 'true');
    await expect(log).toHaveTextContent('Loading messages');
    await expect(canvasElement.querySelectorAll('el-skeleton')).toHaveLength(3);
    await expect(canvas.queryByText('No messages yet.')).toBeNull();
  },
};

/** Right to left: your messages move to the left side. */
export const RightToLeft: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElChatDemo] },
    template: `<div dir="rtl"><el-chat-demo [height]="height" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const [incoming, outgoing] = articles(canvasElement);
    const bubble = (element: Element) =>
      element
        .querySelector('.el-chat-message__bubble')!
        .getBoundingClientRect();
    await expect(bubble(outgoing).left).toBeLessThan(bubble(incoming).left);
    await expect(
      incoming
        .querySelector('.el-chat-message__avatar')!
        .getBoundingClientRect().right,
    ).toBeCloseTo(incoming.getBoundingClientRect().right, 0);
  },
};

/** 320 px wide: bubbles wrap and nothing scrolls sideways. */
export const Narrow: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElChatDemo] },
    template: `<div style="width: 20rem"><el-chat-demo [height]="height" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const list = viewport(canvasElement);
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Agent streams a reply' }),
    );
    const message = () => articles(canvasElement).at(-1)!;
    await waitFor(() => expect(message()).toHaveAttribute('aria-busy', 'true'));
    await expect(message()).not.toHaveClass('el-chat-message--enter');
    await expect(message()).toHaveClass('el-chat-message--still');
    const dot = message().querySelector('.el-chat-message__dot');
    if (dot) {
      await expect(getComputedStyle(dot).animationName).toBe('none');
    }
  },
};
