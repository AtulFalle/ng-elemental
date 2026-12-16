import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElBreadcrumb } from './breadcrumb';
import { ElBreadcrumbItem } from './breadcrumb-item';

const meta: Meta<ElBreadcrumb> = {
  title: 'Components/Breadcrumb',
  component: ElBreadcrumb,
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <el-breadcrumb ariaLabel="Breadcrumb">
        <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
        <el-breadcrumb-item href="/docs">Components</el-breadcrumb-item>
        <el-breadcrumb-item current>Chip</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElBreadcrumb>;

export const Default: Story = {};

export const CurrentPage: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <el-breadcrumb>
        <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
        <el-breadcrumb-item current>Overview</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
};

export const LongText: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <div style="max-width: 22rem;">
        <el-breadcrumb>
          <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
          <el-breadcrumb-item href="/workspace">Product documentation</el-breadcrumb-item>
          <el-breadcrumb-item current>
            Quarterly planning notes for the North American regional strategy review
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    `,
  }),
};

export const CustomLinkContent: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <el-breadcrumb>
        <el-breadcrumb-item>
          <a href="/docs">Docs</a>
        </el-breadcrumb-item>
        <el-breadcrumb-item current>Breadcrumb</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <el-breadcrumb ariaLabel="Site">
        <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
        <el-breadcrumb-item href="/docs">Components</el-breadcrumb-item>
        <el-breadcrumb-item current>Breadcrumb</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
  play: async ({ canvas, step }) => {
    await step('Breadcrumb navigation exposes current page', async () => {
      const nav = canvas.getByRole('navigation', { name: 'Site' });
      await expect(nav).toBeInTheDocument();
      await expect(canvas.getByRole('link', { name: 'Home' })).toBeInTheDocument();
      await expect(
        canvas.getByText('Breadcrumb', { selector: '[aria-current="page"]' }),
      ).toBeInTheDocument();
    });
  },
};

export const ListSemantics: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    template: `
      <el-breadcrumb>
        <el-breadcrumb-item href="/billing">Billing</el-breadcrumb-item>
        <el-breadcrumb-item href="/billing/invoices">Invoices</el-breadcrumb-item>
        <el-breadcrumb-item current>INV-2041</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
  play: async ({ canvas, step }) => {
    await step('Items are list items of an ordered list', async () => {
      const list = canvas.getByRole('list');
      await expect(list.tagName).toBe('OL');
      await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    });

    await step('Only the current item has aria-current', async () => {
      const current = canvas.getByText('INV-2041');
      await expect(current).toHaveAttribute('aria-current', 'page');
      await expect(current).not.toHaveAttribute('href');
      await expect(canvas.getAllByRole('link')).toHaveLength(2);
    });
  },
};
