import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';
import { ElChartBrush } from './chart-brush';
import { type ElChartRange } from '../core/scale';
import { provideElMotion } from '../../motion/motion';
import {
  type ChartArgs,
  plotOf,
  liveText,
  tabToPlot,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Zoom and range',
};

export default meta;
type Story = StoryObj<ChartArgs>;

/** Sample data: 90 days of active users from 1 January 2026. */
const activeDays: ElChartDatum[] = Array.from({ length: 90 }, (_, i) => ({
  day: new Date(2026, 0, 1 + i),
  users: Math.round(48 + 14 * Math.sin(i / 6) + 8 * Math.sin(i / 2.3) + i / 6),
}));

const usersSeries: ElChartSeries[] = [{ key: 'users', label: 'Active users' }];

const zoomPoint = fn();

function bodyRows(canvasElement: HTMLElement): number {
  return canvasElement.querySelectorAll('.el-chart-table__table:not(.el-chart-table__table--references) tbody tr').length;
}

export const ZoomButtonsAndKeys: Story = {
  name: 'Zoom: buttons, + and - keys, arrows pan',
  render: () => ({
    props: { data: activeDays, series: usersSeries, range: null as ElChartRange | null },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="area" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const zoomIn = canvas.getByRole('button', { name: 'Zoom in' });
    const zoomOut = canvas.getByRole('button', { name: 'Zoom out' });
    const reset = canvas.getByRole('button', { name: 'Reset zoom' });
    await expect(zoomOut).toBeDisabled();
    await expect(reset).toBeDisabled();
    await expect(bodyRows(canvasElement)).toBe(90);
    await userEvent.click(zoomIn);
    // Half the rows, around the middle.
    await expect(bodyRows(canvasElement)).toBe(45);
    await expect(zoomOut).toBeEnabled();
    await expect(liveText(canvasElement)).toBe('Showing Jan 24, 2026 to Mar 9, 2026, 45 of 90');

    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('+');
    await expect(bodyRows(canvasElement)).toBe(23);
    await userEvent.keyboard('-');
    await expect(bodyRows(canvasElement)).toBe(46);
    // Home, then Left past the first row on screen, moves the view a day back.
    await userEvent.keyboard('{Home}');
    const first = () => canvasElement.querySelector('.el-chart-table__table tbody th')?.textContent?.trim();
    const before = first();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(first()).not.toBe(before);
    await expect(liveText(canvasElement)).toMatch(/^.+: Active users \d+\. \d+ of 90$/);

    await userEvent.click(reset);
    await expect(bodyRows(canvasElement)).toBe(90);
    await expect(reset).toBeDisabled();
  },
};

export const ZoomPointer: Story = {
  name: 'Zoom: drag to pan, Ctrl + wheel, double-click resets',
  render: () => ({
    props: {
      data: activeDays,
      series: usersSeries,
      range: { from: new Date(2026, 1, 1), to: new Date(2026, 1, 28) } as ElChartRange | null,
      onPoint: zoomPoint,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="line" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" (pointClick)="onPoint($event)" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    zoomPoint.mockClear();
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    await expect(bodyRows(canvasElement)).toBe(28);
    const first = () => canvasElement.querySelector('.el-chart-table__table tbody th')?.textContent?.trim();
    await expect(first()).toBe('Feb 1, 2026');

    // Drag right by a quarter of the plot: the view moves about 7 days back.
    const y = rect.top + rect.height / 2;
    const start = rect.left + rect.width / 2;
    const at = (x: number) => ({ bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y });
    plot.dispatchEvent(new PointerEvent('pointerdown', at(start)));
    plot.dispatchEvent(new PointerEvent('pointermove', at(start + rect.width / 8)));
    plot.dispatchEvent(new PointerEvent('pointermove', at(start + rect.width / 4)));
    plot.dispatchEvent(new PointerEvent('pointerup', at(start + rect.width / 4)));
    plot.dispatchEvent(new MouseEvent('click', at(start + rect.width / 4)));
    await waitFor(() => expect(first()).toMatch(/^Jan 2[4-6], 2026$/));
    await expect(bodyRows(canvasElement)).toBe(28);
    // The click that ends a drag does not pick a point.
    await expect(zoomPoint).not.toHaveBeenCalled();

    // A plain wheel leaves the zoom alone; with Ctrl it zooms in.
    plot.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -100, clientX: start, clientY: y }));
    await expect(bodyRows(canvasElement)).toBe(28);
    const ctrl = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -100, ctrlKey: true, clientX: start, clientY: y });
    plot.dispatchEvent(ctrl);
    await expect(ctrl.defaultPrevented).toBe(true);
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(22));

    plot.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(90));
  },
};

export const ZoomPinch: Story = {
  name: 'Zoom: pinch',
  render: () => ({
    props: { data: activeDays, series: usersSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="line" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    const mid = rect.left + rect.width / 2;
    const touch = (id: number, x: number) => ({ bubbles: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y });
    plot.dispatchEvent(new PointerEvent('pointerdown', touch(1, mid - 40)));
    plot.dispatchEvent(new PointerEvent('pointerdown', touch(2, mid + 40)));
    // The fingers move twice as far apart: half the days.
    plot.dispatchEvent(new PointerEvent('pointermove', touch(2, mid + 120)));
    plot.dispatchEvent(new PointerEvent('pointerup', touch(2, mid + 120)));
    plot.dispatchEvent(new PointerEvent('pointerup', touch(1, mid - 40)));
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(45));
  },
};

export const RangeAndBrush: Story = {
  name: 'Range from a select, shared with a brush',
  render: () => ({
    props: {
      data: activeDays,
      series: usersSeries,
      range: null as ElChartRange | null,
      last: (days: number) => ({ from: new Date(2026, 2, 31 - days + 1), to: new Date(2026, 2, 31) }),
    },
    moduleMetadata: { imports: [ElChart, ElChartBrush] },
    template: `<div style="max-width: 44rem; display: grid; gap: 0.5rem">
      <div>
        <button type="button" (click)="range = last(7)">7 days</button>
        <button type="button" (click)="range = last(30)">30 days</button>
        <button type="button" (click)="range = null">90 days</button>
      </div>
      <el-chart label="Active users per day" type="area" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" />
      <el-chart-brush label="days shown" [data]="data" xKey="day" valueKey="users"
        xType="time" [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [startThumb, endThumb] = canvas.getAllByRole('slider');
    await expect(startThumb).toHaveAccessibleName('Start of days shown');
    await expect(startThumb).toHaveAttribute('aria-valuenow', '0');
    await expect(endThumb).toHaveAttribute('aria-valuetext', 'Mar 31, 2026');
    await userEvent.click(canvas.getByRole('button', { name: '7 days' }));
    await expect(bodyRows(canvasElement)).toBe(7);
    await expect(startThumb).toHaveAttribute('aria-valuetext', 'Mar 25, 2026');
    await expect(startThumb).toHaveAttribute('aria-valuenow', '83');

    // The thumbs are sliders: moving one changes the chart.
    startThumb.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(startThumb).toHaveAttribute('aria-valuetext', 'Mar 24, 2026');
    await expect(bodyRows(canvasElement)).toBe(8);
    await userEvent.keyboard('{Home}');
    await expect(bodyRows(canvasElement)).toBe(90);
    endThumb.focus();
    await userEvent.keyboard('{PageDown}');
    await expect(endThumb).toHaveAttribute('aria-valuenow', '80');
    await expect(bodyRows(canvasElement)).toBe(81);
    // The thumbs stop a day apart.
    await userEvent.keyboard('{Home}');
    await expect(endThumb).toHaveAttribute('aria-valuenow', '1');
    await expect(canvasElement.querySelector('.el-chart-brush__labels')?.textContent?.trim()).toBe(
      'Jan 1, 2026 – Jan 2, 2026',
    );
  },
};

export const BrushDrag: Story = {
  name: 'Brush: drag the window and a thumb',
  render: () => ({
    props: {
      data: activeDays,
      range: { from: new Date(2026, 0, 1), to: new Date(2026, 0, 30) } as ElChartRange | null,
    },
    moduleMetadata: { imports: [ElChartBrush] },
    template: `<div style="width: 36rem">
      <el-chart-brush label="days shown" [data]="data" xKey="day" valueKey="users"
        xType="time" [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const [startThumb, endThumb] = canvas.getAllByRole('slider');
    const track = canvasElement.querySelector('.el-chart-brush__track') as HTMLElement;
    const win = canvasElement.querySelector('.el-chart-brush__window') as HTMLElement;
    const rect = track.getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    const step = rect.width / 89;
    const at = (x: number) => ({ bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y });
    const winStart = win.getBoundingClientRect().left + 20;
    win.dispatchEvent(new PointerEvent('pointerdown', at(winStart)));
    track.dispatchEvent(new PointerEvent('pointermove', at(winStart + step * 10)));
    track.dispatchEvent(new PointerEvent('pointerup', at(winStart + step * 10)));
    await waitFor(() => expect(startThumb).toHaveAttribute('aria-valuenow', '10'));
    await expect(endThumb).toHaveAttribute('aria-valuenow', '39');

    const thumbX = endThumb.getBoundingClientRect().left + endThumb.getBoundingClientRect().width / 2;
    endThumb.dispatchEvent(new PointerEvent('pointerdown', at(thumbX)));
    track.dispatchEvent(new PointerEvent('pointermove', at(rect.left + step * 60)));
    track.dispatchEvent(new PointerEvent('pointerup', at(rect.left + step * 60)));
    await waitFor(() => expect(endThumb).toHaveAttribute('aria-valuenow', '60'));
    await expect(startThumb).toHaveAttribute('aria-valuenow', '10');
  },
};

export const ZoomReducedMotion: Story = {
  name: 'Zoom: reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: ZoomButtonsAndKeys.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const path = () => canvasElement.querySelector('.el-chart__line')?.getAttribute('d');
    const before = path();
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    // The new view is drawn at once: no transition on the paths.
    await expect(path()).not.toBe(before);
    const line = canvasElement.querySelector('.el-chart__line') as Element;
    await expect(getComputedStyle(line).transitionDuration).toBe('0s');
  },
};
