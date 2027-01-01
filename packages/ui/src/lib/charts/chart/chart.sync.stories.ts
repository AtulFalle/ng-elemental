import { Component, computed, inject } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart } from './chart';
import { ElChartHighlight } from '../core/chart-highlight';
import { ElChartSync } from '../core/chart-sync';
import { ElSparkline } from '../sparkline/sparkline';
import { ElTable } from '../../table/table';
import { ElTableColumn } from '../../table/table-column';
import {
  invoices,
  paid,
  euro,
  type ChartArgs,
  tabToPlot,
  pointAt,
  daily,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Synced and linked',
};

export default meta;
type Story = StoryObj<ChartArgs>;

// Synced charts: two charts with one syncId, and one without.
const syncRender = () => () => ({
  props: { data: invoices.slice(0, 6), paid, overdue: [{ key: 'overdue', label: 'Overdue' }], euro },
  moduleMetadata: { imports: [ElChart] },
  template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
    <el-chart data-testid="paid" label="Invoices paid" [data]="data" [series]="paid" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="invoices" [height]="160" />
    <el-chart data-testid="overdue" type="line" label="Invoices overdue" [data]="data" [series]="overdue" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="invoices" [height]="160" />
    <el-chart data-testid="other" label="Invoices paid, not synced" [data]="data" [series]="paid" xKey="month"
      [valueFormat]="euro" [animate]="false" [height]="160" />
  </div>`,
});

function chartPart(canvasElement: HTMLElement, id: string, selector: string): HTMLElement | null {
  return canvasElement.querySelector(`[data-testid="${id}"] ${selector}`);
}

export const SyncedCrosshair: Story = {
  name: 'Synced charts: one crosshair, one announcement',
  render: syncRender(),
  play: async ({ canvasElement, userEvent, step }) => {
    const plot = (id: string) => chartPart(canvasElement, id, '.el-chart__plot') as HTMLElement;
    const tooltip = (id: string) => chartPart(canvasElement, id, 'el-chart-tooltip');
    const live = (id: string) => chartPart(canvasElement, id, '[aria-live="polite"]')?.textContent?.trim() ?? '';
    await step('The pointer on one chart shows the same month on the other', async () => {
      pointAt(plot('paid'), 2, 6);
      await waitFor(() => expect(tooltip('overdue')).not.toBeNull());
      await expect(tooltip('overdue')).toHaveTextContent('Mar');
      await expect(tooltip('paid')).toHaveTextContent('Mar');
      await expect(tooltip('other')).toBeNull();
    });
    await step('Leaving the chart clears both', async () => {
      plot('paid').dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
      await waitFor(() => expect(tooltip('overdue')).toBeNull());
    });
    await step('Arrow keys move the shared crosshair; only the focused chart announces', async () => {
      await tabToPlot(canvasElement, userEvent);
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
      await waitFor(() => expect(tooltip('overdue')).toHaveTextContent('Apr'));
      await expect(live('paid')).toMatch(/^Apr: Paid .*4 of 6$/);
      await expect(live('overdue')).toBe('');
      await expect(tooltip('other')).toBeNull();
    });
  },
};

export const SyncedZoom: Story = {
  name: 'Synced charts: the zoomed range is shared',
  render: () => ({
    props: { data: daily, series: [{ key: 'users', label: 'Active users' }] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
      <el-chart data-testid="a" type="line" label="Active users" [data]="data" [series]="series" xKey="day" xType="time"
        [animate]="false" zoom syncId="days" [height]="160" />
      <el-chart data-testid="b" type="area" label="Active users, area" [data]="data" [series]="series" xKey="day" xType="time"
        [animate]="false" syncId="days" [height]="160" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const dots = (id: string) => chartPart(canvasElement, id, '.el-chart__table tbody')?.querySelectorAll('tr').length ?? 0;
    const before = dots('b');
    const plot = chartPart(canvasElement, 'a', '.el-chart__plot') as HTMLElement;
    plot.focus();
    await userEvent.keyboard('+');
    await waitFor(() => expect(dots('b')).toBeLessThan(before));
    await expect(dots('b')).toBe(dots('a'));
  },
};

// A chart, a table, a sparkline and a list linked through one syncId.
@Component({
  selector: 'el-story-linked-views',
  imports: [ElChart, ElTable, ElTableColumn, ElSparkline, ElChartHighlight],
  template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
    <el-chart data-testid="chart" label="Invoices paid" [data]="rows" [series]="series" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="linked" [height]="160" />
    <el-sparkline data-testid="spark" label="Invoices overdue" [data]="overdue" [keys]="months"
      syncId="linked" [height]="40" />
    <el-table data-testid="table" ariaLabel="Invoices per month" [data]="rows" track="month" size="sm"
      highlightRows [highlightedRow]="key()" (highlightedRowChange)="sync.highlight('linked', $event)">
      <el-table-column name="month" label="Month" />
      <el-table-column name="paid" label="Paid" />
      <el-table-column name="overdue" label="Overdue" />
    </el-table>
    <ul data-testid="list" style="display: flex; gap: 0.5rem; list-style: none; padding: 0; margin: 0">
      @for (row of rows; track row.month) {
        <li [elChartHighlight]="'linked'" [elChartHighlightKey]="row.month">
          <button type="button">{{ row.month }}</button>
        </li>
      }
    </ul>
  </div>`,
})
class StoryLinkedViews {
  protected readonly sync = inject(ElChartSync);
  protected readonly key = computed(() => this.sync.group('linked')().key);
  protected readonly rows = invoices.slice(0, 6);
  protected readonly months = this.rows.map((row) => row['month']);
  protected readonly overdue = this.rows.map((row) => row['overdue'] as number);
  protected readonly series = paid;
  protected readonly euro = euro;
}

export const LinkedTable: Story = {
  name: 'Linked table, sparkline and list',
  render: () => ({
    moduleMetadata: { imports: [StoryLinkedViews] },
    template: '<el-story-linked-views />',
  }),
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = () => chartPart(canvasElement, 'chart', 'el-chart-tooltip');
    const plot = () => chartPart(canvasElement, 'chart', '.el-chart__plot') as HTMLElement;
    const bodyRow = (month: string) =>
      [...canvasElement.querySelectorAll<HTMLElement>('[data-testid="table"] tbody .el-table__row')].find(
        (row) => row.querySelector('td')?.textContent?.trim() === month,
      ) as HTMLElement;
    const item = (month: string) =>
      [...canvasElement.querySelectorAll<HTMLElement>('[data-testid="list"] li')].find(
        (li) => li.textContent?.trim() === month,
      ) as HTMLElement;
    const dot = () => canvasElement.querySelector('[data-testid="spark"] .el-sparkline__dot');

    await step('Hovering a table row points the chart and the sparkline at it', async () => {
      bodyRow('Apr').dispatchEvent(new PointerEvent('pointerenter'));
      await waitFor(() => expect(tooltip()).toHaveTextContent('Apr'));
      await expect(bodyRow('Apr')).toHaveClass('el-table__row--highlighted');
      await expect(dot()).not.toBeNull();
      await expect(item('Apr')).toHaveAttribute('data-highlighted');
    });
    await step('Leaving the row clears the crosshair', async () => {
      bodyRow('Apr').dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(tooltip()).toBeNull());
      await expect(bodyRow('Apr')).not.toHaveClass('el-table__row--highlighted');
      await expect(dot()).toBeNull();
    });
    await step('Pointing at the chart marks the row and the list item', async () => {
      pointAt(plot(), 1, 6);
      await waitFor(() => expect(bodyRow('Feb')).toHaveClass('el-table__row--highlighted'));
      await expect(item('Feb')).toHaveClass('el-chart-highlight--active');
      await expect(item('Mar')).not.toHaveAttribute('data-highlighted');
      plot().dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
      await waitFor(() => expect(bodyRow('Feb')).not.toHaveClass('el-table__row--highlighted'));
    });
    await step('Focusing a list item moves the chart; Tab away clears it', async () => {
      const button = item('May').querySelector('button') as HTMLButtonElement;
      button.focus();
      await waitFor(() => expect(tooltip()).toHaveTextContent('May'));
      await userEvent.tab();
      await waitFor(() => expect(tooltip()).toHaveTextContent('Jun'));
      (item('Jun').querySelector('button') as HTMLButtonElement).blur();
      await waitFor(() => expect(tooltip()).toBeNull());
    });
    await step('The pointer on the sparkline moves the chart', async () => {
      const spark = canvasElement.querySelector('[data-testid="spark"]') as HTMLElement;
      const box = spark.getBoundingClientRect();
      spark.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientX: box.left + box.width - 1, clientY: box.top + 4 }),
      );
      await waitFor(() => expect(tooltip()).toHaveTextContent('Jun'));
      spark.dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(tooltip()).toBeNull());
    });
  },
};
