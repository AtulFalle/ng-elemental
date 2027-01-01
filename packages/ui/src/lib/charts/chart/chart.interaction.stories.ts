import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart } from './chart';
import {
  invoices,
  paidAndOverdue,
  euro,
  type ChartArgs,
  plotOf,
  liveText,
  tabToPlot,
  signups,
  plans,
  onLegend,
  onPoint,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Pointer and keyboard',
};

export default meta;
type Story = StoryObj<ChartArgs>;

const interactiveTemplate = `<div style="max-width: 40rem">
  <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
    xKey="month" xLabel="Month" [valueFormat]="euro"
    (legendClick)="onLegend($event)" (pointClick)="onPoint($event)" />
</div>`;

export const LegendToggles: Story = {
  name: 'Legend switches series on and off',
  render: () => ({
    props: { data: invoices.slice(0, 6), series: paidAndOverdue, euro, onLegend, onPoint },
    moduleMetadata: { imports: [ElChart] },
    template: interactiveTemplate,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const top = () =>
      Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).at(-1)?.textContent?.trim();
    await step('Each legend item is a pressed button', async () => {
      const paidButton = canvas.getByRole('button', { name: 'Paid' });
      await expect(paidButton).toHaveAttribute('aria-pressed', 'true');
      await expect(canvas.getByRole('button', { name: 'Overdue' })).toHaveAttribute('aria-pressed', 'true');
    });

    await step('Switching off Paid rescales the axis to Overdue', async () => {
      await expect(top()).toBe('8,000');
      await userEvent.click(canvas.getByRole('button', { name: 'Paid' }));
      await expect(canvas.getByRole('button', { name: 'Paid' })).toHaveAttribute('aria-pressed', 'false');
      await expect(onLegend).toHaveBeenLastCalledWith({ key: 'paid', hidden: true });
      await expect(top()).toBe('1,000');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(1);
      await expect(canvas.queryByRole('columnheader', { name: 'Paid' })).toBeNull();
    });

    await step('Pressing it again brings it back', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Paid' }));
      await expect(onLegend).toHaveBeenLastCalledWith({ key: 'paid', hidden: false });
      await expect(top()).toBe('8,000');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(2);
    });
  },
};

export const SeriesHover: Story = {
  name: 'Hovering a series dims the others',
  render: LegendToggles.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const groups = () => Array.from(canvasElement.querySelectorAll('.el-chart__series'));
    await userEvent.hover(canvas.getByRole('button', { name: 'Overdue' }));
    await expect(groups()[0]).toHaveClass('el-chart__series--dim');
    await expect(groups()[1]).not.toHaveClass('el-chart__series--dim');
    await userEvent.unhover(canvas.getByRole('button', { name: 'Overdue' }));
    await expect(groups()[0]).not.toHaveClass('el-chart__series--dim');

    // The keyboard path: focusing a legend button does the same.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Paid' })).toHaveFocus();
    await expect(groups()[1]).toHaveClass('el-chart__series--dim');
  },
};

export const KeyboardSeriesAndEnter: Story = {
  name: 'Keyboard: series and Enter',
  render: LegendToggles.render,
  play: async ({ canvasElement, userEvent }) => {
    onPoint.mockClear();
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toBe('Feb: Paid €3,800, Overdue €910. 2 of 6');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    // Only the chosen series is announced, once per move.
    await expect(liveText(canvasElement)).toBe('Feb: Overdue €910. 2 of 6');
    const groups = canvasElement.querySelectorAll('.el-chart__series');
    await expect(groups[0]).toHaveClass('el-chart__series--dim');
    await userEvent.keyboard('{Enter}');
    await expect(onPoint).toHaveBeenLastCalledWith({ key: 'overdue', index: 1, x: 'Feb', value: 910 });
    await userEvent.keyboard('{Escape}');
    await expect(groups[0]).not.toHaveClass('el-chart__series--dim');
    await expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull();
  },
};

export const PointerClick: Story = {
  name: 'Clicking a bar',
  render: LegendToggles.render,
  play: async ({ canvasElement }) => {
    onPoint.mockClear();
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    // The middle of March, low down: the Overdue bar is the closest.
    const x = rect.left + (2.5 / 6) * rect.width;
    const y = rect.bottom - 4;
    plot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
    plot.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }));
    await expect(onPoint).toHaveBeenLastCalledWith({ key: 'overdue', index: 2, x: 'Mar', value: 420 });
  },
};

export const TouchTap: Story = {
  name: 'Touch: tap shows, tap elsewhere hides',
  render: LegendToggles.render,
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    const at = { bubbles: true, pointerType: 'touch', clientX: rect.left + rect.width * 0.1, clientY: rect.top + 20 };
    plot.dispatchEvent(new PointerEvent('pointerdown', at));
    plot.dispatchEvent(new PointerEvent('pointerleave', at));
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-chart-tooltip')).toHaveTextContent('Jan'),
    );
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    await waitFor(() => expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull());
  },
};

export const HiddenSeriesInput: Story = {
  name: 'Series hidden from the start',
  render: () => ({
    props: { data: signups, series: plans, hidden: ['free'] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="New sign-ups per plan, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" stacked [hiddenSeries]="hidden" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Free' })).toHaveAttribute('aria-pressed', 'false');
    // Team and Business only: 210 + 74 = 284, so the axis ends at 300.
    const top = Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).at(-1);
    await expect(top?.textContent?.trim()).toBe('300');
  },
};

export const SelectNone: Story = {
  name: 'Selection: off by default, Space emits pointClick',
  render: LegendToggles.render,
  play: async ({ canvasElement, userEvent }) => {
    onPoint.mockClear();
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard(' ');
    await expect(onPoint).toHaveBeenCalledTimes(1);
    await expect(canvasElement.querySelector('.el-chart__bar--selected')).toBeNull();
  },
};
