import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElStat, statTrendFromDelta } from './stat';

const meta: Meta<ElStat> = {
  title: 'Components/Stat',
  component: ElStat,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    appearance: { control: 'select', options: ['plain', 'outlined'] },
    trend: { control: 'select', options: ['', 'up', 'down', 'neutral'] },
    invertTrend: { control: 'boolean' },
    loading: { control: 'boolean' },
    label: { control: 'text' },
    value: { control: 'text' },
    delta: { control: 'text' },
    deltaLabel: { control: 'text' },
  },
  args: {
    label: 'Monthly revenue',
    value: '$48,210',
    delta: '+12.4%',
    deltaLabel: 'vs November',
    trend: '',
    invertTrend: false,
    size: 'md',
    appearance: 'plain',
    loading: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElStat] },
    template: `<el-stat
      [label]="label"
      [value]="value"
      [delta]="delta"
      [deltaLabel]="deltaLabel"
      [trend]="trend"
      [invertTrend]="invertTrend"
      [size]="size"
      [appearance]="appearance"
      [loading]="loading"
    />`,
  }),
};

export default meta;
type Story = StoryObj<ElStat>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Monthly revenue' });
    await expect(stat).toHaveTextContent('$48,210');
    await expect(stat).toHaveTextContent('Up +12.4%');
    await expect(stat.querySelector('.el-stat__delta')).toHaveClass(
      'el-stat__delta--good',
    );
  },
};

export const Down: Story = {
  args: {
    label: 'Active users',
    value: '3,904',
    delta: '-4.1%',
    deltaLabel: 'vs last week',
  },
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Active users' });
    await expect(stat).toHaveTextContent('Down -4.1%');
    await expect(stat.querySelector('.el-stat__delta')).toHaveClass(
      'el-stat__delta--bad',
    );
  },
};

export const LowerIsBetter: Story = {
  args: {
    label: 'p95 latency',
    value: '182 ms',
    delta: '-38 ms',
    deltaLabel: 'since the cache change',
    invertTrend: true,
  },
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'p95 latency' });
    await expect(stat).toHaveTextContent('Down -38 ms');
    await expect(stat.querySelector('.el-stat__delta')).toHaveClass(
      'el-stat__delta--good',
    );
  },
};

export const NoChange: Story = {
  args: {
    label: 'Open incidents',
    value: '2',
    delta: '0',
    deltaLabel: 'vs yesterday',
  },
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Open incidents' });
    await expect(stat).toHaveTextContent('No change 0');
    await expect(statTrendFromDelta('−0.8 pp')).toBe('down');
    await expect(statTrendFromDelta('0.0%')).toBe('neutral');
    await expect(statTrendFromDelta('12')).toBe('up');
  },
};

export const WithoutDelta: Story = {
  args: { label: 'Customers', value: 1284, delta: '', deltaLabel: '' },
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Customers' });
    await expect(stat).toHaveTextContent('1284');
    await expect(stat.querySelector('.el-stat__delta')).toBeNull();
  },
};

export const Loading: Story = {
  args: { loading: true, appearance: 'outlined' },
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Monthly revenue' });
    await expect(stat).toHaveAttribute('aria-busy', 'true');
    await expect(stat).not.toHaveTextContent('$48,210');
    await expect(stat).toHaveTextContent('Loading');
  },
};

export const Outlined: Story = {
  args: { appearance: 'outlined' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('group', { name: 'Monthly revenue' }),
    ).toHaveClass('el-stat--outlined');
  },
};

export const WithSparklineAndAction: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElStat, ElButton] },
    template: `<div style="max-width: 18rem">
      <el-stat
        label="Signups"
        value="642"
        delta="+18%"
        deltaLabel="last 7 days"
        appearance="outlined"
      >
        <el-button
          elStatAction
          variant="icon"
          size="sm"
          iconStart="ellipsis"
          ariaLabel="Signups options"
        />
        <svg
          elStatChart
          viewBox="0 0 100 24"
          width="100%"
          height="32"
          preserveAspectRatio="none"
          role="img"
          aria-label="Daily signups, rising from 61 to 112"
          style="display: block; color: var(--el-color-primary)"
        >
          <polyline
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
            points="0,20 16,18 33,19 50,14 66,12 83,8 100,4"
          />
        </svg>
      </el-stat>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const stat = canvas.getByRole('group', { name: 'Signups' });
    await expect(
      canvas.getByRole('img', { name: /Daily signups/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Signups options' }),
    ).toBeVisible();
    await expect(stat.querySelector('.el-stat__chart svg')).not.toBeNull();
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElStat] },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 2rem">
      <el-stat size="sm" label="Orders (sm)" value="318" delta="+6" />
      <el-stat size="md" label="Orders (md)" value="318" delta="+6" />
      <el-stat size="lg" label="Orders (lg)" value="318" delta="+6" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('group')).toHaveLength(3);
  },
};

export const DashboardRow: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElStat] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem">
      <el-stat appearance="outlined" label="Revenue" value="$48,210" delta="+12.4%" deltaLabel="vs Nov" />
      <el-stat appearance="outlined" label="Refunds" value="$1,930" delta="+2.1%" deltaLabel="vs Nov" invertTrend />
      <el-stat appearance="outlined" label="Churn" value="1.8%" delta="-0.3 pp" deltaLabel="vs Nov" invertTrend />
      <el-stat appearance="outlined" label="NPS" value="47" delta="0" deltaLabel="vs Nov" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const refunds = canvas.getByRole('group', { name: 'Refunds' });
    await expect(refunds.querySelector('.el-stat__delta')).toHaveClass(
      'el-stat__delta--bad',
    );
  },
};
