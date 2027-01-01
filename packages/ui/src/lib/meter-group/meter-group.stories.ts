import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElMeterGroup, type ElMeterGroupItem } from './meter-group';

/** Sample data: storage on a made-up 100 GB plan. */
const storage: ElMeterGroupItem[] = [
  { label: 'Photos', value: 12 },
  { label: 'Videos', value: 28 },
  { label: 'Documents', value: 6 },
  { label: 'Apps', value: 9 },
];

const gb = (value: number) => `${value} GB`;

const meter = (root: HTMLElement, id?: string) =>
  (id ? root.querySelector(`[data-testid="${id}"]`) : root)?.querySelector(
    '[role="meter"]',
  ) as HTMLElement;

const shares = (bar: HTMLElement) =>
  Array.from(bar.querySelectorAll<HTMLElement>('.el-meter-group__part')).map(
    (part) => part.getBoundingClientRect(),
  );

const meta: Meta<ElMeterGroup> = {
  title: 'Components/Meter Group',
  component: ElMeterGroup,
  render: (args) => ({
    props: { ...args, items: storage, gb },
    template: `<div style="max-width: 32rem">
      <el-meter-group label="Storage" [items]="items" [max]="100" [valueFormat]="gb"
        remainingLabel="Free" [orientation]="orientation" [legend]="legend" [size]="size" />
    </div>`,
  }),
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    legend: { control: 'select', options: ['below', 'beside', 'none'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { orientation: 'horizontal', legend: 'below', size: 'md' },
};

export default meta;
type Story = StoryObj<ElMeterGroup>;

/** One meter whose reading names every part against the full bar. */
export const Default: Story = {
  play: async ({ canvas, canvasElement, step }) => {
    const bar = canvas.getByRole('meter', { name: 'Storage' });

    await step('One meter with every part in its reading', async () => {
      await expect(canvas.getAllByRole('meter')).toHaveLength(1);
      await expect(bar).toHaveAttribute('aria-valuemin', '0');
      await expect(bar).toHaveAttribute('aria-valuemax', '100');
      await expect(bar).toHaveAttribute('aria-valuenow', '55');
      await expect(bar).toHaveAttribute(
        'aria-valuetext',
        'Photos 12 GB of 100 GB, Videos 28 GB of 100 GB, Documents 6 GB of 100 GB, Apps 9 GB of 100 GB, Free 45 GB',
      );
    });

    await step('Each part is its share of the bar', async () => {
      const width = bar.getBoundingClientRect().width;
      const parts = shares(bar);
      await expect(parts).toHaveLength(4);
      await expect(parts[0].width / width).toBeCloseTo(0.12, 2);
      await expect(parts[1].width / width).toBeCloseTo(0.28, 2);
      // In order from the start, the rest of the track left empty.
      await expect(parts[1].left).toBeGreaterThanOrEqual(parts[0].right - 0.5);
      await expect(parts[3].right).toBeLessThan(
        bar.getBoundingClientRect().right - width * 0.4,
      );
    });

    await step('The legend names every part and the free space', async () => {
      const rows = Array.from(
        canvasElement.querySelectorAll('.el-meter-group__item'),
      ).map((row) =>
        Array.from(row.querySelectorAll('span'))
          .map((span) => span.textContent?.trim())
          .filter(Boolean)
          .join(' '),
      );
      await expect(rows).toEqual([
        'Photos 12 GB',
        'Videos 28 GB',
        'Documents 6 GB',
        'Apps 9 GB',
        'Free 45 GB',
      ]);
      // The meter's reading carries the same text, so the list is not read twice.
      await expect(
        canvasElement.querySelector('.el-meter-group__legend'),
      ).toHaveAttribute('aria-hidden', 'true');
    });

    await step(
      'Parts are separated by a line, not only by colour',
      async () => {
        const second = bar.querySelectorAll(
          '.el-meter-group__part',
        )[1] as HTMLElement;
        await expect(getComputedStyle(second).borderInlineStartWidth).toBe(
          '2px',
        );
      },
    );
  },
};

/** `orientation="vertical"`: the first part at the bottom, the legend beside it. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvasElement }) => {
    const bar = meter(canvasElement);
    const box = bar.getBoundingClientRect();
    await expect(box.height).toBeCloseTo(160, 0);
    const parts = shares(bar);
    await expect(parts[0].height / box.height).toBeCloseTo(0.12, 2);
    // Photos at the bottom, Videos above it.
    await expect(parts[0].bottom).toBeCloseTo(box.bottom, 0);
    await expect(parts[1].bottom).toBeLessThanOrEqual(parts[0].top + 0.5);
    const legend = canvasElement.querySelector(
      '.el-meter-group__legend',
    ) as HTMLElement;
    await expect(legend.getBoundingClientRect().left).toBeGreaterThan(
      box.right,
    );
    // The legend lists bottom up, like the parts: Photos is the lowest row.
    const rows = Array.from(
      legend.querySelectorAll('.el-meter-group__item'),
    ).map((row) => row.getBoundingClientRect().top);
    await expect(rows[0]).toBeGreaterThan(rows[1]);
  },
};

/** `legend="beside"` puts the legend at the inline end; `none` leaves it out. */
export const LegendBesideAndNone: Story = {
  name: 'Legend beside, and none',
  render: () => ({
    props: { items: storage, gb },
    template: `<div style="max-width: 40rem; display: grid; gap: 1.5rem">
      <el-meter-group data-testid="beside" label="Storage" [items]="items" [max]="100" [valueFormat]="gb" legend="beside" />
      <el-meter-group data-testid="none" label="Storage" [items]="items" [max]="100" [valueFormat]="gb" legend="none" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const beside = canvasElement.querySelector(
      '[data-testid="beside"]',
    ) as HTMLElement;
    const legend = beside.querySelector(
      '.el-meter-group__legend',
    ) as HTMLElement;
    await expect(legend.getBoundingClientRect().left).toBeGreaterThan(
      meter(canvasElement, 'beside').getBoundingClientRect().right,
    );
    const none = canvasElement.querySelector(
      '[data-testid="none"]',
    ) as HTMLElement;
    await expect(none.querySelector('.el-meter-group__legend')).toBeNull();
    // The reading still names every part.
    await expect(meter(canvasElement, 'none')).toHaveAttribute(
      'aria-valuetext',
      expect.stringContaining('Apps 9 GB of 100 GB'),
    );
  },
};

/** Without `max` the bar is the sum; over `max`, the parts shrink to fit and the reading keeps the real values. */
export const NoMaxAndOverflow: Story = {
  name: 'No max, and values over max',
  render: () => ({
    props: {
      votes: [
        { label: 'Yes', value: 42, color: 'success' },
        { label: 'No', value: 18, color: 'error' },
      ],
      over: [
        { label: 'Used', value: 90 },
        { label: 'Pending', value: 30, color: 'warning' },
      ],
      gb,
    },
    template: `<div style="max-width: 32rem; display: grid; gap: 1.5rem">
      <el-meter-group data-testid="votes" label="Votes" [items]="votes" />
      <el-meter-group data-testid="over" label="Quota" [items]="over" [max]="100" [valueFormat]="gb" remainingLabel="Free" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const votes = meter(canvasElement, 'votes');
    await expect(votes).toHaveAttribute('aria-valuemax', '60');
    await expect(votes).toHaveAttribute(
      'aria-valuetext',
      'Yes 42 of 60, No 18 of 60',
    );
    const width = votes.getBoundingClientRect().width;
    const parts = shares(votes);
    await expect((parts[0].width + parts[1].width) / width).toBeCloseTo(1, 2);
    const yes = votes.querySelector('.el-meter-group__part') as HTMLElement;
    await expect(yes.style.background).toBe('var(--el-color-success)');

    const over = meter(canvasElement, 'over');
    await expect(over).toHaveAttribute('aria-valuenow', '120');
    await expect(over).toHaveAttribute(
      'aria-valuetext',
      'Used 90 GB of 100 GB, Pending 30 GB of 100 GB',
    );
    const overParts = shares(over);
    await expect(overParts[1].right).toBeLessThanOrEqual(
      over.getBoundingClientRect().right + 0.5,
    );
    // No room left, so no Free row.
    const rows = canvasElement.querySelectorAll(
      '[data-testid="over"] .el-meter-group__item',
    );
    await expect(rows).toHaveLength(2);
  },
};

/** Right to left the bar fills from the right; at 320 px a beside legend wraps under the bar. */
export const RtlAndNarrow: Story = {
  name: 'Right to left, and 320 px',
  render: () => ({
    props: { items: storage, gb },
    template: `<div style="display: grid; gap: 1.5rem">
      <div dir="rtl" style="max-width: 32rem">
        <el-meter-group data-testid="rtl" label="Storage" [items]="items" [max]="100" [valueFormat]="gb" />
      </div>
      <div style="width: 320px">
        <el-meter-group data-testid="narrow" label="Storage" [items]="items" [max]="100" [valueFormat]="gb" legend="beside" />
      </div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const rtl = meter(canvasElement, 'rtl');
    const parts = shares(rtl);
    await expect(parts[0].right).toBeCloseTo(
      rtl.getBoundingClientRect().right,
      0,
    );
    await expect(parts[1].right).toBeLessThanOrEqual(parts[0].left + 0.5);

    const narrow = canvasElement.querySelector(
      '[data-testid="narrow"]',
    ) as HTMLElement;
    const legend = narrow.querySelector(
      '.el-meter-group__legend',
    ) as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      meter(canvasElement, 'narrow').getBoundingClientRect().bottom,
    );
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(320);
  },
};

/** Sizes: the bar is 6, 10 or 16 px thick. */
export const Sizes: Story = {
  render: () => ({
    props: { items: storage },
    template: `<div style="max-width: 32rem; display: grid; gap: 1rem">
      <el-meter-group data-testid="sm" label="Small" [items]="items" [max]="100" size="sm" legend="none" />
      <el-meter-group data-testid="md" label="Medium" [items]="items" [max]="100" legend="none" />
      <el-meter-group data-testid="lg" label="Large" [items]="items" [max]="100" size="lg" legend="none" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const height = (id: string) =>
      meter(canvasElement, id).getBoundingClientRect().height;
    await expect(height('sm')).toBeCloseTo(6, 0);
    await expect(height('md')).toBeCloseTo(10, 0);
    await expect(height('lg')).toBeCloseTo(16, 0);
  },
};
