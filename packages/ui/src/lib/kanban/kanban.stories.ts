import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ElKanban,
  ElKanbanCard,
  type ElKanbanCardMove,
  type ElKanbanColumn,
  type ElKanbanColumnMove,
  type ElKanbanColumnRename,
} from './kanban';

interface Ticket {
  id: string;
  title: string;
  assignee: string;
}

const board = (): ElKanbanColumn<Ticket>[] => [
  {
    id: 'backlog',
    title: 'Backlog',
    cards: [
      { id: 'PAY-224', title: 'Export payouts as CSV', assignee: 'Lena' },
      { id: 'PAY-219', title: 'Show VAT on receipts', assignee: 'Marco' },
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    limit: 2,
    cards: [
      { id: 'PAY-212', title: 'Retry failed card payments', assignee: 'Priya' },
    ],
  },
  { id: 'review', title: 'In review', cards: [] },
  {
    id: 'done',
    title: 'Done',
    cards: [
      { id: 'PAY-198', title: 'Refund partial orders', assignee: 'Lena' },
    ],
  },
];

const titles = (column: HTMLElement) =>
  Array.from(column.querySelectorAll('.story-card__title')).map(
    (el) => el.textContent?.trim() ?? '',
  );

const column = (root: HTMLElement, name: string) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-kanban__column')).find(
    (el) => el.querySelector('.el-kanban__title')?.textContent?.trim() === name,
  ) as HTMLElement;

const meta: Meta<ElKanban<Ticket>> = {
  title: 'Components/Kanban',
  component: ElKanban,
  render: (args) => ({
    props: {
      ...args,
      columns: args.columns ?? board(),
      enforceLimits: args.enforceLimits ?? false,
      collapsible: args.collapsible ?? false,
      reorderableColumns: args.reorderableColumns ?? false,
      renamableColumns: args.renamableColumns ?? false,
      last: '',
      onColumnMove(this: { last: string }, e: ElKanbanColumnMove) {
        this.last = `column ${e.column}: ${e.previousIndex} → ${e.currentIndex}`;
      },
      onColumnRename(this: { last: string }, e: ElKanbanColumnRename) {
        this.last = `column ${e.column}: ${e.previousTitle} → ${e.title}`;
      },
      onMove(this: { last: string }, e: ElKanbanCardMove<Ticket>) {
        this.last = `${e.card.id}: ${e.previousColumn}[${e.previousIndex}] → ${e.currentColumn}[${e.currentIndex}]`;
      },
    },
    moduleMetadata: { imports: [ElKanban, ElKanbanCard] },
    template: `<el-kanban [(columns)]="columns" ariaLabel="Payments sprint" [enforceLimits]="enforceLimits" [collapsible]="collapsible" [reorderableColumns]="reorderableColumns" [renamableColumns]="renamableColumns" (cardMove)="onMove($event)" (columnMove)="onColumnMove($event)" (columnRename)="onColumnRename($event)">
      <ng-template elKanbanCard let-card>
        <div style="display:grid;gap:0.25rem">
          <span class="story-card__title">{{ card.title }}</span>
          <span style="font-size:0.75rem;color:var(--el-color-on-surface-variant)">{{ card.id }} · {{ card.assignee }}</span>
        </div>
      </ng-template>
    </el-kanban>
    <p data-testid="last-move" style="font-size:0.75rem">{{ last }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElKanban<Ticket>>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('region', { name: 'Payments sprint' }),
    ).toHaveAttribute('tabindex', '0');
    const headings = canvas.getAllByRole('heading', { level: 3 });
    await expect(headings.map((h) => h.textContent?.trim())).toEqual([
      'Backlog',
      'In progress',
      'In review',
      'Done',
    ]);
    await expect(
      canvas.getByRole('list', { name: 'In progress' }),
    ).toBeInTheDocument();
    await expect(
      column(canvasElement, 'In progress').querySelector('.el-kanban__sr-only'),
    ).toHaveTextContent('1 card, limit 2');
    await expect(
      column(canvasElement, 'In review').querySelector('.el-kanban__empty'),
    ).toHaveTextContent('No cards');
    await expect(
      canvas.getByRole('button', { name: 'Move Show VAT on receipts' }),
    ).toBeInTheDocument();
  },
};

export const KeyboardMoveBetweenColumns: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Show VAT on receipts' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Show VAT on receipts' }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'In review'))).toEqual([
        'Show VAT on receipts',
      ]),
    );
    await expect(titles(column(canvasElement, 'Backlog'))).toEqual([
      'Export payouts as CSV',
    ]);
    await expect(
      column(canvasElement, 'In review').querySelector('.el-kanban__empty'),
    ).toBeNull();
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'PAY-219: backlog[1] → review[0]',
    );
  },
};

export const ReorderWithinColumn: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    canvas.getByRole('button', { name: 'Move Show VAT on receipts' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'Backlog'))).toEqual([
        'Show VAT on receipts',
        'Export payouts as CSV',
      ]),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'PAY-219: backlog[1] → backlog[0]',
    );
  },
};

export const PointerDragToColumn: Story = {
  play: async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole('button', {
      name: 'Move Export payouts as CSV',
    });
    const target = canvas
      .getByRole('list', { name: 'Done' })
      .getBoundingClientRect();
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
    // Below the existing card in Done, so it lands at index 1.
    const tx = target.left + 24;
    const ty = target.bottom - 4;
    fire('pointerdown', x, y);
    fire('pointermove', x + 10, y);
    fire('pointermove', tx, ty);
    fire('pointerup', tx, ty);
    await waitFor(() =>
      expect(titles(column(canvasElement, 'Done'))).toEqual([
        'Refund partial orders',
        'Export payouts as CSV',
      ]),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'PAY-224: backlog[0] → done[1]',
    );
  },
};

export const AutoScrollWhileDragging: Story = {
  render: (args, context) => {
    const story = meta.render?.(args, context) ?? {};
    return {
      ...story,
      template: `<div style="max-width:22rem">${story.template ?? ''}</div>`,
    };
  },
  play: async ({ canvas, canvasElement }) => {
    const board = canvasElement.querySelector<HTMLElement>(
      '.el-kanban__board',
    ) as HTMLElement;
    await expect(board.scrollLeft).toBe(0);
    const end = board.scrollWidth - board.clientWidth;
    await expect(end).toBeGreaterThan(0);

    const handle = canvas.getByRole('button', {
      name: 'Move Export payouts as CSV',
    });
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
    fire('pointermove', x + 10, y);
    // Hold the card against the board's right side: the board scrolls to its
    // end and stops there, even though the moved card widens the scroll area.
    fire('pointermove', board.getBoundingClientRect().right - 2, y);
    await waitFor(
      () => expect(board.scrollLeft).toBeGreaterThanOrEqual(end - 1),
      { timeout: 5000 },
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(board.scrollLeft).toBeLessThanOrEqual(end);
    await expect(board.style.scrollSnapType).toBe('none');

    // Done was out of view when the drag started; drop below its card.
    const target = canvas
      .getByRole('list', { name: 'Done' })
      .getBoundingClientRect();
    const tx = target.left + 24;
    const ty = target.bottom - 4;
    fire('pointermove', tx, ty);
    fire('pointerup', tx, ty);
    await waitFor(() =>
      expect(titles(column(canvasElement, 'Done'))).toEqual([
        'Refund partial orders',
        'Export payouts as CSV',
      ]),
    );
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'PAY-224: backlog[0] → done[1]',
    );
    await expect(board.style.scrollSnapType).toBe('');
  },
};

export const OverLimit: Story = {
  args: {
    columns: board().map((c) =>
      c.id === 'progress'
        ? {
            ...c,
            cards: [
              ...c.cards,
              {
                id: 'PAY-230',
                title: 'Rotate webhook secret',
                assignee: 'Marco',
              },
              {
                id: 'PAY-231',
                title: 'Fix rounding in FX quotes',
                assignee: 'Lena',
              },
            ],
          }
        : c,
    ),
  },
  play: async ({ canvasElement }) => {
    const progress = column(canvasElement, 'In progress');
    await expect(progress).toHaveClass('el-kanban__column--over-limit');
    await expect(progress.querySelector('.el-kanban__count')).toHaveTextContent(
      '3 / 2',
    );
    await expect(
      progress.querySelector('.el-kanban__sr-only'),
    ).toHaveTextContent('3 cards, limit 2, over limit');
  },
};

export const LockedColumn: Story = {
  args: {
    columns: board().map((c) =>
      c.id === 'progress' ? { ...c, locked: true } : c,
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvas.getByRole('button', { name: 'Move Retry failed card payments' }),
    ).toBeDisabled();
    // Right from Backlog skips the locked column.
    canvas.getByRole('button', { name: 'Move Export payouts as CSV' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'In review'))).toEqual([
        'Export payouts as CSV',
      ]),
    );
    await expect(titles(column(canvasElement, 'In progress'))).toEqual([
      'Retry failed card payments',
    ]);
  },
};

const fullProgress = () =>
  board().map((c) =>
    c.id === 'progress'
      ? {
          ...c,
          cards: [
            ...c.cards,
            {
              id: 'PAY-230',
              title: 'Rotate webhook secret',
              assignee: 'Marco',
            },
          ],
        }
      : c,
  );

export const EnforcedLimit: Story = {
  args: { enforceLimits: true, columns: fullProgress() },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const progress = column(canvasElement, 'In progress');
    await expect(progress).toHaveClass('el-kanban__column--full');
    await expect(
      progress.querySelector('.el-kanban__sr-only'),
    ).toHaveTextContent('2 cards, limit 2, full');

    // Right from Backlog skips the full column and lands in In review.
    canvas.getByRole('button', { name: 'Move Export payouts as CSV' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'In review'))).toEqual([
        'Export payouts as CSV',
      ]),
    );
    await expect(titles(progress)).toEqual([
      'Retry failed card payments',
      'Rotate webhook secret',
    ]);

    // Cards in the full column can still move out.
    canvas.getByRole('button', { name: 'Move Rotate webhook secret' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'In review'))).toEqual([
        'Export payouts as CSV',
        'Rotate webhook secret',
      ]),
    );
    await expect(progress).not.toHaveClass('el-kanban__column--full');
  },
};

export const EnforcedLimitPointer: Story = {
  args: { enforceLimits: true, columns: fullProgress() },
  play: async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole('button', {
      name: 'Move Export payouts as CSV',
    });
    const target = canvas
      .getByRole('list', { name: 'In progress' })
      .getBoundingClientRect();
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
    const tx = target.left + 24;
    const ty = target.bottom - 4;
    fire('pointerdown', x, y);
    fire('pointermove', x + 10, y);
    fire('pointermove', tx, ty);
    fire('pointerup', tx, ty);
    // The drop stays in Backlog; the full column is not a target.
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move Export payouts as CSV' }),
      ).toHaveFocus(),
    );
    await expect(titles(column(canvasElement, 'Backlog'))).toHaveLength(2);
    await expect(titles(column(canvasElement, 'In progress'))).toEqual([
      'Retry failed card payments',
      'Rotate webhook secret',
    ]);
    await expect(canvas.getByTestId('last-move')).not.toHaveTextContent(
      'progress',
    );
  },
};

export const CollapsibleColumns: Story = {
  args: {
    collapsible: true,
    columns: board().map((c) =>
      c.id === 'done' ? { ...c, collapsed: true } : c,
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const done = canvas.getByRole('button', { name: 'Done cards' });
    await expect(done).toHaveAttribute('aria-expanded', 'false');
    await expect(column(canvasElement, 'Done')).toHaveClass(
      'el-kanban__column--collapsed',
    );
    await expect(
      canvas.queryByRole('button', { name: 'Move Refund partial orders' }),
    ).toBeNull();

    const review = canvas.getByRole('button', { name: 'In review cards' });
    await expect(review).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(review);
    await expect(review).toHaveAttribute('aria-expanded', 'false');
    const body = document.getElementById(
      review.getAttribute('aria-controls') ?? '',
    );
    await expect(body).not.toBeVisible();

    // Right from In progress skips both collapsed columns: nowhere to go.
    canvas
      .getByRole('button', { name: 'Move Retry failed card payments' })
      .focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(titles(column(canvasElement, 'In progress'))).toEqual([
        'Retry failed card payments',
      ]),
    );

    await userEvent.click(done);
    await expect(done).toHaveAttribute('aria-expanded', 'true');
    await expect(
      canvas.getByRole('button', { name: 'Move Refund partial orders' }),
    ).toBeVisible();
  },
};

const headingOrder = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.el-kanban__title')).map(
    (el) => el.textContent?.trim() ?? '',
  );

export const ReorderColumns: Story = {
  args: { reorderableColumns: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvas.getByRole('button', { name: 'Move Backlog left' }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Move Done right' }),
    ).toBeDisabled();

    const right = canvas.getByRole('button', { name: 'Move In review right' });
    await userEvent.click(right);
    await expect(headingOrder(canvasElement)).toEqual([
      'Backlog',
      'In progress',
      'Done',
      'In review',
    ]);
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'column review: 2 → 3',
    );
    await expect(canvasElement.querySelector('.el-kanban > [aria-live]')).toHaveTextContent(
      'In review moved to position 4 of 4.',
    );
    // Now last, so its right button is disabled and focus moves to the left one.
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move In review left' }),
      ).toHaveFocus(),
    );
    await expect(
      canvas.getByRole('button', { name: 'Move In review right' }),
    ).toBeDisabled();

    // Keyboard: Enter on the focused left button moves it back.
    await userEvent.keyboard('{Enter}');
    await expect(headingOrder(canvasElement)).toEqual([
      'Backlog',
      'In progress',
      'In review',
      'Done',
    ]);
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Move In review left' }),
      ).toHaveFocus(),
    );

    // Cards keep working after a column move.
    await expect(titles(column(canvasElement, 'In progress'))).toEqual([
      'Retry failed card payments',
    ]);
  },
};

export const RenameColumn: Story = {
  args: { renamableColumns: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Rename In review' }));
    const field = await canvas.findByRole('textbox', { name: 'Column name' });
    await waitFor(() => expect(field).toHaveFocus());
    await expect(field).toHaveValue('In review');

    await userEvent.clear(field);
    await userEvent.type(field, 'Code review{Enter}');
    await expect(headingOrder(canvasElement)).toContain('Code review');
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'column review: In review → Code review',
    );
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Rename Code review' }),
      ).toHaveFocus(),
    );

    // Escape cancels, and an empty title is ignored.
    await userEvent.click(canvas.getByRole('button', { name: 'Rename Done' }));
    const done = await canvas.findByRole('textbox', { name: 'Column name' });
    await userEvent.clear(done);
    await userEvent.type(done, 'Shipped{Escape}');
    await expect(headingOrder(canvasElement)).toContain('Done');
    await userEvent.click(canvas.getByRole('button', { name: 'Rename Done' }));
    const empty = await canvas.findByRole('textbox', { name: 'Column name' });
    await userEvent.clear(empty);
    await userEvent.keyboard('{Enter}');
    await expect(headingOrder(canvasElement)).toContain('Done');
    await expect(canvas.getByTestId('last-move')).toHaveTextContent(
      'column review: In review → Code review',
    );
  },
};
