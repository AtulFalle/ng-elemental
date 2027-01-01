import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElDonutChart, type ElDonutSlice } from './donut-chart';

const payments: ElDonutSlice[] = [
  { label: 'Card', value: 1240 },
  { label: 'Bank transfer', value: 460 },
  { label: 'PayPal', value: 210 },
  { label: 'Invoice', value: 90 },
];

/** Sample data: visits by source, with a long tail of small sources. */
const sources: ElDonutSlice[] = [
  { label: 'Search', value: 4200 },
  { label: 'Direct', value: 2600 },
  { label: 'Newsletter', value: 1300 },
  { label: 'Social', value: 900 },
  { label: 'Partners', value: 420 },
  { label: 'Ads', value: 310 },
  { label: 'Podcasts', value: 150 },
  { label: 'Events', value: 120 },
];

interface LegendArgs {
  position: 'top' | 'right' | 'bottom' | 'none';
  width: string;
  dir: 'ltr' | 'rtl';
}

const meta: Meta<LegendArgs> = {
  title: 'Components/Chart/Donut Chart/Legend layout',
  args: { position: 'right', width: '32rem', dir: 'ltr' },
  argTypes: {
    position: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'none'] },
  },
  render: (args) => ({
    props: { ...args, data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div [attr.dir]="dir" [style.max-width]="width">
      <el-donut-chart label="Payments by method, March" [data]="data" [legendPosition]="position" [animate]="false" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<LegendArgs>;

const parts = (root: HTMLElement) => ({
  host: root.querySelector('el-donut-chart') as HTMLElement,
  ring: root.querySelector('.el-donut-chart__ring') as HTMLElement,
  legend: root.querySelector('.el-donut-chart__legend') as HTMLElement,
});

/** The default: the legend sits to the right of the ring. */
export const Right: Story = {
  play: async ({ canvasElement }) => {
    const { ring, legend } = parts(canvasElement);
    await expect(legend.getBoundingClientRect().left).toBeGreaterThanOrEqual(ring.getBoundingClientRect().right);
  },
};

/** Top: the legend is above the ring and as wide as the chart. */
export const Top: Story = {
  args: { position: 'top' },
  play: async ({ canvasElement }) => {
    const { host, ring, legend } = parts(canvasElement);
    await expect(host).toHaveClass('el-donut-chart--legend-top');
    await expect(legend.getBoundingClientRect().bottom).toBeLessThanOrEqual(ring.getBoundingClientRect().top);
    await expect(legend.getBoundingClientRect().width).toBeCloseTo(host.getBoundingClientRect().width, 0);
  },
};

/** Bottom: the legend is under the ring. */
export const Bottom: Story = {
  args: { position: 'bottom' },
  play: async ({ canvasElement }) => {
    const { ring, legend } = parts(canvasElement);
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(ring.getBoundingClientRect().bottom);
  },
};

/** None: out of sight, but the list is still there for screen readers. */
export const None: Story = {
  args: { position: 'none' },
  play: async ({ canvas, canvasElement }) => {
    const { legend } = parts(canvasElement);
    await expect(legend).toHaveClass('el-donut-chart__legend--hidden');
    await expect(within(canvas.getByRole('figure')).getAllByRole('listitem')).toHaveLength(4);
  },
};

/** At 320 px the right legend wraps under the ring. */
export const RightNarrow: Story = {
  args: { width: '320px' },
  play: async ({ canvasElement }) => {
    const { ring, legend } = parts(canvasElement);
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(ring.getBoundingClientRect().bottom);
  },
};

/** Right to left: the legend sits on the left of the ring. */
export const RightToLeft: Story = {
  args: { dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { ring, legend } = parts(canvasElement);
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(ring.getBoundingClientRect().left);
  },
};

/** A template replaces how a row looks; the rows stay list items, or pressed buttons with legendToggle. */
export const Template: Story = {
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 32rem">
      <ng-template #row let-item let-i="index">
        <span data-testid="custom-row" [style.color]="item.color">●</span>
        <strong>{{ i + 1 }}. {{ item.label }}</strong>
        <span>{{ item.hidden ? 'off' : item.percentText + ' of payments' }}</span>
      </ng-template>
      <el-donut-chart label="Payments by method, March" [data]="data" legendToggle [legendTemplate]="row" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-testid="custom-row"]')).toHaveLength(4);
    const card = canvas.getByRole('button', { name: /1\. Card/ });
    await expect(card).toHaveTextContent('62% of payments');
    await userEvent.click(card);
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await expect(card).toHaveTextContent('off');
    // The shares follow the slices shown: Bank transfer is 460 of 760.
    await expect(canvas.getByRole('button', { name: /2\. Bank transfer/ })).toHaveTextContent('60.5% of payments');
  },
};

/** legendMax: rows past the limit go behind "+ N more"; screen readers still read every row. */
export const More: Story = {
  render: () => ({
    props: { data: sources },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 32rem; padding-bottom: 14rem">
      <el-donut-chart label="Visits by source, sample data" [data]="data" [legendMax]="4" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const more = canvas.getByRole('button', { name: '+ 4 more' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    const panel = canvasElement.querySelector('.el-donut-chart__panel') as HTMLElement;
    // Closed, the last four rows are out of sight but in the accessibility tree.
    await expect(within(panel).getAllByRole('listitem')).toHaveLength(4);
    await expect(panel.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.click(more);
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toHaveClass('el-donut-chart__panel--open');
    await expect(within(panel).getByText('Podcasts')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await expect(more).toHaveFocus();
  },
};

/** legendMax with legendToggle: the popover holds toggle buttons and the button counts the ones off. */
export const MoreToggle: Story = {
  render: () => ({
    props: { data: sources },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 32rem; padding-bottom: 16rem">
      <el-donut-chart label="Visits by source, sample data" [data]="data" [legendMax]="4" legendToggle [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const total = () => canvasElement.querySelector('.el-donut-chart__total')?.textContent?.trim();
    await expect(total()).toBe('10,000');
    // Closed, the rows behind the button are not in the tab order.
    await expect(canvas.queryByRole('button', { name: /^Podcasts/ })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: '+ 4 more' }));
    const podcasts = await canvas.findByRole('button', { name: /^Podcasts/ });
    await waitFor(() => expect(canvas.getByRole('button', { name: /^Partners/ })).toHaveFocus());
    await userEvent.click(podcasts);
    await expect(podcasts).toHaveAttribute('aria-pressed', 'false');
    await expect(total()).toBe('9,850');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: '+ 4 more (1 off)' })).toHaveFocus();
    // A click outside closes it.
    await userEvent.click(canvas.getByRole('button', { name: '+ 4 more (1 off)' }));
    await userEvent.click(document.body);
    await waitFor(() => expect(canvas.queryByRole('button', { name: /^Podcasts/ })).toBeNull());
  },
};
