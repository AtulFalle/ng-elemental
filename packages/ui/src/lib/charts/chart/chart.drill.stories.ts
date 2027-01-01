import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum } from './chart';
import { ElChartDrill, type ElChartDrillLevel } from './chart-drill';
import { provideElMotion } from '../../motion/motion';
import {
  type ChartArgs,
  plotOf,
  tabToPlot,
  revenue,
  euroShort,
  clickBar,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Drill-down',
};

export default meta;
type Story = StoryObj<ChartArgs>;

// Drill-down: sample revenue per region, then per city in that region.
const drillRegions: ElChartDatum[] = [
  { name: 'North', revenue: 42000 },
  { name: 'South', revenue: 36500 },
  { name: 'East', revenue: 28900 },
  { name: 'West', revenue: 31200 },
];
const drillCities: Record<string, ElChartDatum[]> = {
  North: [
    { name: 'Leeds', revenue: 16400 },
    { name: 'York', revenue: 9800 },
    { name: 'Hull', revenue: 15800 },
  ],
  South: [
    { name: 'Brighton', revenue: 14100 },
    { name: 'Dover', revenue: 22400 },
  ],
  East: [
    { name: 'Norwich', revenue: 12000 },
    { name: 'Ipswich', revenue: 10200 },
    { name: 'Colchester', revenue: 6700 },
  ],
  West: [
    { name: 'Bristol', revenue: 19900 },
    { name: 'Bath', revenue: 11300 },
  ],
};
const onDrill = fn();

const drillRender = (dir = 'ltr') => () => ({
  props: {
    regions: drillRegions,
    cities: drillCities,
    series: revenue,
    euroShort,
    path: [] as ElChartDrillLevel[],
    onDrill,
    dir,
  },
  moduleMetadata: { imports: [ElChart, ElChartDrill] },
  template: `<div [attr.dir]="dir" style="max-width: 40rem">
    <el-chart-drill rootLabel="All regions" [(path)]="path">
      <el-chart
        [label]="path.length ? 'Revenue in ' + path[0].label + ' by city' : 'Revenue by region'"
        [data]="path.length ? cities[path[0].label] : regions"
        [series]="series" xKey="name" [valueFormat]="euroShort" [animate]="false"
        [drillable]="path.length === 0" (drillDown)="onDrill($event)" />
    </el-chart-drill>
    <p data-testid="path">{{ path.length ? path[0].label + ':' + path[0].index : 'top' }}</p>
  </div>`,
});

/** The polite live region of the drill wrapper, not the chart's own. */
function drillLive(canvasElement: HTMLElement): string {
  return canvasElement.querySelector('.el-chart-drill__sr-only')?.textContent?.trim() ?? '';
}

export const DrillDown: Story = {
  name: 'Drill down: click a region, back with the breadcrumb',
  render: drillRender(),
  play: async ({ canvas, canvasElement, step }) => {
    onDrill.mockClear();
    const path = () => canvas.getByTestId('path').textContent?.trim();
    await step('At the top, the breadcrumb is one crumb and the hint says Enter opens', async () => {
      await expect(canvas.getByRole('navigation', { name: 'Chart level' })).toBeInTheDocument();
      await expect(canvas.queryAllByRole('button', { name: 'All regions' })).toHaveLength(0);
      await expect(canvas.getByText('All regions')).toHaveAttribute('aria-current', 'location');
      const hint = canvasElement.querySelector('[id^="el-chart-hint"]');
      await expect(hint).toHaveTextContent("Enter opens the point's breakdown.");
    });
    await step('A click on a bar opens the region and focus lands on the new chart', async () => {
      clickBar(plotOf(canvasElement), 2, 4);
      await waitFor(() => expect(path()).toBe('East:2'));
      await expect(onDrill).toHaveBeenLastCalledWith(expect.objectContaining({ index: 2, x: 'East', key: 'revenue' }));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(plotOf(canvasElement)).toHaveAttribute('aria-label', 'Revenue in East by city');
      await expect(drillLive(canvasElement)).toBe('East opened, 3 rows.');
      await expect(canvas.getByText('East')).toHaveAttribute('aria-current', 'location');
    });
    await step('The city level cannot drill further', async () => {
      clickBar(plotOf(canvasElement), 0, 3);
      await expect(onDrill).toHaveBeenCalledTimes(1);
      await expect(path()).toBe('East:2');
    });
    await step('The first crumb goes back up and focus returns to East', async () => {
      canvas.getByRole('button', { name: 'All regions' }).click();
      await waitFor(() => expect(path()).toBe('top'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('Back to All regions. East focused.');
    });
  },
};

export const DrillDownKeyboard: Story = {
  name: 'Drill down: Enter opens, the breadcrumb works from the keyboard',
  render: drillRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const path = () => canvas.getByTestId('path').textContent?.trim();
    await tabToPlot(canvasElement, userEvent);
    await step('Enter on the second region opens it', async () => {
      await userEvent.keyboard('{ArrowRight}{Enter}');
      await waitFor(() => expect(path()).toBe('South:1'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('South opened, 2 rows.');
    });
    await step('The arrow keys read the cities', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(liveTextOfChart(canvasElement)).toMatch(/^Dover: Revenue .*2 of 2$/);
    });
    await step('The crumb takes Enter, and focus goes back to South', async () => {
      const crumb = canvas.getByRole('button', { name: 'All regions' });
      crumb.focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(path()).toBe('top'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('Back to All regions. South focused.');
      await userEvent.keyboard('{ArrowRight}');
      await expect(liveTextOfChart(canvasElement)).toMatch(/^East: Revenue .*3 of 4$/);
    });
  },
};

/** The chart's own live region, inside el-chart. */
function liveTextOfChart(canvasElement: HTMLElement): string {
  return canvasElement.querySelector('.el-chart [aria-live="polite"]')?.textContent?.trim() ?? '';
}

export const DrillDownMotion: Story = {
  name: 'Drill down: the level zooms in from the bar',
  render: drillRender(),
  play: async ({ canvasElement }) => {
    const drill = canvasElement.querySelector('.el-chart-drill') as HTMLElement;
    clickBar(plotOf(canvasElement), 3, 4);
    await waitFor(() => expect(drill.classList.contains('el-chart-drill--in')).toBe(true));
    await expect(drill.style.getPropertyValue('--el-chart-drill-origin')).toBe('87.5%');
    const stage = canvasElement.querySelector('.el-chart-drill__stage') as HTMLElement;
    await expect(getComputedStyle(stage).animationName).toContain('el-chart-drill-in');
    await waitFor(() => expect(drill.classList.contains('el-chart-drill--in')).toBe(false), { timeout: 3000 });
  },
};

export const DrillDownReducedMotion: Story = {
  name: 'Drill down: reduced motion swaps at once',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: drillRender(),
  play: async ({ canvas, canvasElement }) => {
    const drill = canvasElement.querySelector('.el-chart-drill') as HTMLElement;
    clickBar(plotOf(canvasElement), 0, 4);
    await waitFor(() => expect(canvas.getByTestId('path').textContent?.trim()).toBe('North:0'));
    await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
    await expect(drill.classList.contains('el-chart-drill--in')).toBe(false);
    await expect(getComputedStyle(canvasElement.querySelector('.el-chart-drill__stage') as HTMLElement).animationName).toBe('none');
  },
};

export const DrillDownRightToLeft: Story = {
  name: 'Drill down: right to left',
  render: drillRender('rtl'),
  play: async ({ canvas, canvasElement }) => {
    clickBar(plotOf(canvasElement), 1, 4);
    await waitFor(() => expect(canvas.getByTestId('path').textContent?.trim()).toBe('South:1'));
    await expect(canvas.getByRole('button', { name: 'All regions' })).toBeInTheDocument();
  },
};
