import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElUserProfile } from './user-profile';

const meta: Meta<ElUserProfile> = {
  title: 'Components/User Profile',
  component: ElUserProfile,
  args: { name: 'Mara Okafor' },
};

export default meta;
type Story = StoryObj<ElUserProfile>;

export const Identity: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Mara Okafor')).toBeVisible();
    await expect(canvas.getByText('MO')).toBeVisible();
  },
};

export const Contact: Story = {
  args: { subtitle: 'Engineering manager', email: 'mara@example.com' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('mara@example.com')).toBeVisible();
  },
};

export const MultipleNames: Story = {
  args: { name: '  ada   augusta lovelace  ' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('AL')).toBeVisible();
  },
};

export const SingleName: Story = {
  args: { name: 'mara' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('M')).toBeVisible();
  },
};
