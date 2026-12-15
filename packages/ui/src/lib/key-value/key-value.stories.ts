import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, spyOn, waitFor } from 'storybook/test';
import { ElBadge } from '../badge/badge';
import { ElKeyValue } from './key-value';
import { ElKeyValueItem } from './key-value-item';

const meta: Meta<ElKeyValue> = {
  title: 'Components/Key-Value',
  component: ElKeyValue,
  argTypes: {
    layout: { control: 'select', options: ['horizontal', 'stacked'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    divided: { control: 'boolean' },
    keyWidth: { control: 'text' },
  },
  args: {
    layout: 'horizontal',
    size: 'md',
    divided: false,
    keyWidth: '12rem',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElKeyValue, ElKeyValueItem] },
    template: `<div style="max-width: 36rem">
      <el-key-value
        ariaLabel="Order details"
        [layout]="layout"
        [size]="size"
        [divided]="divided"
        [keyWidth]="keyWidth"
      >
        <el-key-value-item label="Order">#10482</el-key-value-item>
        <el-key-value-item label="Placed">12 Dec 2026, 14:05</el-key-value-item>
        <el-key-value-item label="Ship to">Mara Okafor, 18 Wren Lane, Leeds LS6 2QB</el-key-value-item>
        <el-key-value-item label="Total">£84.20</el-key-value-item>
      </el-key-value>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElKeyValue>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Order details' });
    await expect(list).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(
      canvas.getByText('Order', { selector: '[role="term"]' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('definition', { name: 'Order' }),
    ).toHaveTextContent('#10482');
  },
};

export const Stacked: Story = {
  args: { layout: 'stacked' },
  play: async ({ canvas }) => {
    const term = canvas.getByText('Ship to', { selector: '[role="term"]' });
    const value = canvas.getByRole('definition', { name: 'Ship to' });
    const termBox = term.getBoundingClientRect();
    const valueBox = value.getBoundingClientRect();
    await expect(valueBox.top).toBeGreaterThanOrEqual(termBox.bottom - 1);
  },
};

export const Divided: Story = {
  args: { divided: true },
  play: async ({ canvas }) => {
    for (const item of canvas.getAllByRole('listitem')) {
      await expect(item).toHaveClass('el-key-value-item--divided');
    }
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKeyValue, ElKeyValueItem] },
    template: `<div style="display: grid; gap: 1.5rem; max-width: 32rem">
      @for (size of ['sm', 'md', 'lg']; track size) {
        <el-key-value [size]="size" [ariaLabel]="'Plan, ' + size">
          <el-key-value-item label="Plan">Team (annual)</el-key-value-item>
          <el-key-value-item label="Seats">12 of 15 used</el-key-value-item>
        </el-key-value>
      }
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('list')).toHaveLength(3);
  },
};

export const Copyable: Story = {
  render: () => ({
    props: { lastCopied: '' },
    moduleMetadata: { imports: [ElKeyValue, ElKeyValueItem] },
    template: `<div style="max-width: 36rem">
      <el-key-value ariaLabel="API credentials" divided>
        <el-key-value-item label="Project ID" copyable mono (copied)="lastCopied = $event">
          prj_7fk2m9qx41
        </el-key-value-item>
        <el-key-value-item
          label="Publishable key"
          copyable
          mono
          copyText="pk_live_51HkT2vLx9qPz0aB"
          (copied)="lastCopied = $event"
        >
          pk_live_51Hk…0aB
        </el-key-value-item>
        <el-key-value-item label="Region">eu-west-1</el-key-value-item>
      </el-key-value>
      <p data-testid="last-copied" style="font: 0.75rem var(--el-font-sans); color: var(--el-color-on-surface-variant)">Last copied: {{ lastCopied || 'nothing' }}</p>
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const writeText = spyOn(
      navigator.clipboard,
      'writeText',
    ).mockResolvedValue();

    const copyId = canvas.getByRole('button', { name: 'Copy Project ID' });
    await userEvent.click(copyId);
    await expect(writeText).toHaveBeenCalledWith('prj_7fk2m9qx41');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Copied Project ID' }),
      ).toBeVisible(),
    );
    await expect(canvas.getByTestId('last-copied')).toHaveTextContent(
      'Last copied: prj_7fk2m9qx41',
    );

    const copyKey = canvas.getByRole('button', {
      name: 'Copy Publishable key',
    });
    copyKey.focus();
    await userEvent.keyboard('{Enter}');
    await expect(writeText).toHaveBeenLastCalledWith(
      'pk_live_51HkT2vLx9qPz0aB',
    );

    await expect(
      canvas.queryByRole('button', { name: 'Copy Region' }),
    ).toBeNull();
    writeText.mockRestore();
  },
};

export const RichValues: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKeyValue, ElKeyValueItem, ElBadge] },
    template: `<div style="max-width: 36rem">
      <el-key-value ariaLabel="Deployment" divided keyWidth="9rem">
        <el-key-value-item label="Status"><el-badge content="Ready" color="success" /></el-key-value-item>
        <el-key-value-item label="Branch"><a href="#">release/v1.2.0</a></el-key-value-item>
        <el-key-value-item label="Commit" mono copyable>a41c9e2</el-key-value-item>
        <el-key-value-item label="Duration">1m 42s</el-key-value-item>
      </el-key-value>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'release/v1.2.0' }),
    ).toBeVisible();
  },
};

export const NarrowContainer: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKeyValue, ElKeyValueItem] },
    template: `<div style="width: 18rem">
      <el-key-value ariaLabel="Shipping">
        <el-key-value-item label="Carrier">Royal Mail Tracked 48</el-key-value-item>
        <el-key-value-item label="Estimated delivery">Thu 17 Dec</el-key-value-item>
      </el-key-value>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const term = canvas.getByText('Carrier', { selector: '[role="term"]' });
    const value = canvas.getByRole('definition', { name: 'Carrier' });
    await expect(value.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      term.getBoundingClientRect().bottom - 1,
    );
  },
};
