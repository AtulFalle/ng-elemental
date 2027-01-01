import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';
import {
  euro,
  type ChartArgs,
  plotOf,
  pointAt,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Legend',
};

export default meta;
type Story = StoryObj<ChartArgs>;

const channels: ElChartDatum[] = [
  { month: 'Jan', web: 4200, app: 2600, partners: 900, retail: 1500, phone: 420, events: 180 },
  { month: 'Feb', web: 3900, app: 2800, partners: 1100, retail: 1400, phone: 380, events: 240 },
  { month: 'Mar', web: 4700, app: 3100, partners: 1000, retail: 1650, phone: 360, events: 610 },
  { month: 'Apr', web: 5100, app: 3300, partners: 1250, retail: 1500, phone: 340, events: 220 },
  { month: 'May', web: 5600, app: 3600, partners: 1300, retail: 1720, phone: 310, events: 260 },
  { month: 'Jun', web: 6000, app: 3900, partners: 1420, retail: 1810, phone: 300, events: 700 },
];
const channelSeries: ElChartSeries[] = [
  { key: 'web', label: 'Web' },
  { key: 'app', label: 'App' },
  { key: 'partners', label: 'Partners' },
  { key: 'retail', label: 'Retail' },
  { key: 'phone', label: 'Phone' },
  { key: 'events', label: 'Events' },
];

const legendTemplate = (attrs: string, width = '44rem', dir = 'ltr') => `<div dir="${dir}" style="max-width: ${width}">
  <el-chart label="Orders per channel, January to June" [data]="data" [series]="series"
    xKey="month" xLabel="Month" type="line" [valueFormat]="euro" [animate]="false"
    [(hiddenSeries)]="hidden" ${attrs} />
  <p data-testid="hidden">{{ hidden.join(',') || 'none' }}</p>
</div>`;

const legendRender = (attrs: string, width?: string, dir?: string) => () => ({
  props: { data: channels, series: channelSeries.slice(0, 3), euro, hidden: [] as string[] },
  moduleMetadata: { imports: [ElChart] },
  template: legendTemplate(attrs, width, dir),
});

const legendItem = (canvasElement: HTMLElement, name: string) =>
  Array.from(canvasElement.querySelectorAll<HTMLElement>('.el-chart-legend__toggle')).find(
    (b) => b.querySelector('.el-chart-legend__label')?.textContent?.trim() === name,
  ) as HTMLElement;

export const LegendRightWithValues: Story = {
  name: 'Legend: on the right, with live values and a total',
  render: legendRender('legendPosition="right" legendValues legendTotal="Total"'),
  play: async ({ canvasElement, step }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    const plot = plotOf(canvasElement);
    await step('The legend sits beside the plot, not over it', async () => {
      const l = legend.getBoundingClientRect();
      const p = plot.getBoundingClientRect();
      await expect(l.left).toBeGreaterThanOrEqual(p.right);
      await expect(legend).toHaveClass('el-chart-legend--column');
    });
    await step('At rest each item shows the last value, and the total adds them up', async () => {
      await expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€6,000');
      await expect(legendItem(canvasElement, 'App')).toHaveTextContent('€3,900');
      await expect(legend.querySelector('.el-chart-legend__total')).toHaveTextContent('Total€11,320');
    });
    await step('Under the crosshair the values follow the pointer, without a live region', async () => {
      pointAt(plot, 1, 6);
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€3,900'));
      await expect(legend.querySelector('.el-chart-legend__total')).toHaveTextContent('€7,800');
      await expect(legend.querySelector('[aria-live]')).toBeNull();
      plot.dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€6,000'));
    });
  },
};

export const LegendIsolate: Story = {
  name: 'Legend: Alt+click, double-click and Alt+Enter show one series',
  render: legendRender('legendValues'),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const hidden = () => canvas.getByTestId('hidden').textContent?.trim();
    await step('Alt+click shows only that series and offers Show all', async () => {
      await userEvent.keyboard('{Alt>}');
      await userEvent.click(legendItem(canvasElement, 'App'));
      await userEvent.keyboard('{/Alt}');
      await expect(hidden()).toBe('web,partners');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(1);
      await expect(legendItem(canvasElement, 'App')).toHaveAttribute('aria-pressed', 'true');
      await expect(legendItem(canvasElement, 'Web')).toHaveAttribute('aria-pressed', 'false');
      await expect(canvas.queryByRole('columnheader', { name: 'Web' })).toBeNull();
    });
    await step('Show all brings every series back and moves focus to the first item', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
      await expect(hidden()).toBe('none');
      await expect(canvas.queryByRole('button', { name: 'Show all' })).toBeNull();
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveFocus());
    });
    await step('Alt+Enter on a focused item does the same from the keyboard', async () => {
      legendItem(canvasElement, 'Partners').focus();
      await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
      await expect(hidden()).toBe('web,app');
      // Again on the only series shown: every series comes back.
      await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
      await expect(hidden()).toBe('none');
    });
    await step('A double-click shows only that series', async () => {
      await userEvent.dblClick(legendItem(canvasElement, 'Web'));
      await expect(hidden()).toBe('app,partners');
    });
  },
};

export const LegendMore: Story = {
  name: 'Legend: past legendMax, the rest go behind + N more',
  render: () => ({
    props: { data: channels, series: channelSeries, euro, hidden: [] as string[] },
    moduleMetadata: { imports: [ElChart] },
    template: legendTemplate('legendMax="3" legendValues'),
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const more = canvas.getByRole('button', { name: '+ 3 more' });
    await step('Three items, then a + 3 more button', async () => {
      await expect(canvasElement.querySelectorAll('.el-chart-legend__list > li')).toHaveLength(4);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
    });
    await step('It opens a popover with the other toggles, focus inside', async () => {
      await userEvent.click(more);
      await expect(more).toHaveAttribute('aria-expanded', 'true');
      const panel = canvas.getByRole('group', { name: 'Legend, more' });
      await waitFor(() => expect(legendItem(canvasElement, 'Retail')).toHaveFocus());
      await expect(panel).toHaveTextContent('Phone');
      await userEvent.click(legendItem(canvasElement, 'Events'));
      await expect(canvas.getByTestId('hidden')).toHaveTextContent('events');
      await expect(more).toHaveAccessibleName('+ 3 more (1 off)');
      // The pointer still rests on the item it switched off: nothing is dimmed.
      await expect(canvasElement.querySelector('.el-chart__series--dim')).toBeNull();
    });
    await step('Escape closes it and returns focus to the button', async () => {
      legendItem(canvasElement, 'Retail').focus();
      await userEvent.keyboard('{Escape}');
      await expect(canvas.queryByRole('group', { name: 'Legend, more' })).toBeNull();
      await expect(more).toHaveFocus();
    });
    await step('A click outside closes it too', async () => {
      await userEvent.click(more);
      await expect(canvas.getByRole('group', { name: 'Legend, more' })).toBeTruthy();
      await userEvent.click(canvas.getByTestId('hidden'));
      await expect(canvas.queryByRole('group', { name: 'Legend, more' })).toBeNull();
    });
  },
};

export const LegendBottom: Story = {
  name: 'Legend: below the plot',
  render: legendRender('legendPosition="bottom"'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().bottom,
    );
  },
};

export const LegendNone: Story = {
  name: 'Legend: none',
  render: legendRender('legendPosition="none"'),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.el-chart__legend')).toBeNull();
  },
};

export const LegendRightNarrow: Story = {
  name: 'Legend: on the right moves under the plot at 320 px',
  render: legendRender('legendPosition="right" legendValues', '320px'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().bottom,
    );
  },
};

export const LegendRightToLeft: Story = {
  name: 'Legend: on the right sits at the inline end right to left',
  render: legendRender('legendPosition="right" legendValues', '44rem', 'rtl'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().left,
    );
  },
};

export const LegendCustomTemplate: Story = {
  name: 'Legend: custom items with legendTemplate',
  render: () => ({
    props: { data: channels, series: channelSeries.slice(0, 3), euro, hidden: [] as string[] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <ng-template #item let-item let-i="index">
        <span class="custom-item" [style.color]="item.color" aria-hidden="true">●</span>
        <span>{{ i + 1 }}. {{ item.label }}</span>
        @if (!item.hidden) { <strong>{{ item.value }}</strong> }
      </ng-template>
      <el-chart label="Orders per channel, January to June" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="line" [valueFormat]="euro" [animate]="false"
        legendValues [legendTemplate]="item" [(hiddenSeries)]="hidden" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const web = canvas.getByRole('button', { name: '1. Web €6,000' });
    await expect(web).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(web);
    await expect(canvas.getByRole('button', { name: '1. Web' })).toHaveAttribute('aria-pressed', 'false');
  },
};
