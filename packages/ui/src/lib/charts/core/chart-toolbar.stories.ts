import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from '../chart/chart';
import { ElDonutChart, type ElDonutSlice } from '../donut/donut-chart';
import { ElGauge } from '../gauge/gauge';
import { ElRadarChart, type ElRadarSeries } from '../radar/radar-chart';
import {
  ElRadialBarChart,
  type ElRadialBar,
} from '../radial-bar/radial-bar-chart';
import { ElScatterChart, type ElScatterSeries } from '../scatter/scatter-chart';
import { ElSparkline } from '../sparkline/sparkline';
import { chartCsv, chartFileName } from './chart-export';
import { ElChartToolbar, type ElChartExportable } from './chart-toolbar';

/** Sample data: signups per month on two platforms. */
const signups: ElChartDatum[] = [
  { month: 'Jan', desktop: 18, mobile: 9 },
  { month: 'Feb', desktop: 24, mobile: 12 },
  { month: 'Mar', desktop: 21, mobile: 15 },
  { month: 'Apr', desktop: 30, mobile: 14 },
  { month: 'May', desktop: 38, mobile: 19 },
  { month: 'Jun', desktop: 34, mobile: 22 },
];

const series: ElChartSeries[] = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
];

const payments: ElDonutSlice[] = [
  { label: 'Card', value: 1240 },
  { label: 'Bank transfer', value: 460 },
  { label: 'PayPal', value: 210 },
];

const template = (
  hidden = '[]',
) => `<div style="max-width: 40rem; display: grid; gap: 12px">
  <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px">
    <strong>Signups per month, sample data</strong>
    <el-chart-toolbar [chart]="chart" />
  </div>
  <el-chart #chart type="line" label="Signups per month, sample data" [data]="data"
    [series]="series" xKey="month" xLabel="Month" zoom [animate]="false" [hiddenSeries]="${hidden.replace(/"/g, "'")}" />
</div>`;

const meta: Meta<ElChartToolbar> = {
  title: 'Components/Chart/Toolbar and export',
  render: () => ({
    props: { data: signups, series },
    moduleMetadata: { imports: [ElChart, ElChartToolbar] },
    template: template(),
  }),
};

export default meta;
type Story = StoryObj<ElChartToolbar>;

/** Replaces the clipboard with one that keeps what is written, for the copy tests. */
function fakeClipboard(): { text: string } {
  const store = { text: '' };
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: async (text: string) => {
        store.text = text;
      },
    },
  });
  return store;
}

export const Default: Story = {
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('toolbar', {
      name: 'Chart: Signups per month, sample data',
    });
    const buttons = within(toolbar).getAllByRole('button');
    await expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Download',
      'Copy data as CSV',
      'Show data table',
      'Reset zoom',
    ]);
    await expect(
      within(toolbar).getByRole('button', { name: 'Download' }),
    ).toHaveAttribute('aria-haspopup', 'menu');
    // Nothing is zoomed yet.
    await expect(
      within(toolbar).getByRole('button', { name: 'Reset zoom' }),
    ).toBeDisabled();
  },
};

export const DownloadMenuOpen: Story = {
  name: 'Download menu: open, keyboard and Escape',
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Download' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = await canvas.findByRole('menu', { name: 'Download' });
    const items = within(menu).getAllByRole('menuitem');
    await expect(items.map((i) => i.textContent?.trim())).toEqual([
      'Download PNG (2×)',
      'Download SVG',
      'Copy data as CSV',
    ]);
    await waitFor(() => expect(items[0]).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(items[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(items[2]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('menu')).toBeNull();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Arrow Up on the button opens the menu on the last item.
    await userEvent.keyboard('{ArrowUp}');
    const reopened = await canvas.findByRole('menu');
    await waitFor(() =>
      expect(within(reopened).getAllByRole('menuitem')[2]).toHaveFocus(),
    );
    // A press outside closes it.
    await userEvent.click(
      canvas.getByText('Signups per month, sample data', {
        selector: 'strong',
      }),
    );
    await expect(canvas.queryByRole('menu')).toBeNull();
    // Leave it open for the visual snapshot.
    await userEvent.click(trigger);
    await canvas.findByRole('menu');
  },
};

export const TableAndZoomReset: Story = {
  name: 'Table view and zoom reset',
  play: async ({ canvas, canvasElement }) => {
    const tableButton = canvas.getByRole('button', { name: 'Show data table' });
    const table = canvasElement.querySelector('el-chart-table') as HTMLElement;
    await expect(table).not.toHaveClass('el-chart-table--visible');
    await userEvent.click(tableButton);
    await expect(tableButton).toHaveAttribute('aria-pressed', 'true');
    await expect(table).toHaveClass('el-chart-table--visible');
    await userEvent.click(tableButton);
    await expect(tableButton).toHaveAttribute('aria-pressed', 'false');
    await expect(table).not.toHaveClass('el-chart-table--visible');

    const toolbar = canvas.getByRole('toolbar');
    const reset = within(toolbar).getByRole('button', { name: 'Reset zoom' });
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    await expect(reset).toBeEnabled();
    await userEvent.click(reset);
    await expect(reset).toBeDisabled();
  },
};

export const CopyData: Story = {
  name: 'Copy data: CSV of the visible series',
  render: () => ({
    props: { data: signups, series },
    moduleMetadata: { imports: [ElChart, ElChartToolbar] },
    template: template("['mobile']"),
  }),
  play: async ({ canvas }) => {
    const clipboard = fakeClipboard();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Copy data as CSV' }),
    );
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Data copied'),
    );
    // Mobile is switched off in the legend, so it is left out.
    await expect(clipboard.text).toBe(
      [
        'Month,Desktop',
        'Jan,18',
        'Feb,24',
        'Mar,21',
        'Apr,30',
        'May,38',
        'Jun,34',
      ].join('\r\n'),
    );
  },
};

export const ExportSvg: Story = {
  name: 'Export SVG: text as text, colours as rgb',
  render: () => ({
    props: {
      data: signups,
      series,
      markup: '',
      save(chart: ElChartExportable) {
        (this as { markup: string }).markup = chart.exportSvg({
          download: false,
        });
      },
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart #chart label="Signups per month, sample data" [data]="data" [series]="series"
        xKey="month" xLabel="Month" yTitle="Signups" [animate]="false" />
      <button type="button" (click)="save(chart)">Export</button>
      <output data-testid="markup" hidden>{{ markup }}</output>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    const output = canvas.getByTestId('markup');
    await waitFor(() => expect(output.textContent).toContain('<svg'));
    const markup = output.textContent ?? '';
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    await expect(doc.querySelector('parsererror')).toBeNull();
    const root = doc.documentElement;
    await expect(root.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
    await expect(root.querySelector('title')?.textContent).toBe(
      'Signups per month, sample data',
    );
    const texts = Array.from(root.querySelectorAll('text')).map(
      (t) => t.textContent,
    );
    // Axis labels, legend and the y title are text, not paths.
    for (const label of ['Jan', 'Jun', 'Desktop', 'Mobile', 'Signups']) {
      await expect(texts).toContain(label);
    }
    // The y title is turned to read from bottom to top.
    const title = Array.from(root.querySelectorAll('text')).find(
      (t) => t.textContent === 'Signups',
    );
    await expect(title?.getAttribute('transform')).toContain('rotate(-90)');
    // No classes, CSS variables or modern colour functions left for other viewers to resolve.
    await expect(markup).not.toContain('class=');
    await expect(markup).not.toContain('var(--');
    await expect(markup).not.toContain('oklch');
    // Every paint is a plain colour, none or a gradient in the file.
    for (const element of Array.from(
      root.querySelectorAll('[fill], [stroke]'),
    )) {
      for (const name of ['fill', 'stroke']) {
        const value = element.getAttribute(name);
        if (value !== null) {
          await expect(value).toMatch(/^(rgba?\(|none$|url\(#)/);
        }
      }
    }
    // Inherited paint is written once on the group, not repeated on each element.
    const group = root.querySelector('g[data-series="desktop"]');
    await expect(
      group?.querySelector('path')?.getAttribute('font-family'),
    ).toBeNull();
    // The data table and screen-reader text stay out.
    await expect(texts).not.toContain('No value');
    await expect(markup).not.toContain('<table');
  },
};

export const ExportPng: Story = {
  name: 'Export PNG at 2x',
  render: () => ({
    props: {
      data: signups,
      series,
      async save(chart: ElChartExportable) {
        const blob = await chart.exportPng({ download: false });
        const output = document.querySelector(
          '[data-testid="size"]',
        ) as HTMLElement;
        if (!blob) {
          output.textContent = 'none';
          return;
        }
        const bitmap = await createImageBitmap(blob);
        output.textContent = `${blob.type} ${bitmap.width}x${bitmap.height}`;
      },
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="width: 480px">
      <el-chart #chart label="Signups per month, sample data" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [animate]="false" />
      <button type="button" (click)="save(chart)">Export</button>
      <output data-testid="size"></output>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    const output = canvas.getByTestId('size');
    await waitFor(() => expect(output.textContent).toContain('image/png'), {
      timeout: 5000,
    });
    const width = Math.ceil(
      (
        canvasElement.querySelector('el-chart') as HTMLElement
      ).getBoundingClientRect().width,
    );
    await expect(output.textContent).toContain(`image/png ${width * 2}x`);
  },
};

export const EveryChart: Story = {
  name: 'Every chart has exportSvg and copyData',
  render: () => ({
    props: {
      data: signups,
      series,
      payments,
      targets: [
        { label: 'Revenue', value: 82 },
        { label: 'Renewals', value: 41 },
      ] as ElRadialBar[],
      points: [
        {
          label: 'Requests',
          points: [
            { x: 120, y: 82 },
            { x: 360, y: 104 },
            { x: 600, y: 172 },
          ],
        },
      ] as ElScatterSeries[],
      teams: [{ label: 'Team A', values: [4, 5, 3] }] as ElRadarSeries[],
      async check(charts: ElChartExportable[]) {
        const clipboard = fakeClipboard();
        const lines: string[] = [];
        for (const chart of charts) {
          const svg = chart.exportSvg({ download: false });
          await chart.copyData();
          lines.push(
            `${chart.label()}|${svg.includes('<svg') && svg.includes(`<title>${chart.label()}</title>`)}|${clipboard.text.split('\r\n')[0]}`,
          );
        }
        (
          document.querySelector('[data-testid="results"]') as HTMLElement
        ).textContent = lines.join('\n');
      },
    },
    moduleMetadata: {
      imports: [
        ElChart,
        ElDonutChart,
        ElGauge,
        ElRadarChart,
        ElRadialBarChart,
        ElScatterChart,
        ElSparkline,
        ElChartToolbar,
      ],
    },
    template: `<div style="max-width: 32rem; display: grid; gap: 16px">
      <el-chart #a label="Signups" [data]="data" [series]="series" xKey="month" xLabel="Month" [height]="120" [animate]="false" />
      <el-sparkline #b label="Daily signups" [data]="[3, 5, 4]" />
      <el-donut-chart #c label="Payments" [data]="payments" [size]="120" />
      <el-gauge #d label="Storage used" [value]="72" [size]="160" />
      <el-radial-bar-chart #e label="Targets" [data]="targets" [size]="120" />
      <el-scatter-chart #f label="Latency" xLabel="Load" yLabel="Time" [series]="points" [height]="120" />
      <el-radar-chart #g label="Skills" [axes]="['Design', 'Frontend', 'Backend']" [series]="teams" [max]="5" [size]="160" />
      <el-chart-toolbar [chart]="c" />
      <button type="button" (click)="check([a, b, c, d, e, f, g])">Check</button>
      <pre data-testid="results"></pre>
    </div>`,
  }),
  play: async ({ canvas }) => {
    // The donut has no table view and no zoom: download and copy only.
    const toolbar = canvas.getByRole('toolbar', { name: 'Chart: Payments' });
    await expect(within(toolbar).getAllByRole('button')).toHaveLength(2);

    await userEvent.click(canvas.getByRole('button', { name: 'Check' }));
    const results = canvas.getByTestId('results');
    await waitFor(() =>
      expect(results.textContent?.split('\n')).toHaveLength(7),
    );
    await expect(results.textContent?.split('\n')).toEqual([
      'Signups|true|Month,Desktop,Mobile',
      'Daily signups|true|Point,Daily signups',
      'Payments|true|Slice,Value,Share',
      'Storage used|true|Storage used,Minimum,Maximum',
      'Targets|true|Bar,Value',
      'Latency|true|Point,Load,Time',
      'Skills|true|Axis,Team A',
    ]);
  },
};

export const RightToLeftAndDark: Story = {
  name: 'Right to left, dark theme',
  render: () => ({
    props: { data: signups, series },
    moduleMetadata: { imports: [ElChart, ElChartToolbar] },
    template: `<div dir="rtl" style="color-scheme: dark; background: var(--el-color-surface); color: var(--el-color-on-surface); padding: 16px">${template()}</div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: 'Download' });
    await userEvent.click(trigger);
    const menu = await canvas.findByRole('menu');
    // The menu stays on screen.
    const box = menu.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(canvasElement.querySelector('el-chart-toolbar')).toBeTruthy();
  },
};

export const Helpers: Story = {
  name: 'chartCsv and chartFileName',
  render: () => ({ template: `<p>Pure functions; see the play test.</p>` }),
  play: async () => {
    await expect(
      chartCsv(
        ['Name', 'Value'],
        [
          ['Card, debit', '1,240'],
          ['Say "hi"', '3'],
        ],
      ),
    ).toBe('Name,Value\r\n"Card, debit","1,240"\r\n"Say ""hi""",3');
    await expect(chartFileName('Invoices paid per month, 2026')).toBe(
      'invoices-paid-per-month-2026',
    );
    await expect(chartFileName('Ünïcode café')).toBe('unicode-cafe');
    await expect(chartFileName('???')).toBe('chart');
  },
};

export const TurnedRing: Story = {
  name: 'Export SVG: a turned ring keeps one turn',
  render: () => ({
    props: {
      payments,
      save(chart: ElChartExportable) {
        (
          document.querySelector('[data-testid="ring"]') as HTMLElement
        ).textContent = chart.exportSvg({ download: false });
      },
    },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart #chart label="Payments" [data]="payments" [size]="160" />
      <button type="button" (click)="save(chart)">Export</button>
      <output data-testid="ring" hidden></output>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    const markup = canvas.getByTestId('ring').textContent ?? '';
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    // The ring is turned a quarter back on screen: the turn is on a group around it, once.
    const ring = doc.querySelector('svg > g[transform] > svg');
    await expect(ring).not.toBeNull();
    await expect(ring?.getAttribute('style')).toBeNull();
    await expect(
      doc.querySelector('svg > g[transform]')?.getAttribute('transform'),
    ).toMatch(/matrix\(0 -1 1 0 /);
  },
};

export const NarrowMenuStaysOnScreen: Story = {
  name: 'At 320 px: the menu opens the other way to stay on screen',
  render: () => ({
    props: { data: signups, series },
    moduleMetadata: { imports: [ElChart, ElChartToolbar] },
    template: `<div style="width: 320px; display: grid; gap: 8px; --el-space-1: 4px; --el-space-2: 8px">
      <el-chart-toolbar [chart]="chart" style="justify-self: start" />
      <el-chart #chart type="line" label="Signups per month, sample data" [data]="data"
        [series]="series" xKey="month" xLabel="Month" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Download' }));
    const menu = await canvas.findByRole('menu');
    await waitFor(() => expect(menu).toHaveClass('el-chart-toolbar__menu--start'));
    const box = menu.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
};
