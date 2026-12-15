import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElAvatar } from '../avatar/avatar';
import { ElTimeline } from './timeline';
import { ElTimelineItem, ElTimelineMarker } from './timeline-item';

const imports = [ElTimeline, ElTimelineItem, ElTimelineMarker];

const meta: Meta<ElTimeline> = {
  title: 'Components/Timeline',
  component: ElTimeline,
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width: 32rem">
      <el-timeline ariaLabel="Order #10482 history">
        <el-timeline-item title="Order placed" time="12 Dec, 14:05" datetime="2026-12-12T14:05">
          Paid with Visa ending 4242.
        </el-timeline-item>
        <el-timeline-item title="Packed" time="13 Dec, 09:40" datetime="2026-12-13T09:40">
          2 items from the Leeds warehouse.
        </el-timeline-item>
        <el-timeline-item title="Shipped" time="13 Dec, 16:22" datetime="2026-12-13T16:22">
          Royal Mail Tracked 48, tracking number 1Z999AA10123456784.
        </el-timeline-item>
      </el-timeline>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElTimeline>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Order #10482 history' });
    await expect(list).toBeVisible();
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(items[0]).toHaveTextContent('Order placed');
    const time = items[0].querySelector('time');
    await expect(time).toHaveAttribute('datetime', '2026-12-12T14:05');
    await expect(time).toHaveTextContent('12 Dec, 14:05');
    await expect(
      items[0].querySelector('.el-timeline-item__rail'),
    ).toHaveAttribute('aria-hidden', 'true');
  },
};

export const IconsAndTones: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width: 32rem">
      <el-timeline ariaLabel="Deployment log">
        <el-timeline-item icon="code-branch" title="Build started" time="09:12">
          Commit a41c9e2 on main.
        </el-timeline-item>
        <el-timeline-item icon="check" tone="success" title="Tests passed" time="09:15">
          412 tests in 2m 48s.
        </el-timeline-item>
        <el-timeline-item icon="triangle-exclamation" tone="warning" title="Bundle over budget" time="09:16">
          Initial bundle is 812 kB against a 500 kB budget.
        </el-timeline-item>
        <el-timeline-item icon="xmark" tone="error" title="Deploy failed" time="09:18">
          Health check on /api/status timed out after 30 s.
        </el-timeline-item>
        <el-timeline-item icon="rotate-left" tone="primary" title="Rolled back to v1.1.0" time="09:19" />
      </el-timeline>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(5);
    await expect(items[1]).toHaveClass('el-timeline-item--success');
    await expect(items[1]).toHaveClass('el-timeline-item--icon');
    await expect(items[3]).toHaveClass('el-timeline-item--error');
    await expect(
      items[4].querySelector('.el-timeline-item__content'),
    ).toBeEmptyDOMElement();
  },
};

export const CustomMarker: Story = {
  render: () => ({
    moduleMetadata: { imports: [...imports, ElAvatar] },
    template: `<div style="max-width: 32rem">
      <el-timeline ariaLabel="Ticket activity">
        <el-timeline-item title="Priya Shah opened the ticket" time="2 h ago">
          <el-avatar elTimelineMarker initials="PS" size="sm" />
          Checkout fails on Safari 17 with a blank payment form.
        </el-timeline-item>
        <el-timeline-item title="Tom Weber changed priority to High" time="1 h ago">
          <el-avatar elTimelineMarker initials="TW" size="sm" />
        </el-timeline-item>
        <el-timeline-item title="Status set to Resolved" time="12 min ago" icon="check" tone="success" />
      </el-timeline>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items[0]).toHaveClass('el-timeline-item--custom');
    await expect(items[2]).not.toHaveClass('el-timeline-item--custom');
    await expect(
      items[0].querySelector('.el-timeline-item__marker el-avatar'),
    ).not.toBeNull();
  },
};

export const RichContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width: 32rem">
      <el-timeline ariaLabel="Release history">
        <el-timeline-item title="v1.1.0" time="16 Sep 2026" datetime="2026-09-16" tone="primary">
          <ul style="margin: 0.25rem 0 0; padding-left: 1.25rem">
            <li>Added the MCP server.</li>
            <li>Datepicker range mode.</li>
          </ul>
        </el-timeline-item>
        <el-timeline-item title="v1.0.2" time="2 Aug 2026" datetime="2026-08-02">
          Fixed the select panel closing on scroll. <a href="#">Release notes</a>
        </el-timeline-item>
      </el-timeline>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Release notes' }),
    ).toBeVisible();
    await expect(canvas.getByText('Added the MCP server.')).toBeVisible();
  },
};

export const Narrow: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: 17rem">
      <el-timeline ariaLabel="Shipment">
        <el-timeline-item title="Out for delivery with the local courier" time="Today, 07:58">
          Expected between 10:00 and 14:00.
        </el-timeline-item>
        <el-timeline-item title="Arrived at sorting centre" time="Yesterday, 22:10" />
      </el-timeline>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Shipment' });
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};
