import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ElKanban,
  ElKanbanCard,
  type ElKanbanCardMove,
  type ElKanbanColumn,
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
      last: '',
      onMove(this: { last: string }, e: ElKanbanCardMove<Ticket>) {
        this.last = `${e.card.id}: ${e.previousColumn}[${e.previousIndex}] → ${e.currentColumn}[${e.currentIndex}]`;
      },
    },
    moduleMetadata: { imports: [ElKanban, ElKanbanCard] },
    template: `<el-kanban [(columns)]="columns" ariaLabel="Payments sprint" (cardMove)="onMove($event)">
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
