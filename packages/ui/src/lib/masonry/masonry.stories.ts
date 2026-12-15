import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElMasonry } from './masonry';

const notes = [
  {
    author: 'Dana, ops lead',
    text: 'Exports finally match the bank statement. We closed November two days early.',
  },
  { author: 'Kofi', text: 'Love the new filters.' },
  {
    author: 'Mira, finance',
    text: 'Could the payout CSV include the fee per transaction? Right now we rebuild it by hand from three reports every Friday, which takes most of the afternoon.',
  },
  { author: 'Sam', text: 'Dark mode on the receipts page is hard to read.' },
  {
    author: 'Ines, support',
    text: 'Refund reasons are now visible to agents, which cut our back-and-forth with finance noticeably.',
  },
  { author: 'Leo', text: 'Search by invoice number, please.' },
  {
    author: 'Priya, CTO',
    text: 'Webhook retries saved us during the outage on the 4th. No orders lost.',
  },
];

/** Resolved gap in px (the token sheet is not loaded in every test runner). */
const gapOf = (root: HTMLElement) =>
  parseFloat(
    getComputedStyle(root.querySelector('el-masonry') as HTMLElement).columnGap,
  ) || 0;

const blocks = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-block]'));

const meta: Meta<ElMasonry> = {
  title: 'Components/Masonry',
  component: ElMasonry,
  argTypes: {
    columns: { control: { type: 'number', min: 1, max: 6 } },
    gap: {
      control: 'select',
      options: ['0', '1', '2', '3', '4', '5', '6', '8'],
    },
  },
  args: { columns: 3, gap: '4' },
  render: (args) => ({
    props: { ...args, notes },
    moduleMetadata: { imports: [ElMasonry] },
    template: `<el-masonry [columns]="columns" [gap]="gap" role="list" aria-label="Customer feedback" style="max-width: 48rem">
      @for (note of notes; track note.author) {
        <figure role="listitem" style="margin:0;padding:1rem;border:1px solid var(--el-color-outline-variant);border-radius:var(--el-radius-md);background:var(--el-color-surface)">
          <blockquote style="margin:0">{{ note.text }}</blockquote>
          <figcaption style="margin-top:0.5rem;font-size:0.75rem;color:var(--el-color-on-surface-variant)">{{ note.author }}</figcaption>
        </figure>
      }
    </el-masonry>`,
  }),
};

export default meta;
type Story = StoryObj<ElMasonry>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(notes.length);
    // Every item gets a row span once measured.
    await waitFor(() => {
      for (const item of items) {
        expect(item.style.gridRowEnd).toMatch(/^span \d+$/);
      }
    });
    const host = canvasElement.querySelector('el-masonry') as HTMLElement;
    await expect(host.style.gridTemplateColumns).toMatch(/^repeat\(3, /);
  },
};

/** Fixed heights make the packing predictable: 120, 60, 90, then 40 goes under 60. */
export const PacksIntoShortestColumn: Story = {
  render: () => ({
    props: { heights: [120, 60, 90, 40, 50] },
    moduleMetadata: { imports: [ElMasonry] },
    template: `<el-masonry [columns]="3" gap="4" style="width: 30rem">
      @for (h of heights; track $index) {
        <div data-block [style.height.px]="h" style="background:var(--el-color-primary-container)"></div>
      }
    </el-masonry>`,
  }),
  play: async ({ canvasElement }) => {
    const [a, b, c, d, e] = blocks(canvasElement);
    const gap = gapOf(canvasElement);
    await waitFor(() =>
      expect(d.style.gridRowEnd).toBe(`span ${Math.ceil(40 + gap)}`),
    );
    await expect(a.style.gridRowEnd).toBe(`span ${Math.ceil(120 + gap)}`);
    const rect = (el: HTMLElement) => el.getBoundingClientRect();
    // 40px block sits under the 60px one, one gap below it.
    await expect(rect(d).left).toBeCloseTo(rect(b).left, 0);
    await expect(rect(d).top - rect(b).bottom).toBeCloseTo(gap, 0);
    // 50px block goes under the 90px one, now the shortest column.
    await expect(rect(e).left).toBeCloseTo(rect(c).left, 0);
    await expect(rect(e).top - rect(c).bottom).toBeCloseTo(gap, 0);
  },
};

export const MinColumnWidth: Story = {
  render: () => ({
    props: { heights: [80, 40, 60, 30] },
    moduleMetadata: { imports: [ElMasonry] },
    template: `<el-masonry minColumnWidth="12rem" gap="4" style="width: 30rem">
      @for (h of heights; track $index) {
        <div data-block [style.height.px]="h" style="background:var(--el-color-secondary-container)"></div>
      }
    </el-masonry>`,
  }),
  play: async ({ canvasElement }) => {
    const lefts = new Set(
      blocks(canvasElement).map((el) =>
        Math.round(el.getBoundingClientRect().left),
      ),
    );
    // 480px fits two 192px columns, not three.
    await expect(lefts.size).toBe(2);
  },
};

export const ReflowsWhenAnItemGrows: Story = {
  render: () => ({
    props: { heights: [60, 60, 60] },
    moduleMetadata: { imports: [ElMasonry] },
    template: `<el-masonry [columns]="2" gap="2" style="width: 20rem">
      @for (h of heights; track $index) {
        <div data-block [style.height.px]="h" style="background:var(--el-color-tertiary-container)"></div>
      }
    </el-masonry>`,
  }),
  play: async ({ canvasElement }) => {
    const [first] = blocks(canvasElement);
    const gap = gapOf(canvasElement);
    await waitFor(() =>
      expect(first.style.gridRowEnd).toBe(`span ${Math.ceil(60 + gap)}`),
    );
    first.style.height = '150px';
    await waitFor(() =>
      expect(first.style.gridRowEnd).toBe(`span ${Math.ceil(150 + gap)}`),
    );
  },
};

export const GapZero: Story = {
  args: { gap: '0' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-masonry') as HTMLElement;
    await expect(host.style.columnGap).toBe('0px');
  },
};
