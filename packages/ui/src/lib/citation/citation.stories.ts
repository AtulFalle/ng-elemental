import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElMarkdown } from '../markdown/markdown';
import { provideElMotion } from '../motion/motion';
import { ElSources } from '../sources/sources';
import { ElCitation, ElSourceIcon, type ElSource } from './citation';

const imports = [ElCitation, ElSources, ElSourceIcon, ElMarkdown];

const sources: readonly ElSource[] = [
  {
    title: 'Refund policy for duplicate charges',
    url: 'https://help.example.com/refunds/duplicates',
    snippet:
      'If you were charged twice for one invoice, we refund the extra charge in full within 60 days of the payment.',
  },
  {
    title: 'How long card refunds take',
    url: 'https://bank.example/help/card-refunds',
    site: 'bank.example',
    snippet:
      'Card refunds usually appear on your statement within 5 to 10 business days.',
  },
  {
    title: 'Ticket #4821 history',
    site: 'internal',
    snippet: 'Two charges of €960 on 14 Dec.',
  },
];

const meta: Meta<ElCitation> = {
  title: 'Components/Citation',
  component: ElCitation,
  render: () => ({
    props: { sources },
    moduleMetadata: { imports },
    template: `<div style="max-width: 40rem">
      <p>Duplicate charges are refunded in full within 60 days <el-citation [index]="1" [source]="sources[0]" />.
      Card refunds take 5 to 10 business days to appear <el-citation [index]="2" [source]="sources[1]" />.</p>
      <el-sources [sources]="sources" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElCitation>;

/** Each chip is a link named after its source, and focus opens its card. Escape closes it. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const second = canvas.getByRole('link', {
      name: 'Source 2: How long card refunds take',
    });
    await expect(second).toHaveAttribute('href', sources[1].url);
    await expect(second).toHaveTextContent('2');
    second.focus();
    const title = await screen.findByText('How long card refunds take', {
      selector: '.el-citation__title',
    });
    await waitFor(() => expect(title).toBeVisible());
    const card = title.closest('.el-citation__card') as HTMLElement;
    await expect(card).toHaveTextContent('bank.example');
    await expect(card).toHaveTextContent('5 to 10 business days');
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        screen.queryByText('How long card refunds take', {
          selector: '.el-citation__title',
        }),
      ).toBeNull(),
    );
    await expect(second).toHaveFocus();
  },
};

/** Hovering a chip opens the same card, with the host name taken from the URL. */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(
      canvas.getByRole('link', {
        name: 'Source 1: Refund policy for duplicate charges',
      }),
    );
    const title = await screen.findByText(
      'Refund policy for duplicate charges',
      {
        selector: '.el-citation__title',
      },
    );
    await waitFor(() => expect(title).toBeVisible());
    const card = title.closest('.el-citation__card') as HTMLElement;
    await expect(card.querySelector('.el-citation__site')).toHaveTextContent(
      'help.example.com',
    );
    await expect(card).toHaveTextContent('we refund the extra charge');
  },
};

/** A source without a URL is a button, still named and still opening its card. */
export const WithoutUrl: Story = {
  name: 'Without a URL',
  render: () => ({
    props: { source: sources[2] },
    moduleMetadata: { imports },
    template: `<p>Both charges were on 14 Dec <el-citation [index]="3" [source]="source" />.</p>`,
  }),
  play: async ({ canvas }) => {
    const chip = canvas.getByRole('button', {
      name: 'Source 3: Ticket #4821 history',
    });
    chip.focus();
    const title = await screen.findByText('Ticket #4821 history', {
      selector: '.el-citation__title',
    });
    await waitFor(() => expect(title).toBeVisible());
    await expect(title.closest('.el-citation__card')).toHaveTextContent(
      'internal',
    );
  },
};

/** `[^n]` references inside `el-markdown` become citations when it has `sources`. */
export const InMarkdown: Story = {
  name: 'In markdown',
  render: () => ({
    props: {
      sources,
      reply:
        'Duplicate charges are refunded in full within 60 days[^1]. Card refunds take **5 to 10 business days**[^2]. A [^9] with no source stays text.',
    },
    moduleMetadata: { imports },
    template: `<div style="max-width: 40rem"><el-markdown [source]="reply" [sources]="sources" /><el-sources [sources]="sources" /></div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('link', {
        name: 'Source 1: Refund policy for duplicate charges',
      }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', {
        name: 'Source 2: How long card refunds take',
      }),
    ).toBeVisible();
    await expect(
      canvasElement.querySelectorAll('el-markdown el-citation'),
    ).toHaveLength(2);
    await expect(canvasElement.querySelector('el-markdown')).toHaveTextContent(
      'A [^9] with no source',
    );
  },
};

/** The label template can be translated; `{index}` and `{title}` are filled in. */
export const Translated: Story = {
  render: () => ({
    props: { source: sources[1] },
    moduleMetadata: { imports },
    template: `<p>Remboursé sous 10 jours <el-citation [index]="2" [source]="source" label="Source {index} : {title}" />.</p>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', {
        name: 'Source 2 : How long card refunds take',
      }),
    ).toBeVisible();
  },
};

/** Reduced motion: the list opens without the height animation, and the card does not slide. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Used 3 sources' }),
    );
    const content = canvasElement.querySelector(
      'el-collapsible-content',
    ) as HTMLElement;
    await expect(getComputedStyle(content).transitionDuration).toMatch(/^0s/);
    await expect(canvas.getByRole('list', { name: 'Sources' })).toBeVisible();
  },
};

/** Right to left at 320 px: long titles wrap in the card and in the list. */
export const RightToLeftNarrow: Story = {
  name: 'Right to left, narrow',
  render: () => ({
    props: {
      sources: [
        {
          title:
            'سياسة استرداد المبالغ المدفوعة مرتين لنفس الفاتورة خلال ستين يوماً من تاريخ الدفع',
          url: 'https://help.example.com/ar/refunds',
          snippet: 'نرد المبلغ الزائد بالكامل.',
        },
      ],
    },
    moduleMetadata: { imports },
    template: `<div dir="rtl" style="width: 20rem"><p>تُرد المبالغ المكررة بالكامل <el-citation [index]="1" [source]="sources[0]" label="المصدر {index}: {title}" />.</p><el-sources [sources]="sources" [open]="true" label="استُخدم مصدر واحد" listLabel="المصادر" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('el-sources') as HTMLElement;
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth + 1);
    (canvasElement.querySelector('.el-citation__chip') as HTMLElement).focus();
    const title = await screen.findByText(/سياسة استرداد/, {
      selector: '.el-citation__title',
    });
    await waitFor(() => expect(title).toBeVisible());
    const card = title.closest('.el-hover-card') as HTMLElement;
    await expect(card.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  },
};
