import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElGrid } from './grid';

const item =
  'padding: 0.75rem; background: var(--el-color-surface-container); border-radius: var(--el-radius-sm);';

const meta: Meta<ElGrid> = {
  title: 'Components/Grid',
  component: ElGrid,
  argTypes: {
    columns: { control: { type: 'number', min: 1, max: 12 } },
    gap: { control: 'select', options: ['0', '1', '2', '3', '4', '5', '6', '8'] },
    minItemWidth: { control: 'text' },
    columnsTemplate: { control: 'text' },
  },
  args: {
    columns: 3,
    gap: '4',
    minItemWidth: '',
    columnsTemplate: '',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElGrid] },
    template: `
      <el-grid [columns]="columns" [gap]="gap" [minItemWidth]="minItemWidth" [columnsTemplate]="columnsTemplate">
        <div style="${item}">One</div>
        <div style="${item}">Two</div>
        <div style="${item}">Three</div>
        <div style="${item}">Four</div>
        <div style="${item}">Five</div>
        <div style="${item}">Six</div>
      </el-grid>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElGrid>;

export const ThreeColumns: Story = {
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector('el-grid');
    await expect(grid).toHaveStyle({ display: 'grid' });
    await expect(grid && getComputedStyle(grid).gridTemplateColumns.split(' ')).toHaveLength(3);
  },
};

export const AutoFit: Story = {
  args: { minItemWidth: '12rem' },
};

export const CustomColumns: Story = {
  args: { columnsTemplate: '8rem minmax(0, 1fr) 8rem' },
};
