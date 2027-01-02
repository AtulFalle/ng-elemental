// Sample data and the default render shared by the el-cascader story files.
import type { Meta } from '@storybook/angular-vite';
import { ElCascader } from './cascader';
import type { ElCascaderOption } from './cascader-utils';

/** Sample data: delivery areas of a fictional courier. */
export const AREAS: ElCascaderOption[] = [
  {
    id: 'se',
    label: 'Sweden',
    children: [
      {
        id: 'se-ab',
        label: 'Stockholm län',
        children: [
          { id: 'stockholm', label: 'Stockholm' },
          { id: 'sodertalje', label: 'Södertälje' },
        ],
      },
      {
        id: 'se-o',
        label: 'Västra Götaland',
        children: [
          { id: 'goteborg', label: 'Göteborg' },
          { id: 'boras', label: 'Borås' },
          { id: 'trollhattan', label: 'Trollhättan' },
        ],
      },
      {
        id: 'se-m',
        label: 'Skåne',
        children: [
          { id: 'malmo', label: 'Malmö' },
          { id: 'lund', label: 'Lund', disabled: true },
        ],
      },
    ],
  },
  {
    id: 'no',
    label: 'Norway',
    children: [
      { id: 'oslo', label: 'Oslo' },
      { id: 'bergen', label: 'Bergen' },
    ],
  },
  {
    id: 'dk',
    label: 'Denmark',
    children: [
      { id: 'copenhagen', label: 'Copenhagen' },
      { id: 'aarhus', label: 'Aarhus' },
    ],
  },
];

/** Args, controls and the default render of the el-cascader stories. */
export const cascaderMeta: Meta<ElCascader> = {
  component: ElCascader,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  args: {
    size: 'md',
    multiple: false,
    searchable: true,
    disabled: false,
    error: false,
  },
  render: (args) => ({
    props: { ...args, options: AREAS },
    template: `
      <div style="max-width: 36rem; min-height: 24rem">
        <el-cascader
          [options]="options"
          [size]="size"
          [multiple]="multiple"
          [searchable]="searchable"
          [disabled]="disabled"
          [error]="error"
          ariaLabel="Delivery area"
          placeholder="Choose an area"
          searchPlaceholder="Search areas"
        />
      </div>
    `,
  }),
};
