import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent } from 'storybook/test';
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

const backToLevel = fn();

/** Items as buttons, for a trail that moves within the page: a chart's drill path. */
export const ButtonItems: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElBreadcrumb, ElBreadcrumbItem],
    },
    props: { back: backToLevel },
    template: `
      <el-breadcrumb ariaLabel="Chart level">
        <el-breadcrumb-item button (click)="back('all')">All regions</el-breadcrumb-item>
        <el-breadcrumb-item button (click)="back('north')">North</el-breadcrumb-item>
        <el-breadcrumb-item current currentType="location">Leeds</el-breadcrumb-item>
      </el-breadcrumb>
    `,
  }),
  play: async ({ canvas, step }) => {
    backToLevel.mockClear();
    await step('Earlier levels are buttons, not links', async () => {
      await expect(canvas.queryAllByRole('link')).toHaveLength(0);
      await expect(canvas.getAllByRole('button')).toHaveLength(2);
    });

    await step('The current level is text with aria-current="location"', async () => {
      const current = canvas.getByText('Leeds');
      await expect(current).toHaveAttribute('aria-current', 'location');
      await expect(current.tagName).toBe('A');
      await expect(current).not.toHaveAttribute('href');
    });

    await step('A button reacts to a click and to Enter', async () => {
      const north = canvas.getByRole('button', { name: 'North' });
      await userEvent.click(north);
      north.focus();
      await userEvent.keyboard('{Enter}');
      await expect(backToLevel).toHaveBeenCalledTimes(2);
      await expect(backToLevel).toHaveBeenLastCalledWith('north');
      await expect(north).toHaveFocus();
    });
  },
};
