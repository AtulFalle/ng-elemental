import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, spyOn, userEvent, waitFor } from 'storybook/test';
import { ElJsonViewer } from './json-viewer';
import { flattenJson, formatJsonPath, jsonCopyText } from './json-viewer-utils';

/** Sample data: an order from a fictional shop's API. */
const ORDER = {
  id: 'ord_1042',
  status: 'shipped',
  total: 84.5,
  paid: true,
  coupon: null,
  customer: {
    name: 'Mira Okafor',
    email: 'mira@example.com',
    'loyalty tier': 'silver',
  },
  items: [
    { sku: 'MUG-01', qty: 2, price: 12.0 },
    { sku: 'TEA-GREEN', qty: 1, price: 60.5 },
  ],
  tags: [],
};

/** Sample data: 2,500 log entries. */
const LOGS = Array.from({ length: 2500 }, (_item, index) => ({
  line: index + 1,
  level: index % 7 === 0 ? 'warn' : 'info',
}));

const NOTE =
  'Leave the parcel with the neighbour at number 12 if nobody is home. The side gate is open until six, and the dog is friendly, so there is no need to ring twice. Thank you for the quick delivery last time.';

const meta: Meta<ElJsonViewer> = {
  title: 'Components/JSON Viewer',
  component: ElJsonViewer,
  argTypes: {
    expandDepth: { control: 'number' },
    pageSize: { control: 'number' },
    maxStringLength: { control: 'number' },
    copyable: { control: 'boolean' },
  },
  args: {
    expandDepth: 1,
    pageSize: 100,
    maxStringLength: 120,
    rootLabel: 'order',
    copyable: true,
  },
  render: (args) => ({
    props: { ...args, value: ORDER },
    template: `<el-json-viewer [value]="value" [expandDepth]="expandDepth" [pageSize]="pageSize" [maxStringLength]="maxStringLength" [rootLabel]="rootLabel" [copyable]="copyable" />`,
  }),
};

export default meta;
type Story = StoryObj<ElJsonViewer>;

/** The root opens, nested objects and arrays start closed. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const tree = canvas.getByRole('tree', { name: 'JSON value' });
    await expect(tree).toBeVisible();
    const root = canvas.getByRole('treeitem', {
      name: 'order: object, 8 keys',
    });
    await expect(root).toHaveAttribute('aria-expanded', 'true');
    await expect(root).toHaveAttribute('aria-level', '1');
    await expect(root).toHaveAttribute('tabindex', '0');
    const customer = canvas.getByRole('treeitem', {
      name: 'customer: object, 3 keys',
    });
    await expect(customer).toHaveAttribute('aria-expanded', 'false');
    await expect(customer).toHaveAttribute('aria-level', '2');
    await expect(customer).toHaveAttribute('tabindex', '-1');
    await expect(
      canvas.getByRole('treeitem', { name: 'status: string, shipped' }),
    ).toHaveAttribute('aria-posinset', '2');
    await expect(
      canvas.getByRole('treeitem', { name: 'total: 84.5' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('treeitem', { name: 'coupon: null' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('treeitem', { name: 'tags: array, 0 items' }),
    ).not.toHaveAttribute('aria-expanded');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(9);
  },
};

/** Arrow keys move and fold, Home and End jump, `*` opens every sibling. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const root = canvas.getByRole('treeitem', {
      name: 'order: object, 8 keys',
    });
    root.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(root).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(1);
    await userEvent.keyboard('{ArrowRight}');
    await expect(root).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(
        canvas.getByRole('treeitem', { name: 'id: string, ord_1042' }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard('{End}');
    const tags = canvas.getByRole('treeitem', { name: 'tags: array, 0 items' });
    await waitFor(() => expect(tags).toHaveFocus());
    await expect(tags).toHaveAttribute('tabindex', '0');
    await userEvent.keyboard('{ArrowUp}');
    const items = canvas.getByRole('treeitem', {
      name: 'items: array, 2 items',
    });
    await waitFor(() => expect(items).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(items).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}');
    const first = canvas.getByRole('treeitem', {
      name: 'item 0: object, 3 keys',
    });
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard('*');
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(
      canvas.getByRole('treeitem', { name: 'item 1: object, 3 keys' }),
    ).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(items).toHaveFocus());
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(root).toHaveFocus());
  },
};

/** Clicking a row that can open folds it; clicking a value row only focuses it. */
export const PointerToggle: Story = {
  name: 'Pointer toggle',
  play: async ({ canvas, canvasElement }) => {
    const customer = canvas.getByRole('treeitem', {
      name: 'customer: object, 3 keys',
    });
    const head = customer.querySelector('.el-json-viewer__head') as HTMLElement;
    await userEvent.click(head);
    await expect(customer).toHaveAttribute('aria-expanded', 'true');
    await expect(customer).toHaveAttribute('tabindex', '0');
    await expect(
      canvas.getByRole('treeitem', { name: 'loyalty tier: string, silver' }),
    ).toHaveAttribute('aria-level', '3');
    await userEvent.click(
      customer.querySelector('.el-json-viewer__value') as HTMLElement,
    );
    await expect(customer).toHaveAttribute('aria-expanded', 'false');
    const total = canvas.getByRole('treeitem', { name: 'total: 84.5' });
    await userEvent.click(total);
    await expect(total).toHaveAttribute('tabindex', '0');
    await expect(total).not.toHaveAttribute('aria-expanded');
    await expect(
      canvasElement.querySelectorAll('.el-json-viewer__toggle--open'),
    ).toHaveLength(1);
  },
};

/** `expandDepth` sets how far the tree opens at first. */
export const ExpandDepth: Story = {
  name: 'Expand depth',
  args: { expandDepth: 3 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('treeitem', { name: 'customer: object, 3 keys' }),
    ).toHaveAttribute('aria-expanded', 'true');
    await expect(
      canvas.getByRole('treeitem', { name: 'sku: string, TEA-GREEN' }),
    ).toHaveAttribute('aria-level', '4');
  },
};

/** Closed from the start, with no root label. */
export const Collapsed: Story = {
  args: { expandDepth: 0, rootLabel: '' },
  play: async ({ canvas, canvasElement }) => {
    const root = canvas.getByRole('treeitem', { name: 'root: object, 8 keys' });
    await expect(root).toHaveAttribute('aria-expanded', 'false');
    await expect(
      canvasElement.querySelector('.el-json-viewer__key'),
    ).toBeNull();
    await expect(root).toHaveTextContent('{…}');
  },
};

/** 2,500 entries render as pages of 100. Only an open page renders its rows. */
export const LargeArray: Story = {
  name: 'Large array in pages',
  render: (args) => ({
    props: { ...args, value: LOGS },
    template: `<el-json-viewer [value]="value" [pageSize]="pageSize" rootLabel="logs" />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const root = canvas.getByRole('treeitem', {
      name: 'logs: array, 2500 items',
    });
    await expect(root).toHaveAttribute('aria-expanded', 'true');
    const pages = canvas.getAllByRole('treeitem', {
      name: /^items \d+ to \d+$/,
    });
    await expect(pages).toHaveLength(25);
    await expect(pages[0]).toHaveAttribute('aria-setsize', '25');
    await expect(pages[0]).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(26);
    const last = canvas.getByRole('treeitem', { name: 'items 2400 to 2499' });
    await expect(last).toHaveTextContent('[2400 … 2499]');
    last.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(126);
    const entry = canvas.getByRole('treeitem', {
      name: 'item 2499: object, 2 keys',
    });
    await expect(entry).toHaveAttribute('aria-level', '3');
    await expect(entry).toHaveAttribute('aria-posinset', '100');
    await expect(entry).toHaveAttribute('aria-setsize', '100');
  },
};

/** Strings over `maxStringLength` are cut; Enter or the button shows the rest. */
export const LongString: Story = {
  name: 'Long string',
  render: (args) => ({
    props: { ...args, value: { note: NOTE } },
    template: `<el-json-viewer [value]="value" [maxStringLength]="maxStringLength" rootLabel="delivery" />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const hidden = NOTE.length - 120;
    const row = canvas.getByRole('treeitem', {
      name: `note: string, ${NOTE.slice(0, 120)}, ${hidden} more characters`,
    });
    await expect(row).toHaveTextContent(`Show ${hidden} more`);
    row.focus();
    await userEvent.keyboard('{Enter}');
    await expect(row).toHaveAccessibleName(`note: string, ${NOTE}`);
    await expect(row).toHaveTextContent('Show less');
    await userEvent.click(
      row.querySelector('.el-json-viewer__more') as HTMLElement,
    );
    await expect(row).toHaveTextContent(`Show ${hidden} more`);
  },
};

/** C copies the value, P the path; the buttons do the same for the pointer. */
export const Copy: Story = {
  args: { copied: fn() },
  render: (args) => ({
    props: { ...args, value: ORDER },
    template: `<el-json-viewer [value]="value" rootLabel="order" [expandDepth]="2" (copied)="copied($event)" />`,
  }),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const writeText = spyOn(
      navigator.clipboard,
      'writeText',
    ).mockResolvedValue();
    const row = canvas.getByRole('treeitem', {
      name: 'loyalty tier: string, silver',
    });
    await expect(row).toHaveAttribute('aria-keyshortcuts', 'C P');
    await expect(row).toHaveAccessibleDescription(
      'Press C to copy the value or P to copy the path.',
    );
    row.focus();
    await userEvent.keyboard('p');
    await expect(writeText).toHaveBeenLastCalledWith(
      '$.customer["loyalty tier"]',
    );
    const status = canvasElement.querySelector('.el-json-viewer__status');
    await waitFor(() =>
      expect(status).toHaveTextContent(
        'Copied the path $.customer["loyalty tier"]',
      ),
    );
    await userEvent.keyboard('c');
    await expect(writeText).toHaveBeenLastCalledWith('silver');
    await expect(args.copied).toHaveBeenLastCalledWith({
      kind: 'value',
      path: ['customer', 'loyalty tier'],
      text: 'silver',
    });
    const items = canvas.getByRole('treeitem', {
      name: 'items: array, 2 items',
    });
    const copyValue = items.querySelector(
      '[title="Copy value (C)"]',
    ) as HTMLElement;
    await userEvent.click(copyValue);
    await expect(writeText).toHaveBeenLastCalledWith(
      JSON.stringify(ORDER.items, null, 2),
    );
    await expect(
      items.querySelector('.el-json-viewer__actions'),
    ).toHaveAttribute('aria-hidden', 'true');
  },
};

/** Without `copyable`, no buttons and no C or P keys. */
export const NotCopyable: Story = {
  name: 'Not copyable',
  args: { copyable: false },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('.el-json-viewer__actions'),
    ).toBeNull();
    const root = canvas.getByRole('treeitem', {
      name: 'order: object, 8 keys',
    });
    await expect(root).not.toHaveAttribute('aria-keyshortcuts');
    await expect(root).not.toHaveAttribute('aria-describedby');
  },
};

/** The tree stays left to right inside a right-to-left page, like code. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => ({
    props: { ...args, value: ORDER },
    template: `<div dir="rtl"><el-json-viewer [value]="value" rootLabel="order" /></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tree')).toHaveAttribute('dir', 'ltr');
  },
};

/** 320 px wide: long values wrap inside the tree instead of widening the page. */
export const Narrow: Story = {
  render: (args) => ({
    props: { ...args, value: ORDER },
    template: `<div style="width: 320px"><el-json-viewer [value]="value" rootLabel="order" [expandDepth]="3" /></div>`,
  }),
  play: async ({ canvas }) => {
    const tree = canvas.getByRole('tree');
    await expect(tree.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  },
};

/** Path, copy text and paging helpers. */
export const Helpers: Story = {
  play: async () => {
    await expect(formatJsonPath([])).toBe('$');
    await expect(formatJsonPath(['user', 'roles', 0])).toBe('$.user.roles[0]');
    await expect(formatJsonPath(['first name', '$id'])).toBe(
      '$["first name"].$id',
    );
    await expect(jsonCopyText('plain')).toBe('plain');
    await expect(jsonCopyText({ a: 1 })).toBe('{\n  "a": 1\n}');
    await expect(jsonCopyText(null)).toBe('null');
    const rows = flattenJson(
      { list: Array.from({ length: 250 }, (_item, index) => index) },
      { expandDepth: 3, pageSize: 100, toggled: new Map() },
    );
    // root, list, three pages, and the first page open with 100 rows
    await expect(rows).toHaveLength(105);
    const pages = rows.filter((row) => row.kind === 'page');
    await expect(pages.map((row) => row.page)).toEqual([
      { start: 0, end: 99 },
      { start: 100, end: 199 },
      { start: 200, end: 249 },
    ]);
    await expect(pages.map((row) => row.expanded)).toEqual([
      true,
      false,
      false,
    ]);
    const circular: Record<string, unknown> = { name: 'loop' };
    circular['self'] = circular;
    const loop = flattenJson(circular, {
      expandDepth: 5,
      pageSize: 100,
      toggled: new Map(),
    });
    await expect(loop).toHaveLength(3);
    await expect(loop[2].expandable).toBe(false);
  },
};
