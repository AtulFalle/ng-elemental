import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElScatterChart, type ElScatterSeries } from './scatter-chart';

/** Sample data: price and average rating of products in two ranges. */
const products: ElScatterSeries[] = [
  {
    label: 'Desk lamps',
    points: [
      { x: 24, y: 3.9, label: 'Arc' },
      { x: 39, y: 4.3, label: 'Fold' },
      { x: 55, y: 4.1, label: 'Beam' },
      { x: 72, y: 4.6, label: 'Halo' },
    ],
  },
  {
    label: 'Floor lamps',
    points: [
      { x: 89, y: 4.0, label: 'Tall' },
      { x: 120, y: 4.4, label: 'Reed' },
      { x: 149, y: 4.7, label: 'Mast' },
    ],
  },
];

/** Sample data: deals by value, chance to close and size of the account. */
const deals: ElScatterSeries[] = [
  {
    label: 'Open deals',
    points: [
      { x: 12, y: 30, size: 40, label: 'Northwind' },
      { x: 28, y: 55, size: 120, label: 'Blue Harbor' },
      { x: 45, y: 72, size: 15, label: 'Larkspur' },
      { x: 60, y: 40, size: 300, label: 'Granite & Co' },
    ],
  },
];

/** 1,000 points from a fixed formula, so every run draws the same. */
const many: ElScatterSeries[] = [
  {
    label: 'Requests',
    points: Array.from({ length: 1000 }, (_, i) => ({
      x: (i * 37) % 1000,
      y: Math.round(80 + ((i * 37) % 1000) * 0.15 + ((i * 53) % 41)),
    })),
  },
];

const meta: Meta<ElScatterChart> = {
  title: 'Components/Chart/Scatter Chart',
  render: () => ({
    props: { series: products },
    moduleMetadata: { imports: [ElScatterChart] },
    template: `<div style="max-width: 40rem">
      <el-scatter-chart label="Price against rating, sample data" xLabel="Price (EUR)"
        yLabel="Rating" [series]="series" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElScatterChart>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Price against rating, sample data',
    });
    await expect(
      canvasElement.querySelectorAll('.el-scatter-chart__point'),
    ).toHaveLength(7);
    // Two series get a legend.
    await expect(
      within(figure.querySelector('el-chart-legend') as HTMLElement).getByText(
        'Desk lamps',
      ),
    ).toBeVisible();
    await expect(
      canvasElement.querySelector('.el-scatter-chart__x-title'),
    ).toHaveTextContent('Price (EUR)');
    const group = within(figure).getByRole('group', {
      name: 'Price against rating, sample data',
    });
    await expect(group).toHaveAccessibleDescription(
      '7 points in 2 series. Price (EUR) from 24 to 149, Rating from 3.9 to 4.7. Arrow keys move between points.',
    );
    // The table lists every point under its series.
    const table = canvasElement.querySelector('table') as HTMLTableElement;
    await expect(table.rows).toHaveLength(8);
    await expect(table.rows[1]).toHaveTextContent('Desk lamps: Arc');
    await expect(table.rows[1]).toHaveTextContent('24');
    await expect(table.rows[1]).toHaveTextContent('3.9');
  },
};

export const Hover: Story = {
  name: 'Hover shows the nearest point',
  play: async ({ canvasElement }) => {
    const plot = canvasElement.querySelector(
      '.el-scatter-chart__plot',
    ) as HTMLElement;
    await waitFor(() =>
      expect(
        canvasElement
          .querySelector('.el-scatter-chart__svg')
          ?.getAttribute('width'),
      ).toBe(String(plot.clientWidth)),
    );
    const points = Array.from(
      canvasElement.querySelectorAll('.el-scatter-chart__point'),
    ) as SVGCircleElement[];
    const target = points.find(
      (p) =>
        p.getBoundingClientRect().left ===
        Math.min(...points.map((q) => q.getBoundingClientRect().left)),
    ) as SVGCircleElement;
    const box = target.getBoundingClientRect();
    await userEvent.pointer({
      target: plot,
      coords: {
        clientX: box.left + box.width / 2 + 3,
        clientY: box.top + box.height / 2,
      },
    });
    const tooltip = canvasElement.querySelector(
      'el-chart-tooltip',
    ) as HTMLElement;
    await expect(tooltip).toHaveTextContent('Arc');
    await expect(tooltip).toHaveTextContent('Series');
    await expect(tooltip).toHaveTextContent('Desk lamps');
    await expect(tooltip).toHaveTextContent('Price (EUR)');
    await expect(tooltip).toHaveTextContent('24');
    await expect(
      canvasElement.querySelector('.el-scatter-chart__ring'),
    ).not.toBeNull();
    await userEvent.unhover(plot);
    await expect(canvasElement.querySelector('el-chart-tooltip')).toBeNull();
  },
};

export const Keyboard: Story = {
  name: 'Keyboard: arrow keys step through the points',
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', {
      name: 'Price against rating, sample data',
    });
    // The two legend buttons come first, then the chart.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(group).toHaveFocus();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent(
      'Desk lamps, Arc: Price (EUR) 24, Rating 3.9. 1 of 7.',
    );
    await userEvent.keyboard('{ArrowRight}');
    await expect(live).toHaveTextContent(
      'Desk lamps, Fold: Price (EUR) 39, Rating 4.3. 2 of 7.',
    );
    // Down jumps to the nearest point of the next series.
    await userEvent.keyboard('{ArrowDown}');
    await expect(live).toHaveTextContent('Floor lamps, Tall');
    await userEvent.keyboard('{End}');
    await expect(live).toHaveTextContent(
      'Floor lamps, Mast: Price (EUR) 149, Rating 4.7. 7 of 7.',
    );
    await expect(
      canvasElement.querySelector('el-chart-tooltip'),
    ).toHaveTextContent('Mast');
    await userEvent.keyboard('{Escape}');
    await expect(canvasElement.querySelector('el-chart-tooltip')).toBeNull();
  },
};

export const Bubbles: Story = {
  name: 'Bubbles: size per point',
  render: () => ({
    props: { series: deals, pct: (v: number) => `${v}%` },
    moduleMetadata: { imports: [ElScatterChart] },
    template: `<div style="max-width: 40rem">
      <el-scatter-chart label="Open deals, sample data" xLabel="Value (k EUR)"
        yLabel="Chance to close" sizeLabel="Seats" [yFormat]="pct" [series]="series" showTable />
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const points = Array.from(
      canvasElement.querySelectorAll('.el-scatter-chart__point'),
    ) as SVGCircleElement[];
    const radii = points.map((p) => Number(p.getAttribute('r')));
    // Drawn largest first; the biggest size gets the largest radius (22).
    await expect(radii[0]).toBe(22);
    await expect(radii[radii.length - 1]).toBe(4);
    // One series: no legend.
    await expect(canvasElement.querySelector('el-chart-legend')).toBeNull();
    // The table is shown and has a size column.
    const table = canvas.getByRole('table');
    await expect(table).toBeVisible();
    await expect(within(table).getByText('Seats')).toBeVisible();
    await expect(within(table).getByText('Granite & Co')).toBeVisible();
    await expect(within(table).getByText('72%')).toBeVisible();
  },
};

export const ThousandPoints: Story = {
  name: '1,000 points',
  render: () => ({
    props: { series: many },
    moduleMetadata: { imports: [ElScatterChart] },
    template: `<div style="max-width: 48rem">
      <el-scatter-chart label="Response time against load, sample data"
        xLabel="Load (requests/s)" yLabel="Response time (ms)" [series]="series" [radius]="2.5" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll('.el-scatter-chart__point'),
    ).toHaveLength(1000);
    const plot = canvasElement.querySelector(
      '.el-scatter-chart__plot',
    ) as HTMLElement;
    const box = plot.getBoundingClientRect();
    const start = performance.now();
    for (let i = 0; i < 20; i++) {
      await userEvent.pointer({
        target: plot,
        coords: {
          clientX: box.left + 60 + i * 20,
          clientY: box.top + box.height / 2,
        },
      });
    }
    // 20 pointer moves over 1,000 points, each finding the nearest one.
    await expect(performance.now() - start).toBeLessThan(2000);
  },
};

export const EmptyAndNarrow: Story = {
  name: 'No data, and at 320 px',
  render: () => ({
    props: { none: [], series: products },
    moduleMetadata: { imports: [ElScatterChart] },
    template: `<div style="display: grid; gap: 1.5rem; width: 320px">
      <el-scatter-chart label="Last week" [series]="none" [height]="160" />
      <el-scatter-chart label="Price against rating" xLabel="Price" yLabel="Rating" [series]="series" [height]="200" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const empty = canvas.getByRole('figure', { name: 'Last week' });
    await expect(within(empty).getByText('No data')).toBeVisible();
    await expect(
      empty.querySelector('.el-scatter-chart__plot')?.getAttribute('tabindex'),
    ).toBeNull();
    const chart = canvas.getByRole('figure', { name: 'Price against rating' });
    await waitFor(() =>
      expect(
        chart.querySelector('.el-scatter-chart__svg')?.getAttribute('width'),
      ).toBe('320'),
    );
    await expect(chart.scrollWidth).toBeLessThanOrEqual(320);
    // Every tick sits on the axis: the first and last ticks are its ends.
    const yTicks = Array.from(
      chart.querySelectorAll('.el-scatter-chart__tick--y'),
    ).map((t) => Number(t.getAttribute('y')));
    await expect(Math.min(...yTicks)).toBe(8);
    await expect(Math.max(...yTicks)).toBe(200 - 28);
    const xTicks = Array.from(
      chart.querySelectorAll('.el-scatter-chart__tick--x'),
    ).map((t) => Number(t.getAttribute('x')));
    await expect(Math.min(...xTicks)).toBe(48);
    await expect(Math.max(...xTicks)).toBe(320 - 12);
    await expect(
      canvasElement.querySelectorAll('.el-scatter-chart__point'),
    ).toHaveLength(7);
  },
};

/** Legend items are toggles: the axes rescale to the points that are left. */
export const LegendToggle: Story = {
  name: 'Legend toggle and isolate',
  play: async ({ canvas, canvasElement }) => {
    const legend = canvas.getByRole('list', { name: 'Price against rating, sample data, series' });
    const floor = within(legend).getByRole('button', { name: 'Floor lamps' });
    const xTicks = () => Array.from(canvasElement.querySelectorAll('.el-scatter-chart__tick--x')).map((t) => t.textContent?.trim());
    const before = xTicks();

    await userEvent.click(floor);
    await expect(floor).toHaveAttribute('aria-pressed', 'false');
    await expect(canvasElement.querySelectorAll('.el-scatter-chart__point')).toHaveLength(4);
    await expect(canvasElement.querySelectorAll('table tbody tr')).toHaveLength(4);
    // Floor lamps reached 149; the x axis now stops near the desk lamps.
    await waitFor(() => expect(xTicks()).not.toEqual(before));
    // Names keep the series even with one left.
    await expect(canvasElement.querySelector('table tbody tr td, table tbody tr th')?.textContent?.trim()).toBe('Desk lamps: Arc');

    // Double-click shows Floor lamps alone.
    await userEvent.dblClick(floor);
    await expect(within(legend).getByRole('button', { name: 'Desk lamps' })).toHaveAttribute('aria-pressed', 'false');
    await expect(floor).toHaveAttribute('aria-pressed', 'true');
    await expect(canvasElement.querySelectorAll('.el-scatter-chart__point')).toHaveLength(3);

    await userEvent.click(within(legend).getByRole('button', { name: 'Show all' }));
    await expect(canvasElement.querySelectorAll('.el-scatter-chart__point')).toHaveLength(7);
  },
};

/** Hovering a legend item dims the points of the other series. */
export const LegendHover: Story = {
  name: 'Legend hover',
  play: async ({ canvas, canvasElement }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Desk lamps' }));
    await expect(canvasElement.querySelectorAll('.el-scatter-chart__point--dim')).toHaveLength(3);
    await userEvent.unhover(canvas.getByRole('button', { name: 'Desk lamps' }));
    await expect(canvasElement.querySelectorAll('.el-scatter-chart__point--dim')).toHaveLength(0);
  },
};

/** `legendPosition="right"` beside the plot, `bottom` under it, `none` without it, and a template for the items. */
export const LegendPositions: Story = {
  name: 'Legend positions and template',
  render: () => ({
    props: { series: products },
    moduleMetadata: { imports: [ElScatterChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
      <ng-template #item let-item>
        <span class="story-item" [style.color]="item.color">●</span> {{ item.label }}
      </ng-template>
      <el-scatter-chart data-testid="right" label="Right" xLabel="Price (EUR)" yLabel="Rating"
        [series]="series" legendPosition="right" [legendTemplate]="item" />
      <el-scatter-chart data-testid="bottom" label="Bottom" [series]="series" legendPosition="bottom" [height]="160" />
      <el-scatter-chart data-testid="none" label="None" [series]="series" legendPosition="none" [height]="160" />
      <div style="width: 320px">
        <el-scatter-chart data-testid="narrow" label="Narrow" [series]="series" legendPosition="right" [height]="160" />
      </div>
    </div>`,
  }),
  play: async ({ canvasElement, step }) => {
    const chart = (id: string) => canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const part = (id: string, selector: string) =>
      chart(id).querySelector(selector) as HTMLElement;
    const rect = (el: HTMLElement) => el.getBoundingClientRect();

    await step('Right: a column at the inline end, beside the plot, with the template', async () => {
      const legend = part('right', 'el-chart-legend');
      await expect(legend).toHaveClass('el-chart-legend--column');
      await expect(rect(legend).left).toBeGreaterThanOrEqual(
        rect(part('right', '.el-scatter-chart__plot')).right - 1,
      );
      await expect(chart('right').querySelectorAll('.story-item').length).toBe(products.length);
      // The plot measures the room the legend leaves it.
      await waitFor(() =>
        expect(
          Number(part('right', '.el-scatter-chart__svg').getAttribute('width')),
        ).toBeLessThan(rect(chart('right')).width - 100),
      );
    });

    await step('Bottom: under the plot', async () => {
      await expect(rect(part('bottom', 'el-chart-legend')).top).toBeGreaterThanOrEqual(
        rect(part('bottom', '.el-scatter-chart__plot')).bottom,
      );
    });

    await step('None: no legend; the table still names the series', async () => {
      await expect(part('none', 'el-chart-legend')).toBeNull();
      await expect(part('none', 'table')).toHaveTextContent(products[1].label);
    });

    await step('Narrow: the right legend moves under the plot', async () => {
      await expect(rect(part('narrow', 'el-chart-legend')).top).toBeGreaterThanOrEqual(
        rect(part('narrow', '.el-scatter-chart__plot')).bottom - 1,
      );
    });
  },
};
