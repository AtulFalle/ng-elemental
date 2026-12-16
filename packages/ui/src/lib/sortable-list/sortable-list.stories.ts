import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ElSortableGroup,
  ElSortableItem,
  ElSortableList,
  type ElSortableTransfer,
} from './sortable-list';

interface ReleaseStep {
  id: string;
  label: string;
  owner: string;
}

const releaseSteps: ReleaseStep[] = [
  { id: 'freeze', label: 'Freeze the release branch', owner: 'Priya' },
  { id: 'changelog', label: 'Write the changelog', owner: 'Marco' },
  { id: 'smoke', label: 'Run smoke tests on staging', owner: 'Lena' },
  { id: 'tag', label: 'Tag v2.4.0', owner: 'Priya' },
  { id: 'announce', label: 'Post in #releases', owner: 'Marco' },
];

const labels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.story-step__title')).map(
    (el) => el.textContent?.trim() ?? '',
  );

const meta: Meta<ElSortableList<ReleaseStep>> = {
  title: 'Components/Sortable List',
  component: ElSortableList,
  argTypes: {
    disabled: { control: 'boolean' },
  },
  args: {
    disabled: false,
  },
  render: (args) => ({
    props: {
      ...args,
      steps: releaseSteps.map((step) => ({ ...step })),
      last: '',
      onReorder(
        this: { last: string },
        e: {
          item: ReleaseStep;
          previousIndex: number;
          currentIndex: number;
        },
      ) {
        this.last = `${e.item.id}: ${e.previousIndex} → ${e.currentIndex}`;
      },
    },
    moduleMetadata: { imports: [ElSortableList, ElSortableItem] },
    template: `<div style="max-width: 28rem">
      <el-sortable-list
        [(items)]="steps"
        [disabled]="disabled"
        ariaLabel="Release checklist"
        (reorder)="onReorder($event)"
      >
        <ng-template elSortableItem let-step>
          <div style="display:flex;justify-content:space-between;gap:0.75rem">
            <span class="story-step__title">{{ step.label }}</span>
            <span style="color:var(--el-color-on-surface-variant)">{{ step.owner }}</span>
          </div>
        </ng-template>
      </el-sortable-list>
      <p data-testid="last-move" style="font-size:0.75rem;color:var(--el-color-on-surface-variant)">{{ last }}</p>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElSortableList<ReleaseStep>>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('list', { name: 'Release checklist' }),
    ).toBeInTheDocument();
    const handles = canvas.getAllByRole('button', { name: /^Move / });
    await expect(handles).toHaveLength(5);
    await expect(handles[0]).toHaveAttribute('tabindex', '0');
    await expect(handles[1]).toHaveAttribute('tabindex', '-1');
    await expect(handles[0]).toHaveAccessibleDescription(
      /Press Space or Enter to pick up/,
    );
  },
};

export const KeyboardReorder: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const first = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    first.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(
      canvas.getByRole('button', { name: 'Move Write the changelog' }),
    ).toHaveFocus();

    await userEvent.keyboard(' ');
    const grabbed = canvas.getByRole('button', {
      name: 'Move Write the changelog',
    });
    await expect(grabbed).toHaveAttribute('aria-pressed', 'true');
    await expect(
      canvas.getByText(/Picked up Write the changelog/),
    ).toBeInTheDocument();

    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Write the changelog' }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Write the changelog' }),
      ).toHaveFocus(),
    );
    await expect(
      canvas.getByText(/Write the changelog moved to position 4 of 5/),
    ).toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    await expect(labels(canvasElement)).toEqual([
      'Freeze the release branch',
      'Run smoke tests on staging',
      'Tag v2.4.0',
      'Write the changelog',
      'Post in #releases',
    ]);
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'changelog: 1 → 3',
    );
    await expect(
      canvas.getByRole('button', { name: 'Move Write the changelog' }),
    ).toHaveAttribute('aria-pressed', 'false');
  },
};

export const CancelWithEscape: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Tag v2.4.0' }).focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Home}');
    await expect(labels(canvasElement)[0]).toBe('Tag v2.4.0');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Tag v2.4.0' }),
      ).toHaveFocus(),
    );

    await userEvent.keyboard('{Escape}');
    await expect(labels(canvasElement)).toEqual(
      releaseSteps.map((step) => step.label),
    );
    await expect(
      canvas.getByText(/Reorder cancelled. Tag v2.4.0 returned to position 4/),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Tag v2.4.0' }),
      ).toHaveFocus(),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent('');
  },
};

export const PointerDrag: Story = {
  play: async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    const rows = canvasElement.querySelectorAll('.el-sortable-list__item');
    const start = handle.getBoundingClientRect();
    const rowStep =
      rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top;
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    const fire = (type: string, clientY: number) =>
      handle.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          button: 0,
          isPrimary: true,
          clientX: x,
          clientY,
        }),
      );

    fire('pointerdown', y);
    fire('pointermove', y + 10);
    fire('pointermove', y + rowStep * 2 + 6);
    await waitFor(() =>
      expect(rows[0]).toHaveClass('el-sortable-list__item--dragging'),
    );
    fire('pointerup', y + rowStep * 2 + 6);

    await waitFor(() =>
      expect(labels(canvasElement)).toEqual([
        'Write the changelog',
        'Run smoke tests on staging',
        'Freeze the release branch',
        'Tag v2.4.0',
        'Post in #releases',
      ]),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'freeze: 0 → 2',
    );
  },
};

export const PlainStrings: Story = {
  render: () => ({
    props: { columns: ['Name', 'Email', 'Role', 'Last active'] },
    moduleMetadata: { imports: [ElSortableList] },
    template: `<div style="max-width: 20rem">
      <el-sortable-list [(items)]="columns" ariaLabel="Column order" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Role' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Move Role' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    const names = canvas
      .getAllByRole('button', { name: /^Move / })
      .map((b) => b.getAttribute('aria-label'));
    await expect(names).toEqual([
      'Move Name',
      'Move Role',
      'Move Email',
      'Move Last active',
    ]);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const handle of canvas.getAllByRole('button', { name: /^Move / })) {
      await expect(handle).toBeDisabled();
    }
  },
};

export const Empty: Story = {
  render: () => ({
    props: { items: [] },
    moduleMetadata: { imports: [ElSortableList] },
    template: `<el-sortable-list [(items)]="items" ariaLabel="Nothing queued" />`,
  }),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Nothing queued' });
    await expect(list.children).toHaveLength(0);
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);
  },
};

const boardRender = (sprint: string[]) => () => ({
  props: {
    backlog: [
      'Retry failed card payments',
      'Show VAT on receipts',
      'Export payouts as CSV',
    ],
    sprint: [...sprint],
    last: '',
    onTransfer(this: { last: string }, e: ElSortableTransfer) {
      this.last = `${e.item}: ${e.previousKey}[${e.previousIndex}] → ${e.currentKey}[${e.currentIndex}]`;
    },
  },
  moduleMetadata: { imports: [ElSortableList, ElSortableGroup] },
  template: `<div elSortableGroup (transfer)="onTransfer($event)"
      style="display:grid;grid-template-columns:repeat(2, minmax(0, 16rem));gap:1.5rem">
      <el-sortable-list key="backlog" [(items)]="backlog" ariaLabel="Backlog" />
      <el-sortable-list key="sprint" [(items)]="sprint" ariaLabel="This sprint" />
    </div>
    <p data-testid="last-transfer" style="font-size:0.75rem">{{ last }}</p>`,
});

const rowNames = (list: HTMLElement) =>
  Array.from(list.querySelectorAll('button')).map((b) =>
    (b.getAttribute('aria-label') ?? '').replace(/^Move /, ''),
  );

export const ConnectedKeyboard: Story = {
  render: boardRender(['Refund partial orders']),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const backlog = canvas.getByRole('list', { name: 'Backlog' });
    const sprint = canvas.getByRole('list', { name: 'This sprint' });
    canvas.getByRole('button', { name: 'Move Show VAT on receipts' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Show VAT on receipts' }),
      ).toHaveFocus(),
    );
    // Previewed in the sprint list, not yet committed.
    await expect(rowNames(sprint)).toEqual([
      'Refund partial orders',
      'Show VAT on receipts',
    ]);
    await expect(rowNames(backlog)).toEqual([
      'Retry failed card payments',
      'Export payouts as CSV',
    ]);
    await expect(
      canvasElement.querySelectorAll('[aria-live="assertive"]')[1],
    ).toHaveTextContent(
      'Show VAT on receipts moved to This sprint, position 2 of 2.',
    );
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(rowNames(sprint)).toEqual([
        'Show VAT on receipts',
        'Refund partial orders',
      ]),
    );
    await expect(canvas.getByTestId('last-transfer')).toHaveTextContent(
      'Show VAT on receipts: backlog[1] → sprint[0]',
    );
    await expect(
      canvas.getByRole('button', { name: 'Move Show VAT on receipts' }),
    ).toHaveAttribute('aria-pressed', 'false');
  },
};

export const ConnectedCancel: Story = {
  render: boardRender(['Refund partial orders']),
  play: async ({ canvas, userEvent }) => {
    const backlog = canvas.getByRole('list', { name: 'Backlog' });
    const sprint = canvas.getByRole('list', { name: 'This sprint' });
    canvas
      .getByRole('button', { name: 'Move Retry failed card payments' })
      .focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(rowNames(sprint)).toHaveLength(2));
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Retry failed card payments' }),
      ).toHaveFocus(),
    );
    await expect(rowNames(backlog)).toEqual([
      'Retry failed card payments',
      'Show VAT on receipts',
      'Export payouts as CSV',
    ]);
    await expect(rowNames(sprint)).toEqual(['Refund partial orders']);
    await expect(canvas.getByTestId('last-transfer')).toHaveTextContent('');
  },
};

export const ConnectedPointerToEmptyList: Story = {
  render: boardRender([]),
  play: async ({ canvas, canvasElement }) => {
    const sprint = canvas.getByRole('list', { name: 'This sprint' });
    const handle = canvas.getByRole('button', {
      name: 'Move Export payouts as CSV',
    });
    const start = handle.getBoundingClientRect();
    const target = sprint.getBoundingClientRect();
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    const fire = (type: string, clientX: number, clientY: number) =>
      handle.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          button: 0,
          isPrimary: true,
          clientX,
          clientY,
        }),
      );
    const tx = target.left + 20;
    const ty = target.top + target.height / 2;
    fire('pointerdown', x, y);
    fire('pointermove', x + 10, y);
    fire('pointermove', tx, ty);
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('el-sortable-list')[1]).toHaveClass(
        'el-sortable-list--receiving',
      ),
    );
    fire('pointerup', tx, ty);
    await waitFor(() =>
      expect(rowNames(sprint)).toEqual(['Export payouts as CSV']),
    );
    await expect(
      rowNames(canvas.getByRole('list', { name: 'Backlog' })),
    ).toEqual(['Retry failed card payments', 'Show VAT on receipts']);
    await expect(canvas.getByTestId('last-transfer')).toHaveTextContent(
      'Export payouts as CSV: backlog[2] → sprint[0]',
    );
  },
};

export const ConnectedFastKeys: Story = {
  render: boardRender(['Refund partial orders']),
  play: async ({ canvas }) => {
    const sprint = canvas.getByRole('list', { name: 'This sprint' });
    canvas.getByRole('button', { name: 'Move Show VAT on receipts' }).focus();
    // Dispatched synchronously, so no render happens between keys and focus
    // is still on the old handle. Those keys go to the list holding the row.
    for (const key of ['Enter', 'ArrowRight', 'ArrowUp', 'Enter']) {
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    }
    await waitFor(() =>
      expect(rowNames(sprint)).toEqual([
        'Show VAT on receipts',
        'Refund partial orders',
      ]),
    );
    await expect(canvas.getByTestId('last-transfer')).toHaveTextContent(
      'Show VAT on receipts: backlog[1] → sprint[0]',
    );
  },
};

export const ConnectedRefusesIncoming: Story = {
  render: () => ({
    props: {
      backlog: ['Retry failed card payments', 'Show VAT on receipts'],
      sprint: ['Refund partial orders'],
      done: [] as string[],
    },
    moduleMetadata: { imports: [ElSortableList, ElSortableGroup] },
    template: `<div elSortableGroup
        style="display:grid;grid-template-columns:repeat(3, minmax(0, 12rem));gap:1.5rem">
        <el-sortable-list key="backlog" [(items)]="backlog" ariaLabel="Backlog" />
        <el-sortable-list key="sprint" [(items)]="sprint" ariaLabel="This sprint" [acceptIncoming]="false" />
        <el-sortable-list key="done" [(items)]="done" ariaLabel="Done" />
      </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const sprint = canvas.getByRole('list', { name: 'This sprint' });
    const done = canvas.getByRole('list', { name: 'Done' });
    // Right from Backlog skips the sprint list.
    canvas.getByRole('button', { name: 'Move Show VAT on receipts' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(rowNames(done)).toEqual(['Show VAT on receipts']),
    );
    await expect(rowNames(sprint)).toEqual(['Refund partial orders']);
    // Its own row can still leave.
    canvas.getByRole('button', { name: 'Move Refund partial orders' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(rowNames(sprint)).toEqual([]));
    await expect(rowNames(done)).toEqual([
      'Refund partial orders',
      'Show VAT on receipts',
    ]);
  },
};

const scrollingList = (autoScroll: boolean) => ({
  props: {
    steps: releaseSteps.map((step) => ({ ...step })),
    autoScroll,
    last: '',
    onReorder(
      this: { last: string },
      e: { item: ReleaseStep; previousIndex: number; currentIndex: number },
    ) {
      this.last = `${e.item.id}: ${e.previousIndex} → ${e.currentIndex}`;
    },
  },
  moduleMetadata: { imports: [ElSortableList, ElSortableItem] },
  template: `<div data-testid="scroller" style="max-width: 28rem; max-height: 8rem; overflow-y: auto">
      <el-sortable-list
        [(items)]="steps"
        [autoScroll]="autoScroll"
        ariaLabel="Release checklist"
        (reorder)="onReorder($event)"
      >
        <ng-template elSortableItem let-step>
          <span class="story-step__title">{{ step.label }}</span>
        </ng-template>
      </el-sortable-list>
    </div>
    <p data-testid="last-move" style="font-size:0.75rem">{{ last }}</p>`,
});

const dragTo = (handle: HTMLElement) => {
  const start = handle.getBoundingClientRect();
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;
  const fire = (type: string, clientX: number, clientY: number) =>
    handle.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        isPrimary: true,
        clientX,
        clientY,
      }),
    );
  fire('pointerdown', x, y);
  fire('pointermove', x, y + 10);
  return fire;
};

export const AutoScrollInContainer: Story = {
  render: () => scrollingList(true),
  play: async ({ canvas, canvasElement }) => {
    const scroller = canvas.getByTestId('scroller');
    const end = scroller.scrollHeight - scroller.clientHeight;
    await expect(end).toBeGreaterThan(0);

    const handle = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    const fire = dragTo(handle);
    const box = scroller.getBoundingClientRect();
    const x = box.left + 40;
    // Hold the row at the container's bottom edge until it has scrolled to the end.
    fire('pointermove', x, box.bottom - 2);
    await waitFor(
      () => expect(scroller.scrollTop).toBeGreaterThanOrEqual(end - 1),
      { timeout: 5000 },
    );
    fire('pointerup', x, box.bottom - 2);
    await waitFor(() =>
      expect(labels(canvasElement).at(-1)).toBe('Freeze the release branch'),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'freeze: 0 → 4',
    );
  },
};

export const AutoScrollOff: Story = {
  render: () => scrollingList(false),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId('scroller');
    const handle = canvas.getByRole('button', {
      name: 'Move Freeze the release branch',
    });
    const fire = dragTo(handle);
    const box = scroller.getBoundingClientRect();
    fire('pointermove', box.left + 40, box.bottom - 2);
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(scroller.scrollTop).toBe(0);
    fire('pointerup', box.left + 40, box.bottom - 2);
  },
};
