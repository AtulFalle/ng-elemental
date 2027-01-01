import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElRadarChart, type ElRadarSeries } from './radar-chart';

const axes = ['Design', 'Frontend', 'Backend', 'Testing', 'Ops'];

/** Sample data: self-rated skills of two teams, 0 to 5. */
const teams: ElRadarSeries[] = [
  { label: 'Team A', values: [4, 5, 3, 4, 2] },
  { label: 'Team B', values: [2, 3, 5, 3, 4] },
];

const meta: Meta<ElRadarChart> = {
  title: 'Components/Chart/Radar Chart',
  render: () => ({
    props: { axes, series: teams },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 28rem">
      <el-radar-chart label="Skills by team, sample data" [axes]="axes" [series]="series" [max]="5" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElRadarChart>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Skills by team, sample data',
    });
    await expect(
      canvasElement.querySelectorAll('.el-radar-chart__area'),
    ).toHaveLength(2);
    await expect(
      canvasElement.querySelectorAll('.el-radar-chart__spoke'),
    ).toHaveLength(5);
    // Rings at 1 to 5, the outer one at max.
    const levels = Array.from(
      canvasElement.querySelectorAll('.el-radar-chart__level'),
    ).map((l) => l.textContent?.trim());
    await expect(levels).toEqual(['1', '2', '3', '4', '5']);
    const names = Array.from(
      canvasElement.querySelectorAll('.el-radar-chart__axis'),
    ).map((l) => l.textContent?.trim());
    await expect(names).toEqual(axes);
    // The first axis points straight up: its vertex for Team A (4 of 5) sits above the centre.
    const dot = canvasElement.querySelector(
      '.el-radar-chart__dot',
    ) as SVGCircleElement;
    await expect(Number(dot.getAttribute('cx'))).toBeCloseTo(50, 5);
    await expect(Number(dot.getAttribute('cy'))).toBeCloseTo(50 - 35 * 0.8, 5);

    const group = within(figure).getByRole('group', {
      name: 'Skills by team, sample data',
    });
    await expect(group).toHaveAccessibleDescription(
      '5 axes, 2 series, from 0 to 5. Arrow keys move between axes.',
    );
    const table = canvasElement.querySelector('table') as HTMLTableElement;
    await expect(table.rows).toHaveLength(6);
    await expect(table.rows[0]).toHaveTextContent('Team A');
    await expect(table.rows[3]).toHaveTextContent('Backend');
    await expect(table.rows[3]).toHaveTextContent('3');
    await expect(table.rows[3]).toHaveTextContent('5');
  },
};

export const Keyboard: Story = {
  name: 'Keyboard: arrow keys step through the axes',
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', {
      name: 'Skills by team, sample data',
    });
    // The two legend buttons come first, then the chart.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(group).toHaveFocus();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent('Design: Team A 4, Team B 2. 1 of 5.');
    await userEvent.keyboard('{ArrowRight}');
    await expect(live).toHaveTextContent(
      'Frontend: Team A 5, Team B 3. 2 of 5.',
    );
    const tooltip = canvasElement.querySelector(
      'el-chart-tooltip',
    ) as HTMLElement;
    await expect(tooltip).toHaveTextContent('Frontend');
    await expect(tooltip).toHaveTextContent('Team B');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(live).toHaveTextContent('Ops: Team A 2, Team B 4. 5 of 5.');
    const spokes = canvasElement.querySelectorAll('.el-radar-chart__spoke');
    await expect(spokes[4]).toHaveClass('el-radar-chart__spoke--active');
    await userEvent.keyboard('{Escape}');
    await expect(canvasElement.querySelector('el-chart-tooltip')).toBeNull();
  },
};

export const Hover: Story = {
  name: 'Hover picks the nearest axis',
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector(
      '.el-radar-chart__box',
    ) as HTMLElement;
    const rect = box.getBoundingClientRect();
    // A point straight below and a little left of the centre is nearest to
    // the fourth axis (Testing, at 216°).
    await userEvent.pointer({
      target: box,
      coords: {
        clientX: rect.left + rect.width * 0.4,
        clientY: rect.top + rect.height * 0.75,
      },
    });
    await expect(
      canvasElement.querySelector('el-chart-tooltip'),
    ).toHaveTextContent('Testing');
    await userEvent.unhover(box);
    await expect(canvasElement.querySelector('el-chart-tooltip')).toBeNull();
  },
};

export const AutoMaxFormatAndTable: Story = {
  name: 'Automatic max, format and table',
  render: () => ({
    props: {
      axes: ['Speed', 'Battery', 'Camera', 'Screen', 'Price', 'Storage'],
      series: [{ label: 'Phone X', values: [72, 88, 64, 91, 55, 70] }],
      pct: (v: number) => `${v}%`,
    },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 28rem">
      <el-radar-chart label="Review scores, sample data" [axes]="axes" [series]="series"
        [valueFormat]="pct" [fill]="false" showTable />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    // One series: no legend. The largest value (91) rounds up to 100.
    await expect(canvasElement.querySelector('el-chart-legend')).toBeNull();
    const levels = Array.from(
      canvasElement.querySelectorAll('.el-radar-chart__level'),
    ).map((l) => l.textContent?.trim());
    await expect(levels[levels.length - 1]).toBe('100%');
    await expect(
      canvasElement.querySelector('.el-radar-chart__area--filled'),
    ).toBeNull();
    const table = canvas.getByRole('table');
    await expect(table).toBeVisible();
    await expect(within(table).getByText('91%')).toBeVisible();
  },
};

export const EmptyAndNarrow: Story = {
  name: 'No data, and at 320 px',
  render: () => ({
    props: { axes, series: teams, none: [] },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="display: grid; gap: 1.5rem; width: 320px">
      <el-radar-chart label="Last quarter" [axes]="axes" [series]="none" [size]="160" />
      <el-radar-chart label="Skills by team" [axes]="axes" [series]="series" [size]="480" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const empty = canvas.getByRole('figure', { name: 'Last quarter' });
    await expect(within(empty).getByText('No data')).toBeVisible();
    await expect(
      empty.querySelector('.el-radar-chart__box')?.getAttribute('tabindex'),
    ).toBeNull();
    const box = canvasElement.querySelectorAll(
      '.el-radar-chart__box',
    )[1] as HTMLElement;
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(320);
    // Every axis name stays inside the 320 px column.
    const host = box.closest('el-radar-chart') as HTMLElement;
    const hostBox = host.getBoundingClientRect();
    for (const name of Array.from(
      host.querySelectorAll('.el-radar-chart__axis'),
    )) {
      const rect = name.getBoundingClientRect();
      await expect(rect.left).toBeGreaterThanOrEqual(hostBox.left - 1);
      await expect(rect.right).toBeLessThanOrEqual(hostBox.right + 1);
    }
  },
};

/** Legend items are toggles: switch a team off, show one alone, then all again. */
export const LegendToggle: Story = {
  name: 'Legend toggle and isolate',
  play: async ({ canvas, canvasElement }) => {
    const legend = canvas.getByRole('list', { name: 'Skills by team, sample data, series' });
    const teamB = within(legend).getByRole('button', { name: 'Team B' });
    await expect(teamB).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(teamB);
    await expect(teamB).toHaveAttribute('aria-pressed', 'false');
    await expect(canvasElement.querySelectorAll('.el-radar-chart__area')).toHaveLength(1);
    // The table and the description follow the series that are left.
    const headers = Array.from(canvasElement.querySelectorAll('table thead th')).map((th) => th.textContent?.trim());
    await expect(headers).toEqual(['Axis', 'Team A']);
    const group = canvas.getByRole('group', { name: 'Skills by team, sample data' });
    await expect(group).toHaveAccessibleDescription('5 axes, from 0 to 5. Arrow keys move between axes.');

    await userEvent.click(within(legend).getByRole('button', { name: 'Show all' }));
    await expect(canvasElement.querySelectorAll('.el-radar-chart__area')).toHaveLength(2);

    // Alt+Enter shows one team alone.
    within(legend).getByRole('button', { name: 'Team A' }).focus();
    await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
    await expect(within(legend).getByRole('button', { name: 'Team B' })).toHaveAttribute('aria-pressed', 'false');
    await expect(within(legend).getByRole('button', { name: 'Team A' })).toHaveAttribute('aria-pressed', 'true');

    // Both off: the box says so.
    await userEvent.click(within(legend).getByRole('button', { name: 'Team A' }));
    await expect(canvas.getByText('Every series is switched off')).toBeVisible();
  },
};

/** Hovering a legend item dims the other shapes. */
export const LegendHover: Story = {
  name: 'Legend hover',
  play: async ({ canvas, canvasElement }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Team A' }));
    const shapes = canvasElement.querySelectorAll('.el-radar-chart__shape');
    await expect(shapes[0]).not.toHaveClass('el-radar-chart__shape--dim');
    await expect(shapes[1]).toHaveClass('el-radar-chart__shape--dim');
    await userEvent.unhover(canvas.getByRole('button', { name: 'Team A' }));
    await expect(shapes[1]).not.toHaveClass('el-radar-chart__shape--dim');
  },
};

/** Five series with legendMax 3: two go behind "+ 2 more". */
export const LegendMore: Story = {
  name: 'Legend + N more',
  render: () => ({
    props: {
      axes,
      series: ['A', 'B', 'C', 'D', 'E'].map((t, i) => ({
        label: `Team ${t}`,
        values: axes.map((_, a) => 1 + ((i + a) % 5)),
      })),
    },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 28rem">
      <el-radar-chart label="Skills by team, sample data" [axes]="axes" [series]="series" [max]="5" [legendMax]="3" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const more = canvas.getByRole('button', { name: /2 more/ });
    await userEvent.click(more);
    await userEvent.click(await canvas.findByRole('button', { name: 'Team E' }));
    await expect(canvasElement.querySelectorAll('.el-radar-chart__area')).toHaveLength(4);
  },
};

/** `legendPosition="right"` with `legendValues`: the legend sits beside the chart and shows the values on the chosen axis. */
export const LegendRightWithValues: Story = {
  name: 'Legend on the right, with values',
  render: () => ({
    props: { axes, series: teams },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 40rem">
      <el-radar-chart label="Skills by team, sample data" [axes]="axes" [series]="series" [max]="5"
        legendPosition="right" legendValues />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    const frame = canvasElement.querySelector('.el-radar-chart__frame') as HTMLElement;
    const legend = canvasElement.querySelector('el-chart-legend') as HTMLElement;
    const box = canvasElement.querySelector('.el-radar-chart__box') as HTMLElement;
    const values = () =>
      Array.from(canvasElement.querySelectorAll('.el-chart-legend__value')).map((v) =>
        v.textContent?.trim(),
      );

    await step('The legend is a column beside the chart, at the inline end', async () => {
      await expect(frame).toHaveClass('el-radar-chart__frame--side');
      await expect(frame.contains(legend)).toBe(true);
      await expect(legend).toHaveClass('el-chart-legend--column');
      await expect(legend.getBoundingClientRect().left).toBeGreaterThan(
        box.getBoundingClientRect().left + box.getBoundingClientRect().width / 2,
      );
    });

    await step('At rest no axis is chosen, so no values show', async () => {
      await expect(values()).toEqual([]);
    });

    await step('The arrow keys choose an axis and the legend shows its values', async () => {
      const group = canvas.getByRole('group', { name: 'Skills by team, sample data' });
      group.focus();
      await waitFor(() => expect(values()).toEqual(['4', '2']));
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(values()).toEqual(['5', '3']));
    });

    await step('A series switched off shows no value', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /Team B/ }));
      canvas.getByRole('group', { name: 'Skills by team, sample data' }).focus();
      await waitFor(() => expect(values()).toEqual(['4']));
    });
  },
};

/** `bottom` puts the legend under the chart, `none` leaves it out; a narrow right legend moves under the chart. */
export const LegendPositions: Story = {
  name: 'Legend below, none and narrow',
  render: () => ({
    props: { axes, series: teams },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 28rem; display: grid; gap: 1rem">
      <el-radar-chart data-testid="bottom" label="Bottom" [axes]="axes" [series]="series" [max]="5" legendPosition="bottom" />
      <el-radar-chart data-testid="none" label="None" [axes]="axes" [series]="series" [max]="5" legendPosition="none" />
      <div style="width: 320px">
        <el-radar-chart data-testid="narrow" label="Narrow" [axes]="axes" [series]="series" [max]="5" legendPosition="right" />
      </div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const chart = (id: string) => canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const bottom = chart('bottom');
    const legend = bottom.querySelector('el-chart-legend') as HTMLElement;
    const box = bottom.querySelector('.el-radar-chart__box') as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      box.getBoundingClientRect().bottom,
    );
    await expect(chart('none').querySelector('el-chart-legend')).toBeNull();
    // The data table still names every series.
    await expect(chart('none').querySelector('table')).toHaveTextContent('Team B');
    const narrow = chart('narrow');
    const narrowLegend = narrow.querySelector('el-chart-legend') as HTMLElement;
    const narrowBox = narrow.querySelector('.el-radar-chart__box') as HTMLElement;
    await expect(narrowLegend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      narrowBox.getBoundingClientRect().bottom - 1,
    );
  },
};

/** `legendTemplate` replaces each item's content; the toggle button stays around it. */
export const LegendTemplate: Story = {
  name: 'Legend template',
  render: () => ({
    props: { axes, series: teams },
    moduleMetadata: { imports: [ElRadarChart] },
    template: `<div style="max-width: 28rem">
      <ng-template #item let-item let-i="index">
        <span class="story-item" [style.color]="item.color">#{{ i + 1 }}</span> {{ item.label }}
      </ng-template>
      <el-radar-chart label="Skills by team, sample data" [axes]="axes" [series]="series" [max]="5"
        [legendTemplate]="item" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.story-item')).toHaveLength(2);
    const button = canvas.getByRole('button', { name: '#2 Team B' });
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(canvasElement.querySelectorAll('.el-radar-chart__area')).toHaveLength(1);
  },
};
