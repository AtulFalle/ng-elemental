import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElAvatar } from '../avatar/avatar';
import { ElChatList } from '../chat/chat-list';
import { ElChatMessage, ElChatMessageAvatar } from '../chat/chat-message';
import { ElMarkdown } from './markdown';
import { MARKDOWN_REPLY, MarkdownStreamDemo } from './markdown.story-host';

const md = (root: HTMLElement, index = 0) =>
  root.querySelectorAll('el-markdown')[index] as HTMLElement;

const meta: Meta<ElMarkdown> = {
  title: 'Components/Markdown',
  component: ElMarkdown,
  args: { source: MARKDOWN_REPLY, streaming: false, linkTarget: '' },
  argTypes: {
    source: { control: 'text' },
    linkTarget: { control: 'select', options: ['', '_blank'] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElMarkdown] },
    template: `<div style="max-width: 40rem">
      <el-markdown [source]="source" [streaming]="streaming" [linkTarget]="linkTarget" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElMarkdown>;

/** A support reply with a heading, lists, a table, a quote, a task list, code and a link. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const root = md(canvasElement);
    await expect(root.querySelector('h3')).toHaveTextContent('Refund for order #4821');
    await expect(root.querySelector('h1, h2')).toBeNull();
    await expect(root.querySelector('strong')).toHaveTextContent('$48.00');
    await expect(root.querySelector('ol > li ul')).not.toBeNull();
    await expect(root.querySelectorAll('table th')).toHaveLength(4);
    await expect(root.querySelector('th:nth-child(3)')).toHaveStyle({
      textAlign: 'right',
    });
    await expect(root.querySelector('blockquote')).toHaveTextContent('19 March');
    const checks = root.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
    await expect(Array.from(checks).map((c) => c.checked)).toEqual([true, false]);
    await expect(root.querySelector('el-code-block')).toHaveAttribute(
      'data-language',
      'sh',
    );
    const link = root.querySelector('a') as HTMLAnchorElement;
    await expect(link).toHaveAttribute('href', 'https://example.com/help/refunds');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('title', 'Help centre');
    await expect(root.querySelector('hr')).not.toBeNull();
  },
};

/**
 * Text arrives in 5-character chunks. Finished blocks keep their DOM nodes, and an open
 * `**` or a table header without its divider never shows.
 */
export const Streaming: Story = {
  render: () => ({
    moduleMetadata: { imports: [MarkdownStreamDemo] },
    template: `<el-markdown-stream-demo [interval]="5" />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Stream the reply' }));
    const root = md(canvasElement);
    await waitFor(() => expect(root).toHaveAttribute('aria-busy', 'true'));
    await waitFor(() => expect(root.querySelector('h3')).not.toBeNull());
    const heading = root.querySelector('h3');
    let sawSyntax = false;
    await waitFor(
      () => {
        if (/\*\*|\|\s*:?---/.test(root.textContent ?? '')) {
          sawSyntax = true;
        }
        expect(root.hasAttribute('aria-busy')).toBe(false);
      },
      { timeout: 10000, interval: 10 },
    );
    await expect(sawSyntax).toBe(false);
    // The heading streamed first and is still the same element.
    await expect(root.querySelector('h3')).toBe(heading);
    await expect(root.querySelectorAll('table')).toHaveLength(1);
  },
};

/** Raw HTML shows as text, and links with other schemes than http, https and mailto are dropped. */
export const UntrustedInput: Story = {
  name: 'Untrusted input',
  args: {
    source: `A reply that tries to run code:

<script>alert('x')</script>

<img src="x" onerror="alert('x')">

[Open the invoice](javascript:alert('x')) and [this one](data:text/html,hi) stay text.
[This link](https://example.com/invoices/4821) and <mailto:billing@example.com> work.`,
  },
  play: async ({ canvasElement }) => {
    const root = md(canvasElement);
    await expect(root.querySelector('script, img')).toBeNull();
    await expect(root).toHaveTextContent("<script>alert('x')</script>");
    await expect(root).toHaveTextContent('onerror=');
    const links = Array.from(root.querySelectorAll('a'));
    await expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://example.com/invoices/4821',
      'mailto:billing@example.com',
    ]);
    await expect(root).toHaveTextContent('Open the invoice and this one stay text.');
  },
};

/** `linkTarget="_blank"` opens links in a new tab; `rel` stays `noopener noreferrer`. */
export const NewTabLinks: Story = {
  name: 'Links in a new tab',
  args: {
    source: 'Track the parcel on the [carrier site](https://example.com/track/4821).',
    linkTarget: '_blank',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'carrier site' });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    link.focus();
    await expect(link).toHaveFocus();
  },
};

/** An agent reply in a chat thread. The bubble's size and colour carry into the markdown. */
export const InAChatMessage: Story = {
  name: 'In a chat message',
  render: () => ({
    moduleMetadata: {
      imports: [ElMarkdown, ElChatList, ElChatMessage, ElChatMessageAvatar, ElAvatar],
    },
    props: {
      reply: `I found two charges for **order #4821**:

| Date | Amount |
| --- | ---: |
| 12 Mar | $48.00 |
| 12 Mar | $48.00 |

I refunded the second one. Check it with \`billing refund status\`.`,
    },
    template: `
      <el-chat-list ariaLabel="Ticket #4821" style="height: 26rem; max-width: 36rem">
        <el-chat-message outgoing time="09:12" status="read">I was charged twice for my last order.</el-chat-message>
        <el-chat-message sender="Billing agent" time="09:13">
          <el-avatar elChatMessageAvatar initials="BA" size="sm" />
          <el-markdown [source]="reply" />
        </el-chat-message>
      </el-chat-list>
    `,
  }),
  play: async ({ canvasElement }) => {
    const root = md(canvasElement);
    await expect(root.querySelector('strong')).toHaveTextContent('order #4821');
    await expect(root.querySelectorAll('tbody tr')).toHaveLength(2);
    await expect(root.querySelector('code')).toHaveTextContent('billing refund status');
  },
};

/** At 320 px a wide table scrolls inside its box and takes a Tab stop; the page does not scroll. */
export const NarrowWidth: Story = {
  name: 'Narrow width',
  render: () => ({
    moduleMetadata: { imports: [ElMarkdown] },
    props: {
      source: `| Order | Customer | Placed | Shipped | Carrier | Amount |
| --- | --- | --- | --- | --- | ---: |
| #4821 | Priya Raman | 12 Mar | 13 Mar | DHL Express | $48.00 |

A long link: https://example.com/help/refunds/very/long/path/that/keeps/going/without/a/break`,
    },
    template: `<div style="width: 20rem"><el-markdown [source]="source" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const root = md(canvasElement);
    const wrap = root.querySelector('.el-markdown__table-wrap') as HTMLElement;
    await waitFor(() => expect(wrap).toHaveAttribute('tabindex', '0'));
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
    await userEvent.tab();
    await expect(wrap).toHaveFocus();
  },
};

/** Right-to-left text: lists, quotes and table cells start on the right. */
export const RightToLeft: Story = {
  name: 'Right to left',
  args: {
    source: `## الاسترداد

تم استرداد **48 دولارًا** إلى بطاقتك.

- يظهر المبلغ خلال 3 أيام
- ستصلك رسالة عند اكتماله

> راسلنا إذا لم يصل المبلغ.`,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElMarkdown] },
    template: `<div dir="rtl" style="max-width: 32rem"><el-markdown [source]="source" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const root = md(canvasElement);
    const list = root.querySelector('ul') as HTMLElement;
    await expect(getComputedStyle(list).paddingInlineStart).not.toBe('0px');
    await expect(getComputedStyle(list).direction).toBe('rtl');
    await expect(root.querySelector('h2')).toHaveTextContent('الاسترداد');
  },
};

/** Empty source renders nothing, so a message can show its typing dots instead. */
export const Empty: Story = {
  args: { source: '' },
  play: async ({ canvasElement }) => {
    await expect(md(canvasElement).children).toHaveLength(0);
  },
};
