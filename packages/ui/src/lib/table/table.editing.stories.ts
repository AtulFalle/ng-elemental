import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ElTable, ElTableCell, ElTableColumn, ElTableEditor, type ElTableCellEdit } from './table';

interface Task {
  id: string;
  title: string;
  hours: number;
  status: string;
  due: string;
  done: number;
}

/** Sample tasks: made up for the story. */
const TASKS: Task[] = [
  { id: 'T-1', title: 'Write release notes', hours: 3, status: 'open', due: '2027-01-12', done: 20 },
  { id: 'T-2', title: 'Review the table PR', hours: 2, status: 'review', due: '2027-01-14', done: 60 },
  { id: 'T-3', title: 'Plan the scheduler', hours: 8, status: 'open', due: '2027-01-20', done: 0 },
];

const STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'review', label: 'In review' },
  { value: 'done', label: 'Done' },
];

@Component({
  selector: 'el-table-editing-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableCell, ElTableColumn, ElTableEditor],
  host: { '[attr.dir]': 'dir()' },
  template: `
    <el-table [data]="rows()" [groupBy]="groupBy()" caption="Tasks" (cellEdit)="apply($event)">
      <el-table-column name="id" label="Task" />
      <el-table-column name="title" label="Title" editable [validate]="required" />
      <el-table-column name="hours" label="Hours" align="end" editable editor="number" [validate]="positive" />
      <el-table-column name="status" label="Status" editable editor="select" [editOptions]="statuses">
        <ng-template elTableCell let-task>{{ label(task.status) }}</ng-template>
      </el-table-column>
      <el-table-column name="due" label="Due" editable editor="date" />
      <el-table-column name="done" label="Done" editable>
        <ng-template elTableCell let-task>{{ task.done }}%</ng-template>
        <ng-template elTableEditor let-value="value" let-update="update" let-save="save">
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            aria-label="Done, percent"
            [value]="value"
            (input)="update(+$any($event.target).value)"
            (change)="save()"
          />
        </ng-template>
      </el-table-column>
    </el-table>
    <pre data-testid="edits">{{ log().join('\\n') }}</pre>
  `,
})
class TableEditingStoryHost {
  readonly dir = input<'ltr' | 'rtl'>('ltr');
  readonly groupBy = input<string>('');
  protected readonly rows = signal(TASKS);
  protected readonly log = signal<string[]>([]);
  protected readonly statuses = STATUSES;
  protected readonly required = (value: unknown) =>
    String(value ?? '').trim() ? null : 'Enter a title';
  protected readonly positive = (value: unknown) =>
    typeof value === 'number' && value > 0 ? null : 'Enter hours above 0';

  protected label(status: string): string {
    return STATUSES.find((item) => item.value === status)?.label ?? status;
  }

  protected apply(edit: ElTableCellEdit): void {
    this.rows.update((rows) =>
      rows.map((row) => (row.id === edit.rowId ? { ...row, [edit.column]: edit.value } : row)),
    );
    this.log.update((log) => [...log, `${edit.rowId} ${edit.column}: ${edit.previous} -> ${edit.value}`]);
  }
}

const meta: Meta = {
  title: 'Components/Table/Cell editing',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const cellOf = (canvasElement: HTMLElement, row: number, column: number) =>
  canvasElement.querySelectorAll('tbody tr:not(.el-table__row--status)')[row].querySelectorAll('td')[
    column
  ] as HTMLElement;

/** Text, number, select and date editors, and a custom range editor, with validation. */
export const Editing: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableEditingStoryHost] },
    template: `<el-table-editing-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const log = () => canvas.getByTestId('edits').textContent ?? '';
    const status = () =>
      Array.from(canvasElement.querySelectorAll('[role="status"]'))
        .map((el) => el.textContent?.trim())
        .join(' | ');

    await step('The table is a grid and the editable cells are one tab stop', async () => {
      await expect(canvas.getByRole('grid')).toBeInTheDocument();
      const stops = canvasElement.querySelectorAll('td[tabindex="0"]');
      await expect(stops.length).toBe(1);
      await expect(stops[0].textContent?.trim()).toBe('Write release notes');
      await expect(cellOf(canvasElement, 0, 0).hasAttribute('tabindex')).toBe(false);
    });

    await step('Enter edits, Enter saves and the change is read out', async () => {
      const title = cellOf(canvasElement, 0, 1);
      title.focus();
      await userEvent.keyboard('{Enter}');
      const input = await canvas.findByRole('textbox', { name: 'Title' });
      await waitFor(() => expect(input).toHaveFocus());
      await userEvent.clear(input);
      await userEvent.type(input, 'Publish release notes{Enter}');
      await waitFor(() => expect(title.textContent?.trim()).toBe('Publish release notes'));
      await expect(title).toHaveFocus();
      await expect(log()).toContain('T-1 title: Write release notes -> Publish release notes');
      await expect(status()).toContain('Title changed to Publish release notes');
    });

    await step('Escape cancels and keeps the old value', async () => {
      await userEvent.keyboard('{F2}');
      const input = await canvas.findByRole('textbox', { name: 'Title' });
      await userEvent.type(input, ' later');
      await userEvent.keyboard('{Escape}');
      const title = cellOf(canvasElement, 0, 1);
      await waitFor(() => expect(title).toHaveFocus());
      await expect(title.textContent?.trim()).toBe('Publish release notes');
      await expect(status()).toContain('Edit cancelled');
    });

    await step('An invalid value keeps the editor open with the message', async () => {
      await userEvent.keyboard('{ArrowRight}');
      const hours = cellOf(canvasElement, 0, 2);
      await waitFor(() => expect(hours).toHaveFocus());
      await userEvent.keyboard('0');
      const input = await canvas.findByRole('spinbutton', { name: 'Hours' });
      await expect(input).toHaveValue(0);
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(input).toHaveAccessibleDescription('Enter hours above 0');
      await expect(input).toHaveFocus();
      await expect(status()).toContain('Enter hours above 0');
    });

    await step('Tab saves and edits the next editable cell', async () => {
      const input = canvas.getByRole('spinbutton', { name: 'Hours' });
      await userEvent.clear(input);
      await userEvent.type(input, '5');
      await userEvent.keyboard('{Tab}');
      const select = await canvas.findByRole('combobox', { name: 'Status' });
      await waitFor(() => expect(select).toHaveFocus());
      await expect(cellOf(canvasElement, 0, 2).textContent?.trim()).toBe('5');
      await userEvent.selectOptions(select, 'done');
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(cellOf(canvasElement, 0, 3).textContent?.trim()).toBe('Done'));
      await expect(status()).toContain('Status changed to Done');
    });

    await step('Arrow keys move between editable cells; a date keeps its format', async () => {
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      const due = cellOf(canvasElement, 1, 4);
      await waitFor(() => expect(due).toHaveFocus());
      await expect(canvasElement.querySelectorAll('td[tabindex="0"]')).toEqual(
        expect.objectContaining({ length: 1 }),
      );
      await userEvent.keyboard('{Enter}');
      const date = due.querySelector('input') as HTMLInputElement;
      await expect(date.type).toBe('date');
      await expect(date.value).toBe('2027-01-14');
      date.value = '2027-01-15';
      date.dispatchEvent(new Event('input', { bubbles: true }));
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(log()).toContain('T-2 due: 2027-01-14 -> 2027-01-15'));
    });

    await step('A double-click opens the custom editor; its change saves', async () => {
      const done = cellOf(canvasElement, 2, 5);
      await userEvent.dblClick(done);
      const range = await canvas.findByRole('slider', { name: 'Done, percent' });
      await expect(range).toHaveFocus();
      (range as HTMLInputElement).value = '10';
      range.dispatchEvent(new Event('input', { bubbles: true }));
      range.dispatchEvent(new Event('change', { bubbles: true }));
      await waitFor(() => expect(done.textContent?.trim()).toBe('10%'));
      await expect(log()).toContain('T-3 done: 0 -> 10');
    });
  },
};

/** In a right-to-left table the arrow keys follow the reading direction. */
export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableEditingStoryHost] },
    template: `<el-table-editing-story-host dir="rtl" />`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    cellOf(canvasElement, 0, 2).focus();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(cellOf(canvasElement, 0, 3)).toHaveFocus());
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(cellOf(canvasElement, 0, 5)).toHaveFocus());
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(cellOf(canvasElement, 0, 1)).toHaveFocus());
  },
};

/** With `groupBy` the table stays a treegrid and rows under a group are edited the same way. */
export const Grouped: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableEditingStoryHost] },
    template: `<el-table-editing-story-host groupBy="status" />`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole('treegrid')).toBeInTheDocument();
    const title = canvasElement.querySelector('td[tabindex="0"]') as HTMLElement;
    title.focus();
    await userEvent.keyboard('{Enter}');
    const input = await canvas.findByRole('textbox', { name: 'Title' });
    await userEvent.clear(input);
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(input).toHaveAccessibleDescription('Enter a title'));
    await expect(canvasElement.querySelector('.el-table__edit-error')?.textContent).toBe('Enter a title');
  },
};
