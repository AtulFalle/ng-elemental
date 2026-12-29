import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElHeatmap, type ElHeatmapDay } from './heatmap';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = [
  '00:00',
  '03:00',
  '06:00',
  '09:00',
  '12:00',
  '15:00',
  '18:00',
  '21:00',
];

/** Sample data: sign-ups by weekday and time of day. */
const signups: (number | null)[][] = [
  [2, 1, 6, 28, 34, 30, 18, 7],
  [1, 0, 7, 31, 38, 33, 20, 8],
  [2, 1, 5, 27, 36, 35, 22, 9],
  [1, 1, 6, 30, 40, 31, 19, 6],
  [3, 2, 4, 22, 29, 24, 15, 10],
  [5, 3, 2, 9, 14, 16, 12, 11],
  [4, 2, 1, 6, 11, 13, 10, null],
];

/** Sample data: commits per day, 1 January to 30 June 2026, from a fixed sequence. */
function sampleDays(): ElHeatmapDay[] {
  const days: ElHeatmapDay[] = [];
  let seed = 7;
  const start = Date.UTC(2026, 0, 1);
  const end = Date.UTC(2026, 5, 30);
  for (let t = start; t <= end; t += 86_400_000) {
    seed = (seed * 9301 + 49297) % 233280;
    const weekday = new Date(t).getUTCDay();
    const busy = weekday === 0 || weekday === 6 ? 0.3 : 1;
    const value = Math.floor((seed / 233280) * 9 * busy);
    days.push({ date: new Date(t).toISOString().slice(0, 10), value });
  }
  return days;
}

const days = sampleDays();

const meta: Meta<ElHeatmap> = {
  title: 'Components/Chart/Heatmap',
  render: () => ({
    props: { rows: weekdays, columns: hours, values: signups },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="max-width: 40rem">
      <el-heatmap label="Sign-ups by weekday and time, sample data" rowHeader="Weekday"
        valueLabel="Sign-ups" [rows]="rows" [columns]="columns" [values]="values" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElHeatmap>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Sign-ups by weekday and time, sample data',
    });
    await expect(
      canvasElement.querySelectorAll('.el-heatmap__cell'),
    ).toHaveLength(56);
    const group = within(figure).getByRole('group');
    await expect(group).toHaveAccessibleDescription(
      '7 rows, 8 columns, from 0 to 40. Arrow keys move between cells.',
    );
    const table = canvasElement.querySelector('table') as HTMLTableElement;
    await expect(table.rows).toHaveLength(8);
    await expect(table.rows[0]).toHaveTextContent('Weekday');
    await expect(table.rows[4]).toHaveTextContent('Thu');
    await expect(table.rows[4]).toHaveTextContent('40');
    await expect(table.rows[7]).toHaveTextContent('No data');
    // Five steps in the key: the empty step and four colour steps.
    await expect(
      canvasElement.querySelectorAll('.el-heatmap__swatch'),
    ).toHaveLength(5);
    await expect(canvas.getByText('Less')).toBeVisible();
  },
};

export const Levels: Story = {
  name: 'Levels: empty, lowest and highest steps',
  play: async ({ canvasElement }) => {
    const cell = (r: number, c: number) =>
      canvasElement.querySelector(`[data-cell="${r}-${c}"]`) as HTMLElement;
    // 0 sign-ups and no data take the neutral step; the highest value the full colour.
    await expect(cell(1, 1).style.backgroundColor).toBe(
      'var(--el-color-surface-container-high)',
    );
    await expect(cell(6, 7).style.backgroundColor).toBe(
      'var(--el-color-surface-container-high)',
    );
    await expect(cell(3, 4).style.backgroundColor).toBe(
      'var(--el-heatmap-color)',
    );
    // 1 of 40 is in the first colour step, a quarter of the colour.
    await expect(cell(0, 1).style.backgroundColor).toContain('25%');
  },
};

export const CellLabels: Story = {
  name: 'Values in the cells',
  render: () => ({
    props: { rows: weekdays, columns: hours, values: signups },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="max-width: 40rem">
      <el-heatmap label="Sign-ups by weekday and time, sample data" cellLabels
        [rows]="rows" [columns]="columns" [values]="values" color="var(--el-color-chart-3)" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const cell = canvasElement.querySelector(
      '[data-cell="3-4"]',
    ) as HTMLElement;
    await expect(cell).toHaveTextContent('40');
    await expect(cell).toHaveClass('el-heatmap__cell--dark');
    const host = canvasElement.querySelector('el-heatmap') as HTMLElement;
    await expect(host.style.getPropertyValue('--el-heatmap-color')).toBe(
      'var(--el-color-chart-3)',
    );
    // No value: an empty cell.
    await expect(
      canvasElement.querySelector('[data-cell="6-7"]'),
    ).toHaveTextContent('');
  },
};

export const Keyboard: Story = {
  name: 'Keyboard: arrow keys move between cells',
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group');
    await userEvent.tab();
    await expect(group).toHaveFocus();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent('Mon, 00:00: 2.');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(live).toHaveTextContent('Mon, 09:00: 28.');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(live).toHaveTextContent('Thu, 09:00: 30.');
    await expect(canvasElement.querySelector('[data-cell="3-3"]')).toHaveClass(
      'el-heatmap__cell--active',
    );
    // The tooltip names the cell.
    const tooltip = canvasElement.querySelector(
      'el-chart-tooltip',
    ) as HTMLElement;
    await expect(tooltip).toHaveTextContent('Thu, 09:00');
    await expect(tooltip).toHaveTextContent('30');
    await userEvent.keyboard('{End}');
    await expect(live).toHaveTextContent('Thu, 21:00: 6.');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(live).toHaveTextContent('Sun, 21:00: No data.');
    await userEvent.keyboard('{Home}');
    await expect(live).toHaveTextContent('Sun, 00:00: 4.');
    await userEvent.keyboard('{Escape}');
    await expect(canvasElement.querySelector('el-chart-tooltip')).toBeNull();
  },
};

export const Hover: Story = {
  name: 'Hover: the tooltip follows the pointer',
  play: async ({ canvasElement }) => {
    const cell = canvasElement.querySelector(
      '[data-cell="1-4"]',
    ) as HTMLElement;
    await userEvent.hover(cell);
    const tooltip = await waitFor(() => {
      const found = canvasElement.querySelector('el-chart-tooltip');
      expect(found).not.toBeNull();
      return found as HTMLElement;
    });
    await expect(tooltip).toHaveTextContent('Tue, 12:00');
    await expect(tooltip).toHaveTextContent('Sign-ups 38');
    await userEvent.unhover(cell);
    await userEvent.hover(
      canvasElement.querySelector('.el-heatmap__legend') as HTMLElement,
    );
  },
};

export const Calendar: Story = {
  name: 'Contribution calendar',
  render: () => ({
    props: { days },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="max-width: 48rem">
      <el-heatmap label="Commits per day, sample data" valueLabel="Commits" [days]="days" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-heatmap') as HTMLElement;
    await expect(host).toHaveClass('el-heatmap--calendar');
    // 1 January 2026 is a Thursday: the first column starts on Monday 29 December.
    const rows = Array.from(
      canvasElement.querySelectorAll('.el-heatmap__row'),
    ).map((r) => r.textContent?.trim());
    await expect(rows).toEqual(['Mon', '', 'Wed', '', 'Fri', '', '']);
    const columns = Array.from(
      canvasElement.querySelectorAll('.el-heatmap__column'),
    )
      .map((c) => c.textContent?.trim())
      .filter(Boolean);
    await expect(columns).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']);
    await expect(canvasElement.querySelector('[data-cell="0-0"]')).toHaveClass(
      'el-heatmap__cell--outside',
    );
    await expect(
      canvasElement.querySelector('[data-cell="3-0"]'),
    ).not.toHaveClass('el-heatmap__cell--outside');
    const table = canvasElement.querySelector('table') as HTMLTableElement;
    await expect(table.rows).toHaveLength(182);
    await expect(table.rows[1]).toHaveTextContent('2026-01-01');
    await expect(table.rows[181]).toHaveTextContent('2026-06-30');
    await expect(canvas.getByRole('group')).toHaveAccessibleDescription(
      /^181 days, 2026-01-01 to 2026-06-30, from 0 to 8\. Arrow keys move between days\.$/,
    );
  },
};

export const CalendarKeyboard: Story = {
  name: 'Calendar keyboard: gaps before the first day are skipped',
  render: Calendar.render,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('group')).toHaveFocus();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent(/^Thursday, January 1, 2026: \d+\.$/);
    // Wednesday 31 December is before the first day: Up goes to Wednesday 7 January.
    await userEvent.keyboard('{ArrowUp}');
    await expect(live).toHaveTextContent(/^Wednesday, January 7, 2026: \d+\.$/);
    await userEvent.keyboard('{ArrowRight}');
    await expect(live).toHaveTextContent(/^Wednesday, January 14, 2026/);
    await userEvent.keyboard('{End}');
    await expect(live).toHaveTextContent(/^Wednesday, June 24, 2026/);
  },
};

export const WeekStartsOnSunday: Story = {
  name: 'Calendar with weeks from Sunday',
  render: () => ({
    props: { days: days.slice(0, 35) },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="max-width: 24rem">
      <el-heatmap label="Commits per day, sample data" [days]="days" [weekStart]="0" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const rows = Array.from(
      canvasElement.querySelectorAll('.el-heatmap__row'),
    ).map((r) => r.textContent?.trim());
    await expect(rows).toEqual(['', 'Mon', '', 'Wed', '', 'Fri', '']);
    // Thursday 1 January sits in the fifth row of the first column.
    await expect(
      canvasElement.querySelector('[data-cell="4-0"]'),
    ).not.toHaveClass('el-heatmap__cell--outside');
    await expect(canvasElement.querySelector('[data-cell="3-0"]')).toHaveClass(
      'el-heatmap__cell--outside',
    );
  },
};

export const RightToLeft: Story = {
  render: () => ({
    props: { rows: weekdays, columns: hours, values: signups },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div dir="rtl" style="max-width: 40rem">
      <el-heatmap label="Sign-ups by weekday and time" [rows]="rows" [columns]="columns" [values]="values" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const first = canvasElement.querySelector(
      '[data-cell="0-0"]',
    ) as HTMLElement;
    const second = canvasElement.querySelector(
      '[data-cell="0-1"]',
    ) as HTMLElement;
    // Columns run from the right.
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().left,
    );
    await userEvent.tab();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(live).toHaveTextContent('Mon, 03:00: 1.');
  },
};

export const Narrow: Story = {
  name: 'At 320 px: a year scrolls sideways',
  render: () => ({
    props: { days },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="width: 320px">
      <el-heatmap label="Commits per day, sample data" [days]="days" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const scroller = canvasElement.querySelector(
      '.el-heatmap__scroller',
    ) as HTMLElement;
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    const host = canvasElement.querySelector('el-heatmap') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  },
};

export const Empty: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<el-heatmap label="Sign-ups, none yet" />
      <el-heatmap label="Commits, none yet" [days]="[]" />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByText('No data')).toHaveLength(2);
    await expect(canvasElement.querySelector('.el-heatmap__legend')).toBeNull();
    await expect(
      canvasElement.querySelector('.el-heatmap__scroller'),
    ).not.toHaveAttribute('tabindex');
  },
};

export const Export: Story = {
  name: 'Export SVG and CSV',
  render: () => ({
    props: {
      rows: weekdays,
      columns: hours,
      values: signups,
      run(chart: ElHeatmap) {
        const out = document.querySelector(
          '[data-testid="out"]',
        ) as HTMLElement;
        out.textContent = chart.exportSvg({ download: false });
      },
    },
    moduleMetadata: { imports: [ElHeatmap] },
    template: `<div style="max-width: 40rem; --el-color-chart-1: rgb(37, 99, 235); --el-color-surface: rgb(255, 255, 255); --el-color-surface-container-high: rgb(238, 238, 238)">
      <el-heatmap #chart label="Sign-ups" [rows]="rows" [columns]="columns" [values]="values" />
      <button type="button" (click)="run(chart)">Export</button>
      <output data-testid="out" hidden></output>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    const markup = canvas.getByTestId('out').textContent ?? '';
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    const texts = Array.from(doc.querySelectorAll('text')).map(
      (t) => t.textContent,
    );
    for (const name of ['Mon', 'Sun', '00:00', '21:00', 'Less', 'More']) {
      await expect(texts).toContain(name);
    }
    // 56 cells and 5 key swatches as rectangles.
    await expect(doc.querySelectorAll('rect').length).toBeGreaterThanOrEqual(
      61,
    );
  },
};
