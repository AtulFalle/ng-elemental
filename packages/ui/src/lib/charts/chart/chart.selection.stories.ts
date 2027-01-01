import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ElChart, type ElChartReference } from './chart';
import {
  invoices,
  paid,
  paidAndOverdue,
  euro,
  type ChartArgs,
  plotOf,
  liveText,
  tabToPlot,
  regions,
  revenue,
  euroShort,
  onPoint,
  clickBar,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Selection and targets',
};

export default meta;
type Story = StoryObj<ChartArgs>;

const onSelection = fn();

const selectionRender = (mode: 'single' | 'multiple', type: 'bar' | 'line' = 'bar') => () => ({
  props: { data: invoices.slice(0, 6), series: paidAndOverdue, euro, selected: [] as string[], onSelection, mode, type },
  moduleMetadata: { imports: [ElChart] },
  template: `<div style="max-width: 40rem">
    <el-chart label="Paid and overdue invoices, January to June" [data]="data" [series]="series"
      xKey="month" xLabel="Month" [type]="type" [valueFormat]="euro" [animate]="false"
      [selectable]="mode" [(selected)]="selected" (selectionChange)="onSelection($event)" />
    <p data-testid="selected">{{ selected.join(',') || 'none' }}</p>
  </div>`,
});

export const SelectSingle: Story = {
  name: 'Selection: single',
  render: selectionRender('single'),
  play: async ({ canvas, canvasElement, step }) => {
    const plot = plotOf(canvasElement);
    const selected = () => canvas.getByTestId('selected').textContent?.trim();
    await step('A click selects the point, outlines it and dims the rest', async () => {
      clickBar(plot, 2, 6);
      await waitFor(() => expect(selected()).not.toBe('none'));
      await expect(selected()).toMatch(/^(paid|overdue):2$/);
      await expect(canvasElement.querySelector('.el-chart__bar--selected')).not.toBeNull();
      await expect(canvasElement.querySelectorAll('.el-chart__bar--dim')).toHaveLength(2);
      await expect(onSelection).toHaveBeenLastCalledWith(
        expect.objectContaining({ keys: [selected()], points: [expect.objectContaining({ index: 2, x: 'Mar' })] }),
      );
      await expect(liveText(canvasElement)).toMatch(/^Mar, (Paid|Overdue): selected\. 1 selected$/);
    });
    await step('Another click moves the selection; the same one again clears it', async () => {
      clickBar(plot, 4, 6);
      await waitFor(() => expect(selected()).toMatch(/:4$/));
      clickBar(plot, 4, 6);
      await waitFor(() => expect(selected()).toBe('none'));
      await expect(canvasElement.querySelector('.el-chart__bar--selected')).toBeNull();
      await expect(liveText(canvasElement)).toMatch(/not selected\. 0 selected$/);
    });
  },
};

export const SelectMultipleKeyboard: Story = {
  name: 'Selection: multiple with Space, Shift and Ctrl',
  render: selectionRender('multiple'),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const selected = () => canvas.getByTestId('selected').textContent?.trim();
    await tabToPlot(canvasElement, userEvent);
    await step('Space selects the focused point and announces the count', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');
      await expect(selected()).toBe('paid:0');
      await expect(liveText(canvasElement)).toBe('Jan, Paid: selected. 1 selected');
    });
    await step('Space on another point adds it', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight} ');
      await expect(selected()).toBe('paid:0,paid:2');
      await expect(liveText(canvasElement)).toBe('Mar, Paid: selected. 2 selected');
    });
    await step('Shift+Space selects the range from the last point', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{Shift>} {/Shift}');
      await expect(selected()).toBe('paid:2,paid:3,paid:4');
      await expect(liveText(canvasElement)).toBe('May, Paid: selected. 3 selected');
    });
    await step('Ctrl+click adds a point of the other series', async () => {
      const plot = plotOf(canvasElement);
      // Overdue bars are low: aim near the bottom of the plot so the closest series is Overdue.
      const rect = plot.getBoundingClientRect();
      const x = rect.left + (0.5 / 6) * rect.width;
      plot.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: rect.bottom - 4 }));
      plot.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true, clientX: x, clientY: rect.bottom - 4 }));
      await waitFor(() => expect(selected()).toBe('paid:2,paid:3,paid:4,overdue:0'));
    });
    await step('Enter still emits pointClick without changing the selection', async () => {
      plotOf(canvasElement).focus();
      await userEvent.keyboard('{Enter}');
      await expect(selected()).toBe('paid:2,paid:3,paid:4,overdue:0');
    });
  },
};

export const SelectLine: Story = {
  name: 'Selection: points on a line get a ring',
  render: selectionRender('multiple', 'line'),
  play: async ({ canvasElement, userEvent }) => {
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('{ArrowDown}{ArrowRight} ');
    await expect(canvasElement.querySelectorAll('.el-chart__dot--selected')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.el-chart__series--unselected')).toHaveLength(2);
    await expect(plotOf(canvasElement).getAttribute('aria-describedby') ?? '').toContain('el-chart-hint');
    const hint = canvasElement.querySelector('[id^="el-chart-hint"]');
    await expect(hint).toHaveTextContent('Space selects it.');
  },
};

const onReference = fn();

export const DraggableTarget: Story = {
  name: 'References: a draggable target line',
  render: () => ({
    props: {
      data: invoices.slice(0, 6),
      series: paid,
      euro,
      onReference,
      onPoint,
      references: [
        { kind: 'line', label: 'Monthly target', value: 5000, draggable: true, min: 0, max: 8000, step: 100, style: 'solid' },
      ] as ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Invoices paid, January to June" [data]="data" [series]="series" xKey="month"
        xLabel="Month" [valueFormat]="euro" [animate]="false" [references]="references" showTable
        (referenceValueChange)="onReference($event)" (pointClick)="onPoint($event)" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const slider = canvas.getByRole('slider', { name: 'Monthly target' });
    await step('The line has a slider with its value, min and max', async () => {
      await expect(slider).toHaveAttribute('aria-valuenow', '5000');
      await expect(slider).toHaveAttribute('aria-valuemin', '0');
      await expect(slider).toHaveAttribute('aria-valuemax', '8000');
      await expect(slider).toHaveAttribute('aria-valuetext', '€5,000');
      await expect(slider).toHaveTextContent('Monthly target €5,000');
      // The label sits on the handle instead of beside the line.
      await expect(canvasElement.querySelector('.el-chart__reference-label')).toBeNull();
      await expect(slider.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    });
    await step('Arrow keys move it by a step, Shift by ten', async () => {
      slider.focus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(slider).toHaveAttribute('aria-valuenow', '5100');
      await expect(onReference).toHaveBeenLastCalledWith(
        expect.objectContaining({ index: 0, value: 5100, reference: expect.objectContaining({ value: 5100 }) }),
      );
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      await expect(slider).toHaveAttribute('aria-valuenow', '4100');
      await expect(canvas.getByRole('cell', { name: '€4,100' })).toBeTruthy();
      // The plot's own keys did not run: no point was announced.
      await expect(liveText(canvasElement)).toBe('');
    });
    await step('Home and End go to min and max', async () => {
      await userEvent.keyboard('{End}');
      await expect(slider).toHaveAttribute('aria-valuenow', '8000');
      await userEvent.keyboard('{Home}');
      await expect(slider).toHaveAttribute('aria-valuenow', '0');
    });
    await step('Dragging the handle moves the line, and does not click a bar', async () => {
      onPoint.mockClear();
      const plot = plotOf(canvasElement);
      const rect = plot.getBoundingClientRect();
      const box = slider.getBoundingClientRect();
      const x = box.left + box.width / 2;
      slider.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, clientX: x, clientY: box.top + box.height / 2 }));
      slider.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 7, clientX: x, clientY: rect.top + rect.height / 2 }));
      slider.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, clientX: x, clientY: rect.top + rect.height / 2 }));
      slider.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      // Half way up an axis from 0 to 8,000.
      await waitFor(() => expect(Number(slider.getAttribute('aria-valuenow'))).toBeCloseTo(4000, -3));
      await expect(onPoint).not.toHaveBeenCalled();
    });
  },
};

export const DraggableHorizontal: Story = {
  name: 'References: a draggable line on horizontal bars',
  render: () => ({
    props: {
      data: regions,
      series: revenue,
      euroShort,
      references: [{ kind: 'line', label: 'Break-even', value: 30000, draggable: true, step: 1000 }] as ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Revenue per region" [data]="data" [series]="series" xKey="region" orientation="horizontal"
        [valueFormat]="euroShort" [animate]="false" [references]="references" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider', { name: 'Break-even' });
    await expect(slider).toHaveAttribute('aria-orientation', 'horizontal');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '31000');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(slider).toHaveAttribute('aria-valuenow', '29000');
  },
};
